import React, { useState } from 'react';
import { Ruler } from 'lucide-react';
import { SIZE_CHART_ROWS, ShirtSize } from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';

interface SizeGuideCardProps {
  language: StoreLang;
  onApplyRecommendedSize: (size: ShirtSize) => void;
  compact?: boolean;
}

const CHEST_OPTIONS = [38, 40, 42, 44, 46] as const;

export const SizeGuideCard: React.FC<SizeGuideCardProps> = ({
  language,
  onApplyRecommendedSize,
  compact = false,
}) => {
  const t = STORE_STRINGS[language];
  const [chest, setChest] = useState<number>(40);
  const [fitPref, setFitPref] = useState<'slim' | 'regular' | 'relaxed'>('regular');

  const computeRecommended = (): ShirtSize => {
    const baseIdx = CHEST_OPTIONS.indexOf(chest as (typeof CHEST_OPTIONS)[number]);
    const offset = fitPref === 'relaxed' ? 1 : 0;
    const finalIdx = Math.max(0, Math.min(SIZE_CHART_ROWS.length - 1, baseIdx + offset));
    return SIZE_CHART_ROWS[finalIdx].size;
  };

  const recommended = computeRecommended();

  return (
    <div
      className={`bg-white border border-[#E5DDD0] rounded-2xl ${
        compact ? 'p-4 space-y-4' : 'p-5 sm:p-7 space-y-6'
      }`}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-[#9E4B23]">
          <Ruler className="w-4 h-4 shrink-0" />
          <p className="text-[12.5px] font-semibold">{t.sizeGuideKicker}</p>
        </div>
        <h3
          className={`${
            compact ? 'text-[17px]' : 'text-[22px] sm:text-[26px]'
          } font-bold text-[#2C241E] leading-tight`}
        >
          {t.sizeGuideHeading}
        </h3>
        <p className="text-[13.5px] text-[#6A5B4E]">{t.sizeGuideSub}</p>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'gap-4' : 'md:grid-cols-2 gap-6'}`}>
        {/* Interactive Fit Finder */}
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[#2C241E]">{t.chestLabel}</p>
            <div className="flex flex-wrap gap-2">
              {CHEST_OPTIONS.map((val) => {
                const active = chest === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setChest(val)}
                    aria-pressed={active}
                    className={`min-w-[48px] min-h-[42px] px-3 rounded-xl border text-[13.5px] font-semibold tabular-nums transition-colors ${
                      active
                        ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                        : 'bg-[#FAF7F2] text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                    }`}
                  >
                    {val}"
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[#2C241E]">{t.fitPrefLabel}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'slim', label: t.fitSlim },
                  { id: 'regular', label: t.fitRegular },
                  { id: 'relaxed', label: t.fitRelaxed },
                ] as const
              ).map((opt) => {
                const active = fitPref === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFitPref(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[42px] px-2 rounded-xl border text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#9E4B23] text-white border-[#9E4B23]'
                        : 'bg-[#FAF7F2] text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] text-[#6A5B4E]">{t.recommendedLabel}</p>
              <p className="text-[22px] font-bold text-[#2C241E] leading-tight tabular-nums">
                {recommended}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onApplyRecommendedSize(recommended)}
              className="min-h-[42px] px-4 rounded-xl bg-[#2C241E] hover:bg-[#41362D] text-[#FAF7F2] text-[13px] font-semibold whitespace-nowrap transition-colors"
            >
              {t.applySizeBtn}
            </button>
          </div>
        </div>

        {/* Clean Size Chart Table */}
        <div className="space-y-2">
          <p className="text-[13px] font-semibold text-[#2C241E]">{t.sizeChartHeading}</p>
          <div className="overflow-x-auto max-w-full border border-[#E5DDD0] rounded-xl">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F3EEE6] text-[#2C241E] border-b border-[#E5DDD0]">
                  <th className="py-2.5 px-3 font-semibold">{t.colSize}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.colChest}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.colWaist}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.colLength}</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART_ROWS.map((row) => {
                  const highlight = row.size === recommended;
                  return (
                    <tr
                      key={row.size}
                      className={`border-b border-[#F0EAE0] last:border-b-0 tabular-nums ${
                        highlight ? 'bg-[#FAF3EA] font-semibold text-[#2C241E]' : 'text-[#6A5B4E]'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-semibold text-[#2C241E]">{row.size}</td>
                      <td className="py-2.5 px-3">{row.chest}"</td>
                      <td className="py-2.5 px-3">{row.waist}"</td>
                      <td className="py-2.5 px-3">{row.length}"</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
