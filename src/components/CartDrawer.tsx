import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Check,
  CreditCard,
  Gift,
  MapPin,
  Minus,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import {
  BUNDLE_DISCOUNT_AMOUNT,
  BUNDLE_MIN_QTY,
  DEFAULT_STORE_HOME_PINCODE,
  DELIVERY_FEE,
  DeliveryOptionType,
  FREE_DELIVERY_MIN,
  MAX_CART_QTY,
  PlacedShirtOrder,
  REWARD_EARN_RATE,
  ShirtCartEntry,
  ShirtItem,
  ShirtSize,
  checkExpressEligibility,
  computeCouponDiscount,
  findCouponDefinition,
  formatRupee,
  generateOrderCode,
  getDeliveryEstimateRange,
  getShirtText,
  getSwatchLabel,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';
import { CouponBox } from './CouponBox';
import { SavedAddress } from './AccountTabView';

interface CartDrawerProps {
  isOpen: boolean;
  language: StoreLang;
  onClose: () => void;
  cart: ShirtCartEntry[];
  catalog: ShirtItem[];
  totalItems: number;
  subtotal: number;
  defaultName: string;
  defaultPhone: string;
  savedAddresses: SavedAddress[];
  onSaveAddress?: (addr: Omit<SavedAddress, 'id'>) => void;
  appliedCouponCode: string | null;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  pincode: string;
  onPincodeChange: (pin: string) => void;
  onUpdateQty: (shirtId: string, swatchId: string, size: ShirtSize, delta: number) => void;
  onRemoveEntry: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onCompleteOrder: (order: PlacedShirtOrder) => void;
  onTrackOrder: (orderId: string) => void;
  rewardPoints: number;
  onPointsTransaction: (used: number, earned: number) => void;
  storeHomePincode?: string;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

type CartStep = 'bag' | 'checkout' | 'confirmed';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  language,
  onClose,
  cart,
  catalog,
  totalItems,
  subtotal,
  defaultName,
  defaultPhone,
  savedAddresses,
  onSaveAddress,
  appliedCouponCode,
  onApplyCoupon,
  onRemoveCoupon,
  pincode,
  onPincodeChange,
  onUpdateQty,
  onRemoveEntry,
  onCompleteOrder,
  onTrackOrder,
  rewardPoints,
  onPointsTransaction,
  storeHomePincode = DEFAULT_STORE_HOME_PINCODE,
  onRegisterBackHandler,
}) => {
  const t = STORE_STRINGS[language];
  const [step, setStep] = useState<CartStep>('bag');
  const [pinError, setPinError] = useState('');
  const [pinChecked, setPinChecked] = useState(false);
  const [useRewards, setUseRewards] = useState(false);

  // Checkout Form state
  const [fullName, setFullName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [shipPincode, setShipPincode] = useState(pincode);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOptionType>('standard');
  const [upiId, setUpiId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedShirtOrder | null>(null);

  const expressEval = checkExpressEligibility(shipPincode, storeHomePincode);

  useEffect(() => {
    setDeliveryOption(expressEval.isWithin3Km ? 'express_30' : 'standard');
  }, [expressEval.isWithin3Km]);

  useEffect(() => {
    if (isOpen) {
      setFullName((prev) => prev || defaultName);
      setPhone((prev) => prev || defaultPhone);
      setShipPincode((prev) => prev || pincode);
      if (step === 'confirmed' && cart.length > 0) {
        setStep('bag');
        setConfirmedOrder(null);
      }
    } else if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    onRegisterBackHandler?.(() => {
      if (isOpen && step === 'checkout') {
        setStep('bag');
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler?.(null);
  }, [isOpen, step, onRegisterBackHandler]);

  if (!isOpen) return null;

  const activeDeliveryOption: DeliveryOptionType = expressEval.isWithin3Km
    ? deliveryOption
    : 'standard';

  const appliedDef = appliedCouponCode ? findCouponDefinition(appliedCouponCode) : null;
  const evalCoupon = computeCouponDiscount(appliedDef, subtotal);
  const discountAmount = evalCoupon.valid ? evalCoupon.discount : 0;
  const bundleDiscount = totalItems >= BUNDLE_MIN_QTY ? BUNDLE_DISCOUNT_AMOUNT : 0;
  const subtotalAfterPromo = Math.max(0, subtotal - discountAmount - bundleDiscount);
  const maxUsablePoints = Math.min(rewardPoints, subtotalAfterPromo);
  const pointsDiscount = useRewards && maxUsablePoints > 0 ? maxUsablePoints : 0;
  const afterDiscount = Math.max(0, subtotalAfterPromo - pointsDiscount);
  const shipping = totalItems === 0 || afterDiscount >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const grandTotal = afterDiscount + shipping;
  const earnedPoints = Math.round(grandTotal * REWARD_EARN_RATE);
  const freeDeliveryGap = Math.max(0, FREE_DELIVERY_MIN - afterDiscount);
  const freeDeliveryPct = Math.min(100, Math.round((afterDiscount / FREE_DELIVERY_MIN) * 100));
  const deliveryRange = getDeliveryEstimateRange(language, shipPincode || pincode);

  const handleCheckPin = () => {
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPinError(t.pincodeInvalidMsg);
      setPinChecked(false);
      return;
    }
    setShipPincode(pincode.trim());
    setPinError('');
    setPinChecked(true);
  };

  const applySavedAddress = (addr: SavedAddress) => {
    setFullName(addr.name);
    setPhone(addr.phone);
    setShipPincode(addr.pincode);
    setStreet(addr.address);
    const parts = addr.address.split(',').map((s) => s.trim());
    if (parts.length >= 2) {
      setCity(parts[parts.length - 2] || 'New Delhi');
      setStateName(parts[parts.length - 1] || 'Delhi');
    } else {
      setCity((c) => c || 'New Delhi');
      setStateName((s) => s || 'Delhi');
    }
    setErrors({});
  };

  const handlePlaceOrder = () => {
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) nextErrors.fullName = t.errName;
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) nextErrors.phone = t.errPhone;
    if (!/^\d{6}$/.test(shipPincode.replace(/\D/g, ''))) nextErrors.shipPincode = t.errPincode;
    if (street.trim().length < 5) nextErrors.street = t.errAddress;
    if (city.trim().length < 2) nextErrors.city = t.errCity;
    if (stateName.trim().length < 2) nextErrors.stateName = t.errState;
    if (paymentMethod === 'upi' && upiId.trim() && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      nextErrors.upiId = t.errUpi;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const cleanAddress = [street.trim(), city.trim(), stateName.trim()]
      .filter(Boolean)
      .join(', ');
    const now = new Date();
    const orderId = generateOrderCode();
    const placedOrder: PlacedShirtOrder = {
      orderId,
      isoDate: now.toISOString().slice(0, 10),
      placedAt: now.toLocaleDateString('hi-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      placedAtEn: now.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      status: 'preparing',
      name: fullName.trim(),
      phone: phone.replace(/\D/g, ''),
      pincode: shipPincode.replace(/\D/g, ''),
      address: cleanAddress,
      paymentMethod,
      deliveryOption: activeDeliveryOption,
      distanceKm: expressEval.isWithin3Km ? (expressEval.distanceKm ?? undefined) : undefined,
      couponCode: discountAmount > 0 && appliedDef ? appliedDef.code : undefined,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      items: cart.map((entry) => {
        const shirt = catalog.find((s) => s.id === entry.shirtId)!;
        const swatch =
          shirt.swatches.find((sw) => sw.id === entry.swatchId) ?? shirt.swatches[0];
        return {
          shirtId: shirt.id,
          swatchId: swatch.id,
          image: swatch.image,
          inStock: shirt.stockLeft > 0,
          name: shirt.name,
          nameEn: shirt.nameEn,
          colorLabel: swatch.label,
          colorLabelEn: swatch.labelEn,
          colorHex: swatch.hex,
          size: entry.size,
          quantity: entry.quantity,
          price: shirt.price,
        };
      }),
      subtotal,
      shipping,
      total: grandTotal,
    };

    onPincodeChange(placedOrder.pincode);
    if (
      onSaveAddress &&
      !savedAddresses.some(
        (a) => a.pincode === placedOrder.pincode && a.address === placedOrder.address
      )
    ) {
      onSaveAddress({
        name: placedOrder.name,
        phone: placedOrder.phone,
        pincode: placedOrder.pincode,
        address: placedOrder.address,
      });
    }
    onPointsTransaction(pointsDiscount, earnedPoints);
    setUseRewards(false);
    onCompleteOrder(placedOrder);
    setConfirmedOrder(placedOrder);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2C241E]/50 backdrop-blur-[2px] flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartDrawerTitle}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[440px] max-h-[94vh] sm:max-h-full sm:h-full bg-[#FAF7F2] rounded-t-3xl sm:rounded-none flex flex-col overflow-hidden border-t sm:border-t-0 sm:border-l border-[#E5DDD0] animate-slide-up-bar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#D8CBB8] rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Drawer Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5DDD0] flex items-center justify-between gap-2 shrink-0 bg-white">
          <div className="flex items-center gap-2 min-w-0">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label={t.backAria}
                className="w-9 h-9 -ml-1 rounded-full hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E]"
              >
                <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="text-[17.5px] font-bold text-[#2C241E] leading-tight truncate">
                {step === 'bag'
                  ? t.cartDrawerTitle
                  : step === 'checkout'
                  ? t.proceedToCheckoutBtn
                  : t.orderConfirmedTag}
              </h2>
              {step !== 'confirmed' && (
                <p className="text-[12px] text-[#6A5B4E] tabular-nums">
                  {t.totalShirtsLabel(totalItems, MAX_CART_QTY)}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="w-10 h-10 rounded-full border border-[#E5DDD0] bg-white hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3.5">
          {/* STEP 3: Order Confirmation Screen */}
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-6 space-y-5 animate-fade-panel">
              <div className="bg-white border border-[#E5DDD0] rounded-3xl p-6 text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF1E7] border border-[#CDD4BA] text-[#4E5A3C] flex items-center justify-center">
                  <Check className="w-8 h-8 stroke-[2.6]" />
                </div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#4E5A3C]">
                  {t.orderConfirmedTag}
                </p>
                <h3 className="text-[21px] font-bold text-[#2C241E] leading-tight">
                  {t.orderPlacedSuccessTitle}
                </h3>
                <p className="text-[13.5px] text-[#6A5B4E] leading-relaxed">
                  {t.orderPlacedSuccessSub}
                </p>
                <div className="inline-flex items-center gap-2 bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl px-4 py-2 text-[14px]">
                  <span className="text-[#6A5B4E]">{t.orderIdLabel}:</span>
                  <strong className="font-bold text-[#9E4B23] tabular-nums">
                    #{confirmedOrder.orderId}
                  </strong>
                </div>
              </div>

              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-2.5 text-[13px]">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[#6A5B4E]">{t.deliverySpeedHeading}</span>
                  {confirmedOrder.deliveryOption === 'express_30' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF1E7] border border-[#CDD4BA] text-[#4E5A3C] text-[12px] font-bold">
                      <span>{t.express30Short}</span>
                    </span>
                  ) : (
                    <span className="font-semibold text-[#2C241E] text-right">
                      {t.standardDeliveryShort}
                    </span>
                  )}
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6A5B4E]">{t.deliveryDateEst('')}</span>
                  <span className="font-semibold text-[#2C241E]">
                    {confirmedOrder.deliveryOption === 'express_30'
                      ? t.express30EtaText
                      : deliveryRange}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6A5B4E]">{t.paymentShort}</span>
                  <span className="font-semibold text-[#2C241E]">
                    {confirmedOrder.paymentMethod === 'upi'
                      ? t.payUpi
                      : confirmedOrder.paymentMethod === 'card'
                      ? t.payCard
                      : t.payCod}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6A5B4E]">{t.addressShort}</span>
                  <span className="font-medium text-[#2C241E] text-right max-w-[60%]">
                    {confirmedOrder.address} ({confirmedOrder.pincode})
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#F0EAE0] text-[15px] font-bold text-[#2C241E]">
                  <span>{t.payableLabel}</span>
                  <span className="tabular-nums">{formatRupee(confirmedOrder.total)}</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const oid = confirmedOrder.orderId;
                    onClose();
                    onTrackOrder(oid);
                  }}
                  className="w-full min-h-[48px] rounded-full bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14.5px] font-semibold transition-colors"
                >
                  {t.trackOrderBtn}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[46px] rounded-full border border-[#2C241E] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[14px] font-semibold transition-colors"
                >
                  {t.continueShoppingBtn}
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-[15px] text-[#6A5B4E]">{t.emptyCartMsg}</p>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-6 py-2 rounded-full bg-[#2C241E] text-[#FAF7F2] text-[14px] font-semibold whitespace-nowrap"
              >
                {t.browseShirtsBtn}
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-3.5 animate-fade-panel">
              {/* Free Delivery Progress Bar */}
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-3 space-y-2">
                <div className="flex items-center gap-2 text-[12.5px] font-semibold">
                  <Truck
                    className={`w-4 h-4 shrink-0 ${
                      freeDeliveryGap === 0 ? 'text-[#4E5A3C]' : 'text-[#9E4B23]'
                    }`}
                  />
                  <span className={freeDeliveryGap === 0 ? 'text-[#4E5A3C]' : 'text-[#2C241E]'}>
                    {freeDeliveryGap === 0
                      ? `${t.freeLabel} — ${t.deliveryFreeRule}`
                      : t.freeDeliveryRemaining(String(freeDeliveryGap))}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#EFE8DC] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      freeDeliveryGap === 0 ? 'bg-[#4E5A3C]' : 'bg-[#9E4B23]'
                    }`}
                    style={{ width: `${freeDeliveryPct}%` }}
                  />
                </div>
              </div>

              {/* Bundle & Save Banner (2+ shirts = ₹200 off) */}
              <div
                className={`rounded-2xl border px-3.5 py-2.5 flex items-center gap-2.5 text-[12.5px] font-semibold ${
                  bundleDiscount > 0
                    ? 'bg-[#EEF1E7] border-[#CDD4BA] text-[#4E5A3C]'
                    : 'bg-[#FBF1EB] border-[#E7C8B5] text-[#9E4B23]'
                }`}
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span>
                  {bundleDiscount > 0
                    ? `${t.bundleUnlocked}: -${formatRupee(bundleDiscount)}`
                    : t.bundleTeaser}
                </span>
              </div>

              {/* Promo Code Box (FIRST10 = 10% instant discount) */}
              <CouponBox
                compact
                language={language}
                subtotal={subtotal}
                appliedCode={appliedCouponCode}
                onApplyCode={onApplyCoupon}
                onRemoveCode={onRemoveCoupon}
              />

              {/* Rewards Points Redemption Toggle */}
              {rewardPoints > 0 && (
                <label className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex items-center justify-between gap-3 cursor-pointer hover:border-[#9E4B23]/60 transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#FDE8D2] text-[#9E4B23] flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#2C241E] leading-snug">
                      {t.useRewardsToggle(rewardPoints)}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={useRewards}
                    onChange={(e) => setUseRewards(e.target.checked)}
                    className="w-5 h-5 accent-[#9E4B23] rounded shrink-0"
                  />
                </label>
              )}

              {/* Cart Items with dark pill [- 1 +] stepper */}
              <div className="space-y-3">
                {cart.map((entry) => {
                  const shirt = catalog.find((s) => s.id === entry.shirtId);
                  if (!shirt) return null;
                  const swatch =
                    shirt.swatches.find((sw) => sw.id === entry.swatchId) ?? shirt.swatches[0];
                  const localized = getShirtText(shirt, language);
                  return (
                    <div
                      key={`${entry.shirtId}-${entry.swatchId}-${entry.size}`}
                      className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex items-center gap-3"
                    >
                      <img
                        src={swatch.image}
                        alt={localized.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-20 rounded-xl object-cover bg-[#F4F0EA] shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[14px] font-semibold text-[#2C241E] leading-snug line-clamp-2">
                            {localized.name}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveEntry(entry.shirtId, entry.swatchId, entry.size)
                            }
                            aria-label={t.removeAria}
                            className="p-1.5 text-[#6A5B4E] hover:text-[#9E4B23] shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#6A5B4E]">
                          <span
                            className="w-3 h-3 rounded-full border border-[#2C241E]/20 shrink-0"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span>{getSwatchLabel(swatch, language)}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.sizePrefix} {entry.size}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-baseline gap-1.5 tabular-nums">
                            {shirt.mrp > shirt.price && (
                              <span className="text-[11.5px] text-[#8C7C6E] line-through">
                                {formatRupee(shirt.mrp * entry.quantity)}
                              </span>
                            )}
                            <span className="text-[14.5px] font-bold text-[#2C241E]">
                              {formatRupee(shirt.price * entry.quantity)}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 bg-[#2C241E] text-[#FAF7F2] rounded-full p-0.5 shadow-xs">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(entry.shirtId, entry.swatchId, entry.size, -1)
                              }
                              aria-label={t.decreaseAria}
                              className="w-8 h-8 rounded-full hover:bg-white/15 active:bg-white/25 flex items-center justify-center transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                            </button>
                            <span className="min-w-[24px] text-center text-[13px] font-bold tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={
                                totalItems >= MAX_CART_QTY || entry.quantity >= shirt.stockLeft
                              }
                              onClick={() =>
                                onUpdateQty(entry.shirtId, entry.swatchId, entry.size, 1)
                              }
                              aria-label={t.increaseAria}
                              className="w-8 h-8 rounded-full hover:bg-white/15 active:bg-white/25 disabled:opacity-35 flex items-center justify-center transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery Estimate + Pincode Check */}
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-start gap-2 text-[13px] text-[#2C241E]">
                  <Truck className="w-4 h-4 text-[#5A6546] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{t.deliveryEstimateLine}</p>
                    <p className="text-[12px] text-[#6A5B4E]">{t.deliveryDateEst(deliveryRange)}</p>
                  </div>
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
                    className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] tabular-nums text-[#2C241E] focus:outline-none focus:border-[#9E4B23]"
                  />
                  <button
                    type="button"
                    onClick={handleCheckPin}
                    className="min-h-[42px] px-4 rounded-xl border border-[#2C241E] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13px] font-semibold whitespace-nowrap shrink-0"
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
            </div>
          ) : (
            /* STEP 2: Full Delivery Address & Payment Method Form */
            <div className="space-y-4 animate-fade-panel">
              {/* Saved Address Selector Chips */}
              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[12.5px] font-semibold text-[#6A5B4E] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#9E4B23]" />
                    <span>{t.savedAddrPickLabel}</span>
                  </p>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="min-w-[200px] max-w-[230px] shrink-0 text-left bg-white border border-[#D8CBB8] hover:border-[#9E4B23] rounded-xl p-2.5 text-[12px] space-y-0.5 transition-colors"
                      >
                        <p className="font-bold text-[#2C241E] truncate">{addr.name}</p>
                        <p className="text-[#6A5B4E] line-clamp-1">{addr.address}</p>
                        <p className="text-[#9E4B23] font-semibold tabular-nums">
                          {addr.pincode}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Address Form */}
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-3">
                <h3 className="text-[14.5px] font-bold text-[#2C241E]">
                  {t.deliveryAddrHeading}
                </h3>

                <div>
                  <label className="block text-[12px] font-medium text-[#2C241E] mb-1">
                    {t.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] focus:outline-none focus:border-[#9E4B23]"
                  />
                  {errors.fullName && (
                    <p className="text-[11.5px] text-[#B3261E] mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] font-medium text-[#2C241E] mb-1">
                      {t.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="98XXXXXXXX"
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] tabular-nums focus:outline-none focus:border-[#9E4B23]"
                    />
                    {errors.phone && (
                      <p className="text-[11.5px] text-[#B3261E] mt-1">{errors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#2C241E] mb-1">
                      {t.pincodeLabel}
                    </label>
                    <input
                      type="tel"
                      maxLength={6}
                      inputMode="numeric"
                      value={shipPincode}
                      onChange={(e) => setShipPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="110091"
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] tabular-nums focus:outline-none focus:border-[#9E4B23]"
                    />
                    {errors.shipPincode && (
                      <p className="text-[11.5px] text-[#B3261E] mt-1">{errors.shipPincode}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#2C241E] mb-1">
                    {t.addressLabel}
                  </label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder={t.addressPlaceholder}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] focus:outline-none focus:border-[#9E4B23]"
                  />
                  {errors.street && (
                    <p className="text-[11.5px] text-[#B3261E] mt-1">{errors.street}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] font-medium text-[#2C241E] mb-1">
                      {t.cityLabel}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={t.cityPlaceholder}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] focus:outline-none focus:border-[#9E4B23]"
                    />
                    {errors.city && (
                      <p className="text-[11.5px] text-[#B3261E] mt-1">{errors.city}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#2C241E] mb-1">
                      {t.stateLabel}
                    </label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder={t.statePlaceholder}
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] focus:outline-none focus:border-[#9E4B23]"
                    />
                    {errors.stateName && (
                      <p className="text-[11.5px] text-[#B3261E] mt-1">{errors.stateName}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Delivery Speed Selector (30-Min Express strictly shown ONLY when PIN is within 3 km) */}
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-[14.5px] font-bold text-[#2C241E]">
                    {t.deliverySpeedHeading}
                  </h3>
                  {expressEval.isWithin3Km && expressEval.distanceKm !== null && (
                    <span className="text-[11.5px] font-semibold text-[#4E5A3C] tabular-nums">
                      {t.distanceWithinKm(expressEval.distanceKm.toFixed(1))}
                    </span>
                  )}
                </div>

                {expressEval.isWithin3Km ? (
                  <>
                    <div className="rounded-xl bg-[#EEF1E7] border border-[#CDD4BA] px-3 py-2 flex items-center gap-2 text-[12.5px] font-bold text-[#4E5A3C]">
                      <Zap className="w-4 h-4 text-[#9E4B23] shrink-0" />
                      <span>{t.express30Badge}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeliveryOption('express_30')}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                        activeDeliveryOption === 'express_30'
                          ? 'border-[#9E4B23] bg-[#FBF1EB]'
                          : 'border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#D8CBB8]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            activeDeliveryOption === 'express_30'
                              ? 'bg-[#9E4B23] text-white'
                              : 'bg-white text-[#9E4B23]'
                          }`}
                        >
                          <Zap className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold text-[#2C241E]">
                            {t.express30Title}
                          </p>
                          <p className="text-[11.5px] text-[#6A5B4E]">{t.express30Sub}</p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          activeDeliveryOption === 'express_30'
                            ? 'border-[#9E4B23] bg-[#9E4B23]'
                            : 'border-[#CFC5B8]'
                        }`}
                      >
                        {activeDeliveryOption === 'express_30' && (
                          <span className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryOption('standard')}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                        activeDeliveryOption === 'standard'
                          ? 'border-[#9E4B23] bg-[#FBF1EB]'
                          : 'border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#D8CBB8]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            activeDeliveryOption === 'standard'
                              ? 'bg-[#9E4B23] text-white'
                              : 'bg-white text-[#2C241E]'
                          }`}
                        >
                          <Truck className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold text-[#2C241E]">
                            {t.standardDeliveryTitle}
                          </p>
                          <p className="text-[11.5px] text-[#6A5B4E]">{deliveryRange}</p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          activeDeliveryOption === 'standard'
                            ? 'border-[#9E4B23] bg-[#9E4B23]'
                            : 'border-[#CFC5B8]'
                        }`}
                      >
                        {activeDeliveryOption === 'standard' && (
                          <span className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="w-full p-3 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-white text-[#5A6546] flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-[#2C241E]">
                        {t.standardDeliveryTitle}
                      </p>
                      <p className="text-[11.5px] text-[#6A5B4E]">{t.standardDeliverySub}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Method Selector */}
              <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-2.5">
                <h3 className="text-[14.5px] font-bold text-[#2C241E]">{t.paymentShort}</h3>
                {(
                  [
                    {
                      id: 'upi',
                      label: t.payUpi,
                      desc: t.payUpiFullDesc,
                      icon: Smartphone,
                    },
                    {
                      id: 'card',
                      label: t.payCard,
                      desc: t.payCardFullDesc,
                      icon: CreditCard,
                    },
                    {
                      id: 'cod',
                      label: t.payCod,
                      desc: t.payCodDesc,
                      icon: Banknote,
                    },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                        active
                          ? 'border-[#9E4B23] bg-[#FBF1EB]'
                          : 'border-[#E5DDD0] bg-[#FAF7F2] hover:border-[#D8CBB8]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                            active ? 'bg-[#9E4B23] text-white' : 'bg-white text-[#2C241E]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="text-[13.5px] font-bold text-[#2C241E]">{opt.label}</p>
                          <p className="text-[11.5px] text-[#6A5B4E]">{opt.desc}</p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          active ? 'border-[#9E4B23] bg-[#9E4B23]' : 'border-[#CFC5B8]'
                        }`}
                      >
                        {active && <span className="w-2 h-2 rounded-full bg-white" />}
                      </span>
                    </button>
                  );
                })}

                {paymentMethod === 'upi' && (
                  <div className="pt-1">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder={t.upiOptionalLabel}
                      className="w-full min-h-[40px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13px] focus:outline-none focus:border-[#9E4B23]"
                    />
                    {errors.upiId && (
                      <p className="text-[11.5px] text-[#B3261E] mt-1">{errors.upiId}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Price Breakdown Footer */}
        {step !== 'confirmed' && cart.length > 0 && (
          <div className="px-4 sm:px-5 py-3.5 bg-white border-t border-[#E5DDD0] space-y-3 shrink-0">
            <div className="space-y-1 text-[13px]">
              <div className="flex justify-between text-[#6A5B4E]">
                <span>{t.subtotalLabel}</span>
                <span className="tabular-nums text-[#2C241E] font-medium">
                  {formatRupee(subtotal)}
                </span>
              </div>
              {discountAmount > 0 && appliedDef && (
                <div className="flex justify-between text-[#1E6B3A] font-medium">
                  <span>{t.couponDiscountRow(appliedDef.code)}</span>
                  <span className="tabular-nums">-{formatRupee(discountAmount)}</span>
                </div>
              )}
              {bundleDiscount > 0 && (
                <div className="flex justify-between text-[#4E5A3C] font-medium">
                  <span>{t.bundleUnlocked}</span>
                  <span className="tabular-nums">-{formatRupee(bundleDiscount)}</span>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div className="flex justify-between text-[#9E4B23] font-medium">
                  <span>{t.rewardsDiscountRow}</span>
                  <span className="tabular-nums">-{formatRupee(pointsDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between gap-2 text-[#6A5B4E]">
                <span>
                  {t.deliveryChargeLabel}{' '}
                  <span className="text-[11px]">({t.deliveryFreeRule})</span>
                </span>
                <span className="tabular-nums text-[#2C241E] font-medium shrink-0">
                  {shipping === 0 ? t.freeLabel : formatRupee(shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F0EAE0] text-[15.5px] font-bold text-[#2C241E]">
                <span>{t.totalLabel}</span>
                <span className="tabular-nums">{formatRupee(grandTotal)}</span>
              </div>
              {earnedPoints > 0 && (
                <p className="text-[11.5px] font-medium text-[#4E5A3C] flex items-center gap-1 pt-0.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.earnPointsNote(earnedPoints)}</span>
                </p>
              )}
            </div>
            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full min-h-[48px] rounded-full bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14.5px] font-semibold whitespace-nowrap transition-colors active:scale-[0.99]"
              >
                {t.proceedToCheckoutBtn} · {formatRupee(grandTotal)}
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePlaceOrder}
                className="w-full min-h-[48px] rounded-full bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14.5px] font-semibold whitespace-nowrap transition-colors active:scale-[0.99]"
              >
                {t.placeOrderBtn} · {formatRupee(grandTotal)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
