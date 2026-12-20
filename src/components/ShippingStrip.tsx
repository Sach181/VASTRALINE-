import React from 'react';
import { Truck, CheckCircle2 } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, formatINR } from '../data/catalog';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage } from '../types';

interface ShippingStripProps {
  cartTotal: number;
  threshold?: number;
  language: CustomerLanguage;
  children?: React.ReactNode;
}

export const ShippingStrip: React.FC<ShippingStripProps> = ({
  cartTotal,
  threshold = FREE_SHIPPING_THRESHOLD,
  language,
  children,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const safeThreshold = Math.max(1, threshold);
  const remaining = Math.max(0, safeThreshold - cartTotal);
  const pct = Math.min(100, Math.round((cartTotal / safeThreshold) * 100));
  const unlocked = cartTotal >= safeThreshold;

  return (
    <section
      aria-label="Free shipping tracker and quick picks"
      className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl p-3.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#0F172A] leading-snug">
          {unlocked ? (
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          ) : (
            <Truck className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          )}
          <span>
            {unlocked
              ? t.freeShippingUnlocked
              : t.freeShippingRemaining(formatINR(safeThreshold), formatINR(remaining))}
          </span>
        </div>
        <span className="text-[12.5px] font-bold text-[#1D4ED8] tabular-nums shrink-0">
          {pct}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2.5 h-1.5 w-full bg-[#DBEAFE] rounded-full overflow-hidden"
      >
        <div
          className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      {children && <div className="mt-3.5">{children}</div>}
    </section>
  );
};
