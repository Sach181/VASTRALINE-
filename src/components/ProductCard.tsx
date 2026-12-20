import React, { useState } from 'react';
import { Plus, Minus, Heart } from 'lucide-react';
import { CustomerLanguage, Product } from '../types';
import { formatINR } from '../data/catalog';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { getProductText } from '../i18n/catalogTranslations';

interface ProductCardProps {
  product: Product;
  qtyInCart: number;
  cartFull: boolean;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  language: CustomerLanguage;
  onAdd: (product: Product) => void;
  onDecrement: (product: Product) => void;
  onMaxLimitAttempt: () => void;
  onOrderNow: (product: Product) => void;
  onSelect: (product: Product) => void;
  compact?: boolean;
  badgeLabel?: string;
}

export const GarmentIllustration: React.FC<{ variant: Product['imageVariant'] }> = ({ variant }) => {
  if (variant === 'trousers-khaki') {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F3F1EC] p-4">
        <svg viewBox="0 0 120 140" className="w-full h-full max-h-[130px]" aria-hidden="true">
          <path
            d="M34 16 L86 16 L92 126 L68 126 L60 56 L52 126 L28 126 Z"
            fill="#C7B69E"
            stroke="#9C8970"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="34" y1="25" x2="86" y2="25" stroke="#8C7961" strokeWidth="1.5" />
          <line x1="46" y1="25" x2="42" y2="56" stroke="#8C7961" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="74" y1="25" x2="78" y2="56" stroke="#8C7961" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="60" cy="20.5" r="2" fill="#6F5E48" />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#F3F1EC] p-4">
      <svg viewBox="0 0 120 140" className="w-full h-full max-h-[130px]" aria-hidden="true">
        <path
          d="M46 14 Q60 22 74 14 L96 28 L104 68 L88 72 L84 46 L84 124 L36 124 L36 46 L32 72 L16 68 L24 28 Z"
          fill="#BCC8B8"
          stroke="#7E8D79"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M48 15 L60 24 L72 15" fill="none" stroke="#6E7C69" strokeWidth="1.5" />
        <line x1="60" y1="24" x2="60" y2="58" stroke="#6E7C69" strokeWidth="1.5" />
        <circle cx="60" cy="34" r="1.5" fill="#5D6B59" />
        <circle cx="60" cy="44" r="1.5" fill="#5D6B59" />
      </svg>
    </div>
  );
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  qtyInCart,
  cartFull,
  isWishlisted = false,
  onToggleWishlist,
  language,
  onAdd,
  onDecrement,
  onMaxLimitAttempt,
  onSelect,
  compact = false,
  badgeLabel,
}) => {
  const [imgError, setImgError] = useState(false);
  const t = CUSTOMER_STRINGS[language];
  const localizedName = getProductText(product, language).name;
  const inCart = qtyInCart > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartFull) {
      onMaxLimitAttempt();
      return;
    }
    onAdd(product);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDecrement(product);
  };

  return (
    <div
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      className={`group bg-white border rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
        inCart ? 'border-[#1D4ED8]/55 shadow-[0_6px_18px_-8px_rgba(29,78,216,0.35)]' : 'border-[#E2E8F0]'
      } ${compact ? 'w-[152px] shrink-0' : 'w-full'}`}
    >
      <div className="relative aspect-square w-full bg-[#F1F5F9] overflow-hidden">
        {product.image && !imgError ? (
          <img
            src={product.image}
            alt={localizedName}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <GarmentIllustration variant={product.imageVariant} />
        )}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={
              isWishlisted
                ? `${t.removeFromWishlistAria}: ${localizedName}`
                : `${t.addToWishlistAria}: ${localizedName}`
            }
            aria-pressed={isWishlisted}
            className="absolute top-2 left-2 z-10 w-8 h-8 rounded-full bg-white/92 hover:bg-white border border-[#E2E8F0] flex items-center justify-center shadow-sm transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted
                  ? 'text-[#1D4ED8] fill-[#1D4ED8]'
                  : 'text-[#64748B] hover:text-[#1D4ED8]'
              }`}
            />
          </button>
        )}
        {inCart && (
          <span className="absolute top-2 right-2 bg-[#0F172A] text-white text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums shadow-sm ring-1 ring-white/25">
            {qtyInCart}
          </span>
        )}
        {badgeLabel && (
          <span className="pointer-events-none absolute bottom-2 left-2 bg-[#0F172A]/88 text-white text-[9.5px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            {badgeLabel}
          </span>
        )}
      </div>

      <div className="p-2.5 flex flex-col justify-between flex-1 gap-2">
        <h3 className="text-[13px] font-bold text-[#0F172A] leading-snug line-clamp-2">
          {localizedName}
        </h3>

        <div className="space-y-2 pt-0.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[13.5px] font-bold text-[#0F172A] tabular-nums">
              {formatINR(product.price)}
            </span>

            {inCart ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="h-8 rounded-lg bg-[#1D4ED8] text-white inline-flex items-center overflow-hidden shrink-0 shadow-sm"
              >
                <button
                  type="button"
                  onClick={handleDecrement}
                  aria-label={`${t.decrementAriaLabel} ${localizedName}`}
                  className="w-7 h-8 flex items-center justify-center hover:bg-[#1E40AF] active:bg-[#1E3A8A] transition-colors"
                >
                  <Minus className="w-3 h-3 stroke-[2.8]" />
                </button>
                <span className="min-w-[18px] text-center text-[12px] font-extrabold tabular-nums">
                  {qtyInCart}
                </span>
                <button
                  type="button"
                  disabled={cartFull}
                  aria-disabled={cartFull}
                  onClick={handleQuickAdd}
                  aria-label={cartFull ? t.maxOrderItemsMsg : `${t.incrementAriaLabel} ${localizedName}`}
                  className={`w-7 h-8 flex items-center justify-center transition-colors ${
                    cartFull
                      ? 'bg-[#94A3B8] text-white/80 cursor-not-allowed'
                      : 'hover:bg-[#1E40AF] active:bg-[#1E3A8A]'
                  }`}
                >
                  <Plus className="w-3 h-3 stroke-[2.8]" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={cartFull}
                aria-disabled={cartFull}
                onClick={handleQuickAdd}
                aria-label={cartFull ? t.maxOrderItemsMsg : `${t.addBtnLabel} ${localizedName}`}
                className={`h-8 px-3 rounded-lg border-[1.5px] text-[11.5px] font-extrabold tracking-wide shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#1D4ED8] ${
                  cartFull
                    ? 'border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                    : 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white active:scale-95'
                }`}
              >
                {t.addBtnLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
