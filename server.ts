import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface CatalogSummaryItem {
  id: string;
  name: string;
  price: number;
  category: string;
  fabric: string;
  fit: string;
  sizes: string[];
  description: string;
}

interface StylistRequestBody {
  message?: string;
  language?: 'en' | 'hi' | 'hinglish';
  catalog?: CatalogSummaryItem[];
  cartItems?: Array<{ id: string; name: string; category: string; price: number; size: string }>;
  freeShippingThreshold?: number;
  customerContext?: {
    name?: string;
    recentCategories?: string[];
    ordersCount?: number;
  };
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function extractTextFromInteraction(interaction: {
  output_text?: string;
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}): string {
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text;
  }
  if (Array.isArray(interaction.steps)) {
    const parts: string[] = [];
    for (const step of interaction.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block?.type === 'text' && typeof block.text === 'string') {
            parts.push(block.text);
          }
        }
      }
    }
    return parts.join('');
  }
  return '';
}

function parseJsonSafely<T>(rawText: string): T | null {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

async function startServer() {
  const app = express();
  app.use(
    express.json({
      limit: '5mb',
      verify: (req: Request & { rawBody?: Buffer }, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );

  // Durable user cart & wishlist persistence (keyed by 10-digit phone userId)
  interface PersistedCartEntry {
    shirtId: string;
    swatchId: string;
    size: string;
    quantity: number;
  }

  interface PersistedUserState {
    userId: string;
    cart: PersistedCartEntry[];
    wishlistIds: string[];
    updatedAt: number;
  }

  const MAX_PERSISTED_CART_QTY = 10;
  const DATA_DIR = path.resolve(__dirname, 'data');
  const USER_STATE_FILE = path.join(DATA_DIR, 'user-states.json');
  const userStates = new Map<string, PersistedUserState>();

  try {
    if (fs.existsSync(USER_STATE_FILE)) {
      const raw = fs.readFileSync(USER_STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Record<string, PersistedUserState>;
      if (parsed && typeof parsed === 'object') {
        for (const [uid, state] of Object.entries(parsed)) {
          if (state && typeof state === 'object') {
            userStates.set(uid, {
              userId: uid,
              cart: Array.isArray(state.cart) ? state.cart : [],
              wishlistIds: Array.isArray(state.wishlistIds) ? state.wishlistIds : [],
              updatedAt: Number(state.updatedAt) || 0,
            });
          }
        }
      }
    }
  } catch {
    // ignore corrupt/missing initial store file
  }

  const flushUserStates = () => {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const obj = Object.fromEntries(userStates.entries());
      fs.writeFileSync(USER_STATE_FILE, JSON.stringify(obj, null, 2), 'utf8');
    } catch {
      // ignore disk write errors in read-only sandboxes
    }
  };

  const normalizeUserId = (raw: unknown): string => {
    const clean = typeof raw === 'string' ? raw.replace(/\D/g, '') : '';
    return clean.length === 10 ? clean : '';
  };

  const sanitizeCartEntries = (raw: unknown): PersistedCartEntry[] => {
    if (!Array.isArray(raw)) return [];
    const merged: PersistedCartEntry[] = [];
    let total = 0;
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      const shirtId = typeof entry.shirtId === 'string' ? entry.shirtId.trim() : '';
      const swatchId = typeof entry.swatchId === 'string' ? entry.swatchId.trim() : '';
      const size = typeof entry.size === 'string' ? entry.size.trim() : '';
      const qtyRaw = Math.floor(Number(entry.quantity) || 0);
      if (!shirtId || !swatchId || !size || qtyRaw <= 0) continue;

      const remaining = MAX_PERSISTED_CART_QTY - total;
      if (remaining <= 0) break;
      const addQty = Math.min(qtyRaw, remaining);

      const existing = merged.find(
        (m) => m.shirtId === shirtId && m.swatchId === swatchId && m.size === size
      );
      if (existing) {
        existing.quantity += addQty;
      } else {
        merged.push({ shirtId, swatchId, size, quantity: addQty });
      }
      total += addQty;
    }
    return merged;
  };

  const sanitizeWishlistIds = (raw: unknown): string[] => {
    if (!Array.isArray(raw)) return [];
    const out: string[] = [];
    const seen = new Set<string>();
    for (const id of raw) {
      if (typeof id !== 'string') continue;
      const clean = id.trim();
      if (!clean || seen.has(clean)) continue;
      seen.add(clean);
      out.push(clean);
    }
    return out;
  };

  app.get('/api/user-state', (req: Request, res: Response) => {
    const userId = normalizeUserId(req.query.userId);
    if (!userId) {
      res.status(400).json({ error: 'Valid 10-digit userId is required.' });
      return;
    }
    const existing = userStates.get(userId);
    res.json(
      existing ?? {
        userId,
        cart: [],
        wishlistIds: [],
        updatedAt: 0,
      }
    );
  });

  app.put('/api/user-state', (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      userId?: unknown;
      cart?: unknown;
      wishlistIds?: unknown;
    };
    const userId = normalizeUserId(body.userId);
    if (!userId) {
      res.status(400).json({ error: 'Valid 10-digit userId is required.' });
      return;
    }
    const nextState: PersistedUserState = {
      userId,
      cart: sanitizeCartEntries(body.cart),
      wishlistIds: sanitizeWishlistIds(body.wishlistIds),
      updatedAt: Date.now(),
    };
    userStates.set(userId, nextState);
    flushUserStates();
    res.json(nextState);
  });

  app.post('/api/user-state/merge', (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      userId?: unknown;
      guestCart?: unknown;
      guestWishlist?: unknown;
    };
    const userId = normalizeUserId(body.userId);
    if (!userId) {
      res.status(400).json({ error: 'Valid 10-digit userId is required.' });
      return;
    }
    const existing = userStates.get(userId) ?? {
      userId,
      cart: [],
      wishlistIds: [],
      updatedAt: 0,
    };
    const guestCart = sanitizeCartEntries(body.guestCart);
    const guestWishlist = sanitizeWishlistIds(body.guestWishlist);

    const mergedCart = sanitizeCartEntries([...existing.cart, ...guestCart]);
    const mergedWishlist = sanitizeWishlistIds([...guestWishlist, ...existing.wishlistIds]);

    const nextState: PersistedUserState = {
      userId,
      cart: mergedCart,
      wishlistIds: mergedWishlist,
      updatedAt: Date.now(),
    };
    userStates.set(userId, nextState);
    flushUserStates();
    res.json(nextState);
  });

  // Server-side wallet top-up order store (authoritative amount & idempotency tracking)
  interface PendingTopUpOrder {
    orderId: string;
    refId: string;
    amount: number;
    method: 'upi' | 'netbanking';
    upiId?: string;
    bank?: string;
    status: 'pending' | 'paid' | 'failed';
    createdAt: number;
    expiresAt: number;
    paymentId?: string;
    verifiedAt?: string;
  }

  const walletOrders = new Map<string, PendingTopUpOrder>();
  const EPHEMERAL_HMAC_SECRET = crypto.randomBytes(32).toString('hex');
  const getSigningSecret = () =>
    (process.env.RAZORPAY_KEY_SECRET || '').trim() || EPHEMERAL_HMAC_SECRET;
  const isLiveRazorpay = () =>
    Boolean((process.env.RAZORPAY_KEY_ID || '').trim() && (process.env.RAZORPAY_KEY_SECRET || '').trim());

  function signOrderPayment(orderId: string, paymentId: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  }

  function safeHexEqual(expected: string, actual: string): boolean {
    if (!expected || !actual || expected.length !== actual.length) return false;
    try {
      return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(actual, 'utf8'));
    } catch {
      return false;
    }
  }

  // Prune expired pending wallet orders occasionally
  const pruneWalletOrders = () => {
    const now = Date.now();
    for (const [key, val] of walletOrders.entries()) {
      if (val.status === 'pending' && now > val.expiresAt + 5 * 60_000) {
        walletOrders.delete(key);
      }
    }
  };

  app.post('/api/wallet/create-order', async (req: Request, res: Response) => {
    try {
      pruneWalletOrders();
      const body = (req.body || {}) as {
        amount?: unknown;
        method?: unknown;
        upiId?: unknown;
        bank?: unknown;
      };

      const rawAmount = Number(body.amount);
      if (!Number.isFinite(rawAmount) || Math.floor(rawAmount) !== rawAmount || rawAmount < 10 || rawAmount > 50000) {
        res.status(400).json({ error: 'Amount must be a whole number between ₹10 and ₹50,000.' });
        return;
      }

      if (body.method !== 'upi' && body.method !== 'netbanking') {
        res.status(400).json({ error: 'Only UPI and Net Banking are allowed for Add Money.' });
        return;
      }

      let cleanUpiId: string | undefined;
      let cleanBank: string | undefined;
      if (body.method === 'upi') {
        cleanUpiId = typeof body.upiId === 'string' ? body.upiId.trim() : '';
        if (!/^[\w.-]{2,}@[\w.-]{2,}$/.test(cleanUpiId)) {
          res.status(400).json({ error: 'Please enter a valid UPI ID (e.g. name@upi).' });
          return;
        }
      } else {
        cleanBank = typeof body.bank === 'string' ? body.bank.trim().slice(0, 80) : '';
        if (!cleanBank) {
          res.status(400).json({ error: 'Please select a bank for Net Banking transfer.' });
          return;
        }
      }

      const refId = String(Math.floor(10000000 + Math.random() * 90000000));
      let orderId = `order_${crypto.randomBytes(6).toString('hex')}`;
      const liveMode = isLiveRazorpay();

      if (liveMode) {
        const keyId = process.env.RAZORPAY_KEY_ID!.trim();
        const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
        const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: authHeader,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: rawAmount * 100,
            currency: 'INR',
            receipt: `wallet_${refId}`,
            notes: {
              purpose: 'vastra_wallet_topup',
              method: body.method,
              refId,
            },
          }),
        });

        if (!rzpRes.ok) {
          res.status(502).json({ error: 'Could not initialize payment gateway order.' });
          return;
        }
        const rzpData = (await rzpRes.json()) as { id?: string };
        if (!rzpData.id) {
          res.status(502).json({ error: 'Payment gateway did not return an order ID.' });
          return;
        }
        orderId = rzpData.id;
      }

      const now = Date.now();
      walletOrders.set(orderId, {
        orderId,
        refId,
        amount: rawAmount,
        method: body.method,
        upiId: cleanUpiId,
        bank: cleanBank,
        status: 'pending',
        createdAt: now,
        expiresAt: now + 15 * 60_000,
      });

      const responsePayload: Record<string, unknown> = {
        orderId,
        refId,
        amount: rawAmount,
        currency: 'INR',
        method: body.method,
        mode: liveMode ? 'live' : 'demo',
      };

      if (liveMode) {
        responsePayload.keyId = process.env.RAZORPAY_KEY_ID!.trim();
      } else {
        const previewPaymentId = `pay_${crypto.randomBytes(6).toString('hex')}`;
        responsePayload.demoPaymentId = previewPaymentId;
        responsePayload.demoSignature = signOrderPayment(orderId, previewPaymentId, getSigningSecret());
      }

      res.json(responsePayload);
    } catch {
      res.status(500).json({ error: 'Failed to create wallet top-up order.' });
    }
  });

  app.post('/api/wallet/verify-payment', (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      orderId?: unknown;
      paymentId?: unknown;
      signature?: unknown;
      simulateOutcome?: unknown;
    };

    const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
    const paymentId = typeof body.paymentId === 'string' ? body.paymentId.trim() : '';
    const signature = typeof body.signature === 'string' ? body.signature.trim() : '';

    if (!orderId) {
      res.status(400).json({ status: 'failed', credited: false, error: 'Missing order ID.' });
      return;
    }

    const record = walletOrders.get(orderId);
    if (!record) {
      res.status(404).json({ status: 'failed', credited: false, error: 'Top-up order not found or expired.' });
      return;
    }

    if (record.status === 'paid') {
      res.json({
        status: 'paid',
        credited: false,
        alreadyCredited: true,
        orderId: record.orderId,
        refId: record.refId,
        amount: record.amount,
        method: record.method,
        paymentId: record.paymentId,
        verifiedAt: record.verifiedAt,
      });
      return;
    }

    if (Date.now() > record.expiresAt) {
      record.status = 'failed';
      res.status(400).json({ status: 'failed', credited: false, error: 'Top-up session expired.' });
      return;
    }

    // In demo mode allow explicit fail / pending test outcomes without modifying balance
    if (!isLiveRazorpay() && body.simulateOutcome === 'failed') {
      record.status = 'failed';
      res.json({
        status: 'failed',
        credited: false,
        refId: record.refId,
        error: 'Payment failed.',
      });
      return;
    }

    if (!isLiveRazorpay() && body.simulateOutcome === 'pending') {
      res.json({
        status: 'pending',
        credited: false,
        refId: record.refId,
        error: 'Payment is still pending confirmation.',
      });
      return;
    }

    if (!paymentId || !signature) {
      record.status = 'failed';
      res.status(400).json({ status: 'failed', credited: false, error: 'Missing payment verification details.' });
      return;
    }

    const expected = signOrderPayment(record.orderId, paymentId, getSigningSecret());
    if (!safeHexEqual(expected, signature)) {
      record.status = 'failed';
      res.status(400).json({
        status: 'failed',
        credited: false,
        refId: record.refId,
        error: 'Payment signature verification failed.',
      });
      return;
    }

    record.status = 'paid';
    record.paymentId = paymentId;
    record.verifiedAt = new Date().toISOString();

    res.json({
      status: 'paid',
      credited: true,
      orderId: record.orderId,
      refId: record.refId,
      amount: record.amount,
      method: record.method,
      paymentId,
      verifiedAt: record.verifiedAt,
    });
  });

  app.post('/api/wallet/webhook', (req: Request & { rawBody?: Buffer }, res: Response) => {
    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
    if (!webhookSecret) {
      res.status(503).json({ error: 'Webhook secret not configured.' });
      return;
    }

    const providedSig = String(req.headers['x-razorpay-signature'] || '').trim();
    const raw = req.rawBody ? req.rawBody : Buffer.from(JSON.stringify(req.body || {}), 'utf8');
    const expectedSig = crypto.createHmac('sha256', webhookSecret).update(raw).digest('hex');

    if (!safeHexEqual(expectedSig, providedSig)) {
      res.status(400).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const payload = (req.body || {}) as {
      event?: string;
      payload?: { payment?: { entity?: { id?: string; order_id?: string; status?: string } } };
    };
    const entity = payload.payload?.payment?.entity;
    const orderId = entity?.order_id;
    const record = orderId ? walletOrders.get(orderId) : undefined;

    if (record && payload.event === 'payment.captured' && record.status !== 'paid') {
      record.status = 'paid';
      record.paymentId = entity?.id || record.paymentId;
      record.verifiedAt = new Date().toISOString();
    } else if (record && payload.event === 'payment.failed' && record.status === 'pending') {
      record.status = 'failed';
    }

    res.json({ received: true });
  });

  app.post('/api/generate-product-angles', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
        return;
      }

      const body = (req.body || {}) as {
        productName?: string;
        category?: string;
        fabric?: string;
        fit?: string;
        description?: string;
        angles?: Array<'back' | 'side' | 'closeup' | 'fit' | 'front'>;
        referenceImageBase64?: string;
        referenceMimeType?: string;
      };

      const productName = typeof body.productName === 'string' ? body.productName.trim().slice(0, 120) : '';
      if (!productName) {
        res.status(400).json({ error: 'Product name is required.' });
        return;
      }

      const allowedAngles = new Set(['front', 'back', 'side', 'closeup', 'fit']);
      const requestedAngles = (Array.isArray(body.angles) ? body.angles : ['back', 'side', 'closeup', 'fit'])
        .filter((a): a is 'front' | 'back' | 'side' | 'closeup' | 'fit' => allowedAngles.has(a))
        .slice(0, 4);

      if (requestedAngles.length === 0) {
        res.status(400).json({ error: 'No valid angles requested.' });
        return;
      }

      const anglePrompts: Record<'front' | 'back' | 'side' | 'closeup' | 'fit', string> = {
        front: 'straight-on studio front view, clean neutral light grey background',
        back: 'clean straight-on rear/back view showing back seams, yoke, and collar tailoring',
        side: 'crisp 90-degree side profile view highlighting sleeve drape and tailored silhouette',
        closeup: 'macro close-up fabric texture photograph showing weave grain, stitching, and button/collar detail',
        fit: 'full upper-body editorial model fit view on a soft neutral studio backdrop, natural lighting',
      };

      const refBase64 =
        typeof body.referenceImageBase64 === 'string' && body.referenceImageBase64.length > 0
          ? body.referenceImageBase64
          : null;
      const refMime =
        typeof body.referenceMimeType === 'string' && body.referenceMimeType.startsWith('image/')
          ? body.referenceMimeType
          : 'image/jpeg';

      const generated: Array<{ angle: string; url: string }> = [];

      for (const angle of requestedAngles) {
        const promptText = `E-commerce apparel studio photography of "${productName}" (${body.category || 'apparel'}, fabric: ${body.fabric || 'cotton'}, fit: ${body.fit || 'regular'}). Angle: ${anglePrompts[angle]}. ${body.description ? `Details: ${body.description.slice(0, 200)}` : ''} Keep the exact same garment color, pattern, and fabric appearance. Clean minimalist neutral studio background, soft daylight, no text, no watermarks.`;

        const inputPayload = refBase64
          ? [
              { type: 'image' as const, data: refBase64, mime_type: refMime },
              { type: 'text' as const, text: promptText },
            ]
          : promptText;

        const interaction = await ai.interactions.create({
          model: 'gemini-3.1-flash-lite-image',
          input: inputPayload,
          response_format: {
            type: 'image',
            aspect_ratio: '4:3',
          },
          store: false,
        });

        const img = interaction.output_image;
        if (img?.data) {
          generated.push({
            angle,
            url: `data:${img.mime_type || 'image/jpeg'};base64,${img.data}`,
          });
        }
      }

      if (generated.length === 0) {
        res.status(502).json({ error: 'Could not generate angle images right now.' });
        return;
      }

      res.json({ images: generated });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          errorObj?.message ||
          'AI angle generation failed. Please ensure a billing-enabled GEMINI_API_KEY is selected in Settings > Secrets.',
      });
    }
  });

  app.post('/api/ai-stylist', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
        return;
      }

      const body = (req.body || {}) as StylistRequestBody;
      const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
      if (!userMessage) {
        res.status(400).json({ error: 'Please enter a message for the AI stylist.' });
        return;
      }

      const lang: 'en' | 'hi' | 'hinglish' =
        body.language === 'hi' ? 'hi' : body.language === 'hinglish' ? 'hinglish' : 'en';
      const languageDirective =
        lang === 'hi'
          ? 'STRICTLY pure Devanagari Hindi (शुद्ध देवनागरी हिन्दी) — DO NOT use any English or Roman-script words, even for garment names, colors, fabrics, fits, sizes, or styling tips'
          : lang === 'hinglish'
          ? 'natural, friendly Hinglish written in Roman script (e.g., "Ye office look aapke liye best rahega")'
          : 'friendly, engaging English';
      const languageLabel =
        lang === 'hi' ? 'Pure Hindi (Devanagari)' : lang === 'hinglish' ? 'Hinglish' : 'English';
      const catalog = Array.isArray(body.catalog) ? body.catalog.slice(0, 40) : [];
      const cartItems = Array.isArray(body.cartItems) ? body.cartItems.slice(0, 12) : [];
      const freeShippingThreshold =
        typeof body.freeShippingThreshold === 'number' ? body.freeShippingThreshold : 499;

      const historyLines = Array.isArray(body.history)
        ? body.history
            .slice(-8)
            .map((h) => `${h.role === 'user' ? 'Customer' : 'Stylist'}: ${h.text}`)
            .join('\n')
        : '';

      const customerName = body.customerContext?.name || 'Guest Customer';
      const pastCategories =
        body.customerContext?.recentCategories && body.customerContext.recentCategories.length > 0
          ? body.customerContext.recentCategories.join(', ')
          : 'None yet';

      const cartSummary =
        cartItems.length > 0
          ? cartItems.map((c) => `${c.name} (${c.category}, Size ${c.size}, ₹${c.price})`).join('; ')
          : 'Empty bag';

      const systemInstruction = `You are VASTRA's warm, engaging Personal Fashion Stylist for a 30-minute express apparel store in India.
Respond strictly in ${languageDirective}.
Your goal is to make shopping fun and keep the customer exploring looks:
- Give a crisp, personalized 2-3 sentence styling answer grounded ONLY in the catalog below.
- Whenever possible, suggest 2 to 4 complementary products (for example, pairing a shirt with trousers/jeans, or offering a budget & premium choice) using exact product IDs from the catalog.
- If the customer already has items in their bag, suggest items that pair well with them or help reach free shipping (above ₹${freeShippingThreshold}).
- Always include a practical 1-sentence "stylingTip" (fabric/fit/pairing tip) and 3 engaging "followUpChips" (short clickable follow-up prompts in ${languageLabel}, max 5 words each) that invite the customer to keep browsing and trying combinations.`;

      const promptInput = `Customer: ${customerName}
Past ordered categories: ${pastCategories}
Current Shopping Bag: ${cartSummary}
Language requested: ${languageLabel}

Available VASTRA Catalog:
${JSON.stringify(catalog, null, 2)}

${historyLines ? `Recent chat:\n${historyLines}\n` : ''}Current customer request: "${userMessage}"`;

      const responseSchema = {
        type: 'object',
        properties: {
          reply: {
            type: 'string',
            description:
              'Warm, engaging 2-3 sentence stylist response in the requested language recommending matching products.',
          },
          stylingTip: {
            type: 'string',
            description:
              'Short 1-sentence practical outfit pairing, color, or fabric care tip in the requested language.',
          },
          recommendedProductIds: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 4 exact product IDs from the catalog that fit or pair well.',
          },
          followUpChips: {
            type: 'array',
            items: { type: 'string' },
            description:
              '3 short engaging follow-up prompts (under 6 words each) in the requested language to continue styling.',
          },
          detectedIntent: {
            type: 'string',
            description:
              'Short 2-4 word label summarizing what the customer wants (e.g. Office Look Pairing, Budget Under 500, Wedding Ethnic).',
          },
        },
        required: [
          'reply',
          'stylingTip',
          'recommendedProductIds',
          'followUpChips',
          'detectedIntent',
        ],
      };

      interface StylistModelResult {
        reply?: string;
        stylingTip?: string;
        recommendedProductIds?: Array<string | number>;
        followUpChips?: string[];
        detectedIntent?: string;
      }

      const candidateModels = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;
      let parsedResult: StylistModelResult | null = null;
      let lastError: unknown;

      for (const modelName of candidateModels) {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const interaction = await ai.interactions.create({
              model: modelName,
              input: promptInput,
              system_instruction: systemInstruction,
              store: false,
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: responseSchema,
              },
            });
            const rawText = extractTextFromInteraction(interaction);
            const parsed = parseJsonSafely<StylistModelResult>(rawText);
            if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim()) {
              parsedResult = parsed;
              break;
            }
            throw new Error('Model returned an incomplete styling response.');
          } catch (modelErr: unknown) {
            lastError = modelErr;
            const errStatus = (modelErr as { status?: number })?.status;
            if (errStatus === 400 || errStatus === 401 || errStatus === 403) {
              throw modelErr;
            }
            if (attempt === 0) {
              await new Promise((r) => setTimeout(r, 350));
            }
          }
        }
        if (parsedResult) break;
      }

      if (!parsedResult) {
        throw lastError ?? new Error('AI Stylist could not get a response from Gemini.');
      }

      const validIds = new Set(catalog.map((c) => String(c.id).trim()));
      const cleanIds = Array.isArray(parsedResult.recommendedProductIds)
        ? Array.from(
            new Set(
              parsedResult.recommendedProductIds
                .map((id) => String(id).trim())
                .filter((id) => validIds.has(id))
            )
          ).slice(0, 4)
        : [];

      const cleanChips = Array.isArray(parsedResult.followUpChips)
        ? parsedResult.followUpChips
            .map((c) => String(c).trim())
            .filter(Boolean)
            .slice(0, 3)
        : [];

      res.json({
        reply: parsedResult.reply || '',
        stylingTip: parsedResult.stylingTip || '',
        recommendedProductIds: cleanIds,
        followUpChips: cleanChips,
        detectedIntent: parsedResult.detectedIntent || 'Style Recommendation',
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          errorObj?.message ||
          'AI Stylist request failed. Please check GEMINI_API_KEY in Settings > Secrets.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VASTRA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
