export const MAX_ORDER_ITEMS = 10;
export const EXPRESS_RADIUS_KM = 3;
export const EXPRESS_DELIVERY_FEE = 49;

export type DeliveryOptionId = 'normal' | 'express_30';

export interface GeoCoords {
  lat: number;
  lng: number;
  areaName?: string;
}

/**
 * Primary VASTRA store coordinates (East Delhi - Mayur Vihar Phase 1, 110091).
 * Update lat/lng here to change the 3 km fast delivery center.
 */
export const STORE_LOCATION: GeoCoords = {
  lat: 28.6095,
  lng: 77.2952,
  areaName: 'Mayur Vihar Phase 1',
};

/**
 * Known Indian pincode coordinates for instant offline Haversine distance checks.
 * Any valid 6-digit pincode outside this map falls back to a live Nominatim lookup.
 */
export const PINCODE_COORDINATES: Record<string, GeoCoords> = {
  // East Delhi & nearby
  '110091': { lat: 28.6095, lng: 77.2952, areaName: 'Mayur Vihar Ph-1' },
  '110092': { lat: 28.6258, lng: 77.2958, areaName: 'Patparganj / Laxmi Nagar' },
  '110093': { lat: 28.6789, lng: 77.3106, areaName: 'Shahdara' },
  '110094': { lat: 28.7052, lng: 77.2722, areaName: 'Sonia Vihar' },
  '110095': { lat: 28.6648, lng: 77.3145, areaName: 'Dilshad Garden' },
  '110096': { lat: 28.6105, lng: 77.326, areaName: 'Mayur Vihar Ph-3' },
  '110051': { lat: 28.6478, lng: 77.2837, areaName: 'Krishna Nagar' },
  '110031': { lat: 28.65, lng: 77.269, areaName: 'Gandhi Nagar' },
  '110032': { lat: 28.6712, lng: 77.2896, areaName: 'Shahdara West' },
  '110053': { lat: 28.6862, lng: 77.2683, areaName: 'Seelampur' },
  // Central & South Delhi / NCR
  '110001': { lat: 28.6328, lng: 77.2197, areaName: 'Connaught Place' },
  '110019': { lat: 28.5494, lng: 77.2588, areaName: 'Kalkaji' },
  '110024': { lat: 28.5677, lng: 77.2433, areaName: 'Lajpat Nagar' },
  '201301': { lat: 28.5708, lng: 77.3261, areaName: 'Noida Sector 18' },
  '201001': { lat: 28.6692, lng: 77.4538, areaName: 'Ghaziabad' },
  '122001': { lat: 28.4595, lng: 77.0266, areaName: 'Gurugram' },
  // Other major cities
  '302001': { lat: 26.9124, lng: 75.7873, areaName: 'Jaipur' },
  '400050': { lat: 19.0596, lng: 72.8295, areaName: 'Bandra West' },
  '560038': { lat: 12.9784, lng: 77.6408, areaName: 'Indiranagar' },
  '560034': { lat: 12.9352, lng: 77.6245, areaName: 'Koramangala' },
  '560102': { lat: 12.9121, lng: 77.6446, areaName: 'HSR Layout' },
};

const geocodeCache = new Map<string, GeoCoords | null>();

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates great-circle distance in kilometers using the Haversine formula.
 */
export function calculateDistanceKm(
  from: Pick<GeoCoords, 'lat' | 'lng'>,
  to: Pick<GeoCoords, 'lat' | 'lng'>
): number {
  const EARTH_RADIUS_KM = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

export interface PincodeDistanceResult {
  pincode: string;
  distanceKm: number | null;
  areaName?: string;
  isWithinExpressRadius: boolean;
  source: 'local' | 'remote' | 'unknown';
}

export function getLocalPincodeDistance(pincode: string): PincodeDistanceResult {
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) {
    return {
      pincode: clean,
      distanceKm: null,
      isWithinExpressRadius: false,
      source: 'unknown',
    };
  }

  const known = PINCODE_COORDINATES[clean] ?? geocodeCache.get(clean);
  if (known) {
    const distanceKm = calculateDistanceKm(STORE_LOCATION, known);
    return {
      pincode: clean,
      distanceKm,
      areaName: known.areaName,
      isWithinExpressRadius: distanceKm <= EXPRESS_RADIUS_KM,
      source: PINCODE_COORDINATES[clean] ? 'local' : 'remote',
    };
  }

  return {
    pincode: clean,
    distanceKm: null,
    isWithinExpressRadius: false,
    source: 'unknown',
  };
}

export async function resolvePincodeDistance(
  pincode: string,
  signal?: AbortSignal
): Promise<PincodeDistanceResult> {
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) {
    return {
      pincode: clean,
      distanceKm: null,
      isWithinExpressRadius: false,
      source: 'unknown',
    };
  }

  const localResult = getLocalPincodeDistance(clean);
  if (localResult.source !== 'unknown' || geocodeCache.has(clean)) {
    return localResult;
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort, { once: true });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(
        clean
      )}&country=India&format=json&limit=1`,
      { signal: controller.signal }
    );
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onAbort);

    if (!response.ok) {
      geocodeCache.set(clean, null);
      return localResult;
    }

    const data = (await response.json()) as Array<{
      lat?: string;
      lon?: string;
      display_name?: string;
    }>;
    const hit = data?.[0];
    const lat = Number(hit?.lat);
    const lng = Number(hit?.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      geocodeCache.set(clean, null);
      return localResult;
    }

    const areaName = hit?.display_name?.split(',')[0]?.trim();
    const coords: GeoCoords = { lat, lng, areaName };
    geocodeCache.set(clean, coords);

    const distanceKm = calculateDistanceKm(STORE_LOCATION, coords);
    return {
      pincode: clean,
      distanceKm,
      areaName,
      isWithinExpressRadius: distanceKm <= EXPRESS_RADIUS_KM,
      source: 'remote',
    };
  } catch {
    return localResult;
  }
}

export function isOrderExpressEligible(order: {
  pincode: string;
  isExpressEligible?: boolean;
}): boolean {
  if (typeof order.isExpressEligible === 'boolean') {
    return order.isExpressEligible;
  }
  return getLocalPincodeDistance(order.pincode).isWithinExpressRadius;
}

export function getOrderDeliveredMinutes(order: {
  order_placed_at?: string;
  orderTimestamp?: number;
  delivered_at?: string;
}): number | null {
  if (!order.delivered_at) return null;
  const placedMs = order.order_placed_at
    ? Date.parse(order.order_placed_at)
    : order.orderTimestamp ?? NaN;
  const deliveredMs = Date.parse(order.delivered_at);
  if (!Number.isFinite(placedMs) || !Number.isFinite(deliveredMs) || deliveredMs <= placedMs) {
    return null;
  }
  return Math.max(1, Math.round((deliveredMs - placedMs) / 60_000));
}
