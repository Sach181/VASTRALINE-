import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Check, Mic, MicOff, Search, SlidersHorizontal, X } from 'lucide-react';
import { ALL_SIZES, ShirtItem, ShirtSize, translateSearchTerm } from '../data/shirts';
import { STORE_STRINGS, StoreLang } from '../i18n/storeStrings';
import { ShirtCard } from './ShirtCard';
import { useTapGuard } from '../utils/tapGuard';

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: { readonly transcript: string };
}

interface SpeechRecognitionEventLike {
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export type SortOption = 'popular' | 'price-low' | 'price-high' | 'newest';
export type PriceRangeOption = 'all' | 'under999' | '1000to1199' | '1200plus';

interface SearchTabViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  recentSearches: string[];
  onSaveRecent: (term: string) => void;
  onClearRecent: () => void;
  catalog: ShirtItem[];
  language: StoreLang;
  swatchByShirt: Record<string, string>;
  onSelectSwatch: (shirtId: string, swatchId: string) => void;
  sizeByShirt: Record<string, ShirtSize>;
  onSelectCardSize: (shirtId: string, size: ShirtSize) => void;
  wishlistIds: string[];
  onToggleWishlist: (shirtId: string) => void;
  getEffectiveSize: (shirt: ShirtItem) => ShirtSize;
  getEntryQty: (shirtId: string, swatchId: string, size: ShirtSize) => number;
  cartFull: boolean;
  onAddToCart: (shirtId: string, swatchId: string, size: ShirtSize) => void;
  onUpdateQty: (shirtId: string, swatchId: string, size: ShirtSize, delta: number) => void;
  onOpenDetail: (shirt: ShirtItem) => void;
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

export const SearchTabView: React.FC<SearchTabViewProps> = ({
  query,
  onQueryChange,
  recentSearches,
  onSaveRecent,
  onClearRecent,
  catalog,
  language,
  swatchByShirt,
  onSelectSwatch,
  sizeByShirt,
  onSelectCardSize,
  wishlistIds,
  onToggleWishlist,
  getEffectiveSize,
  getEntryQty,
  cartFull,
  onAddToCart,
  onUpdateQty,
  onOpenDetail,
  onRegisterBackHandler,
}) => {
  const t = STORE_STRINGS[language];
  const tap = useTapGuard();

  const [inputValue, setInputValue] = useState(query);
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [selectedSizes, setSelectedSizes] = useState<ShirtSize[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setInputValue(query);
    setDebouncedQuery(query);
  }, [query]);

