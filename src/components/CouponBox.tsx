import React, { useState } from 'react';
import { Check, Tag } from 'lucide-react';
import {
  COUPON_CATALOG,
  computeCouponDiscount,
  findCouponDefinition,
  formatRupee,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

interface CouponBoxProps {
  language: StoreLang;
  subtotal: number;
  appliedCode: string | null;
  onApplyCode: (code: string) => void;
  onRemoveCode: () => void;
  compact?: boolean;
}

export const CouponBox: React.FC<CouponBoxProps> = ({
  language,
  subtotal,
  appliedCode,
  onApplyCode,
  onRemoveCode,
  compact = false,
}) => {
  const t = STORE_STRINGS[language];
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const appliedDef = appliedCode ? findCouponDefinition(appliedCode) : null;
  const evalResult = computeCouponDiscount(appliedDef, subtotal);

  const handleApply = (raw?: string) => {
    const code = (raw ?? inputValue).trim().toUpperCase();
    if (!code) {
      setErrorMsg(t.couponInvalidMsg);
      return;
    }
    const found = findCouponDefinition(code);
    if (!found) {
      setErrorMsg(t.couponInvalidMsg);
      return;
    }
    const check = computeCouponDiscount(found, subtotal);
    if (check.minOrderMissing) {
      setErrorMsg(t.couponMinOrderMsg(formatRupee(found.minOrder)));
      return;
    }
    setErrorMsg('');
    setInputValue(found.code);
    onApplyCode(found.code);
  };

  return (
    <div
      className={`bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 space-y-3'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2C241E]">
          <Tag className="w-4 h-4 text-[#9E4B23] shrink-0" />
          <span>{t.couponBoxHeading}</span>
        </p>
      </div>

      {/* Applied Green Banner OR Input + Apply */}
      {appliedDef && evalResult.valid ? (
        <div
          role="status"
          className="rounded-xl bg-[#EAF6EE] border border-[#B6DFC3] px-3 py-2.5 flex items-start justify-between gap-2"
        >
          <div className="flex items-start gap-2 min-w-0">
            <Check className="w-4 h-4 text-[#1E6B3A] stroke-[2.5] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#1E6B3A] leading-snug">
                {t.couponSuccessMsg(appliedDef.code, formatRupee(evalResult.discount))}
              </p>
              <p className="text-[11.5px] text-[#2F6A44] mt-0.5">
                {language === 'hi' ? appliedDef.termsHi : appliedDef.termsEn}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onRemoveCode();
              setInputValue('');
              setErrorMsg('');
            }}
            className="text-[12.5px] font-semibold text-[#1E6B3A] underline underline-offset-2 shrink-0 min-h-[32px] px-1"
          >
            {t.removeCouponBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-stretch gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value.toUpperCase());
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={t.couponInputPlaceholder}
              aria-label={t.couponBoxHeading}
              className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl border border-[#D8CBB8] bg-white text-[13.5px] uppercase text-[#2C241E] placeholder:normal-case placeholder:text-[#8C7C6E] focus:outline-none focus:border-[#9E4B23]"
            />
            <button
              type="button"
              onClick={() => handleApply()}
              className="min-h-[44px] px-4 rounded-xl bg-[#2C241E] hover:bg-[#41362D] text-[#FAF7F2] text-[13.5px] font-semibold whitespace-nowrap shrink-0"
            >
              {t.applyCouponBtn}
            </button>
          </div>

          {appliedDef && evalResult.minOrderMissing && !errorMsg && (
            <p role="alert" className="text-[12.5px] font-medium text-[#B3261E]">
              {t.couponMinOrderMsg(formatRupee(appliedDef.minOrder))}
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="text-[12.5px] font-medium text-[#B3261E]">
              {errorMsg}
            </p>
          )}
        </div>
      )}

      {/* Sample Coupons with Terms */}
      <div className="space-y-1.5 pt-1 border-t border-[#EFE8DC]">
        <p className="text-[11.5px] font-medium text-[#6A5B4E]">{t.couponAvailableLabel}</p>
        <div className="space-y-1.5">
          {COUPON_CATALOG.filter((c) => c.code !== 'FIRST10').map((coupon) => {
            const isApplied = appliedDef?.code === coupon.code && evalResult.valid;
            return (
              <div
                key={coupon.code}
                className="flex items-center justify-between gap-2 bg-white border border-[#E5DDD0] rounded-lg px-2.5 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold text-[#2C241E]">
                    {coupon.code}{' '}
                    <span className="font-normal text-[#6A5B4E]">
                      · {language === 'hi' ? coupon.titleHi : coupon.titleEn}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#6A5B4E]">
                    {language === 'hi' ? coupon.termsHi : coupon.termsEn}
                  </p>
                </div>
                {isApplied ? (
                  <span className="text-[11.5px] font-semibold text-[#1E6B3A] shrink-0">
                    <Check className="w-4 h-4 inline" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleApply(coupon.code)}
                    className="min-h-[36px] px-2.5 rounded-lg border border-[#D8CBB8] bg-[#FAF7F2] hover:bg-[#EFE8DC] text-[#9E4B23] text-[12px] font-semibold whitespace-nowrap shrink-0"
                  >
                    {t.applyCouponBtn}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
