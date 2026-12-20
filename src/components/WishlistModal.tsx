import React from 'react';
import { ArrowLeft, Heart, Minus, Plus, Search } from 'lucide-react';
import { MAX_ORDER_ITEMS } from '../config/deliveryConfig';
import { formatINR } from '../data/catalog';
import { getProductText } from '../i18n/catalogTranslations';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage, Product, SizeOption } from '../types';
import { GarmentIllustration } from './ProductCard';

interface WishlistModalProps {
  isOpen: boolean;
  products: Product[];
  wishlistIds: string[];
  language: CustomerLanguage;
  cartCount: number;
  getProductQty: (productId: string) => number;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: SizeOption) => void;
  onDecrementProduct: (product: Product) => void;
  onMaxLimitAttempt: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenSearch: () => void;
  onClose: () => void;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  products,
  wishlistIds,
  language,
  cartCount,
  getProductQty,
  onToggleWishlist,
  onAddToCart,
  onDecrementProduct,
  onMaxLimitAttempt,
  onSelectProduct,
  onOpenSearch,
  onClose,
}) => {
  if (!isOpen) return null;

  const t = CUSTOMER_STRINGS[language];
  const isCartFull = cartCount >= MAX_ORDER_ITEMS;

  // Preserve most-recently-wishlisted order
  const productMap = new Map(products.map((p) => [p.id, p]));
  const savedProducts = wishlistIds
    .map((id) => productMap.get(id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-[44] bg-[#0F172A]/40 backdrop-blur-[2px] flex justify-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.wishlistTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] h-full bg-[#F8FAFC] flex flex-col overflow-hidden"
      >
        {/* Top Navy Header */}
        <header className="bg-[#0F172A] text-white px-3.5 py-3 border-b border-[#1E2A4A] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-[#60A5FA] fill-[#60A5FA] shrink-0" />
                <h1 className="text-[16px] font-bold leading-tight truncate">{t.wishlistTitle}</h1>
              </div>
              <p className="text-[11px] text-[#93C5FD] font-medium tabular-nums">
                {t.wishlistCountLabel(savedProducts.length)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t.searchPlaceholder}
            title={t.searchPlaceholder}
            className="w-9 h-9 rounded-full bg-white hover:bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shadow-sm shrink-0 transition-colors"
          >
            <Search className="w-4 h-4 stroke-[2.4]" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {isCartFull && savedProducts.length > 0 && (
            <p className="text-[11.5px] font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-2 text-center">
              {t.maxOrderItemsMsg}
            </p>
          )}

          {savedProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-12 text-center space-y-3 mt-6">
              <div className="w-14 h-14 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center mx-auto">
                <Heart className="w-7 h-7 text-[#1D4ED8]" />
              </div>
              <div className="space-y-1">
                <p className="text-[15.5px] font-bold text-[#0F172A]">{t.wishlistEmptyTitle}</p>
                <p className="text-[12.5px] text-[#64748B] max-w-[260px] mx-auto">
                  {t.wishlistEmptySub}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="mt-1 h-10 px-6 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[13px] font-bold transition-colors"
              >
                {t.browseShopBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 pb-4">
              {savedProducts.map((product) => {
                const loc = getProductText(product, language);
                const qty = getProductQty(product.id);
                const outOfStock = !product.active || product.stock <= 0;
                const defaultSize = product.sizes[1] ?? product.sizes[0] ?? 'M';

                return (
                  <article
                    key={product.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectProduct(product)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectProduct(product);
                      }
                    }}
                    className="group bg-white border border-[#E2E8F0] hover:border-[#93C5FD] rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-colors"
                  >
                    <div className="relative aspect-square w-full bg-[#F1F5F9] overflow-hidden">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={loc.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <GarmentIllustration variant={product.imageVariant} />
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(product.id);
                        }}
                        aria-label={`${t.removeFromWishlistAria}: ${loc.name}`}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 border border-[#E2E8F0] flex items-center justify-center shadow-sm hover:bg-[#EFF6FF] transition-colors"
                      >
                        <Heart className="w-4 h-4 text-[#1D4ED8] fill-[#1D4ED8]" />
                      </button>

                      {qty > 0 && (
                        <span className="absolute top-2 left-2 bg-[#0F172A] text-white text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums">
                          {qty}
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <h3 className="text-[12.5px] font-bold text-[#0F172A] leading-snug line-clamp-2">
                          {loc.name}
                        </h3>
                        <p className="text-[13.5px] font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                          {formatINR(product.price)}
                        </p>
                      </div>

                      {outOfStock ? (
                        <span className="h-8 w-full rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[10.5px] font-bold flex items-center justify-center">
                          {t.outOfStockTag}
                        </span>
                      ) : qty > 0 ? (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="h-8 w-full rounded-lg bg-[#1D4ED8] text-white flex items-center justify-between overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => onDecrementProduct(product)}
                            aria-label={`${t.decrementAriaLabel} ${loc.name}`}
                            className="w-9 h-full flex items-center justify-center hover:bg-[#1E40AF]"
                          >
                            <Minus className="w-3.5 h-3.5 stroke-[2.6]" />
                          </button>
                          <span className="text-[12px] font-extrabold tabular-nums">{qty}</span>
                          <button
                            type="button"
                            disabled={isCartFull}
                            onClick={() => {
                              if (isCartFull) {
                                onMaxLimitAttempt();
                                return;
                              }
                              onAddToCart(product, defaultSize);
                            }}
                            aria-label={
                              isCartFull
                                ? t.maxOrderItemsMsg
                                : `${t.incrementAriaLabel} ${loc.name}`
                            }
                            className={`w-9 h-full flex items-center justify-center transition-colors ${
                              isCartFull
                                ? 'bg-[#94A3B8] text-white/80 cursor-not-allowed'
                                : 'hover:bg-[#1E40AF]'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isCartFull}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isCartFull) {
                              onMaxLimitAttempt();
                              return;
                            }
                            onAddToCart(product, defaultSize);
                          }}
                          className={`h-8 w-full rounded-lg border text-[11.5px] font-extrabold inline-flex items-center justify-center gap-0.5 transition-colors ${
                            isCartFull
                              ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                              : 'border-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white'
                          }`}
                        >
                          <Plus className="w-3 h-3 stroke-[2.6]" />
                          <span>{t.addBtnLabel}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
