import React from 'react';
import { Check, Languages, Package, User, X } from 'lucide-react';
import {
  PlacedShirtOrder,
  StoreProfile,
  formatRupee,
  getLocalizedProfileName,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

interface ProfileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StoreProfile;
  language: StoreLang;
  onChangeLanguage: (lang: StoreLang) => void;
  orders: PlacedShirtOrder[];
  onOpenAccountTab: () => void;
  onOpenOrdersTab: () => void;
}

export const ProfileMenuDrawer: React.FC<ProfileMenuDrawerProps> = ({
  isOpen,
  onClose,
  profile,
  language,
  onChangeLanguage,
  orders,
  onOpenAccountTab,
  onOpenOrdersTab,
}) => {
  if (!isOpen) return null;
  const t = STORE_STRINGS[language];

  const getStatusText = (status: PlacedShirtOrder['status']) => {
    if (status === 'delivered') return t.orderStatusDelivered;
    if (status === 'transit') return t.orderStatusTransit;
    if (status === 'cancelled') return t.orderStatusCancelled;
    return t.orderStatusPreparing;
  };

  const recentOrders = orders.slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2C241E]/45 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.accountTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] h-full bg-[#FAF7F2] border-l border-[#E5DDD0] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#E5DDD0] bg-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#2C241E] text-[#FAF7F2] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-[#2C241E] truncate">
                {getLocalizedProfileName(profile.name, language)}
              </p>
              <p className="text-[12px] text-[#6A5B4E] truncate tabular-nums">
                {profile.phone ? `+91 ${profile.phone}` : t.guestSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="w-10 h-10 rounded-full border border-[#E5DDD0] hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Language Switcher (Hindi / English) */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#9E4B23]" />
              <h3 className="text-[14px] font-bold text-[#2C241E]">{t.languageHeading}</h3>
            </div>
            <p className="text-[12px] text-[#6A5B4E]">{t.languageSub}</p>
            <div
              className="grid grid-cols-2 gap-2 p-1 bg-[#EFE8DC] rounded-xl"
              role="group"
              aria-label={t.languageHeading}
            >
              {(
                [
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'en', label: 'English' },
                ] as const
              ).map((opt) => {
                const active = language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeLanguage(opt.id)}
                    className={`min-h-[42px] rounded-lg text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-white text-[#2C241E] border border-[#D8CBB8]'
                        : 'text-[#6A5B4E] hover:text-[#2C241E]'
                    }`}
                  >
                    {active && <Check className="w-4 h-4 text-[#9E4B23] stroke-[2.5]" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Order History Preview */}
          <section className="space-y-3 pt-4 border-t border-[#E5DDD0]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-[#9E4B23]" />
                <h3 className="text-[14px] font-bold text-[#2C241E]">{t.orderHistoryHeading}</h3>
              </div>
              <span className="text-[12px] text-[#6A5B4E] tabular-nums">{orders.length}</span>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-[13px] text-[#6A5B4E] bg-white border border-[#E5DDD0] rounded-xl p-4 text-center">
                {t.noOrdersYet}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="bg-white border border-[#E5DDD0] rounded-xl p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#2C241E] tabular-nums">
                        #{ord.orderId}
                      </span>
                      <span className="text-[11.5px] font-medium text-[#9E4B23]">
                        {getStatusText(ord.status)}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#6A5B4E] truncate">
                      {ord.items
                        .map((i) => `${language === 'hi' ? i.name : i.nameEn || i.name} (${i.size})`)
                        .join(', ')}
                    </p>
                    <div className="flex items-center justify-between text-[12px] pt-1 border-t border-[#F0EAE0]">
                      <span className="text-[#6A5B4E]">
                        {language === 'hi' ? ord.placedAt : ord.placedAtEn || ord.placedAt}
                      </span>
                      <span className="font-bold text-[#2C241E] tabular-nums">
                        {formatRupee(ord.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Drawer Actions */}
        <div className="p-4 bg-white border-t border-[#E5DDD0] grid grid-cols-2 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenOrdersTab();
            }}
            className="min-h-[44px] px-3 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] hover:bg-[#F3EEE6] text-[#2C241E] text-[13px] font-semibold whitespace-nowrap"
          >
            {t.navOrders}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAccountTab();
            }}
            className="min-h-[44px] px-3 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[13px] font-semibold whitespace-nowrap"
          >
            {t.viewAccountBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
