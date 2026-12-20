import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  QrCode,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { PAYMENT_GATEWAY_CONFIG } from '../config/paymentConfig';
import { formatINR } from '../data/catalog';
import { getBankLabel } from '../i18n/catalogTranslations';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage } from '../types';

interface AddMoneyModalProps {
  isOpen: boolean;
  language: CustomerLanguage;
  currentBalance: number;
  onClose: () => void;
  onVerifiedTopUp: (payload: {
    amount: number;
    refId: string;
    orderId: string;
    method: 'upi' | 'netbanking';
  }) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const QUICK_AMOUNTS = [100, 500, 1000] as const;
const NET_BANKING_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
] as const;
const UPI_APPS = [
  { label: 'GPay', suffix: '@okaxis' },
  { label: 'PhonePe', suffix: '@ybl' },
  { label: 'Paytm', suffix: '@paytm' },
] as const;

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: () => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = PAYMENT_GATEWAY_CONFIG.providers.razorpay.scriptUrl;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const AddMoneyModal: React.FC<AddMoneyModalProps> = ({
  isOpen,
  language,
  currentBalance,
  onClose,
  onVerifiedTopUp,
  onNotify,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const [amountInput, setAmountInput] = useState('500');
  const [method, setMethod] = useState<'upi' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [selectedBank, setSelectedBank] = useState<string>(NET_BANKING_BANKS[0]);
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState<'form' | 'processing' | 'success' | 'failed' | 'pending'>(
    'form'
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [resultRefId, setResultRefId] = useState('');
  const [creditedAmount, setCreditedAmount] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStatus('form');
      setFormError('');
      setStatusMessage('');
      setResultRefId('');
      setCreditedAmount(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const numericAmount = Math.floor(Number(amountInput) || 0);

  const validate = (): boolean => {
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      setFormError(t.addMoneyMinError);
      return false;
    }
    if (numericAmount > 50000) {
      setFormError(t.addMoneyMaxError);
      return false;
    }
    if (method === 'upi' && !/^[\w.-]{2,}@[\w.-]{2,}$/.test(upiId.trim())) {
      setFormError(t.valUpiError);
      return false;
    }
    setFormError('');
    return true;
  };

  const handleVerifyOnServer = async (params: {
    orderId: string;
    paymentId?: string;
    signature?: string;
    simulateOutcome?: 'failed' | 'pending';
  }) => {
    const verifyRes = await fetch('/api/wallet/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = (await verifyRes.json()) as {
      status?: 'paid' | 'failed' | 'pending';
      credited?: boolean;
      refId?: string;
      amount?: number;
      orderId?: string;
      method?: 'upi' | 'netbanking';
      error?: string;
    };

    if (data.status === 'paid' && data.credited && typeof data.amount === 'number') {
      const refId = data.refId || '';
      setResultRefId(refId);
      setCreditedAmount(data.amount);
      setStatus('success');
      onVerifiedTopUp({
        amount: data.amount,
        refId,
        orderId: data.orderId || params.orderId,
        method: data.method === 'netbanking' ? 'netbanking' : 'upi',
      });
      return;
    }

    if (data.status === 'pending') {
      setResultRefId(data.refId || '');
      setStatus('pending');
      setStatusMessage(t.addMoneyPaymentPendingMsg);
      onNotify('error', t.addMoneyPaymentPendingMsg);
      return;
    }

    setResultRefId(data.refId || '');
    setStatus('failed');
    setStatusMessage(t.addMoneyPaymentFailedMsg);
    onNotify('error', t.addMoneyPaymentFailedMsg);
  };

  const handlePay = async (simulateOutcome?: 'failed' | 'pending') => {
    if (!validate()) return;

    setStatus('processing');
    setStatusMessage(t.addMoneyVerifying);

    try {
      const createRes = await fetch('/api/wallet/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numericAmount,
          method,
          upiId: method === 'upi' ? upiId.trim() : undefined,
          bank: method === 'netbanking' ? selectedBank : undefined,
        }),
      });

      const orderData = (await createRes.json()) as {
        orderId?: string;
        refId?: string;
        amount?: number;
        mode?: 'live' | 'demo';
        keyId?: string;
        demoPaymentId?: string;
        demoSignature?: string;
        error?: string;
      };

      if (!createRes.ok || !orderData.orderId) {
        setStatus('failed');
        setStatusMessage(orderData.error || t.addMoneyPaymentFailedMsg);
        return;
      }

      if (orderData.mode === 'live' && orderData.keyId) {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded || !window.Razorpay) {
          setStatus('failed');
          setStatusMessage(t.addMoneyPaymentFailedMsg);
          return;
        }
        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: numericAmount * 100,
          currency: 'INR',
          name: PAYMENT_GATEWAY_CONFIG.merchantName,
          description: 'VASTRA Wallet Top-up',
          order_id: orderData.orderId,
          method: {
            upi: method === 'upi',
            netbanking: method === 'netbanking',
            card: false,
            wallet: false,
            emi: false,
            paylater: false,
          },
          theme: { color: '#1D4ED8' },
          handler: (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            void handleVerifyOnServer({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
          },
          modal: {
            ondismiss: () => {
              setStatus('failed');
              setStatusMessage(t.addMoneyPaymentFailedMsg);
            },
          },
        });
        rzp.on('payment.failed', () => {
          setStatus('failed');
          setStatusMessage(t.addMoneyPaymentFailedMsg);
        });
        rzp.open();
        return;
      }

      // Verified demo mode roundtrip to server HMAC verifier
      await new Promise((r) => setTimeout(r, 700));
      await handleVerifyOnServer({
        orderId: orderData.orderId,
        paymentId: orderData.demoPaymentId,
        signature: orderData.demoSignature,
        simulateOutcome,
      });
    } catch {
      setStatus('failed');
      setStatusMessage(t.addMoneyPaymentFailedMsg);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#0F172A]/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={status === 'processing' ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.addMoneyTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] sm:max-w-[400px] max-h-[92vh] bg-white border border-[#E2E8F0] rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="bg-[#0F172A] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4 text-[#4ADE80]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-bold leading-tight truncate">{t.addMoneyTitle}</h2>
              <p className="text-[11px] text-white/80 tabular-nums">
                {t.walletBalanceLabel}: {formatINR(currentBalance)}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={status === 'processing'}
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {status === 'processing' && (
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-9 h-9 text-[#1D4ED8] animate-spin mx-auto" />
              <p className="text-[14px] font-bold text-[#0F172A]">{statusMessage}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F2FBF3] border border-[#0C831F]/25 text-[#0C831F] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <p className="text-[12px] font-bold text-[#0C831F] uppercase tracking-wide">
                  {t.walletTopUpNote}
                </p>
                <h3 className="text-[22px] font-extrabold text-[#0F172A] mt-1 tabular-nums">
                  +{formatINR(creditedAmount)}
                </h3>
                {resultRefId && (
                  <p className="text-[11.5px] text-[#64748B] mt-1 tabular-nums">
                    {t.walletRefPrefix} #{resultRefId}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[13.5px] font-bold transition-colors"
              >
                {t.installGotItBtn}
              </button>
            </div>
          )}

          {(status === 'failed' || status === 'pending') && (
            <div className="py-5 text-center space-y-4">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${
                  status === 'pending'
                    ? 'bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]'
                    : 'bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626]'
                }`}
              >
                {status === 'pending' ? (
                  <Clock className="w-8 h-8" />
                ) : (
                  <AlertCircle className="w-8 h-8" />
                )}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[17px] font-bold text-[#0F172A]">
                  {status === 'pending' ? t.addMoneyTitle : t.paymentFailedTitle}
                </h3>
                <p className="text-[12.5px] text-[#64748B] leading-relaxed">{statusMessage}</p>
                {resultRefId && (
                  <p className="text-[11px] text-[#64748B] tabular-nums">
                    {t.walletRefPrefix} #{resultRefId}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('form')}
                  className="flex-1 h-10 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[13px] font-bold"
                >
                  {t.tryAgainBtn}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 rounded-full border border-[#E2E8F0] text-[#0F172A] text-[13px] font-semibold"
                >
                  {t.cancelBtn}
                </button>
              </div>
            </div>
          )}

          {status === 'form' && (
            <>
              <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2 flex items-center gap-2 text-[11.5px] text-[#1E3A8A] font-medium">
                <Lock className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span>{t.addMoneySubtitle}</span>
              </div>

              {/* Step 1: Amount */}
              <div className="space-y-2">
                <label className="text-[12.5px] font-bold text-[#0F172A] block">
                  {t.addMoneyStepAmount}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {QUICK_AMOUNTS.map((amt) => {
                    const selected = numericAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setAmountInput(String(amt));
                          setFormError('');
                        }}
                        className={`h-9 rounded-xl border text-[12.5px] font-bold tabular-nums transition-colors ${
                          selected
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#93C5FD]'
                        }`}
                      >
                        +{formatINR(amt)}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="number"
                  min={10}
                  max={50000}
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder={t.addMoneyPlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-white text-[15px] font-bold text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {/* Step 2: Payment Method — STRICTLY UPI & Net Banking ONLY */}
              <div className="space-y-2.5">
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">{t.addMoneyStepPayment}</p>
                  <p className="text-[11px] text-[#64748B]">{t.addMoneyOnlyUpiBankNote}</p>
                </div>

                {/* UPI Option */}
                <div
                  className={`rounded-2xl border p-3 space-y-2.5 transition-colors ${
                    method === 'upi'
                      ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                      : 'border-[#E2E8F0] bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMethod('upi');
                      setFormError('');
                    }}
                    className="w-full flex items-center justify-between gap-2 text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <Smartphone className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                      <div>
                        <p className="text-[13px] font-bold text-[#0F172A]">{t.addMoneyUpiOption}</p>
                        <p className="text-[11px] text-[#64748B]">{t.upiMethodSub}</p>
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        method === 'upi' ? 'border-[#1D4ED8]' : 'border-[#CBD5E1]'
                      }`}
                    >
                      {method === 'upi' && (
                        <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                      )}
                    </span>
                  </button>

                  {method === 'upi' && (
                    <div className="space-y-2 pt-1 border-t border-[#BFDBFE]">
                      <div className="flex items-center gap-3 rounded-xl bg-white border border-[#E2E8F0] p-2.5">
                        <div className="w-12 h-12 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center shrink-0">
                          <QrCode className="w-7 h-7 text-[#0F172A]" />
                        </div>
                        <div className="min-w-0 text-[11px] text-[#64748B]">
                          <p className="font-bold text-[#0F172A] truncate">
                            {PAYMENT_GATEWAY_CONFIG.upiVpa}
                          </p>
                          <p className="mt-0.5">{t.upiScanTitle}</p>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        {UPI_APPS.map((app) => (
                          <button
                            key={app.label}
                            type="button"
                            onClick={() => {
                              const prefix = upiId.split('@')[0] || 'customer';
                              setUpiId(`${prefix}${app.suffix}`);
                            }}
                            className="flex-1 h-7 rounded-lg bg-white border border-[#BFDBFE] text-[11px] font-bold text-[#1E3A8A] hover:bg-[#DBEAFE]"
                          >
                            {app.label}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder={t.addMoneyUpiPlaceholder}
                        className="w-full h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                  )}
                </div>

                {/* Net Banking Option */}
                <div
                  className={`rounded-2xl border p-3 space-y-2.5 transition-colors ${
                    method === 'netbanking'
                      ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                      : 'border-[#E2E8F0] bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMethod('netbanking');
                      setFormError('');
                    }}
                    className="w-full flex items-center justify-between gap-2 text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                      <div>
                        <p className="text-[13px] font-bold text-[#0F172A]">
                          {t.addMoneyNetBankingOption}
                        </p>
                        <p className="text-[11px] text-[#64748B]">{t.netbankingMethodSub}</p>
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        method === 'netbanking' ? 'border-[#1D4ED8]' : 'border-[#CBD5E1]'
                      }`}
                    >
                      {method === 'netbanking' && (
                        <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                      )}
                    </span>
                  </button>

                  {method === 'netbanking' && (
                    <div className="pt-1 border-t border-[#BFDBFE]">
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        aria-label={t.selectBankLabel}
                        className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] bg-white text-[12.5px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                      >
                        {NET_BANKING_BANKS.map((bank) => (
                          <option key={bank} value={bank}>
                            {getBankLabel(bank, language)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {formError && (
                <p className="text-[11.5px] font-semibold text-[#DC2626]">{formError}</p>
              )}

              <button
                type="button"
                onClick={() => void handlePay()}
                className="w-full h-11 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[13.5px] font-bold transition-colors active:scale-[0.99]"
              >
                {t.addMoneyVerifyPayBtn(formatINR(Math.max(0, numericAmount)))}
              </button>

              {/* Demo mode outcome tests */}
              {PAYMENT_GATEWAY_CONFIG.mode === 'demo' && (
                <div className="flex items-center justify-center gap-3 pt-0.5 text-[11px] font-medium text-[#64748B]">
                  <button
                    type="button"
                    onClick={() => void handlePay('failed')}
                    className="hover:text-[#DC2626] underline"
                  >
                    {t.addMoneyTestFailBtn}
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => void handlePay('pending')}
                    className="hover:text-[#1D4ED8] underline"
                  >
                    {t.addMoneyTestPendingBtn}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
