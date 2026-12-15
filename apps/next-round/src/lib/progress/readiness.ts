import type { ContentIndex } from '@/lib/content/content-index';
import { type Level, type Topic } from '@/lib/types/content';
import { dayKey } from '@/lib/utils/dates';

import { cellArea, itemTags, tagArea } from './areas';
import { type AreaStat, rankStruggles } from './focus-areas';
import { nextLevel } from './level-mix';
import type { Attempt, ProgressData } from './types';

/** Readiness at which the app suggests aiming one level higher. */
export const LEVEL_UP_AT = 0.8;

export type Readiness = {
  level: Level;
  /** 0–1: the sum of last scores on target-level items over their count. */
  score: number;
  covered: number;
  total: number;
  /** The level to suggest next, once readiness reaches LEVEL_UP_AT. */
  suggestNext?: Level;
};

const targetItems = (content: ContentIndex, level: Level, topics: Topic[]) =>
  content.items.filter((i) => i.level === level && topics.includes(i.topic));

/**
 * How ready the user is for the target level in their topics. Combines
 * coverage (unseen items count as 0) and accuracy (each item's last score).
 */
export const computeReadiness = ({
  content,
  attempts,
  targetLevel,
  topics,
}: {
  content: ContentIndex;
  attempts: Record<string, Attempt>;
  targetLevel: Level;
  topics: Topic[];
}): Readiness => {
  const items = targetItems(content, targetLevel, topics);
  let sum = 0;
  let covered = 0;
  for (const item of items) {
    const a = attempts[item.id];
    if (!a) continue;
    covered += 1;
    sum += a.lastScore;
  }
  const score = items.length ? sum / items.length : 0;
  return {
    level: targetLevel,
    score,
    covered,
    total: items.length,
    suggestNext: score >= LEVEL_UP_AT ? nextLevel(targetLevel) : undefined,
  };
};

/**
 * Target-level areas that still need work: the topic × target-level cells and
 * the tags used by target-level items, most urgent first.
 */
export const readinessGaps = ({
  content,
  stats,
  targetLevel,
  topics,
}: {
  content: ContentIndex;
  stats: AreaStat[];
  targetLevel: Level;
  topics: Topic[];
}) => {
  const areas = new Set(topics.map((t) => cellArea(t, targetLevel)));
  for (const item of targetItems(content, targetLevel, topics)) {
    for (const tag of itemTags(item)) areas.add(tagArea(tag));
  }
  return rankStruggles(stats).filter(
    (s) => areas.has(s.id) && s.status === 'needs-work'
  );
};

/**
 * Saves today's readiness to the history. A later snapshot on the same day
 * replaces the earlier one, so each day keeps its end-of-day value.
 */
export const snapshotReadiness = (
  data: Pick<ProgressData, 'attempts' | 'prefs' | 'readinessHistory'>,
  content: ContentIndex,
  at: number
): ProgressData['readinessHistory'] => {
  const { score, level } = computeReadiness({
    content,
    attempts: data.attempts,
    targetLevel: data.prefs.targetLevel,
    topics: data.prefs.topics,
  });
  return { ...data.readinessHistory, [dayKey(at)]: { level, score } };
};
