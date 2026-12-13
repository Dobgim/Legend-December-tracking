// Where is the package on its route?
//
// Movement is stored with the shipment (so every visitor sees the same
// position) as distance already covered plus, while moving, the time it
// started moving and its speed:
//
//   covered(now) = km + (since ? kmh * hours(now - since) : 0)
//
// - IN TRANSIT / OUT FOR DELIVERY: moving at the real-world speed of the mode.
// - ON HOLD (and any other status): frozen exactly where it is.
// - Back to IN TRANSIT: continues from that same point.
// - DELIVERED / PICKED UP: shown at the destination.

import type { Movement, Shipment } from './types';

export const MOVING_STATUSES = ['IN TRANSIT', 'OUT FOR DELIVERY'];
export const isMovingStatus = (s: string) => MOVING_STATUSES.includes(s);

/** Real-world cruising speed (km/h) for the shipment type chosen in the admin dashboard. */
export function modeSpeedKmh(service: string): number {
  const t = (service || '').toLowerCase();
  if (/air|flight|plane|express|pet/.test(t)) return 800; // cargo aircraft (pets travel by air)
  if (/sea|ocean|ship|vessel|marine/.test(t)) return 35; // container ship, about 19 knots
  if (/rail|train/.test(t)) return 60; // freight train
  return 65; // road haulage: land transport, customs clearance, 3PL
}

/** Kilometres covered at `now` (not capped; the map caps it at the route length). */
export function coveredKm(m: Movement, now = Date.now()): number {
  if (!m.since) return m.km;
  const since = new Date(m.since).getTime();
  if (Number.isNaN(since)) return m.km;
  return m.km + (m.kmh * Math.max(0, now - since)) / 3_600_000;
}

/** When position tracking was introduced. Older in-transit shipments start from their origin at this time. */
const TRACKING_START = Date.parse('2026-12-04T00:00:00Z');

/**
 * Movement state for shipments saved before movement was tracked: if already
 * in transit, it has been moving from its origin since its ship date or since
 * tracking was introduced, whichever is later. Same answer for every visitor.
 */
export function legacyMovement(s: Shipment): Movement {
  if (!isMovingStatus(s.status)) return { km: 0, since: null, kmh: 0 };
  const sd = s.shipDate ? new Date(s.shipDate).getTime() : NaN;
  const start = Math.min(Math.max(Number.isNaN(sd) ? TRACKING_START : sd, TRACKING_START), Date.now());
  return { km: 0, since: new Date(start).toISOString(), kmh: modeSpeedKmh(s.service) };
}

export const movementOf = (s: Shipment): Movement => s.movement ?? legacyMovement(s);

/** Movement state to save when the admin saves `next` (old is the stored version). */
export function nextMovement(old: Shipment | null, next: Shipment, now = Date.now()): Movement {
  const prev = old ? movementOf(old) : { km: 0, since: null, kmh: 0 };
  // Freeze at the exact distance covered so far.
  const km = coveredKm(prev, now);
  if (isMovingStatus(next.status)) {
    return { km, since: new Date(now).toISOString(), kmh: modeSpeedKmh(next.service) };
  }
  return { km, since: null, kmh: 0 };
}
