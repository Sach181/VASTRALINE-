import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Heart,
  HelpCircle,
  Languages,
  LogOut,
  MapPin,
  Package,
  Plus,
  Shield,
  Sparkles,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  COUPON_CATALOG,
  DEFAULT_STORE_HOME_PINCODE,
  PlacedShirtOrder,
  StoreProfile,
  formatRupee,
  getLocalizedProfileName,
  getServiceablePincodesWithin3Km,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

export interface SavedAddress {
  id: string;
  name: string;
  phone: string;
  pincode: string;
  address: string;
}

interface AccountTabViewProps {
  profile: StoreProfile;
  onSaveProfile: (profile: StoreProfile) => void;
  language: StoreLang;
  onChangeLanguage: (lang: StoreLang) => void;
  orders: PlacedShirtOrder[];
  wishlistCount: number;
  savedAddresses: SavedAddress[];
  onAddAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  onDeleteAddress: (id: string) => void;
  appliedCouponCode: string | null;
  onApplyCoupon: (code: string) => void;
  onBrowseShirts: () => void;
  onOpenMyOrders: () => void;
  onOpenWishlist: () => void;
  onOpenReturnPolicy: () => void;
  onLogout: () => void;
  rewardPoints: number;
  adminMode: boolean;
  onToggleAdminMode: (enabled: boolean) => void;
  storeHomePincode: string;
  onSaveStoreHomePincode: (pin: string) => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

type AccountModal = 'addresses' | 'coupons' | 'help' | null;

export const AccountTabView: React.FC<AccountTabViewProps> = ({
  profile,
  onSaveProfile,
  language,
  onChangeLanguage,
  orders,
  wishlistCount,
  savedAddresses,
  onAddAddress,
  onDeleteAddress,
  appliedCouponCode,
  onApplyCoupon,
  onBrowseShirts,
  onOpenMyOrders,
  onOpenWishlist,
  onOpenReturnPolicy,
  onLogout,
  rewardPoints,
  adminMode,
  onToggleAdminMode,
  storeHomePincode,
  onSaveStoreHomePincode,
  onRegisterBackHandler,
}) => {
  const t = STORE_STRINGS[language];
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [activeModal, setActiveModal] = useState<AccountModal>(null);
  const [adminPinDraft, setAdminPinDraft] = useState(storeHomePincode);
  const [adminPinError, setAdminPinError] = useState<string | null>(null);

  useEffect(() => {
    setAdminPinDraft(storeHomePincode);
  }, [storeHomePincode]);

  useEffect(() => {
    onRegisterBackHandler?.(() => {
      if (activeModal) {
        setActiveModal(null);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler?.(null);
  }, [activeModal, onRegisterBackHandler]);

  // Add address draft state
  const [showAddForm, setShowAddForm] = useState(false);
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrPin, setAddrPin] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrError, setAddrError] = useState<string | null>(null);

  const getStatusText = (status: PlacedShirtOrder['status']) => {
    if (status === 'delivered') return t.orderStatusDelivered;
    if (status === 'transit') return t.orderStatusTransit;
    if (status === 'cancelled') return t.orderStatusCancelled;
    return t.orderStatusPreparing;
  };

  const [profileErr, setProfileErr] = useState<string | null>(null);
  const isLoggedIn = Boolean(profile.phone && /^\d{10}$/.test(profile.phone));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = draftPhone.replace(/\D/g, '').slice(0, 10);
    if (!isLoggedIn && cleanPhone.length !== 10) {
      setProfileErr(t.loginPhoneRequiredErr);
      return;
    }
    setProfileErr(null);
    onSaveProfile({
      name: draftName.trim() || (language === 'hi' ? 'ग्राहक' : 'Customer'),
      phone: cleanPhone,
    });
    setEditing(false);
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = addrPhone.replace(/\D/g, '');
    const cleanPin = addrPin.replace(/\D/g, '');
    if (!addrName.trim()) {
      setAddrError(t.errName);
      return;
    }
    if (cleanPhone.length !== 10) {
      setAddrError(t.errPhone);
      return;
    }
    if (cleanPin.length !== 6) {
      setAddrError(t.errPincode);
      return;
    }
    if (addrLine.trim().length < 6) {
      setAddrError(t.errAddress);
      return;
    }
    onAddAddress({
      name: addrName.trim(),
      phone: cleanPhone,
      pincode: cleanPin,
      address: addrLine.trim(),
    });
    setAddrName('');
    setAddrPhone('');
    setAddrPin('');
    setAddrLine('');
    setAddrError(null);
    setShowAddForm(false);
  };

  const latestOrder = orders[0] ?? null;

  const menuRows: {
    id: string;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    onClick: () => void;
  }[] = [
    {
      id: 'addresses',
      label: t.menuSavedAddresses,
      sub: t.menuSavedAddressesSub,
      icon: MapPin,
      badge: savedAddresses.length > 0 ? String(savedAddresses.length) : undefined,
      onClick: () => setActiveModal('addresses'),
    },
    {
      id: 'wishlist',
      label: t.menuMyWishlist,
      sub: t.menuMyWishlistSub,
      icon: Heart,
      badge: wishlistCount > 0 ? String(wishlistCount) : undefined,
      onClick: onOpenWishlist,
    },
    {
      id: 'coupons',
      label: t.menuCouponsOffers,
      sub: t.menuCouponsOffersSub,
      icon: Tag,
      badge: String(COUPON_CATALOG.length),
      onClick: () => setActiveModal('coupons'),
    },
    {
      id: 'help',
      label: t.menuHelpSupport,
      sub: t.menuHelpSupportSub,
      icon: HelpCircle,
      onClick: () => setActiveModal('help'),
    },
  ];

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-5">
      <h1 className="text-[24px] sm:text-[28px] font-bold text-[#2C241E]">{t.accountTitle}</h1>

      {/* Profile Card */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-12 h-12 rounded-full bg-[#2C241E] text-[#FAF7F2] flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] text-[#6A5B4E]">{t.profileHeading}</p>
              <h2 className="text-[17px] font-bold text-[#2C241E] truncate">
                {getLocalizedProfileName(profile.name, language)}
              </h2>
              <p className="text-[13px] text-[#6A5B4E] tabular-nums">
                {profile.phone ? `+91 ${profile.phone}` : t.guestSub}
              </p>
            </div>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => {
                setDraftName(profile.name);
                setDraftPhone(profile.phone);
                setProfileErr(null);
                setEditing(true);
              }}
              className={`min-h-[38px] px-4 rounded-xl text-[13px] font-semibold whitespace-nowrap shrink-0 ${
                isLoggedIn
                  ? 'border border-[#D8CBB8] bg-[#FAF7F2] hover:bg-[#F3EEE6] text-[#2C241E]'
                  : 'bg-[#9E4B23] hover:bg-[#833D1B] text-white'
              }`}
            >
              {isLoggedIn ? t.editProfileBtn : t.loginBtn}
            </button>
          )}
        </div>

