import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  X,
  Send,
  Plus,
  Loader2,
  AlertCircle,
  RotateCcw,
  ShoppingBag,
  Lightbulb,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { MAX_ORDER_ITEMS } from '../config/deliveryConfig';
import { formatINR, formatOrderTimestamp } from '../data/catalog';
import { CATEGORY_LABELS, CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { getProductText, getSizeLabel } from '../i18n/catalogTranslations';
import {
  AiBotLog,
  CartItem,
  CustomerLanguage,
  CustomerUser,
  OrderRecord,
  Product,
  SizeOption,
} from '../types';
import { GarmentIllustration } from './ProductCard';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  retryPrompt?: string;
  stylingTip?: string;
  followUpChips?: string[];
  recommendedProducts?: Product[];
  logId?: string;
}

interface AiStylistModalProps {
  isOpen: boolean;
  products: Product[];
  cart: CartItem[];
  freeShippingThreshold: number;
  customer: CustomerUser | null;
  customerOrders: OrderRecord[];
  language: CustomerLanguage;
  onClose: () => void;
  onOpenBag: () => void;
  onOrderNow: () => void;
  onAddProduct: (product: Product, size: SizeOption, logId?: string) => void;
  onSelectProduct: (product: Product) => void;
  onRecordInteraction: (log: AiBotLog) => void;
}

