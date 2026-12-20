import React, { useEffect, useState } from 'react';
import { Phone, ShieldCheck, X, ArrowLeft, User } from 'lucide-react';
import { SMS_OTP_CONFIG } from '../config/paymentConfig';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage, CustomerUser } from '../types';

interface CustomerLoginModalProps {
  isOpen: boolean;
  language: CustomerLanguage;
  knownProfiles: Record<string, string>;
  onClose: () => void;
  onSuccess: (user: CustomerUser) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export const CustomerLoginModal: React.FC<CustomerLoginModalProps> = ({
  isOpen,
  language,
  knownProfiles,
  onClose,
  onSuccess,
  onNotify,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('phone');
      setOtpInput('');
      setError('');
      setResendSeconds(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  if (!isOpen) return null;

  const issueOtp = (targetPhone: string) => {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(code);
    setResendSeconds(30);
    setOtpInput('');
    setError('');
    if (SMS_OTP_CONFIG.mode === 'demo') {
      onNotify('success', t.otpSentToast(targetPhone, code));
    } else {
      onNotify('success', t.otpSentToast(targetPhone));
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.trim();
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError(t.valPhoneError);
      return;
    }
    const existingName = knownProfiles[cleanPhone];
    if (existingName && !name.trim()) {
      setName(existingName);
    }
    setStep('otp');
    issueOtp(cleanPhone);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim() !== generatedOtp) {
      setError(t.invalidOtpError);
      onNotify('error', t.invalidOtpToast);
      return;
    }

    const finalName = name.trim() || knownProfiles[phone.trim()] || t.defaultMemberName;
    const user: CustomerUser = {
      phone: phone.trim(),
      name: finalName,
      loggedInAt: new Date().toISOString(),
    };
    onNotify('success', t.welcomeToast(finalName));
    onSuccess(user);
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#0F172A]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Phone Number Login"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] sm:max-w-[380px] bg-white border border-[#E2E8F0] rounded-t-3xl sm:rounded-2xl p-5 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-[#0F172A]">
                {step === 'phone' ? t.loginPhoneBtn : t.verifyOtpTitle}
              </h2>
              <p className="text-[11.5px] text-[#64748B]">
                {step === 'phone'
                  ? t.loginBannerSub
                  : t.otpSentSubtitle(phone)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="w-8 h-8 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#0F172A] mb-1">
                {t.mobileNumberLabel}
              </label>
              <div className="flex items-center h-11 rounded-xl border border-[#E2E8F0] focus-within:border-[#1D4ED8] overflow-hidden bg-white">
                <span className="px-3 h-full flex items-center bg-[#F8FAFC] border-r border-[#E2E8F0] text-[13px] font-bold text-[#0F172A] tabular-nums">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setPhone(digits);
                    setError('');
                    if (knownProfiles[digits] && !name) {
                      setName(knownProfiles[digits]);
                    }
                  }}
                  placeholder="98XXXXXXXX"
                  autoFocus
                  className="flex-1 h-full px-3 text-[13.5px] text-[#0F172A] tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#0F172A] mb-1">
                {t.yourNameOptionalLabel}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.nameExamplePlaceholder}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E2E8F0] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>

            {error && <p className="text-[11.5px] text-[#DC2626] font-medium">{error}</p>}

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[13.5px] font-semibold transition-colors"
            >
              {t.sendOtpBtn}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            {SMS_OTP_CONFIG.mode === 'demo' && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[12px]">
                <span className="text-[#64748B]">{t.demoModeOtpLabel}</span>
                <span className="font-bold text-[#1D4ED8] tracking-widest tabular-nums">
                  {generatedOtp}
                </span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[12px] font-semibold text-[#0F172A]">
                  {t.enter4DigitOtp}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setError('');
                  }}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1D4ED8]"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>{t.changeNumberBtn}</span>
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={otpInput}
                onChange={(e) => {
                  setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setError('');
                }}
                placeholder="• • • •"
                autoFocus
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-center text-[18px] font-bold tracking-[0.4em] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
              />
              {error && <p className="text-[11.5px] text-[#DC2626] font-medium mt-1.5">{error}</p>}
            </div>

            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#64748B]">{t.didntGetOtp}</span>
              {resendSeconds > 0 ? (
                <span className="text-[#64748B] font-medium tabular-nums">
                  {resendSeconds}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => issueOtp(phone.trim())}
                  className="font-semibold text-[#1D4ED8] hover:underline"
                >
                  {t.resendOtpBtn}
                </button>
              )}
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#0F172A] hover:bg-[#1E3A8A] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t.verifyAndLoginBtn}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
