import React, { useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  AlertTriangle,
  MessageCircle,
  Store,
} from 'lucide-react';
import {
  formatWhatsAppNumber,
  matchPincodeInZoneEntries,
} from '../config/paymentConfig';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { getProductText, getSizeLabel, getZoneText } from '../i18n/catalogTranslations';
import { CartItem, CustomerLanguage, SellerZone } from '../types';

interface PincodeBannerProps {
  checkedPincode: string;
  servicePincodes: string[];
  sellerZones: SellerZone[];
  cart: CartItem[];
  language: CustomerLanguage;
  onSavePincode: (pincode: string) => void;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export const PincodeBanner: React.FC<PincodeBannerProps> = ({
  checkedPincode,
  servicePincodes,
  sellerZones,
  cart,
  language,
  onSavePincode,
  onNotify,
}) => {
  const t = CUSTOMER_STRINGS[language];
  const [inputValue, setInputValue] = useState(checkedPincode || '');
  const [isEditing, setIsEditing] = useState(!checkedPincode);
  const [errorMsg, setErrorMsg] = useState('');

  const isServiceable =
    Boolean(checkedPincode) && servicePincodes.includes(checkedPincode);

  const matchedZone =
    checkedPincode && !isServiceable
      ? sellerZones.find((z) => matchPincodeInZoneEntries(checkedPincode, z.pincodes))
      : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputValue.trim();
    if (!/^\d{6}$/.test(clean)) {
      setErrorMsg(t.pincodeInvalidError);
      onNotify('error', t.pincodeInvalidError);
      return;
    }

    setErrorMsg('');
    onSavePincode(clean);
    setIsEditing(false);

    if (servicePincodes.includes(clean)) {
      onNotify('success', `${clean}: ${t.pincodeAvailableBadge}`);
    } else {
      onNotify('error', `${clean}: ${t.pincodeUnavailableBadge}`);
    }
  };

  const buildWhatsAppLink = (zone: SellerZone) => {
    const waNumber = formatWhatsAppNumber(zone.whatsapp);
    const zoneText = getZoneText(zone, language);
    const itemsText =
      cart.length > 0
        ? cart
            .map(
              (i) =>
                `${getProductText(i.product, language).name} (${getSizeLabel(i.size, language)}) x${i.quantity}`
            )
            .join(', ')
        : t.whatsappDefaultItems;
    const message = t.whatsappGreeting(zoneText.sellerName, checkedPincode, zoneText.name, itemsText);
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div
      id="vastra-pincode-checker"
      className="bg-[#FAF5EE] border-b border-[#E6D6C3] px-4 py-2.5 space-y-2"
    >
      {isEditing || !checkedPincode ? (
        <form onSubmit={handleSubmit} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="storefront-pincode-input"
              className="text-[11.5px] font-bold text-[#0F1E36] flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-[#A65A2A]" />
              <span>{t.pincodePromptLabel}</span>
            </label>
            {checkedPincode && (
              <button
                type="button"
                onClick={() => {
                  setInputValue(checkedPincode);
                  setErrorMsg('');
                  setIsEditing(false);
                }}
                className="text-[11px] font-semibold text-[#6B7280] hover:text-[#0F1E36]"
              >
                {t.cancelBtn}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="storefront-pincode-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={t.pincodeInputPlaceholder}
              className="flex-1 h-9 px-3 rounded-xl border border-[#D9CFC1] bg-white text-[12.5px] font-semibold text-[#0F1E36] tabular-nums focus:outline-none focus:border-[#A65A2A]"
            />
            <button
              type="submit"
              className="h-9 px-3.5 rounded-xl bg-[#0F1E36] hover:bg-[#192F52] text-white text-[12px] font-semibold shrink-0 transition-colors"
            >
              {t.pincodeCheckBtn}
            </button>
          </div>

          {errorMsg && (
            <p className="text-[11px] font-semibold text-[#DC2626]">{errorMsg}</p>
          )}
        </form>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {isServiceable ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {checkedPincode} · {t.pincodeAvailableBadge}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[11px] font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#A65A2A]" />
                  <span className="truncate">
                    {checkedPincode} · {t.pincodeUnavailableBadge}
                  </span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setInputValue(checkedPincode);
                setErrorMsg('');
                setIsEditing(true);
              }}
              className="text-[11.5px] font-bold text-[#A65A2A] hover:underline whitespace-nowrap shrink-0"
            >
              {t.pincodeChangeBtn}
            </button>
          </div>

          {!isServiceable && (
            matchedZone ? (
              <div className="bg-white border border-[#E6D6C3] rounded-xl p-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF5EE] border border-[#E6D6C3] text-[#A65A2A] flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-bold text-[#A65A2A] uppercase tracking-wide truncate">
                      {getZoneText(matchedZone, language).name}
                    </p>
                    <p className="text-[12px] font-bold text-[#0F1E36] truncate">
                      {t.pincodePartnerSellerLabel}: {getZoneText(matchedZone, language).sellerName}
                    </p>
                  </div>
                </div>

                <a
                  href={buildWhatsAppLink(matchedZone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 px-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{t.pincodeWhatsappOrderBtn}</span>
                </a>
              </div>
            ) : (
              <p className="text-[11.5px] font-semibold text-[#6B7280] bg-white border border-[#EAE6DF] rounded-xl px-3 py-2">
                {t.pincodeNoSellerZone}
              </p>
            )
          )}
        </div>
      )}
    </div>
  );
};