        {editing && (
          <form onSubmit={handleSave} className="pt-4 border-t border-[#F0EAE0] space-y-3">
            {!isLoggedIn && (
              <p className="text-[12px] text-[#4E5A3C] bg-[#EEF1E7] border border-[#CDD4BA] rounded-xl px-3 py-2">
                {t.loginMergeHint}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12.5px] font-medium text-[#2C241E] mb-1">
                  {t.fullNameLabel}
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[14px] text-[#2C241E] focus:outline-none focus:border-[#9E4B23]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#2C241E] mb-1">
                  {t.phoneLabel}
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  inputMode="numeric"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="98XXXXXXXX"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[14px] text-[#2C241E] tabular-nums focus:outline-none focus:border-[#9E4B23]"
                />
              </div>
            </div>
            {profileErr && (
              <p role="alert" className="text-[12px] font-medium text-[#9E4B23]">
                {profileErr}
              </p>
            )}
            <div className="flex items-center gap-2.5 justify-end">
              <button
                type="button"
                onClick={() => {
                  setProfileErr(null);
                  setEditing(false);
                }}
                className="min-h-[42px] px-4 rounded-xl border border-[#D8CBB8] bg-white text-[#2C241E] text-[13px] font-semibold"
              >
                {t.closeBtn}
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[13px] font-semibold"
              >
                {isLoggedIn ? t.saveProfileBtn : t.loginBtn}
              </button>
            </div>
          </form>
        )}

        {/* Language Toggle inside Account */}
        <div className="pt-4 border-t border-[#F0EAE0] space-y-2.5">
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-[#9E4B23]" />
            <h3 className="text-[14.5px] font-bold text-[#2C241E]">{t.languageHeading}</h3>
          </div>
          <p className="text-[12.5px] text-[#6A5B4E]">{t.languageSub}</p>
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFE8DC] rounded-xl max-w-sm">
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
                  className={`min-h-[44px] rounded-lg text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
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
        </div>
      </div>

      {/* Compact "My Orders" Preview Card */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#FDE8D2]/70 text-[#9E4B23] flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-[16.5px] font-bold text-[#2C241E] leading-tight">
                {t.myOrdersTitle}{' '}
                <span className="text-[13px] font-medium text-[#6A5B4E] tabular-nums">
                  ({orders.length})
                </span>
              </h2>
              <p className="text-[12px] text-[#6A5B4E]">{t.myOrdersSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMyOrders}
            className="min-h-[38px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] hover:bg-[#F3EEE6] text-[#2C241E] text-[12.5px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            <span>{t.viewAllOrdersBtn}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {latestOrder ? (
          <button
            type="button"
            onClick={onOpenMyOrders}
            className="w-full text-left pt-3 border-t border-[#F0EAE0] flex items-center justify-between gap-3 hover:opacity-85 transition-opacity"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11.5px] text-[#6A5B4E]">
                {t.latestOrderLabel} · #{latestOrder.orderId}
              </p>
              <p className="text-[13.5px] font-semibold text-[#2C241E] truncate">
                {language === 'hi'
                  ? latestOrder.items[0]?.name
                  : latestOrder.items[0]?.nameEn || latestOrder.items[0]?.name}
                {latestOrder.items.length > 1 ? ` +${latestOrder.items.length - 1}` : ''}
              </p>
              <p className="text-[12px] font-semibold text-[#9E4B23]">
                {getStatusText(latestOrder.status)} ·{' '}
                <span className="text-[#6A5B4E] font-normal">
                  {language === 'hi'
                    ? latestOrder.placedAt
                    : latestOrder.placedAtEn || latestOrder.placedAt}
                </span>
              </p>
            </div>
            <span className="text-[15px] font-bold text-[#2C241E] tabular-nums shrink-0">
              {formatRupee(latestOrder.total)}
            </span>
          </button>
        ) : (
          <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between gap-3">
            <p className="text-[13px] text-[#6A5B4E]">{t.noOrdersYet}</p>
            <button
              type="button"
              onClick={onBrowseShirts}
              className="min-h-[38px] px-4 rounded-xl bg-[#2C241E] text-[#FAF7F2] text-[12.5px] font-semibold shrink-0"
            >
              {t.browseShirtsBtn}
            </button>
          </div>
        )}
      </div>

      {/* Rewards Points Card */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#EEF1E7] text-[#4E5A3C] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <p className="text-[12px] text-[#6A5B4E]">{t.rewardsPointsLabel}</p>
              <p className="text-[19px] font-bold text-[#2C241E] tabular-nums leading-tight">
                {rewardPoints} pts{' '}
                <span className="text-[13px] font-medium text-[#4E5A3C]">
                  (= {formatRupee(rewardPoints)})
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clickable Menu Rows (Flipkart / Nykaa style) */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden divide-y divide-[#F0EAE0]">
        {menuRows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.id}
              type="button"
              onClick={row.onClick}
              className="w-full min-h-[60px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F2] active:bg-[#F3EEE6] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#F3EEE6] text-[#2C241E] flex items-center justify-center shrink-0">
                  <Icon className="w-[18px] h-[18px] stroke-[2]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[14.5px] font-semibold text-[#2C241E] leading-snug">
                    {row.label}
                  </p>
                  <p className="text-[12px] text-[#6A5B4E] truncate">{row.sub}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {row.badge && (
                  <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FDE8D2] text-[#9E4B23] text-[11px] font-bold tabular-nums flex items-center justify-center">
                    {row.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#8C7C6E]" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Admin Mode: Configure Store Home PIN & 3 km Zone */}
      <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#FBF1EB] text-[#9E4B23] flex items-center justify-center shrink-0">
              <Shield className="w-[18px] h-[18px] stroke-[2]" />
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] font-semibold text-[#2C241E] leading-snug">
                {t.adminModeTitle}
              </p>
              <p className="text-[12px] text-[#6A5B4E] leading-snug">{t.adminModeSub}</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={adminMode}
            onClick={() => onToggleAdminMode(!adminMode)}
            className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
              adminMode ? 'bg-[#9E4B23]' : 'bg-[#D8CBB8]'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                adminMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {adminMode && (
          <div className="pt-3.5 border-t border-[#F0EAE0] space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = adminPinDraft.replace(/\D/g, '').slice(0, 6);
                if (clean.length !== 6) {
                  setAdminPinError(t.errPincode);
                  return;
                }
                setAdminPinError(null);
                onSaveStoreHomePincode(clean);
              }}
              className="space-y-2"
            >
              <label
                htmlFor="admin-store-pin-input"
                className="block text-[12.5px] font-semibold text-[#2C241E]"
              >
                {t.storeHomePinLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="admin-store-pin-input"
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  value={adminPinDraft}
                  onChange={(e) => {
                    setAdminPinDraft(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (adminPinError) setAdminPinError(null);
                  }}
                  placeholder={DEFAULT_STORE_HOME_PINCODE}
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#FAF7F2] border border-[#D8CBB8] text-[14.5px] font-semibold text-[#2C241E] tabular-nums focus:outline-none focus:border-[#9E4B23]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl bg-[#2C241E] hover:bg-[#3B3129] text-[#FAF7F2] text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  {t.saveStorePinBtn}
                </button>
              </div>
              {adminPinError && (
                <p className="text-[12px] font-medium text-[#9E4B23]">{adminPinError}</p>
              )}
            </form>

            <div className="flex flex-wrap gap-1.5">
              {['110091', '560034', '400050'].map((preset) => {
                const active = storeHomePincode === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAdminPinDraft(preset);
                      setAdminPinError(null);
                      onSaveStoreHomePincode(preset);
                    }}
                    className={`min-h-[32px] px-3 rounded-lg border text-[12px] font-semibold tabular-nums transition-colors ${
                      active
                        ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                        : 'bg-[#FAF7F2] text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#EEF1E7] border border-[#CDD4BA] px-3 py-2 text-[12px] text-[#4E5A3C]">
              <span className="font-semibold">{t.serviceableZonePinsLabel}:</span>{' '}
              <span className="tabular-nums font-bold">
                {getServiceablePincodesWithin3Km(storeHomePincode).join(', ')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Log Out Button (shown when signed in) */}
      {isLoggedIn && (
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[48px] px-4 rounded-2xl border border-[#E5C9BE] bg-white hover:bg-[#FDF3EF] text-[#9E4B23] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4 stroke-[2.2]" />
          <span>{t.logoutBtn}</span>
        </button>
      )}

      {/* Modals for Saved Addresses, Coupons & Offers, and Help & Support */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F1711]/55 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setActiveModal(null);
            setShowAddForm(false);
            setAddrError(null);
          }}
        >
          <div
            className="w-full max-w-lg max-h-[85vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E5DDD0] bg-white flex items-center justify-between gap-2">
              <h2 className="text-[17px] font-bold text-[#2C241E]">
                {activeModal === 'addresses'
                  ? t.menuSavedAddresses
                  : activeModal === 'coupons'
                  ? t.menuCouponsOffers
                  : t.menuHelpSupport}
              </h2>
              <button
                type="button"
                aria-label={t.closeAria}
                onClick={() => {
                  setActiveModal(null);
                  setShowAddForm(false);
                  setAddrError(null);
                }}
                className="w-9 h-9 rounded-full hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {activeModal === 'addresses' && (
                <>
                  {savedAddresses.length === 0 && !showAddForm && (
                    <p className="text-[13.5px] text-[#6A5B4E] text-center py-6">
                      {t.noSavedAddresses}
                    </p>
                  )}

                  {savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-white border border-[#E5DDD0] rounded-2xl p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5 text-[13px] min-w-0">
                        <p className="font-bold text-[#2C241E]">{addr.name}</p>
                        <p className="text-[#4E4238] leading-snug">{addr.address}</p>
                        <p className="text-[#6A5B4E] tabular-nums">
                          {addr.pincode} · +91 {addr.phone}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteAddress(addr.id)}
                        aria-label={t.deleteAddressBtn}
                        className="w-9 h-9 rounded-xl border border-[#E5DDD0] hover:bg-[#FDF3EF] text-[#9E4B23] flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  {showAddForm ? (
                    <form
                      onSubmit={handleSaveNewAddress}
                      className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-3"
                    >
                      <p className="text-[14px] font-bold text-[#2C241E]">{t.addAddressTitle}</p>
                      <input
                        type="text"
                        value={addrName}
                        onChange={(e) => setAddrName(e.target.value)}
                        placeholder={t.fullNamePlaceholder}
                        className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] focus:outline-none focus:border-[#9E4B23]"
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="tel"
                          maxLength={10}
                          inputMode="numeric"
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder={t.phoneLabel}
                          className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] tabular-nums focus:outline-none focus:border-[#9E4B23]"
                        />
                        <input
                          type="tel"
                          maxLength={6}
                          inputMode="numeric"
                          value={addrPin}
                          onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ''))}
                          placeholder={t.pincodeLabel}
                          className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] tabular-nums focus:outline-none focus:border-[#9E4B23]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        placeholder={t.addressPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[13.5px] focus:outline-none focus:border-[#9E4B23]"
                      />
                      {addrError && (
                        <p className="text-[12px] font-medium text-[#B3261E]">{addrError}</p>
                      )}
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddForm(false);
                            setAddrError(null);
                          }}
                          className="min-h-[40px] px-4 rounded-xl border border-[#D8CBB8] bg-white text-[13px] font-semibold"
                        >
                          {t.closeBtn}
                        </button>
                        <button
                          type="submit"
                          className="min-h-[40px] px-5 rounded-xl bg-[#9E4B23] text-white text-[13px] font-semibold"
                        >
                          {t.saveAddressBtn}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowAddForm(true)}
                      className="w-full min-h-[44px] rounded-xl bg-[#2C241E] text-[#FAF7F2] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.addAddressTitle}</span>
                    </button>
                  )}
                </>
              )}

              {activeModal === 'coupons' && (
                <div className="space-y-3">
                  {COUPON_CATALOG.map((c) => {
                    const isApplied = appliedCouponCode === c.code;
                    return (
                      <div
                        key={c.code}
                        className="bg-white border border-dashed border-[#D8CBB8] rounded-2xl p-4 flex items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-[14px] font-bold tracking-wide text-[#9E4B23]">
                            {c.code}
                          </p>
                          <p className="text-[13.5px] font-semibold text-[#2C241E]">
                            {language === 'hi' ? c.titleHi : c.titleEn}
                          </p>
                          <p className="text-[11.5px] text-[#6A5B4E]">
                            {language === 'hi' ? c.termsHi : c.termsEn}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onApplyCoupon(c.code)}
                          className={`min-h-[36px] px-3.5 rounded-xl text-[12.5px] font-semibold shrink-0 transition-colors ${
                            isApplied
                              ? 'bg-[#EEF1E7] text-[#4E5A3C] border border-[#CDD4BA]'
                              : 'bg-[#9E4B23] hover:bg-[#B2582C] text-white'
                          }`}
                        >
                          {isApplied ? t.appliedTag : t.applyBtn}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeModal === 'help' && (
                <div className="space-y-3.5">
                  <p className="text-[13.5px] font-bold text-[#2C241E]">{t.helpFaqTitle}</p>
                  {t.helpFaqItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#E5DDD0] rounded-2xl p-3.5 space-y-1"
                    >
                      <p className="text-[13.5px] font-semibold text-[#2C241E]">{item.q}</p>
                      <p className="text-[12.5px] text-[#6A5B4E] leading-relaxed">{item.a}</p>
                    </div>
                  ))}
                  <div className="bg-[#F3EEE6] rounded-2xl p-3.5 space-y-2 text-[12.5px] text-[#2C241E]">
                    <p>{t.helpContactLine}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        onOpenReturnPolicy();
                      }}
                      className="text-[#9E4B23] font-semibold underline underline-offset-4"
                    >
                      {t.returnPolicyLink}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
