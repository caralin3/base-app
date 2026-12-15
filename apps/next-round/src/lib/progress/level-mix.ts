import type { ContentIndex } from '@/lib/content/content-index';
import {
  type Level,
  levelIndex,
  levelRange,
  LEVELS,
  type Topic,
} from '@/lib/types/content';

import { cellArea } from './areas';
import {
  type AreaStat,
  MIN_ATTEMPTS,
  NEEDS_WORK_BELOW,
  STRONG_FROM,
} from './focus-areas';

export const BASE_CURRENT_SHARE = 0.6;
export const MIN_CURRENT_SHARE = 0.3;

export type LevelMix = { level: Level; share: number }[];

/**
 * How much practice comes from the current level vs the target level. Starts
 * at 60/40 and moves toward the target as the current level becomes strong.
 */
export const levelMix = ({
  currentLevel,
  targetLevel,
  topics,
  stats,
}: {
  currentLevel: Level;
  targetLevel: Level;
  topics: Topic[];
  stats: AreaStat[];
}): LevelMix => {
  if (currentLevel === targetLevel) return [{ level: currentLevel, share: 1 }];

  const cells = stats.filter(
    (s) =>
      s.kind === 'cell' &&
      topics.some((t) => s.id === cellArea(t, currentLevel)) &&
      s.attempts >= MIN_ATTEMPTS
  );
  let currentShare = BASE_CURRENT_SHARE;
  if (cells.length) {
    const acc = cells.reduce((a, s) => a + s.accuracy, 0) / cells.length;
    const progress = Math.min(
      1,
      Math.max(0, (acc - NEEDS_WORK_BELOW) / (STRONG_FROM - NEEDS_WORK_BELOW))
    );
    currentShare =
      BASE_CURRENT_SHARE - (BASE_CURRENT_SHARE - MIN_CURRENT_SHARE) * progress;
  }
  return [
    { level: currentLevel, share: currentShare },
    { level: targetLevel, share: 1 - currentShare },
  ];
};

/** Splits a count across the mix, largest remainders first; sums to count. */
export const splitCount = (count: number, mix: LevelMix) => {
  const raw = mix.map((m) => m.share * count);
  const out = raw.map(Math.floor);
  let left = count - out.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, rem: r - Math.floor(r) }))
    .sort((a, b) => b.rem - a.rem);
  for (const { i } of order) {
    if (left <= 0) break;
    out[i] += 1;
    left -= 1;
  }
  return mix.map((m, i) => ({ level: m.level, count: out[i] }));
};

/** Levels from the current level up to the target (for plans and readiness). */
export const studyLevels = (current: Level, target: Level) =>
  levelIndex(target) >= levelIndex(current)
    ? levelRange(current, target)
    : [target];

export const nextLevel = (level: Level): Level | undefined =>
  LEVELS[levelIndex(level) + 1];

export const contentLevelsAvailable = (content: ContentIndex) =>
  LEVELS.filter((l) => content.items.some((i) => i.level === l));
