import { GOOGLE_MAPS_KEY } from './config';

let loader: Promise<typeof google.maps> | null = null;

/** Loads the Google Maps JS API once and resolves with `google.maps`. */
export function loadGoogleMaps(): Promise<typeof google.maps> {
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.google?.maps) {
      resolve(window.google.maps);
      return;
    }
    const cb = '__pcfMapsReady';
    (window as unknown as Record<string, () => void>)[cb] = () => {
      const g = window.google.maps;
      Promise.all([g.importLibrary('maps'), g.importLibrary('geocoding'), g.importLibrary('marker')])
        .then(() => resolve(window.google.maps))
        .catch(reject);
    };
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_KEY}&libraries=geometry&loading=async&callback=${cb}`;
    s.async = true;
    s.onerror = () => {
      loader = null;
      reject(new Error('Google Maps failed to load'));
    };
    document.head.appendChild(s);
  });
  return loader;
}

export async function geocode(place: string): Promise<[number, number] | null> {
  const maps = await loadGoogleMaps();
  const geocoder = new maps.Geocoder();
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(null), 20000);
    geocoder.geocode({ address: place }, (results, status) => {
      clearTimeout(timeout);
      if (status === 'OK' && results && results[0]) {
        const loc = results[0].geometry.location;
        resolve([loc.lat(), loc.lng()]);
      } else {
        resolve(null);
      }
    });
  });
}

/** Package marker drawn as an SVG box icon (no emoji). */
export const PACKAGE_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
<circle cx="24" cy="24" r="21" fill="#ff6a13" stroke="#ffffff" stroke-width="3"/>
<g fill="none" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
<path d="M24 13l9 5v12l-9 5-9-5V18z"/><path d="M15 18l9 5 9-5"/><path d="M24 23v12"/><path d="M19.5 15.5l9 5"/>
</g></svg>`;
