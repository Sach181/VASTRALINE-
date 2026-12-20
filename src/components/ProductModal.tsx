import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  Ruler,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { formatINR } from '../data/catalog';
import { getDisplaySizeLabel, getProductText } from '../i18n/catalogTranslations';
import { CATEGORY_LABELS, CUSTOMER_STRINGS } from '../i18n/customerStrings';
import {
  CustomerLanguage,
  Product,
  ProductAngle,
  ProductGalleryImage,
  SizeOption,
} from '../types';
import {
  ANGLE_LABELS,
  buildProductGallery,
  getLocalizedCareInstructions,
  getProductSizeChart,
  getRelatedProducts,
  hasAllGeneratedAngles,
} from '../utils/productHelpers';
import { GarmentIllustration } from './ProductCard';

interface ProductModalProps {
  product: Product | null;
  allProducts: Product[];
  qtyInCart: number;
  getItemQty: (productId: string, size: SizeOption) => number;
  getProductQty: (productId: string) => number;
  cartFull: boolean;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  language: CustomerLanguage;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenSearch: () => void;
  onSaveProductGallery: (productId: string, gallery: ProductGalleryImage[]) => void;
  onAddToCart: (product: Product, size: SizeOption) => void;
  onUpdateQty: (productId: string, size: SizeOption, delta: number) => void;
  onMaxLimitAttempt: () => void;
  onOrderNow: () => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

async function imageUrlToBase64(url: string): Promise<{ data: string; mimeType: string } | null> {
  if (!url) return null;
  if (url.startsWith('data:')) {
    const match = url.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    return { mimeType: match[1], data: match[2] };
  }
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = typeof reader.result === 'string' ? reader.result : '';
        const match = res.match(/^data:([^;]+);base64,(.+)$/);
        if (match) resolve({ mimeType: match[1], data: match[2] });
        else resolve(null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  allProducts,
  qtyInCart,
  getItemQty,
  getProductQty,
  cartFull,
  wishlistIds,
  onToggleWishlist,
  language,
  onClose,
  onSelectProduct,
  onOpenSearch,
  onSaveProductGallery,
  onAddToCart,
  onUpdateQty,
  onMaxLimitAttempt,
  onOrderNow,
  onNotify,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const [selectedSize, setSelectedSize] = useState<SizeOption>('M');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const [limitHit, setLimitHit] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [generatingAngles, setGeneratingAngles] = useState(false);
  const [genError, setGenError] = useState('');

  const carouselRef = useRef<HTMLDivElement>(null);
  const fullscreenCarouselRef = useRef<HTMLDivElement>(null);
  const sheetBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedSize(product?.sizes[1] ?? product?.sizes[0] ?? 'M');
    setActiveSlide(0);
    setIsFullscreen(false);
    setFailedSlides({});
    setLimitHit(false);
    setSizeChartOpen(false);
    setGenError('');
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    if (sheetBodyRef.current) {
      sheetBodyRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product?.id]);

  // Keep fullscreen and inline carousels aligned when toggling fullscreen
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const target = isFullscreen ? fullscreenCarouselRef.current : carouselRef.current;
      if (target && target.clientWidth > 0) {
        target.scrollTo({ left: activeSlide * target.clientWidth, behavior: 'auto' });
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [isFullscreen]);

  // Close fullscreen first on Escape
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) setIsFullscreen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, isFullscreen, onClose]);

  const gallery = useMemo(() => (product ? buildProductGallery(product) : []), [product]);
  const relatedProducts = useMemo(
    () => (product ? getRelatedProducts(product, allProducts, 8) : []),
    [product, allProducts]
  );

  if (!product) return null;

  const localized = getProductText(product, language);
  const categoryLabel = CATEGORY_LABELS[language][product.category];
  const outOfStock = !product.active || product.stock <= 0;
  const selectedSizeQty = getItemQty(product.id, selectedSize);
  const isWishlisted = wishlistIds.includes(product.id);
  const allAiGenerated = hasAllGeneratedAngles(product);
  const careList = getLocalizedCareInstructions(product, language);
  const sizeChart = getProductSizeChart(product);
  const activeGalleryItem = gallery[activeSlide] ?? gallery[0];

  const handleAdd = () => {
    if (outOfStock) return;
    if (cartFull) {
      setLimitHit(true);
      onMaxLimitAttempt();
      return;
    }
    onAddToCart(product, selectedSize);
    setLimitHit(false);
  };

  const handleDecrement = () => {
    if (selectedSizeQty <= 0) return;
    onUpdateQty(product.id, selectedSize, -1);
    setLimitHit(false);
  };

  const handleOrderNow = () => {
    onClose();
    onOrderNow();
  };

  const handleOpenSearchFromGallery = () => {
    setIsFullscreen(false);
    onClose();
    onOpenSearch();
  };

  const goToSlide = (idx: number, smooth = true) => {
    const clamped = Math.max(0, Math.min(gallery.length - 1, idx));
    setActiveSlide(clamped);
    const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto';
    if (carouselRef.current && carouselRef.current.clientWidth > 0) {
      carouselRef.current.scrollTo({
        left: clamped * carouselRef.current.clientWidth,
        behavior,
      });
    }
    if (fullscreenCarouselRef.current && fullscreenCarouselRef.current.clientWidth > 0) {
      fullscreenCarouselRef.current.scrollTo({
        left: clamped * fullscreenCarouselRef.current.clientWidth,
        behavior,
      });
    }
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide && idx >= 0 && idx < gallery.length) {
      setActiveSlide(idx);
    }
  };

  const handleFullscreenScroll = () => {
    const el = fullscreenCarouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide && idx >= 0 && idx < gallery.length) {
      setActiveSlide(idx);
    }
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
    window.requestAnimationFrame(() => {
      if (carouselRef.current && carouselRef.current.clientWidth > 0) {
        carouselRef.current.scrollTo({
          left: activeSlide * carouselRef.current.clientWidth,
          behavior: 'auto',
        });
      }
    });
  };

  const handleGenerateAiAngles = async () => {
    if (generatingAngles) return;
    setGeneratingAngles(true);
    setGenError('');
    try {
      const missingAngles = gallery
        .filter((g) => !g.isGenerated && g.angle !== 'front')
        .map((g) => g.angle);

      const ref = product.image ? await imageUrlToBase64(product.image) : null;
      const response = await fetch('/api/generate-product-angles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: product.name,
          category: product.category,
          fabric: product.fabric,
          fit: product.fit,
          description: product.description,
          angles: missingAngles.length > 0 ? missingAngles : ['back', 'side', 'closeup', 'fit'],
          referenceImageBase64: ref?.data,
          referenceMimeType: ref?.mimeType,
        }),
      });

      const data = (await response.json()) as {
        images?: Array<{ angle: ProductAngle; url: string }>;
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.images) || data.images.length === 0) {
        setGenError(data.error || t.aiAnglesFailedToast);
        onNotify('error', data.error || t.aiAnglesFailedToast);
        return;
      }

      const generatedMap = new Map<ProductAngle, string>();
      for (const item of data.images) {
        if (item?.angle && item?.url) {
          generatedMap.set(item.angle, item.url);
        }
      }

      const nextGallery: ProductGalleryImage[] = gallery.map((slot) => {
        const aiUrl = generatedMap.get(slot.angle);
        if (aiUrl) {
          return {
            angle: slot.angle,
            url: aiUrl,
            objectPosition: '50% 25%',
            zoom: 1,
            isGenerated: true,
            isFallback: false,
          };
        }
        return slot;
      });

      onSaveProductGallery(product.id, nextGallery);
      onNotify('success', t.aiAnglesSavedToast);
    } catch {
      setGenError(t.aiAnglesFailedToast);
      onNotify('error', t.aiAnglesFailedToast);
    } finally {
      setGeneratingAngles(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={localized.name}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] max-h-[93vh] bg-white rounded-t-3xl border-t border-[#E2E8F0] overflow-hidden shadow-2xl flex flex-col"
      >
        {/* Scrollable Content */}
        <div ref={sheetBodyRef} className="flex-1 overflow-y-auto overscroll-contain">
          {/* Flipkart-style 5-Photo Swipeable Gallery (exact photo area height & X button kept) */}
          <div className="relative bg-[#F1F5F9] h-64 w-full shrink-0">
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
            >
              {gallery.map((slide, idx) => {
                const failed = failedSlides[idx];
                const zoom = slide.zoom ?? 1;
                return (
                  <div
                    key={`${product.id}-${slide.angle}-${idx}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setIsFullscreen(true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setIsFullscreen(true);
                      }
                    }}
                    aria-label={t.fullscreenGalleryAria}
                    className="w-full h-full shrink-0 snap-center overflow-hidden relative bg-[#F1F5F9] cursor-zoom-in"
                  >
                    {slide.url && !failed ? (
                      <img
                        src={slide.url}
                        alt={`${localized.name} - ${ANGLE_LABELS[language][slide.angle]}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedSlides((prev) => ({ ...prev, [idx]: true }))
                        }
                        style={{
                          objectPosition: slide.objectPosition || '50% 15%',
                          transform: zoom !== 1 ? `scale(${zoom})` : undefined,
                        }}
                        className="w-full h-full object-cover transition-transform duration-200"
                      />
                    ) : (
                      <GarmentIllustration variant={product.imageVariant} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Slide Counter & Angle Badge */}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 z-10 pointer-events-none">
              <span className="px-2 py-0.5 rounded-full bg-[#0F172A]/80 text-white text-[10.5px] font-bold tabular-nums">
                {activeSlide + 1} / {gallery.length}
              </span>
              {activeGalleryItem && (
                <span className="px-2 py-0.5 rounded-full bg-white/95 border border-[#E2E8F0] text-[#0F172A] text-[10.5px] font-bold">
                  {ANGLE_LABELS[language][activeGalleryItem.angle]}
                </span>
              )}
            </div>

            {/* Fullscreen Hint Chip (bottom-left) */}
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              aria-label={t.fullscreenGalleryAria}
              className="absolute bottom-2.5 left-2.5 z-10 h-7 w-7 rounded-full bg-[#0F172A]/75 hover:bg-[#1D4ED8] text-white inline-flex items-center justify-center shadow-sm transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            {/* Top-Right Controls: Heart (Wishlist) + Close (X) */}
            <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? t.removeFromWishlistAria : t.addToWishlistAria}
                aria-pressed={isWishlisted}
                className="w-9 h-9 rounded-full bg-white/95 border border-[#E2E8F0] flex items-center justify-center hover:bg-white shadow-sm transition-transform active:scale-90"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isWishlisted ? 'text-[#1D4ED8] fill-[#1D4ED8]' : 'text-[#0F172A]'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.cancelBtn}
                className="w-9 h-9 rounded-full bg-white/95 border border-[#E2E8F0] flex items-center justify-center text-[#0F172A] hover:bg-white shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pagination Dots */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#0F172A]/40 px-2.5 py-1 rounded-full z-10">
              {gallery.map((slide, idx) => (
                <button
                  key={`dot-${slide.angle}`}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={ANGLE_LABELS[language][slide.angle]}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeSlide ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                  }`}
                />
              ))}
            </div>

            {/* Optional AI Angle Generator Button */}
            {!allAiGenerated && (
              <button
                type="button"
                disabled={generatingAngles}
                onClick={() => void handleGenerateAiAngles()}
                className="absolute bottom-2.5 right-2.5 z-10 h-7 px-2.5 rounded-full bg-[#0F172A]/85 hover:bg-[#1D4ED8] text-white text-[10px] font-bold inline-flex items-center gap-1 shadow-sm transition-colors disabled:opacity-70"
              >
                {generatingAngles ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3 text-[#93C5FD]" />
                )}
                <span>{generatingAngles ? t.generatingAiAngles : t.generateAiAnglesBtn}</span>
              </button>
            )}
          </div>

          {/* 5-Thumbnail Selector Strip */}
          <div className="px-4 pt-3 pb-1 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#E2E8F0] bg-[#F8FAFC]">
            {gallery.map((thumb, idx) => {
              const isActive = idx === activeSlide;
              const zoom = thumb.zoom ?? 1;
              return (
                <button
                  key={`thumb-${thumb.angle}`}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`flex flex-col items-center gap-1 pb-2 shrink-0 transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-lg overflow-hidden border-2 bg-white ${
                      isActive ? 'border-[#1D4ED8]' : 'border-[#E2E8F0]'
                    }`}
                  >
                    {thumb.url && !failedSlides[idx] ? (
                      <img
                        src={thumb.url}
                        alt={ANGLE_LABELS[language][thumb.angle]}
                        style={{
                          objectPosition: thumb.objectPosition || '50% 15%',
                          transform: zoom !== 1 ? `scale(${zoom})` : undefined,
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <GarmentIllustration variant={product.imageVariant} />
                    )}
                  </div>
                  <span
                    className={`text-[9.5px] font-bold whitespace-nowrap ${
                      isActive ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                    }`}
                  >
                    {ANGLE_LABELS[language][thumb.angle]}
                  </span>
                </button>
              );
            })}
          </div>

          {genError && (
            <div className="mx-4 mt-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[11px] font-medium text-[#DC2626]">
              {genError}
            </div>
          )}

          {/* Product Details Body */}
          <div className="p-4 space-y-4">
            {/* Title, Price, Stock Status */}
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11.5px] text-[#64748B] font-semibold">
                    {categoryLabel} · {localized.fit}
                  </p>
                  <h2 className="text-[18.5px] font-bold text-[#0F172A] mt-0.5 leading-snug">
                    {localized.name}
                  </h2>
                </div>
                <span className="text-[19px] font-extrabold text-[#0F172A] tabular-nums shrink-0">
                  {formatINR(product.price)}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {outOfStock ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[10.5px] font-bold">
                    {t.outOfStockLabel}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F2FBF3] border border-[#0C831F]/25 text-[#0C831F] text-[10.5px] font-bold">
                    <ShieldCheck className="w-3 h-3" />
                    <span>{t.inStockLabel(product.stock)}</span>
                  </span>
                )}
              </div>
            </div>

            <p className="text-[13px] text-[#64748B] leading-relaxed">{localized.description}</p>

            {/* Fabric Detail */}
            <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[#1E3A8A]">{t.fabricLabel}</span>
              <span className="text-[12px] font-bold text-[#0F172A] text-right">
                {localized.fabric}
              </span>
            </div>

            {/* Sizes + Expandable Size Chart */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-bold text-[#0F172A]">{t.selectSize}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#64748B]">{t.indianFit}</span>
                  {(product.section ?? 'clothing') === 'clothing' && (
                    <button
                      type="button"
                      onClick={() => setSizeChartOpen((p) => !p)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] hover:underline"
                    >
                      <Ruler className="w-3 h-3" />
                      <span>{t.sizeChartTitle}</span>
                      {sizeChartOpen ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  const sizeQty = getItemQty(product.id, size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`relative h-10 rounded-xl text-[12.5px] font-bold border transition-colors ${
                        active
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#1D4ED8]'
                      }`}
                    >
                      <span>{getDisplaySizeLabel(size, product, language)}</span>
                      {sizeQty > 0 && (
                        <span
                          className={`absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 rounded-full text-[9.5px] font-extrabold tabular-nums flex items-center justify-center border ${
                            active
                              ? 'bg-[#1D4ED8] text-white border-white'
                              : 'bg-[#1D4ED8] text-white border-white'
                          }`}
                        >
                          {sizeQty}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {sizeChartOpen && (product.section ?? 'clothing') === 'clothing' && (
                <div className="rounded-xl border border-[#E2E8F0] overflow-hidden bg-[#F8FAFC]">
                  <table className="w-full text-[11.5px]">
                    <thead>
                      <tr className="bg-[#DBEAFE]/60 text-[#1E3A8A]">
                        <th className="py-1.5 px-3 text-left font-bold">{t.sizeChartSize}</th>
                        <th className="py-1.5 px-3 text-center font-bold">
                          {sizeChart.isBottom ? t.sizeChartWaist : t.sizeChartChest}
                        </th>
                        <th className="py-1.5 px-3 text-right font-bold">{t.sizeChartLength}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {sizeChart.rows.map((row) => (
                        <tr
                          key={row.size}
                          className={selectedSize === row.size ? 'bg-[#EFF6FF] font-bold' : ''}
                        >
                          <td className="py-1.5 px-3 text-[#0F172A]">
                            {getDisplaySizeLabel(row.size, product, language)}
                          </td>
                          <td className="py-1.5 px-3 text-center text-[#0F172A] tabular-nums">
                            {row.col1}
                          </td>
                          <td className="py-1.5 px-3 text-right text-[#0F172A] tabular-nums">
                            {row.col2}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Care Instructions */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1.5">
              <h3 className="text-[12px] font-bold text-[#0F172A]">{t.careInstructionsTitle}</h3>
              <ul className="space-y-1 text-[11.5px] text-[#64748B] list-disc pl-4">
                {careList.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>

            {/* Related Products ("Aapke liye aur bhi") */}
            {relatedProducts.length > 0 && (
              <section className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
                <div>
                  <h3 className="text-[15px] font-bold text-[#0F172A] leading-tight">
                    {t.relatedProductsTitle}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">{t.relatedProductsSub}</p>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-4 px-4 no-scrollbar">
                  {relatedProducts.map((rel) => {
                    const relLoc = getProductText(rel, language);
                    const relQty = getProductQty(rel.id);
                    const relOos = !rel.active || rel.stock <= 0;
                    const defaultSize = rel.sizes[1] ?? rel.sizes[0] ?? 'M';

                    return (
                      <article
                        key={rel.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelectProduct(rel)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectProduct(rel);
                          }
                        }}
                        className="w-[132px] shrink-0 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col cursor-pointer hover:border-[#93C5FD] transition-colors"
                      >
                        <div className="relative h-28 w-full bg-[#F1F5F9] overflow-hidden">
                          {rel.image ? (
                            <img
                              src={rel.image}
                              alt={relLoc.name}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <GarmentIllustration variant={rel.imageVariant} />
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWishlist(rel.id);
                            }}
                            aria-label={
                              wishlistIds.includes(rel.id)
                                ? `${t.removeFromWishlistAria}: ${relLoc.name}`
                                : `${t.addToWishlistAria}: ${relLoc.name}`
                            }
                            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/95 border border-[#E2E8F0] flex items-center justify-center shadow-sm active:scale-90 transition-transform"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                wishlistIds.includes(rel.id)
                                  ? 'text-[#1D4ED8] fill-[#1D4ED8]'
                                  : 'text-[#64748B]'
                              }`}
                            />
                          </button>
                        </div>
                        <div className="p-2 flex-1 flex flex-col justify-between gap-1.5">
                          <div>
                            <p className="text-[11.5px] font-bold text-[#0F172A] line-clamp-2 leading-tight">
                              {relLoc.name}
                            </p>
                            <p className="text-[12px] font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                              {formatINR(rel.price)}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={relOos || cartFull}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (relOos) return;
                              if (cartFull) {
                                onMaxLimitAttempt();
                                return;
                              }
                              onAddToCart(rel, defaultSize);
                            }}
                            className={`h-7 w-full rounded-lg border text-[10.5px] font-extrabold inline-flex items-center justify-center gap-0.5 transition-colors ${
                              relOos || cartFull
                                ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#64748B] cursor-not-allowed'
                                : relQty > 0
                                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                                : 'border-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8]'
                            }`}
                          >
                            <Plus className="w-3 h-3 stroke-[2.6]" />
                            <span>{relQty > 0 ? `${relQty}` : t.addBtnLabel}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-2 shrink-0">
          {(cartFull || limitHit) && (
            <p className="text-[11.5px] font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-1.5 text-center">
              {t.maxOrderItemsMsg}
            </p>
          )}

          {outOfStock ? (
            <button
              type="button"
              disabled
              className="w-full h-11 rounded-full bg-[#CBD5E1] text-[#475569] font-semibold text-[13.5px] cursor-not-allowed"
            >
              {t.outOfStockLabel}
            </button>
          ) : selectedSizeQty > 0 ? (
            <div className="flex items-center gap-2.5">
              {/* Size-scoped "- qty +" stepper */}
              <div className="h-11 rounded-2xl bg-[#1D4ED8] text-white inline-flex items-center overflow-hidden shrink-0 shadow-sm">
                <button
                  type="button"
                  onClick={handleDecrement}
                  aria-label={`${t.decrementAriaLabel} (${getDisplaySizeLabel(selectedSize, product, language)})`}
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#1E40AF] active:bg-[#1E3A8A] transition-colors"
                >
                  <Minus className="w-4 h-4 stroke-[2.6]" />
                </button>
                <span
                  aria-live="polite"
                  className="min-w-[28px] text-center text-[14px] font-extrabold tabular-nums"
                >
                  {selectedSizeQty}
                </span>
                <button
                  type="button"
                  disabled={cartFull}
                  aria-disabled={cartFull}
                  onClick={handleAdd}
                  aria-label={
                    cartFull
                      ? t.maxOrderItemsMsg
                      : `${t.incrementAriaLabel} (${getDisplaySizeLabel(selectedSize, product, language)})`
                  }
                  className={`w-10 h-11 flex items-center justify-center transition-colors ${
                    cartFull
                      ? 'bg-[#94A3B8] text-white/80 cursor-not-allowed'
                      : 'hover:bg-[#1E40AF] active:bg-[#1E3A8A]'
                  }`}
                >
                  <Plus className="w-4 h-4 stroke-[2.6]" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleOrderNow}
                className="flex-1 h-11 px-4 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white font-bold text-[13.5px] flex items-center justify-between gap-2 shadow-[0_8px_18px_-8px_rgba(29,78,216,0.65)] ring-1 ring-inset ring-white/15 hover:brightness-110 active:scale-[0.98] transition-all"
              >
                <span className="inline-flex items-center gap-2 min-w-0 truncate">
                  <Zap className="w-4 h-4 text-[#93C5FD] fill-[#93C5FD] shrink-0" />
                  <span className="truncate">{t.orderNowBtn}</span>
                </span>
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </button>
            </div>
          ) : qtyInCart > 0 ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={cartFull}
                onClick={handleAdd}
                className={`h-11 px-4 rounded-2xl border-[1.5px] font-extrabold text-[13px] inline-flex items-center gap-1 shrink-0 transition-colors ${
                  cartFull
                    ? 'border-[#CBD5E1] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                    : 'border-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white active:scale-[0.97]'
                }`}
              >
                <Plus className="w-4 h-4 stroke-[2.6]" />
                <span>{t.addBtnLabel}</span>
              </button>

              <button
                type="button"
                onClick={handleOrderNow}
                className="flex-1 h-11 px-4 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white font-bold text-[13.5px] flex items-center justify-between gap-2 shadow-[0_8px_18px_-8px_rgba(29,78,216,0.65)] ring-1 ring-inset ring-white/15 hover:brightness-110 active:scale-[0.98] transition-all"
              >
                <span className="inline-flex items-center gap-2 min-w-0 truncate">
                  <Zap className="w-4 h-4 text-[#93C5FD] fill-[#93C5FD] shrink-0" />
                  <span className="truncate">{t.orderNowBtn}</span>
                </span>
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={cartFull}
              onClick={handleAdd}
              className={`w-full h-11 rounded-full font-bold text-[13.5px] flex items-center justify-center gap-1.5 transition-colors ${
                cartFull
                  ? 'bg-[#CBD5E1] text-[#475569] cursor-not-allowed'
                  : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white active:scale-[0.99]'
              }`}
            >
              {!cartFull && <Plus className="w-4 h-4 stroke-[2.6]" />}
              <span>
                {cartFull
                  ? t.maxOrderItemsMsg
                  : `${t.addBtnLabel} · ${formatINR(product.price)}`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Fullscreen Photo Gallery Viewer */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={localized.name}
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[70] bg-[#020617]/95 flex justify-center"
        >
          <div className="w-full max-w-[430px] h-full bg-[#0F172A] flex flex-col justify-between overflow-hidden">
            {/* Fullscreen Top Header */}
            <div className="px-3.5 pt-3.5 pb-2.5 flex items-center justify-between gap-2 bg-[#0F172A]/95 border-b border-white/10 shrink-0">
              {/* Top Left: Counter "4 / 5" + Angle Label */}
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-white text-[11.5px] font-bold tabular-nums shrink-0">
                  {activeSlide + 1} / {gallery.length}
                </span>
                {activeGalleryItem && (
                  <span className="px-2.5 py-1 rounded-full bg-[#1D4ED8] text-white text-[11.5px] font-bold truncate">
                    {ANGLE_LABELS[language][activeGalleryItem.angle]}
                  </span>
                )}
              </div>

              {/* Top Right: Search, Heart (Wishlist), Close (X) */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleOpenSearchFromGallery}
                  aria-label={t.searchPlaceholder}
                  title={t.searchPlaceholder}
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shadow-sm transition-colors"
                >
                  <Search className="w-4 h-4 stroke-[2.4]" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? t.removeFromWishlistAria : t.addToWishlistAria}
                  aria-pressed={isWishlisted}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center transition-transform active:scale-90"
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      isWishlisted ? 'text-[#60A5FA] fill-[#60A5FA]' : 'text-white'
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={closeFullscreen}
                  aria-label={t.closeFullscreenAria}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Fullscreen Swipeable Center Photo Area */}
            <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#020617]">
              <div
                ref={fullscreenCarouselRef}
                onScroll={handleFullscreenScroll}
                className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
              >
                {gallery.map((slide, idx) => {
                  const failed = failedSlides[idx];
                  const zoom = slide.zoom ?? 1;
                  return (
                    <div
                      key={`fs-${product.id}-${slide.angle}-${idx}`}
                      className="w-full h-full shrink-0 snap-center flex items-center justify-center overflow-hidden p-3"
                    >
                      {slide.url && !failed ? (
                        <img
                          src={slide.url}
                          alt={`${localized.name} - ${ANGLE_LABELS[language][slide.angle]}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedSlides((prev) => ({ ...prev, [idx]: true }))
                          }
                          style={{
                            objectPosition: slide.objectPosition || '50% 25%',
                            transform: zoom > 1.05 ? `scale(${Math.min(zoom, 1.55)})` : undefined,
                          }}
                          className="max-w-full max-h-full w-full h-full object-contain rounded-xl transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full max-w-[300px] aspect-[3/4] rounded-2xl overflow-hidden">
                          <GarmentIllustration variant={product.imageVariant} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Prev / Next Arrows for easy tap/click navigation */}
              {activeSlide > 0 && (
                <button
                  type="button"
                  onClick={() => goToSlide(activeSlide - 1)}
                  aria-label="Previous photo"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0F172A]/70 hover:bg-[#1D4ED8] border border-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {activeSlide < gallery.length - 1 && (
                <button
                  type="button"
                  onClick={() => goToSlide(activeSlide + 1)}
                  aria-label="Next photo"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0F172A]/70 hover:bg-[#1D4ED8] border border-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Fullscreen Bottom Bar: AI Angles Button + Dots + Thumbnails */}
            <div className="bg-[#0F172A] border-t border-white/10 px-4 pt-3 pb-4 space-y-3 shrink-0">
              {genError && (
                <div className="rounded-xl bg-[#7F1D1D]/60 border border-[#FCA5A5]/40 px-3 py-1.5 text-[11px] font-medium text-[#FECACA] text-center">
                  {genError}
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                {/* Pagination Dots */}
                <div className="flex items-center gap-1.5">
                  {gallery.map((slide, idx) => (
                    <button
                      key={`fs-dot-${slide.angle}`}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      aria-label={ANGLE_LABELS[language][slide.angle]}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeSlide ? 'w-5 bg-[#60A5FA]' : 'w-1.5 bg-white/35'
                      }`}
                    />
                  ))}
                </div>

                {/* AI Angles Button inside Fullscreen */}
                {!allAiGenerated && (
                  <button
                    type="button"
                    disabled={generatingAngles}
                    onClick={() => void handleGenerateAiAngles()}
                    className="h-8 px-3 rounded-full bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-[11px] font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-70"
                  >
                    {generatingAngles ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#DBEAFE]" />
                    )}
                    <span>{generatingAngles ? t.generatingAiAngles : t.generateAiAnglesBtn}</span>
                  </button>
                )}
              </div>

              {/* Thumbnail Strip */}
              <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar">
                {gallery.map((thumb, idx) => {
                  const isActive = idx === activeSlide;
                  const zoom = thumb.zoom ?? 1;
                  return (
                    <button
                      key={`fs-thumb-${thumb.angle}`}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      className={`flex flex-col items-center gap-1 shrink-0 transition-opacity ${
                        isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div
                        className={`w-12 h-12 rounded-lg overflow-hidden border-2 bg-[#1E293B] ${
                          isActive ? 'border-[#60A5FA]' : 'border-white/20'
                        }`}
                      >
                        {thumb.url && !failedSlides[idx] ? (
                          <img
                            src={thumb.url}
                            alt={ANGLE_LABELS[language][thumb.angle]}
                            style={{
                              objectPosition: thumb.objectPosition || '50% 15%',
                              transform: zoom !== 1 ? `scale(${zoom})` : undefined,
                            }}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <GarmentIllustration variant={product.imageVariant} />
                        )}
                      </div>
                      <span
                        className={`text-[9.5px] font-bold whitespace-nowrap ${
                          isActive ? 'text-[#93C5FD]' : 'text-white/65'
                        }`}
                      >
                        {ANGLE_LABELS[language][thumb.angle]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