  useEffect(() => {
    onRegisterBackHandler?.(() => {
      if (filterOpen) {
        setFilterOpen(false);
        return true;
      }
      if (sortOpen) {
        setSortOpen(false);
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler?.(null);
  }, [filterOpen, sortOpen, onRegisterBackHandler]);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleInputChange = (val: string) => {
    setInputValue(val);
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      setDebouncedQuery(val);
      onQueryChange(val);
      debounceRef.current = null;
    }, 300);
  };

  const applyImmediateSearch = (val: string) => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    setInputValue(val);
    setDebouncedQuery(val);
    onQueryChange(val);
  };

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors on unmount
      }
    };
  }, []);

  const handleToggleVoiceSearch = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      setVoiceError(t.voiceUnsupported);
      return;
    }

    setVoiceError(null);
    const recognition = new RecognitionCtor();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript?.trim() || '';
      if (spoken) {
        applyImmediateSearch(spoken);
        onSaveRecent(spoken);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError(t.voiceUnsupported);
    }
  };

  const fabricOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of catalog) {
      map.set(s.fabricEn, language === 'hi' ? s.fabric : s.fabricEn);
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [catalog, language]);

  const colorOptions = useMemo(() => {
    const map = new Map<string, { label: string; hex: string }>();
    for (const s of catalog) {
      for (const sw of s.swatches) {
        if (!map.has(sw.id)) {
          map.set(sw.id, { label: language === 'hi' ? sw.label : sw.labelEn, hex: sw.hex });
        }
      }
    }
    return Array.from(map.entries()).map(([id, meta]) => ({ id, ...meta }));
  }, [catalog, language]);

  const activeFilterCount =
    selectedSizes.length +
    selectedFabrics.length +
    selectedColors.length +
    (priceRange !== 'all' ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedSizes([]);
    setSelectedFabrics([]);
    setSelectedColors([]);
    setPriceRange('all');
    applyImmediateSearch('');
  };

  const handleIncrementCard = useRef(
    (shirtId: string, swatchId: string, size: ShirtSize) => onUpdateQty(shirtId, swatchId, size, 1)
  );
  handleIncrementCard.current = (shirtId: string, swatchId: string, size: ShirtSize) =>
    onUpdateQty(shirtId, swatchId, size, 1);

  const handleDecrementCard = useRef(
    (shirtId: string, swatchId: string, size: ShirtSize) => onUpdateQty(shirtId, swatchId, size, -1)
  );
  handleDecrementCard.current = (shirtId: string, swatchId: string, size: ShirtSize) =>
    onUpdateQty(shirtId, swatchId, size, -1);

  const results = useMemo(() => {
    const clean = debouncedQuery.trim().toLowerCase();
    const filtered = catalog.filter((shirt) => {
      if (clean) {
        const swatchText = shirt.swatches
          .map((sw) => `${sw.label} ${sw.labelEn}`)
          .join(' ')
          .toLowerCase();
        const haystack = `${shirt.name} ${shirt.nameEn} ${shirt.fabric} ${shirt.fabricEn} ${shirt.fit} ${shirt.fitEn} ${shirt.shortLine} ${shirt.shortLineEn} ${swatchText}`.toLowerCase();
        if (!haystack.includes(clean)) return false;
      }

      if (
        selectedSizes.length > 0 &&
        !selectedSizes.some((sz) => shirt.sizes.includes(sz))
      ) {
        return false;
      }

      if (selectedFabrics.length > 0 && !selectedFabrics.includes(shirt.fabricEn)) {
        return false;
      }

      if (
        selectedColors.length > 0 &&
        !shirt.swatches.some((sw) => selectedColors.includes(sw.id))
      ) {
        return false;
      }

      if (priceRange === 'under999' && shirt.price > 999) return false;
      if (priceRange === '1000to1199' && (shirt.price < 1000 || shirt.price > 1199)) return false;
      if (priceRange === '1200plus' && shirt.price < 1200) return false;

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'newest') return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
      return b.popularity - a.popularity;
    });
  }, [catalog, debouncedQuery, selectedSizes, selectedFabrics, selectedColors, priceRange, sortBy]);

  const sortOptions: Array<{ id: SortOption; label: string; shortLabel: string }> = [
    { id: 'popular', label: t.sortPopular, shortLabel: t.sortPopularShort },
    { id: 'price-low', label: t.sortPriceLow, shortLabel: t.sortPriceLowShort },
    { id: 'price-high', label: t.sortPriceHigh, shortLabel: t.sortPriceHighShort },
    { id: 'newest', label: t.sortNewest, shortLabel: t.sortNewestShort },
  ];

  const uniqueRecentSearches = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const term of recentSearches) {
      const displayTerm = translateSearchTerm(term, language);
      const canonical = translateSearchTerm(term, 'en').trim().toLowerCase();
      if (!canonical || seen.has(canonical)) continue;
      seen.add(canonical);
      out.push(displayTerm);
    }
    return out;
  }, [recentSearches, language]);

  const priceOptions: Array<{ id: PriceRangeOption; label: string }> = [
    { id: 'all', label: t.priceAll },
    { id: 'under999', label: t.priceUnder999 },
    { id: '1000to1199', label: t.price1000to1199 },
    { id: '1200plus', label: t.price1200Plus },
  ];

  const toggleItem = <T extends string>(list: T[], val: T, setter: (v: T[]) => void) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-10 space-y-4 w-full max-w-full">
      <div className="space-y-3">
        <h1 className="text-[22px] sm:text-[26px] font-bold text-[#2C241E]">{t.searchTitle}</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (inputValue.trim()) {
              applyImmediateSearch(inputValue.trim());
              onSaveRecent(inputValue.trim());
            }
          }}
          className="relative"
        >
          <Search className="w-5 h-5 text-[#6A5B4E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full min-h-[48px] pl-12 pr-24 rounded-2xl border border-[#D8CBB8] bg-white text-[14.5px] text-[#2C241E] placeholder:text-[#8C7C6E] focus:outline-none focus:border-[#9E4B23]"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {inputValue && (
              <button
                type="button"
                onClick={() => applyImmediateSearch('')}
                aria-label={t.clearBtn}
                className="w-9 h-9 rounded-full hover:bg-[#F3EEE6] flex items-center justify-center text-[#6A5B4E]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleVoiceSearch}
              aria-label={t.voiceSearchAria}
              aria-pressed={isListening}
              className={`w-9 h-9 rounded-full flex items-center justify-center ${
                isListening
                  ? 'bg-[#9E4B23] text-white'
                  : 'bg-[#F3EEE6] hover:bg-[#E5DDD0] text-[#2C241E]'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
        </form>

        {isListening && (
          <p
            role="status"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FBF1EB] border border-[#E7C8B5] text-[12.5px] font-semibold text-[#9E4B23]"
          >
            <span className="w-2 h-2 rounded-full bg-[#9E4B23]" />
            <span>{t.voiceListening}</span>
          </p>
        )}

        {voiceError && (
          <p role="alert" className="text-[12.5px] font-medium text-[#7A4239]">
            {voiceError}
          </p>
        )}

        {/* Quick Search Tags */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar horizontal-rail pb-0.5 max-w-full">
          {t.quickTags.map((tag) => {
            const active = inputValue.trim().toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onPointerDown={tap.onPointerDown}
                onPointerMove={tap.onPointerMove}
                onPointerCancel={tap.onPointerCancel}
                onClick={tap.guardClick(() => {
                  applyImmediateSearch(tag);
                  onSaveRecent(tag);
                })}
                className={`min-h-[38px] px-4 rounded-full border text-[13px] font-medium whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                    : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* Recent Searches (deduplicated) */}
        {uniqueRecentSearches.length > 0 && !inputValue.trim() && (
          <div className="pt-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12.5px] font-medium text-[#6A5B4E]">{t.recentSearches}</p>
              <button
                type="button"
                onClick={onClearRecent}
                className="text-[12px] font-medium text-[#9E4B23] hover:underline"
              >
                {t.clearBtn}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {uniqueRecentSearches.map((displayTerm) => (
                <button
                  key={displayTerm}
                  type="button"
                  onClick={() => applyImmediateSearch(displayTerm)}
                  className="min-h-[36px] px-3.5 rounded-xl bg-[#F3EEE6] hover:bg-[#E5DDD0] text-[#2C241E] text-[12.5px] font-medium"
                >
                  {displayTerm}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Sort & Filter Bar */}
      <div className="sticky top-14 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-[#FAF7F2] border-y border-[#E5DDD0]">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setSortOpen(true)}
            className="min-h-[44px] px-3 rounded-xl border border-[#D8CBB8] bg-white hover:bg-[#F3EEE6] text-[#2C241E] text-[13px] sm:text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap overflow-hidden"
          >
            <ArrowUpDown className="w-4 h-4 text-[#9E4B23] shrink-0" />
            <span className="truncate">
              {t.sortBtn}:{' '}
              <span className="font-normal text-[#6A5B4E]">
                {sortOptions.find((o) => o.id === sortBy)?.shortLabel}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              activeFilterCount > 0
                ? 'border-[#9E4B23] bg-[#FBF1EB] text-[#9E4B23]'
                : 'border-[#D8CBB8] bg-white hover:bg-[#F3EEE6] text-[#2C241E]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>
              {t.filterBtn}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-[13px] text-[#6A5B4E]">
        <span className="tabular-nums">{t.shirtsAvailable(results.length)}</span>
        {(debouncedQuery.trim() || activeFilterCount > 0) && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[#9E4B23] font-semibold hover:underline"
          >
            {t.clearFiltersBtn}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-8 text-center space-y-4">
          <p className="text-[15px] text-[#6A5B4E]">{t.noSearchResults}</p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="min-h-[44px] px-6 rounded-xl bg-[#2C241E] text-[#FAF7F2] text-[14px] font-semibold"
          >
            {t.searchResetBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[370px]:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {results.map((shirt) => {
            const activeSwatchId = swatchByShirt[shirt.id] ?? shirt.swatches[0].id;
            const activeSwatch =
              shirt.swatches.find((sw) => sw.id === activeSwatchId) ?? shirt.swatches[0];
            const effectiveSize = sizeByShirt[shirt.id] ?? getEffectiveSize(shirt);
            const qty = getEntryQty(shirt.id, activeSwatch.id, effectiveSize);

            return (
              <ShirtCard
                key={shirt.id}
                shirt={shirt}
                language={language}
                selectedSwatch={activeSwatch}
                selectedSize={effectiveSize}
                onSelectSize={onSelectCardSize}
                isWishlisted={wishlistIds.includes(shirt.id)}
                onToggleWishlist={onToggleWishlist}
                quantityInCart={qty}
                cartFull={cartFull}
                onSelectSwatch={onSelectSwatch}
                onAdd={onAddToCart}
                onIncrement={handleIncrementCard.current}
                onDecrement={handleDecrementCard.current}
                onOpenDetail={onOpenDetail}
              />
            );
          })}
        </div>
      )}

      {/* Sort Bottom Sheet */}
      {sortOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2C241E]/50 flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.sortTitle}
          onClick={() => setSortOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[380px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] overflow-hidden"
          >
            <div className="px-5 py-4 bg-white border-b border-[#E5DDD0] flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-[#2C241E]">{t.sortTitle}</h2>
              <button
                type="button"
                onClick={() => setSortOpen(false)}
                aria-label={t.closeAria}
                className="w-10 h-10 rounded-full border border-[#E5DDD0] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-1">
              {sortOptions.map((opt) => {
                const active = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setSortOpen(false);
                    }}
                    className={`w-full min-h-[48px] px-4 rounded-xl flex items-center justify-between text-[14.5px] font-medium transition-colors ${
                      active
                        ? 'bg-[#FBF1EB] text-[#9E4B23] font-semibold'
                        : 'text-[#2C241E] hover:bg-[#EFE8DC]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Check className="w-4 h-4 stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Filter Bottom Sheet */}
      {filterOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2C241E]/50 flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.filterTitle}
          onClick={() => setFilterOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[460px] max-h-[86vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 bg-white border-b border-[#E5DDD0] flex items-center justify-between shrink-0">
              <h2 className="text-[17px] font-bold text-[#2C241E]">{t.filterTitle}</h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label={t.closeAria}
                className="w-10 h-10 rounded-full border border-[#E5DDD0] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Size */}
              <div className="space-y-2">
                <p className="text-[13.5px] font-bold text-[#2C241E]">{t.filterSize}</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map((sz) => {
                    const active = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleItem(selectedSizes, sz, setSelectedSizes)}
                        className={`min-w-[50px] min-h-[42px] px-3 rounded-xl border text-[13.5px] font-semibold ${
                          active
                            ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                            : 'bg-white text-[#2C241E] border-[#D8CBB8]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fabric */}
              <div className="space-y-2">
                <p className="text-[13.5px] font-bold text-[#2C241E]">{t.filterFabric}</p>
                <div className="flex flex-wrap gap-2">
                  {fabricOptions.map((fab) => {
                    const active = selectedFabrics.includes(fab.id);
                    return (
                      <button
                        key={fab.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleItem(selectedFabrics, fab.id, setSelectedFabrics)}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-[13px] font-semibold ${
                          active
                            ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                            : 'bg-white text-[#2C241E] border-[#D8CBB8]'
                        }`}
                      >
                        {fab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color */}
              <div className="space-y-2">
                <p className="text-[13.5px] font-bold text-[#2C241E]">{t.filterColor}</p>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((col) => {
                    const active = selectedColors.includes(col.id);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleItem(selectedColors, col.id, setSelectedColors)}
                        className={`min-h-[40px] px-3 rounded-xl border text-[12.5px] font-semibold inline-flex items-center gap-2 ${
                          active
                            ? 'bg-[#FBF1EB] border-[#9E4B23] text-[#9E4B23]'
                            : 'bg-white border-[#D8CBB8] text-[#2C241E]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-[#2C241E]/20 shrink-0"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span>{col.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-2">
                <p className="text-[13.5px] font-bold text-[#2C241E]">{t.filterPrice}</p>
                <div className="flex flex-wrap gap-2">
                  {priceOptions.map((opt) => {
                    const active = priceRange === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPriceRange(opt.id)}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-[13px] font-semibold ${
                          active
                            ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                            : 'bg-white text-[#2C241E] border-[#D8CBB8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-[#E5DDD0] flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={clearAllFilters}
                className="min-h-[46px] px-5 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] text-[#2C241E] text-[13.5px] font-semibold"
              >
                {t.clearFiltersBtn}
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#9E4B23] hover:bg-[#833D1B] text-white text-[14px] font-semibold"
              >
                {t.applyFiltersBtn} ({results.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
