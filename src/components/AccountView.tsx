import React from 'react';
import {
  MapPin,
  Package,
  Check,
  Clock,
  Phone,
  LogOut,
  ShieldCheck,
  Bike,
  Calendar,
  Languages,
} from 'lucide-react';
import {
  getOrderDeliveredMinutes,
  isOrderExpressEligible,
} from '../config/deliveryConfig';
import { formatINR } from '../data/catalog';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import {
  getAddressText,
  getOrderItemName,
  getOrderStatusLabel,
  getPaymentMethodLabel,
  getRiderName,
  getSizeLabel,
} from '../i18n/catalogTranslations';
import {
  CustomerLanguage,
  CustomerUser,
  DeliveryAddress,
  OrderRecord,
} from '../types';
import { PWAInstallCard } from './PWAInstallBanner';

interface AccountViewProps {
  customer: CustomerUser | null;
  language: CustomerLanguage;
  onChangeLanguage: (lang: CustomerLanguage) => void;
  addresses: DeliveryAddress[];
  activeAddress: DeliveryAddress;
  onSelectAddress: (address: DeliveryAddress) => void;
  orders: OrderRecord[];
  onOpenLogin: () => void;
  onLogout: () => void;
  showInstallCard?: boolean;
  onInstallClick?: () => void;
}

const TRACKER_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'] as const;

