import { Gauge, Loader2, MapPinOff, Navigation, PauseCircle, Route } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { geocode, loadGoogleMaps, PACKAGE_ICON_SVG } from '../lib/googleMaps';
import { coveredKm, isMovingStatus, movementOf } from '../lib/movement';
import { buildCurve, haversineKm } from '../lib/status';
import type { Shipment } from '../lib/types';

interface Live {
  covered: number;
  route: number;
  kmh: number;
}

/**
 * Live route map. The package position comes from the shipment's stored
 * movement, so every visitor sees the same spot:
 * moving while IN TRANSIT / OUT FOR DELIVERY at the real speed of its mode,
 * frozen in place while ON HOLD, and continuing from there when resumed.
 */
export function ShipmentMap({ shipment }: { shipment: Shipment }) {
  const el = useRef<HTMLDivElement>(null);
  const latest = useRef(shipment);
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [live, setLive] = useState<Live | null>(null);

  // Polling on the tracking page passes fresh data in; the map reads it each tick.
  useEffect(() => {
    latest.current = shipment;
  }, [shipment]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;
    const { origin, destination } = shipment;

    (async () => {
      try {
        const maps = await loadGoogleMaps();
        const [a, b] = await Promise.all([geocode(origin), geocode(destination)]);
        if (cancelled) return;
        if (!a || !b || !el.current) {
          setState('unavailable');
          return;
        }
        setState('ready');

        const map = new maps.Map(el.current, {
          zoom: 4,
          center: { lat: (a[0] + b[0]) / 2, lng: (a[1] + b[1]) / 2 },
          scrollwheel: false,
          streetViewControl: false,
          fullscreenControl: false,
          mapTypeControl: false,
          styles: [
            { featureType: 'poi', stylers: [{ visibility: 'off' }] },
            { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9dbe8' }] },
          ],
        });
        const bounds = new maps.LatLngBounds();
        bounds.extend({ lat: a[0], lng: a[1] });
        bounds.extend({ lat: b[0], lng: b[1] });
        map.fitBounds(bounds, 60);

        const dot = (pos: [number, number], color: string, title: string, label: string) => {
          const m = new maps.Marker({
            position: { lat: pos[0], lng: pos[1] },
            map,
            title,
            zIndex: 10,
            icon: { path: maps.SymbolPath.CIRCLE, scale: 9, fillColor: color, fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 },
          });
          m.addListener('click', () =>
            new maps.InfoWindow({ content: `<div style="font-weight:700;font-size:13px">${label}</div><div style="font-size:12px;color:#555">${title}</div>` }).open(map, m),
          );
        };
        dot(a, '#16a34a', origin, 'Origin');
        dot(b, '#dc2626', destination, 'Destination');

        const curve = buildCurve(a, b);
        const path = curve.map(([lat, lng]) => ({ lat, lng }));
        new maps.Polyline({
          path,
          map,
          strokeOpacity: 0,
          icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.55, strokeColor: '#45536f', scale: 2 }, offset: '0', repeat: '12px' }],
        });
        const done = new maps.Polyline({ path: [], map, strokeColor: '#ff6a13', strokeOpacity: 0.9, strokeWeight: 4 });

        const routeKm = Math.max(haversineKm(a, b) * 1.05, 1);

        const posAt = (km: number) => {
          const f = (Math.min(km, routeKm) / routeKm) * (curve.length - 1);
          const i = Math.floor(f);
          const j = Math.min(i + 1, curve.length - 1);
          const t = f - i;
          return { i, p: { lat: curve[i][0] + (curve[j][0] - curve[i][0]) * t, lng: curve[i][1] + (curve[j][1] - curve[i][1]) * t } };
        };

        const kmNow = () => {
          const s = latest.current;
          if (s.status === 'DELIVERED' || s.status === 'PICKED UP') return routeKm;
          return Math.min(Math.max(coveredKm(movementOf(s)), 0), routeKm);
        };

        const start = posAt(kmNow());
        const pkg = new maps.Marker({
          position: start.p,
          map,
          title: 'Your package',
          zIndex: 1000,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(PACKAGE_ICON_SVG),
            scaledSize: new maps.Size(46, 46),
            anchor: new maps.Point(23, 23),
          },
        });
        pkg.addListener('click', () =>
          new maps.InfoWindow({
            content: `<div style="font-weight:700;font-size:13px">Your package</div><div style="font-size:12px;color:#555">Status: ${latest.current.status}</div>`,
          }).open(map, pkg),
        );

        const tick = () => {
          const km = kmNow();
          const { i, p } = posAt(km);
          pkg.setPosition(p);
          done.setPath([...path.slice(0, i + 1), p]);
          const s = latest.current;
          setLive({ covered: km, route: routeKm, kmh: isMovingStatus(s.status) && km < routeKm ? movementOf(s).kmh : 0 });
        };
        tick();
        timer = setInterval(tick, 1000);
      } catch (err) {
        console.warn('Shipment map unavailable:', err);
        if (!cancelled) setState('unavailable');
      }
    })();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
    // The map is built once per route; live changes flow in through `latest`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shipment.id, shipment.origin, shipment.destination]);

  const status = shipment.status;
  const left = live ? Math.max(live.route - live.covered, 0) : 0;
  const hoursLeft = live && live.kmh ? left / live.kmh : 0;

  return (
    <div>
      <div className="relative h-[380px] overflow-hidden rounded-2xl bg-ink-50 ring-1 ring-ink-100 sm:h-[440px]">
        <div ref={el} className="h-full w-full" />
        {state !== 'ready' && (
          <div className="absolute inset-0 grid place-items-center">
            <img src="/images/world-map.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="relative flex flex-col items-center gap-2 rounded-2xl bg-white/90 px-6 py-4 text-sm text-ink-500 shadow">
              {state === 'loading' ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin text-signal-500" /> Plotting route...
                </>
              ) : (
                <>
                  <MapPinOff className="h-6 w-6 text-ink-400" /> Map unavailable for these locations
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {live && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Stat icon={Route} label="Distance covered" value={`${fmtKm(live.covered)} of ${fmtKm(live.route)}`} />
          <Stat
            icon={live.kmh ? Gauge : PauseCircle}
            label="Current speed"
            value={live.kmh ? `${live.kmh} km/h` : status === 'ON HOLD' ? 'On hold — stopped' : status === 'DELIVERED' || status === 'PICKED UP' ? 'Arrived' : 'Not moving yet'}
          />
          <Stat icon={Navigation} label="Remaining" value={live.kmh ? `${fmtKm(left)} · about ${fmtHours(hoursLeft)}` : `${fmtKm(left)}`} />
        </div>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Route; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-900 text-signal-400">
        <Icon className="h-5 w-5" />
      </span>
      <span>
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-400">{label}</span>
        <span className="font-semibold text-ink-900">{value}</span>
      </span>
    </div>
  );
}

const fmtKm = (km: number) => `${Math.round(km).toLocaleString()} km`;
function fmtHours(h: number) {
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min`;
  if (h < 48) return `${Math.round(h)} h`;
  return `${Math.round(h / 24)} days`;
}
