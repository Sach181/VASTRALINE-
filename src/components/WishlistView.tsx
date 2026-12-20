import React from 'react';
import { ArrowLeft, Heart, ShoppingBag, Star } from 'lucide-react';
import {
  ShirtItem,
  ShirtSize,
  formatRupee,
  getDiscountPercent,
  getShirtText,
  getSwatchLabel,
  getThumbImage,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';
import { LazyImage } from './LazyImage';
import { useTapGuard } from '../utils/tapGuard';

interface WishlistViewProps {
  shirts: ShirtItem[];
  language: StoreLang;
  swatchByShirt: Record<string, string>;
  getEffectiveSize: (shirt: ShirtItem) => ShirtSize;
  onSelectCardSize: (shirtId: string, size: ShirtSize) => void;
  onRemoveWishlist: (shirtId: string) => void;
  onMoveToBag: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onOpenDetail: (shirt: ShirtItem) => void;
  onBack: () => void;
  cartFull: boolean;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  shirts,
  language,
  swatchByShirt,
  getEffectiveSize,
  onSelectCardSize,
  onRemoveWishlist,
  onMoveToBag,
  onOpenDetail,
  onBack,
  cartFull,
}) => {
  const t = STORE_STRINGS[language];
  const tap = useTapGuard();

  return (
    <section className="max-w-5xl mx-auto pb-12 w-full max-w-full">
      {/* Top Bar */}
      <div className="sticky top-14 z-20 bg-[#FAF7F2] border-b border-[#E5DDD0] px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={t.backAria}
            className="w-11 h-11 -ml-2 rounded-full hover:bg-[#EFE8DC] flex items-center justify-center text-[#2C241E] shrink-0"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
          <h1 className="text-[19px] sm:text-[21px] font-bold text-[#2C241E] leading-tight">
            {t.wishlistTitle}
          </h1>
        </div>
        <span className="text-[13px] font-semibold text-[#6A5B4E] tabular-nums shrink-0">
          {shirts.length}
        </span>
      </div>

      <div className="px-4 sm:px-6 pt-5">
        {shirts.length === 0 ? (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl px-6 py-12 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F3EEE6] flex items-center justify-center text-[#9E4B23]">
              <Heart className="w-7 h-7" />
            </div>
            <p className="text-[15.5px] font-medium text-[#2C241E] max-w-xs mx-auto leading-relaxed">
              {t.wishlistEmptyMsg}
            </p>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[46px] px-7 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14.5px] font-semibold"
            >
              {t.browseShirtsBtn}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[370px]:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {shirts.map((shirt) => {
              const swatch =
                shirt.swatches.find((sw) => sw.id === swatchByShirt[shirt.id]) ??
                shirt.swatches[0];
              const localized = getShirtText(shirt, language);
              const discountPct = getDiscountPercent(shirt.mrp, shirt.price);
              const size = getEffectiveSize(shirt);

              return (
                <article
                  key={`wl-${shirt.id}`}
                  className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[3/4] w-full bg-[#F4F0EA] overflow-hidden">
                    <button
                      type="button"
                      onPointerDown={tap.onPointerDown}
                      onPointerMove={tap.onPointerMove}
                      onPointerCancel={tap.onPointerCancel}
                      onClick={tap.guardClick(() => onOpenDetail(shirt))}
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
                      onClick={() => onRemoveWishlist(shirt.id)}
                      aria-label={t.wishlistRemoveAria}
                      className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 border border-[#E5DDD0] flex items-center justify-center"
                    >
                      <Heart className="w-4 h-4 fill-[#9E4B23] stroke-[#9E4B23]" />
                    </button>
                    <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 bg-white/95 border border-[#E5DDD0] rounded-lg px-2 py-0.5 text-[11.5px] font-bold text-[#2C241E] tabular-nums">
                      <span>{shirt.rating.toFixed(1)}</span>
                      <Star className="w-3 h-3 fill-[#B45B2A] stroke-[#B45B2A]" />
                    </div>
                  </div>

                  <div className="p-3 sm:p-4 flex flex-col flex-1 gap-2">
                    <h2 className="text-[14.5px] font-semibold text-[#2C241E] leading-snug line-clamp-2 min-h-[2.6em]">
                      {localized.name}
                    </h2>
                    <p className="text-[12px] text-[#6A5B4E]">
                      {getSwatchLabel(swatch, language)}
                    </p>

                    <div className="flex flex-wrap gap-1">
                      {shirt.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => onSelectCardSize(shirt.id, sz)}
                          className={`min-w-[32px] h-7 px-1.5 rounded-lg border text-[11px] font-semibold ${
                            sz === size
                              ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                              : 'bg-[#FAF7F2] text-[#2C241E] border-[#D8CBB8]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 tabular-nums pt-1">
                      <span className="text-[16px] font-bold text-[#2C241E]">
                        {formatRupee(shirt.price)}
                      </span>
                      {shirt.mrp > shirt.price && (
                        <span className="text-[12px] text-[#8C7C6E] line-through">
                          {formatRupee(shirt.mrp)}
                        </span>
                      )}
                      {discountPct > 0 && (
                        <span className="inline-block px-1.5 py-0.5 rounded bg-[#EEF1E7] text-[#4E5A3C] text-[10px] font-bold">
                          {t.discountOffTag(discountPct)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={cartFull}
                      onClick={() => onMoveToBag(shirt.id, swatch.id, size)}
                      className="mt-auto w-full min-h-[42px] px-3 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] disabled:bg-[#CFC5B8] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span>{t.moveToBagBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
