import { GOOGLE_MAPS_KEY } from './config';

let loader: Promise<typeof google.maps> | null = null;
let authFailed = false;
const authListeners = new Set<() => void>();
const geocodeCache = new Map<string, [number, number]>();
const CACHE_PREFIX = 'pcl_geo_v1:';

export function hasGoogleMapsAuthFailed(): boolean {
  return authFailed;
}

export function onGoogleMapsAuthFailure(cb: () => void): () => void {
  authListeners.add(cb);
  if (authFailed) cb();
  return () => authListeners.delete(cb);
}

function triggerAuthFailure() {
  if (authFailed) return;
  authFailed = true;
  console.warn('Google Maps authentication failed (check API key, billing, and HTTP referrer restrictions). Falling back to OpenStreetMap.');
  authListeners.forEach((cb) => cb());
}

if (typeof window !== 'undefined') {
  const prev = (window as unknown as Record<string, (() => void) | undefined>).gm_authFailure;
  (window as unknown as Record<string, () => void>).gm_authFailure = () => {
    if (typeof prev === 'function') prev();
    triggerAuthFailure();
  };
}

/** Loads the Google Maps JS API once and resolves with `google.maps`. */
export function loadGoogleMaps(): Promise<typeof google.maps> {
  if (authFailed) return Promise.reject(new Error('Google Maps auth failed'));
  if (!GOOGLE_MAPS_KEY) {
    triggerAuthFailure();
    return Promise.reject(new Error('Google Maps API key missing'));
  }
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.google?.maps) {
      resolve(window.google.maps);
      return;
    }
    const cb = '__pcfMapsReady';
    const timeout = setTimeout(() => {
      loader = null;
      reject(new Error('Google Maps load timed out'));
    }, 15000);
    (window as unknown as Record<string, () => void>)[cb] = () => {
      clearTimeout(timeout);
      const g = window.google.maps;
      Promise.all([g.importLibrary('maps'), g.importLibrary('geocoding'), g.importLibrary('marker')])
        .then(() => resolve(window.google.maps))
        .catch((err) => {
          loader = null;
          reject(err);
        });
    };
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_KEY}&libraries=geometry&loading=async&callback=${cb}`;
    s.async = true;
    s.onerror = () => {
      clearTimeout(timeout);
      loader = null;
      reject(new Error('Google Maps failed to load'));
    };
    document.head.appendChild(s);
  });
  return loader;
}

function readCache(key: string): [number, number] | null {
  const mem = geocodeCache.get(key);
  if (mem) return mem;
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 2 && Number.isFinite(parsed[0]) && Number.isFinite(parsed[1])) {
      const coords: [number, number] = [parsed[0], parsed[1]];
      geocodeCache.set(key, coords);
      return coords;
    }
  } catch {
    // sessionStorage unavailable
  }
  return null;
}

function writeCache(key: string, coords: [number, number]) {
  geocodeCache.set(key, coords);
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(coords));
  } catch {
    // ignore quota errors
  }
}

function parseCoords(raw: string): [number, number] | null {
  const m = raw.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

function queryCandidates(place: string): string[] {
  const clean = place.trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const out: string[] = [clean];
  const parts = clean.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) out.push(parts.slice(-3).join(', '));
  if (parts.length >= 2) out.push(parts.slice(-2).join(', '));
  if (parts.length >= 2) out.push(parts[parts.length - 1]);
  return [...new Set(out)];
}

async function fetchJsonWithTimeout<T>(url: string, ms = 7000): Promise<T | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function googleGeocodeOnce(maps: typeof google.maps, address: string): Promise<[number, number] | null> {
  return new Promise((resolve) => {
    const geocoder = new maps.Geocoder();
    const timeout = setTimeout(() => resolve(null), 6000);
    geocoder.geocode({ address }, (results, status) => {
      clearTimeout(timeout);
      if (status === 'OK' && results && results[0]) {
        const loc = results[0].geometry.location;
        resolve([loc.lat(), loc.lng()]);
      } else {
        console.warn(`Google Geocoder status for "${address}":`, status);
        resolve(null);
      }
    });
  });
}

async function nominatimGeocode(q: string): Promise<[number, number] | null> {
  const data = await fetchJsonWithTimeout<Array<{ lat?: string; lon?: string }>>(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`,
  );
  const first = data?.[0];
  if (!first?.lat || !first?.lon) return null;
  const lat = Number(first.lat);
  const lng = Number(first.lon);
  return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
}

async function photonGeocode(q: string): Promise<[number, number] | null> {
  const data = await fetchJsonWithTimeout<{ features?: Array<{ geometry?: { coordinates?: [number, number] } }> }>(
    `https://photon.komoot.io/api/?limit=1&q=${encodeURIComponent(q)}`,
  );
  const coords = data?.features?.[0]?.geometry?.coordinates;
  if (!coords || coords.length < 2) return null;
  const lng = Number(coords[0]);
  const lat = Number(coords[1]);
  return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
}

/**
 * Resolves a location name or address to [lat, lng].
 * Tries Google Maps Geocoder first, then falls back to free OpenStreetMap
 * Nominatim / Photon geocoders (and progressively simpler address parts) so
 * shipments always display on the map even if Google Geocoder denies/misses it.
 */
export async function geocode(place: string): Promise<[number, number] | null> {
  const direct = parseCoords(place);
  if (direct) return direct;

  const key = place.trim().toLowerCase();
  if (!key) return null;
  const cached = readCache(key);
  if (cached) return cached;

  const candidates = queryCandidates(place);

  // 1. Try Google Geocoder first when available (full address, then simplified if needed).
  if (!authFailed && GOOGLE_MAPS_KEY) {
    try {
      const maps = await loadGoogleMaps();
      for (const q of candidates) {
        if (authFailed) break;
        const res = await googleGeocodeOnce(maps, q);
        if (res) {
          writeCache(key, res);
          return res;
        }
      }
    } catch {
      // Google Maps failed to load or authenticate — fall through to OpenStreetMap geocoders.
    }
  }

  // 2. Fall back to Nominatim & Photon so the map still renders for every location.
  for (const q of candidates) {
    const nom = await nominatimGeocode(q);
    if (nom) {
      writeCache(key, nom);
      return nom;
    }
    const ph = await photonGeocode(q);
    if (ph) {
      writeCache(key, ph);
      return ph;
    }
  }

  return null;
}

/** Package marker drawn as an SVG box icon (no emoji). */
export const PACKAGE_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
<circle cx="24" cy="24" r="21" fill="#ff6a13" stroke="#ffffff" stroke-width="3"/>
<g fill="none" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
<path d="M24 13l9 5v12l-9 5-9-5V18z"/><path d="M15 18l9 5 9-5"/><path d="M24 23v12"/><path d="M19.5 15.5l9 5"/>
</g></svg>`;