export const AiStylistModal: React.FC<AiStylistModalProps> = ({
  isOpen,
  products,
  cart,
  freeShippingThreshold,
  customer,
  customerOrders,
  language,
  onClose,
  onOpenBag,
  onOrderNow,
  onAddProduct,
  onSelectProduct,
  onRecordInteraction,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SizeOption>>({});
  const [addedKeys, setAddedKeys] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, turns, loading]);

  if (!isOpen) return null;

  const recentCategories = Array.from(
    new Set(
      customerOrders
        .flatMap((o) =>
          o.items.map((i) => products.find((p) => p.id === i.productId)?.category)
        )
        .filter((c): c is Product['category'] => Boolean(c))
    )
  );

  const cartItemsCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const isCartFull = cartItemsCount >= MAX_ORDER_ITEMS;

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || loading) return;

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setTurns((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai-stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          language,
          freeShippingThreshold,
          catalog: products.map((p) => {
            const loc = getProductText(p, language);
            return {
              id: p.id,
              name: loc.name,
              price: p.price,
              category: CATEGORY_LABELS[language][p.category],
              fabric: loc.fabric,
              fit: loc.fit,
              sizes: p.sizes.map((s) => getSizeLabel(s, language)),
              description: loc.description,
            };
          }),
          cartItems: cart.map((c) => ({
            id: c.product.id,
            name: getProductText(c.product, language).name,
            category: CATEGORY_LABELS[language][c.product.category],
            price: c.product.price,
            size: getSizeLabel(c.size, language),
          })),
          customerContext: {
            name: customer?.name || 'Guest Visitor',
            recentCategories,
            ordersCount: customerOrders.length,
          },
          history: turns
            .filter((item) => item.role !== 'error')
            .slice(-8)
            .map((item) => ({
              role: item.role as 'user' | 'assistant',
              text: item.text,
            })),
        }),
      });

      const rawResponse = await response.text();
      let data: {
        reply?: string;
        stylingTip?: string;
        recommendedProductIds?: string[];
        followUpChips?: string[];
        detectedIntent?: string;
        error?: string;
      } = {};
      try {
        data = rawResponse ? JSON.parse(rawResponse) : {};
      } catch {
        throw new Error(
          response.ok
            ? 'Invalid response format from AI Stylist.'
            : `AI Stylist server error (${response.status}). Please retry.`
        );
      }

      if (!response.ok || data.error) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }

      const matchedProducts = (data.recommendedProductIds || [])
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p));

      const ts = formatOrderTimestamp();
      const logId = `ai-${Date.now()}`;

      const logEntry: AiBotLog = {
        id: logId,
        timestamp: ts.dateLabel,
        orderDate: ts.orderDate,
        orderTime: ts.orderTime,
        customerName: customer?.name || 'Guest Visitor',
        customerPhone: customer?.phone || 'Guest',
        language,
        query: clean,
        detectedIntent: data.detectedIntent || 'Style Pick',
        reply: data.reply || '',
        recommendedProductIds: matchedProducts.map((p) => p.id),
        recommendedProductNames: matchedProducts.map((p) => p.name),
        addedProductNames: [],
      };
      onRecordInteraction(logEntry);

      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
          stylingTip: data.stylingTip || '',
          followUpChips: Array.isArray(data.followUpChips) ? data.followUpChips : [],
          recommendedProducts: matchedProducts,
          logId,
        },
      ]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach AI Stylist right now.';
      setTurns((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: msg,
          retryPrompt: clean,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getActiveSize = (product: Product): SizeOption =>
    selectedSizes[product.id] ?? product.sizes[1] ?? product.sizes[0] ?? 'M';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.aiModalTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] h-[88vh] bg-[#F8FAFC] rounded-t-3xl border-t border-[#E2E8F0] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-white border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0 relative">
              <Sparkles className="w-4 h-4" />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#16A34A] border-2 border-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold text-[#0F172A] truncate">{t.aiModalTitle}</h2>
              <p className="text-[11px] text-[#64748B] truncate">{t.aiModalSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {turns.length > 0 && (
              <button
                type="button"
                onClick={() => setTurns([])}
                className="h-8 px-2.5 rounded-full border border-[#E2E8F0] hover:bg-[#EFF6FF] text-[11px] font-semibold text-[#0F172A] inline-flex items-center gap-1"
                title={t.aiNewChatLabel}
              >
                <RotateCcw className="w-3 h-3 text-[#1D4ED8]" />
                <span>{t.aiNewChatLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.aiCloseAria}
              className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Engagement Modes Bar */}
        <div className="bg-white border-b border-[#E2E8F0] px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {t.aiModes.map((mode) => (
            <button
              key={mode.label}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(mode.prompt)}
              className="px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] hover:border-[#1D4ED8] text-[11.5px] font-semibold text-[#0F172A] whitespace-nowrap shrink-0 transition-colors"
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Live Bag Strip when items are present */}
        {cartItemsCount > 0 && (
          <div className="shrink-0">
            <div className="bg-[#0F172A] text-white px-4 py-2 flex items-center justify-between gap-2 text-[11.5px]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <ShoppingBag className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" />
                <span className="truncate">
                  {t.itemsCountLabel(cartItemsCount)} ({cartItemsCount}/{MAX_ORDER_ITEMS}) · {formatINR(cartSubtotal)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBag();
                }}
                className="px-2.5 py-0.5 rounded-full bg-[#1D4ED8] text-white font-semibold shrink-0"
              >
                {t.aiOpenBagLabel}
              </button>
            </div>
            {isCartFull && (
              <div className="bg-[#FEF2F2] border-b border-[#FECACA] text-[#991B1B] px-4 py-1.5 text-[11px] font-semibold">
                {t.maxOrderItemsMsg}
              </div>
            )}
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Welcome card + quick chips */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 space-y-3">
            <p className="text-[13px] text-[#0F172A] leading-relaxed">{t.aiWelcome}</p>
            <div className="flex flex-wrap gap-1.5">
              {t.aiQuickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(prompt)}
                  className="px-3 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] hover:border-[#1D4ED8] text-[11.5px] font-semibold text-[#0F172A] transition-colors text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {turns.map((turn) => {
            if (turn.role === 'user') {
              return (
                <div key={turn.id} className="flex justify-end">
                  <div className="max-w-[82%] bg-[#0F172A] text-white rounded-2xl rounded-br-sm px-3.5 py-2.5 text-[13px] leading-relaxed">
                    {turn.text}
                  </div>
                </div>
              );
            }

            if (turn.role === 'error') {
              return (
                <div
                  key={turn.id}
                  className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-2xl p-3 text-[12px] space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{turn.text}</span>
                  </div>
                  {turn.retryPrompt && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => sendMessage(turn.retryPrompt!)}
                      className="px-3 py-1 rounded-full bg-white border border-[#FCA5A5] text-[#991B1B] text-[11.5px] font-semibold inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.aiRetryLabel}</span>
                    </button>
                  )}
                </div>
              );
            }

            return (
              <div key={turn.id} className="space-y-2.5">
                {/* Main stylist bubble */}
                <div className="max-w-[94%] bg-white border border-[#E2E8F0] text-[#0F172A] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-[13px] leading-relaxed space-y-2">
                  <p>{turn.text}</p>
                  {turn.stylingTip && (
                    <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-2.5 py-2 flex items-start gap-2 text-[11.5px] text-[#0F172A]">
                      <Lightbulb className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#1D4ED8]">{t.aiTipLabel}:</strong>{' '}
                        {turn.stylingTip}
                      </span>
                    </div>
                  )}
                </div>

                {/* Curated product cards with inline size selector */}
                {turn.recommendedProducts && turn.recommendedProducts.length > 0 && (
                  <div className="space-y-2 pl-1">
                    <p className="text-[11px] font-bold text-[#1D4ED8] uppercase tracking-wider">
                      {t.aiRecommendedHeading}
                    </p>
                    <div className="space-y-2">
                      {turn.recommendedProducts.map((product) => {
                        const chosenSize = getActiveSize(product);
                        const addedKey = `${turn.id}-${product.id}-${chosenSize}`;
                        const isJustAdded = Boolean(addedKeys[addedKey]);
                        const localizedProd = getProductText(product, language);
                        const localizedCat = CATEGORY_LABELS[language][product.category];

                        return (
                          <div
                            key={product.id}
                            className="bg-white border border-[#E2E8F0] rounded-2xl p-2.5 space-y-2"
                          >
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => onSelectProduct(product)}
                                className="w-16 h-16 rounded-xl bg-[#F1F5F9] overflow-hidden shrink-0"
                              >
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt={localizedProd.name}
                                    className="w-full h-full object-cover object-top"
                                  />
                                ) : (
                                  <GarmentIllustration variant={product.imageVariant} />
                                )}
                              </button>

                              <div className="flex-1 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onSelectProduct(product)}
                                  className="text-left block w-full"
                                >
                                  <p className="text-[13px] font-bold text-[#0F172A] truncate">
                                    {localizedProd.name}
                                  </p>
                                  <p className="text-[11px] text-[#64748B] truncate">
                                    {localizedCat} · {localizedProd.fabric} · {localizedProd.fit}
                                  </p>
                                  <p className="text-[13px] font-bold text-[#1D4ED8] tabular-nums mt-0.5">
                                    {formatINR(product.price)}
                                  </p>
                                </button>
                              </div>

                              {isJustAdded || cart.some((c) => c.product.id === product.id) ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onOrderNow();
                                  }}
                                  className="h-9 px-3 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 shadow-[0_6px_14px_-5px_rgba(166,90,42,0.65)] ring-1 ring-inset ring-white/15 hover:brightness-110 active:scale-[0.97] transition-all"
                                >
                                  <Zap className="w-3 h-3 text-[#93C5FD] fill-[#93C5FD] shrink-0" />
                                  <span>{t.orderNowShort}</span>
                                  <ArrowRight className="w-3 h-3 stroke-[2.5] shrink-0" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isCartFull}
                                  aria-disabled={isCartFull}
                                  onClick={() => {
                                    if (isCartFull) return;
                                    onAddProduct(product, chosenSize, turn.logId);
                                    setAddedKeys((prev) => ({ ...prev, [addedKey]: true }));
                                  }}
                                  className={`h-9 px-3 rounded-full text-white text-[12px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors ${
                                    isCartFull
                                      ? 'bg-[#CBD5E1] cursor-not-allowed'
                                      : 'bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-95'
                                  }`}
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>{t.aiAddLabel}</span>
                                </button>
                              )}
                            </div>

                            {/* Quick Size Picker */}
                            <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-1.5">
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="text-[10.5px] font-semibold text-[#64748B] mr-1">
                                  {t.selectSize}:
                                </span>
                                {product.sizes.map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() =>
                                      setSelectedSizes((prev) => ({
                                        ...prev,
                                        [product.id]: sz,
                                      }))
                                    }
                                    className={`min-w-[24px] h-6 px-1.5 rounded-md text-[10px] font-bold border transition-colors ${
                                      chosenSize === sz
                                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                        : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                                    }`}
                                  >
                                    {getSizeLabel(sz, language)}
                                  </button>
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={() => onSelectProduct(product)}
                                className="text-[11px] font-semibold text-[#1D4ED8] hover:underline shrink-0"
                              >
                                {t.aiViewLabel} →
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Engaging Follow-Up Suggestions to keep user exploring */}
                {turn.followUpChips && turn.followUpChips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pl-1 pt-0.5">
                    {turn.followUpChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={loading}
                        onClick={() => sendMessage(chip)}
                        className="px-3 py-1.5 rounded-full bg-white border border-[#BFDBFE] hover:border-[#1D4ED8] hover:bg-[#EFF6FF] text-[11.5px] font-semibold text-[#0F172A] transition-colors text-left"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="inline-flex items-center gap-2 bg-white border border-[#E2E8F0] rounded-2xl px-3.5 py-2.5 text-[12.5px] text-[#64748B]">
              <Loader2 className="w-4 h-4 text-[#1D4ED8] animate-spin" />
              <span>{t.aiThinking}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="bg-white border-t border-[#E2E8F0] p-3 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.aiInputPlaceholder}
            className="flex-1 h-10 px-3.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label={t.aiSendAria}
            className="w-10 h-10 rounded-full bg-[#0F172A] disabled:bg-[#CBD5E1] text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
