import { COMPLEXITY_TAG, patternTag } from '@/content/tags';
import { cellArea, itemMatchesArea, tagArea } from '@/lib/progress/areas';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import {
  accuracyByDay,
  accuracyGrid,
  areaEntries,
  areaItemCounts,
  mostMissed,
  progressTotals,
} from '@/lib/progress/overview';
import { countAreaMisses } from '@/lib/progress/scoring';
import { newCard } from '@/lib/progress/srs';
import type { ProgressData } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import { recordMixedSession } from '@/lib/session/finish';
import {
  DAILY_TITLE,
  dailySession,
  focusDeck,
  focusSession,
  nextDailyRound,
  planMixedSession,
  stepFor,
  summarizeMixed,
} from '@/lib/session/mixed';
import type { ActiveSession } from '@/lib/session/session-store';
import { DAY_MS, daysAgoLabel, dayKey } from '@/lib/utils/dates';
import { seededRng } from '@/lib/utils/random';

import {
  attemptWith,
  card,
  indexOf,
  mcq,
  NOW,
  problem,
  progressWith,
  pseudo,
} from './fixtures';

const items = [
  ...Array.from({ length: 8 }, (_, i) => mcq(`q${i}`)),
  ...Array.from({ length: 4 }, (_, i) => card(`c${i}`)),
  ...Array.from({ length: 4 }, (_, i) =>
    mcq(`h${i}`, { topic: 'backend', tags: ['caching'] })
  ),
  pseudo('p0'),
  problem('code0'),
];
const content = indexOf(items);

const input = (progress: ProgressData, seed = 1) => ({
  content,
  progress,
  stats: computeAreaStats(progress.attempts, content, {
    now: NOW,
    pins: progress.prefs.focusPins,
    dismissed: progress.prefs.focusDismissed,
  }),
  now: NOW,
  rng: seededRng(seed),
});

const due = { ...newCard(NOW - 2 * DAY_MS), due: NOW - DAY_MS };
const later = { ...newCard(NOW), due: NOW + DAY_MS };

describe('mixed session steps', () => {
  it('practices each kind its own way', () => {
    const session = { modes: { p0: 'bug' as const }, cards: ['q1'] };
    expect(stepFor(content.byId.get('p0')!, session)).toEqual({
      type: 'pseudo',
      mode: 'bug',
    });
    expect(stepFor(content.byId.get('c0')!, session)).toEqual({ type: 'card' });
    expect(stepFor(content.byId.get('q1')!, session)).toEqual({ type: 'card' });
    expect(stepFor(content.byId.get('q2')!, session)).toEqual({ type: 'quiz' });
  });

  it('shows questions due for review as cards and gives pseudocode a drill', () => {
    const picked = ['q0', 'q1', 'p0', 'c0'].map((id) => content.byId.get(id)!);
    const plan = planMixedSession(picked, {
      mode: 'daily',
      title: DAILY_TITLE,
      srs: { q0: due, q1: later },
      now: NOW,
      rng: seededRng(1),
    });
    expect(plan.itemIds).toEqual(['q0', 'q1', 'p0', 'c0']);
    expect(plan.cards).toEqual(['q0']);
    expect(Object.keys(plan.modes ?? {})).toEqual(['p0']);
  });
});

