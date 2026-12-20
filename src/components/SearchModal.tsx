import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, Clock, Heart, Minus, Plus, Search, Sparkles, X } from 'lucide-react';
import { MAX_ORDER_ITEMS } from '../config/deliveryConfig';
import { formatINR } from '../data/catalog';
import { getProductText } from '../i18n/catalogTranslations';
import { CATEGORY_LABELS, CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage, Product, SizeOption } from '../types';
import { searchCatalogProducts } from '../utils/productHelpers';
import { GarmentIllustration } from './ProductCard';

interface SearchModalProps {
  isOpen: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  products: Product[];
  language: CustomerLanguage;
  recentSearches: string[];
  onSaveRecentSearch: (term: string) => void;
  onClearRecentSearches: () => void;
  cartCount: number;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  getProductQty: (productId: string) => number;
  onAddToCart: (product: Product, size: SizeOption) => void;
  onDecrementProduct: (product: Product) => void;
  onMaxLimitAttempt: () => void;
  onSelectProduct: (product: Product) => void;
  onClose: () => void;
}

const POPULAR_TAGS = [
  'Shirts',
  'Jeans',
  'Kurta',
  'Sneakers',
  'Chappal',
  'Grocery',
  'Backpack',
  'Bottle',
] as const;

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  query,
  onQueryChange,
  products,
  language,
  recentSearches,
  onSaveRecentSearch,
  onClearRecentSearches,
  cartCount,
  wishlistIds,
  onToggleWishlist,
  getProductQty,
  onAddToCart,
  onDecrementProduct,
  onMaxLimitAttempt,
  onSelectProduct,
  onClose,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  const results = useMemo(
    () => searchCatalogProducts(products, query, language),
    [products, query, language]
  );

  if (!isOpen) return null;

  const isCartFull = cartCount >= MAX_ORDER_ITEMS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSaveRecentSearch(query.trim());
    }
  };

  const handlePickChip = (term: string) => {
    onQueryChange(term);
    onSaveRecentSearch(term);
  };

  const handleOpenResult = (prod: Product) => {
    if (query.trim()) {
      onSaveRecentSearch(query.trim());
    }
    onSelectProduct(prod);
  };

  return (
    <div
      className="fixed inset-0 z-[45] bg-[#0F172A]/40 backdrop-blur-[2px] flex justify-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.searchPlaceholder}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] h-full bg-[#F8FAFC] flex flex-col overflow-hidden"
      >
        {/* Top Navy Search Header */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#0F172A] px-3 py-3 flex items-center gap-2 border-b border-[#1E2A4A] shrink-0"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full h-10 pl-9 pr-8 rounded-xl bg-white text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#60A5FA]"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {!query.trim() ? (
            <>
              {recentSearches.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[13px] font-bold text-[#0F172A] inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>{t.recentSearchesTitle}</span>
                    </h2>
                    <button
                      type="button"
                      onClick={onClearRecentSearches}
                      className="text-[11.5px] font-semibold text-[#1D4ED8] hover:underline"
                    >
                      {t.clearAllBtn}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handlePickChip(term)}
                        className="h-8 px-3 rounded-full bg-white border border-[#E2E8F0] hover:border-[#1D4ED8] text-[12px] font-medium text-[#0F172A] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section className="space-y-2.5">
                <h2 className="text-[13px] font-bold text-[#0F172A] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>{t.popularTagsTitle}</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handlePickChip(tag)}
                      className="h-8 px-3.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] hover:bg-[#DBEAFE] text-[12px] font-semibold text-[#1E3A8A] transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </section>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white px-4 py-8 text-center space-y-1.5">
                <Search className="w-7 h-7 text-[#93C5FD] mx-auto" />
                <p className="text-[14px] font-bold text-[#0F172A]">{t.searchPromptTitle}</p>
                <p className="text-[12px] text-[#64748B]">{t.searchPromptSub}</p>
              </div>
            </>
          ) : (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-bold text-[#0F172A]">
                  {t.searchResultsCount(results.length)}
                </p>
                {isCartFull && (
                  <span className="text-[10.5px] font-bold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 rounded-full">
                    {t.maxOrderItemsMsg}
                  </span>
                )}
              </div>

              {results.length === 0 ? (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white px-4 py-10 text-center space-y-2">
                  <p className="text-[14.5px] font-bold text-[#0F172A]">{t.noProductsTitle}</p>
                  <p className="text-[12px] text-[#64748B]">{t.noProductsSubtitle}</p>
                  <button
                    type="button"
                    onClick={() => onQueryChange('')}
                    className="mt-1 h-9 px-4 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold"
                  >
                    {t.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {results.map((product) => {
                    const loc = getProductText(product, language);
                    const catLabel = CATEGORY_LABELS[language][product.category];
                    const qty = getProductQty(product.id);
                    const outOfStock = !product.active || product.stock <= 0;
                    const defaultSize = product.sizes[1] ?? product.sizes[0] ?? 'M';

                    return (
                      <div
                        key={product.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleOpenResult(product)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleOpenResult(product);
                          }
                        }}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-2.5 flex items-center gap-3 hover:border-[#93C5FD] transition-colors cursor-pointer"
                      >
                        <div className="w-16 h-16 rounded-xl bg-[#F1F5F9] overflow-hidden shrink-0">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={loc.name}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <GarmentIllustration variant={product.imageVariant} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-bold text-[#0F172A] truncate">
                            {loc.name}
                          </p>
                          <p className="text-[11px] text-[#64748B] truncate">
                            {catLabel} · {loc.fabric}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[13.5px] font-extrabold text-[#0F172A] tabular-nums">
                              {formatINR(product.price)}
                            </span>
                            {outOfStock && (
                              <span className="text-[9.5px] font-bold text-[#DC2626] bg-[#FEF2F2] px-1.5 py-0.5 rounded">
                                {t.outOfStockTag}
                              </span>
                            )}
                          </div>
                        </div>

                        <div
                          className="shrink-0 flex items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-label={
                              wishlistIds.includes(product.id)
                                ? `${t.removeFromWishlistAria}: ${loc.name}`
                                : `${t.addToWishlistAria}: ${loc.name}`
                            }
                            aria-pressed={wishlistIds.includes(product.id)}
                            className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] flex items-center justify-center shrink-0 transition-transform active:scale-90"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                wishlistIds.includes(product.id)
                                  ? 'text-[#1D4ED8] fill-[#1D4ED8]'
                                  : 'text-[#64748B]'
                              }`}
                            />
                          </button>
                          {outOfStock ? (
                            <span className="text-[10.5px] font-semibold text-[#64748B]">
                              {t.outOfStockTag}
                            </span>
                          ) : qty > 0 ? (
                            <div className="h-8 rounded-lg bg-[#1D4ED8] text-white inline-flex items-center overflow-hidden">
                              <button
                                type="button"
                                onClick={() => onDecrementProduct(product)}
                                aria-label={t.decrementAriaLabel}
                                className="w-7 h-full flex items-center justify-center hover:bg-[#1E40AF]"
                              >
                                <Minus className="w-3 h-3 stroke-[2.6]" />
                              </button>
                              <span className="min-w-[18px] text-center text-[11.5px] font-extrabold tabular-nums">
                                {qty}
                              </span>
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
                                aria-label={t.incrementAriaLabel}
                                className="w-7 h-full flex items-center justify-center hover:bg-[#1E40AF] disabled:opacity-45"
                              >
                                <Plus className="w-3 h-3 stroke-[2.6]" />
                              </button>
                            </div>
                          ) : (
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
                              className={`h-8 px-3 rounded-lg border text-[11.5px] font-extrabold inline-flex items-center gap-0.5 transition-colors ${
                                isCartFull
                                  ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#64748B] cursor-not-allowed'
                                  : 'border-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8]'
                              }`}
                            >
                              <Plus className="w-3 h-3 stroke-[2.6]" />
                              <span>{t.addBtnLabel}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
