import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Download,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Shirt,
  ShoppingBag,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import {
  ALL_SIZES,
  PlacedShirtOrder,
  PlacedShirtOrderItem,
  SHIRTS_CATALOG,
  ShirtSize,
  formatRupee,
  getThumbImage,
  resolveOrderItemImage,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

export type OrderHistoryFilter = 'all' | 'this-year' | 'last-6-months' | 'delivered';

interface MyOrdersViewProps {
  orders: PlacedShirtOrder[];
  language: StoreLang;
  reviewedKeys: Record<string, boolean>;
  activeCartCount: number;
  initialTrackingOrderId?: string | null;
  onClearInitialTracking?: () => void;
  onBack: () => void;
  onOpenCheckout: () => void;
  onBrowseShirts: () => void;
  onBuyAgain: (item: PlacedShirtOrderItem) => void;
  onWriteReview: (orderId: string, itemIndex: number, item: PlacedShirtOrderItem) => void;
  onNotify?: (msg: string) => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

const BATCH_SIZE = 4;
const CURRENT_YEAR = 2026;
const SIX_MONTHS_CUTOFF = '2026-06-19';

function parseIsoDate(ord: PlacedShirtOrder): string {
  if (ord.isoDate) return ord.isoDate;
  return '2026-12-19';
}

function addDaysFormatted(isoDate: string, days: number, lang: StoreLang, time: string): string {
  const base = new Date(`${isoDate}T10:00:00`);
  if (Number.isNaN(base.getTime())) return `${isoDate}, ${time}`;
  base.setDate(base.getDate() + days);
  const datePart = base.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
  });
  return `${datePart}, ${time}`;
}

function checkItemInStock(item: PlacedShirtOrderItem): boolean {
  if (item.inStock === false) return false;
  const catalogMatch = item.shirtId
    ? SHIRTS_CATALOG.find((s) => s.id === item.shirtId)
    : SHIRTS_CATALOG.find(
        (s) => s.name === item.name || (item.nameEn && s.nameEn === item.nameEn)
      );
  if (!catalogMatch) return false;
  return catalogMatch.stockLeft > 0;
}

type ReturnExchangeRecord =
  | { type: 'exchange'; newSize: ShirtSize }
  | { type: 'return'; reason: string };

