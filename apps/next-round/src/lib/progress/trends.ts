import type { Level } from '@/lib/types/content';
import { addDays, dayKey, shortDay } from '@/lib/utils/dates';

import type { DayActivity, ReadinessPoint } from './types';

/** Days covered by a trend chart. */
export type TrendRange = 7 | 30 | 90;

export const TREND_RANGES: TrendRange[] = [7, 30, 90];

/** Ranges this long are grouped by week instead of by day. */
const WEEKLY_FROM = 90;

export type TrendBucket = {
  /** First day of the bucket, `YYYY-MM-DD`. */
  start: string;
  /** Every day in the bucket, oldest first. */
  days: string[];
  /** e.g. `Jun 15`, the bucket's first day. */
  label: string;
};

export type TrendPoint<V> = TrendBucket & { value: V };

export const isWeekly = (range: TrendRange) => range >= WEEKLY_FROM;

/**
 * The days of a range, ending today: one bucket per day, or for long ranges
 * one per 7 days, with the last week ending today.
 */
export const trendBuckets = (range: TrendRange, now: number): TrendBucket[] => {
  const today = dayKey(now);
  const size = isWeekly(range) ? 7 : 1;
  const count = Math.ceil(range / size);
  return Array.from({ length: count }, (_, i) => {
    const offset = (count - 1 - i) * size;
    const days = Array.from({ length: size }, (_, d) =>
      addDays(today, -(offset + size - 1 - d))
    );
    return { start: days[0], days, label: shortDay(days[0]) };
  });
};

/** Answers per bucket; days without practice count as 0. */
export const activitySeries = (
  activity: Record<string, DayActivity>,
  range: TrendRange,
  now: number
): TrendPoint<number>[] =>
  trendBuckets(range, now).map((b) => ({
    ...b,
    value: b.days.reduce((sum, d) => sum + (activity[d]?.total ?? 0), 0),
  }));

/**
 * Average score per bucket, 0–1. `null` where no scored answers were saved,
 * including days from before scores were kept.
 */
export const accuracySeries = (
  activity: Record<string, DayActivity>,
  range: TrendRange,
  now: number
): TrendPoint<number | null>[] =>
  trendBuckets(range, now).map((b) => {
    let score = 0;
    let scored = 0;
    for (const d of b.days) {
      score += activity[d]?.score ?? 0;
      scored += activity[d]?.scored ?? 0;
    }
    return { ...b, value: scored ? score / scored : null };
  });

/** Average accuracy over a whole range, or `null` if nothing was scored. */
export const rangeAccuracy = (
  activity: Record<string, DayActivity>,
  range: TrendRange,
  now: number
) => {
  let score = 0;
  let scored = 0;
  for (const b of trendBuckets(range, now)) {
    for (const d of b.days) {
      score += activity[d]?.score ?? 0;
      scored += activity[d]?.scored ?? 0;
    }
  }
  return scored ? score / scored : null;
};

/**
 * Readiness for one level at the end of each bucket. A day without a
 * snapshot keeps the last known value, even one from before the range;
 * buckets before the first snapshot are `null`.
 */
export const readinessSeries = (
  history: Record<string, ReadinessPoint>,
  level: Level,
  range: TrendRange,
  now: number
): TrendPoint<number | null>[] => {
  const known = Object.keys(history)
    .filter((d) => history[d].level === level)
    .sort();
  const buckets = trendBuckets(range, now);
  let i = 0;
  let last: number | null = null;
  return buckets.map((b) => {
    const end = b.days[b.days.length - 1];
    while (i < known.length && known[i] <= end) {
      last = history[known[i]].score;
      i += 1;
    }
    return { ...b, value: last };
  });
};
