import React, { useEffect, useState } from 'react';
import { Clock, Heart, Minus, Plus, Star } from 'lucide-react';
import {
  ShirtItem,
  ShirtSize,
  formatRupee,
  getDiscountPercent,
  getShirtText,
  getThumbImage,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';
import { LazyImage } from './LazyImage';
import { useTapGuard } from '../utils/tapGuard';

interface DealsOfTheDayProps {
  shirts: ShirtItem[];
  language: StoreLang;
  wishlistIds: string[];
  onToggleWishlist: (shirtId: string) => void;
  getEffectiveSize: (shirt: ShirtItem) => ShirtSize;
  getEntryQty: (shirtId: string, swatchId: string, size: ShirtSize) => number;
  onQuickAdd: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onUpdateQty: (shirtId: string, swatchId: string, size: ShirtSize, delta: number) => void;
  onOpenDetail: (shirt: ShirtItem) => void;
  cartFull: boolean;
}

function getSecondsUntilMidnight(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.floor((end.getTime() - now.getTime()) / 1000);
  return diff > 0 ? diff : 3600 * 6;
}

function formatTimer(totalSec: number) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return {
    h: String(h).padStart(2, '0'),
    m: String(m).padStart(2, '0'),
    s: String(s).padStart(2, '0'),
  };
}

const DealCountdownTimer: React.FC<{ label: string }> = React.memo(({ label }) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => getSecondsUntilMidnight());

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : getSecondsUntilMidnight()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const timer = formatTimer(secondsLeft);

  return (
    <div
      className="inline-flex items-center gap-2 bg-[#2C241E] text-[#FAF7F2] px-3 py-2 rounded-xl text-[12px] font-semibold tabular-nums"
      aria-live="polite"
    >
      <Clock className="w-3.5 h-3.5 text-[#F2B78A] shrink-0" />
      <span className="text-[#E5D6C5] hidden min-[370px]:inline">{label}</span>
      <span className="tracking-wider">
        {timer.h}:{timer.m}:{timer.s}
      </span>
    </div>
  );
});

