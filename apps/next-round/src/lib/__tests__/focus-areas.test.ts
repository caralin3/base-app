import { cellArea, tagArea } from '@/lib/progress/areas';
import {
  computeAreaStats,
  rankStruggles,
  topFocusAreas,
  weightedAccuracy,
} from '@/lib/progress/focus-areas';
import { applyAttempt } from '@/lib/progress/record';
import type { Attempt } from '@/lib/progress/types';
import { DAY_MS } from '@/lib/utils/dates';

import { attemptWith, card, indexOf, mcq, NOW, problem, pseudo } from './fixtures';

const content = indexOf([
  ...Array.from({ length: 6 }, (_, i) => mcq(`r${i}`, { tags: ['react'] })),
  ...Array.from({ length: 6 }, (_, i) =>
    mcq(`c${i}`, { tags: ['caching'], topic: 'backend' })
  ),
  card('f1', { tags: ['trees'], topic: 'data-structures' }),
  problem('p1'),
  pseudo('bs'),
]);

const statOf = (attempts: Record<string, Attempt>, id: string, opts = {}) =>
  computeAreaStats(attempts, content, { now: NOW, ...opts }).find(
    (s) => s.id === id
  );

describe('focus areas', () => {
  it('needs at least 5 attempts before flagging an area', () => {
    const attempts = { r0: attemptWith([0, 0, 0, 0]) };
    expect(statOf(attempts, tagArea('react'))?.status).toBe('new');
    expect(rankStruggles(computeAreaStats(attempts, content, { now: NOW }))).toEqual([]);
  });

  it('flags low accuracy as Needs work and high as Strong', () => {
    const weak = Object.fromEntries(
      [0, 1, 2, 3, 4].map((i) => [`r${i}`, attemptWith([0])])
    );
    expect(statOf(weak, tagArea('react'))?.status).toBe('needs-work');
    const strong = Object.fromEntries(
      [0, 1, 2, 3, 4].map((i) => [`c${i}`, attemptWith([1])])
    );
    expect(statOf(strong, tagArea('caching'))?.status).toBe('strong');
  });

  it('weights recent results, so an area recovers', () => {
    expect(weightedAccuracy(attemptWith([0, 0, 0, 1, 1, 1]).history)).toBeGreaterThan(0.5);
    expect(weightedAccuracy(attemptWith([1, 1, 1, 0, 0, 0]).history)).toBeLessThan(0.5);

    let attempts: Record<string, Attempt> = {};
    for (let d = 20; d > 14; d--) {
      attempts = applyAttempt(attempts, { key: 'r0', score: 0, at: NOW - d * DAY_MS });
    }
    for (let d = 3; d >= 0; d--) {
      attempts = applyAttempt(attempts, { key: 'r0', score: 1, at: NOW - d * DAY_MS });
    }
    const s = statOf(attempts, tagArea('react'));
    expect(s?.trend).toBe('up');
    expect(s?.status).toBe('improving');
  });

  it('feeds pattern and complexity drills into their tags', () => {
    const attempts = {
      'p1#pattern': attemptWith([0, 0, 0, 0, 0]),
      'p1#complexity': attemptWith([1, 1, 1, 1, 1]),
      bs: attemptWith([0, 0, 0, 0, 0]),
    };
    expect(statOf(attempts, tagArea('pattern:hash-map'))?.status).toBe('needs-work');
    expect(statOf(attempts, tagArea('big-o'))?.status).toBe('strong');
    expect(statOf(attempts, tagArea('pattern:binary-search'))?.attempts).toBe(5);
  });

  it('feeds flashcard ratings into the card tags', () => {
    const attempts = { f1: attemptWith([0, 0, 0, 0, 0]) };
    expect(statOf(attempts, tagArea('trees'))?.status).toBe('needs-work');
    expect(statOf(attempts, cellArea('data-structures', 'mid'))?.status).toBe(
      'needs-work'
    );
  });

  it('puts pinned areas first and hides dismissed ones', () => {
    const attempts = Object.fromEntries(
      [0, 1, 2, 3, 4].map((i) => [`r${i}`, attemptWith([0])])
    );
    const stats = computeAreaStats(attempts, content, {
      now: NOW,
      pins: [tagArea('system-design')],
      dismissed: [cellArea('frontend', 'mid')],
    });
    expect(stats.find((s) => s.id === cellArea('frontend', 'mid'))).toBeUndefined();
    const top = topFocusAreas(stats, 3);
    expect(top[0].id).toBe(tagArea('system-design'));
    expect(top[1].id).toBe(tagArea('react'));
  });

  it('ranks misconceptions higher at equal accuracy', () => {
    const sure = attemptWith([0]);
    sure.history[0].misconception = true;
    const attempts = {
      ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`r${i}`, attemptWith([0])])),
      ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`c${i}`, sure])),
    };
    const ranked = rankStruggles(
      computeAreaStats(attempts, content, { now: NOW })
    ).filter((s) => s.kind === 'tag');
    expect(ranked[0].id).toBe(tagArea('caching'));
  });
});
