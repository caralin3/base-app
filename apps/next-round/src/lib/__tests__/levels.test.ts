import { cellArea } from '@/lib/progress/areas';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import {
  describeLevel,
  describeMix,
  levelMix,
  splitCount,
} from '@/lib/progress/level-mix';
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
  const shares = (mix: { level: string; share: number }[]) =>
    Object.fromEntries(mix.map((m) => [m.level, m.share]));

  it('starts at 40% target, with the rest on lower levels, nearest first', () => {
    const mix = shares(mixFor([]));
    expect(mix.senior).toBeCloseTo(0.4);
    expect(mix.mid).toBeCloseTo(0.48);
    expect(mix.beginner).toBeCloseTo(0.12);
  });

  it('shifts toward the target as the current level becomes strong', () => {
    const strong = shares(mixFor([1, 1, 1, 1, 1, 1]));
    expect(strong.senior).toBeCloseTo(0.7);
    // Mid is mastered, so it drops to its maintenance weight.
    expect(strong.mid).toBeCloseTo((0.3 * 0.25) / (0.25 + 0.25));
    const partial = shares(mixFor([1, 1, 1, 0, 1, 1]));
    expect(partial.senior).toBeGreaterThan(0.4);
    expect(partial.senior).toBeLessThan(0.7);
  });

  it('keeps 70% on the target and reviews lower levels when already there', () => {
    const mix = shares(
      levelMix({
        currentLevel: 'senior',
        targetLevel: 'senior',
        topics: [],
        stats: [],
      })
    );
    expect(mix.senior).toBeCloseTo(0.7);
    expect(mix.mid).toBeCloseTo(0.24);
    expect(mix.beginner).toBeCloseTo(0.06);
    expect(mix.staff).toBeUndefined();
  });

  it('never goes above the target, and shares sum to 1', () => {
    const mix = levelMix({
      currentLevel: 'mid',
      targetLevel: 'staff',
      topics: [],
      stats: [],
    });
    expect(mix[0].level).toBe('staff');
    expect(mix.reduce((a, m) => a + m.share, 0)).toBeCloseTo(1);
    expect(
      levelMix({
        currentLevel: 'beginner',
        targetLevel: 'beginner',
        topics: [],
        stats: [],
      })
    ).toEqual([{ level: 'beginner', share: 1 }]);
  });

  it('describes the mix in words', () => {
    expect(describeMix(mixFor([]))).toBe(
      'Mostly Mid-level, plus Senior and Beginner review.'
    );
    expect(describeMix([{ level: 'beginner', share: 1 }])).toBe(
      'All Beginner.'
    );
  });

  it('describes a single level', () => {
    expect(describeLevel('senior')).toBe(
      'Only Senior questions. Performance, security, databases and graphs.'
    );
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
  const base = {
    content,
    targetLevel: 'senior' as const,
    topics: ['frontend' as const],
  };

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
