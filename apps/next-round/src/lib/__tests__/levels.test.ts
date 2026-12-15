import { cellArea } from '@/lib/progress/areas';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import { levelMix, splitCount } from '@/lib/progress/level-mix';
import { computeReadiness, readinessGaps } from '@/lib/progress/readiness';

import { attemptWith, indexOf, mcq, NOW } from './fixtures';

const content = indexOf([
  ...Array.from({ length: 6 }, (_, i) => mcq(`m${i}`, { level: 'mid' })),
  ...Array.from({ length: 5 }, (_, i) =>
    mcq(`s${i}`, { level: 'senior', tags: ['react'] })
  ),
]);

const mixFor = (scores: number[]) => {
  const attempts = Object.fromEntries(
    scores.map((s, i) => [`m${i}`, attemptWith([s])])
  );
  return levelMix({
    currentLevel: 'mid',
    targetLevel: 'senior',
    topics: ['frontend'],
    stats: computeAreaStats(attempts, content, { now: NOW }),
  });
};

describe('level mix', () => {
  it('starts at 60/40 current/target', () => {
    expect(mixFor([])).toEqual([
      { level: 'mid', share: 0.6 },
      { level: 'senior', share: 0.4 },
    ]);
  });

  it('shifts toward the target as the current level becomes strong', () => {
    const [current] = mixFor([1, 1, 1, 1, 1, 1]);
    expect(current.share).toBeCloseTo(0.3);
    const [mid] = mixFor([1, 1, 1, 0, 1, 1]);
    expect(mid.share).toBeLessThan(0.6);
    expect(mid.share).toBeGreaterThan(0.3);
  });

  it('uses one level when current equals target', () => {
    expect(
      levelMix({ currentLevel: 'staff', targetLevel: 'staff', topics: [], stats: [] })
    ).toEqual([{ level: 'staff', share: 1 }]);
  });

  it('splits counts by largest remainder', () => {
    expect(
      splitCount(5, [
        { level: 'mid', share: 0.6 },
        { level: 'senior', share: 0.4 },
      ]).map((x) => x.count)
    ).toEqual([3, 2]);
  });
});

describe('readiness', () => {
  const base = { content, targetLevel: 'senior' as const, topics: ['frontend' as const] };

  it('is 0 with no attempts', () => {
    expect(computeReadiness({ ...base, attempts: {} }).score).toBe(0);
  });

  it('rises with coverage and accuracy, and nudges up at 80%', () => {
    const some = computeReadiness({
      ...base,
      attempts: { s0: attemptWith([1]), s1: attemptWith([1]) },
    });
    expect(some.score).toBeCloseTo(0.4);
    expect(some.suggestNext).toBeUndefined();
    const most = computeReadiness({
      ...base,
      attempts: Object.fromEntries(
        [0, 1, 2, 3].map((i) => [`s${i}`, attemptWith([1])])
      ),
    });
    expect(most.score).toBeCloseTo(0.8);
    expect(most.suggestNext).toBe('staff');
  });

  it('lists target-level areas that need work', () => {
    const attempts = Object.fromEntries(
      [0, 1, 2, 3, 4].map((i) => [`s${i}`, attemptWith([0])])
    );
    const gaps = readinessGaps({
      ...base,
      stats: computeAreaStats(attempts, content, { now: NOW }),
    });
    expect(gaps.map((g) => g.id)).toEqual(
      expect.arrayContaining(['tag:react', cellArea('frontend', 'senior')])
    );
  });
});
