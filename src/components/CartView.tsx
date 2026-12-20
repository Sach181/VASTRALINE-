import React from 'react';
import { Heart, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { MAX_ORDER_ITEMS } from '../config/deliveryConfig';
import { formatINR } from '../data/catalog';
import { CATEGORY_LABELS, CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { getDisplaySizeLabel, getProductText } from '../i18n/catalogTranslations';
import { CartItem, CustomerLanguage, StoreSettings } from '../types';
import { GarmentIllustration } from './ProductCard';
import { ShippingStrip } from './ShippingStrip';

interface CartViewProps {
  items: CartItem[];
  storeSettings: StoreSettings;
  cartTotal: number;
  language: CustomerLanguage;
  showMaxLimitWarning: boolean;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onUpdateQty: (productId: string, size: CartItem['size'], delta: number) => void;
  onRemoveItem: (productId: string, size: CartItem['size']) => void;
  onSelectProduct: (product: CartItem['product']) => void;
  onBrowseShop: () => void;
  onOpenCheckout: () => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  storeSettings,
  cartTotal,
  language,
  showMaxLimitWarning,
  wishlistIds,
  onToggleWishlist,
  onUpdateQty,
  onRemoveItem,
  onSelectProduct,
  onBrowseShop,
  onOpenCheckout,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const isAtMaxLimit = totalQty >= MAX_ORDER_ITEMS;
  const deliveryFee =
    items.length === 0 || cartTotal >= storeSettings.freeShippingThreshold
      ? 0
      : storeSettings.shippingCharge;
  const gstAmount = Math.round((cartTotal * storeSettings.gstPercent) / 100);
  const estimatedTotal = cartTotal + deliveryFee + gstAmount;

  if (items.length === 0) {
    return (
      <div className="px-4 pt-5 pb-8 space-y-5">
        <ShippingStrip cartTotal={0} threshold={storeSettings.freeShippingThreshold} language={language} />
        <div className="py-12 text-center space-y-3 border border-[#E2E8F0] rounded-2xl bg-white px-5">
          <div className="w-12 h-12 rounded-full bg-[#F1F5F9] text-[#0F172A] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h1 className="text-[17px] font-bold text-[#0F172A]">{t.emptyBagTitle}</h1>
          <p className="text-[13px] text-[#64748B] max-w-[260px] mx-auto">
            {t.emptyBagSubtitle}
          </p>
          <button
            type="button"
            onClick={onBrowseShop}
            className="mt-1 inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#1D4ED8] text-white text-[13px] font-semibold"
          >
            {t.exploreCollection}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-4 pb-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[19px] font-bold text-[#0F172A] tracking-tight">{t.yourBag}</h1>
        <span className="text-[12px] font-bold text-[#0F172A] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 rounded-full tabular-nums">
          {totalQty}/{MAX_ORDER_ITEMS}
        </span>
      </div>

      {/* Max 10 items inline message */}
      <p
        className={`text-[12px] font-semibold rounded-xl px-3 py-2 border ${
          isAtMaxLimit || showMaxLimitWarning
            ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#0F172A]'
        }`}
      >
        {t.maxOrderItemsMsg}
      </p>

      <ShippingStrip
        cartTotal={cartTotal}
        threshold={storeSettings.freeShippingThreshold}
        language={language}
      />

      <div className="space-y-2.5">
        {items.map(({ product, size, quantity }) => {
          const localizedName = getProductText(product, language).name;
          return (
            <div
              key={`${product.id}-${size}`}
              className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#E2E8F0]"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                aria-label={localizedName}
                className="w-18 h-18 rounded-xl bg-[#F1F5F9] overflow-hidden shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                {product.image ? (
                  <img
                    src={product.image}
                    alt={localizedName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <GarmentIllustration variant={product.imageVariant} />
                )}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="text-left text-[13.5px] font-bold text-[#0F172A] hover:text-[#1D4ED8] truncate transition-colors"
                  >
                    {localizedName}
                  </button>
                  <div className="flex items-center gap-0.5 shrink-0 -mr-1">
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={
                        wishlistIds.includes(product.id)
                          ? `${t.removeFromWishlistAria}: ${localizedName}`
                          : `${t.addToWishlistAria}: ${localizedName}`
                      }
                      aria-pressed={wishlistIds.includes(product.id)}
                      className="p-1 rounded-full hover:bg-[#EFF6FF] transition-transform active:scale-90"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          wishlistIds.includes(product.id)
                            ? 'text-[#1D4ED8] fill-[#1D4ED8]'
                            : 'text-[#64748B] hover:text-[#1D4ED8]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id, size)}
                      aria-label={t.removeBtn}
                      className="text-[#9CA3AF] hover:text-[#0F172A] p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-[11.5px] text-[#64748B]">
                  {t.sizePrefix} {getDisplaySizeLabel(size, product, language)} ·{' '}
                  {CATEGORY_LABELS[language][product.category]}
                </p>

                <div className="flex items-center justify-between mt-2">
                  <span className="text-[14px] font-bold text-[#0F172A] tabular-nums">
                    {formatINR(product.price * quantity)}
                  </span>

                  <div className="inline-flex items-center gap-1 border border-[#E2E8F0] rounded-full px-1 py-0.5 bg-[#F8FAFC]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, size, -1)}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-[12.5px] font-bold text-[#0F172A] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isAtMaxLimit}
                      aria-disabled={isAtMaxLimit}
                      onClick={() => onUpdateQty(product.id, size, 1)}
                      aria-label={isAtMaxLimit ? t.maxOrderItemsMsg : 'Increase quantity'}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-white transition-colors ${
                        isAtMaxLimit
                          ? 'bg-[#CBD5E1] cursor-not-allowed'
                          : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bill Preview + Checkout CTA (delivery options only appear on Checkout page) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="space-y-1.5 text-[13px]">
          <div className="flex justify-between text-[#64748B]">
            <span>{t.itemSubtotal}</span>
            <span className="tabular-nums font-medium text-[#0F172A]">{formatINR(cartTotal)}</span>
          </div>
          <div className="flex justify-between text-[#64748B]">
            <span>{t.shipping}</span>
            <span className="tabular-nums font-medium text-[#1D4ED8]">
              {deliveryFee === 0 ? t.free : formatINR(deliveryFee)}
            </span>
          </div>
          <div className="flex justify-between text-[#64748B]">
            <span>{t.gst(storeSettings.gstPercent)}</span>
            <span className="tabular-nums font-medium text-[#0F172A]">{formatINR(gstAmount)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#E2E8F0] text-[15px] font-bold text-[#0F172A]">
            <span>{t.estimatedTotal}</span>
            <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCheckout}
          className="w-full h-12 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-[14px] transition-colors active:scale-[0.99]"
        >
          {t.checkoutBtn(formatINR(estimatedTotal))}
        </button>
      </div>
    </div>
  );
};