describe('daily review', () => {
  it('is sized to the daily goal', () => {
    const progress = progressWith({ prefs: { dailyGoal: 6 } });
    const session = dailySession(input(progress));
    expect(session?.mode).toBe('daily');
    expect(session?.itemIds).toHaveLength(6);
    expect(new Set(session?.itemIds).size).toBe(6);
  });

  it('starts with due cards and missed items', () => {
    const progress = progressWith({
      prefs: { dailyGoal: 5 },
      srs: { c0: due, c1: due },
      attempts: { q3: attemptWith([0]) },
    });
    const ids = dailySession(input(progress))?.itemIds ?? [];
    expect(ids).toEqual(expect.arrayContaining(['c0', 'c1', 'q3']));
  });

  it('keeps going without repeating earlier rounds', () => {
    const progress = progressWith({ prefs: { dailyGoal: 4 } });
    const first = dailySession(input(progress))!;
    const second = nextDailyRound(input(progress, 2), first)!;
    expect(second.earlierIds).toEqual(first.itemIds);
    expect(second.itemIds.some((id) => first.itemIds.includes(id))).toBe(
      false
    );
    const third = nextDailyRound(input(progress, 3), second)!;
    expect(third.earlierIds).toHaveLength(8);
    expect(
      third.itemIds.some((id) => third.earlierIds!.includes(id))
    ).toBe(false);
  });

  it('runs out once everything was practiced this session', () => {
    const progress = progressWith({ prefs: { dailyGoal: 5 } });
    const all = items.map((i) => i.id);
    expect(
      nextDailyRound(input(progress), { itemIds: all, earlierIds: [] })
    ).toBeUndefined();
  });
});

describe('focus drills', () => {
  it('only uses items from the chosen areas', () => {
    const session = focusSession(input(progressWith()), {
      areaIds: [tagArea('caching')],
    });
    expect(session?.mode).toBe('focus');
    expect(session?.title).toBe('Caching');
    expect(session?.itemIds.sort()).toEqual(['h0', 'h1', 'h2', 'h3']);
  });

  it('names a drill for several areas generically', () => {
    const session = focusSession(input(progressWith()), {
      areaIds: [tagArea('caching'), cellArea('frontend', 'mid')],
      count: 5,
    });
    expect(session?.title).toBe('Focus drill');
    expect(session?.itemIds).toHaveLength(5);
  });

  it('is empty for an area with only coding problems', () => {
    expect(
      focusSession(input(progressWith()), {
        areaIds: [tagArea(COMPLEXITY_TAG)],
      })
    ).toBeUndefined();
  });

  it('builds a flashcard deck for an area, with questions if wanted', () => {
    const area = cellArea('frontend', 'mid');
    const cardsOnly = focusDeck(input(progressWith()), {
      areaIds: [area],
      includeQuestions: false,
    });
    expect(cardsOnly?.mode).toBe('flashcards');
    expect(cardsOnly?.itemIds.every((id) => id.startsWith('c'))).toBe(true);
    const withQuestions = focusDeck(input(progressWith()), {
      areaIds: [area],
      includeQuestions: true,
    });
    expect(withQuestions?.itemIds.some((id) => id.startsWith('q'))).toBe(true);
  });
});

describe('mixed session summary', () => {
  it('counts half credit as half and lists the areas missed', () => {
    const summary = summarizeMixed(
      { itemIds: ['q0', 'h0', 'h1', 'c0'], scores: { q0: 1, h0: 0, h1: 0.5 } },
      content
    );
    expect(summary).toMatchObject({ total: 4, score: 1.5, perfect: 1 });
    expect(summary.struggled[0]).toEqual({
      area: tagArea('caching'),
      misses: 2,
    });
    // An unanswered item counts as a miss.
    expect(summary.struggled).toContainEqual({
      area: tagArea('javascript'),
      misses: 1,
    });
  });

  it('counts misses per tag, including pattern tags', () => {
    expect(countAreaMisses([content.byId.get('p0')!])).toEqual(
      expect.arrayContaining([
        { area: tagArea('sorting-searching'), misses: 1 },
        { area: tagArea(patternTag('binary-search')), misses: 1 },
      ])
    );
  });

  it('saves the session to the history', () => {
    useProgress.getState().reset();
    const active: ActiveSession = {
      mode: 'daily',
      title: DAILY_TITLE,
      itemIds: ['x', 'y'],
      index: 2,
      answers: {},
      startedAt: NOW,
      scores: { x: 1, y: 0.5 },
    };
    recordMixedSession(active, NOW + 90_000);
    expect(useProgress.getState().sessions[0]).toMatchObject({
      mode: 'daily',
      score: 1,
      total: 2,
      durationMs: 90_000,
    });
  });
});

