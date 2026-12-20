import React from 'react';
import { Heart, Minus, Plus, Star } from 'lucide-react';
import {
  ShirtItem,
  ShirtSize,
  ShirtSwatch,
  formatRupee,
  getDiscountPercent,
  getShirtText,
  getSwatchLabel,
  getThumbImage,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';
import { LazyImage } from './LazyImage';
import { useTapGuard } from '../utils/tapGuard';

interface ShirtCardProps {
  shirt: ShirtItem;
  language: StoreLang;
  selectedSwatch: ShirtSwatch;
  onSelectSwatch: (shirtId: string, swatchId: string) => void;
  selectedSize: ShirtSize;
  onSelectSize: (shirtId: string, size: ShirtSize) => void;
  isWishlisted: boolean;
  onToggleWishlist: (shirtId: string) => void;
  quantityInCart: number;
  cartFull: boolean;
  onAdd: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onIncrement: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onDecrement: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onOpenDetail: (shirt: ShirtItem) => void;
}

export const ShirtCard: React.FC<ShirtCardProps> = React.memo(
  ({
    shirt,
    language,
    selectedSwatch,
    onSelectSwatch,
    selectedSize,
    onSelectSize,
    isWishlisted,
    onToggleWishlist,
    quantityInCart,
    cartFull,
    onAdd,
    onIncrement,
    onDecrement,
    onOpenDetail,
  }) => {
    const t = STORE_STRINGS[language];
    const localized = getShirtText(shirt, language);
    const swatchLabel = getSwatchLabel(selectedSwatch, language);
    const discountPct = getDiscountPercent(shirt.mrp, shirt.price);
    const thumbSrc = getThumbImage(selectedSwatch.image);
    const tap = useTapGuard();

    return (
      <article className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden flex flex-col min-w-0">
        {/* Uniform 3:4 Studio Product Thumbnail (max 400px) with Heart + Rating Badge */}
        <div className="relative w-full aspect-[3/4] bg-[#F4F0EA] overflow-hidden">
          <button
            type="button"
            onPointerDown={tap.onPointerDown}
            onPointerMove={tap.onPointerMove}
            onPointerCancel={tap.onPointerCancel}
            onClick={tap.guardClick(() => onOpenDetail(shirt))}
            aria-label={t.viewDetailAria(localized.name)}
            className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9E4B23]"
          >
            <LazyImage
              src={thumbSrc}
              alt={`${localized.name} - ${swatchLabel}`}
              fallbackLabel={localized.name}
            />
          </button>

          {/* Wishlist Heart Icon (Top-Right) */}
          <button
            type="button"
            onPointerDown={tap.onPointerDown}
            onPointerMove={tap.onPointerMove}
            onPointerCancel={tap.onPointerCancel}
            onClick={tap.guardClick((e) => {
              e.stopPropagation();
              onToggleWishlist(shirt.id);
            })}
            aria-pressed={isWishlisted}
            aria-label={isWishlisted ? t.wishlistRemoveAria : t.wishlistAddAria}
            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 border border-[#E5DDD0] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23]"
          >
            <Heart
              className={`w-[17px] h-[17px] ${
                isWishlisted ? 'fill-[#9E4B23] stroke-[#9E4B23]' : 'stroke-[#2C241E]'
              }`}
            />
          </button>

          {/* Star Rating Badge (Bottom-Left) */}
          <div
            className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 bg-white/95 border border-[#E5DDD0] rounded-lg px-2 py-0.5 text-[11.5px] font-bold text-[#2C241E] tabular-nums pointer-events-none"
            aria-label={`${shirt.rating} out of 5`}
          >
            <span>{shirt.rating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-[#B45B2A] stroke-[#B45B2A]" />
          </div>
        </div>

        {/* Card Content */}
        <div className="p-3 sm:p-4 flex flex-col flex-1 gap-2 min-w-0">
          <p className="text-[11.5px] text-[#6A5B4E] leading-snug">
            {localized.fabric}
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            {localized.fit}
          </p>

          <button
            type="button"
            onPointerDown={tap.onPointerDown}
            onPointerMove={tap.onPointerMove}
            onPointerCancel={tap.onPointerCancel}
            onClick={tap.guardClick(() => onOpenDetail(shirt))}
            className="text-left focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="text-[14.5px] sm:text-[15.5px] font-semibold text-[#2C241E] leading-snug line-clamp-2 min-h-[2.6em]">
              {localized.name}
            </h3>
          </button>

          {/* Color Swatches + Full Color Name */}
          <div className="space-y-1">
            <p className="text-[11.5px] text-[#6A5B4E] leading-tight">
              {t.colorLabel}: <span className="font-medium text-[#2C241E]">{swatchLabel}</span>
            </p>
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="radiogroup"
              aria-label={`${localized.name} ${t.colorLabel}`}
            >
              {shirt.swatches.map((swatch) => {
                const active = swatch.id === selectedSwatch.id;
                const swName = getSwatchLabel(swatch, language);
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={swName}
                    title={swName}
                    onClick={() => onSelectSwatch(shirt.id, swatch.id)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      active ? 'ring-2 ring-[#2C241E] ring-offset-2 ring-offset-white' : ''
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-[#2C241E]/15 block"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Size Selection */}
          <div
            className="flex flex-wrap gap-1.5 pt-0.5"
            role="group"
            aria-label={`${localized.name} ${t.selectSizeLabel}`}
          >
            {shirt.sizes.map((sz) => {
              const active = sz === selectedSize;
              return (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectSize(shirt.id, sz)}
                  className={`min-w-[32px] h-8 px-1.5 rounded-lg border text-[11px] font-semibold ${
                    active
                      ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                      : 'bg-[#FAF7F2] text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>

          {/* Price + Strikethrough MRP + % OFF + Stepper */}
          <div className="mt-auto pt-2.5 flex flex-col gap-2 border-t border-[#F0EAE0]">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                <span className="text-[16.5px] font-bold text-[#2C241E]">
                  {formatRupee(shirt.price)}
                </span>
                {shirt.mrp > shirt.price && (
                  <span className="text-[12px] text-[#8C7C6E] line-through">
                    {formatRupee(shirt.mrp)}
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="inline-block px-1.5 py-0.5 rounded-md bg-[#EEF1E7] text-[#4E5A3C] border border-[#CDD4BA] text-[10px] font-bold whitespace-nowrap">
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

            {quantityInCart === 0 ? (
              <button
                type="button"
                onClick={() => onAdd(shirt.id, selectedSwatch.id, selectedSize)}
                disabled={cartFull || shirt.stockLeft <= 0}
                className="w-full min-h-[42px] px-3 py-2 rounded-full bg-[#9E4B23] hover:bg-[#833D1B] disabled:bg-[#CFC5B8] disabled:text-[#6A5B4E] text-white text-[13.5px] font-semibold whitespace-nowrap"
              >
                {t.addToCartCardBtn}
              </button>
            ) : (
              <div
                className="w-full min-h-[42px] rounded-full bg-[#2C241E] text-[#FAF7F2] flex items-center justify-between px-1.5"
                role="group"
                aria-label={localized.name}
              >
                <button
                  type="button"
                  onClick={() => onDecrement(shirt.id, selectedSwatch.id, selectedSize)}
                  aria-label={t.decreaseAria}
                  className="w-9 h-9 rounded-full hover:bg-white/15 active:bg-white/25 flex items-center justify-center"
                >
                  <Minus className="w-4 h-4 stroke-[2.5]" />
                </button>
                <span className="text-[12.5px] font-semibold tabular-nums whitespace-nowrap px-1">
                  {t.inCartCount(quantityInCart)}
                </span>
                <button
                  type="button"
                  onClick={() => onIncrement(shirt.id, selectedSwatch.id, selectedSize)}
                  disabled={cartFull || quantityInCart >= shirt.stockLeft}
                  title={
                    quantityInCart >= shirt.stockLeft
                      ? t.stockMaxReached(shirt.stockLeft)
                      : undefined
                  }
                  aria-label={t.increaseAria}
                  className="w-9 h-9 rounded-full hover:bg-white/15 active:bg-white/25 disabled:opacity-35 flex items-center justify-center"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }
);
