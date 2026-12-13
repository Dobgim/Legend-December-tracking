/** Stages shown on the tracking progress bar, in order. */
export const PROGRESS_STEPS = ['PENDING', 'IN TRANSIT', 'ON HOLD', 'OUT FOR DELIVERY', 'DELIVERED', 'PICKED UP'] as const;

/** Bar fill for each stage: the centre of its label, and 100% at the last stage (picked up by the receiver). */
export const STATUS_PCT: Record<string, number> = Object.fromEntries(
  PROGRESS_STEPS.map((st, i) => [st, i === PROGRESS_STEPS.length - 1 ? 100 : ((i + 0.5) / PROGRESS_STEPS.length) * 100]),
);

export const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending',
  'PICKED UP': 'Picked Up',
  'IN TRANSIT': 'In Transit',
  'OUT FOR DELIVERY': 'Out for Delivery',
  DELIVERED: 'Delivered',
  'ON HOLD': 'On Hold',
};

/** Tailwind classes for a status pill, on light and dark backgrounds. */
export function statusClasses(status: string, dark = false): string {
  const map: Record<string, [string, string]> = {
    PENDING: ['bg-amber-400/15 text-amber-500 ring-amber-400/30', 'bg-amber-400/15 text-amber-400 ring-amber-400/30'],
    'PICKED UP': ['bg-violet-400/15 text-violet-400 ring-violet-400/30', 'bg-violet-400/15 text-violet-400 ring-violet-400/30'],
    'IN TRANSIT': ['bg-sky-500/10 text-sky-500 ring-sky-500/30', 'bg-sky-400/15 text-sky-400 ring-sky-400/30'],
    'OUT FOR DELIVERY': ['bg-signal-500/10 text-signal-600 ring-signal-500/30', 'bg-signal-500/15 text-signal-400 ring-signal-500/30'],
    DELIVERED: ['bg-green-500/10 text-green-600 ring-green-500/30', 'bg-green-500/15 text-green-400 ring-green-500/30'],
    'ON HOLD': ['bg-red-500/10 text-red-600 ring-red-500/30', 'bg-red-500/15 text-red-400 ring-red-500/30'],
  };
  const pair = map[status] ?? map.PENDING;
  return pair[dark ? 1 : 0];
}

export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Smooth quadratic Bezier between two points (same shape as the old map). */
export function buildCurve(a: [number, number], b: [number, number]): [number, number][] {
  const pts: [number, number][] = [];
  const midLat = (a[0] + b[0]) / 2;
  const midLng = (a[1] + b[1]) / 2;
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ctrl: [number, number] = [midLat + dist * 0.2, midLng];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    pts.push([
      (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * ctrl[0] + t * t * b[0],
      (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * ctrl[1] + t * t * b[1],
    ]);
  }
  return pts;
}
