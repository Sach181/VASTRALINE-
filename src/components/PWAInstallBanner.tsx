import React from 'react';
import { Download, Smartphone, Share, MoreVertical, Monitor, WifiOff, X } from 'lucide-react';
import { CUSTOMER_STRINGS } from '../i18n/customerStrings';
import { CustomerLanguage } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallBannerProps {
  language: CustomerLanguage;
  onInstall: () => void;
  onDismiss: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  language,
  onInstall,
  onDismiss,
}) => {
  const t = CUSTOMER_STRINGS[language];

  return (
    <div className="px-4 pt-2.5">
      <div className="rounded-2xl bg-[#0F172A] text-white p-3 flex items-center justify-between gap-2.5 shadow-sm border border-[#1E2A4A]">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/pwa-192x192.png?v=2"
            alt="VASTRALINE"
            className="w-10 h-10 rounded-xl shrink-0 border border-white/15 bg-white object-contain"
          />
          <div className="min-w-0">
            <p className="text-[13px] font-bold leading-tight truncate">{t.installBannerTitle}</p>
            <p className="text-[11px] text-white/75 leading-snug truncate mt-0.5">
              {t.installBannerSub}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onInstall}
            className="h-8 px-3 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[11.5px] font-semibold inline-flex items-center gap-1 transition-colors active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.installBtn}</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.cancelBtn}
            className="w-7 h-7 rounded-full text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface PWAInstallCardProps {
  language: CustomerLanguage;
  onInstall: () => void;
}

export const PWAInstallCard: React.FC<PWAInstallCardProps> = ({ language, onInstall }) => {
  const t = CUSTOMER_STRINGS[language];

  return (
    <section className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src="/pwa-192x192.png?v=2"
          alt="VASTRALINE"
          className="w-11 h-11 rounded-xl shrink-0 border border-[#0F172A]/15 bg-white object-contain"
        />
        <div className="min-w-0">
          <h2 className="text-[14px] font-bold text-[#0F172A] leading-tight">
            {t.installBannerTitle}
          </h2>
          <p className="text-[11.5px] text-[#64748B] mt-0.5 leading-snug">
            {t.installBannerSub}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onInstall}
        className="h-9 px-3.5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors active:scale-95"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{t.installBtn}</span>
      </button>
    </section>
  );
};

interface PWAInstallModalProps {
  isOpen: boolean;
  isIOS: boolean;
  language: CustomerLanguage;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  isIOS,
  language,
  onClose,
}) => {
  if (!isOpen) return null;
  const t = CUSTOMER_STRINGS[language];

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#0F172A]/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.installGuideTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] sm:max-w-[380px] bg-white border border-[#E2E8F0] rounded-t-3xl sm:rounded-2xl p-5 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png?v=2"
              alt="VASTRALINE"
              className="w-11 h-11 rounded-xl shrink-0 border border-[#E2E8F0] bg-white object-contain"
            />
            <div>
              <h2 className="text-[16px] font-bold text-[#0F172A]">{t.installGuideTitle}</h2>
              <p className="text-[12px] text-[#64748B]">{t.installGuideSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="w-8 h-8 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {isIOS ? (
            <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3 flex items-start gap-2.5">
              <Share className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <div>
                <p className="text-[12.5px] font-bold text-[#0F172A]">{t.installGuideIOSTitle}</p>
                <p className="text-[12px] text-[#4B5563] mt-0.5 leading-snug">
                  {t.installGuideIOSSteps}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3 flex items-start gap-2.5">
                <Smartphone className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">
                    {t.installGuideAndroidTitle}
                  </p>
                  <p className="text-[12px] text-[#4B5563] mt-0.5 leading-snug flex items-start gap-1">
                    <MoreVertical className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0F172A]" />
                    <span>{t.installGuideAndroidSteps}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex items-start gap-2.5">
                <Share className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">{t.installGuideIOSTitle}</p>
                  <p className="text-[12px] text-[#4B5563] mt-0.5 leading-snug">
                    {t.installGuideIOSSteps}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex items-start gap-2.5">
                <Monitor className="w-4 h-4 text-[#0F172A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">
                    {t.installGuideDesktopTitle}
                  </p>
                  <p className="text-[12px] text-[#4B5563] mt-0.5 leading-snug">
                    {t.installGuideDesktopSteps}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-full bg-[#0F172A] hover:bg-[#1E3A8A] text-white text-[13.5px] font-semibold transition-colors"
        >
          {t.installGotItBtn}
        </button>
      </div>
    </div>
  );
};

interface OfflineIndicatorProps {
  language: CustomerLanguage;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-[#0F172A] text-white text-[11.5px] font-semibold shadow-lg inline-flex items-center gap-1.5 whitespace-nowrap">
      <WifiOff className="w-3.5 h-3.5 text-[#93C5FD]" />
      <span>{CUSTOMER_STRINGS[language].offlineBanner}</span>
    </div>
  );
};
