import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  ArrowLeft,
  Smartphone,
  CreditCard,
  Landmark,
  Banknote,
  Tag,
  CheckCircle2,
  XCircle,
  Loader2,
  Lock,
  Bike,
  Calendar,
  Clock,
  Zap,
  Truck,
  MapPin,
} from 'lucide-react';
import {
  EXPRESS_DELIVERY_FEE,
  DeliveryOptionId,
  PincodeDistanceResult,
  getLocalPincodeDistance,
  isOrderExpressEligible,
  resolvePincodeDistance,
} from '../config/deliveryConfig';
import { PAYMENT_GATEWAY_CONFIG } from '../config/paymentConfig';
import {
  RIDERS,
  formatINR,
  formatOrderTimestamp,
  generateNumericOrderId,
} from '../data/catalog';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import {
  getAddressText,
  getBankLabel,
  getOrderItemName,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getProductText,
  getRiderName,
  getSizeLabel,
} from '../i18n/catalogTranslations';
import {
  CartItem,
  CustomerLanguage,
  CustomerUser,
  DeliveryAddress,
  OrderRecord,
  PaymentMethodId,
  PaymentSettings,
  StoreSettings,
} from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  customer: CustomerUser | null;
  language: CustomerLanguage;
  activeAddress: DeliveryAddress;
  checkedPincode: string;
  servicePincodes: string[];
  storeSettings: StoreSettings;
  paymentSettings: PaymentSettings;
  onClose: () => void;
  onRequestLogin: () => void;
  onOrderSuccess: (order: OrderRecord) => void;
  onPincodeChange?: (pincode: string) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const NETBANKING_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  customer,
  language,
  activeAddress,
  checkedPincode,
  storeSettings,
  paymentSettings,
  onClose,
  onRequestLogin,
  onOrderSuccess,
  onPincodeChange,
  onNotify,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const availableMethods = useMemo(
    () =>
      (['upi', 'card', 'netbanking', 'cod'] as PaymentMethodId[]).filter(
        (m) => paymentSettings.enabledMethods[m]
      ),
    [paymentSettings.enabledMethods]
  );

  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [pincode, setPincode] = useState(checkedPincode || activeAddress.pincode || '');
  const [fullAddress, setFullAddress] = useState(activeAddress.fullAddress);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number } | null>(
    null
  );
  const [couponError, setCouponError] = useState('');

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>(
    availableMethods[0] ?? 'upi'
  );
  const [upiId, setUpiId] = useState('aarav@okicici');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState(NETBANKING_BANKS[0]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'form' | 'processing' | 'success' | 'failure'>('form');
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [failureReason, setFailureReason] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOptionId>('normal');
  const [distanceInfo, setDistanceInfo] = useState<PincodeDistanceResult>(() =>
    getLocalPincodeDistance(checkedPincode || activeAddress.pincode || '')
  );
  const [checkingDistance, setCheckingDistance] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStatus('form');
      setErrors({});
      setCompletedOrder(null);
      setFailureReason('');
      setAppliedCoupon(null);
      setCouponInput('');
      setCouponError('');
      if (customer) {
        setName(customer.name);
        setPhone(customer.phone);
      }
      setDeliveryOption('normal');
      setPincode(checkedPincode || activeAddress.pincode || '');
      setFullAddress(activeAddress.fullAddress);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const cleanPin = pincode.trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setDistanceInfo({
        pincode: cleanPin,
        distanceKm: null,
        isWithinExpressRadius: false,
        source: 'unknown',
      });
      setDeliveryOption('normal');
      setCheckingDistance(false);
      return;
    }

    if (cleanPin !== checkedPincode) {
      onPincodeChange?.(cleanPin);
    }
    const local = getLocalPincodeDistance(cleanPin);
    setDistanceInfo(local);
    if (!local.isWithinExpressRadius && local.source !== 'unknown') {
      setDeliveryOption('normal');
    }

    if (local.source !== 'unknown') {
      setCheckingDistance(false);
      return;
    }

    const controller = new AbortController();
    setCheckingDistance(true);
    setDeliveryOption('normal');
    resolvePincodeDistance(cleanPin, controller.signal).then((resolved) => {
      if (controller.signal.aborted) return;
      setDistanceInfo(resolved);
      if (!resolved.isWithinExpressRadius) {
        setDeliveryOption('normal');
      }
      setCheckingDistance(false);
    });

    return () => {
      controller.abort();
    };
  }, [isOpen, pincode, onPincodeChange]);

  if (!isOpen) return null;

  const activeMethod: PaymentMethodId = paymentSettings.enabledMethods[selectedMethod]
    ? selectedMethod
    : availableMethods[0] ?? 'upi';

  const activeDeliveryOption: DeliveryOptionId =
    deliveryOption === 'express_30' && distanceInfo.isWithinExpressRadius
      ? 'express_30'
      : 'normal';

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = appliedCoupon
    ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const normalShipping =
    subtotal >= storeSettings.freeShippingThreshold ? 0 : storeSettings.shippingCharge;
  const shipping =
    activeDeliveryOption === 'express_30' ? EXPRESS_DELIVERY_FEE : normalShipping;
  const gst = Math.round((discountedSubtotal * storeSettings.gstPercent) / 100);
  const effectiveCodFee = activeMethod === 'cod' ? paymentSettings.codCharge : 0;
  const finalTotal = discountedSubtotal + shipping + gst + effectiveCodFee;

  const handleApplyCoupon = () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setCouponError(t.couponEmptyError);
      return;
    }
    const found = storeSettings.coupons.find((c) => c.code.toUpperCase() === clean);
    if (!found) {
      setCouponError(t.couponInvalidError);
      onNotify('error', t.couponInvalidError);
      return;
    }
    setAppliedCoupon(found);
    setCouponError('');
    onNotify('success', t.couponAppliedToast(found.code, found.discountPercent));
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const cleanPin = pincode.trim();
    if (name.trim().length < 2) nextErrors.name = t.valNameError;
    if (!/^[6-9]\d{9}$/.test(phone.trim()))
      nextErrors.phone = t.valPhoneError;
    if (!/^\d{6}$/.test(cleanPin)) {
      nextErrors.pincode = t.pincodeInvalidError;
    }
    if (fullAddress.trim().length < 8)
      nextErrors.fullAddress = t.valAddressError;

    if (availableMethods.length === 0) {
      nextErrors.payment = t.valNoPaymentError;
    } else if (activeMethod === 'upi') {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        nextErrors.upiId = t.valUpiError;
      }
    } else if (activeMethod === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(digits)) nextErrors.cardNumber = t.valCardNumberError;
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim()))
        nextErrors.cardExpiry = t.valCardExpiryError;
      if (!/^\d{3,4}$/.test(cardCvv.trim())) nextErrors.cardCvv = t.valCardCvvError;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      onNotify('error', t.valFormErrorToast);
      return false;
    }
    return true;
  };

  const handlePlacePayment = (simulateFailure = false) => {
    if (!validateForm()) return;

    setStatus('processing');
    window.setTimeout(() => {
      const orderId = generateNumericOrderId();

      if (simulateFailure) {
        setFailureReason(
          `${PAYMENT_GATEWAY_CONFIG.providers[paymentSettings.gatewayProvider].label} (${orderId})`
        );
        setStatus('failure');
        onNotify('error', t.paymentFailedToast);
        return;
      }

      const ts = formatOrderTimestamp();
      const assignedRider = RIDERS[Math.floor(Math.random() * RIDERS.length)] ?? RIDERS[0];

      const newOrder: OrderRecord = {
        id: orderId,
        dateLabel: ts.dateLabel,
        orderDate: ts.orderDate,
        orderTime: ts.orderTime,
        orderTimestamp: ts.orderTimestamp,
        riderName: assignedRider,
        customerName: name.trim(),
        phone: phone.trim(),
        pincode: pincode.trim(),
        addressLabel: `${activeAddress.label} · ${pincode.trim()}`,
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          size: i.size,
          quantity: i.quantity,
          price: i.product.price,
        })),
        itemsCount: items.reduce((s, i) => s + i.quantity, 0),
        subtotal,
        discount,
        shipping,
        gst,
        codFee: effectiveCodFee,
        total: finalTotal,
        paymentMethod: activeMethod,
        paymentStatus: activeMethod === 'cod' ? 'COD Pending' : 'Paid',
        status: activeMethod === 'cod' ? 'Pending' : 'Confirmed',
        deliveryOption: activeDeliveryOption,
        isExpressEligible: distanceInfo.isWithinExpressRadius,
        order_placed_at: new Date(ts.orderTimestamp).toISOString(),
        etaMins:
          distanceInfo.isWithinExpressRadius && activeDeliveryOption === 'express_30' ? 30 : 1440,
      };

      setCompletedOrder(newOrder);
      onOrderSuccess(newOrder);
      setStatus('success');
      onNotify('success', t.orderConfirmedToast(orderId));
    }, 900);
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex justify-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Checkout"
        className="w-full max-w-[430px] h-full bg-[#F8FAFC] flex flex-col overflow-hidden"
      >
        {/* Top Bar */}
        <div className="bg-white border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to cart"
            className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <h2 className="text-[15px] font-bold text-[#0F172A]">{t.checkoutTitle}</h2>
            <p className="text-[11px] text-[#64748B] flex items-center justify-center gap-1">
              <Lock className="w-3 h-3 text-[#1D4ED8]" />
              <span>
                {PAYMENT_GATEWAY_CONFIG.mode === 'demo' ? t.gatewayDemoLabel : t.gatewaySecureLabel}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {status === 'processing' && (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl py-16 px-6 text-center space-y-3">
              <Loader2 className="w-9 h-9 text-[#1D4ED8] animate-spin mx-auto" />
              <p className="text-[15px] font-bold text-[#0F172A]">{t.processingPayment}</p>
            </div>
          )}

          {status === 'success' && completedOrder && (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <p className="text-[12px] font-semibold text-[#1D4ED8] uppercase tracking-wider">
                  {t.paymentStatusPrefix}: {getPaymentStatusLabel(completedOrder.paymentStatus, language)}
                </p>
                <h3 className="text-[20px] font-bold text-[#0F172A] mt-1">
                  {t.orderConfirmedTitle(completedOrder.id)}
                </h3>
                <p className="text-[13px] text-[#64748B] mt-1">
                  {isOrderExpressEligible(completedOrder)
                    ? t.orderEta30Msg
                    : t.normalDeliveryConfirmedSub(completedOrder.customerName)}
                </p>
                {isOrderExpressEligible(completedOrder) && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DBEAFE] text-[#1E3A8A] text-[12px] font-bold">
                    <Zap className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                    <span>{t.orderEta30Msg}</span>
                  </div>
                )}
              </div>
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3.5 text-left text-[12.5px] space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[#64748B] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>{t.dateTimeLabel}</span>
                  </span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">
                    {completedOrder.orderDate} · {completedOrder.orderTime}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#64748B] flex items-center gap-1.5">
                    <Bike className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>{t.deliveryRiderLabel}</span>
                  </span>
                  <span className="font-semibold text-[#0F172A]">
                    {getRiderName(completedOrder.riderName, language)}
                  </span>
                </div>
                <div className="border-t border-[#BFDBFE] pt-2 space-y-1">
                  <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                    {t.itemsLabel} ({completedOrder.itemsCount})
                  </p>
                  {completedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${item.size}-${idx}`}
                      className="flex justify-between text-[12px] text-[#0F172A]"
                    >
                      <span className="truncate pr-2">
                        {getOrderItemName(item, language)} ({getSizeLabel(item.size, language)}) × {item.quantity}
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#BFDBFE] pt-2 flex justify-between">
                  <span className="text-[#64748B]">{t.selectedDeliveryLabel}</span>
                  <span className="font-semibold text-[#0F172A]">
                    {isOrderExpressEligible(completedOrder) &&
                    completedOrder.deliveryOption === 'express_30'
                      ? t.fastDeliveryTitle
                      : t.normalDeliveryTitle}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">{t.paymentModeLabel}</span>
                  <span className="font-semibold text-[#0F172A]">
                    {getPaymentMethodLabel(completedOrder.paymentMethod, language)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">{t.totalPaidLabel}</span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {formatINR(completedOrder.total)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-full bg-[#0F172A] text-white text-[13.5px] font-semibold"
              >
                {t.backToStore}
              </button>
            </div>
          )}

          {status === 'failure' && (
            <div className="bg-white border border-[#FECACA] rounded-2xl p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mx-auto">
                <XCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-[19px] font-bold text-[#0F172A]">{t.paymentFailedTitle}</h3>
                <p className="text-[13px] text-[#64748B] mt-1">{failureReason}</p>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatus('form')}
                  className="flex-1 h-11 rounded-full bg-[#1D4ED8] text-white text-[13px] font-semibold"
                >
                  {t.tryAgainBtn}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-11 rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] text-[13px] font-semibold"
                >
                  {t.cancelBtn}
                </button>
              </div>
            </div>
          )}

          {status === 'form' && (
            <>
              {/* 1. Delivery Address Form */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-bold text-[#0F172A]">{t.deliverySection}</h3>
                  {!customer ? (
                    <button
                      type="button"
                      onClick={onRequestLogin}
                      className="text-[11.5px] font-semibold text-[#1D4ED8] hover:underline"
                    >
                      {t.loginWithPhoneShort}
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#1D4ED8] tabular-nums">
                      {t.verifiedPrefix} +91 {customer.phone}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11.5px] font-semibold text-[#64748B] mb-1">
                      {t.fullName}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                    />
                    {errors.name && (
                      <p className="text-[11px] text-[#DC2626] mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11.5px] font-semibold text-[#64748B] mb-1">
                        {t.phoneNumber}
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="98XXXXXXXX"
                        className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] text-[13px] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                      />
                      {errors.phone && (
                        <p className="text-[11px] text-[#DC2626] mt-1">{errors.phone}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold text-[#64748B] mb-1">
                        {t.pincode}
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                        placeholder="110091"
                        className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] text-[13px] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                      />
                      {errors.pincode && (
                        <p className="text-[11px] text-[#DC2626] mt-1">{errors.pincode}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11.5px] font-semibold text-[#64748B] mb-1">
                      {t.completeAddress}
                    </label>
                    <textarea
                      rows={2}
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder={t.completeAddressPlaceholder}
                      className="w-full p-2.5 rounded-xl border border-[#E2E8F0] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                    />
                    {errors.fullAddress && (
                      <p className="text-[11px] text-[#DC2626] mt-1">{errors.fullAddress}</p>
                    )}
                  </div>
                </div>
              </section>

              {/* 2. Delivery Option (only shown at checkout; 30-min option only within 3 km) */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-[14px] font-bold text-[#0F172A]">
                    {t.deliveryOptionSection}
                  </h3>
                  {checkingDistance ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B]">
                      <Loader2 className="w-3 h-3 animate-spin text-[#1D4ED8]" />
                      <span>{t.deliveryCheckingDist}</span>
                    </span>
                  ) : distanceInfo.distanceKm !== null ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F172A] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-full tabular-nums">
                      <MapPin className="w-3 h-3 text-[#1D4ED8]" />
                      <span>{t.deliveryDistanceFromStore(distanceInfo.distanceKm)}</span>
                    </span>
                  ) : null}
                </div>

                {!/^\d{6}$/.test(pincode.trim()) ? (
                  <p className="text-[12px] text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2.5">
                    {t.enterPincodeForDeliveryOpt}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {distanceInfo.isWithinExpressRadius && (
                      <button
                        type="button"
                        onClick={() => setDeliveryOption('express_30')}
                        className={`w-full rounded-2xl border p-3 flex items-center justify-between gap-2 text-left transition-colors ${
                          activeDeliveryOption === 'express_30'
                            ? 'border-[#1D4ED8] bg-[#EFF6FF]/75'
                            : 'border-[#E2E8F0] bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-full bg-[#0F172A] text-[#93C5FD] flex items-center justify-center shrink-0">
                            <Zap className="w-4 h-4 fill-[#93C5FD]" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-[#0F172A] truncate">
                              {t.fastDeliveryTitle}
                            </p>
                            <p className="text-[11px] text-[#64748B]">{t.fastDeliverySub}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[12.5px] font-bold text-[#1D4ED8] tabular-nums">
                            +{formatINR(EXPRESS_DELIVERY_FEE)}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              activeDeliveryOption === 'express_30'
                                ? 'border-[#1D4ED8]'
                                : 'border-[#CBD5E1]'
                            }`}
                          >
                            {activeDeliveryOption === 'express_30' && (
                              <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                            )}
                          </span>
                        </div>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeliveryOption('normal')}
                      className={`w-full rounded-2xl border p-3 flex items-center justify-between gap-2 text-left transition-colors ${
                        activeDeliveryOption === 'normal'
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/75'
                          : 'border-[#E2E8F0] bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-[#F1F5F9] text-[#0F172A] flex items-center justify-center shrink-0">
                          <Truck className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#0F172A] truncate">
                            {t.normalDeliveryTitle}
                          </p>
                          <p className="text-[11px] text-[#64748B]">{t.normalDeliverySub}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[12.5px] font-bold text-[#0F172A] tabular-nums">
                          {normalShipping === 0 ? t.free : formatINR(normalShipping)}
                        </span>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            activeDeliveryOption === 'normal'
                              ? 'border-[#1D4ED8]'
                              : 'border-[#CBD5E1]'
                          }`}
                        >
                          {activeDeliveryOption === 'normal' && (
                            <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                          )}
                        </span>
                      </div>
                    </button>

                    {!checkingDistance && !distanceInfo.isWithinExpressRadius && (
                      <p className="text-[11px] text-[#64748B] flex items-center gap-1.5 pt-0.5">
                        <Clock className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                        <span>{t.onlyNormalOutside3km}</span>
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Coupon Code */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>{t.applyCoupon}</span>
                  </h3>
                  <span className="text-[11px] text-[#64748B]">{t.tryCouponLabel}</span>
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2">
                    <span className="text-[12.5px] font-semibold text-[#0F172A]">
                      {appliedCoupon.code} ({appliedCoupon.discountPercent}% off)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput('');
                      }}
                      className="text-[12px] font-semibold text-[#1D4ED8]"
                    >
                      {t.removeBtn}
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder={t.couponPlaceholder}
                      className="flex-1 h-10 px-3 rounded-xl border border-[#E2E8F0] text-[13px] text-[#0F172A] uppercase focus:outline-none focus:border-[#1D4ED8]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="h-10 px-4 rounded-xl bg-[#0F172A] text-white text-[12.5px] font-semibold shrink-0"
                    >
                      {t.applyBtn}
                    </button>
                  </div>
                )}
                {couponError && <p className="text-[11px] text-[#DC2626]">{couponError}</p>}
              </section>

              {/* 3. Payment Methods */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
                <h3 className="text-[14px] font-bold text-[#0F172A]">{t.paymentMethodSection}</h3>
                {errors.payment && <p className="text-[11.5px] text-[#DC2626]">{errors.payment}</p>}

                <div className="space-y-2.5">
                  {/* UPI */}
                  {paymentSettings.enabledMethods.upi && (
                    <div
                      className={`rounded-2xl border p-3 transition-colors ${
                        activeMethod === 'upi'
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                          : 'border-[#E2E8F0] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedMethod('upi')}
                        className="w-full flex items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <Smartphone className="w-4 h-4 text-[#1D4ED8]" />
                          <div>
                            <p className="text-[13px] font-bold text-[#0F172A]">{t.upiMethodTitle}</p>
                            <p className="text-[11px] text-[#64748B]">{t.upiMethodSub}</p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            activeMethod === 'upi' ? 'border-[#1D4ED8]' : 'border-[#CBD5E1]'
                          }`}
                        >
                          {activeMethod === 'upi' && (
                            <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                          )}
                        </span>
                      </button>

                      {activeMethod === 'upi' && (
                        <div className="mt-3 pt-3 border-t border-[#BFDBFE] space-y-3">
                          <div className="flex items-center gap-3 bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                            <svg
                              viewBox="0 0 64 64"
                              className="w-16 h-16 shrink-0 rounded-lg border border-[#E2E8F0] p-1 bg-white"
                              aria-label="UPI QR"
                            >
                              <rect x="4" y="4" width="18" height="18" fill="none" stroke="#0F172A" strokeWidth="3" />
                              <rect x="9" y="9" width="8" height="8" fill="#0F172A" />
                              <rect x="42" y="4" width="18" height="18" fill="none" stroke="#0F172A" strokeWidth="3" />
                              <rect x="47" y="9" width="8" height="8" fill="#0F172A" />
                              <rect x="4" y="42" width="18" height="18" fill="none" stroke="#0F172A" strokeWidth="3" />
                              <rect x="9" y="47" width="8" height="8" fill="#0F172A" />
                              <rect x="28" y="8" width="6" height="6" fill="#0F172A" />
                              <rect x="28" y="20" width="8" height="8" fill="#1D4ED8" />
                              <rect x="28" y="34" width="6" height="6" fill="#0F172A" />
                              <rect x="42" y="28" width="14" height="6" fill="#0F172A" />
                              <rect x="34" y="42" width="8" height="14" fill="#0F172A" />
                              <rect x="48" y="44" width="10" height="10" fill="#1D4ED8" />
                            </svg>
                            <div className="text-[11.5px] space-y-0.5">
                              <p className="font-bold text-[#0F172A]">{t.upiScanTitle}</p>
                              <p className="text-[#64748B]">{t.upiIdLabel}: {PAYMENT_GATEWAY_CONFIG.upiVpa}</p>
                              <p className="text-[#1D4ED8] font-semibold tabular-nums">
                                {t.upiAmountLabel}: {formatINR(finalTotal)}
                              </p>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                              {t.upiInputLabel}
                            </label>
                            <input
                              type="text"
                              value={upiId}
                              onChange={(e) => setUpiId(e.target.value)}
                              placeholder="yourname@okicici"
                              className="w-full h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                            />
                            {errors.upiId && (
                              <p className="text-[11px] text-[#DC2626] mt-1">{errors.upiId}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Credit / Debit Card */}
                  {paymentSettings.enabledMethods.card && (
                    <div
                      className={`rounded-2xl border p-3 transition-colors ${
                        activeMethod === 'card'
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                          : 'border-[#E2E8F0] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedMethod('card')}
                        className="w-full flex items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <CreditCard className="w-4 h-4 text-[#1D4ED8]" />
                          <div>
                            <p className="text-[13px] font-bold text-[#0F172A]">{t.cardMethodTitle}</p>
                            <p className="text-[11px] text-[#64748B]">{t.cardMethodSub}</p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            activeMethod === 'card' ? 'border-[#1D4ED8]' : 'border-[#CBD5E1]'
                          }`}
                        >
                          {activeMethod === 'card' && (
                            <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                          )}
                        </span>
                      </button>

                      {activeMethod === 'card' && (
                        <div className="mt-3 pt-3 border-t border-[#BFDBFE] space-y-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                              {t.cardNumberLabel}
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                              placeholder="4532 •••• •••• 1234"
                              className="w-full h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                            />
                            {errors.cardNumber && (
                              <p className="text-[11px] text-[#DC2626] mt-1">{errors.cardNumber}</p>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                {t.cardExpiryLabel}
                              </label>
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={5}
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                                placeholder="08/28"
                                className="w-full h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                              />
                              {errors.cardExpiry && (
                                <p className="text-[11px] text-[#DC2626] mt-1">
                                  {errors.cardExpiry}
                                </p>
                              )}
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                {t.cardCvvLabel}
                              </label>
                              <input
                                type="password"
                                inputMode="numeric"
                                maxLength={4}
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                                placeholder="123"
                                className="w-full h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                              />
                              {errors.cardCvv && (
                                <p className="text-[11px] text-[#DC2626] mt-1">{errors.cardCvv}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Net Banking */}
                  {paymentSettings.enabledMethods.netbanking && (
                    <div
                      className={`rounded-2xl border p-3 transition-colors ${
                        activeMethod === 'netbanking'
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                          : 'border-[#E2E8F0] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedMethod('netbanking')}
                        className="w-full flex items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <Landmark className="w-4 h-4 text-[#1D4ED8]" />
                          <div>
                            <p className="text-[13px] font-bold text-[#0F172A]">{t.netbankingMethodTitle}</p>
                            <p className="text-[11px] text-[#64748B]">{t.netbankingMethodSub}</p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            activeMethod === 'netbanking' ? 'border-[#1D4ED8]' : 'border-[#CBD5E1]'
                          }`}
                        >
                          {activeMethod === 'netbanking' && (
                            <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                          )}
                        </span>
                      </button>

                      {activeMethod === 'netbanking' && (
                        <div className="mt-3 pt-3 border-t border-[#BFDBFE]">
                          <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                            {t.selectBankLabel}
                          </label>
                          <select
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                            className="w-full h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                          >
                            {NETBANKING_BANKS.map((bank) => (
                              <option key={bank} value={bank}>
                                {getBankLabel(bank, language)}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Cash on Delivery */}
                  {paymentSettings.enabledMethods.cod && (
                    <div
                      className={`rounded-2xl border p-3 transition-colors ${
                        activeMethod === 'cod'
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
                          : 'border-[#E2E8F0] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedMethod('cod')}
                        className="w-full flex items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <Banknote className="w-4 h-4 text-[#1D4ED8]" />
                          <div>
                            <p className="text-[13px] font-bold text-[#0F172A]">
                              {t.codMethodTitle}
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              {t.codMethodSub(formatINR(paymentSettings.codCharge))}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            activeMethod === 'cod' ? 'border-[#1D4ED8]' : 'border-[#CBD5E1]'
                          }`}
                        >
                          {activeMethod === 'cod' && (
                            <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                          )}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* 4. Order Summary */}
              <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-bold text-[#0F172A]">{t.orderSummarySection}</h3>
                  <span className="text-[11px] font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-full tabular-nums">
                    {t.deliveryPincodeLabel}: {pincode || checkedPincode || activeAddress.pincode}
                    {distanceInfo.areaName
                      ? ` · ${distanceInfo.areaName}`
                      : ` · ${getAddressText(activeAddress, language).area}`}
                  </span>
                </div>
                <div className="space-y-1.5 pb-2.5 border-b border-[#E2E8F0]">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex justify-between text-[12.5px]"
                    >
                      <span className="text-[#0F172A] truncate pr-2">
                        {getProductText(item.product, language).name} ({getSizeLabel(item.size, language)}) × {item.quantity}
                      </span>
                      <span className="font-semibold text-[#0F172A] tabular-nums shrink-0">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 text-[12.5px]">
                  <div className="flex justify-between text-[#64748B]">
                    <span>{t.subtotalLabel}</span>
                    <span className="tabular-nums text-[#0F172A]">{formatINR(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#1D4ED8] font-medium">
                      <span>{t.couponDiscountLabel(appliedCoupon?.code ?? '')}</span>
                      <span className="tabular-nums">-{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#64748B]">
                    <span>
                      {activeDeliveryOption === 'express_30'
                        ? t.fastDeliveryChargeLabel
                        : t.shipping}
                    </span>
                    <span className="tabular-nums text-[#0F172A]">
                      {shipping === 0 ? t.free : formatINR(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>{t.gst(storeSettings.gstPercent)}</span>
                    <span className="tabular-nums text-[#0F172A]">{formatINR(gst)}</span>
                  </div>
                  {effectiveCodFee > 0 && (
                    <div className="flex justify-between text-[#64748B]">
                      <span>{t.codHandlingLabel}</span>
                      <span className="tabular-nums text-[#0F172A]">{formatINR(effectiveCodFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-[#E2E8F0] text-[15px] font-bold text-[#0F172A]">
                    <span>{t.totalPayable}</span>
                    <span className="tabular-nums">{formatINR(finalTotal)}</span>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {status === 'form' && (
          <div className="bg-white border-t border-[#E2E8F0] p-4 space-y-2 shrink-0">
            <button
              type="button"
              onClick={() => handlePlacePayment(false)}
              className="w-full h-12 rounded-full text-white font-semibold text-[14px] transition-colors active:scale-[0.99] bg-[#1D4ED8] hover:bg-[#1E40AF]"
            >
              {activeMethod === 'cod'
                ? t.confirmCod(formatINR(finalTotal))
                : t.payNow(formatINR(finalTotal))}
            </button>
            {PAYMENT_GATEWAY_CONFIG.mode === 'demo' && activeMethod !== 'cod' && (
              <button
                type="button"
                onClick={() => handlePlacePayment(true)}
                className="w-full text-center text-[11.5px] font-medium text-[#64748B] hover:text-[#DC2626]"
              >
                {t.demoFailTestBtn}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
