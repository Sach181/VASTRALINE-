import {
  INITIAL_ORDER_HISTORY,
  MAX_CART_QTY,
  PlacedShirtOrder,
  SHIRTS_CATALOG,
  ShirtCartEntry,
  ShirtSize,
  StoreProfile,
} from '../data/shirts';
import type { SavedAddress } from '../components/AccountTabView';
import type { StoreLang } from '../i18n/storeStrings';

const KEYS = {
  profile: 'vastra_profile_v1',
  guestCart: 'vastra_guest_cart_v1',
  guestWishlist: 'vastra_guest_wishlist_v1',
  userCartPrefix: 'vastra_user_cart_v1_',
  userWishlistPrefix: 'vastra_user_wishlist_v1_',
  orders: 'vastra_orders_v1',
  addresses: 'vastra_addresses_v1',
  rewards: 'vastra_rewards_v1',
  language: 'vastra_language_v1',
} as const;

export const DEFAULT_PROFILE: StoreProfile = {
  name: 'आरव शर्मा',
  phone: '9845021490',
};

export interface SyncedUserState {
  userId: string;
  cart: ShirtCartEntry[];
  wishlistIds: string[];
  updatedAt: number;
}

export function normalizePhoneId(phone: string | undefined | null): string | null {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length === 10 ? digits : null;
}

export function isLoggedInProfile(profile: StoreProfile): boolean {
  return normalizePhoneId(profile.phone) !== null;
}

function readStorageJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeStorageJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or privacy-mode storage errors
  }
}

export function sanitizeCart(raw: unknown): ShirtCartEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: ShirtCartEntry[] = [];
  let total = 0;

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const shirtId = typeof obj.shirtId === 'string' ? obj.shirtId : '';
    const shirt = SHIRTS_CATALOG.find((s) => s.id === shirtId);
    if (!shirt || shirt.stockLeft <= 0) continue;

    const swatchId =
      typeof obj.swatchId === 'string' && shirt.swatches.some((sw) => sw.id === obj.swatchId)
        ? obj.swatchId
        : shirt.swatches[0].id;

    const size =
      typeof obj.size === 'string' && shirt.sizes.includes(obj.size as ShirtSize)
        ? (obj.size as ShirtSize)
        : shirt.sizes[0];

    const qtyNum = Math.floor(Number(obj.quantity) || 0);
    if (qtyNum <= 0) continue;

    const remainingTotal = MAX_CART_QTY - total;
    if (remainingTotal <= 0) break;

    const existing = out.find(
      (e) => e.shirtId === shirt.id && e.swatchId === swatchId && e.size === size
    );
    const existingQty = existing ? existing.quantity : 0;
    const maxForShirt = Math.max(0, shirt.stockLeft - existingQty);
    const addQty = Math.min(qtyNum, remainingTotal, maxForShirt);
    if (addQty <= 0) continue;

    if (existing) {
      existing.quantity += addQty;
    } else {
      out.push({ shirtId: shirt.id, swatchId, size, quantity: addQty });
    }
    total += addQty;
  }

  return out;
}

