import React from 'react';
import { ArrowRight, ShoppingBag, Tag } from 'lucide-react';
import { MAX_ORDER_ITEMS } from '../config/deliveryConfig';
import { formatINR } from '../data/catalog';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage } from '../types';

interface StickyCartBarProps {
  itemCount: number;
  totalAmount: number;
  language: CustomerLanguage;
  showMaxLimitWarning: boolean;
  onViewBag: () => void;
}

export const StickyCartBar: React.FC<StickyCartBarProps> = ({
  itemCount,
  totalAmount,
  language,
  showMaxLimitWarning,
  onViewBag,
}) => {
  if (itemCount < 1) return null;
  const t = CUSTOMER_STRINGS[language];
  const isAtLimit = itemCount >= MAX_ORDER_ITEMS || showMaxLimitWarning;
  const unlocked499 = totalAmount >= 499;

  return (
    <div className="fixed bottom-[70px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-2.5 z-30 pointer-events-none space-y-1">
      <div className="flex justify-center">
        <p
          className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm border ${
            isAtLimit
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              : 'bg-[#DBEAFE] border-[#BFDBFE] text-[#1E3A8A]'
          }`}
        >
          {t.maxOrderItemsMsg}
        </p>
      </div>

      <button
        type="button"
        onClick={onViewBag}
        aria-label={`${t.stickyBagItemCount(itemCount)}, ${formatINR(totalAmount)}, ${t.orderBtnShort}`}
        className="pointer-events-auto w-full rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-2.5 py-2 flex items-center justify-between gap-2 shadow-[0_12px_28px_-8px_rgba(29,78,216,0.58)] border border-[#1E3A8A] ring-1 ring-inset ring-white/15 transition-all active:scale-[0.985]"
      >
        {/* Left: ₹499 offer strip (light blue #DBEAFE badge, blue text) */}
        <div
          className={`px-2 py-1 rounded-xl flex items-center gap-1 shrink-0 text-[10px] font-extrabold leading-tight ${
            unlocked499
              ? 'bg-[#DBEAFE] text-[#1E3A8A] ring-1 ring-white/50'
              : 'bg-[#DBEAFE]/90 text-[#1E3A8A]'
          }`}
        >
          <Tag className="w-3 h-3 shrink-0 text-[#1D4ED8]" />
          <span className="whitespace-nowrap">
            {unlocked499 ? t.offer499UnlockedBadge : t.offer499Badge}
          </span>
        </div>

        {/* Center: total items | total amount */}
        <div className="flex-1 min-w-0 flex items-center justify-center gap-1.5 text-center px-0.5">
          <span className="text-[11px] font-semibold text-white/95 tabular-nums whitespace-nowrap truncate">
            {t.stickyBagItemCount(itemCount)}
          </span>
          <span className="text-white/50 text-[11px]">|</span>
          <span className="text-[12.5px] font-extrabold text-white tabular-nums whitespace-nowrap">
            {formatINR(totalAmount)}
          </span>
        </div>

        {/* Right: white Order button with bag icon, item count & arrow */}
        <div className="h-9 px-2.5 rounded-xl bg-white text-[#1E3A8A] flex items-center gap-1.5 shrink-0 shadow-sm">
          <ShoppingBag className="w-3.5 h-3.5 stroke-[2.3] shrink-0 text-[#1D4ED8]" />
          <span className="min-w-[18px] h-4.5 px-1 rounded-full bg-[#1D4ED8] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
            {itemCount}
          </span>
          <span className="text-[11.5px] font-extrabold whitespace-nowrap">
            {t.orderBtnShort}
          </span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] shrink-0 text-[#1D4ED8]" />
        </div>
      </button>
    </div>
  );
};
