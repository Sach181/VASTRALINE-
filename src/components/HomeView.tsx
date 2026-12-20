import React, { useMemo } from 'react';
import {
  ArrowRight,
  Flame,
  Footprints,
  Package,
  Shirt,
  ShoppingBasket,
  Tag,
} from 'lucide-react';
import { STORE_SECTIONS, formatINR } from '../data/catalog';
import { CUSTOMER_STRINGS, SECTION_META } from '../i18n/customerStrings';
import {
  CategoryId,
  CustomerLanguage,
  HighlightLook,
  Product,
  StoreSection,
} from '../types';
import { ProductCard } from './ProductCard';
import { ShippingStrip } from './ShippingStrip';

interface HomeViewProps {
  products: Product[];
  weeklyHighlights: HighlightLook[];
  freeShippingThreshold: number;
  language: CustomerLanguage;
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  onSelectSection: (section: StoreSection) => void;
  onClearSearch: () => void;
  cartTotal: number;
  cartFull: boolean;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  getProductQty: (productId: string) => number;
  onQuickAdd: (product: Product) => void;
  onDecrement: (product: Product) => void;
  onMaxLimitAttempt: () => void;
  onOrderNow: () => void;
  onSelectProduct: (product: Product) => void;
  onSeeAllLooks: () => void;
  onSelectLook: (look: HighlightLook) => void;
}

const SECTION_ICONS: Record<StoreSection, React.ReactNode> = {
  clothing: <Shirt className="w-3.5 h-3.5 stroke-[2.2]" />,
  footwear: <Footprints className="w-3.5 h-3.5 stroke-[2.2]" />,
  grocery: <ShoppingBasket className="w-3.5 h-3.5 stroke-[2.2]" />,
  other: <Package className="w-3.5 h-3.5 stroke-[2.2]" />,
};

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  freeShippingThreshold,
  language,
  onSelectSection,
  cartTotal,
  cartFull,
  wishlistIds,
  onToggleWishlist,
  getProductQty,
  onQuickAdd,
  onDecrement,
  onMaxLimitAttempt,
  onOrderNow,
  onSelectProduct,
  onSeeAllLooks,
}) => {
  const t = CUSTOMER_STRINGS[language];

  const trendingProducts = useMemo(() => {
    const marked = products.filter((p) => p.trending);
    return marked.length > 0 ? marked : products.slice(0, 6);
  }, [products]);

  const sectionCards = useMemo(() => {
    return STORE_SECTIONS.map((tile) => {
      const items = products.filter((p) => (p.section ?? 'clothing') === tile.id);
      const minPrice = items.length > 0 ? Math.min(...items.map((p) => p.price)) : 299;
      return {
        ...tile,
        count: items.length,
        minPrice,
      };
    });
  }, [products]);

  return (
    <div className="px-4 pt-3.5 pb-6 space-y-5">
      {/* 1. TOP ROW: 4 Category Tiles (Kapde | Chappal aur Jute | Grocery | Aur Samaan) */}
      <section aria-label={t.categoriesTitle}>
        <div className="grid grid-cols-4 gap-2">
          {STORE_SECTIONS.map((tile) => {
            const meta = SECTION_META[language][tile.id];
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => onSelectSection(tile.id)}
                className="group flex flex-col items-center gap-1.5 text-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] active:scale-95 transition-transform"
              >
                <div
                  className={`relative w-full aspect-square rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white group-hover:border-[#1D4ED8] shadow-[0_2px_10px_-4px_rgba(15,23,42,0.12)] transition-colors ${tile.accentBg}`}
                >
                  <img
                    src={tile.image}
                    alt={meta.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <span className="text-[11px] font-bold text-[#0F172A] leading-tight line-clamp-2 min-h-[28px] flex items-start justify-center px-0.5">
                  {meta.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. "Trending Abhi" Section (directly below the 4 category tiles) */}
      {trendingProducts.length > 0 && (
        <section aria-labelledby="trending-now-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4 fill-[#1D4ED8]/20" />
              </span>
              <div className="min-w-0">
                <h2
                  id="trending-now-heading"
                  className="text-[17.5px] font-bold text-[#0F172A] tracking-tight leading-tight"
                >
                  {t.trendingNowTitle}
                </h2>
                <p className="text-[11.5px] text-[#64748B] truncate">{t.trendingNowSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSeeAllLooks}
              className="text-[12px] font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
            >
              {t.seeAll}
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
            {trendingProducts.map((product) => (
              <ProductCard
                key={`home-trend-${product.id}`}
                product={product}
                qtyInCart={getProductQty(product.id)}
                cartFull={cartFull}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                language={language}
                onAdd={onQuickAdd}
                onDecrement={onDecrement}
                onMaxLimitAttempt={onMaxLimitAttempt}
                onOrderNow={onOrderNow}
                onSelect={onSelectProduct}
                compact
                badgeLabel={t.trendingTag}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Weekend Offers Banner with quick jumps to each of the 4 categories */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white p-4 shadow-[0_12px_24px_-12px_rgba(29,78,216,0.55)] border border-white/10 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A8A] text-[9.5px] font-extrabold tracking-wide">
              <Tag className="w-2.5 h-2.5" />
              <span>{t.weekendOffersBannerBadge}</span>
            </span>
            <h2 className="text-[16.5px] font-extrabold leading-snug">
              {t.weekendOffersBannerTitle}
            </h2>
            <p className="text-[11.5px] text-[#DBEAFE] leading-snug">
              {t.weekendOffersBannerSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectSection('clothing')}
            aria-label={t.weekendOffersBannerTitle}
            className="w-9 h-9 rounded-full bg-white text-[#1D4ED8] flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-transform"
          >
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {STORE_SECTIONS.map((tile) => (
            <button
              key={`wk-${tile.id}`}
              type="button"
              onClick={() => onSelectSection(tile.id)}
              className="h-7 px-3 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#1E3A8A] border border-white/25 text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              {SECTION_META[language][tile.id].title}
            </button>
          ))}
        </div>
      </section>

      {/* 4. Free Shipping Progress Strip + Explore All 4 Categories 2x2 Grid */}
      <ShippingStrip cartTotal={cartTotal} threshold={freeShippingThreshold} language={language}>
        <div className="grid grid-cols-2 gap-3 pt-0.5">
          {sectionCards.map((card) => {
            const meta = SECTION_META[language][card.id];
            return (
              <button
                key={`grid-${card.id}`}
                type="button"
                onClick={() => onSelectSection(card.id)}
                className="group relative aspect-[4/4.2] rounded-2xl overflow-hidden bg-[#F1F5F9] border border-[#E2E8F0] hover:border-[#1D4ED8] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] transition-colors"
              >
                <img
                  src={card.image}
                  alt={meta.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/88 via-[#0F172A]/20 to-transparent" />

                <span className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-white/95 text-[#1D4ED8] flex items-center justify-center shadow-sm">
                  {SECTION_ICONS[card.id]}
                </span>

                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <p className="text-[14px] font-bold text-white leading-tight">{meta.title}</p>
                  <p className="text-[11px] font-medium text-[#DBEAFE] mt-0.5 tabular-nums">
                    {t.startingAt(formatINR(card.minPrice))} · {t.allItemsInSection(card.count)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </ShippingStrip>
    </div>
  );
};
