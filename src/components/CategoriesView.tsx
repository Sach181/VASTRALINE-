import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, STORE_SECTIONS } from '../data/catalog';
import { CATEGORY_LABELS, CUSTOMER_STRINGS, SECTION_META } from '../i18n/customerStrings';
import { CategoryId, CustomerLanguage, Product, StoreSection } from '../types';
import { ProductCard } from './ProductCard';

interface CategoriesViewProps {
  products: Product[];
  language: CustomerLanguage;
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  onSelectSection: (section: StoreSection) => void;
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

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  products,
  language,
  selectedCategory,
  onSelectCategory,
  onSelectSection,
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
  return (
    <div className="px-4 pt-4 pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[19px] font-bold text-[#0F172A] tracking-tight">
            {t.categoriesTitle}
          </h1>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">{t.allItemsInSection(products.length)}</p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748B]">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{CATEGORY_LABELS[language][selectedCategory]}</span>
        </div>
      </div>

      {/* 4 Main Category Tiles */}
      <div className="grid grid-cols-4 gap-2">
        {STORE_SECTIONS.map((tile) => {
          const meta = SECTION_META[language][tile.id];
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelectSection(tile.id)}
              className="group flex flex-col items-center gap-1.5 text-center rounded-2xl active:scale-95 transition-transform"
            >
              <div
                className={`w-full aspect-square rounded-2xl overflow-hidden border border-[#E2E8F0] group-hover:border-[#1D4ED8] bg-white shadow-sm transition-colors ${tile.accentBg}`}
              >
                <img
                  src={tile.image}
                  alt={meta.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              <span className="text-[10.5px] font-bold text-[#0F172A] leading-tight line-clamp-2 min-h-[26px]">
                {meta.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-category filter chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 py-0.5">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`h-8 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#93C5FD]'
              }`}
            >
              {CATEGORY_LABELS[language][cat.id]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        {products.map((product) => (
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
    </div>
  );
};
