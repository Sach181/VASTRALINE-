import React, { useEffect, useState } from 'react';
import { Banknote, Check, CreditCard, Minus, Plus, Smartphone, Trash2, Truck, Zap } from 'lucide-react';
import {
  DEFAULT_STORE_HOME_PINCODE,
  DELIVERY_FEE,
  DeliveryOptionType,
  FREE_DELIVERY_MIN,
  MAX_CART_QTY,
  PlacedShirtOrder,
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

export type JourneyStep = 1 | 2 | 3;

interface OrderJourneyProps {
  language: StoreLang;
  activeStep: JourneyStep;
  onChangeStep: (step: JourneyStep) => void;
  cart: ShirtCartEntry[];
  catalog: ShirtItem[];
  totalItems: number;
  subtotal: number;
  defaultName?: string;
  defaultPhone?: string;
  defaultPincode?: string;
  appliedCouponCode: string | null;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  onUpdateEntryQty: (shirtId: string, swatchId: string, size: ShirtSize, delta: number) => void;
  onChangeEntrySize: (
    shirtId: string,
    swatchId: string,
    oldSize: ShirtSize,
    newSize: ShirtSize
  ) => void;
  onRemoveEntry: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onBrowseShirts: () => void;
  onCompleteOrder: (order: PlacedShirtOrder) => void;
  lastOrder: PlacedShirtOrder | null;
  onResetOrder: () => void;
  storeHomePincode?: string;
}

export const OrderJourney: React.FC<OrderJourneyProps> = ({
  language,
  activeStep,
  onChangeStep,
  cart,
  catalog,
  totalItems,
  subtotal,
  defaultName = '',
  defaultPhone = '',
  defaultPincode = '',
  appliedCouponCode,
  onApplyCoupon,
  onRemoveCoupon,
  onUpdateEntryQty,
  onChangeEntrySize,
  onRemoveEntry,
  onBrowseShirts,
  onCompleteOrder,
  lastOrder,
  onResetOrder,
  storeHomePincode = DEFAULT_STORE_HOME_PINCODE,
}) => {
  const t = STORE_STRINGS[language];
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [pincode, setPincode] = useState(defaultPincode);
  const [address, setAddress] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOptionType>('standard');
  const [upiId, setUpiId] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const expressEval = checkExpressEligibility(pincode, storeHomePincode);

  useEffect(() => {
    setDeliveryOption(expressEval.isWithin3Km ? 'express_30' : 'standard');
  }, [expressEval.isWithin3Km]);

  const activeDeliveryOption: DeliveryOptionType = expressEval.isWithin3Km
    ? deliveryOption
    : 'standard';

  const STEPS: { id: JourneyStep; number: string; title: string; subtitle: string }[] = [
    { id: 1, number: '1', title: t.step1Title, subtitle: t.step1Sub },
    { id: 2, number: '2', title: t.step2Title, subtitle: t.step2Sub },
    { id: 3, number: '3', title: t.step3Title, subtitle: t.step3Sub },
  ];

  const appliedDef = appliedCouponCode ? findCouponDefinition(appliedCouponCode) : null;
  const evalCoupon = computeCouponDiscount(appliedDef, subtotal);
  const discountAmount = evalCoupon.valid ? evalCoupon.discount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shipping =
    totalItems === 0 || discountedSubtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const grandTotal = discountedSubtotal + shipping;
  const deliveryRange = getDeliveryEstimateRange(language, pincode);
  const addressComplete =
    name.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(phone.trim()) &&
    /^\d{6}$/.test(pincode.trim()) &&
    address.trim().length >= 8;

  const validateAddress = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = t.errName;
    if (!/^[6-9]\d{9}$/.test(phone.trim())) next.phone = t.errPhone;
    if (!/^\d{6}$/.test(pincode.trim())) next.pincode = t.errPincode;
    if (address.trim().length < 8) next.address = t.errAddress;
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleGoToPayment = () => {
    if (totalItems === 0) {
      onChangeStep(1);
      return;
    }
    if (validateAddress()) {
      onChangeStep(3);
    }
  };

  const handleConfirmOrder = () => {
    if (totalItems === 0) {
      onChangeStep(1);
      return;
    }
    if (!validateAddress()) {
      onChangeStep(2);
      return;
    }
    if (paymentMethod === 'upi' && upiId.trim() && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      setPaymentError(t.errUpi);
      return;
    }
    setPaymentError('');

    const orderItems = cart
      .map((entry) => {
        const shirt = catalog.find((s) => s.id === entry.shirtId);
        const swatch = shirt?.swatches.find((sw) => sw.id === entry.swatchId) ?? shirt?.swatches[0];
        if (!shirt || !swatch) return null;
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
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const now = new Date();
    const isoDate = now.toISOString().slice(0, 10);
    const order: PlacedShirtOrder = {
      orderId: generateOrderCode(),
      isoDate,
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
      name: name.trim(),
      phone: phone.trim(),
      pincode: pincode.trim(),
      address: address.trim(),
      paymentMethod,
      deliveryOption: activeDeliveryOption,
      distanceKm: expressEval.isWithin3Km ? (expressEval.distanceKm ?? undefined) : undefined,
      couponCode: appliedDef && evalCoupon.valid ? appliedDef.code : undefined,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      items: orderItems,
      subtotal,
      shipping,
      total: grandTotal,
    };

    onCompleteOrder(order);
    onRemoveCoupon();
  };

  const getStepFillPercent = (stepId: JourneyStep): number => {
    if (lastOrder) return 100;
    if (stepId < activeStep) return 100;
    if (stepId === activeStep) {
      if (stepId === 1) return totalItems > 0 ? 100 : 45;
      if (stepId === 2) return addressComplete ? 100 : 55;
      return 70;
    }
    return 0;
  };

  return (
    <section
      id="order-journey"
      aria-labelledby="order-journey-heading"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12"
    >
      <div className="mb-5 sm:mb-7">
        <p className="text-[12.5px] font-medium text-[#9E4B23] mb-1">{t.journeyKicker}</p>
        <h2
          id="order-journey-heading"
          className="text-[23px] sm:text-[28px] font-bold text-[#2C241E] leading-tight"
        >
          {t.journeyHeading}
        </h2>
      </div>

      {/* 3-Step Progress Bar */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-5 sm:mb-7">
        {STEPS.map((step) => {
          const isCompleted = lastOrder !== null || step.id < activeStep;
          const isActive = lastOrder === null && step.id === activeStep;
          const fillPct = getStepFillPercent(step.id);
          const canJump =
            lastOrder === null &&
            (step.id === 1 ||
              (step.id === 2 && totalItems > 0) ||
              (step.id === 3 && totalItems > 0 && addressComplete));

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => canJump && onChangeStep(step.id)}
              disabled={!canJump && !isActive && !isCompleted}
              aria-current={isActive ? 'step' : undefined}
              className={`text-left rounded-2xl border p-3 sm:p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23] ${
                isActive
                  ? 'bg-white border-[#9E4B23]'
                  : isCompleted
                  ? 'bg-[#F3EEE6] border-[#D8CBB8]'
                  : 'bg-[#F7F3EC] border-[#E5DDD0]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-2">
                <span
                  className={`w-7 h-7 rounded-full text-[13px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    isCompleted
                      ? 'bg-[#9E4B23] text-white'
                      : isActive
                      ? 'bg-[#2C241E] text-[#FAF7F2]'
                      : 'bg-[#E5DDD0] text-[#6A5B4E]'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 stroke-[2.5]" /> : step.number}
                </span>
                <span className="text-[11px] font-medium text-[#6A5B4E] tabular-nums hidden sm:inline">
                  {fillPct}%
                </span>
              </div>
              <p
                className={`text-[13px] sm:text-[15px] font-semibold leading-snug ${
                  isActive || isCompleted ? 'text-[#2C241E]' : 'text-[#6A5B4E]'
                }`}
              >
                {step.title}
              </p>
              <p className="text-[11.5px] text-[#6A5B4E] hidden sm:block mt-0.5">{step.subtitle}</p>
              <div
                className="mt-2.5 h-2 rounded-full bg-[#E5DDD0] overflow-hidden"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={fillPct}
                aria-label={step.title}
              >
                <div
                  className="h-full bg-[#9E4B23] origin-left transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${fillPct / 100})` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Step Body */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-7">
        {lastOrder ? (
          <div className="max-w-lg mx-auto text-center py-4 space-y-5">
            <div className="w-14 h-14 rounded-full bg-[#F3EEE6] border border-[#9E4B23]/30 text-[#9E4B23] flex items-center justify-center mx-auto">
              <Check className="w-7 h-7 stroke-[2.5]" />
            </div>
            <div className="space-y-1.5">
              <p className="text-[12.5px] font-medium text-[#9E4B23]">{t.orderConfirmedTag}</p>
              <h3 className="text-[22px] sm:text-[26px] font-bold text-[#2C241E]">
                {t.thankYouTitle(lastOrder.name)}
              </h3>
              <p className="text-[14px] text-[#6A5B4E] tabular-nums">
                {t.orderIdLabel}: {lastOrder.orderId} ·{' '}
                {language === 'hi' ? lastOrder.placedAt : lastOrder.placedAtEn || lastOrder.placedAt}
              </p>
            </div>

            <div className="text-left bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl p-4 space-y-2.5 text-[13.5px]">
              {lastOrder.items.map((item, idx) => (
                <div key={`${item.name}-${idx}`} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full border border-[#2C241E]/20 shrink-0"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span className="text-[#2C241E]">
                      {language === 'hi' ? item.name : item.nameEn || item.name} ({item.size}) ×{' '}
                      {item.quantity}
                    </span>
                  </div>
                  <span className="font-semibold text-[#2C241E] tabular-nums shrink-0">
                    {formatRupee(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              {lastOrder.discountAmount && lastOrder.couponCode && (
                <div className="flex items-center justify-between text-[#9E4B23] font-medium">
                  <span>{t.couponDiscountLine(lastOrder.couponCode)}</span>
                  <span className="tabular-nums">-{formatRupee(lastOrder.discountAmount)}</span>
                </div>
              )}
              <div className="pt-2.5 border-t border-[#E5DDD0] space-y-1 text-[#6A5B4E]">
                <p>
                  {t.deliverySpeedHeading}:{' '}
                  <span
                    className={`font-semibold ${
                      lastOrder.deliveryOption === 'express_30'
                        ? 'text-[#4E5A3C]'
                        : 'text-[#2C241E]'
                    }`}
                  >
                    {lastOrder.deliveryOption === 'express_30'
                      ? t.express30Short
                      : t.standardDeliveryShort}
                  </span>
                </p>
                <p>
                  {t.addressShort}:{' '}
                  <span className="text-[#2C241E]">
                    {lastOrder.address}, {lastOrder.pincode}
                  </span>
                </p>
                <p>
                  {t.paymentShort}:{' '}
                  <span className="text-[#2C241E]">
                    {lastOrder.paymentMethod === 'upi'
                      ? t.payUpi
                      : lastOrder.paymentMethod === 'card'
                      ? t.payCard
                      : t.payCod}
                  </span>
                </p>
              </div>
              <div className="pt-2 border-t border-[#E5DDD0] flex items-center justify-between text-[15px] font-bold text-[#2C241E]">
                <span>{t.payableLabel}</span>
                <span className="tabular-nums">{formatRupee(lastOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onResetOrder}
              className="min-h-[44px] px-7 py-2.5 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14px] font-semibold whitespace-nowrap transition-colors"
            >
              {t.newOrderBtn}
            </button>
          </div>
        ) : activeStep === 1 ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F0EAE0]">
              <div>
                <h3 className="text-[18px] font-bold text-[#2C241E]">{t.step1Full}</h3>
                <p className="text-[13px] text-[#6A5B4E]">{t.step1Desc}</p>
              </div>
              <span className="text-[13px] font-medium text-[#6A5B4E] tabular-nums">
                {t.totalShirtsLabel(totalItems, MAX_CART_QTY)}
              </span>
            </div>

            {cart.length === 0 ? (
              <div className="py-8 text-center space-y-4">
                <p className="text-[14.5px] text-[#6A5B4E]">{t.emptyCartMsg}</p>
                <button
                  type="button"
                  onClick={onBrowseShirts}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#2C241E] hover:bg-[#41362D] text-[#FAF7F2] text-[14px] font-semibold whitespace-nowrap transition-colors"
                >
                  {t.browseShirtsBtn}
                </button>
              </div>
            ) : (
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
                      className="flex flex-col sm:flex-row sm:items-center gap-3.5 pb-3.5 border-b border-[#F0EAE0] last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <img
                          src={swatch.image}
                          alt={localized.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-20 rounded-xl object-cover bg-[#F4F0EA] shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <p className="text-[14.5px] font-semibold text-[#2C241E] leading-snug">
                            {localized.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#6A5B4E]">
                            <span
                              className="w-3 h-3 rounded-full border border-[#2C241E]/20 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span>{getSwatchLabel(swatch, language)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#2C241E] tabular-nums">
                              {formatRupee(shirt.price)}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {shirt.sizes.map((sz) => {
                              const active = sz === entry.size;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() =>
                                    onChangeEntrySize(entry.shirtId, entry.swatchId, entry.size, sz)
                                  }
                                  className={`min-w-[34px] h-7 px-2 rounded-lg text-[11.5px] font-semibold transition-colors ${
                                    active
                                      ? 'bg-[#2C241E] text-[#FAF7F2]'
                                      : 'bg-[#F3EEE6] text-[#2C241E] hover:bg-[#E5DDD0]'
                                  }`}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="flex items-center gap-1 bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateEntryQty(entry.shirtId, entry.swatchId, entry.size, -1)
                            }
                            aria-label={t.decreaseAria}
                            className="w-9 h-9 rounded-lg hover:bg-[#E5DDD0]/60 flex items-center justify-center text-[#2C241E]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-[13.5px] font-semibold text-[#2C241E] tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={totalItems >= MAX_CART_QTY}
                            onClick={() =>
                              onUpdateEntryQty(entry.shirtId, entry.swatchId, entry.size, 1)
                            }
                            aria-label={t.increaseAria}
                            className="w-9 h-9 rounded-lg hover:bg-[#E5DDD0]/60 disabled:opacity-35 flex items-center justify-center text-[#2C241E]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-[14.5px] font-bold text-[#2C241E] tabular-nums min-w-[58px] text-right">
                          {formatRupee(shirt.price * entry.quantity)}
                        </span>

                        <button
                          type="button"
                          onClick={() => onRemoveEntry(entry.shirtId, entry.swatchId, entry.size)}
                          aria-label={t.removeAria}
                          className="w-9 h-9 rounded-lg hover:bg-[#F3EEE6] text-[#6A5B4E] hover:text-[#9E4B23] flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Step 1 Coupon Box + Separate Price Lines */}
                <CouponBox
                  language={language}
                  subtotal={subtotal}
                  appliedCode={appliedCouponCode}
                  onApplyCode={onApplyCoupon}
                  onRemoveCode={onRemoveCoupon}
                />

                <div className="bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl p-4 space-y-2 text-[13.5px]">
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
                  <div className="flex justify-between gap-2 text-[#6A5B4E]">
                    <span>
                      {t.deliveryChargeLabel}{' '}
                      <span className="text-[11.5px]">({t.deliveryFreeRule})</span>
                    </span>
                    <span className="tabular-nums text-[#2C241E] font-medium shrink-0">
                      {shipping === 0 ? t.freeLabel : formatRupee(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E5DDD0] text-[16px] font-bold text-[#2C241E]">
                    <span>{t.totalLabel}</span>
                    <span className="tabular-nums">{formatRupee(grandTotal)}</span>
                  </div>
                  <p className="pt-1 text-[12px] text-[#5A6546] flex items-center gap-1.5 font-medium">
                    <Truck className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {t.deliveryEstimateLine} ({deliveryRange})
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2.5 justify-end">
                  <button
                    type="button"
                    onClick={onBrowseShirts}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D8CBB8] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13.5px] font-semibold whitespace-nowrap transition-colors"
                  >
                    {t.addMoreBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeStep(2)}
                    className="flex-1 sm:flex-none min-h-[44px] px-6 py-2 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14px] font-semibold whitespace-nowrap transition-colors"
                  >
                    {t.enterAddressBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : activeStep === 2 ? (
          <div className="space-y-5">
            <div className="pb-3 border-b border-[#F0EAE0]">
              <h3 className="text-[18px] font-bold text-[#2C241E]">{t.step2Full}</h3>
              <p className="text-[13px] text-[#6A5B4E]">{t.step2Desc}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="order-name"
                  className="block text-[13px] font-medium text-[#2C241E] mb-1.5"
                >
                  {t.fullNameLabel}
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[14px] text-[#2C241E] placeholder:text-[#8C7C6E] focus:outline-none focus:border-[#9E4B23] focus:bg-white"
                />
                {formErrors.name && (
                  <p className="text-[12px] text-[#9E4B23] mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-[13px] font-medium text-[#2C241E] mb-1.5"
                >
                  {t.phoneLabel}
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  maxLength={10}
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="98XXXXXXXX"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[14px] text-[#2C241E] placeholder:text-[#8C7C6E] tabular-nums focus:outline-none focus:border-[#9E4B23] focus:bg-white"
                />
                {formErrors.phone && (
                  <p className="text-[12px] text-[#9E4B23] mt-1">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="order-pincode"
                  className="block text-[13px] font-medium text-[#2C241E] mb-1.5"
                >
                  {t.pincodeLabel}
                </label>
                <input
                  id="order-pincode"
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="110091"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[14px] text-[#2C241E] placeholder:text-[#8C7C6E] tabular-nums focus:outline-none focus:border-[#9E4B23] focus:bg-white"
                />
                {formErrors.pincode && (
                  <p className="text-[12px] text-[#9E4B23] mt-1">{formErrors.pincode}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="order-address"
                  className="block text-[13px] font-medium text-[#2C241E] mb-1.5"
                >
                  {t.addressLabel}
                </label>
                <textarea
                  id="order-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.addressPlaceholder}
                  className="w-full p-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[14px] text-[#2C241E] placeholder:text-[#8C7C6E] focus:outline-none focus:border-[#9E4B23] focus:bg-white"
                />
                {formErrors.address && (
                  <p className="text-[12px] text-[#9E4B23] mt-1">{formErrors.address}</p>
                )}
              </div>
            </div>

            {/* Delivery Speed Check (strictly triggered when PIN is within 3 km) */}
            <div className="rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-[13.5px] font-bold text-[#2C241E]">
                  {t.deliverySpeedHeading}
                </p>
                {expressEval.isWithin3Km && expressEval.distanceKm !== null && (
                  <span className="text-[11.5px] font-semibold text-[#4E5A3C] tabular-nums">
                    {t.distanceWithinKm(expressEval.distanceKm.toFixed(1))}
                  </span>
                )}
              </div>

              {expressEval.isWithin3Km ? (
                <div className="space-y-2">
                  <div className="rounded-lg bg-[#EEF1E7] border border-[#CDD4BA] px-3 py-2 flex items-center gap-2 text-[12.5px] font-bold text-[#4E5A3C]">
                    <Zap className="w-4 h-4 text-[#9E4B23] shrink-0" />
                    <span>{t.express30Badge}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryOption('express_30')}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                        activeDeliveryOption === 'express_30'
                          ? 'border-[#9E4B23] bg-white'
                          : 'border-[#E5DDD0] bg-white/60'
                      }`}
                    >
                      <div>
                        <p className="text-[13px] font-bold text-[#2C241E]">{t.express30Title}</p>
                        <p className="text-[11.5px] text-[#6A5B4E]">{t.express30Sub}</p>
                      </div>
                      <span
                        className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                          activeDeliveryOption === 'express_30'
                            ? 'border-[#9E4B23] bg-[#9E4B23]'
                            : 'border-[#CFC5B8]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryOption('standard')}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                        activeDeliveryOption === 'standard'
                          ? 'border-[#9E4B23] bg-white'
                          : 'border-[#E5DDD0] bg-white/60'
                      }`}
                    >
                      <div>
                        <p className="text-[13px] font-bold text-[#2C241E]">
                          {t.standardDeliveryTitle}
                        </p>
                        <p className="text-[11.5px] text-[#6A5B4E]">{deliveryRange}</p>
                      </div>
                      <span
                        className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                          activeDeliveryOption === 'standard'
                            ? 'border-[#9E4B23] bg-[#9E4B23]'
                            : 'border-[#CFC5B8]'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 text-[13px] text-[#2C241E]">
                  <Truck className="w-4 h-4 text-[#5A6546] shrink-0" />
                  <div>
                    <p className="font-semibold">{t.standardDeliveryTitle}</p>
                    <p className="text-[11.5px] text-[#6A5B4E]">{t.standardDeliverySub}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onChangeStep(1)}
                className="min-h-[44px] px-5 py-2 rounded-xl border border-[#D8CBB8] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13.5px] font-semibold whitespace-nowrap transition-colors"
              >
                {t.goBackBtn}
              </button>
              <button
                type="button"
                onClick={handleGoToPayment}
                className="min-h-[44px] px-6 py-2 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14px] font-semibold whitespace-nowrap transition-colors"
              >
                {t.proceedPaymentBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="pb-3 border-b border-[#F0EAE0]">
              <h3 className="text-[18px] font-bold text-[#2C241E]">{t.step3Full}</h3>
              <p className="text-[13px] text-[#6A5B4E]">{t.step3Desc}</p>
            </div>

            {/* Shared Coupon Box with Green Savings Banner & Terms */}
            <CouponBox
              language={language}
              subtotal={subtotal}
              appliedCode={appliedCouponCode}
              onApplyCode={onApplyCoupon}
              onRemoveCode={onRemoveCoupon}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'upi', label: t.payUpi, desc: t.payUpiDesc, icon: Smartphone },
                  { id: 'card', label: t.payCard, desc: t.payCardDesc, icon: CreditCard },
                  { id: 'cod', label: t.payCod, desc: t.payCodDesc, icon: Banknote },
                ] as const
              ).map((method) => {
                const Icon = method.icon;
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method.id);
                      setPaymentError('');
                    }}
                    className={`min-h-[72px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23] ${
                      active
                        ? 'bg-[#F3EEE6] border-[#9E4B23]'
                        : 'bg-white border-[#E5DDD0] hover:border-[#CBB89D]'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mt-0.5 shrink-0 ${
                        active ? 'text-[#9E4B23]' : 'text-[#6A5B4E]'
                      }`}
                    />
                    <div>
                      <p className="text-[14px] font-semibold text-[#2C241E]">{method.label}</p>
                      <p className="text-[12px] text-[#6A5B4E]">{method.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'upi' && (
              <div>
                <label
                  htmlFor="upi-input"
                  className="block text-[13px] font-medium text-[#2C241E] mb-1.5"
                >
                  {t.upiOptionalLabel}
                </label>
                <input
                  id="upi-input"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="naam@okicici"
                  className="w-full max-w-sm min-h-[44px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[14px] text-[#2C241E] focus:outline-none focus:border-[#9E4B23] focus:bg-white"
                />
                {paymentError && <p className="text-[12px] text-[#9E4B23] mt-1">{paymentError}</p>}
              </div>
            )}

            <div className="bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl p-4 space-y-2 text-[13.5px]">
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
              <div className="flex justify-between gap-2 text-[#6A5B4E]">
                <span>{t.deliverySpeedHeading}</span>
                <span
                  className={`font-semibold shrink-0 ${
                    activeDeliveryOption === 'express_30' ? 'text-[#4E5A3C]' : 'text-[#2C241E]'
                  }`}
                >
                  {activeDeliveryOption === 'express_30'
                    ? t.express30Short
                    : t.standardDeliveryShort}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-[#6A5B4E]">
                <span>
                  {t.deliveryChargeLabel}{' '}
                  <span className="text-[11.5px]">({t.deliveryFreeRule})</span>
                </span>
                <span className="tabular-nums text-[#2C241E] font-medium shrink-0">
                  {shipping === 0 ? t.freeLabel : formatRupee(shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5DDD0] text-[16px] font-bold text-[#2C241E]">
                <span>{t.payableLabel}</span>
                <span className="tabular-nums">{formatRupee(grandTotal)}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onChangeStep(2)}
                className="min-h-[44px] px-5 py-2 rounded-xl border border-[#D8CBB8] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13.5px] font-semibold whitespace-nowrap transition-colors"
              >
                {t.goBackBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirmOrder}
                className="min-h-[44px] px-7 py-2 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14px] font-semibold whitespace-nowrap transition-colors"
              >
                {t.confirmOrderBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
