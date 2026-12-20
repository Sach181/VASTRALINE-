/**
 * VASTRA Payment Gateway Configuration
 * ------------------------------------
 * Currently running in `demo` mode so checkout simulates payment flows locally.
 * To connect a real Indian payment gateway in production:
 * 1. Set `mode` to `'live'` and load the gateway SDK script in index.html.
 * 2. Create a backend order endpoint (/api/create-order) using your private Secret Key.
 * 3. Never expose Secret Keys in frontend code; only Public/Key IDs belong client-side.
 */

export const PAYMENT_GATEWAY_CONFIG = {
  mode: 'demo' as 'demo' | 'live',
  activeProvider: 'razorpay' as 'razorpay' | 'cashfree' | 'phonepe',
  currency: 'INR',
  merchantName: 'VASTRALINE Apparel Pvt. Ltd.',
  upiVpa: 'vastraline.express@okaxis',
  providers: {
    razorpay: {
      label: 'Razorpay',
      keyId: 'rzp_test_PLACEHOLDER_KEY_ID',
      scriptUrl: 'https://checkout.razorpay.com/v1/checkout.js',
    },
    cashfree: {
      label: 'Cashfree Payments',
      appId: 'CF_TEST_PLACEHOLDER_APP_ID',
      env: 'SANDBOX' as 'SANDBOX' | 'PRODUCTION',
    },
    phonepe: {
      label: 'PhonePe PG',
      merchantId: 'PHONEPE_TEST_MERCHANT_ID',
      saltIndex: 1,
    },
  },
};

/**
 * CUSTOMER PHONE OTP CONFIG
 * -------------------------
 * Demo mode mein fixed/generated 4-digit OTP dikhta hai.
 * Real SMS OTP ke liye backend API par MSG91 / Fast2SMS / Twilio / Firebase Phone Auth connect karein.
 */
export const SMS_OTP_CONFIG = {
  mode: 'demo' as 'demo' | 'live',
  provider: 'msg91' as 'msg91' | 'fast2sms' | 'twilio',
  demoOtpLength: 4,
  placeholderTemplateId: 'MSG91_TEMPLATE_ID_HERE',
};

/**
 * DEFAULT SERVICE PINCODES & SELLER ZONES
 * ---------------------------------------
 * Storefront par checkout sirf `SERVICE_PINCODES` ke liye hi allow hota hai.
 * Default list yahan se badal sakte hain:
 */
export const SERVICE_PINCODES: string[] = [
  '110091',
  '110092',
  '110093',
];

export const DEFAULT_SELLER_ZONES = [
  {
    id: 'zone-delhi-south',
    name: 'Delhi Partner Hub',
    pincodes: ['110001-110090', '110094-110099'],
    sellerName: 'Kapoor Menswear Studio',
    whatsapp: '919811002233',
  },
  {
    id: 'zone-jaipur-central',
    name: 'Jaipur Express Zone',
    pincodes: ['302001', '302002', '302015', '302020'],
    sellerName: 'Rajputana Attire Partner',
    whatsapp: '919829011223',
  },
];

export function matchPincodeInZoneEntries(pincode: string, entries: string[]): boolean {
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) return false;
  const num = Number(clean);

  for (const raw of entries) {
    const entry = raw.trim();
    if (!entry) continue;
    if (entry.includes('-')) {
      const [startRaw, endRaw] = entry.split('-').map((s) => s.trim());
      if (/^\d{6}$/.test(startRaw) && /^\d{6}$/.test(endRaw)) {
        const min = Math.min(Number(startRaw), Number(endRaw));
        const max = Math.max(Number(startRaw), Number(endRaw));
        if (num >= min && num <= max) return true;
      }
    } else if (entry === clean) {
      return true;
    }
  }
  return false;
}

export function formatWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