export const AccountView: React.FC<AccountViewProps> = ({
  customer,
  language,
  onChangeLanguage,
  addresses,
  activeAddress,
  onSelectAddress,
  orders,
  onOpenLogin,
  onLogout,
  showInstallCard = false,
  onInstallClick,
}) => {
  const t = CUSTOMER_STRINGS[language];

  const customerOrders = customer
    ? orders.filter((o) => o.phone === customer.phone)
    : [];

  const initials = customer
    ? customer.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'VS'
    : 'VS';

  return (
    <div className="px-4 pt-4 pb-6 space-y-5">
      {/* Profile / Login Card (includes Language option inside Profile) */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
        {customer ? (
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#0F172A] text-white font-display font-bold text-[15px] flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <h1 className="text-[16.5px] font-bold text-[#0F172A] leading-tight truncate">
                  {customer.name}
                </h1>
                <p className="text-[12.5px] text-[#64748B] mt-0.5 flex items-center gap-1 tabular-nums">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <span>+91 {customer.phone}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="h-9 px-3 rounded-full border border-[#E2E8F0] hover:bg-[#EFF6FF] text-[12px] font-semibold text-[#0F172A] inline-flex items-center gap-1.5 shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>{t.logout}</span>
            </button>
          </div>
        ) : (
          <div className="bg-[#EFF6FF] p-4 space-y-3 border-b border-[#BFDBFE]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-[16px] font-bold text-[#0F172A]">{t.loginBannerTitle}</h1>
                <p className="text-[12px] text-[#64748B]">{t.loginBannerSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="w-full h-11 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[13.5px] font-semibold transition-colors"
            >
              {t.loginPhoneBtn}
            </button>
          </div>
        )}

        {/* Language Selector inside Profile */}
        <div
          id="language-section"
          className={`px-4 py-3.5 space-y-2.5 bg-white ${customer ? 'border-t border-[#E2E8F0]' : ''}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Languages className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                  {t.languageTitle}
                </h2>
                <p className="text-[11px] text-[#64748B] truncate">{t.languageSubtitle}</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A8A] text-[10.5px] font-bold shrink-0">
              {language === 'en' ? 'English' : language === 'hi' ? 'हिन्दी' : 'Hinglish'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'हिन्दी' },
                { id: 'hinglish', label: 'Hinglish' },
              ] as const
            ).map((opt) => {
              const isSelected = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeLanguage(opt.id)}
                  aria-pressed={isSelected}
                  className={`h-9 rounded-xl border text-[12px] font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                    isSelected
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#93C5FD]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {showInstallCard && onInstallClick && (
        <PWAInstallCard language={language} onInstall={onInstallClick} />
      )}

      {/* Saved Addresses */}
      <section className="space-y-2.5">
        <h2 className="text-[15px] font-bold text-[#0F172A]">{t.savedAddresses}</h2>
        <div className="space-y-2">
          {addresses.map((addr) => {
            const active = addr.id === activeAddress.id;
            const localizedAddr = getAddressText(addr, language);
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => onSelectAddress(addr)}
                className={`w-full text-left p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-colors ${
                  active
                    ? 'bg-[#EFF6FF] border-[#BFDBFE]'
                    : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <MapPin
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      active ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#0F172A]">
                      {localizedAddr.label} · {localizedAddr.area}
                    </p>
                    <p className="text-[11.5px] text-[#64748B] truncate">
                      {localizedAddr.fullAddress}
                    </p>
                  </div>
                </div>
                {active && <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Customer Orders + Live Status Tracker */}
      <section className="space-y-2.5">
        <h2 className="text-[15px] font-bold text-[#0F172A]">{t.yourOrders}</h2>
        {!customer ? (
          <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-white text-center space-y-2">
            <p className="text-[12.5px] text-[#64748B]">{t.ordersLoginPrompt}</p>
          </div>
        ) : customerOrders.length === 0 ? (
          <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-white text-center">
            <p className="text-[12.5px] text-[#64748B]">{t.noOrdersOnPhone(customer.phone)}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {customerOrders.map((order) => {
              const stepIdx = TRACKER_STEPS.indexOf(
                order.status as (typeof TRACKER_STEPS)[number]
              );
              const isCancelled = order.status === 'Cancelled';
              const isReturned = order.status === 'Returned - Amount added to wallet';

              return (
                <div
                  key={order.id}
                  className="p-3.5 rounded-2xl border border-[#E2E8F0] bg-white space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 shrink-0">
                      <Package className="w-4 h-4 text-[#0F172A]" />
                      <span className="text-[13px] font-bold text-[#0F172A]">{order.id}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold text-right leading-tight ${
                        isReturned
                          ? 'text-[#0C831F] bg-[#F2FBF3] border border-[#0C831F]/25 px-2 py-0.5 rounded-full'
                          : isCancelled
                          ? 'text-[#DC2626]'
                          : order.status === 'Delivered'
                          ? 'text-[#0F172A]'
                          : 'text-[#1D4ED8]'
                      }`}
                    >
                      {order.status !== 'Delivered' && !isCancelled && !isReturned && (
                        <Clock className="w-3 h-3 shrink-0" />
                      )}
                      {getOrderStatusLabel(order.status, language)}
                    </span>
                  </div>

                  {/* Strict 3-km ETA / delivered duration badge */}
                  {!isCancelled && !isReturned && isOrderExpressEligible(order) && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DBEAFE] text-[#1E3A8A] text-[11px] font-bold">
                      <Clock className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                      <span>
                        {order.status === 'Delivered' && getOrderDeliveredMinutes(order) !== null
                          ? t.deliveredInMins(getOrderDeliveredMinutes(order)!)
                          : t.orderEta30Msg}
                      </span>
                    </div>
                  )}

                  {/* Live 4-step tracker bar for active/completed orders */}
                  {!isCancelled && !isReturned && stepIdx >= 0 && (
                    <div className="grid grid-cols-4 gap-1 pt-0.5">
                      {TRACKER_STEPS.map((st, idx) => {
                        const done = idx <= stepIdx;
                        return (
                          <div key={st} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                done ? 'bg-[#1D4ED8]' : 'bg-[#E2E8F0]'
                              }`}
                            />
                            <p
                              className={`text-[10px] text-center truncate ${
                                done ? 'font-semibold text-[#0F172A]' : 'text-[#9CA3AF]'
                              }`}
                            >
                              {getOrderStatusLabel(st, language)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Date, Time & Rider Info */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-2.5 py-2">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>
                        {order.orderDate || order.dateLabel}
                        {order.orderTime ? ` · ${order.orderTime}` : ''}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                      <Bike className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>
                        {t.riderLabel}: {getRiderName(order.riderName || 'Vikram Singh', language)}
                      </span>
                    </span>
                  </div>

                  {/* Itemized Saman List */}
                  {order.items.length > 0 && (
                    <div className="space-y-1 border-t border-[#E2E8F0] pt-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${item.size}-${idx}`}
                          className="flex items-center justify-between text-[12px] text-[#0F172A]"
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
                  )}

                  <div className="flex items-center justify-between text-[12px] text-[#64748B] border-t border-[#E2E8F0] pt-2">
                    <span>
                      {t.itemsCountLabel(order.itemsCount)} · {getPaymentMethodLabel(order.paymentMethod, language)}
                    </span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {formatINR(order.total)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
