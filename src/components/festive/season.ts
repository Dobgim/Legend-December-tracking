/** Christmas decorations show from 1 December to 6 January each year. */
export function isFestiveSeason(d = new Date()): boolean {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

export const FESTIVE = isFestiveSeason();
