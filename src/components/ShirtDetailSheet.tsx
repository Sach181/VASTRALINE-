import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Shirt,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CustomerReview,
  SIZE_CHART_ROWS,
  ShirtItem,
  ShirtSize,
  formatRupee,
  getDeliveryEstimateRange,
  getDiscountPercent,
  getShirtGallery,
  getShirtText,
  getSwatchLabel,
  getThumbImage,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';
import { SizeGuideCard } from './SizeGuideCard';
import { LazyImage } from './LazyImage';
import { useTapGuard } from '../utils/tapGuard';

interface ShirtDetailSheetProps {
  shirt: ShirtItem | null;
  catalog: ShirtItem[];
  reviews: CustomerReview[];
  language: StoreLang;
  initialSwatchId: string;
  initialSize: ShirtSize | null;
  pincode: string;
  onPincodeChange: (pin: string) => void;
  onOpenReturnPolicy: () => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  cartFull: boolean;
  onClose: () => void;
  onSelectRelatedShirt: (shirt: ShirtItem) => void;
  onRememberSize: (size: ShirtSize) => void;
  onAddToCart: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onBuyNow: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

export const ShirtDetailSheet: React.FC<ShirtDetailSheetProps> = ({
  shirt,
  catalog,
  reviews,
  language,
  initialSwatchId,
  initialSize,
  pincode,
  onPincodeChange,
  onOpenReturnPolicy,
  isWishlisted,
  onToggleWishlist,
  cartFull,
  onClose,
  onSelectRelatedShirt,
  onRememberSize,
  onAddToCart,
  onBuyNow,
  onRegisterBackHandler,
}) => {
  const t = STORE_STRINGS[language];
  const [swatchId, setSwatchId] = useState(initialSwatchId);
  const [size, setSize] = useState<ShirtSize | null>(initialSize);
  const [sizeError, setSizeError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [showFitGuide, setShowFitGuide] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [pinError, setPinError] = useState('');
  const [pinChecked, setPinChecked] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [reviewFilter, setReviewFilter] = useState<string>('all');
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetScrollRef = useRef<HTMLDivElement>(null);
  const sizeSectionRef = useRef<HTMLDivElement>(null);
  const tap = useTapGuard();

  useEffect(() => {
    if (shirt) {
      setSwatchId(initialSwatchId || shirt.swatches[0].id);
      setSize(initialSize && shirt.sizes.includes(initialSize) ? initialSize : null);
      setSizeError(false);
      setActiveSlide(0);
      setShowFitGuide(false);
      setShowAllReviews(false);
      setPinError('');
      setPinChecked(false);
      setFailedSlides({});
      setLightboxOpen(false);
      setLightboxZoom(1);
      setReviewFilter('all');
      if (scrollerRef.current) scrollerRef.current.scrollLeft = 0;
      if (sheetScrollRef.current) sheetScrollRef.current.scrollTop = 0;
    }
  }, [shirt, initialSwatchId, initialSize]);

  useEffect(() => {
    onRegisterBackHandler?.(() => {
      if (lightboxOpen) {
        setLightboxOpen(false);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler?.(null);
  }, [lightboxOpen, onRegisterBackHandler]);

  const gallery = useMemo(
    () => (shirt ? getShirtGallery(shirt, swatchId) : []),
    [shirt, swatchId]
  );

  const relatedShirts = useMemo(() => {
    if (!shirt) return [];
    return catalog.filter((s) => s.id !== shirt.id).slice(0, 5);
  }, [catalog, shirt]);

  // Honest verified reviews ONLY for this shirt (no filler reviews from unrelated shirts)
  const shirtReviews = useMemo(() => {
    if (!shirt) return [];
    return reviews.filter((r) => r.shirtId === shirt.id);
  }, [reviews, shirt]);

  const ratingStats = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (shirtReviews.length === 0) {
      return { average: 0, total: 0, counts };
    }
    let sum = 0;
    for (const r of shirtReviews) {
      const clamped = Math.max(1, Math.min(5, Math.round(r.rating)));
      counts[clamped] += 1;
      sum += clamped;
    }
    return {
      average: Math.round((sum / shirtReviews.length) * 10) / 10,
      total: shirtReviews.length,
      counts,
    };
  }, [shirtReviews]);

  if (!shirt) return null;

  const localized = getShirtText(shirt, language);
  const activeSwatch = shirt.swatches.find((sw) => sw.id === swatchId) ?? shirt.swatches[0];
  const discountPct = getDiscountPercent(shirt.mrp, shirt.price);
  const filteredShirtReviews = shirtReviews.filter((r) => {
    if (reviewFilter === 'photos') {
      return Boolean(r.photo || (r.photos && r.photos.length > 0));
    }
    if (reviewFilter !== 'all') {
      return r.sizeBought === reviewFilter;
    }
    return true;
  });
  const visibleReviews = showAllReviews
    ? filteredShirtReviews
    : filteredShirtReviews.slice(0, 3);
  const availableReviewSizes = Array.from(
    new Set(shirtReviews.map((r) => r.sizeBought))
  );
  const deliveryRange = getDeliveryEstimateRange(language, pincode);

  const whatsappMessage = encodeURIComponent(
    `${t.brand} Order: ${localized.name} | ${t.colorLabel}: ${getSwatchLabel(
      activeSwatch,
      language
    )} | ${t.sizePrefix}: ${size ?? '-'} | ${formatRupee(shirt.price)}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappMessage}`;

  const goToSlide = (idx: number) => {
    const clamped = Math.max(0, Math.min(gallery.length - 1, idx));
    setActiveSlide(clamped);
    const el = scrollerRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide && idx >= 0 && idx < gallery.length) {
      setActiveSlide(idx);
    }
  };

  const handleSwatchPick = (newSwatchId: string) => {
    setSwatchId(newSwatchId);
    setFailedSlides({});
    setActiveSlide(0);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleCheckPin = () => {
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPinError(t.pincodeInvalidMsg);
      setPinChecked(false);
      return;
    }
    setPinError('');
    setPinChecked(true);
  };

  const ensureSizeChosen = (): ShirtSize | null => {
    if (!size) {
      setSizeError(true);
      sizeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return null;
    }
    setSizeError(false);
    return size;
  };

  const handleAddClick = () => {
    const picked = ensureSizeChosen();
    if (!picked) return;
    onRememberSize(picked);
    onAddToCart(shirt.id, activeSwatch.id, picked);
    onClose();
  };

  const handleBuyNowClick = () => {
    const picked = ensureSizeChosen();
    if (!picked) return;
    onRememberSize(picked);
    onBuyNow(shirt.id, activeSwatch.id, picked);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2C241E]/60 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={localized.name}
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-[820px] max-h-[94vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col border border-[#E5DDD0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollable Content Area */}
        <div ref={sheetScrollRef} className="flex-1 overflow-y-auto overflow-x-clip w-full max-w-full">
          {/* 1. Top Section: Gallery + Core Product Details */}
          <div className="flex flex-col sm:grid sm:grid-cols-2 w-full max-w-full">
            {/* 5-Slide Swipeable Gallery */}
            <div className="bg-[#F4F0EA] flex flex-col shrink-0 w-full max-w-full min-w-0">
              <div className="relative aspect-[4/3] sm:aspect-[3/4] w-full overflow-hidden">
                <div
                  ref={scrollerRef}
                  onScroll={handleScroll}
                  className="flex w-full h-full overflow-x-auto horizontal-rail snap-x snap-mandatory no-scrollbar"
                  aria-label={t.swipeHint}
                >
                  {gallery.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="w-full h-full shrink-0 snap-center overflow-hidden bg-[#F4F0EA] relative"
                    >
                      {slide.kind === 'size-chart' ? (
                        <div className="w-full h-full bg-[#FAF7F2] p-4 flex flex-col justify-center gap-3">
                          <div className="flex items-center gap-2 text-[#9E4B23]">
                            <Ruler className="w-4 h-4" />
                            <h3 className="text-[15px] font-bold text-[#2C241E]">
                              {t.sizeChartHeading}
                            </h3>
                          </div>
                          <div className="border border-[#E5DDD0] rounded-xl overflow-x-auto max-w-full bg-white">
                            <table className="w-full text-left border-collapse text-[12.5px]">
                              <thead>
                                <tr className="bg-[#F3EEE6] border-b border-[#E5DDD0] text-[#2C241E]">
                                  <th className="py-2 px-2.5 font-semibold">{t.colSize}</th>
                                  <th className="py-2 px-2.5 font-semibold">{t.colChest}</th>
                                  <th className="py-2 px-2.5 font-semibold">{t.colWaist}</th>
                                  <th className="py-2 px-2.5 font-semibold">{t.colLength}</th>
                                </tr>
                              </thead>
                              <tbody>
                                {SIZE_CHART_ROWS.map((row) => (
                                  <tr
                                    key={row.size}
                                    className={`border-b border-[#F0EAE0] last:border-b-0 tabular-nums ${
                                      row.size === size
                                        ? 'bg-[#FAF3EA] font-semibold text-[#2C241E]'
                                        : 'text-[#6A5B4E]'
                                    }`}
                                  >
                                    <td className="py-2 px-2.5 font-bold text-[#2C241E]">
                                      {row.size}
                                    </td>
                                    <td className="py-2 px-2.5">{row.chest}"</td>
                                    <td className="py-2 px-2.5">{row.waist}"</td>
                                    <td className="py-2 px-2.5">{row.length}"</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ) : !failedSlides[idx] && slide.image ? (
                        <button
                          type="button"
                          onPointerDown={tap.onPointerDown}
                          onPointerMove={tap.onPointerMove}
                          onPointerCancel={tap.onPointerCancel}
                          onClick={tap.guardClick(() => {
                            setActiveSlide(idx);
                            setLightboxZoom(1);
                            setLightboxOpen(true);
                          })}
                          aria-label={t.zoomPhotoAria}
                          className="w-full h-full block cursor-zoom-in relative"
                        >
                          <LazyImage
                            src={slide.image}
                            alt={`${localized.name} - ${t.galleryCaptions[slide.captionIndex]}`}
                            eager={idx === 0}
                            fallbackLabel={localized.name}
                            onErrorCallback={() =>
                              setFailedSlides((prev) => ({ ...prev, [idx]: true }))
                            }
                          />
                        </button>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#6A5B4E]">
                          <Shirt className="w-10 h-10 text-[#9E4B23]/70" />
                          <span className="text-[13px]">{localized.name}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Slide Counter */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#2C241E]/80 backdrop-blur-sm text-[#FAF7F2] px-3 py-1 rounded-full text-[11.5px] font-medium tabular-nums pointer-events-none">
                  <span>
                    {activeSlide + 1} / {gallery.length}
                  </span>
                  <span aria-hidden="true" className="opacity-50">
                    ·
                  </span>
                  <span>{t.galleryCaptions[gallery[activeSlide]?.captionIndex ?? 0]}</span>
                </div>

                {/* Top-Right Gallery Actions: Heart Wishlist + Close (mobile) */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleWishlist}
                    aria-pressed={isWishlisted}
                    aria-label={isWishlisted ? t.wishlistRemoveAria : t.wishlistAddAria}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 border border-[#E5DDD0] flex items-center justify-center text-[#2C241E]"
                  >
                    <Heart
                      className={`w-[18px] h-[18px] ${
                        isWishlisted ? 'fill-[#9E4B23] stroke-[#9E4B23]' : 'stroke-[#2C241E]'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t.closeAria}
                    className="sm:hidden w-10 h-10 rounded-full bg-white/95 border border-[#E5DDD0] flex items-center justify-center text-[#2C241E]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {activeSlide > 0 && (
                  <button
                    type="button"
                    onClick={() => goToSlide(activeSlide - 1)}
                    aria-label={language === 'hi' ? 'पिछली फ़ोटो' : 'Previous photo'}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-[#E5DDD0] flex items-center justify-center text-[#2C241E]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                {activeSlide < gallery.length - 1 && (
                  <button
                    type="button"
                    onClick={() => goToSlide(activeSlide + 1)}
                    aria-label={language === 'hi' ? 'अगली फ़ोटो' : 'Next photo'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-[#E5DDD0] flex items-center justify-center text-[#2C241E]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {gallery[activeSlide]?.kind !== 'size-chart' &&
                  gallery[activeSlide]?.image &&
                  !failedSlides[activeSlide] && (
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxZoom(1);
                        setLightboxOpen(true);
                      }}
                      aria-label={t.zoomPhotoAria}
                      className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-[#2C241E]/75 hover:bg-[#2C241E] text-[#FAF7F2] flex items-center justify-center backdrop-blur-sm"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  )}

                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#2C241E]/45 backdrop-blur-sm px-2.5 py-1 rounded-full">
                  {gallery.map((slide, idx) => (
                    <button
                      key={`dot-${slide.id}`}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      aria-label={`${idx + 1} / ${gallery.length}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeSlide ? 'w-5 bg-[#FAF7F2]' : 'w-1.5 bg-[#FAF7F2]/55'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Thumbnail Strip — contained scroll */}
              <div className="w-full max-w-full px-3 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar horizontal-rail border-t border-[#E5DDD0] bg-[#FAF7F2]">
                {gallery.map((slide, idx) => {
                  const active = idx === activeSlide;
                  return (
                      <button
                        key={`thumb-${slide.id}`}
                        type="button"
                        onPointerDown={tap.onPointerDown}
                        onPointerMove={tap.onPointerMove}
                        onPointerCancel={tap.onPointerCancel}
                        onClick={tap.guardClick(() => goToSlide(idx))}
                        className="flex flex-col items-center gap-1 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23] rounded-lg"
                      >
                      <span
                        className={`w-12 h-14 rounded-lg overflow-hidden border-2 flex items-center justify-center bg-[#F4F0EA] ${
                          active ? 'border-[#9E4B23]' : 'border-transparent opacity-75'
                        }`}
                      >
                        {slide.kind === 'size-chart' ? (
                          <Ruler className="w-5 h-5 text-[#2C241E]" />
                        ) : (
                          <img
                            src={getThumbImage(slide.image || '')}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                      </span>
                      <span
                        className={`text-[10.5px] leading-tight whitespace-nowrap ${
                          active ? 'font-bold text-[#9E4B23]' : 'text-[#6A5B4E]'
                        }`}
                      >
                        {t.galleryCaptions[slide.captionIndex]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Product Info & Options */}
            <div className="p-4 sm:p-6 flex flex-col gap-4 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <p className="text-[12.5px] text-[#6A5B4E]">
                    {localized.fabric} · {localized.fit}
                  </p>
                  <h2 className="text-[21px] sm:text-[23px] font-bold text-[#2C241E] leading-snug">
                    {localized.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.closeAria}
                  className="hidden sm:flex w-10 h-10 rounded-full border border-[#E5DDD0] bg-white hover:bg-[#F3EEE6] items-center justify-center text-[#2C241E] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* MRP Strikethrough + Sale Price + % OFF Tag + Stock Alert */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
                  {shirt.mrp > shirt.price && (
                    <span className="text-[15.5px] text-[#8C7C6E] line-through">
                      {formatRupee(shirt.mrp)}
                    </span>
                  )}
                  <span className="text-[24px] font-bold text-[#2C241E]">
                    {formatRupee(shirt.price)}
                  </span>
                  {discountPct > 0 && (
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#EEF1E7] text-[#4E5A3C] border border-[#CDD4BA] text-[12px] font-bold whitespace-nowrap">
                      {t.discountOffTag(discountPct)}
                    </span>
                  )}
                </div>
                {shirt.stockLeft <= 5 && (
                  <p className="text-[13px] font-semibold text-[#9E4B23]">
                    {t.lowStock(shirt.stockLeft)}
                  </p>
                )}
              </div>

              <p className="text-[14px] text-[#6A5B4E] leading-relaxed">{localized.shortLine}</p>

              {/* Color Swatches */}
              <div className="pt-2 border-t border-[#F0EAE0] space-y-2.5">
                <p className="text-[13.5px] font-medium text-[#2C241E]">
                  {t.colorLabel}:{' '}
                  <span className="font-bold">{getSwatchLabel(activeSwatch, language)}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {shirt.swatches.map((sw) => {
                    const active = sw.id === activeSwatch.id;
                    const swLabel = getSwatchLabel(sw, language);
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        aria-label={swLabel}
                        aria-pressed={active}
                        title={swLabel}
                        onClick={() => handleSwatchPick(sw.id)}
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                          active
                            ? 'ring-[3px] ring-[#2C241E] ring-offset-2 ring-offset-[#FAF7F2] bg-white'
                            : 'ring-1 ring-[#D8CBB8] hover:ring-[#9E4B23]'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-full border border-[#2C241E]/15 block"
                          style={{ backgroundColor: sw.hex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selection + "What is your fit?" Link */}
              <div
                ref={sizeSectionRef}
                className={`pt-2 border-t border-[#F0EAE0] space-y-2.5 rounded-xl transition-colors ${
                  sizeError ? 'bg-[#FBF1EB] border border-[#E7C8B5] p-3' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-[13.5px] font-semibold text-[#2C241E]">
                    {t.selectSizeLabel}
                    {size && <span className="ml-1.5 font-normal text-[#6A5B4E]">: {size}</span>}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowFitGuide((prev) => !prev)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#9E4B23] underline underline-offset-4"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>{t.showSizeGuideToggle}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {shirt.sizes.map((sz) => {
                    const active = sz === size;
                    return (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSize((prev) => {
                            const next = prev === sz ? null : sz;
                            if (next) onRememberSize(next);
                            return next;
                          });
                          setSizeError(false);
                        }}
                        className={`min-w-[52px] min-h-[44px] px-4 rounded-xl border text-[14px] font-semibold transition-colors ${
                          active
                            ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                            : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                {sizeError && (
                  <p
                    role="alert"
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B3261E]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{t.pleaseSelectSize}</span>
                  </p>
                )}
              </div>

              {showFitGuide && (
                <SizeGuideCard
                  compact
                  language={language}
                  onApplyRecommendedSize={(rec) => {
                    if (shirt.sizes.includes(rec)) {
                      setSize(rec);
                      onRememberSize(rec);
                      setSizeError(false);
                    }
                    setShowFitGuide(false);
                  }}
                />
              )}

              {/* Pincode Check + "3 से 5 दिन में पहुँचेगा" */}
              <div className="rounded-xl bg-white border border-[#E5DDD0] p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#2C241E]">
                  <Truck className="w-4 h-4 text-[#5A6546] shrink-0" />
                  <span>{t.deliveryEstimateLine}</span>
                </div>
                <div className="flex items-stretch gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    value={pincode}
                    onChange={(e) => {
                      onPincodeChange(e.target.value.replace(/\D/g, ''));
                      setPinChecked(false);
                      if (pinError) setPinError('');
                    }}
                    placeholder={t.pincodeCheckPlaceholder}
                    className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] tabular-nums text-[#2C241E] focus:outline-none focus:border-[#9E4B23]"
                  />
                  <button
                    type="button"
                    onClick={handleCheckPin}
                    className="min-h-[44px] px-4 rounded-xl border border-[#2C241E] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13px] font-semibold whitespace-nowrap shrink-0"
                  >
                    {t.pincodeCheckBtn}
                  </button>
                </div>
                {pinError && <p className="text-[12px] text-[#B3261E]">{pinError}</p>}
                {pinChecked && !pinError && (
                  <p className="text-[12px] font-medium text-[#1E6B3A]">
                    {t.pincodeValidMsg(deliveryRange)}
                  </p>
                )}
              </div>

              {/* All 3 Trust Lines + Return Policy Link */}
              <div className="rounded-xl bg-[#F3EEE6] border border-[#E5DDD0] p-3.5 space-y-2 text-[13px] text-[#2C241E]">
                <p className="flex items-center gap-2.5 font-medium">
                  <Truck className="w-4 h-4 text-[#5A6546] shrink-0" />
                  <span>{t.trustCod}</span>
                </p>
                <p className="flex items-center gap-2.5 font-medium">
                  <RotateCcw className="w-4 h-4 text-[#5A6546] shrink-0" />
                  <span>{t.trustReturn}</span>
                </p>
                <p className="flex items-center gap-2.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#5A6546] shrink-0" />
                  <span>{t.trustFabric}</span>
                </p>
                <button
                  type="button"
                  onClick={onOpenReturnPolicy}
                  className="min-h-[36px] text-[12.5px] font-semibold text-[#9E4B23] underline underline-offset-4 block pt-0.5"
                >
                  {t.returnPolicyLink}
                </button>
              </div>

              {/* Fabric Care List */}
              <div className="pt-2 border-t border-[#E5DDD0] space-y-2">
                <p className="text-[13.5px] font-semibold text-[#2C241E]">{t.careHeading}</p>
                <ul className="space-y-1.5 text-[13px] text-[#6A5B4E] list-disc pl-5">
                  {localized.care.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 3. "इसके साथ और पहनें" Contained Horizontal Scroll Section */}
          <section
            aria-labelledby="pair-with-heading"
            className="border-t-8 border-[#F0EAE0] bg-[#FAF7F2] px-4 sm:px-6 py-6 space-y-3.5 w-full max-w-full min-w-0"
          >
            <div>
              <h3
                id="pair-with-heading"
                className="text-[17px] sm:text-[18px] font-bold text-[#2C241E]"
              >
                {t.pairWithHeading}
              </h3>
              <p className="text-[12.5px] text-[#6A5B4E]">{t.pairWithSub}</p>
            </div>

            <div className="w-full max-w-full flex gap-3 overflow-x-auto no-scrollbar horizontal-rail pb-1">
              {relatedShirts.map((other) => {
                const otherText = getShirtText(other, language);
                const firstSwatch = other.swatches[0];
                const otherDiscount = getDiscountPercent(other.mrp, other.price);
                return (
                  <button
                    key={other.id}
                    type="button"
                    onPointerDown={tap.onPointerDown}
                    onPointerMove={tap.onPointerMove}
                    onPointerCancel={tap.onPointerCancel}
                    onClick={tap.guardClick(() => onSelectRelatedShirt(other))}
                    className="w-[152px] sm:w-[168px] shrink-0 text-left bg-white border border-[#E5DDD0] hover:border-[#9E4B23] rounded-2xl overflow-hidden flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23]"
                  >
                    <div className="aspect-[4/5] w-full bg-[#F4F0EA] overflow-hidden">
                      <LazyImage
                        src={getThumbImage(firstSwatch.image)}
                        alt={otherText.name}
                        fallbackLabel={otherText.name}
                      />
                    </div>
                    <div className="p-3 flex flex-col flex-1 gap-1.5">
                      <p className="text-[13px] font-semibold text-[#2C241E] leading-snug line-clamp-2 min-h-[36px]">
                        {otherText.name}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {other.swatches.map((sw) => (
                          <span
                            key={sw.id}
                            title={getSwatchLabel(sw, language)}
                            className="w-3.5 h-3.5 rounded-full border border-[#2C241E]/20"
                            style={{ backgroundColor: sw.hex }}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums pt-0.5 mt-auto">
                        {other.mrp > other.price && (
                          <span className="text-[11px] text-[#8C7C6E] line-through">
                            {formatRupee(other.mrp)}
                          </span>
                        )}
                        <span className="text-[14px] font-bold text-[#2C241E]">
                          {formatRupee(other.price)}
                        </span>
                        {otherDiscount > 0 && (
                          <span className="text-[10px] font-bold text-[#4E5A3C]">
                            {t.discountOffTag(otherDiscount)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Bottom Section: Honest Verified "ग्राहक रिव्यू" (Strictly last!) */}
          <section
            aria-labelledby="sheet-reviews-heading"
            className="border-t-8 border-[#F0EAE0] bg-[#FAF7F2] px-4 sm:px-6 pt-6 pb-8 space-y-5 w-full max-w-full"
          >
            <h3
              id="sheet-reviews-heading"
              className="text-[17px] sm:text-[18px] font-bold text-[#2C241E]"
            >
              {t.reviewsBottomHeading}
            </h3>

            {shirtReviews.length === 0 ? (
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 text-center text-[14px] text-[#6A5B4E]">
                {t.noReviewsYetMsg}
              </div>
            ) : (
              <>
                <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 grid grid-cols-[96px_1fr] sm:grid-cols-[120px_1fr] gap-4 items-center">
                  <div className="text-center border-r border-[#F0EAE0] pr-3 space-y-1">
                    <p className="text-[28px] sm:text-[30px] font-bold text-[#2C241E] tabular-nums leading-none flex items-center justify-center gap-1">
                      <span>{ratingStats.average.toFixed(1)}</span>
                      <Star className="w-5 h-5 fill-[#B45B2A] stroke-[#B45B2A]" />
                    </p>
                    <p className="text-[11.5px] text-[#6A5B4E]">{t.outOf5Label}</p>
                    <p className="text-[12px] font-semibold text-[#2C241E] tabular-nums">
                      {t.totalReviewsCount(ratingStats.total)}
                    </p>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = ratingStats.counts[star] ?? 0;
                      const pct =
                        ratingStats.total > 0
                          ? Math.round((count / ratingStats.total) * 100)
                          : 0;
                      return (
                        <div key={star} className="flex items-center gap-2 text-[12px] tabular-nums">
                          <span className="w-6 text-[#2C241E] font-medium flex items-center gap-0.5 shrink-0">
                            {star}
                            <Star className="w-3 h-3 fill-[#B45B2A] stroke-[#B45B2A]" />
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-[#EFE8DC] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#B45B2A]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-5 text-right text-[#6A5B4E] shrink-0">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Smart Review Filter Chips */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {[
                    { id: 'all', label: t.filterAll },
                    { id: 'photos', label: t.filterWithPhotos },
                    ...availableReviewSizes.map((sz) => ({
                      id: sz,
                      label: `${t.sizePrefix} ${sz}`,
                    })),
                  ].map((chip) => {
                    const active = reviewFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setReviewFilter(chip.id)}
                        className={`min-h-[36px] px-3.5 rounded-full border text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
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

                {visibleReviews.length === 0 ? (
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 text-center text-[13.5px] text-[#6A5B4E]">
                    {t.noReviewsYetMsg}
                  </div>
                ) : (
                <div className="space-y-3">
                  {visibleReviews.map((rev) => {
                    const displayName =
                      language === 'hi'
                        ? rev.partialName || rev.name
                        : rev.partialNameEn || rev.nameEn;
                    const displayDate =
                      language === 'hi' ? rev.date || '' : rev.dateEn || rev.date || '';
                    const reviewPhotos =
                      rev.photos && rev.photos.length > 0
                        ? rev.photos
                        : rev.photo
                        ? [rev.photo]
                        : [];

                    return (
                      <article
                        key={rev.id}
                        className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[14px] font-semibold text-[#2C241E]">
                                {displayName}
                              </p>
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4E5A3C] bg-[#EEF1E7] border border-[#CDD4BA] px-2 py-0.5 rounded-full whitespace-nowrap">
                                <Check className="w-3 h-3 stroke-[2.5]" />
                                <span>{t.verifiedByBuyerTag}</span>
                              </span>
                            </div>
                            <p className="text-[12px] text-[#6A5B4E]">
                              {displayDate ? `${displayDate} · ` : ''}
                              {t.purchasedSizeLabel}:{' '}
                              <span className="font-medium text-[#2C241E]">{rev.sizeBought}</span>
                            </p>
                          </div>
                          <div
                            className="flex items-center gap-0.5 shrink-0 pt-0.5"
                            aria-label={`${rev.rating} / 5`}
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                className={`w-3.5 h-3.5 ${
                                  n <= rev.rating
                                    ? 'fill-[#B45B2A] stroke-[#B45B2A]'
                                    : 'fill-transparent stroke-[#D0C4B4]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-[13.5px] text-[#2C241E] leading-relaxed">
                          {language === 'hi' ? rev.comment : rev.commentEn}
                        </p>

                        {reviewPhotos.length > 0 && (
                          <div className="flex items-center gap-2 pt-0.5 overflow-x-auto no-scrollbar max-w-full">
                            {reviewPhotos.map((src, pIdx) => (
                              <img
                                key={`${rev.id}-p-${pIdx}`}
                                src={src}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-14 h-16 rounded-lg object-cover object-top border border-[#E5DDD0] shrink-0 bg-[#F4F0EA]"
                              />
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
                )}

                {filteredShirtReviews.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setShowAllReviews((prev) => !prev)}
                    className="w-full min-h-[46px] px-5 rounded-xl border border-[#2C241E] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[14px] font-semibold transition-colors"
                  >
                    {showAllReviews ? t.showLessReviewsBtn : t.viewAllReviewsBtn}
                  </button>
                )}
              </>
            )}
          </section>
        </div>

        {/* 2. Sticky Bottom Buy Buttons: Add to Cart (outline), Buy Now (terracotta), WhatsApp (green) */}
        <div className="sticky bottom-0 z-10 bg-white border-t border-[#E5DDD0] px-4 py-3 shrink-0 space-y-2 w-full max-w-full">
          {sizeError && (
            <p role="alert" className="text-center text-[12.5px] font-semibold text-[#B3261E]">
              {t.pleaseSelectSize}
            </p>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={cartFull}
              onClick={handleAddClick}
              className="flex-1 min-w-0 min-h-[46px] px-3 rounded-xl border-[1.5px] border-[#2C241E] bg-white hover:bg-[#F3EEE6] disabled:opacity-45 text-[#2C241E] text-[13.5px] font-semibold whitespace-nowrap transition-colors"
            >
              {t.addToCart}
            </button>
            <button
              type="button"
              disabled={cartFull}
              onClick={handleBuyNowClick}
              className="flex-1 min-w-0 min-h-[46px] px-3 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] disabled:bg-[#CFC5B8] text-white text-[13.5px] font-semibold whitespace-nowrap transition-colors"
            >
              {t.buyNow}
            </button>
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#1F7A46] hover:bg-[#186137] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{t.whatsappOrderBtn}</span>
          </a>
        </div>
      </div>

      {/* Fullscreen Zoomable Photo Lightbox */}
      {lightboxOpen && (() => {
        const photoSlides = gallery.filter((g) => g.kind !== 'size-chart' && g.image);
        const currentPhotoSlide =
          gallery[activeSlide]?.kind !== 'size-chart' && gallery[activeSlide]?.image
            ? gallery[activeSlide]
            : photoSlides[0];
        if (!currentPhotoSlide?.image) return null;
        return (
          <div
            className="fixed inset-0 z-[60] bg-[#14100C]/95 flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label={t.zoomPhotoAria}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
          >
            <div
              className="h-14 px-4 flex items-center justify-between text-[#FAF7F2] shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="text-[13px] font-semibold tabular-nums">
                {activeSlide + 1} / {gallery.length} ·{' '}
                {t.galleryCaptions[currentPhotoSlide.captionIndex]}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setLightboxZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)))}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-[12px] font-semibold tabular-nums min-w-[42px] text-center">
                  {Math.round(lightboxZoom * 100)}%
                </span>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setLightboxZoom((z) => Math.min(2.5, +(z + 0.5).toFixed(2)))}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={t.closeAria}
                  onClick={() => setLightboxOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              className="flex-1 overflow-auto flex items-center justify-center p-4 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={currentPhotoSlide.image}
                alt={localized.name}
                referrerPolicy="no-referrer"
                onClick={() => setLightboxZoom((z) => (z > 1 ? 1 : 2))}
                style={{ transform: `scale(${lightboxZoom})` }}
                className="max-h-full max-w-full object-contain rounded-lg transition-transform duration-200 cursor-zoom-in origin-center"
              />
              {activeSlide > 0 && (
                <button
                  type="button"
                  aria-label={language === 'hi' ? 'पिछली फ़ोटो' : 'Previous photo'}
                  onClick={() => {
                    setLightboxZoom(1);
                    goToSlide(activeSlide - 1);
                  }}
                  className="fixed left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {activeSlide < gallery.length - 1 && (
                <button
                  type="button"
                  aria-label={language === 'hi' ? 'अगली फ़ोटो' : 'Next photo'}
                  onClick={() => {
                    setLightboxZoom(1);
                    goToSlide(activeSlide + 1);
                  }}
                  className="fixed right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
