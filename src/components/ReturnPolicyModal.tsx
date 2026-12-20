import React from 'react';
import { RotateCcw, ShieldCheck, X } from 'lucide-react';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

interface ReturnPolicyModalProps {
  isOpen: boolean;
  language: StoreLang;
  onClose: () => void;
}

export const ReturnPolicyModal: React.FC<ReturnPolicyModalProps> = ({
  isOpen,
  language,
  onClose,
}) => {
  if (!isOpen) return null;
  const t = STORE_STRINGS[language];

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#2C241E]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.returnPolicyTitle}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[520px] max-h-[85vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] overflow-hidden flex flex-col"
      >
        <div className="px-5 py-4 bg-white border-b border-[#E5DDD0] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-[#2C241E]">
            <RotateCcw className="w-5 h-5 text-[#9E4B23]" />
            <h2 className="text-[18px] font-bold">{t.returnPolicyTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="w-11 h-11 rounded-full border border-[#E5DDD0] hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-2xl bg-[#EEF1E7] border border-[#CDD4BA] p-3.5 flex items-center gap-2.5 text-[13.5px] font-semibold text-[#4E5A3C]">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>{t.trustReturn}</span>
          </div>

          <ul className="space-y-3 text-[14px] text-[#2C241E] leading-relaxed">
            {t.returnPolicyPoints.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 bg-white border border-[#E5DDD0] rounded-xl p-3.5"
              >
                <span className="w-6 h-6 rounded-full bg-[#EFE8DC] text-[#9E4B23] text-[12px] font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                  {idx + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 bg-white border-t border-[#E5DDD0] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl bg-[#2C241E] hover:bg-[#41362D] text-[#FAF7F2] text-[14px] font-semibold"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
