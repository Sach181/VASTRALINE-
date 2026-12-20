import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import {
  ALL_SIZES,
  BEST_SELLER_IDS,
  CATEGORY_TILES,
  CUSTOMER_REVIEWS,
  CustomerReview,
  DEAL_SHIRT_IDS,
  DEFAULT_STORE_HOME_PINCODE,
  HERO_BANNER_IMAGE,
  INITIAL_ORDER_HISTORY,
  MAX_CART_QTY,
  PlacedShirtOrder,
  PlacedShirtOrderItem,
  SHIRTS_CATALOG,
  ShirtCartEntry,
  ShirtItem,
  ShirtSize,
  StoreProfile,
  formatRupee,
  getLocalizedProfileName,
  getShirtText,
  getThumbImage,
  translateSearchTerm,
} from './data/shirts';
import { STORE_STRINGS, StoreLang } from './i18n/storeStrings';
import { ShirtCard } from './components/ShirtCard';
import type { JourneyStep } from './components/OrderJourney';
import { BottomTabBar, MainTab } from './components/BottomTabBar';
import type { SavedAddress } from './components/AccountTabView';
import { CustomerReviewsSection } from './components/CustomerReviewsSection';
import { DealsOfTheDay } from './components/DealsOfTheDay';
import { LazyImage } from './components/LazyImage';
import { useTapGuard } from './utils/tapGuard';
import {
  clearGuestCartAndWishlist,
  fetchBackendUserState,
  loadLocalAddresses,
  loadLocalCart,
  loadLocalLanguage,
  loadLocalOrders,
  loadLocalProfile,
  loadLocalRewards,
  loadLocalWishlist,
  mergeCartLists,
  mergeGuestWithBackend,
  mergeWishlistLists,
  normalizePhoneId,
  saveLocalAddresses,
  saveLocalCart,
  saveLocalLanguage,
  saveLocalOrders,
  saveLocalProfile,
  saveLocalRewards,
  saveLocalWishlist,
  syncBackendUserState,
} from './services/persistenceService';

