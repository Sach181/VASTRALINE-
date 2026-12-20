import React, { useMemo } from 'react';
import { Calendar, CheckCircle2, Clock, Heart, Package, RotateCcw, ShoppingBag } from 'lucide-react';
import {
  getOrderDeliveredMinutes,
  isOrderExpressEligible,
  MAX_ORDER_ITEMS,
} from '../config/deliveryConfig';
import { formatINR } from '../data/catalog';
import {
  getOrderItemName,
  getOrderStatusLabel,
  getSizeLabel,
} from '../i18n/catalogTranslations';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage, OrderRecord, Product } from '../types';

interface BuyAgainViewProps {
  orders: OrderRecord[];
  products: Product[];
  language: CustomerLanguage;
  cartCount: number;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onBuyAgain: (order: OrderRecord) => void;
  onSelectProduct: (product: Product) => void;
  onBrowseShop: () => void;
}

export const BuyAgainView: React.FC<BuyAgainViewProps> = ({
  orders,
  products,
  language,
  cartCount,
  wishlistIds,
  onToggleWishlist,
  onBuyAgain,
  onSelectProduct,
  onBrowseShop,
}) => {
  const t = CUSTOMER_STRINGS[language];

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      const timeA = a.order_placed_at ? Date.parse(a.order_placed_at) : a.orderTimestamp;
      const timeB = b.order_placed_at ? Date.parse(b.order_placed_at) : b.orderTimestamp;
      return (Number.isFinite(timeB) ? timeB : 0) - (Number.isFinite(timeA) ? timeA : 0);
    });
  }, [orders]);

  return (
    <div className="px-4 pt-4 pb-6 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-[19px] font-bold text-[#0F172A] leading-tight">
            {t.buyAgainTitle}
          </h1>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">{t.buyAgainSubtitle}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#DBEAFE] text-[#1E3A8A] text-[11px] font-bold tabular-nums shrink-0">
          {sortedOrders.length}
        </span>
      </div>

      {cartCount >= MAX_ORDER_ITEMS && (
        <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[11.5px] font-semibold text-[#DC2626]">
          {t.maxOrderItemsMsg}
        </div>
      )}

      {sortedOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-[15.5px] font-bold text-[#0F172A]">{t.buyAgainEmptyTitle}</h2>
            <p className="text-[12.5px] text-[#64748B] mt-1">{t.buyAgainEmptySub}</p>
          </div>
          <button
            type="button"
            onClick={onBrowseShop}
            className="h-10 px-5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[13px] font-semibold transition-colors"
          >
            {t.browseShopBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedOrders.map((order) => {
            const expressEligible = isOrderExpressEligible(order);
            const deliveredMins =
              order.status === 'Delivered' ? getOrderDeliveredMinutes(order) : null;
            const isReturned = order.status === 'Returned - Amount added to wallet';
            const isCancelled = order.status === 'Cancelled';
            const isDelivered = order.status === 'Delivered';

            const allOutOfStock = order.items.every((item) => {
              const p = productMap.get(item.productId);
              return !p || !p.active || p.stock <= 0;
            });

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 space-y-2.5"
              >
                {/* Header row: Order ID & status */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                      <Package className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#0F172A] tabular-nums">
                        #{order.id}
                      </p>
                      <p className="text-[11px] text-[#64748B] inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3 h-3 text-[#64748B] shrink-0" />
                        <span>
                          {order.orderDate}
                          {order.orderTime ? ` · ${order.orderTime}` : ''}
                        </span>
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 text-right leading-tight ${
                      isReturned
                        ? 'text-[#0C831F] bg-[#F2FBF3] border border-[#0C831F]/25'
                        : isCancelled
                        ? 'text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA]'
                        : isDelivered
                        ? 'text-[#0F172A] bg-[#F1F5F9] border border-[#E2E8F0]'
                        : 'text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE]'
                    }`}
                  >
                    {getOrderStatusLabel(order.status, language)}
                  </span>
                </div>

                {/* Delivery time badge: STRICTLY only for orders within 3 km service area */}
                {expressEligible && !isCancelled && !isReturned && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DBEAFE] text-[#1E3A8A] text-[11px] font-bold">
                    {isDelivered && deliveredMins !== null ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                        <span>{t.deliveredInMins(deliveredMins)}</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                        <span>{t.orderEta30Msg}</span>
                      </>
                    )}
                  </div>
                )}

                {/* Order items */}
                <div className="border-t border-[#E2E8F0] pt-2 space-y-1.5">
                  {order.items.map((item, idx) => {
                    const liveProd = productMap.get(item.productId);
                    const outOfStock = !liveProd || !liveProd.active || liveProd.stock <= 0;
                    const isWishlisted = wishlistIds.includes(item.productId);
                    const itemName = getOrderItemName(item, language);
                    return (
                      <div
                        key={`${item.productId}-${item.size}-${idx}`}
                        className="w-full flex items-center justify-between gap-2 text-[12px]"
                      >
                        <button
                          type="button"
                          disabled={!liveProd}
                          onClick={() => liveProd && onSelectProduct(liveProd)}
                          className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap text-left rounded-lg px-1 py-0.5 -mx-1 hover:bg-[#EFF6FF] transition-colors disabled:cursor-default disabled:hover:bg-transparent"
                        >
                          <span
                            className={`truncate ${
                              outOfStock ? 'text-[#64748B] line-through' : 'text-[#0F172A] font-medium hover:text-[#1D4ED8]'
                            }`}
                          >
                            {itemName} ({getSizeLabel(item.size, language)}) × {item.quantity}
                          </span>
                          {outOfStock && (
                            <span className="px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#DC2626] text-[9.5px] font-bold shrink-0">
                              {t.outOfStockTag}
                            </span>
                          )}
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-semibold text-[#0F172A] tabular-nums">
                            {formatINR(item.price * item.quantity)}
                          </span>
                          {liveProd && (
                            <button
                              type="button"
                              onClick={() => onToggleWishlist(item.productId)}
                              aria-label={
                                isWishlisted
                                  ? `${t.removeFromWishlistAria}: ${itemName}`
                                  : `${t.addToWishlistAria}: ${itemName}`
                              }
                              aria-pressed={isWishlisted}
                              className="p-1 rounded-full hover:bg-[#EFF6FF] transition-transform active:scale-90"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  isWishlisted
                                    ? 'text-[#1D4ED8] fill-[#1D4ED8]'
                                    : 'text-[#64748B] hover:text-[#1D4ED8]'
                                }`}
                              />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer: Total + Buy Again CTA */}
                <div className="border-t border-[#E2E8F0] pt-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#64748B]">{t.itemsCountLabel(order.itemsCount)}</p>
                    <p className="text-[14px] font-extrabold text-[#0F172A] tabular-nums">
                      {formatINR(order.total)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={allOutOfStock || cartCount >= MAX_ORDER_ITEMS}
                    onClick={() => onBuyAgain(order)}
                    className={`h-9 px-4 rounded-xl text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors shrink-0 ${
                      allOutOfStock || cartCount >= MAX_ORDER_ITEMS
                        ? 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                        : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white active:scale-95'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5 stroke-[2.3]" />
                    <span>{t.buyAgainBtn}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
