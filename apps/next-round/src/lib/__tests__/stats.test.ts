import { missedItemIds } from '@/lib/progress/missed';
import { applyActivity, recordAttempt } from '@/lib/progress/record';
import { currentStreak, longestStreak, todayCount } from '@/lib/progress/stats';
import type { DayActivity } from '@/lib/progress/types';
import { DAY_MS } from '@/lib/utils/dates';

import { NOW, progressWith } from './fixtures';

const answer = (activity: Record<string, DayActivity>, n: number, at: number) => {
  let a = activity;
  for (let i = 0; i < n; i++) a = applyActivity(a, 'mcq', at);
  return a;
};

describe('goal and streak', () => {
  it('counts a day toward the streak only when the goal is met', () => {
    let a: Record<string, DayActivity> = {};
    a = answer(a, 5, NOW - 2 * DAY_MS);
    a = answer(a, 5, NOW - DAY_MS);
    a = answer(a, 3, NOW);
    // Today is short of the goal, so the streak runs to yesterday.
    expect(currentStreak(a, 5, NOW)).toBe(2);
    a = answer(a, 2, NOW);
    expect(currentStreak(a, 5, NOW)).toBe(3);
    expect(todayCount(a, NOW)).toBe(5);
  });

  it('breaks the streak on a missed day', () => {
    let a: Record<string, DayActivity> = {};
    a = answer(a, 5, NOW - 3 * DAY_MS);
    a = answer(a, 5, NOW - 2 * DAY_MS);
    a = answer(a, 5, NOW);
    expect(currentStreak(a, 5, NOW)).toBe(1);
    expect(longestStreak(a, 5)).toBe(2);
  });
});

describe('missed items', () => {
  it('keeps an item missed until it is answered correctly', () => {
    let data = progressWith({});
    data = { ...data, ...recordAttempt(data, { key: 'q1', kind: 'mcq', score: 0, at: NOW }) };
    expect(missedItemIds(data.attempts)).toEqual(['q1']);
    data = { ...data, ...recordAttempt(data, { key: 'q1', kind: 'mcq', score: 1, at: NOW + 1 }) };
    expect(missedItemIds(data.attempts)).toEqual([]);
  });

  it('lists misconceptions first and ignores drill keys', () => {
    let data = progressWith({});
    data = { ...data, ...recordAttempt(data, { key: 'a', score: 0, at: NOW + 5 }) };
    data = { ...data, ...recordAttempt(data, { key: 'b', score: 0, misconception: true, at: NOW }) };
    data = { ...data, ...recordAttempt(data, { key: 'p#pattern', score: 0, at: NOW }) };
    expect(missedItemIds(data.attempts)).toEqual(['b', 'a']);
  });

  it('counts only item answers toward daily activity', () => {
    const data = progressWith({});
    const next = recordAttempt(data, { key: 'p#pattern', score: 1, at: NOW });
    expect(next.activity).toEqual({});
  });
});
