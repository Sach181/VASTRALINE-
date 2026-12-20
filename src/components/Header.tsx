import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Download,
  Heart,
  MapPin,
  Search,
  User,
  X,
} from 'lucide-react';
import { getAddressText } from '../i18n/catalogTranslations';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage, CustomerUser, DeliveryAddress } from '../types';

interface HeaderProps {
  customer: CustomerUser | null;
  language: CustomerLanguage;
  addresses: DeliveryAddress[];
  activeAddress: DeliveryAddress;
  onSelectAddress: (address: DeliveryAddress) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchClick: () => void;
  onWishlistClick: () => void;
  onLogoClick: () => void;
  onProfileClick: () => void;
  wishlistCount?: number;
  showInstallButton?: boolean;
  onInstallClick?: () => void;
  showExpressBadge?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  customer,
  language,
  addresses,
  activeAddress,
  onSelectAddress,
  searchQuery,
  onSearchChange,
  onSearchClick,
  onWishlistClick,
  onLogoClick,
  onProfileClick,
  wishlistCount = 0,
  showInstallButton = false,
  onInstallClick,
  showExpressBadge = false,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const [locationOpen, setLocationOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLocationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const initials = customer
    ? customer.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'VS'
    : null;

  const localizedActive = getAddressText(activeAddress, language);

  return (
    <header className="sticky top-0 z-30 bg-[#0F172A] text-white border-b border-[#1E2A4A] px-3.5 pt-2.5 pb-3 space-y-2.5">
      {/* Top Row: Selected Location + Profile icon (NO language toggle in header) */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative min-w-0 flex-1" ref={dropdownRef}>
          <div className="flex items-center gap-1.5 mb-0.5">
            <button
              type="button"
              onClick={onLogoClick}
              className="font-display text-[11px] font-extrabold tracking-[0.18em] text-[#93C5FD] uppercase shrink-0"
            >
              {language === 'hi' ? 'वस्त्र' : 'VASTRA'}
            </button>
            {showExpressBadge && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1E2A4A] border border-white/25 text-[9.5px] font-bold text-white whitespace-nowrap shrink-0">
                <Clock className="w-2.5 h-2.5 stroke-[2.4] text-[#93C5FD]" />
                <span>{t.minsTag}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLocationOpen((prev) => !prev)}
            aria-expanded={locationOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center gap-1 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-lg"
          >
            <MapPin className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
            <span className="text-[12.5px] font-bold text-white truncate">
              {t.selectedLocationLabel} - {localizedActive.label}, {localizedActive.area}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-white/80 shrink-0 transition-transform duration-150 ${
                locationOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {locationOpen && (
            <div
              role="listbox"
              aria-label={t.savedAddresses}
              className="absolute left-0 top-12 z-40 w-72 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl p-1.5 space-y-0.5 text-[#0F172A]"
            >
              {addresses.map((addr) => {
                const isSelected = addr.id === activeAddress.id;
                const localizedAddr = getAddressText(addr, language);
                return (
                  <button
                    key={addr.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelectAddress(addr);
                      setLocationOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start justify-between gap-2 transition-colors ${
                      isSelected ? 'bg-[#DBEAFE]/60' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        {localizedAddr.label} · {localizedAddr.area}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {localizedAddr.fullAddress}
                      </p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Icons: Optional Download, Profile */}
        <div className="flex items-center gap-1.5 shrink-0">
          {showInstallButton && onInstallClick && (
            <button
              type="button"
              onClick={onInstallClick}
              aria-label={t.installAriaLabel}
              title={t.installBannerTitle}
              className="w-8 h-8 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          )}

          <button
            type="button"
            onClick={onProfileClick}
            aria-label={customer ? customer.name : t.navAccount}
            className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-full border border-white/25 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white flex items-center justify-center font-display text-[11px] font-bold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {initials ? initials : <User className="w-4 h-4 stroke-[2.1]" />}
          </button>
        </div>
      </div>

      {/* Bottom Row: Search Button (opens Search sheet) + Wishlist/List icon */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <button
            type="button"
            onClick={onSearchClick}
            aria-label={t.searchPlaceholder}
            className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-white hover:bg-[#F8FAFC] text-left flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <Search className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span
              className={`text-[13px] truncate ${
                searchQuery ? 'text-[#0F172A] font-medium' : 'text-[#64748B]'
              }`}
            >
              {searchQuery || t.searchPlaceholder}
            </span>
          </button>
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onWishlistClick}
          aria-label={t.wishlistTitle}
          title={t.wishlistTitle}
          className="relative w-10 h-10 rounded-xl bg-[#1E2A4A] hover:bg-[#1D4ED8] border border-white/20 text-white flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
        >
          <Heart
            className={`w-[18px] h-[18px] stroke-[2] ${
              wishlistCount > 0 ? 'fill-[#60A5FA] text-[#60A5FA]' : ''
            }`}
          />
          {wishlistCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1D4ED8] border border-white text-white text-[9.5px] font-extrabold tabular-nums flex items-center justify-center shadow-sm">
              {wishlistCount > 99 ? '99+' : wishlistCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
