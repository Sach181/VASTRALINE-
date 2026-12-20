import React, { useMemo, useState } from 'react';
import { Check, Star } from 'lucide-react';
import { CUSTOMER_REVIEWS, CustomerReview, getThumbImage } from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';
import { LazyImage } from './LazyImage';

interface CustomerReviewsSectionProps {
  language: StoreLang;
  reviews?: CustomerReview[];
}

export const CustomerReviewsSection: React.FC<CustomerReviewsSectionProps> = React.memo(
  ({ language, reviews }) => {
    const t = STORE_STRINGS[language];
    const [filterKey, setFilterKey] = useState<'all' | 'photos' | 'M' | 'L' | 'XL'>('all');

    const sourceReviews = reviews && reviews.length > 0 ? reviews : CUSTOMER_REVIEWS;

    const filteredReviews = useMemo(() => {
      return sourceReviews.filter((rev) => {
        if (filterKey === 'photos')
          return Boolean(rev.photo || (rev.photos && rev.photos.length > 0));
        if (filterKey === 'M' || filterKey === 'L' || filterKey === 'XL') {
          return rev.sizeBought === filterKey;
        }
        return true;
      });
    }, [sourceReviews, filterKey]);

    const filterChips: Array<{ id: 'all' | 'photos' | 'M' | 'L' | 'XL'; label: string }> = [
      { id: 'all', label: t.filterAll },
      { id: 'photos', label: t.filterWithPhotos },
      { id: 'M', label: `${t.sizePrefix} M` },
      { id: 'L', label: `${t.sizePrefix} L` },
      { id: 'XL', label: `${t.sizePrefix} XL` },
    ];

    return (
      <section
        aria-labelledby="customer-reviews-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9 w-full max-w-full min-w-0"
      >
        <div className="flex items-end justify-between gap-2 mb-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#9E4B23] mb-0.5">{t.reviewsKicker}</p>
            <h2
              id="customer-reviews-heading"
              className="text-[21px] sm:text-[26px] font-bold text-[#2C241E] leading-tight"
            >
              {t.reviewsHeading}
            </h2>
          </div>
          <span className="text-[11.5px] font-medium text-[#6A5B4E] whitespace-nowrap sm:hidden">
            {t.swipeHint} →
          </span>
        </div>

        {/* Smart Review Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar horizontal-rail pb-2.5 mb-1">
          {filterChips.map((chip) => {
            const active = filterKey === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterKey(chip.id)}
                className={`min-h-[36px] px-3.5 rounded-full border text-[12.5px] font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                    : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {filteredReviews.length === 0 ? (
          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-6 text-center text-[13.5px] text-[#6A5B4E]">
            {t.noReviewsYetMsg}
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto no-scrollbar horizontal-rail pb-2">
            {filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className="w-[66vw] min-w-[238px] max-w-[290px] sm:w-[295px] shrink-0 bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#F4F0EA] overflow-hidden relative">
                  <LazyImage
                    src={getThumbImage(rev.photo)}
                    alt={language === 'hi' ? rev.name : rev.nameEn}
                  />
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#4E5A3C] bg-white/95 border border-[#CDD4BA] px-2 py-0.5 rounded-full whitespace-nowrap">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                    <span>{t.verifiedByBuyerTag}</span>
                  </span>
                </div>

                <div className="p-3.5 flex flex-col flex-1 gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 text-[#B45B2A]"
                      aria-label={`${rev.rating} / 5`}
                    >
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#B45B2A] stroke-[#B45B2A]" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#6A5B4E] truncate">
                      {language === 'hi' ? rev.date || rev.city : rev.dateEn || rev.cityEn}
                    </span>
                  </div>

                  <p className="text-[13px] text-[#2C241E] leading-relaxed line-clamp-3 flex-1">
                    “{language === 'hi' ? rev.comment : rev.commentEn}”
                  </p>

                  <div className="space-y-1.5 pt-2 border-t border-[#F0EAE0]">
                    <p className="text-[12px] font-semibold text-[#2C241E]">
                      {language === 'hi'
                        ? rev.partialName || rev.name
                        : rev.partialNameEn || rev.nameEn}
                    </p>
                    <p className="inline-block text-[11px] font-medium text-[#6A5B4E] bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg px-2 py-1 leading-tight">
                      {t.purchasedTagLabel}:{' '}
                      <span className="text-[#2C241E] font-semibold">
                        {language === 'hi' ? rev.shirtName : rev.shirtNameEn} · {t.sizePrefix}{' '}
                        {rev.sizeBought}
                      </span>
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }
);
