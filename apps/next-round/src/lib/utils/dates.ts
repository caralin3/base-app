export const DAY_MS = 24 * 60 * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day, e.g. `2026-12-14`. */
export const dayKey = (at: number | Date) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Midnight (local) of the day given as `YYYY-MM-DD`. */
export const parseDayKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
};

/** Whole calendar days from `from` to the day `toKey` (negative if past). */
export const daysUntil = (toKey: string, from: number) =>
  Math.round((parseDayKey(toKey) - parseDayKey(dayKey(from))) / DAY_MS);

export const addDays = (key: string, days: number) =>
  dayKey(parseDayKey(key) + days * DAY_MS + DAY_MS / 2);

/** "today", "yesterday" or "N days ago", by calendar day. */
export const daysAgoLabel = (at: number, now: number) => {
  const days = -daysUntil(dayKey(at), now);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
};

/** A short day label, e.g. `Jun 15`. */
export const shortDay = (key: string) =>
  new Date(parseDayKey(key)).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