const OrderJourney = lazy(() =>
  import('./components/OrderJourney').then((m) => ({ default: m.OrderJourney }))
);
const ShirtDetailSheet = lazy(() =>
  import('./components/ShirtDetailSheet').then((m) => ({ default: m.ShirtDetailSheet }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const SearchTabView = lazy(() =>
  import('./components/SearchTabView').then((m) => ({ default: m.SearchTabView }))
);
const AccountTabView = lazy(() =>
  import('./components/AccountTabView').then((m) => ({ default: m.AccountTabView }))
);
const SizeGuideCard = lazy(() =>
  import('./components/SizeGuideCard').then((m) => ({ default: m.SizeGuideCard }))
);
const MyOrdersView = lazy(() =>
  import('./components/MyOrdersView').then((m) => ({ default: m.MyOrdersView }))
);
const WriteReviewSheet = lazy(() =>
  import('./components/WriteReviewSheet').then((m) => ({ default: m.WriteReviewSheet }))
);
const ReturnPolicyModal = lazy(() =>
  import('./components/ReturnPolicyModal').then((m) => ({ default: m.ReturnPolicyModal }))
);
const WishlistView = lazy(() =>
  import('./components/WishlistView').then((m) => ({ default: m.WishlistView }))
);

function dedupeSearchTerms(terms: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const term of terms) {
    const clean = term.trim();
    if (!clean) continue;
    const key = translateSearchTerm(clean, 'en').trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

export default function App() {
  const [language, setLanguage] = useState<StoreLang>(() => loadLocalLanguage());
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<ShirtSize | 'ALL'>('ALL');
  const [profile, setProfile] = useState<StoreProfile>(() => loadLocalProfile());
  const initialUserId = normalizePhoneId(profile.phone);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadLocalWishlist(initialUserId)
  );
  const [swatchByShirt, setSwatchByShirt] = useState<Record<string, string>>(() =>
    Object.fromEntries(SHIRTS_CATALOG.map((s) => [s.id, s.swatches[0].id]))
  );
  const [sizeByShirt, setSizeByShirt] = useState<Record<string, ShirtSize>>(() =>
    Object.fromEntries(
      SHIRTS_CATALOG.map((s) => [s.id, s.sizes.includes('M') ? 'M' : s.sizes[0]])
    )
  );
  const [cart, setCart] = useState<ShirtCartEntry[]>(() => loadLocalCart(initialUserId));
  const [orders, setOrders] = useState<PlacedShirtOrder[]>(() => loadLocalOrders());
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    dedupeSearchTerms(['चेक', 'ऑलिव', 'लिनेन', 'कॉटन'])
  );
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() =>
    loadLocalAddresses(INITIAL_ORDER_HISTORY)
  );

  const [activeStep, setActiveStep] = useState<JourneyStep>(1);
  const [ordersMode, setOrdersMode] = useState<'history' | 'checkout'>('history');
  const [lastOrder, setLastOrder] = useState<PlacedShirtOrder | null>(null);
  const [detailShirt, setDetailShirt] = useState<ShirtItem | null>(null);
  const [detailInitialSize, setDetailInitialSize] = useState<ShirtSize | null>(null);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [initialTrackingOrderId, setInitialTrackingOrderId] = useState<string | null>(null);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>('FIRST10');
  const [pincode, setPincode] = useState<string>('');
  const [lastSelectedSize, setLastSelectedSize] = useState<ShirtSize | null>(null);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [userReviews, setUserReviews] = useState<CustomerReview[]>([]);
  const [reviewedKeys, setReviewedKeys] = useState<Record<string, boolean>>({});
  const [reviewTarget, setReviewTarget] = useState<{
    orderId: string;
    itemIndex: number;
    item: PlacedShirtOrderItem;
  } | null>(null);
  const [rewardPoints, setRewardPoints] = useState<number>(() => loadLocalRewards());
  const [adminMode, setAdminMode] = useState<boolean>(false);
  const [storeHomePincode, setStoreHomePincode] = useState<string>(DEFAULT_STORE_HOME_PINCODE);
  const [placedOrderBanner, setPlacedOrderBanner] = useState<{ orderId: string } | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [showLimitNote, setShowLimitNote] = useState(false);
  const limitTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const activeUserId = normalizePhoneId(profile.phone);
  const prevSyncedUserIdRef = useRef<string | null>(initialUserId);
  const skipNextBackendSyncRef = useRef<boolean>(false);
  const lastLocalMutationAtRef = useRef<number>(0);
  const backendSyncTimerRef = useRef<number | null>(null);
  const lastResumeFetchAtRef = useRef<number>(0);

  const t = STORE_STRINGS[language];
  const tap = useTapGuard();

  const allReviews = useMemo(
    () => [...userReviews, ...CUSTOMER_REVIEWS],
    [userReviews]
  );

  const bestSellerShirts = useMemo(
    () =>
      BEST_SELLER_IDS.map((id) => SHIRTS_CATALOG.find((s) => s.id === id)).filter(
        (x): x is ShirtItem => Boolean(x)
      ),
    []
  );

  const dealShirts = useMemo(
    () =>
      DEAL_SHIRT_IDS.map((id) => SHIRTS_CATALOG.find((s) => s.id === id)).filter(
        (x): x is ShirtItem => Boolean(x)
      ),
    []
  );

  const wishlistShirts = useMemo(
    () =>
      wishlistIds
        .map((id) => SHIRTS_CATALOG.find((s) => s.id === id))
        .filter((x): x is ShirtItem => Boolean(x)),
    [wishlistIds]
  );

  const recentlyViewedShirts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => SHIRTS_CATALOG.find((s) => s.id === id))
        .filter((x): x is ShirtItem => Boolean(x)),
    [recentlyViewedIds]
  );

  useEffect(() => {
    document.documentElement.lang = language;
    saveLocalLanguage(language);
  }, [language]);

  useEffect(() => {
    saveLocalOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveLocalAddresses(savedAddresses);
  }, [savedAddresses]);

  useEffect(() => {
    saveLocalRewards(rewardPoints);
  }, [rewardPoints]);

  useEffect(() => {
    saveLocalProfile(profile);
  }, [profile]);

  useEffect(() => {
    return () => {
      if (limitTimerRef.current !== null) {
        window.clearTimeout(limitTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      if (backendSyncTimerRef.current !== null) {
        window.clearTimeout(backendSyncTimerRef.current);
      }
    };
  }, []);

  // PopScope-style Back Navigation Controller:
  // 1. Close topmost open modal/sheet/sub-screen if any
  // 2. Otherwise switch back to Home tab if on another tab
  // 3. Otherwise allow browser/app to exit naturally
  const detailBackHandlerRef = useRef<(() => boolean) | null>(null);
  const cartBackHandlerRef = useRef<(() => boolean) | null>(null);
  const searchBackHandlerRef = useRef<(() => boolean) | null>(null);
  const ordersBackHandlerRef = useRef<(() => boolean) | null>(null);
  const accountBackHandlerRef = useRef<(() => boolean) | null>(null);

  const registerDetailBack = useCallback((fn: (() => boolean) | null) => {
    detailBackHandlerRef.current = fn;
  }, []);
  const registerCartBack = useCallback((fn: (() => boolean) | null) => {
    cartBackHandlerRef.current = fn;
  }, []);
  const registerSearchBack = useCallback((fn: (() => boolean) | null) => {
    searchBackHandlerRef.current = fn;
  }, []);
  const registerOrdersBack = useCallback((fn: (() => boolean) | null) => {
    ordersBackHandlerRef.current = fn;
  }, []);
  const registerAccountBack = useCallback((fn: (() => boolean) | null) => {
    accountBackHandlerRef.current = fn;
  }, []);

  const hasBackTarget =
    Boolean(reviewTarget) ||
    policyOpen ||
    sizeGuideOpen ||
    aboutOpen ||
    cartDrawerOpen ||
    Boolean(detailShirt) ||
    wishlistOpen ||
    (activeTab === 'orders' && ordersMode === 'checkout') ||
    activeTab !== 'home';

  const sentinelActiveRef = useRef(false);
  const ignoringProgrammaticPopRef = useRef(false);
  const backStateRef = useRef({
    hasBackTarget,
    reviewTarget,
    policyOpen,
    sizeGuideOpen,
    aboutOpen,
    cartDrawerOpen,
    detailShirt,
    wishlistOpen,
    activeTab,
    ordersMode,
  });
  backStateRef.current = {
    hasBackTarget,
    reviewTarget,
    policyOpen,
    sizeGuideOpen,
    aboutOpen,
    cartDrawerOpen,
    detailShirt,
    wishlistOpen,
    activeTab,
    ordersMode,
  };

  useEffect(() => {
    const pushSentinel = () => {
      try {
        window.history.pushState({ vastraPopSentinel: true }, '');
        sentinelActiveRef.current = true;
      } catch {
        // ignore if history pushState is restricted
      }
    };

    const handlePopState = () => {
      if (ignoringProgrammaticPopRef.current) {
        ignoringProgrammaticPopRef.current = false;
        sentinelActiveRef.current = false;
        if (backStateRef.current.hasBackTarget) {
          pushSentinel();
        }
        return;
      }

      sentinelActiveRef.current = false;
      const st = backStateRef.current;

      // 1. navigator.canPop() -> close topmost open screen/overlay
      if (st.reviewTarget) {
        setReviewTarget(null);
        return;
      }
      if (st.policyOpen) {
        setPolicyOpen(false);
        return;
      }
      if (st.sizeGuideOpen) {
        setSizeGuideOpen(false);
        return;
      }
      if (st.aboutOpen) {
        setAboutOpen(false);
        return;
      }
      if (st.cartDrawerOpen) {
        if (!cartBackHandlerRef.current?.()) {
          setCartDrawerOpen(false);
        }
        return;
      }
      if (st.detailShirt) {
        if (!detailBackHandlerRef.current?.()) {
          setDetailShirt(null);
        }
        return;
      }
      if (st.wishlistOpen) {
        setWishlistOpen(false);
        return;
      }
      if (st.activeTab === 'orders' && st.ordersMode === 'checkout') {
        setOrdersMode('history');
        return;
      }
      if (st.activeTab === 'search' && searchBackHandlerRef.current?.()) {
        return;
      }
      if (st.activeTab === 'orders' && ordersBackHandlerRef.current?.()) {
        return;
      }
      if (st.activeTab === 'account' && accountBackHandlerRef.current?.()) {
        return;
      }

      // 2. else if (currentTab != 0) -> switch back to Home tab
      if (st.activeTab !== 'home') {
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      // 3. else -> no sentinel left, browser/app handles exit natively
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (hasBackTarget && !sentinelActiveRef.current) {
      try {
        window.history.pushState({ vastraPopSentinel: true }, '');
        sentinelActiveRef.current = true;
      } catch {
        // ignore if history pushState is restricted
      }
    } else if (!hasBackTarget && sentinelActiveRef.current) {
      const stateObj = window.history.state as { vastraPopSentinel?: boolean } | null;
      if (stateObj?.vastraPopSentinel) {
        ignoringProgrammaticPopRef.current = true;
        window.history.back();
      } else {
        sentinelActiveRef.current = false;
      }
    }
  }, [hasBackTarget]);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const triggerLimitNote = useCallback(() => {
    setShowLimitNote(true);
    if (limitTimerRef.current !== null) {
      window.clearTimeout(limitTimerRef.current);
    }
    limitTimerRef.current = window.setTimeout(() => {
      setShowLimitNote(false);
      limitTimerRef.current = null;
    }, 2600);
  }, []);

  const totalItems = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, entry) => {
        const shirt = SHIRTS_CATALOG.find((s) => s.id === entry.shirtId);
        return sum + (shirt ? shirt.price * entry.quantity : 0);
      }, 0),
    [cart]
  );

  const cartFull = totalItems >= MAX_CART_QTY;

  const visibleShirts = useMemo(() => {
    return SHIRTS_CATALOG.filter((s) => {
      const catMatch =
        selectedCategory === 'all' || s.categories.includes(selectedCategory);
      const sizeMatch =
        selectedSizeFilter === 'ALL' || s.sizes.includes(selectedSizeFilter);
      return catMatch && sizeMatch;
    });
  }, [selectedCategory, selectedSizeFilter]);

  const handleToggleWishlist = useCallback(
    (shirtId: string) => {
      lastLocalMutationAtRef.current = Date.now();
      setWishlistIds((prev) => {
        if (prev.includes(shirtId)) {
          return prev.filter((id) => id !== shirtId);
        }
        showToast(t.savedToWishlistToast);
        return [shirtId, ...prev];
      });
    },
    [showToast, t.savedToWishlistToast]
  );

  const handleSelectGlobalSize = (size: ShirtSize | 'ALL') => {
    setSelectedSizeFilter(size);
    if (size !== 'ALL') {
      setSizeByShirt((prev) => {
        const next = { ...prev };
        for (const shirt of SHIRTS_CATALOG) {
          if (shirt.sizes.includes(size)) {
            next[shirt.id] = size;
          }
        }
        return next;
      });
    }
  };

  const cartRef = useRef(cart);
  cartRef.current = cart;
  const wishlistRef = useRef(wishlistIds);
  wishlistRef.current = wishlistIds;
  const activeUserIdRef = useRef(activeUserId);
  activeUserIdRef.current = activeUserId;
  const totalItemsRef = useRef(totalItems);
  totalItemsRef.current = totalItems;
  const lastSelectedSizeRef = useRef(lastSelectedSize);
  lastSelectedSizeRef.current = lastSelectedSize;
  const tRef = useRef(t);
  tRef.current = t;

  // Persist cart & wishlist to localStorage and sync with backend when logged in
  useEffect(() => {
    if (prevSyncedUserIdRef.current !== activeUserId) {
      return;
    }

    saveLocalCart(activeUserId, cart);
    saveLocalWishlist(activeUserId, wishlistIds);

    if (skipNextBackendSyncRef.current) {
      skipNextBackendSyncRef.current = false;
      return;
    }

    if (!activeUserId) return;

    if (backendSyncTimerRef.current !== null) {
      window.clearTimeout(backendSyncTimerRef.current);
    }
    const targetUserId = activeUserId;
    const cartSnapshot = cart;
    const wishSnapshot = wishlistIds;
    backendSyncTimerRef.current = window.setTimeout(() => {
      backendSyncTimerRef.current = null;
      syncBackendUserState(targetUserId, cartSnapshot, wishSnapshot);
    }, 220);
  }, [cart, wishlistIds, activeUserId]);

  // Load & sync cart + wishlist on app start, app resume (visibility/focus/pageshow), and multi-tab storage updates
  useEffect(() => {
    let cancelled = false;

    const refreshStateOnStartOrResume = async (force: boolean) => {
      const now = Date.now();
      if (!force && now - lastResumeFetchAtRef.current < 1500) {
        return;
      }
      lastResumeFetchAtRef.current = now;

      const userId = activeUserIdRef.current;
      const localCart = loadLocalCart(userId);
      const localWish = loadLocalWishlist(userId);

      // Keep UI synced with localStorage if no brand-new local mutation is in flight
      if (!force && now - lastLocalMutationAtRef.current > 1500) {
        if (JSON.stringify(localCart) !== JSON.stringify(cartRef.current)) {
          skipNextBackendSyncRef.current = true;
          setCart(localCart);
        }
        if (JSON.stringify(localWish) !== JSON.stringify(wishlistRef.current)) {
          skipNextBackendSyncRef.current = true;
          setWishlistIds(localWish);
        }
      }

      if (!userId) return;

      const remote = await fetchBackendUserState(userId);
      if (cancelled || !remote || activeUserIdRef.current !== userId) return;

      if (remote.updatedAt > 0) {
        // Only apply remote state if user hasn't mutated locally while fetch was running
        if (Date.now() - lastLocalMutationAtRef.current > 1500) {
          saveLocalCart(userId, remote.cart);
          saveLocalWishlist(userId, remote.wishlistIds);
          if (JSON.stringify(remote.cart) !== JSON.stringify(cartRef.current)) {
            skipNextBackendSyncRef.current = true;
            setCart(remote.cart);
          }
          if (JSON.stringify(remote.wishlistIds) !== JSON.stringify(wishlistRef.current)) {
            skipNextBackendSyncRef.current = true;
            setWishlistIds(remote.wishlistIds);
          }
        }
      } else if (localCart.length > 0 || localWish.length > 0) {
        await syncBackendUserState(userId, localCart, localWish);
      }
    };

    refreshStateOnStartOrResume(true);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshStateOnStartOrResume(false);
      }
    };
    const onResume = () => refreshStateOnStartOrResume(false);
    const onStorage = () => {
      const userId = activeUserIdRef.current;
      const latestCart = loadLocalCart(userId);
      const latestWish = loadLocalWishlist(userId);
      skipNextBackendSyncRef.current = true;
      setCart(latestCart);
      setWishlistIds(latestWish);
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onResume);
    window.addEventListener('pageshow', onResume);
    window.addEventListener('storage', onStorage);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onResume);
      window.removeEventListener('pageshow', onResume);
      window.removeEventListener('storage', onStorage);
    };
  }, [activeUserId]);

  const getEffectiveSize = (shirt: ShirtItem): ShirtSize => {
    const picked = sizeByShirt[shirt.id];
    if (picked && shirt.sizes.includes(picked)) return picked;
    if (selectedSizeFilter !== 'ALL' && shirt.sizes.includes(selectedSizeFilter)) {
      return selectedSizeFilter;
    }
    return shirt.sizes.includes('M') ? 'M' : shirt.sizes[0];
  };

  const getEntryQty = useCallback(
    (shirtId: string, swatchId: string, size: ShirtSize): number =>
      cart.find(
        (e) => e.shirtId === shirtId && e.swatchId === swatchId && e.size === size
      )?.quantity ?? 0,
    [cart]
  );

  const handleSelectCardSwatch = useCallback((shirtId: string, swatchId: string) => {
    setSwatchByShirt((prev) =>
      prev[shirtId] === swatchId ? prev : { ...prev, [shirtId]: swatchId }
    );
  }, []);

  const handleSelectCardSize = useCallback((shirtId: string, size: ShirtSize) => {
    setSizeByShirt((prev) =>
      prev[shirtId] === size ? prev : { ...prev, [shirtId]: size }
    );
  }, []);

  const handleAddToCart = useCallback(
    (shirtId: string, swatchId: string, size: ShirtSize) => {
      const shirt = SHIRTS_CATALOG.find((s) => s.id === shirtId);
      if (!shirt || shirt.stockLeft <= 0) return;
      if (totalItemsRef.current >= MAX_CART_QTY) {
        triggerLimitNote();
        return;
      }
      const existingQty =
        cartRef.current.find(
          (e) => e.shirtId === shirtId && e.swatchId === swatchId && e.size === size
        )?.quantity ?? 0;
      if (existingQty >= shirt.stockLeft) {
        showToast(tRef.current.stockMaxReached(shirt.stockLeft));
        return;
      }
      lastLocalMutationAtRef.current = Date.now();
      setPlacedOrderBanner(null);
      setLastOrder(null);
      setCart((prev) => {
        const currentTotal = prev.reduce((s, e) => s + e.quantity, 0);
        if (currentTotal >= MAX_CART_QTY) return prev;
        const idx = prev.findIndex(
          (e) => e.shirtId === shirtId && e.swatchId === swatchId && e.size === size
        );
        if (idx >= 0) {
          if (prev[idx].quantity >= shirt.stockLeft) return prev;
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
        }
        return [...prev, { shirtId, swatchId, size, quantity: 1 }];
      });
    },
    [showToast, triggerLimitNote]
  );

  const handleBuyNow = (shirtId: string, swatchId: string, size: ShirtSize) => {
    setSwatchByShirt((prev) => ({ ...prev, [shirtId]: swatchId }));
    setSizeByShirt((prev) => ({ ...prev, [shirtId]: size }));
    const existing = getEntryQty(shirtId, swatchId, size);
    if (existing === 0) {
      handleAddToCart(shirtId, swatchId, size);
    }
    setLastOrder(null);
    setActiveStep(2);
    setOrdersMode('checkout');
    setActiveTab('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDetail = useCallback(
    (shirt: ShirtItem, presetSize: ShirtSize | null = null) => {
      const remembered = lastSelectedSizeRef.current;
      const resolvedSize =
        presetSize && shirt.sizes.includes(presetSize)
          ? presetSize
          : remembered && shirt.sizes.includes(remembered)
          ? remembered
          : null;
      setDetailInitialSize(resolvedSize);
      setDetailShirt(shirt);
      setRecentlyViewedIds((prev) =>
        [shirt.id, ...prev.filter((id) => id !== shirt.id)].slice(0, 6)
      );
    },
    []
  );

  const handleOpenDetailDefault = useCallback(
    (shirt: ShirtItem) => handleOpenDetail(shirt, null),
    [handleOpenDetail]
  );

  const handleBuyAgainFromOrder = (item: PlacedShirtOrderItem) => {
    const matchShirt = item.shirtId
      ? SHIRTS_CATALOG.find((s) => s.id === item.shirtId)
      : SHIRTS_CATALOG.find(
          (s) => s.name === item.name || (item.nameEn && s.nameEn === item.nameEn)
        );
    if (!matchShirt || matchShirt.stockLeft <= 0) return;
    const matchSwatch =
      matchShirt.swatches.find(
        (sw) =>
          sw.id === item.swatchId || sw.label === item.colorLabel || sw.hex === item.colorHex
      ) ?? matchShirt.swatches[0];
    const validSize = matchShirt.sizes.includes(item.size) ? item.size : matchShirt.sizes[0];
    handleAddToCart(matchShirt.id, matchSwatch.id, validSize);
  };

  const handleSubmitReview = (reviewKey: string, review: CustomerReview) => {
    setUserReviews((prev) => [review, ...prev.filter((r) => r.id !== review.id)]);
    setReviewedKeys((prev) => ({ ...prev, [reviewKey]: true }));
    showToast(t.reviewSavedToast);
  };

  const handleUpdateQty = useCallback(
    (shirtId: string, swatchId: string, size: ShirtSize, delta: number) => {
      const shirt = SHIRTS_CATALOG.find((s) => s.id === shirtId);
      if (delta > 0 && totalItemsRef.current >= MAX_CART_QTY) {
        triggerLimitNote();
        return;
      }
      const existingQty =
        cartRef.current.find(
          (e) => e.shirtId === shirtId && e.swatchId === swatchId && e.size === size
        )?.quantity ?? 0;
      if (delta > 0 && shirt && existingQty >= shirt.stockLeft) {
        showToast(tRef.current.stockMaxReached(shirt.stockLeft));
        return;
      }
      lastLocalMutationAtRef.current = Date.now();
      setCart((prev) => {
        const currentTotal = prev.reduce((s, e) => s + e.quantity, 0);
        if (delta > 0 && currentTotal >= MAX_CART_QTY) return prev;
        return prev
          .map((e) => {
            if (e.shirtId !== shirtId || e.swatchId !== swatchId || e.size !== size) return e;
            const nextQty = e.quantity + delta;
            if (delta > 0 && shirt && nextQty > shirt.stockLeft) return e;
            return { ...e, quantity: nextQty };
          })
          .filter((e) => e.quantity > 0);
      });
    },
    [showToast, triggerLimitNote]
  );

  const handleIncrementCard = useCallback(
    (shirtId: string, swatchId: string, size: ShirtSize) =>
      handleUpdateQty(shirtId, swatchId, size, 1),
    [handleUpdateQty]
  );

  const handleDecrementCard = useCallback(
    (shirtId: string, swatchId: string, size: ShirtSize) =>
      handleUpdateQty(shirtId, swatchId, size, -1),
    [handleUpdateQty]
  );

  const handleChangeEntrySize = (
    shirtId: string,
    swatchId: string,
    oldSize: ShirtSize,
    newSize: ShirtSize
  ) => {
    if (oldSize === newSize) return;
    lastLocalMutationAtRef.current = Date.now();
    setCart((prev) => {
      const oldIdx = prev.findIndex(
        (e) => e.shirtId === shirtId && e.swatchId === swatchId && e.size === oldSize
      );
      if (oldIdx < 0) return prev;
      const oldEntry = prev[oldIdx];
      const existingNewIdx = prev.findIndex(
        (e) => e.shirtId === shirtId && e.swatchId === swatchId && e.size === newSize
      );
      if (existingNewIdx >= 0) {
        const next = [...prev];
        next[existingNewIdx] = {
          ...next[existingNewIdx],
          quantity: next[existingNewIdx].quantity + oldEntry.quantity,
        };
        return next.filter((_, i) => i !== oldIdx);
      }
      const next = [...prev];
      next[oldIdx] = { ...oldEntry, size: newSize };
      return next;
    });
  };

  const handleRemoveEntry = (shirtId: string, swatchId: string, size: ShirtSize) => {
    lastLocalMutationAtRef.current = Date.now();
    setCart((prev) =>
      prev.filter(
        (e) => !(e.shirtId === shirtId && e.swatchId === swatchId && e.size === size)
      )
    );
  };

  const handleSaveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => dedupeSearchTerms([clean, ...prev]).slice(0, 6));
  };

  const switchTab = (tab: MainTab) => {
    setWishlistOpen(false);
    if (tab === 'orders') {
      setOrdersMode('history');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const scrollToSection = (id: string) => {
    if (wishlistOpen || activeTab !== 'home') {
      setWishlistOpen(false);
      setActiveTab('home');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveOrLoginProfile = async (nextProfile: StoreProfile) => {
    const prevUserId = activeUserIdRef.current;
    const nextUserId = normalizePhoneId(nextProfile.phone);

    // Guest -> Logged-in: merge guest cart & wishlist with backend account state
    if (!prevUserId && nextUserId) {
      const guestCart = mergeCartLists(cartRef.current, loadLocalCart(null));
      const guestWish = mergeWishlistLists(wishlistRef.current, loadLocalWishlist(null));
      const hadGuestItems = guestCart.length > 0 || guestWish.length > 0;

      lastLocalMutationAtRef.current = Date.now();
      setProfile(nextProfile);
      saveLocalProfile(nextProfile);

      const merged = await mergeGuestWithBackend(nextUserId, guestCart, guestWish);
      clearGuestCartAndWishlist();
      saveLocalCart(nextUserId, merged.cart);
      saveLocalWishlist(nextUserId, merged.wishlistIds);
      prevSyncedUserIdRef.current = nextUserId;
      skipNextBackendSyncRef.current = true;
      setCart(merged.cart);
      setWishlistIds(merged.wishlistIds);

      if (hadGuestItems) {
        showToast(tRef.current.guestMergedToast);
      }
      return;
    }

    // Switching logged-in phone number
    if (prevUserId && nextUserId && prevUserId !== nextUserId) {
      saveLocalCart(prevUserId, cartRef.current);
      saveLocalWishlist(prevUserId, wishlistRef.current);
      await syncBackendUserState(prevUserId, cartRef.current, wishlistRef.current);

      setProfile(nextProfile);
      saveLocalProfile(nextProfile);

      const remote = await fetchBackendUserState(nextUserId);
      const nextCart = remote && remote.updatedAt > 0 ? remote.cart : loadLocalCart(nextUserId);
      const nextWish =
        remote && remote.updatedAt > 0 ? remote.wishlistIds : loadLocalWishlist(nextUserId);
      saveLocalCart(nextUserId, nextCart);
      saveLocalWishlist(nextUserId, nextWish);
      prevSyncedUserIdRef.current = nextUserId;
      skipNextBackendSyncRef.current = true;
      setCart(nextCart);
      setWishlistIds(nextWish);
      return;
    }

    setProfile(nextProfile);
    saveLocalProfile(nextProfile);
  };

  const handleLogout = async () => {
    const prevUserId = activeUserIdRef.current;
    if (prevUserId) {
      saveLocalCart(prevUserId, cartRef.current);
      saveLocalWishlist(prevUserId, wishlistRef.current);
      await syncBackendUserState(prevUserId, cartRef.current, wishlistRef.current);
    }

    prevSyncedUserIdRef.current = null;
    skipNextBackendSyncRef.current = true;
    const guestProfile: StoreProfile = { name: '', phone: '' };
    setProfile(guestProfile);
    saveLocalProfile(guestProfile);
    setCart(loadLocalCart(null));
    setWishlistIds(loadLocalWishlist(null));
    showToast(tRef.current.logoutToast);
  };

  const handleCompleteOrder = (order: PlacedShirtOrder) => {
    lastLocalMutationAtRef.current = Date.now();
    const orderUserId = normalizePhoneId(order.phone) ?? activeUserIdRef.current;
    const nextProfile: StoreProfile = { name: order.name, phone: order.phone };

    setLastOrder(order);
    setOrders((prev) => [order, ...prev]);

    clearGuestCartAndWishlist();
    if (orderUserId) {
      prevSyncedUserIdRef.current = orderUserId;
      skipNextBackendSyncRef.current = true;
      saveLocalCart(orderUserId, []);
      saveLocalWishlist(orderUserId, wishlistRef.current);
      syncBackendUserState(orderUserId, [], wishlistRef.current);
    }

    setProfile(nextProfile);
    saveLocalProfile(nextProfile);
    setCart([]);
    setActiveStep(3);

    setPlacedOrderBanner({ orderId: order.orderId });
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setPlacedOrderBanner(null);
      bannerTimerRef.current = null;
    }, 15000);
  };

  const handleResetOrder = () => {
    setLastOrder(null);
    setActiveStep(1);
    scrollToSection('shirt-collection');
  };

  const showOrderNowBar =
    totalItems > 0 &&
    !cartDrawerOpen &&
    !detailShirt &&
    !policyOpen &&
    !sizeGuideOpen &&
    !aboutOpen &&
    !reviewTarget &&
    !(activeTab === 'orders' && ordersMode === 'checkout');

  const showOrderPlacedBanner =
    !showOrderNowBar &&
    Boolean(placedOrderBanner) &&
    !cartDrawerOpen &&
    !detailShirt &&
    !policyOpen &&
    !sizeGuideOpen &&
    !aboutOpen &&
    !reviewTarget &&
    activeTab !== 'orders';

  const hasBottomFloatingBar = showOrderNowBar || showOrderPlacedBanner;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C241E] flex flex-col">
      {/* Top Bar: ONLY Brand Logo, Language Toggle (हिंदी / EN), Wishlist Heart, Shopping Bag */}
      <header className="sticky top-0 z-30 h-14 bg-[#FAF7F2] border-b border-[#E5DDD0]">
        <div className="max-w-6xl mx-auto h-full px-3.5 sm:px-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => switchTab('home')}
            className="inline-flex items-center gap-2 text-[19px] font-bold tracking-tight text-[#2C241E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23] rounded-md"
          >
            <span className="w-9 h-9 rounded-xl border border-[#E5DDD0] bg-white overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/image_41d7dce4_ace73c11.jpg"
                alt={t.brand}
                className="w-full h-full object-contain scale-[1.35]"
              />
            </span>
            <span>{t.brand}</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Easy Top Language Switch (हिंदी | EN) */}
            <div
              className="inline-flex items-center bg-[#EFE8DC] p-0.5 rounded-full border border-[#E5DDD0]"
              role="group"
              aria-label={t.languageHeading}
            >
              <button
                type="button"
                aria-pressed={language === 'hi'}
                onClick={() => setLanguage('hi')}
                className={`h-8 px-2.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${
                  language === 'hi'
                    ? 'bg-white text-[#2C241E]'
                    : 'text-[#6A5B4E] hover:text-[#2C241E]'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => setLanguage('en')}
                className={`h-8 px-2.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-white text-[#2C241E]'
                    : 'text-[#6A5B4E] hover:text-[#2C241E]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setWishlistOpen(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label={t.wishlistAria}
              className={`relative w-9 h-9 rounded-full border flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23] ${
                wishlistOpen
                  ? 'bg-[#2C241E] border-[#2C241E] text-[#FAF7F2]'
                  : 'bg-white border-[#E5DDD0] text-[#2C241E] hover:bg-[#F3EEE6]'
              }`}
            >
              <Heart
                className={`w-[17px] h-[17px] stroke-[2.1] ${
                  wishlistOpen ? 'fill-current' : ''
                }`}
              />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#9E4B23] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                  {wishlistIds.length > 9 ? '9+' : wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={t.cartAria}
              className="relative w-9 h-9 rounded-full border border-[#E5DDD0] bg-white hover:bg-[#F3EEE6] text-[#2C241E] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23]"
            >
              <ShoppingBag className="w-[17px] h-[17px] stroke-[2.1]" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#9E4B23] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area — padded so bottom tab bar & Order Now bar never obscure content */}
      <main
        className="flex-1"
        style={{
          paddingBottom:
            !wishlistOpen && activeTab === 'home'
              ? '12px'
              : hasBottomFloatingBar
                ? 'calc(114px + env(safe-area-inset-bottom))'
                : 'calc(60px + env(safe-area-inset-bottom))',
        }}
      >
        {wishlistOpen ? (
          <Suspense fallback={null}>
            <WishlistView
              shirts={wishlistShirts}
              language={language}
              swatchByShirt={swatchByShirt}
              getEffectiveSize={getEffectiveSize}
              onSelectCardSize={handleSelectCardSize}
              onRemoveWishlist={(shirtId) => {
                lastLocalMutationAtRef.current = Date.now();
                setWishlistIds((prev) => prev.filter((id) => id !== shirtId));
              }}
              onMoveToBag={(shirtId, swatchId, size) => {
                if (cartFull) {
                  triggerLimitNote();
                  return;
                }
                lastLocalMutationAtRef.current = Date.now();
                handleAddToCart(shirtId, swatchId, size);
                setWishlistIds((prev) => prev.filter((id) => id !== shirtId));
                showToast(t.movedToBagToast);
              }}
              onOpenDetail={handleOpenDetailDefault}
              onBack={() => setWishlistOpen(false)}
              cartFull={cartFull}
            />
          </Suspense>
        ) : activeTab === 'home' && (
          <>
            {/* 0. Circular Category Icons Strip (Nykaa / Flipkart style) */}
            <section className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-2.5 pb-0.5 w-full max-w-full min-w-0">
              <div className="flex items-start gap-3 overflow-x-auto no-scrollbar horizontal-rail py-0.5">
                {CATEGORY_TILES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onPointerDown={tap.onPointerDown}
                      onPointerMove={tap.onPointerMove}
                      onPointerCancel={tap.onPointerCancel}
                      onClick={tap.guardClick(() => {
                        setSelectedCategory(cat.id);
                        if (cat.id !== 'all') {
                          scrollToSection('shirt-collection');
                        }
                      })}
                      className="flex flex-col items-center gap-1 shrink-0 w-[66px] sm:w-[76px] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23] rounded-xl select-none"
                    >
                      <span
                        className={`w-[54px] h-[54px] sm:w-[64px] sm:h-[64px] rounded-full overflow-hidden border-2 p-0.5 ${
                          isActive
                            ? 'border-[#9E4B23] bg-[#FDE8D2]/50'
                            : 'border-[#E5DDD0] bg-white group-hover:border-[#9E4B23]/60'
                        }`}
                      >
                        <img
                          src={getThumbImage(cat.image)}
                          alt={language === 'hi' ? cat.labelHi : cat.labelEn}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top rounded-full"
                        />
                      </span>
                      <span
                        className={`text-[10.5px] sm:text-[11.5px] leading-tight text-center line-clamp-2 ${
                          isActive ? 'font-bold text-[#9E4B23]' : 'font-medium text-[#2C241E]'
                        }`}
                      >
                        {language === 'hi' ? cat.labelHi : cat.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 1. Hero Banner (Compact height so Shop Now CTA is visible without scrolling) */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-2 sm:pt-3">
              <div className="relative rounded-3xl overflow-hidden bg-[#3B2E24] min-h-[290px] sm:min-h-[380px] lg:min-h-[420px] flex items-end">
                {!heroImgFailed ? (
                  <img
                    src={HERO_BANNER_IMAGE}
                    alt={t.heroTitle}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#5C4432] via-[#3B2E24] to-[#231B15] flex items-center justify-end pr-12 opacity-60">
                    <Shirt className="w-44 h-44 text-[#FAF7F2]/20" />
                  </div>
                )}

                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1F1711]/92 via-[#1F1711]/52 to-[#1F1711]/15"
                  aria-hidden="true"
                />

                <div className="relative z-10 w-full max-w-xl p-4 sm:p-8 lg:p-10 space-y-2 sm:space-y-3">
                  <p className="inline-block text-[11px] sm:text-[12.5px] font-semibold text-[#FDE8D2] bg-[#9E4B23]/92 px-2.5 py-1 rounded-lg leading-snug">
                    {t.heroOfferLine}
                  </p>
                  <p className="text-[12px] sm:text-[13px] font-medium text-[#EFE3D2]">
                    {t.heroKicker}
                  </p>
                  <h1 className="text-[24px] sm:text-[38px] lg:text-[42px] font-bold text-[#FAF7F2] leading-[1.16] tracking-tight">
                    {t.heroTitle}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => scrollToSection('shirt-collection')}
                      className="min-h-[44px] sm:min-h-[48px] px-6 sm:px-7 py-2.5 rounded-xl bg-[#9E4B23] hover:bg-[#B2582C] text-white text-[14.5px] sm:text-[15px] font-semibold whitespace-nowrap transition-colors duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F1711] focus-visible:ring-[#FAF7F2]"
                    >
                      {t.heroBuyBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('order-journey')}
                      className="min-h-[44px] sm:min-h-[48px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#FAF7F2]/15 hover:bg-[#FAF7F2]/25 border border-[#FAF7F2]/35 text-[#FAF7F2] text-[13.5px] sm:text-[14px] font-medium whitespace-nowrap backdrop-blur-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
                    >
                      {t.heroHowBtn}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 1b. Deals of the Day with Live Countdown Timer */}
            <DealsOfTheDay
              shirts={dealShirts}
              language={language}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              getEffectiveSize={getEffectiveSize}
              getEntryQty={getEntryQty}
              onQuickAdd={handleAddToCart}
              onUpdateQty={handleUpdateQty}
              onOpenDetail={handleOpenDetailDefault}
              cartFull={cartFull}
            />

            {/* 2. Trust Builders Strip (COD, 7-day Exchange, Pure Cotton/Linen) */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 bg-white border border-[#E5DDD0] rounded-2xl p-3.5 sm:p-4 text-[13px] text-[#2C241E]">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#9E4B23] shrink-0" />
                  <span className="font-medium">{t.trustCod}</span>
                </div>
                <div className="flex items-center gap-2.5 sm:border-x sm:border-[#F0EAE0] sm:px-4">
                  <RotateCcw className="w-4 h-4 text-[#9E4B23] shrink-0" />
                  <span className="font-medium">{t.trustReturn}</span>
                </div>
                <div className="flex items-center gap-2.5 sm:pl-2">
                  <ShieldCheck className="w-4 h-4 text-[#9E4B23] shrink-0" />
                  <span className="font-medium">{t.trustFabric}</span>
                </div>
              </div>
            </section>

            {/* 2b. Best Sellers Section (Full upgraded ShirtCard with stepper) */}
            <section
              aria-labelledby="best-sellers-heading"
              className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 w-full max-w-full"
            >
              <div className="mb-4">
                <p className="text-[12.5px] font-medium text-[#9E4B23] mb-0.5">
                  {t.bestSellersKicker}
                </p>
                <h2
                  id="best-sellers-heading"
                  className="text-[22px] sm:text-[26px] font-bold text-[#2C241E] leading-tight"
                >
                  {t.bestSellersHeading}
                </h2>
              </div>
              <div className="grid grid-cols-1 min-[370px]:grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-5">
                {bestSellerShirts.map((shirt) => {
                  const activeSwatchId = swatchByShirt[shirt.id] ?? shirt.swatches[0].id;
                  const activeSwatch =
                    shirt.swatches.find((sw) => sw.id === activeSwatchId) ?? shirt.swatches[0];
                  const effectiveSize = getEffectiveSize(shirt);
                  const qty = getEntryQty(shirt.id, activeSwatch.id, effectiveSize);
                  return (
                    <ShirtCard
                      key={`best-${shirt.id}`}
                      shirt={shirt}
                      language={language}
                      selectedSwatch={activeSwatch}
                      selectedSize={effectiveSize}
                      onSelectSize={handleSelectCardSize}
                      isWishlisted={wishlistIds.includes(shirt.id)}
                      onToggleWishlist={handleToggleWishlist}
                      quantityInCart={qty}
                      cartFull={cartFull}
                      onSelectSwatch={handleSelectCardSwatch}
                      onAdd={handleAddToCart}
                      onIncrement={handleIncrementCard}
                      onDecrement={handleDecrementCard}
                      onOpenDetail={handleOpenDetailDefault}
                    />
                  );
                })}
              </div>
            </section>

            {/* 2c. Recently Viewed Section ("हाल में देखी गई" — hidden on first load!) */}
            {recentlyViewedShirts.length > 0 && (
              <section
                aria-labelledby="recently-viewed-heading"
                className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 w-full max-w-full min-w-0"
              >
                <div className="mb-3.5">
                  <p className="text-[12.5px] font-medium text-[#9E4B23] mb-0.5">
                    {t.recentlyViewedKicker}
                  </p>
                  <h2
                    id="recently-viewed-heading"
                    className="text-[20px] sm:text-[24px] font-bold text-[#2C241E] leading-tight"
                  >
                    {t.recentlyViewedHeading}
                  </h2>
                </div>
                <div className="w-full max-w-full flex gap-3 overflow-x-auto no-scrollbar horizontal-rail pb-1">
                  {recentlyViewedShirts.map((shirt) => {
                    const firstSwatch = shirt.swatches[0];
                    const localized = getShirtText(shirt, language);
                    return (
                      <div
                        key={`rv-${shirt.id}`}
                        className="w-[144px] sm:w-[164px] shrink-0 text-left bg-white border border-[#E5DDD0] hover:border-[#9E4B23] rounded-2xl overflow-hidden flex flex-col"
                      >
                        <button
                          type="button"
                          onPointerDown={tap.onPointerDown}
                          onPointerMove={tap.onPointerMove}
                          onPointerCancel={tap.onPointerCancel}
                          onClick={tap.guardClick(() => handleOpenDetailDefault(shirt))}
                          className="text-left flex flex-col flex-1"
                        >
                          <div className="aspect-[4/5] w-full bg-[#F4F0EA] overflow-hidden">
                            <LazyImage
                              src={getThumbImage(firstSwatch.image)}
                              alt={localized.name}
                              fallbackLabel={localized.name}
                            />
                          </div>
                          <div className="p-2.5 space-y-1">
                            <p className="text-[13px] font-semibold text-[#2C241E] leading-snug line-clamp-2 min-h-[34px]">
                              {localized.name}
                            </p>
                            <p className="text-[13.5px] font-bold text-[#2C241E] tabular-nums">
                              {formatRupee(shirt.price)}
                            </p>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 3. Size Filter Chips + Shirt Grid */}
            <section
              id="shirt-collection"
              aria-labelledby="shirts-heading"
              className="scroll-mt-16 max-w-6xl mx-auto px-4 sm:px-6 pt-9 sm:pt-12 pb-6 w-full max-w-full min-w-0"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                <div>
                  <p className="text-[12.5px] font-medium text-[#9E4B23] mb-1">
                    {t.collectionKicker}
                  </p>
                  <h2
                    id="shirts-heading"
                    className="text-[23px] sm:text-[28px] font-bold text-[#2C241E] leading-tight"
                  >
                    {t.pickSizeHeading}
                  </h2>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  {selectedCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      className="text-[12.5px] font-semibold text-[#9E4B23] underline underline-offset-4 whitespace-nowrap"
                    >
                      {t.activeCategoryClear}
                    </button>
                  )}
                  <p className="text-[13px] text-[#6A5B4E] tabular-nums">
                    {selectedSizeFilter === 'ALL'
                      ? t.shirtsAvailable(visibleShirts.length)
                      : t.selectedSizeCount(selectedSizeFilter, visibleShirts.length)}
                  </p>
                </div>
              </div>

              <div
                className="flex items-center gap-2 overflow-x-auto no-scrollbar horizontal-rail pb-2 mb-5 sm:mb-7"
                role="group"
                aria-label={t.selectSizeLabel}
              >
                <button
                  type="button"
                  onPointerDown={tap.onPointerDown}
                  onPointerMove={tap.onPointerMove}
                  onPointerCancel={tap.onPointerCancel}
                  onClick={tap.guardClick(() => handleSelectGlobalSize('ALL'))}
                  aria-pressed={selectedSizeFilter === 'ALL'}
                  className={`min-h-[44px] px-5 rounded-full border text-[13.5px] font-semibold whitespace-nowrap shrink-0 ${
                    selectedSizeFilter === 'ALL'
                      ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                      : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                  }`}
                >
                  {t.allSizes}
                </button>
                {ALL_SIZES.map((sz) => {
                  const active = selectedSizeFilter === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onPointerDown={tap.onPointerDown}
                      onPointerMove={tap.onPointerMove}
                      onPointerCancel={tap.onPointerCancel}
                      onClick={tap.guardClick(() => handleSelectGlobalSize(sz))}
                      aria-pressed={active}
                      className={`min-w-[54px] min-h-[44px] px-4 rounded-full border text-[13.5px] font-semibold whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#2C241E] text-[#FAF7F2] border-[#2C241E]'
                          : 'bg-white text-[#2C241E] border-[#D8CBB8] hover:border-[#9E4B23]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onPointerDown={tap.onPointerDown}
                  onPointerMove={tap.onPointerMove}
                  onPointerCancel={tap.onPointerCancel}
                  onClick={tap.guardClick(() => setSizeGuideOpen(true))}
                  className="min-h-[44px] px-4 rounded-full border border-[#9E4B23]/40 bg-[#FBF1EB] hover:bg-[#FDE8D2] text-[#9E4B23] text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                >
                  <Ruler className="w-4 h-4" />
                  <span>{t.sizeGuideBtn}</span>
                </button>
              </div>

              {showLimitNote && (
                <p
                  role="status"
                  className="mb-4 px-4 py-2.5 rounded-xl bg-[#F3EEE6] border border-[#D8CBB8] text-[13px] font-medium text-[#2C241E]"
                >
                  {t.maxLimitNote(MAX_CART_QTY)}
                </p>
              )}

              <div className="grid grid-cols-1 min-[370px]:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                {visibleShirts.map((shirt) => {
                  const activeSwatchId = swatchByShirt[shirt.id] ?? shirt.swatches[0].id;
                  const activeSwatch =
                    shirt.swatches.find((sw) => sw.id === activeSwatchId) ?? shirt.swatches[0];
                  const effectiveSize = getEffectiveSize(shirt);
                  const qty = getEntryQty(shirt.id, activeSwatch.id, effectiveSize);

                  return (
                    <ShirtCard
                      key={shirt.id}
                      shirt={shirt}
                      language={language}
                      selectedSwatch={activeSwatch}
                      selectedSize={effectiveSize}
                      onSelectSize={handleSelectCardSize}
                      isWishlisted={wishlistIds.includes(shirt.id)}
                      onToggleWishlist={handleToggleWishlist}
                      quantityInCart={qty}
                      cartFull={cartFull}
                      onSelectSwatch={handleSelectCardSwatch}
                      onAdd={handleAddToCart}
                      onIncrement={handleIncrementCard}
                      onDecrement={handleDecrementCard}
                      onOpenDetail={handleOpenDetailDefault}
                    />
                  );
                })}
              </div>
            </section>

            {/* 4. Compact Horizontal Scrollable Customer Reviews */}
            <CustomerReviewsSection language={language} reviews={allReviews} />

            {/* 6. Three-Step Order Journey with Progress Bars */}
            <Suspense fallback={null}>
              <OrderJourney
                language={language}
                activeStep={activeStep}
                onChangeStep={setActiveStep}
                cart={cart}
                catalog={SHIRTS_CATALOG}
                totalItems={totalItems}
                subtotal={subtotal}
                defaultName={getLocalizedProfileName(profile.name, language)}
                defaultPhone={profile.phone}
                defaultPincode={pincode}
                storeHomePincode={storeHomePincode}
                appliedCouponCode={appliedCouponCode}
                onApplyCoupon={(code) => setAppliedCouponCode(code)}
                onRemoveCoupon={() => setAppliedCouponCode(null)}
                onUpdateEntryQty={handleUpdateQty}
                onChangeEntrySize={handleChangeEntrySize}
                onRemoveEntry={handleRemoveEntry}
                onBrowseShirts={() => scrollToSection('shirt-collection')}
                onCompleteOrder={handleCompleteOrder}
                lastOrder={lastOrder}
                onResetOrder={handleResetOrder}
              />
            </Suspense>
          </>
        )}

        {!wishlistOpen && activeTab === 'search' && (
          <Suspense fallback={null}>
            <SearchTabView
              query={searchQuery}
              onQueryChange={setSearchQuery}
              recentSearches={recentSearches}
              onSaveRecent={handleSaveRecentSearch}
              onClearRecent={() => setRecentSearches([])}
              catalog={SHIRTS_CATALOG}
              language={language}
              swatchByShirt={swatchByShirt}
              onSelectSwatch={handleSelectCardSwatch}
              sizeByShirt={sizeByShirt}
              onSelectCardSize={handleSelectCardSize}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              getEffectiveSize={getEffectiveSize}
              getEntryQty={getEntryQty}
              cartFull={cartFull}
              onAddToCart={handleAddToCart}
              onUpdateQty={handleUpdateQty}
              onOpenDetail={handleOpenDetailDefault}
              onRegisterBackHandler={registerSearchBack}
            />
          </Suspense>
        )}

        {!wishlistOpen &&
          activeTab === 'orders' &&
          (ordersMode === 'checkout' ? (
            <div className="pb-8">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
                <button
                  type="button"
                  onClick={() => setOrdersMode('history')}
                  className="min-h-[44px] px-3 -ml-2 rounded-xl hover:bg-[#EFE8DC] text-[#2C241E] text-[14px] font-semibold inline-flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                  <span>{t.backToMyOrdersBtn}</span>
                </button>
              </div>
              <Suspense fallback={null}>
                <OrderJourney
                  language={language}
                  activeStep={activeStep}
                  onChangeStep={setActiveStep}
                  cart={cart}
                  catalog={SHIRTS_CATALOG}
                  totalItems={totalItems}
                  subtotal={subtotal}
                  defaultName={getLocalizedProfileName(profile.name, language)}
                  defaultPhone={profile.phone}
                  defaultPincode={pincode}
                  storeHomePincode={storeHomePincode}
                  appliedCouponCode={appliedCouponCode}
                  onApplyCoupon={(code) => setAppliedCouponCode(code)}
                  onRemoveCoupon={() => setAppliedCouponCode(null)}
                  onUpdateEntryQty={handleUpdateQty}
                  onChangeEntrySize={handleChangeEntrySize}
                  onRemoveEntry={handleRemoveEntry}
                  onBrowseShirts={() => scrollToSection('shirt-collection')}
                  onCompleteOrder={handleCompleteOrder}
                  lastOrder={lastOrder}
                  onResetOrder={() => {
                    setLastOrder(null);
                    setOrdersMode('history');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </Suspense>
            </div>
          ) : (
            <Suspense fallback={null}>
              <MyOrdersView
                orders={orders}
                language={language}
                reviewedKeys={reviewedKeys}
                activeCartCount={totalItems}
                initialTrackingOrderId={initialTrackingOrderId}
                onClearInitialTracking={() => setInitialTrackingOrderId(null)}
                onBack={() => switchTab('home')}
                onOpenCheckout={() => {
                  setCartDrawerOpen(true);
                }}
                onBrowseShirts={() => scrollToSection('shirt-collection')}
                onBuyAgain={handleBuyAgainFromOrder}
                onWriteReview={(orderId, itemIndex, item) =>
                  setReviewTarget({ orderId, itemIndex, item })
                }
                onNotify={showToast}
                onRegisterBackHandler={registerOrdersBack}
              />
            </Suspense>
          ))}

        {!wishlistOpen && activeTab === 'account' && (
          <Suspense fallback={null}>
            <AccountTabView
            profile={profile}
            onSaveProfile={handleSaveOrLoginProfile}
            language={language}
            onChangeLanguage={setLanguage}
            orders={orders}
            wishlistCount={wishlistIds.length}
            savedAddresses={savedAddresses}
            onAddAddress={(addr) => {
              setSavedAddresses((prev) => [
                { ...addr, id: `addr-${Date.now()}` },
                ...prev,
              ]);
              showToast(t.addressSavedToast);
            }}
            onDeleteAddress={(id) =>
              setSavedAddresses((prev) => prev.filter((a) => a.id !== id))
            }
            appliedCouponCode={appliedCouponCode}
            onApplyCoupon={(code) => {
              setAppliedCouponCode(code);
              showToast(`${code} ${t.appliedTag}`);
            }}
            onBrowseShirts={() => switchTab('home')}
            onOpenMyOrders={() => switchTab('orders')}
            onOpenWishlist={() => {
              setWishlistOpen(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenReturnPolicy={() => setPolicyOpen(true)}
            onLogout={handleLogout}
            rewardPoints={rewardPoints}
            adminMode={adminMode}
            onToggleAdminMode={setAdminMode}
            storeHomePincode={storeHomePincode}
            onSaveStoreHomePincode={(pin) => {
              setStoreHomePincode(pin);
              showToast(t.storePinSavedToast);
            }}
            onRegisterBackHandler={registerAccountBack}
          />
          </Suspense>
        )}
      </main>

      {/* Clean Brand Footer on Home */}
      {!wishlistOpen && activeTab === 'home' && (
        <footer
          className="border-t border-[#E5DDD0] bg-[#F3EEE6] pt-6"
          style={{
            paddingBottom: hasBottomFloatingBar
              ? 'calc(114px + env(safe-area-inset-bottom))'
              : 'calc(64px + env(safe-area-inset-bottom))',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl border border-[#E5DDD0] bg-white overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src="/assets/aistudio/image_41d7dce4_ace73c11.jpg"
                    alt={t.brand}
                    className="w-full h-full object-contain scale-[1.3]"
                  />
                </span>
                <div>
                  <p className="text-[20px] font-bold tracking-tight text-[#2C241E]">{t.brand}</p>
                  <p className="text-[13px] text-[#6A5B4E]">{t.footerTagline}</p>
                </div>
              </div>
              <p className="text-[12px] text-[#6A5B4E]">
                support@vastraline.in · 10 AM – 7 PM IST
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-6 gap-y-3 text-[13.5px] font-medium text-[#2C241E] border-t border-[#E5DDD0] pt-4">
              <button
                type="button"
                onClick={() => setAboutOpen(true)}
                className="text-left hover:text-[#9E4B23]"
              >
                {t.footerAbout}
              </button>
              <button
                type="button"
                onClick={() => setPolicyOpen(true)}
                className="text-left hover:text-[#9E4B23]"
              >
                {t.returnPolicyLink}
              </button>
              <button
                type="button"
                onClick={() => switchTab('orders')}
                className="text-left hover:text-[#9E4B23]"
              >
                {t.footerTrackOrder}
              </button>
              <button
                type="button"
                onClick={() => switchTab('account')}
                className="text-left hover:text-[#9E4B23]"
              >
                {t.footerSupport}
              </button>
            </div>

            <p className="text-[11.5px] text-[#8C7C6E]">
              © {new Date().getFullYear()} {t.brand}. {t.detailTrustLine}
            </p>
          </div>
        </footer>
      )}

      {/* Compact Floating Bottom Mini-Cart Bar (tap anywhere on bar to open Cart) */}
      {showOrderNowBar && (
        <div
          className="fixed left-0 right-0 z-30 px-3 sm:px-4 pointer-events-none animate-slide-up-bar"
          style={{ bottom: 'calc(52px + env(safe-area-inset-bottom))' }}
        >
          <div
            role="button"
            tabIndex={0}
            aria-label={`${t.inCartCount(totalItems)} · ${formatRupee(subtotal)} · ${t.orderNowBarBtn}`}
            onClick={() => setCartDrawerOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setCartDrawerOpen(true);
              }
            }}
            className="max-w-lg mx-auto bg-[#2C241E] hover:bg-[#3A3028] text-[#FAF7F2] rounded-xl py-[8px] px-[12px] border border-[#3E332B] flex items-center justify-between gap-2.5 pointer-events-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4B23]"
          >
            <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
              <span className="text-[12px] text-[#E5D6C5] leading-tight tabular-nums whitespace-nowrap">
                {t.inCartCount(totalItems)}
              </span>
              <span className="text-[14.5px] font-bold leading-tight tabular-nums whitespace-nowrap">
                {formatRupee(subtotal)}
              </span>
            </div>
            <span className="h-[40px] min-h-[40px] px-3.5 rounded-lg bg-[#9E4B23] text-white text-[14px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>{t.orderNowBarBtn}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </span>
          </div>
        </div>
      )}

      {/* Optional Post-Order "Order Placed · Track Order" Banner */}
      {showOrderPlacedBanner && placedOrderBanner && (
        <div
          className="fixed left-0 right-0 z-30 px-3 sm:px-4 pointer-events-none animate-slide-up-bar"
          style={{ bottom: 'calc(52px + env(safe-area-inset-bottom))' }}
        >
          <div className="max-w-lg mx-auto bg-[#2D4A31] text-[#FAF7F2] rounded-xl py-[8px] px-[12px] border border-[#3E6343] flex items-center justify-between gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => {
                const targetId = placedOrderBanner.orderId;
                setPlacedOrderBanner(null);
                setWishlistOpen(false);
                setOrdersMode('history');
                setInitialTrackingOrderId(targetId);
                setActiveTab('orders');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="flex-1 min-h-[40px] flex items-center justify-between gap-2 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
            >
              <div className="min-w-0 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FAF7F2]/20 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.6]" />
                </span>
                <span className="text-[13px] font-semibold truncate">
                  {t.orderPlacedBanner} · #{placedOrderBanner.orderId}
                </span>
              </div>
              <span className="text-[13px] font-bold text-[#FDE8D2] inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <span>{t.trackOrderShortBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPlacedOrderBanner(null)}
              aria-label={t.closeAria}
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Fixed Compact Bottom Tab Bar */}
      <BottomTabBar
        activeTab={activeTab}
        language={language}
        onSelectTab={switchTab}
      />

      {/* Lazy-Loaded Modals & Sheets */}
      <Suspense fallback={null}>
        {cartDrawerOpen && (
          <CartDrawer
            isOpen={cartDrawerOpen}
            language={language}
            onClose={() => setCartDrawerOpen(false)}
            cart={cart}
            catalog={SHIRTS_CATALOG}
            totalItems={totalItems}
            subtotal={subtotal}
            defaultName={getLocalizedProfileName(profile.name, language)}
            defaultPhone={profile.phone}
            savedAddresses={savedAddresses}
            onSaveAddress={(addr) =>
              setSavedAddresses((prev) => [{ ...addr, id: `addr-${Date.now()}` }, ...prev])
            }
            appliedCouponCode={appliedCouponCode}
            onApplyCoupon={(code) => setAppliedCouponCode(code)}
            onRemoveCoupon={() => setAppliedCouponCode(null)}
            pincode={pincode}
            onPincodeChange={setPincode}
            storeHomePincode={storeHomePincode}
            onUpdateQty={handleUpdateQty}
            onRemoveEntry={handleRemoveEntry}
            onCompleteOrder={handleCompleteOrder}
            rewardPoints={rewardPoints}
            onPointsTransaction={(used, earned) => {
              setRewardPoints((prev) => Math.max(0, prev - used + earned));
            }}
            onTrackOrder={(orderId) => {
              setWishlistOpen(false);
              setOrdersMode('history');
              setInitialTrackingOrderId(orderId);
              setActiveTab('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRegisterBackHandler={registerCartBack}
          />
        )}

        {detailShirt && (
          <ShirtDetailSheet
            shirt={detailShirt}
            catalog={SHIRTS_CATALOG}
            reviews={allReviews}
            language={language}
            initialSwatchId={
              swatchByShirt[detailShirt.id] ?? detailShirt.swatches[0].id
            }
            initialSize={detailInitialSize}
            pincode={pincode}
            onPincodeChange={setPincode}
            onOpenReturnPolicy={() => setPolicyOpen(true)}
            isWishlisted={wishlistIds.includes(detailShirt.id)}
            onToggleWishlist={() => handleToggleWishlist(detailShirt.id)}
            cartFull={cartFull}
            onClose={() => setDetailShirt(null)}
            onSelectRelatedShirt={handleOpenDetailDefault}
            onRememberSize={(sz) => setLastSelectedSize(sz)}
            onAddToCart={(shirtId, swatchId, size) => {
              setSwatchByShirt((prev) => ({ ...prev, [shirtId]: swatchId }));
              setSizeByShirt((prev) => ({ ...prev, [shirtId]: size }));
              handleAddToCart(shirtId, swatchId, size);
            }}
            onBuyNow={handleBuyNow}
            onRegisterBackHandler={registerDetailBack}
          />
        )}

        {policyOpen && (
          <ReturnPolicyModal
            isOpen={policyOpen}
            language={language}
            onClose={() => setPolicyOpen(false)}
          />
        )}

        {reviewTarget && (
          <WriteReviewSheet
            target={reviewTarget}
            reviewerName={getLocalizedProfileName(profile.name, language)}
            language={language}
            onClose={() => setReviewTarget(null)}
            onSubmitReview={handleSubmitReview}
          />
        )}
      </Suspense>

      {/* Interactive Size Guide Pop-up Modal (opened next to Size Chips) */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1711]/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.sizeGuideBtn}
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-white border-b border-[#E5DDD0] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-[#9E4B23]" />
                <h2 className="text-[16.5px] font-bold text-[#2C241E]">{t.sizeGuideBtn}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label={t.closeAria}
                className="w-9 h-9 rounded-full hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto">
              <Suspense fallback={null}>
                <SizeGuideCard
                  language={language}
                  onApplyRecommendedSize={(sz) => {
                    handleSelectGlobalSize(sz);
                    setSizeGuideOpen(false);
                    scrollToSection('shirt-collection');
                  }}
                />
              </Suspense>
            </div>
          </div>
        </div>
      )}

      {/* About VASTRALINE Modal (opened from Brand Footer) */}
      {aboutOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1711]/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.aboutTitle}
          onClick={() => setAboutOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E5DDD0] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-white border-b border-[#E5DDD0] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl border border-[#E5DDD0] bg-white overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src="/assets/aistudio/image_41d7dce4_ace73c11.jpg"
                    alt={t.brand}
                    className="w-full h-full object-contain scale-[1.3]"
                  />
                </span>
                <h2 className="text-[17px] font-bold text-[#2C241E]">{t.aboutTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label={t.closeAria}
                className="w-9 h-9 rounded-full hover:bg-[#F3EEE6] flex items-center justify-center text-[#2C241E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-[14px] text-[#2C241E] leading-relaxed">{t.aboutBody}</p>
              <ul className="space-y-2">
                {t.aboutHighlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[13.5px] text-[#4E4238]">
                    <span className="w-5 h-5 rounded-full bg-[#EEF1E7] text-[#4E5A3C] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2.6]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#2C241E] text-[#FAF7F2] text-[14px] font-semibold"
              >
                {t.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Warm Feedback Toast */}
      {toastText && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 z-50 bg-[#2C241E] text-[#FAF7F2] px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap"
          style={{
            bottom: hasBottomFloatingBar
              ? 'calc(114px + env(safe-area-inset-bottom))'
              : 'calc(60px + env(safe-area-inset-bottom))',
          }}
        >
          {toastText}
        </div>
      )}
    </div>
  );
}