describe('progress overview', () => {
  const attempts = {
    q0: attemptWith([0, 0, 1, 0, 0]),
    q1: attemptWith([1, 1, 1, 1, 1]),
    h0: { ...attemptWith([1, 0]), history: [{ at: NOW, score: 0, misconception: true }] },
    'code0#complexity': attemptWith([0.5]),
  };

  it('builds a topic × level grid with item counts', () => {
    const stats = computeAreaStats(attempts, content, { now: NOW });
    const grid = accuracyGrid(stats, ['frontend', 'backend'], content);
    expect(grid).toHaveLength(2);
    expect(grid[0]).toHaveLength(4);
    const frontendMid = grid[0][1];
    expect(frontendMid).toMatchObject({ topic: 'frontend', level: 'mid' });
    expect(frontendMid.items).toBe(12);
    expect(frontendMid.stat?.attempts).toBe(10);
    expect(grid[0][0].stat).toBeUndefined();
    expect(grid[0][0].items).toBe(0);
  });

  it('totals answers, items, problems and days', () => {
    const progress = progressWith({
      attempts,
      coding: {
        code0: {
          solved: true,
          failedSubmits: 0,
          hintsUsed: 0,
          viewedSolution: false,
        },
      },
      activity: {
        '2026-06-14': { mcq: 3, flashcard: 1, coding: 0, pseudocode: 0, total: 4 },
        '2026-06-15': { mcq: 2, flashcard: 0, coding: 1, pseudocode: 0, total: 3 },
      },
    });
    expect(progressTotals(progress)).toEqual({
      answers: 7,
      itemsPracticed: 3,
      problemsSolved: 1,
      sessions: 0,
      activeDays: 2,
    });
  });

  it('groups an area’s results by day', () => {
    const entries = areaEntries(attempts, content, tagArea('javascript'));
    expect(entries).toHaveLength(10);
    const days = accuracyByDay(entries, 3);
    expect(days).toHaveLength(3);
    // Today: q0 missed, q1 right.
    expect(days.at(-1)).toEqual({ day: dayKey(NOW), accuracy: 0.5, count: 2 });
    expect(days[0].day < days[2].day).toBe(true);
  });

  it('lists the most missed items, misconceptions first', () => {
    const missed = mostMissed(attempts, content, cellArea('frontend', 'mid'));
    expect(missed.map((m) => m.item.id)).toEqual(['q0']);
    const backend = mostMissed(attempts, content, tagArea('caching'));
    expect(backend[0]).toMatchObject({ misconception: true });
    expect(backend[0].item.id).toBe('h0');
  });

  it('counts what an area offers to practice', () => {
    expect(areaItemCounts(content, cellArea('frontend', 'mid'))).toEqual({
      mcq: 8,
      flashcard: 4,
      coding: 0,
      pseudocode: 0,
    });
    expect(areaItemCounts(content, tagArea(COMPLEXITY_TAG)).coding).toBe(1);
  });

  it('matches every coding problem to the complexity area', () => {
    expect(
      itemMatchesArea(content.byId.get('code0')!, tagArea(COMPLEXITY_TAG))
    ).toBe(true);
    expect(
      itemMatchesArea(content.byId.get('p0')!, tagArea(COMPLEXITY_TAG))
    ).toBe(false);
  });
});

describe('daysAgoLabel', () => {
  it('counts calendar days', () => {
    expect(daysAgoLabel(NOW - 60_000, NOW)).toBe('today');
    expect(daysAgoLabel(NOW - DAY_MS, NOW)).toBe('yesterday');
    expect(daysAgoLabel(NOW - 5 * DAY_MS, NOW)).toBe('5 days ago');
  });
});
