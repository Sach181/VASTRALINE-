import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Shirt, Star, X } from 'lucide-react';
import {
  PlacedShirtOrderItem,
  maskReviewerName,
  resolveOrderItemImage,
  CustomerReview,
} from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

interface WriteReviewSheetProps {
  target: {
    orderId: string;
    itemIndex: number;
    item: PlacedShirtOrderItem;
  } | null;
  reviewerName: string;
  language: StoreLang;
  onClose: () => void;
  onSubmitReview: (reviewKey: string, review: CustomerReview) => void;
}

export const WriteReviewSheet: React.FC<WriteReviewSheetProps> = ({
  target,
  reviewerName,
  language,
  onClose,
  onSubmitReview,
}) => {
  const t = STORE_STRINGS[language];
  const [rating, setRating] = useState(5);
  const [fitChoice, setFitChoice] = useState<'tight' | 'true' | 'relaxed'>('true');
  const [comment, setComment] = useState('');
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (target) {
      setRating(5);
      setFitChoice('true');
      setComment('');
      setUploadedPhoto(null);
      setError('');
    }
  }, [target]);

  if (!target) return null;

  const { item, orderId, itemIndex } = target;
  const img = resolveOrderItemImage(item);
  const itemName = language === 'hi' ? item.name : item.nameEn || item.name;
  const colorName = language === 'hi' ? item.colorLabel : item.colorLabelEn || item.colorLabel;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const image = new Image();
      image.onload = () => {
        const maxW = 640;
        const scale = image.width > maxW ? maxW / image.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          setUploadedPhoto(canvas.toDataURL('image/jpeg', 0.72));
        } else {
          setUploadedPhoto(dataUrl);
        }
      };
      image.onerror = () => setUploadedPhoto(dataUrl);
      image.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError(t.errRating);
      return;
    }
    const clean = comment.trim();
    if (clean.length < 4) {
      setError(t.errReviewText);
      return;
    }

    const fitTextHi =
      fitChoice === 'tight'
        ? 'हल्का कसा'
        : fitChoice === 'relaxed'
        ? 'हल्का ढीला'
        : 'एकदम सही फ़िट';
    const fitTextEn =
      fitChoice === 'tight'
        ? 'Slightly snug'
        : fitChoice === 'relaxed'
        ? 'Relaxed fit'
        : 'True to size';

    const masked = maskReviewerName(reviewerName || 'आरव शर्मा');
    const finalPhoto = uploadedPhoto || img || '';
    const review: CustomerReview = {
      id: `user-rev-${orderId}-${itemIndex}`,
      shirtId: item.shirtId,
      name: reviewerName || 'आरव शर्मा',
      nameEn: reviewerName || 'Aarav Sharma',
      partialName: masked,
      partialNameEn: masked,
      city: 'भारत',
      cityEn: 'India',
      date: '19 दिसंबर 2026',
      dateEn: '19 Dec 2026',
      rating,
      photo: finalPhoto,
      photos: finalPhoto ? [finalPhoto] : [],
      shirtName: item.name,
      shirtNameEn: item.nameEn || item.name,
      sizeBought: item.size,
      fitText: fitTextHi,
      fitTextEn,
      comment: clean,
      commentEn: clean,
    };

    onSubmitReview(`${orderId}:${itemIndex}`, review);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2C241E]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.reviewModalTitle}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[460px] max-h-[90vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] overflow-hidden flex flex-col"
      >
        <div className="px-5 py-4 bg-white border-b border-[#E5DDD0] flex items-center justify-between gap-2 shrink-0">
          <h2 className="text-[18px] font-bold text-[#2C241E]">{t.reviewModalTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="w-11 h-11 rounded-full border border-[#E5DDD0] hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Shirt Preview */}
          <div className="flex items-center gap-3.5 bg-white border border-[#E5DDD0] rounded-2xl p-3">
            <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#F4F0EA] shrink-0 flex items-center justify-center">
              {img ? (
                <img
                  src={img}
                  alt={itemName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <Shirt className="w-6 h-6 text-[#9E4B23]/70" />
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-[14.5px] font-semibold text-[#2C241E] leading-snug">
                {itemName}
              </p>
              <p className="text-[12.5px] text-[#6A5B4E] flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-full border border-[#2C241E]/20 shrink-0"
                  style={{ backgroundColor: item.colorHex }}
                />
                <span>
                  {colorName} · {t.sizePrefix}: {item.size}
                </span>
              </p>
            </div>
          </div>

          {/* Star Selector */}
          <div className="space-y-2">
            <p className="text-[13.5px] font-semibold text-[#2C241E]">{t.ratingPrompt}</p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= rating;
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} / 5`}
                    aria-pressed={active}
                    onClick={() => {
                      setRating(star);
                      setError('');
                    }}
                    className="w-11 h-11 rounded-xl border border-[#E5DDD0] bg-white hover:bg-[#FAF3EA] flex items-center justify-center transition-colors"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        active
                          ? 'fill-[#B45B2A] stroke-[#B45B2A]'
                          : 'fill-transparent stroke-[#B8AA9B]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fit Feedback */}
          <div className="space-y-2">
            <p className="text-[13.5px] font-semibold text-[#2C241E]">{t.fitPrompt}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'tight', label: t.fitSlightlyTight },
                  { id: 'true', label: t.fitTrueToSize },
                  { id: 'relaxed', label: t.fitReviewRelaxed },
                ] as const
              ).map((opt) => {
                const active = fitChoice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFitChoice(opt.id)}
                    className={`min-h-[44px] px-2 rounded-xl border text-[12.5px] font-semibold leading-tight transition-colors ${
                      active
                        ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                        : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Review Text */}
          <div className="space-y-2">
            <label
              htmlFor="write-review-comment"
              className="block text-[13.5px] font-semibold text-[#2C241E]"
            >
              {t.reviewTextLabel}
            </label>
            <textarea
              id="write-review-comment"
              rows={3}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (error) setError('');
              }}
              placeholder={t.reviewTextPlaceholder}
              className="w-full p-3.5 rounded-xl border border-[#D8CBB8] bg-white text-[14px] text-[#2C241E] placeholder:text-[#9C8D7E] focus:outline-none focus:border-[#9E4B23] resize-none"
            />
            {error && <p className="text-[12.5px] font-medium text-[#9E4B23]">{error}</p>}
          </div>

          {/* Optional Customer Photo Upload */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13.5px] font-semibold text-[#2C241E]">{t.uploadPhotoBtn}</p>
              <span className="text-[11.5px] text-[#6A5B4E]">{t.uploadedPhotoHint}</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            {uploadedPhoto ? (
              <div className="relative inline-block">
                <img
                  src={uploadedPhoto}
                  alt=""
                  className="w-24 h-24 rounded-xl object-cover border border-[#D8CBB8] bg-white"
                />
                <button
                  type="button"
                  aria-label={t.removeAria}
                  onClick={() => setUploadedPhoto(null)}
                  className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#2C241E] text-[#FAF7F2] flex items-center justify-center shadow-xs"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[48px] px-4 rounded-xl border border-dashed border-[#C7B7A1] bg-white hover:bg-[#FAF3EA] text-[#2C241E] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ImagePlus className="w-4 h-4 text-[#9E4B23]" />
                <span>{t.uploadPhotoBtn}</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-[#E5DDD0] flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[#2C241E] text-[14px] font-semibold"
          >
            {t.closeBtn}
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14px] font-semibold"
          >
            {t.submitReviewBtn}
          </button>
        </div>
      </form>
    </div>
  );
};
