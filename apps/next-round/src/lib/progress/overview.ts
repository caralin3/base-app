import type { ContentIndex } from '@/lib/content/content-index';
import {
  type ItemKind,
  type Level,
  LEVELS,
  type PracticeItem,
  type Topic,
} from '@/lib/types/content';
import { dayKey } from '@/lib/utils/dates';

import { type AreaId, cellArea, itemMatchesArea } from './areas';
import { type AreaStat, collectAreaEntries } from './focus-areas';
import { isMisconception } from './missed';
import type { Attempt, HistoryEntry, ProgressData } from './types';

export type GridCell = {
  topic: Topic;
  level: Level;
  area: AreaId;
  /** Undefined when nothing in this cell was answered yet. */
  stat?: AreaStat;
  /** Items in the cell (quiz, cards, problems, pseudocode). */
  items: number;
};

/** Topic × level cells for the accuracy grid, one row per topic. */
export const accuracyGrid = (
  stats: AreaStat[],
  topics: Topic[],
  content: ContentIndex
): GridCell[][] => {
  const byId = new Map(stats.map((s) => [s.id, s]));
  return topics.map((topic) =>
    LEVELS.map((level) => {
      const area = cellArea(topic, level);
      return {
        topic,
        level,
        area,
        stat: byId.get(area),
        items: content.items.filter(
          (i) => i.topic === topic && i.level === level
        ).length,
      };
    })
  );
};

export type ProgressTotals = {
  /** Answers counted toward daily goals. */
  answers: number;
  /** Distinct items answered at least once. */
  itemsPracticed: number;
  problemsSolved: number;
  sessions: number;
  activeDays: number;
};

export const progressTotals = ({
  attempts,
  coding,
  activity,
  sessions,
}: Pick<
  ProgressData,
  'attempts' | 'coding' | 'activity' | 'sessions'
>): ProgressTotals => ({
  answers: Object.values(activity).reduce((sum, d) => sum + d.total, 0),
  itemsPracticed: Object.keys(attempts).filter((k) => !k.includes('#')).length,
  problemsSolved: Object.values(coding).filter((c) => c.solved).length,
  sessions: sessions.length,
  activeDays: Object.values(activity).filter((d) => d.total > 0).length,
});

/** Every result that fed one area, oldest first. */
export const areaEntries = (
  attempts: Record<string, Attempt>,
  content: ContentIndex,
  area: AreaId
): HistoryEntry[] => collectAreaEntries(attempts, content).get(area) ?? [];

export type DayAccuracy = { day: string; accuracy: number; count: number };

/** Plain accuracy per day practiced, the most recent `days` days. */
export const accuracyByDay = (
  entries: HistoryEntry[],
  days = 10
): DayAccuracy[] => {
  const byDay = new Map<string, number[]>();
  for (const e of entries) {
    const key = dayKey(e.at);
    byDay.set(key, [...(byDay.get(key) ?? []), e.score]);
  }
  return [...byDay]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-days)
    .map(([day, scores]) => ({
      day,
      accuracy: scores.reduce((a, b) => a + b, 0) / scores.length,
      count: scores.length,
    }));
};

export type MissedItem = {
  item: PracticeItem;
  attempt: Attempt;
  misconception: boolean;
};

/**
 * Items in an area answered with less than full credit at least once:
 * misconceptions first, then those still missed, then lowest accuracy.
 */
export const mostMissed = (
  attempts: Record<string, Attempt>,
  content: ContentIndex,
  area: AreaId,
  count = 5
): MissedItem[] =>
  content.items
    .filter((item) => itemMatchesArea(item, area))
    .map((item) => ({
      item,
      attempt: attempts[item.id],
      misconception: isMisconception(attempts[item.id]),
    }))
    .filter(
      (x): x is MissedItem =>
        !!x.attempt && x.attempt.history.some((e) => e.score < 1)
    )
    .sort(
      (a, b) =>
        Number(b.misconception) - Number(a.misconception) ||
        a.attempt.lastScore - b.attempt.lastScore ||
        a.attempt.correct / a.attempt.seen -
          b.attempt.correct / b.attempt.seen ||
        b.attempt.lastAt - a.attempt.lastAt
    )
    .slice(0, count);

/** How many items of each kind an area has, for its practice buttons. */
export const areaItemCounts = (content: ContentIndex, area: AreaId) => {
  const counts: Record<ItemKind, number> = {
    mcq: 0,
    flashcard: 0,
    coding: 0,
    pseudocode: 0,
  };
  for (const item of content.items) {
    if (itemMatchesArea(item, area)) counts[item.kind] += 1;
  }
  return counts;
};