export const MyOrdersView: React.FC<MyOrdersViewProps> = ({
  orders,
  language,
  reviewedKeys,
  activeCartCount,
  initialTrackingOrderId,
  onClearInitialTracking,
  onBack,
  onOpenCheckout,
  onBrowseShirts,
  onBuyAgain,
  onWriteReview,
  onNotify,
  onRegisterBackHandler,
}) => {
  const t = STORE_STRINGS[language];
  const [filter, setFilter] = useState<OrderHistoryFilter>('all');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(
    initialTrackingOrderId ?? null
  );

  // Return / Exchange modal state
  const [returnTarget, setReturnTarget] = useState<{
    orderId: string;
    itemIndex: number;
    item: PlacedShirtOrderItem;
  } | null>(null);
  const [requestMode, setRequestMode] = useState<'exchange' | 'return'>('exchange');
  const [selectedNewSize, setSelectedNewSize] = useState<ShirtSize>('L');
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [returnRecords, setReturnRecords] = useState<Record<string, ReturnExchangeRecord>>({});

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialTrackingOrderId) {
      setTrackingOrderId(initialTrackingOrderId);
      onClearInitialTracking?.();
    }
  }, [initialTrackingOrderId, onClearInitialTracking]);

  useEffect(() => {
    onRegisterBackHandler?.(() => {
      if (returnTarget) {
        setReturnTarget(null);
        return true;
      }
      if (trackingOrderId) {
        setTrackingOrderId(null);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler?.(null);
  }, [returnTarget, trackingOrderId, onRegisterBackHandler]);

  // Sort newest → oldest
  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => parseIsoDate(b).localeCompare(parseIsoDate(a))),
    [orders]
  );

  const lifetimeStats = useMemo(() => {
    const totalOrders = sortedOrders.length;
    const totalShirts = sortedOrders.reduce(
      (sum, ord) =>
        ord.status === 'cancelled'
          ? sum
          : sum + ord.items.reduce((s, it) => s + it.quantity, 0),
      0
    );
    const totalSpent = sortedOrders.reduce(
      (sum, ord) => (ord.status === 'cancelled' ? sum : sum + ord.total),
      0
    );
    return { totalOrders, totalShirts, totalSpent };
  }, [sortedOrders]);

  const filteredOrders = useMemo(() => {
    return sortedOrders.filter((ord) => {
      const iso = parseIsoDate(ord);
      if (filter === 'this-year') return iso.startsWith(`${CURRENT_YEAR}-`);
      if (filter === 'last-6-months') return iso >= SIX_MONTHS_CUTOFF;
      if (filter === 'delivered') return ord.status === 'delivered';
      return true;
    });
  }, [sortedOrders, filter]);

  const displayedOrders = useMemo(
    () => filteredOrders.slice(0, visibleCount),
    [filteredOrders, visibleCount]
  );

  const hasMore = visibleCount < filteredOrders.length;

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [filter]);

  useEffect(() => {
    return () => {
      if (loadTimerRef.current !== null) window.clearTimeout(loadTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const triggerLoadMore = () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    loadTimerRef.current = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(filteredOrders.length, prev + BATCH_SIZE));
      setIsLoadingMore(false);
    }, 320);
  };

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || trackingOrderId) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          triggerLoadMore();
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, isLoadingMore, filteredOrders.length, visibleCount, trackingOrderId]);

  const handleBuyAgainClick = (key: string, item: PlacedShirtOrderItem) => {
    onBuyAgain(item);
    setJustAddedKey(key);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setJustAddedKey(null), 1800);
  };

  const openReturnModal = (orderId: string, itemIndex: number, item: PlacedShirtOrderItem) => {
    setReturnTarget({ orderId, itemIndex, item });
    setRequestMode('exchange');
    const altSize = ALL_SIZES.find((s) => s !== item.size) ?? 'L';
    setSelectedNewSize(altSize);
    setSelectedReason(t.returnReasons[0]);
  };

  const handleSubmitReturnExchange = () => {
    if (!returnTarget) return;
    const key = `${returnTarget.orderId}:${returnTarget.itemIndex}`;
    setReturnRecords((prev) => ({
      ...prev,
      [key]:
        requestMode === 'exchange'
          ? { type: 'exchange', newSize: selectedNewSize }
          : { type: 'return', reason: selectedReason || t.returnReasons[0] },
    }));
    setReturnTarget(null);
  };

  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const handleDownloadInvoice = (ord: PlacedShirtOrder) => {
    const rowsHtml = ord.items
      .map((it) => {
        const name = escapeHtml(language === 'hi' ? it.name : it.nameEn || it.name);
        const color = escapeHtml(
          language === 'hi' ? it.colorLabel : it.colorLabelEn || it.colorLabel
        );
        return `<tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e5ddd0;">${name}<br/><span style="color:#6a5b4e;font-size:12px;">${color} · Size ${escapeHtml(it.size)}</span></td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5ddd0;text-align:center;">${it.quantity}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5ddd0;text-align:right;">${escapeHtml(formatRupee(it.price * it.quantity))}</td>
        </tr>`;
      })
      .join('');

    const deliverySpeedLine =
      ord.deliveryOption === 'express_30' ? t.express30Short : t.standardDeliveryShort;

    const html = `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8" />
<title>VASTRALINE Invoice #${escapeHtml(ord.orderId)}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#faf7f2;color:#2c241e;margin:0;padding:24px;">
  <div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #e5ddd0;border-radius:16px;padding:28px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #9e4b23;padding-bottom:16px;margin-bottom:20px;">
      <div>
        <h1 style="margin:0;font-size:24px;color:#2c241e;">VASTRALINE</h1>
        <p style="margin:4px 0 0;color:#6a5b4e;font-size:13px;">support@vastraline.in</p>
      </div>
      <div style="text-align:right;font-size:13px;">
        <strong>Invoice #${escapeHtml(ord.orderId)}</strong><br/>
        <span style="color:#6a5b4e;">${escapeHtml(language === 'hi' ? ord.placedAt : ord.placedAtEn || ord.placedAt)}</span>
      </div>
    </div>
    <p style="font-size:13px;line-height:1.5;margin:0 0 18px;">
      <strong>${escapeHtml(ord.name)}</strong> (+91 ${escapeHtml(ord.phone)})<br/>
      ${escapeHtml(ord.address)} — ${escapeHtml(ord.pincode)}<br/>
      <span style="color:#4e5a3c;font-weight:600;">${escapeHtml(deliverySpeedLine)}</span>
    </p>
    <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-bottom:18px;">
      <thead>
        <tr style="background:#f3eee6;">
          <th style="padding:10px 8px;text-align:left;">Item</th>
          <th style="padding:10px 8px;text-align:center;">Qty</th>
          <th style="padding:10px 8px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div style="font-size:13.5px;text-align:right;line-height:1.8;">
      <div>Subtotal: ${escapeHtml(formatRupee(ord.subtotal))}</div>
      ${ord.discountAmount ? `<div style="color:#1e6b3a;">Discount (${escapeHtml(ord.couponCode || 'Promo')}): -${escapeHtml(formatRupee(ord.discountAmount))}</div>` : ''}
      <div>Shipping: ${ord.shipping === 0 ? 'Free' : escapeHtml(formatRupee(ord.shipping))}</div>
      <div style="font-size:17px;font-weight:700;border-top:1px solid #e5ddd0;padding-top:8px;margin-top:6px;">Total Paid: ${escapeHtml(formatRupee(ord.total))}</div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VASTRALINE-Invoice-${ord.orderId}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify?.(t.invoiceDownloadedToast);
  };

  const getStatusMeta = (status: PlacedShirtOrder['status']) => {
    switch (status) {
      case 'delivered':
        return {
          label: t.orderStatusDelivered,
          className: 'bg-[#EEF1E7] text-[#4E5A3C] border-[#CDD4BA]',
        };
      case 'transit':
        return {
          label: t.orderStatusTransit,
          className: 'bg-[#FBF1EB] text-[#9E4B23] border-[#E7C8B5]',
        };
      case 'cancelled':
        return {
          label: t.orderStatusCancelled,
          className: 'bg-[#F6EDEC] text-[#7A4239] border-[#E2C8C4]',
        };
      default:
        return {
          label: t.orderStatusPreparing,
          className: 'bg-[#FAF3E6] text-[#7C5C24] border-[#E4D2AF]',
        };
    }
  };

  const formatSizeDisplay = (sz: ShirtSize) => `${t.sizePrefix}: ${sz}`;

  const trackedOrder = trackingOrderId
    ? orders.find((o) => o.orderId === trackingOrderId) ?? null
    : null;

  // Render Order Details & Live Tracking Screen when an order is tapped
  if (trackedOrder) {
    const statusMeta = getStatusMeta(trackedOrder.status);
    const iso = parseIsoDate(trackedOrder);
    const activeStageIndex =
      trackedOrder.status === 'delivered'
        ? 4
        : trackedOrder.status === 'transit'
        ? 2
        : trackedOrder.status === 'cancelled'
        ? 0
        : 1;

    const isExpress30 = trackedOrder.deliveryOption === 'express_30';
    const timelineSteps = isExpress30
      ? [
          {
            label: t.stepOrderPlaced,
            time: addDaysFormatted(iso, 0, language, '10:00 AM'),
          },
          {
            label: t.stepOrderPacked,
            time: addDaysFormatted(iso, 0, language, '10:05 AM'),
          },
          {
            label: t.stepOrderShipped,
            time: addDaysFormatted(iso, 0, language, '10:12 AM'),
          },
          {
            label: t.stepOutForDelivery,
            time: addDaysFormatted(iso, 0, language, '10:22 AM'),
          },
          {
            label: t.stepDelivered,
            time: addDaysFormatted(iso, 0, language, '10:30 AM'),
          },
        ]
      : [
          {
            label: t.stepOrderPlaced,
            time: addDaysFormatted(iso, 0, language, '10:24 AM'),
          },
          {
            label: t.stepOrderPacked,
            time: addDaysFormatted(iso, 0, language, '4:15 PM'),
          },
          {
            label: t.stepOrderShipped,
            time: addDaysFormatted(iso, 1, language, '9:40 AM'),
          },
          {
            label: t.stepOutForDelivery,
            time: addDaysFormatted(iso, 3, language, '8:30 AM'),
          },
          {
            label: t.stepDelivered,
            time: addDaysFormatted(iso, 3, language, '2:18 PM'),
          },
        ];

    const isDelivered = trackedOrder.status === 'delivered';

    return (
      <div className="max-w-3xl mx-auto pb-12 animate-fade-panel">
        {/* Sticky Top Bar */}
        <div className="sticky top-14 z-20 bg-[#FAF7F2] border-b border-[#E5DDD0] px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setTrackingOrderId(null)}
              aria-label={t.backAria}
              className="w-11 h-11 -ml-2 rounded-full hover:bg-[#EFE8DC] flex items-center justify-center text-[#2C241E] shrink-0"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[17.5px] sm:text-[19px] font-bold text-[#2C241E] leading-tight truncate">
                {t.trackingScreenTitle}
              </h1>
              <p className="text-[11.5px] text-[#6A5B4E] tabular-nums">#{trackedOrder.orderId}</p>
            </div>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full border text-[11.5px] font-semibold whitespace-nowrap ${statusMeta.className}`}
          >
            {statusMeta.label}
          </span>
        </div>

        <div className="px-4 sm:px-6 pt-4 space-y-4">
          {/* Vertical Live Tracking Timeline */}
          <section className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isExpress30 ? (
                  <Zap className="w-5 h-5 text-[#4E5A3C]" />
                ) : (
                  <Truck className="w-5 h-5 text-[#9E4B23]" />
                )}
                <h2 className="text-[16.5px] font-bold text-[#2C241E]">{t.liveTrackingHeading}</h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11.5px] font-semibold ${
                  isExpress30
                    ? 'bg-[#EEF1E7] border-[#CDD4BA] text-[#4E5A3C]'
                    : 'bg-[#F3EEE6] border-[#E5DDD0] text-[#5C4E42]'
                }`}
              >
                {isExpress30 ? t.express30Short : t.standardDeliveryShort}
              </span>
            </div>

            {isExpress30 && trackedOrder.status !== 'delivered' && trackedOrder.status !== 'cancelled' && (
              <p className="text-[12.5px] font-semibold text-[#4E5A3C] bg-[#EEF1E7] border border-[#CDD4BA] rounded-xl px-3 py-2">
                {t.express30EtaText}
              </p>
            )}

            {trackedOrder.status === 'cancelled' ? (
              <div className="rounded-xl bg-[#F6EDEC] border border-[#E2C8C4] p-3.5 text-[13.5px] text-[#7A4239] font-medium">
                {t.orderStatusCancelled} · {language === 'hi' ? trackedOrder.placedAt : trackedOrder.placedAtEn || trackedOrder.placedAt}
              </div>
            ) : (
              <ol className="space-y-0">
                {timelineSteps.map((step, idx) => {
                  const completed = idx <= activeStageIndex;
                  const isCurrent = idx === activeStageIndex;
                  const isLast = idx === timelineSteps.length - 1;
                  return (
                    <li key={step.label} className="flex gap-3.5">
                      <div className="flex flex-col items-center">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            completed
                              ? isCurrent
                                ? 'bg-[#9E4B23] text-white ring-4 ring-[#FDE8D2]'
                                : 'bg-[#4E5A3C] text-white'
                              : 'bg-[#F3EEE6] border border-[#D8CBB8] text-[#9C8D7E]'
                          }`}
                        >
                          {completed ? (
                            <Check className="w-4 h-4 stroke-[2.6]" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-[#CFC5B8]" />
                          )}
                        </span>
                        {!isLast && (
                          <span
                            className={`w-[2px] flex-1 min-h-[28px] my-0.5 ${
                              idx < activeStageIndex ? 'bg-[#4E5A3C]' : 'bg-[#E5DDD0]'
                            }`}
                          />
                        )}
                      </div>
                      <div className="pb-4 pt-0.5 min-w-0">
                        <p
                          className={`text-[14px] leading-snug ${
                            completed ? 'font-bold text-[#2C241E]' : 'font-medium text-[#8C7C6E]'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[12px] text-[#6A5B4E] tabular-nums mt-0.5">
                          {completed ? step.time : '—'}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Ordered Items + Return / Exchange Size for Delivered Orders */}
          <section className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#FBF9F5] border-b border-[#EFE8DC]">
              <h2 className="text-[14.5px] font-bold text-[#2C241E]">{t.orderItemsHeading}</h2>
            </div>
            <div className="divide-y divide-[#F0EAE0]">
              {trackedOrder.items.map((item, idx) => {
                const img = resolveOrderItemImage(item);
                const itemKey = `${trackedOrder.orderId}:${idx}`;
                const itemName = language === 'hi' ? item.name : item.nameEn || item.name;
                const colorName =
                  language === 'hi' ? item.colorLabel : item.colorLabelEn || item.colorLabel;
                const req = returnRecords[itemKey];

                return (
                  <div key={itemKey} className="p-4 space-y-3">
                    <div className="flex gap-3.5">
                      <div className="w-[70px] h-[88px] rounded-xl overflow-hidden bg-[#F4F0EA] shrink-0 border border-[#EFE8DC] flex items-center justify-center">
                        {img ? (
                          <img
                            src={getThumbImage(img)}
                            alt={itemName}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <Shirt className="w-6 h-6 text-[#9E4B23]/60" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[14.5px] font-semibold text-[#2C241E] leading-snug">
                            {itemName}
                          </h3>
                          <span className="text-[15px] font-bold text-[#2C241E] tabular-nums shrink-0">
                            {formatRupee(item.price * item.quantity)}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#6A5B4E]">
                          {colorName} · {formatSizeDisplay(item.size)} · {t.qtyLabel}:{' '}
                          {item.quantity}
                        </p>
                        {req && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-1 rounded-lg bg-[#EEF1E7] border border-[#CDD4BA] text-[#4E5A3C] text-[11.5px] font-semibold">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>
                              {req.type === 'exchange'
                                ? t.exchangeRequestedBadge(req.newSize)
                                : t.returnRequestedBadge}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    {isDelivered && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openReturnModal(trackedOrder.orderId, idx, item)}
                          className="flex-1 min-w-[155px] min-h-[42px] px-4 rounded-xl border border-[#2C241E] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{t.returnExchangeBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onWriteReview(trackedOrder.orderId, idx, item)}
                          className="flex-1 min-w-[140px] min-h-[42px] px-4 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>{t.writeReviewBtn}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Delivery Address & Payment Summary */}
          <section className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-3 text-[13.5px]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#9E4B23] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#2C241E]">{t.deliveryAddrHeading}</p>
                <p className="text-[#4E4238] mt-0.5">
                  {trackedOrder.name} · +91 {trackedOrder.phone}
                </p>
                <p className="text-[#6A5B4E]">
                  {trackedOrder.address} — {trackedOrder.pincode}
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between">
              <span className="text-[#6A5B4E]">
                {t.paymentShort}:{' '}
                <strong className="text-[#2C241E]">
                  {trackedOrder.paymentMethod === 'upi'
                    ? t.payUpi
                    : trackedOrder.paymentMethod === 'card'
                    ? t.payCard
                    : t.payCod}
                </strong>
              </span>
              <span className="text-[16px] font-bold text-[#2C241E] tabular-nums">
                {formatRupee(trackedOrder.total)}
              </span>
            </div>
          </section>

          <button
            type="button"
            onClick={() => handleDownloadInvoice(trackedOrder)}
            className="w-full min-h-[46px] px-5 rounded-2xl border border-[#2C241E] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadInvoiceBtn}</span>
          </button>
        </div>

        {/* Return / Exchange Size Modal */}
        {returnTarget && (
          <div
            className="fixed inset-0 z-50 bg-[#1F1711]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t.returnExchangeModalTitle}
            onClick={() => setReturnTarget(null)}
          >
            <div
              className="w-full max-w-md bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] overflow-hidden animate-slide-up-bar"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 bg-white border-b border-[#E5DDD0] flex items-center justify-between">
                <h3 className="text-[16.5px] font-bold text-[#2C241E]">
                  {t.returnExchangeModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setReturnTarget(null)}
                  aria-label={t.closeAria}
                  className="w-9 h-9 rounded-full hover:bg-[#F3EEE6] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFE8DC] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setRequestMode('exchange')}
                    className={`min-h-[42px] rounded-lg text-[13.5px] font-semibold transition-colors ${
                      requestMode === 'exchange'
                        ? 'bg-white text-[#2C241E] shadow-xs'
                        : 'text-[#6A5B4E]'
                    }`}
                  >
                    {t.modeExchangeLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestMode('return')}
                    className={`min-h-[42px] rounded-lg text-[13.5px] font-semibold transition-colors ${
                      requestMode === 'return'
                        ? 'bg-white text-[#2C241E] shadow-xs'
                        : 'text-[#6A5B4E]'
                    }`}
                  >
                    {t.modeReturnLabel}
                  </button>
                </div>

                {requestMode === 'exchange' ? (
                  <div className="space-y-2.5">
                    <p className="text-[13.5px] font-semibold text-[#2C241E]">
                      {t.pickNewSizePrompt}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ALL_SIZES.map((sz) => {
                        const isSame = sz === returnTarget.item.size;
                        const active = sz === selectedNewSize;
                        return (
                          <button
                            key={sz}
                            type="button"
                            disabled={isSame}
                            onClick={() => setSelectedNewSize(sz)}
                            className={`min-w-[52px] min-h-[44px] px-4 rounded-xl border text-[13.5px] font-semibold transition-colors ${
                              isSame
                                ? 'border-[#E5DDD0] bg-[#F4F0EA] text-[#B0A294] line-through cursor-not-allowed'
                                : active
                                ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                                : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[13.5px] font-semibold text-[#2C241E]">
                      {t.pickReturnReasonPrompt}
                    </p>
                    {t.returnReasons.map((reason) => {
                      const active = selectedReason === reason;
                      return (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => setSelectedReason(reason)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-[13px] font-medium flex items-center justify-between gap-2 ${
                            active
                              ? 'border-[#9E4B23] bg-[#FBF1EB] text-[#2C241E]'
                              : 'border-[#E5DDD0] bg-white text-[#4E4238]'
                          }`}
                        >
                          <span>{reason}</span>
                          {active && <Check className="w-4 h-4 text-[#9E4B23] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSubmitReturnExchange}
                  className="w-full min-h-[46px] rounded-full bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14px] font-semibold"
                >
                  {t.submitRequestBtn}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const filters: Array<{ id: OrderHistoryFilter; label: string }> = [
    { id: 'all', label: t.filterAll },
    { id: 'this-year', label: t.filterThisYear },
    { id: 'last-6-months', label: t.filterLast6Months },
    { id: 'delivered', label: t.filterDelivered },
  ];

  return (
    <div className="max-w-3xl mx-auto pb-10">
      {/* Sticky Top Bar */}
      <div className="sticky top-14 z-20 bg-[#FAF7F2] border-b border-[#E5DDD0] px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={t.backAria}
            className="w-11 h-11 -ml-2 rounded-full hover:bg-[#EFE8DC] flex items-center justify-center text-[#2C241E] transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[19px] sm:text-[21px] font-bold text-[#2C241E] leading-tight">
              {t.myOrdersTitle}
            </h1>
            <p className="text-[11.5px] text-[#6A5B4E] leading-tight">{t.myOrdersSubtitle}</p>
          </div>
        </div>
        <span className="text-[12.5px] font-semibold text-[#6A5B4E] tabular-nums shrink-0">
          {filteredOrders.length}
        </span>
      </div>

      <div className="px-4 sm:px-6 pt-4 space-y-4">
        {activeCartCount > 0 && (
          <div className="rounded-2xl bg-[#F3EEE6] border border-[#DFD4C3] p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShoppingBag className="w-5 h-5 text-[#9E4B23] shrink-0" />
              <p className="text-[13.5px] font-semibold text-[#2C241E] leading-snug">
                {t.checkoutBannerTitle} ({activeCartCount})
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCheckout}
              className="min-h-[42px] px-4 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[13px] font-semibold whitespace-nowrap shrink-0"
            >
              {t.checkoutBannerBtn}
            </button>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl px-6 py-12 text-center space-y-4 mt-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3EEE6] flex items-center justify-center text-[#9E4B23]">
              <Package className="w-7 h-7" />
            </div>
            <p className="text-[16px] font-medium text-[#2C241E] leading-relaxed max-w-xs mx-auto">
              {t.noOrdersEmptyMsg}
            </p>
            <button
              type="button"
              onClick={onBrowseShirts}
              className="min-h-[46px] px-7 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14.5px] font-semibold transition-colors"
            >
              {t.viewShirtsBtn}
            </button>
          </div>
        ) : (
          <>
            {/* Lifetime Summary Card */}
            <section
              aria-label={t.myOrdersSubtitle}
              className="bg-white border border-[#E5DDD0] rounded-2xl p-4 grid grid-cols-3 divide-x divide-[#F0EAE0]"
            >
              <div className="pr-2 sm:px-3 text-center">
                <p className="text-[20px] sm:text-[22px] font-bold text-[#2C241E] tabular-nums leading-tight">
                  {lifetimeStats.totalOrders}
                </p>
                <p className="text-[11.5px] sm:text-[12.5px] text-[#6A5B4E] mt-1 leading-tight">
                  {t.summaryTotalOrders}
                </p>
              </div>
              <div className="px-2 sm:px-3 text-center">
                <p className="text-[20px] sm:text-[22px] font-bold text-[#2C241E] tabular-nums leading-tight">
                  {lifetimeStats.totalShirts}
                </p>
                <p className="text-[11.5px] sm:text-[12.5px] text-[#6A5B4E] mt-1 leading-tight">
                  {t.summaryTotalShirts}
                </p>
              </div>
              <div className="pl-2 sm:px-3 text-center">
                <p className="text-[18px] sm:text-[22px] font-bold text-[#9E4B23] tabular-nums leading-tight">
                  {formatRupee(lifetimeStats.totalSpent)}
                </p>
                <p className="text-[11.5px] sm:text-[12.5px] text-[#6A5B4E] mt-1 leading-tight">
                  {t.summaryTotalSpent}
                </p>
              </div>
            </section>

            {/* Filter Chips */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
              role="group"
              aria-label={t.myOrdersTitle}
            >
              {filters.map((chip) => {
                const active = filter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(chip.id)}
                    className={`min-h-[44px] px-4 rounded-full border text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                        : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-8 text-center space-y-3">
                <p className="text-[14.5px] text-[#6A5B4E]">{t.noFilteredOrdersMsg}</p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="min-h-[44px] px-5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[#2C241E] text-[13.5px] font-semibold"
                >
                  {t.filterAll}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedOrders.map((ord) => {
                  const statusMeta = getStatusMeta(ord.status);
                  const isDelivered = ord.status === 'delivered';

                  return (
                    <article
                      key={ord.orderId}
                      className="bg-white border border-[#E5DDD0] hover:border-[#9E4B23]/70 rounded-2xl overflow-hidden transition-colors"
                    >
                      {/* Clickable Order Header -> Opens Live Tracking Screen */}
                      <button
                        type="button"
                        onClick={() => setTrackingOrderId(ord.orderId)}
                        className="w-full px-4 py-3.5 bg-[#FBF9F5] border-b border-[#EFE8DC] flex items-center justify-between gap-2.5 text-left"
                      >
                        <div className="space-y-0.5">
                          <p className="text-[14.5px] font-bold text-[#2C241E] tabular-nums">
                            #{ord.orderId}
                          </p>
                          <p className="text-[12.5px] text-[#6A5B4E]">
                            {language === 'hi' ? ord.placedAt : ord.placedAtEn || ord.placedAt}
                          </p>
                          <p
                            className={`text-[11.5px] font-semibold inline-flex items-center gap-1 ${
                              ord.deliveryOption === 'express_30'
                                ? 'text-[#4E5A3C]'
                                : 'text-[#6A5B4E]'
                            }`}
                          >
                            {ord.deliveryOption === 'express_30' ? (
                              <>
                                <Zap className="w-3 h-3 shrink-0" />
                                <span>{t.express30Short}</span>
                              </>
                            ) : (
                              <>
                                <Truck className="w-3 h-3 shrink-0" />
                                <span>{t.standardDeliveryShort}</span>
                              </>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full border text-[12px] font-semibold whitespace-nowrap ${statusMeta.className}`}
                          >
                            {statusMeta.label}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#8C7C6E]" />
                        </div>
                      </button>

                      {/* Order Items */}
                      <div className="divide-y divide-[#F0EAE0]">
                        {ord.items.map((item, idx) => {
                          const img = resolveOrderItemImage(item);
                          const inStock = checkItemInStock(item);
                          const itemKey = `${ord.orderId}:${idx}`;
                          const reviewed = Boolean(reviewedKeys[itemKey]);
                          const justAdded = justAddedKey === itemKey;
                          const itemName =
                            language === 'hi' ? item.name : item.nameEn || item.name;
                          const colorName =
                            language === 'hi'
                              ? item.colorLabel
                              : item.colorLabelEn || item.colorLabel;

                          return (
                            <div key={itemKey} className="p-4 space-y-3.5">
                              <button
                                type="button"
                                onClick={() => setTrackingOrderId(ord.orderId)}
                                className="w-full text-left flex gap-3.5"
                              >
                                <div className="w-[74px] h-[92px] rounded-xl overflow-hidden bg-[#F4F0EA] shrink-0 flex items-center justify-center border border-[#EFE8DC]">
                                  {img ? (
                                    <img
                                      src={getThumbImage(img)}
                                      alt={itemName}
                                      loading="lazy"
                                      decoding="async"
                                      referrerPolicy="no-referrer"
                                      className={`w-full h-full object-cover object-top ${
                                        !inStock ? 'opacity-65 grayscale-[30%]' : ''
                                      }`}
                                    />
                                  ) : (
                                    <Shirt className="w-6 h-6 text-[#9E4B23]/60" />
                                  )}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-[14.5px] font-semibold text-[#2C241E] leading-snug">
                                      {itemName}
                                    </h3>
                                    <span className="text-[15px] font-bold text-[#2C241E] tabular-nums shrink-0">
                                      {formatRupee(item.price * item.quantity)}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1.5 text-[12.5px] text-[#6A5B4E]">
                                    <span
                                      className="w-3 h-3 rounded-full border border-[#2C241E]/20 shrink-0"
                                      style={{ backgroundColor: item.colorHex }}
                                    />
                                    <span>
                                      {t.colorLabel}:{' '}
                                      <strong className="font-medium text-[#2C241E]">
                                        {colorName}
                                      </strong>
                                    </span>
                                  </div>

                                  <p className="text-[12.5px] text-[#6A5B4E] tabular-nums">
                                    {formatSizeDisplay(item.size)} · {t.qtyLabel}:{' '}
                                    <strong className="font-medium text-[#2C241E]">
                                      {item.quantity}
                                    </strong>
                                  </p>

                                  {returnRecords[itemKey] && (
                                    <p className="pt-0.5">
                                      <span className="inline-block text-[11px] font-semibold text-[#4E5A3C] bg-[#EEF1E7] border border-[#CDD4BA] px-2 py-0.5 rounded-md">
                                        {returnRecords[itemKey].type === 'exchange'
                                          ? t.exchangeRequestedBadge(
                                              (
                                                returnRecords[itemKey] as {
                                                  type: 'exchange';
                                                  newSize: ShirtSize;
                                                }
                                              ).newSize
                                            )
                                          : t.returnRequestedBadge}
                                      </span>
                                    </p>
                                  )}

                                  {!inStock && (
                                    <p className="pt-0.5">
                                      <span className="inline-block text-[11.5px] font-semibold text-[#7A4239] bg-[#F6EDEC] border border-[#E2C8C4] px-2.5 py-0.5 rounded-md">
                                        {t.outOfStockTag}
                                      </span>
                                    </p>
                                  )}
                                </div>
                              </button>

                              <div className="flex flex-wrap gap-2.5">
                                <button
                                  type="button"
                                  disabled={!inStock}
                                  onClick={() => handleBuyAgainClick(itemKey, item)}
                                  className={`flex-1 min-w-[130px] min-h-[42px] px-3.5 rounded-xl border text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                                    !inStock
                                      ? 'border-[#E5DDD0] bg-[#F4F0EA] text-[#9C8D7E] cursor-not-allowed'
                                      : justAdded
                                      ? 'border-[#5A6546] bg-[#EEF1E7] text-[#4E5A3C]'
                                      : 'border-[#2C241E] bg-white hover:bg-[#F3EEE6] text-[#2C241E]'
                                  }`}
                                >
                                  {justAdded ? (
                                    <>
                                      <Check className="w-4 h-4 stroke-[2.5]" />
                                      <span>{t.addedAgainToast}</span>
                                    </>
                                  ) : (
                                    <>
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      <span>{t.buyAgainBtn}</span>
                                    </>
                                  )}
                                </button>

                                {isDelivered && (
                                  <button
                                    type="button"
                                    onClick={() => onWriteReview(ord.orderId, idx, item)}
                                    className={`flex-1 min-w-[130px] min-h-[42px] px-3.5 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                                      reviewed
                                        ? 'bg-[#EEF1E7] border border-[#CDD4BA] text-[#4E5A3C]'
                                        : 'bg-[#9E4B23] hover:bg-[#833D1B] text-white'
                                    }`}
                                  >
                                    {reviewed ? (
                                      <>
                                        <Check className="w-4 h-4 stroke-[2.5]" />
                                        <span>{t.reviewSubmittedBadge}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Star className="w-3.5 h-3.5" />
                                        <span>{t.writeReviewBtn}</span>
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Order Footer: Tap to Track */}
                      <button
                        type="button"
                        onClick={() => setTrackingOrderId(ord.orderId)}
                        className="w-full px-4 py-3 bg-[#FBF9F5] border-t border-[#EFE8DC] flex items-center justify-between gap-2 text-[12.5px] text-[#6A5B4E] hover:bg-[#F3EEE6] transition-colors"
                      >
                        <span className="font-semibold text-[#9E4B23] inline-flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5" />
                          <span>{t.tapToTrackHint}</span>
                        </span>
                        <span className="text-[14.5px] font-bold text-[#2C241E] tabular-nums">
                          {t.totalLabel}: {formatRupee(ord.total)}
                        </span>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}

            {filteredOrders.length > 0 && (
              <div ref={sentinelRef} className="pt-2 pb-4 flex flex-col items-center gap-2">
                {isLoadingMore ? (
                  <p className="inline-flex items-center gap-2 text-[13px] font-medium text-[#6A5B4E] py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#9E4B23]" />
                    <span>{t.loadingMoreOrders}</span>
                  </p>
                ) : hasMore ? (
                  <button
                    type="button"
                    onClick={triggerLoadMore}
                    className="min-h-[44px] px-6 rounded-xl border border-[#D8CBB8] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13.5px] font-semibold"
                  >
                    {t.loadMoreOrdersBtn}
                  </button>
                ) : (
                  <p className="text-[12.5px] text-[#8C7C6E] py-2">{t.allOrdersLoaded}</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
