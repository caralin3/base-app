import { memoryProgressRepository } from '@/lib/progress/repository';
import { createProgressStore } from '@/lib/progress/store';
import { applyActivity } from '@/lib/progress/record';
import {
  accuracySeries,
  activitySeries,
  rangeAccuracy,
  readinessSeries,
  trendBuckets,
} from '@/lib/progress/trends';
import type { DayActivity, ReadinessPoint } from '@/lib/progress/types';
import { DAY_MS, dayKey } from '@/lib/utils/dates';

import { indexOf, mcq, NOW } from './fixtures';

const flush = () => new Promise((r) => setTimeout(r, 0));

const day = (total: number, score?: number, scored?: number): DayActivity => ({
  mcq: total,
  flashcard: 0,
  coding: 0,
  pseudocode: 0,
  total,
  ...(score !== undefined ? { score, scored } : {}),
});

describe('trend buckets', () => {
  it('has one bucket per day for short ranges, ending today', () => {
    const b = trendBuckets(7, NOW);
    expect(b).toHaveLength(7);
    expect(b[6].start).toBe('2026-06-15');
    expect(b[0].start).toBe('2026-06-09');
    expect(b.every((x) => x.days.length === 1)).toBe(true);
  });

  it('crosses month boundaries', () => {
    const b = trendBuckets(30, NOW);
    expect(b).toHaveLength(30);
    expect(b[0].start).toBe('2026-05-17');
    expect(b[16].start).toBe('2026-06-02');
  });

  it('groups 90 days into 13 weeks, the last ending today', () => {
    const b = trendBuckets(90, NOW);
    expect(b).toHaveLength(13);
    expect(b.every((x) => x.days.length === 7)).toBe(true);
    expect(b[12].days[6]).toBe('2026-06-15');
    expect(b[12].start).toBe('2026-06-09');
    expect(b[11].days[6]).toBe('2026-06-08');
  });
});

describe('activity and accuracy series', () => {
  const activity: Record<string, DayActivity> = {
    '2026-06-15': day(4, 3, 4),
    '2026-06-14': day(2, 1, 2),
    // Recorded before scores were kept.
    '2026-06-12': day(6),
    '2026-05-01': day(9, 9, 9),
  };

  it('fills days without practice with 0', () => {
    const s = activitySeries(activity, 7, NOW);
    expect(s.map((p) => p.value)).toEqual([0, 0, 0, 6, 0, 2, 4]);
  });

  it('sums answers per week', () => {
    const s = activitySeries(activity, 90, NOW);
    expect(s[12].value).toBe(12);
    expect(s.reduce((a, p) => a + p.value, 0)).toBe(21);
  });

  it('leaves accuracy empty for days without scores', () => {
    const s = accuracySeries(activity, 7, NOW);
    expect(s.map((p) => p.value)).toEqual([
      null,
      null,
      null,
      null,
      null,
      0.5,
      0.75,
    ]);
    expect(rangeAccuracy(activity, 7, NOW)).toBeCloseTo(4 / 6);
    expect(accuracySeries(activity, 90, NOW)[12].value).toBeCloseTo(4 / 6);
  });

  it('has no accuracy when nothing in range was scored', () => {
    expect(rangeAccuracy({ '2026-06-15': day(3) }, 7, NOW)).toBeNull();
  });

  it('keeps score totals as answers are recorded', () => {
    let a: Record<string, DayActivity> = { [dayKey(NOW)]: day(2) };
    a = applyActivity(a, 'mcq', NOW, 1);
    a = applyActivity(a, 'flashcard', NOW, 0.5);
    a = applyActivity(a, 'mcq', NOW);
    expect(a[dayKey(NOW)]).toMatchObject({
      total: 5,
      mcq: 4,
      flashcard: 1,
      score: 1.5,
      scored: 2,
    });
  });
});

describe('readiness series', () => {
  const history: Record<string, ReadinessPoint> = {
    '2026-06-01': { level: 'senior', score: 0.2 },
    '2026-06-11': { level: 'senior', score: 0.3 },
    '2026-06-12': { level: 'mid', score: 0.9 },
    '2026-06-14': { level: 'senior', score: 0.45 },
  };

  it('carries the last value forward, also from before the range', () => {
    const s = readinessSeries(history, 'senior', 7, NOW);
    expect(s.map((p) => p.value)).toEqual([
      0.2, 0.2, 0.3, 0.3, 0.3, 0.45, 0.45,
    ]);
  });

  it('only uses the given level', () => {
    const s = readinessSeries(history, 'mid', 7, NOW);
    expect(s.map((p) => p.value)).toEqual([
      null,
      null,
      null,
      0.9,
      0.9,
      0.9,
      0.9,
    ]);
  });

  it('uses the last value in each week', () => {
    const s = readinessSeries(history, 'senior', 90, NOW);
    expect(s[12].value).toBe(0.45);
    expect(s[11].value).toBe(0.2);
    expect(s[0].value).toBeNull();
  });
});

describe('readiness snapshots in the store', () => {
  const content = indexOf([
    mcq('s1', { level: 'senior', topic: 'frontend' }),
    mcq('s2', { level: 'senior', topic: 'frontend' }),
  ]);

  const makeStore = async (withContent: boolean) => {
    const store = createProgressStore(
      memoryProgressRepository(),
      withContent ? { content } : {}
    );
    await flush();
    store.getState().updatePrefs({ topics: ['frontend'], targetLevel: 'senior' });
    return store;
  };

  it('saves today’s readiness after each answer', async () => {
    const store = await makeStore(true);
    store
      .getState()
      .recordAttempt({ key: 's1', kind: 'mcq', score: 1, at: NOW - DAY_MS });
    store.getState().rateCard('s2', 'good', NOW, 'mcq');
    const h = store.getState().readinessHistory;
    expect(h[dayKey(NOW - DAY_MS)]).toEqual({ level: 'senior', score: 0.5 });
    expect(h[dayKey(NOW)]).toEqual({ level: 'senior', score: 1 });
  });

  it('saves a new point when the target level changes', async () => {
    const store = await makeStore(true);
    store.getState().updatePrefs({ targetLevel: 'staff' });
    const points = Object.values(store.getState().readinessHistory);
    expect(points.some((p) => p.level === 'staff')).toBe(true);
  });

  it('skips snapshots without content', async () => {
    const store = await makeStore(false);
    store.getState().recordAttempt({ key: 's1', kind: 'mcq', score: 1, at: NOW });
    expect(store.getState().readinessHistory).toEqual({});
  });
});
