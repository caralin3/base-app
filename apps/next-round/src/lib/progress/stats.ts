import { addDays, dayKey } from '@/lib/utils/dates';

import type { DayActivity } from './types';

/** A day counts toward the streak when its answers reach the daily goal. */
export const goalMet = (day: DayActivity | undefined, goal: number) =>
  (day?.total ?? 0) >= Math.max(1, goal);

/**
 * Consecutive days the goal was met, ending today. If today's goal isn't met
 * yet, the streak still counts up to yesterday, so it isn't lost mid-day.
 */
export const currentStreak = (
  activity: Record<string, DayActivity>,
  goal: number,
  now: number
) => {
  let day = dayKey(now);
  if (!goalMet(activity[day], goal)) day = addDays(day, -1);
  let streak = 0;
  while (goalMet(activity[day], goal)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
};

export const longestStreak = (
  activity: Record<string, DayActivity>,
  goal: number
) => {
  const days = Object.keys(activity)
    .filter((d) => goalMet(activity[d], goal))
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | undefined;
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
};

export const todayCount = (
  activity: Record<string, DayActivity>,
  now: number
) => activity[dayKey(now)]?.total ?? 0;
