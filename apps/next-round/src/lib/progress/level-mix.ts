import type { ContentIndex } from '@/lib/content/content-index';
import {
  type Level,
  LEVEL_LABELS,
  LEVEL_SUMMARIES,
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

/** Target share when below the target, before the current level is strong. */
export const BASE_TARGET_SHARE = 0.4;
/** Target share once the current level is strong, or when already there. */
export const MAX_TARGET_SHARE = 0.7;
/** Each level further below the target gets this much less weight. */
export const LOWER_LEVEL_DECAY = 0.25;
/** A mastered lower level keeps this fraction of its weight, for upkeep. */
export const MAINTENANCE_WEIGHT = 0.25;

export type LevelMix = { level: Level; share: number }[];

/**
 * How strong a level is in the given topics, from 0 (needs work or no data)
 * to 1 (strong). Undefined when no topic has enough attempts at that level.
 */
export const levelProgress = (
  level: Level,
  topics: Topic[],
  stats: AreaStat[]
): number | undefined => {
  const cells = stats.filter(
    (s) =>
      s.kind === 'cell' &&
      topics.some((t) => s.id === cellArea(t, level)) &&
      s.attempts >= MIN_ATTEMPTS
  );
  if (!cells.length) return undefined;
  const acc = cells.reduce((a, s) => a + s.accuracy, 0) / cells.length;
  return Math.min(
    1,
    Math.max(0, (acc - NEEDS_WORK_BELOW) / (STRONG_FROM - NEEDS_WORK_BELOW))
  );
};

/**
 * How practice is spread across levels, from beginner up to the target
 * (never above it). The target gets 40%, rising to 70% as the current level
 * becomes strong (70% from the start when already at the target). The rest
 * goes to the levels below, the nearest first, and shrinks as each becomes
 * strong, down to a maintenance share.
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
  const below = LEVELS.slice(0, levelIndex(targetLevel)).reverse();
  if (!below.length) return [{ level: targetLevel, share: 1 }];

  const targetShare =
    levelIndex(currentLevel) >= levelIndex(targetLevel)
      ? MAX_TARGET_SHARE
      : BASE_TARGET_SHARE +
        (MAX_TARGET_SHARE - BASE_TARGET_SHARE) *
          (levelProgress(currentLevel, topics, stats) ?? 0);

  const weights = below.map((level, distance) => {
    const need =
      1 - (1 - MAINTENANCE_WEIGHT) * (levelProgress(level, topics, stats) ?? 0);
    return LOWER_LEVEL_DECAY ** distance * need;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  return [
    { level: targetLevel, share: targetShare },
    ...below.map((level, i) => ({
      level,
      share: ((1 - targetShare) * weights[i]) / total,
    })),
  ];
};

/** "Mostly Senior, plus Mid-level and Beginner review." */
export const describeMix = (mix: LevelMix) => {
  const [main, ...rest] = [...mix].sort((a, b) => b.share - a.share);
  if (!main) return '';
  if (!rest.length) return `All ${LEVEL_LABELS[main.level]}.`;
  const names = rest.map((m) => LEVEL_LABELS[m.level]);
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
  return `Mostly ${LEVEL_LABELS[main.level]}, plus ${list} review.`;
};

/** "Only Senior questions. Performance, security, databases and graphs." */
export const describeLevel = (level: Level) =>
  `Only ${LEVEL_LABELS[level]} questions. ${LEVEL_SUMMARIES[level]}`;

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
