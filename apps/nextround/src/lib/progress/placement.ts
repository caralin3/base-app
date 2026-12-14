import type { ContentIndex } from '@/lib/content/content-index';
import {
  type Level,
  levelIndex,
  LEVELS,
  type McqQuestion,
  type Topic,
} from '@/lib/types/content';
import { type Rng, shuffle } from '@/lib/utils/random';

export const PLACEMENT_LENGTH = 10;
/** Correct answers in a row that move the check up one level. */
export const STEP_UP_STREAK = 2;
/** The lowest accuracy at a level for it to count as the user's level. */
export const PASS_ACCURACY = 0.5;

export type PlacementAnswer = {
  itemId: string;
  level: Level;
  correct: boolean;
};

export type PlacementState = {
  level: Level;
  /** The check never goes above the level the user is aiming for. */
  maxLevel: Level;
  streak: number;
  answers: PlacementAnswer[];
};

const clampLevel = (i: number, max: Level): Level =>
  LEVELS[Math.max(0, Math.min(i, levelIndex(max)))];

/** Starts at Mid-level, or lower when the target is lower. */
export const startPlacement = (targetLevel: Level): PlacementState => ({
  level: clampLevel(levelIndex('mid'), targetLevel),
  maxLevel: targetLevel,
  streak: 0,
  answers: [],
});

/** Up a level after STEP_UP_STREAK correct in a row; down a level on a miss. */
export const answerPlacement = (
  state: PlacementState,
  itemId: string,
  correct: boolean
): PlacementState => {
  const answers = [...state.answers, { itemId, level: state.level, correct }];
  if (!correct) {
    return {
      ...state,
      answers,
      streak: 0,
      level: clampLevel(levelIndex(state.level) - 1, state.maxLevel),
    };
  }
  const streak = state.streak + 1;
  if (streak >= STEP_UP_STREAK) {
    return {
      ...state,
      answers,
      streak: 0,
      level: clampLevel(levelIndex(state.level) + 1, state.maxLevel),
    };
  }
  return { ...state, answers, streak };
};

export const isPlacementDone = (state: PlacementState) =>
  state.answers.length >= PLACEMENT_LENGTH;

/**
 * The next question: an unasked multiple-choice question at the current
 * level in the chosen topics, falling back to nearby levels.
 */
export const nextPlacementItem = (
  state: PlacementState,
  content: ContentIndex,
  topics: Topic[],
  rng?: Rng
): McqQuestion | undefined => {
  const asked = new Set(state.answers.map((a) => a.itemId));
  const pool = content.items.filter(
    (i): i is McqQuestion =>
      i.kind === 'mcq' && !asked.has(i.id) && topics.includes(i.topic)
  );
  const here = levelIndex(state.level);
  const byDistance = [...LEVELS]
    .filter((l) => levelIndex(l) <= levelIndex(state.maxLevel))
    .sort(
      (a, b) =>
        Math.abs(levelIndex(a) - here) - Math.abs(levelIndex(b) - here) ||
        levelIndex(a) - levelIndex(b)
    );
  for (const level of byDistance) {
    const options = pool.filter((i) => i.level === level);
    if (options.length) return shuffle(options, rng)[0];
  }
  return undefined;
};

/**
 * The highest level where the user answered at least PASS_ACCURACY of the
 * questions correctly. Beginner when no level passes.
 */
export const suggestedLevel = (state: PlacementState): Level => {
  let best: Level = 'beginner';
  for (const level of LEVELS) {
    const at = state.answers.filter((a) => a.level === level);
    if (!at.length) continue;
    const acc = at.filter((a) => a.correct).length / at.length;
    if (acc >= PASS_ACCURACY) best = level;
  }
  return best;
};