export function sanitizeWishlist(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set(SHIRTS_CATALOG.map((s) => s.id));
  const seen = new Set<string>();
  const out: string[] = [];

  for (const item of raw) {
    if (typeof item !== 'string') continue;
    if (!validIds.has(item) || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

export function mergeCartLists(base: ShirtCartEntry[], extra: ShirtCartEntry[]): ShirtCartEntry[] {
  return sanitizeCart([...base, ...extra]);
}

export function mergeWishlistLists(primary: string[], secondary: string[]): string[] {
  return sanitizeWishlist([...primary, ...secondary]);
}

export function loadLocalProfile(): StoreProfile {
  const stored = readStorageJson<StoreProfile>(KEYS.profile);
  if (stored && typeof stored === 'object') {
    return {
      name: typeof stored.name === 'string' ? stored.name : '',
      phone: typeof stored.phone === 'string' ? stored.phone.replace(/\D/g, '').slice(0, 10) : '',
    };
  }
  return DEFAULT_PROFILE;
}

export function saveLocalProfile(profile: StoreProfile): void {
  writeStorageJson(KEYS.profile, {
    name: profile.name,
    phone: (profile.phone || '').replace(/\D/g, '').slice(0, 10),
  });
}

export function loadLocalLanguage(): StoreLang {
  const stored = readStorageJson<string>(KEYS.language);
  return stored === 'en' ? 'en' : 'hi';
}

export function saveLocalLanguage(lang: StoreLang): void {
  writeStorageJson(KEYS.language, lang);
}

export function loadLocalCart(userId: string | null): ShirtCartEntry[] {
  const key = userId ? `${KEYS.userCartPrefix}${userId}` : KEYS.guestCart;
  return sanitizeCart(readStorageJson<unknown>(key));
}

export function saveLocalCart(userId: string | null, cart: ShirtCartEntry[]): void {
  const key = userId ? `${KEYS.userCartPrefix}${userId}` : KEYS.guestCart;
  writeStorageJson(key, sanitizeCart(cart));
}

export function loadLocalWishlist(userId: string | null): string[] {
  const key = userId ? `${KEYS.userWishlistPrefix}${userId}` : KEYS.guestWishlist;
  return sanitizeWishlist(readStorageJson<unknown>(key));
}

export function saveLocalWishlist(userId: string | null, wishlistIds: string[]): void {
  const key = userId ? `${KEYS.userWishlistPrefix}${userId}` : KEYS.guestWishlist;
  writeStorageJson(key, sanitizeWishlist(wishlistIds));
}

export function clearGuestCartAndWishlist(): void {
  writeStorageJson(KEYS.guestCart, []);
  writeStorageJson(KEYS.guestWishlist, []);
}

export function loadLocalOrders(): PlacedShirtOrder[] {
  const stored = readStorageJson<unknown>(KEYS.orders);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored as PlacedShirtOrder[];
  }
  return INITIAL_ORDER_HISTORY;
}

export function saveLocalOrders(orders: PlacedShirtOrder[]): void {
  writeStorageJson(KEYS.orders, orders);
}

export function loadLocalAddresses(fallbackSeedOrders: PlacedShirtOrder[]): SavedAddress[] {
  const stored = readStorageJson<unknown>(KEYS.addresses);
  if (Array.isArray(stored)) {
    return stored as SavedAddress[];
  }
  const seedOrder = fallbackSeedOrders[0];
  return seedOrder
    ? [
        {
          id: 'addr-default',
          name: seedOrder.name,
          phone: seedOrder.phone,
          pincode: seedOrder.pincode,
          address: seedOrder.address,
        },
      ]
    : [];
}

export function saveLocalAddresses(addresses: SavedAddress[]): void {
  writeStorageJson(KEYS.addresses, addresses);
}

export function loadLocalRewards(): number {
  const stored = readStorageJson<unknown>(KEYS.rewards);
  if (typeof stored === 'number' && Number.isFinite(stored) && stored >= 0) {
    return Math.floor(stored);
  }
  return 100;
}

export function saveLocalRewards(points: number): void {
  writeStorageJson(KEYS.rewards, Math.max(0, Math.floor(points)));
}

export async function fetchBackendUserState(userId: string): Promise<SyncedUserState | null> {
  try {
    const res = await fetch(`/api/user-state?userId=${encodeURIComponent(userId)}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      userId?: string;
      cart?: unknown;
      wishlistIds?: unknown;
      updatedAt?: number;
    };
    return {
      userId,
      cart: sanitizeCart(data.cart),
      wishlistIds: sanitizeWishlist(data.wishlistIds),
      updatedAt: Number(data.updatedAt) || 0,
    };
  } catch {
    return null;
  }
}

export async function syncBackendUserState(
  userId: string,
  cart: ShirtCartEntry[],
  wishlistIds: string[]
): Promise<SyncedUserState | null> {
  try {
    const res = await fetch('/api/user-state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        cart: sanitizeCart(cart),
        wishlistIds: sanitizeWishlist(wishlistIds),
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      userId?: string;
      cart?: unknown;
      wishlistIds?: unknown;
      updatedAt?: number;
    };
    return {
      userId,
      cart: sanitizeCart(data.cart),
      wishlistIds: sanitizeWishlist(data.wishlistIds),
      updatedAt: Number(data.updatedAt) || Date.now(),
    };
  } catch {
    return null;
  }
}

export async function mergeGuestWithBackend(
  userId: string,
  guestCart: ShirtCartEntry[],
  guestWishlist: string[]
): Promise<SyncedUserState> {
  const cleanGuestCart = sanitizeCart(guestCart);
  const cleanGuestWishlist = sanitizeWishlist(guestWishlist);

  try {
    const res = await fetch('/api/user-state/merge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        guestCart: cleanGuestCart,
        guestWishlist: cleanGuestWishlist,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        cart?: unknown;
        wishlistIds?: unknown;
        updatedAt?: number;
      };
      return {
        userId,
        cart: sanitizeCart(data.cart),
        wishlistIds: sanitizeWishlist(data.wishlistIds),
        updatedAt: Number(data.updatedAt) || Date.now(),
      };
    }
  } catch {
    // fallback to offline local merge below
  }

  const existingLocalCart = loadLocalCart(userId);
  const existingLocalWishlist = loadLocalWishlist(userId);
  return {
    userId,
    cart: mergeCartLists(existingLocalCart, cleanGuestCart),
    wishlistIds: mergeWishlistLists(cleanGuestWishlist, existingLocalWishlist),
    updatedAt: Date.now(),
  };
}
