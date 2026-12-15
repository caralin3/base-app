import { tagArea } from '@/lib/progress/areas';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import {
  buildAssessmentSet,
  buildDailySet,
  buildFlashcardDeck,
  buildFocusSet,
  buildPracticeSet,
  evenSplit,
  REPEAT_COOLDOWN_MS,
} from '@/lib/progress/session-builder';
import { newCard } from '@/lib/progress/srs';
import type { ProgressData } from '@/lib/progress/types';
import { DAY_MS } from '@/lib/utils/dates';
import { seededRng } from '@/lib/utils/random';

import { attemptWith, card, indexOf, mcq, NOW, progressWith } from './fixtures';

const items = [
  ...Array.from({ length: 10 }, (_, i) => mcq(`m${i}`, { level: 'mid' })),
  ...Array.from({ length: 10 }, (_, i) => mcq(`s${i}`, { level: 'senior' })),
  ...Array.from({ length: 10 }, (_, i) =>
    mcq(`h${i}`, { tags: ['caching'], topic: 'backend' })
  ),
  ...Array.from({ length: 10 }, (_, i) => card(`f${i}`)),
];
const content = indexOf(items);

const input = (progress: ProgressData) => ({
  content,
  progress,
  stats: computeAreaStats(progress.attempts, content, {
    now: NOW,
    pins: progress.prefs.focusPins,
  }),
  now: NOW,
  rng: seededRng(1),
});

describe('session builder', () => {
  it('leans on the target level and reviews the levels below it', () => {
    const progress = progressWith({
      prefs: { topics: ['frontend'], currentLevel: 'mid', targetLevel: 'senior' },
    });
    const set = buildPracticeSet(input(progress), { count: 10 });
    expect(set).toHaveLength(10);
    // 40% senior, 48% mid, 12% beginner; there are no beginner items here,
    // so that slot is filled from the other mix levels.
    expect(set.filter((i) => i.level === 'senior').length).toBeGreaterThanOrEqual(4);
    expect(set.filter((i) => i.level === 'mid').length).toBeGreaterThanOrEqual(5);
  });

  it('keeps most practice on the target when already at that level', () => {
    const progress = progressWith({
      prefs: { topics: ['frontend'], currentLevel: 'senior', targetLevel: 'senior' },
    });
    const set = buildPracticeSet(input(progress), { count: 10 });
    expect(set.filter((i) => i.level === 'senior').length).toBeGreaterThanOrEqual(7);
    expect(set.filter((i) => i.level === 'mid').length).toBeGreaterThanOrEqual(2);
  });

  it('prefers unseen items', () => {
    const attempts = Object.fromEntries(
      Array.from({ length: 5 }, (_, i) => [`m${i}`, attemptWith([1])])
    );
    const progress = progressWith({
      attempts,
      prefs: { topics: ['frontend'], currentLevel: 'mid', targetLevel: 'mid' },
    });
    const set = buildPracticeSet(input(progress), { count: 5 });
    expect(set.every((i) => !attempts[i.id])).toBe(true);
  });

  describe('repeats', () => {
    const seen = (prefix: string, at: number) =>
      Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [`${prefix}${i}`, attemptWith([1], at)])
      );
    const prefs = {
      topics: ['frontend' as const],
      currentLevel: 'senior' as const,
      targetLevel: 'senior' as const,
    };

    it('serves fresh lower-level items before recently seen target items', () => {
      const progress = progressWith({ attempts: seen('s', NOW - DAY_MS), prefs });
      const set = buildPracticeSet(input(progress), { count: 10 });
      expect(set).toHaveLength(10);
      expect(set.every((i) => i.level === 'mid')).toBe(true);
    });

    it('brings items back once the cooldown has passed', () => {
      const progress = progressWith({
        attempts: seen('s', NOW - REPEAT_COOLDOWN_MS),
        prefs,
      });
      const set = buildPracticeSet(input(progress), { count: 10 });
      expect(set.filter((i) => i.level === 'senior').length).toBeGreaterThanOrEqual(7);
    });

    it('still fills the set when everything was seen recently', () => {
      const progress = progressWith({
        attempts: { ...seen('s', NOW - DAY_MS), ...seen('m', NOW - 2 * DAY_MS) },
        prefs,
      });
      const set = buildPracticeSet(input(progress), { count: 10 });
      expect(set).toHaveLength(10);
      expect(new Set(set.map((i) => i.id)).size).toBe(10);
    });
  });

  it('builds a focus set of about 50% missed, 30% unseen, 20% review', () => {
    const attempts = {
      ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`h${i}`, attemptWith([0])])),
      ...Object.fromEntries([6, 7].map((i) => [`h${i}`, attemptWith([1])])),
    };
    const progress = progressWith({ attempts });
    const set = buildFocusSet(input(progress), {
      areaIds: [tagArea('caching')],
      count: 10,
    });
    expect(set).toHaveLength(10);
    const missed = set.filter((i) => attempts[i.id]?.lastScore === 0).length;
    const unseen = set.filter((i) => !attempts[i.id]).length;
    // 5 missed are wanted; 2 unseen exist; the rest fills from what's left.
    expect(missed).toBeGreaterThanOrEqual(5);
    expect(unseen).toBe(2);
  });

  it('sizes the daily review to the goal: 2 due, 2 missed, 1 focus at 5', () => {
    const srs = {
      f0: { ...newCard(NOW - 2 * DAY_MS), due: NOW - DAY_MS },
      f1: { ...newCard(NOW - 2 * DAY_MS), due: NOW - DAY_MS },
      f2: { ...newCard(NOW - 2 * DAY_MS), due: NOW - DAY_MS },
    };
    const attempts = Object.fromEntries(
      [0, 1, 2, 3, 4, 5].map((i) => [`h${i}`, attemptWith([0])])
    );
    const progress = progressWith({ srs, attempts });
    const set = buildDailySet(input(progress), { count: 5 });
    expect(set).toHaveLength(5);
    expect(set.filter((i) => i.id in srs)).toHaveLength(2);
    expect(new Set(set.map((i) => i.id)).size).toBe(5);
  });

  it('fills the daily review with new items when nothing is due or missed', () => {
    const progress = progressWith({});
    expect(buildDailySet(input(progress), { count: 5 })).toHaveLength(5);
  });

  it('builds a flashcard deck of due cards plus new cards up to the limit', () => {
    const srs = { f0: { ...newCard(NOW - DAY_MS * 3), due: NOW - 1, createdAt: NOW - DAY_MS * 3 } };
    const progress = progressWith({
      srs,
      prefs: { newCardsPerDay: 3, topics: ['frontend'] },
    });
    const deck = buildFlashcardDeck(input(progress), {});
    expect(deck.dueCount).toBe(1);
    expect(deck.newCount).toBe(3);
    expect(deck.items[0].id).toBe('f0');
  });

  it('spreads an assessment across topics', () => {
    const progress = progressWith({});
    const set = buildAssessmentSet(input(progress), {
      topics: ['frontend', 'backend'],
      levels: ['mid'],
      count: 6,
    });
    expect(set).toHaveLength(6);
    expect(set.filter((i) => i.topic === 'backend')).toHaveLength(3);
    expect(set.every((i) => i.kind === 'mcq')).toBe(true);
  });

  it('splits counts evenly', () => {
    expect(evenSplit(7, 3)).toEqual([3, 2, 2]);
  });
});