export const DealsOfTheDay: React.FC<DealsOfTheDayProps> = React.memo(
  ({
    shirts,
    language,
    wishlistIds,
    onToggleWishlist,
    getEffectiveSize,
    getEntryQty,
    onQuickAdd,
    onUpdateQty,
    onOpenDetail,
    cartFull,
  }) => {
    const t = STORE_STRINGS[language];
    const tap = useTapGuard();

    return (
      <section
        aria-labelledby="deals-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 w-full max-w-full min-w-0"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <p className="text-[12.5px] font-medium text-[#9E4B23] mb-0.5">{t.dealsSub}</p>
            <h2
              id="deals-heading"
              className="text-[22px] sm:text-[26px] font-bold text-[#2C241E] leading-tight"
            >
              {t.dealsHeading}
            </h2>
          </div>

          <DealCountdownTimer label={t.dealsEndsIn} />
        </div>

        <div className="w-full max-w-full flex gap-3 overflow-x-auto no-scrollbar horizontal-rail pb-1">
          {shirts.map((shirt) => {
            const swatch = shirt.swatches[0];
            const localized = getShirtText(shirt, language);
            const discountPct = getDiscountPercent(shirt.mrp, shirt.price);
            const wishlisted = wishlistIds.includes(shirt.id);
            const sz = getEffectiveSize(shirt);
            const qty = getEntryQty(shirt.id, swatch.id, sz);

            return (
              <article
                key={`deal-${shirt.id}`}
                className="w-[178px] sm:w-[204px] shrink-0 bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[3/4] w-full bg-[#F4F0EA] overflow-hidden">
                  <button
                    type="button"
                    onPointerDown={tap.onPointerDown}
                    onPointerMove={tap.onPointerMove}
                    onPointerCancel={tap.onPointerCancel}
                    onClick={tap.guardClick(() => onOpenDetail(shirt))}
                    aria-label={t.viewDetailAria(localized.name)}
                    className="w-full h-full block"
                  >
                    <LazyImage
                      src={getThumbImage(swatch.image)}
                      alt={localized.name}
                      fallbackLabel={localized.name}
                    />
                  </button>

                  <button
                    type="button"
                    onPointerDown={tap.onPointerDown}
                    onPointerMove={tap.onPointerMove}
                    onPointerCancel={tap.onPointerCancel}
                    onClick={tap.guardClick(() => onToggleWishlist(shirt.id))}
                    aria-pressed={wishlisted}
                    aria-label={wishlisted ? t.wishlistRemoveAria : t.wishlistAddAria}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 border border-[#E5DDD0] flex items-center justify-center"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlisted ? 'fill-[#9E4B23] stroke-[#9E4B23]' : 'stroke-[#2C241E]'
                      }`}
                    />
                  </button>

                  <div className="absolute bottom-2 left-2 inline-flex items-center gap-1 bg-white/95 border border-[#E5DDD0] rounded-lg px-1.5 py-0.5 text-[11px] font-bold text-[#2C241E] tabular-nums pointer-events-none">
                    <span>{shirt.rating.toFixed(1)}</span>
                    <Star className="w-3 h-3 fill-[#B45B2A] stroke-[#B45B2A]" />
                  </div>
                </div>

                <div className="p-3 flex flex-col flex-1 gap-1.5">
                  <button
                    type="button"
                    onPointerDown={tap.onPointerDown}
                    onPointerMove={tap.onPointerMove}
                    onPointerCancel={tap.onPointerCancel}
                    onClick={tap.guardClick(() => onOpenDetail(shirt))}
                    className="text-left"
                  >
                    <h3 className="text-[13.5px] font-semibold text-[#2C241E] leading-snug line-clamp-2 min-h-[2.6em]">
                      {localized.name}
                    </h3>
                  </button>

                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                      <span className="text-[15px] font-bold text-[#2C241E]">
                        {formatRupee(shirt.price)}
                      </span>
                      {shirt.mrp > shirt.price && (
                        <span className="text-[11.5px] text-[#8C7C6E] line-through">
                          {formatRupee(shirt.mrp)}
                        </span>
                      )}
                      {discountPct > 0 && (
                        <span className="inline-block px-1.5 py-0.5 rounded bg-[#EEF1E7] text-[#4E5A3C] text-[10px] font-bold">
                          {t.discountOffTag(discountPct)}
                        </span>
                      )}
                    </div>
                    {shirt.stockLeft <= 5 && (
                      <p className="text-[11px] font-semibold text-[#9E4B23]">
                        {t.lowStock(shirt.stockLeft)}
                      </p>
                    )}
                  </div>

                  {qty === 0 ? (
                    <button
                      type="button"
                      disabled={cartFull || shirt.stockLeft <= 0}
                      onPointerDown={tap.onPointerDown}
                      onPointerMove={tap.onPointerMove}
                      onPointerCancel={tap.onPointerCancel}
                      onClick={tap.guardClick(() => onQuickAdd(shirt.id, swatch.id, sz))}
                      className="mt-auto w-full min-h-[40px] px-3 rounded-full bg-[#9E4B23] hover:bg-[#833D1B] disabled:bg-[#CFC5B8] text-white text-[13px] font-semibold whitespace-nowrap"
                    >
                      {t.addToCartCardBtn}
                    </button>
                  ) : (
                    <div
                      className="mt-auto w-full min-h-[40px] rounded-full bg-[#2C241E] text-[#FAF7F2] flex items-center justify-between px-1"
                      role="group"
                      aria-label={localized.name}
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateQty(shirt.id, swatch.id, sz, -1)}
                        aria-label={t.decreaseAria}
                        className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                      <span className="text-[12px] font-semibold tabular-nums whitespace-nowrap">
                        {t.inCartCount(qty)}
                      </span>
                      <button
                        type="button"
                        disabled={cartFull || qty >= shirt.stockLeft}
                        onClick={() => onUpdateQty(shirt.id, swatch.id, sz, 1)}
                        aria-label={t.increaseAria}
                        className="w-8 h-8 rounded-full hover:bg-white/15 disabled:opacity-35 flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }
);
