import React, { useMemo, useRef } from 'react';
import { ArrowLeft, Flame, Tag } from 'lucide-react';
import { STORE_SECTIONS } from '../data/catalog';
import { CATEGORY_LABELS, CUSTOMER_STRINGS, SECTION_META } from '../i18n/customerStrings';
import { CategoryId, CustomerLanguage, Product, StoreSection } from '../types';
import { ProductCard } from './ProductCard';

interface SectionViewProps {
  section: StoreSection;
  products: Product[];
  selectedSubCategory: CategoryId;
  onSelectSection: (section: StoreSection) => void;
  onSelectSubCategory: (cat: CategoryId) => void;
  onBackHome: () => void;
  language: CustomerLanguage;
  getProductQty: (productId: string) => number;
  cartFull: boolean;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onDecrement: (product: Product) => void;
  onMaxLimitAttempt: () => void;
  onOrderNow: () => void;
  onSelectProduct: (product: Product) => void;
}

export const SectionView: React.FC<SectionViewProps> = ({
  section,
  products,
  selectedSubCategory,
  onSelectSection,
  onSelectSubCategory,
  onBackHome,
  language,
  getProductQty,
  cartFull,
  wishlistIds,
  onToggleWishlist,
  onQuickAdd,
  onDecrement,
  onMaxLimitAttempt,
  onOrderNow,
  onSelectProduct,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const meta = SECTION_META[language][section];
  const sectionConfig =
    STORE_SECTIONS.find((s) => s.id === section) ?? STORE_SECTIONS[0];
  const listRef = useRef<HTMLDivElement>(null);

  const sectionProducts = useMemo(
    () =>
      products.filter(
        (p) => (p.section ?? 'clothing') === section && p.active && p.stock > 0
      ),
    [products, section]
  );

  const trendingProducts = useMemo(() => {
    const marked = sectionProducts.filter((p) => p.trending);
    return marked.length > 0 ? marked : sectionProducts.slice(0, 4);
  }, [sectionProducts]);

  const filteredProducts = useMemo(() => {
    if (selectedSubCategory === 'All') return sectionProducts;
    return sectionProducts.filter(
      (p) =>
        p.tags.includes(selectedSubCategory) ||
        p.category === selectedSubCategory ||
        (selectedSubCategory === 'Under ₹499' && p.price <= 499)
    );
  }, [sectionProducts, selectedSubCategory]);

  const scrollToItems = () => {
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-6 space-y-4">
      {/* Top 4 Category Tabs Bar (clean normal flow — never clips behind the navy header) */}
      <div className="bg-white border-b border-[#E2E8F0] px-3 py-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={onBackHome}
          aria-label={t.backToHomeAria}
          className="w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1D4ED8] text-[#0F172A] flex items-center justify-center shrink-0 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div
          role="tablist"
          aria-label={meta.title}
          className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {STORE_SECTIONS.map((tab) => {
            const active = tab.id === section;
            const tabMeta = SECTION_META[language][tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectSection(tab.id)}
                className={`h-8 px-3 rounded-full text-[11.5px] font-bold whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-sm'
                    : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#93C5FD]'
                }`}
              >
                {tabMeta.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 space-y-4">
        {/* Category Heading */}
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-[20px] font-extrabold text-[#0F172A] tracking-tight leading-tight">
              {meta.title}
            </h1>
            <p className="text-[12px] text-[#64748B] mt-0.5 truncate">{meta.subtitle}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-[10.5px] font-bold shrink-0 tabular-nums">
            {t.allItemsInSection(sectionProducts.length)}
          </span>
        </div>

        {/* 1. TRENDING SECTION (sabse upar inside the category) */}
        {trendingProducts.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4 fill-[#1D4ED8]/20" />
              </span>
              <div className="min-w-0">
                <h2 className="text-[15.5px] font-bold text-[#0F172A] leading-tight">
                  {meta.trendingTitle}
                </h2>
                <p className="text-[11px] text-[#64748B] truncate">{meta.trendingSub}</p>
              </div>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-0.5">
              {trendingProducts.map((product) => (
                <ProductCard
                  key={`trend-${product.id}`}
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

        {/* 2. WEEKEND OFFERS BANNER inside category */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white p-4 shadow-[0_10px_24px_-12px_rgba(29,78,216,0.55)] border border-white/10">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A8A] text-[9.5px] font-extrabold tracking-wide">
                <Tag className="w-2.5 h-2.5" />
                <span>{meta.weekendBadge}</span>
              </span>
              <h2 className="text-[16.5px] font-extrabold leading-snug">{meta.weekendTitle}</h2>
              <p className="text-[11.5px] text-[#DBEAFE] leading-snug">{meta.weekendSub}</p>
            </div>
            <button
              type="button"
              onClick={scrollToItems}
              className="h-9 px-3.5 rounded-xl bg-white hover:bg-[#EFF6FF] text-[#1E3A8A] text-[11.5px] font-extrabold whitespace-nowrap shrink-0 shadow-sm active:scale-95 transition-all"
            >
              {meta.weekendCta}
            </button>
          </div>
        </section>

        {/* 3. Sub-category Filter Chips */}
        <div
          ref={listRef}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pt-1 scroll-mt-32"
        >
          {sectionConfig.subCategories.map((cat) => {
            const active = selectedSubCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectSubCategory(cat)}
                className={`h-8 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#93C5FD]'
                }`}
              >
                {CATEGORY_LABELS[language][cat]}
              </button>
            );
          })}
        </div>

        {/* 4. All Items Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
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
                badgeLabel={product.trending ? t.trendingTag : undefined}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white py-8 px-4 text-center space-y-2">
            <p className="text-[13.5px] font-bold text-[#0F172A]">{t.noProductsTitle}</p>
            <p className="text-[12px] text-[#64748B]">{t.noProductsSubtitle}</p>
            <button
              type="button"
              onClick={() => onSelectSubCategory('All')}
              className="mt-1 h-9 px-4 rounded-full bg-[#1D4ED8] text-white text-[12px] font-semibold"
            >
              {t.resetFilters}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
