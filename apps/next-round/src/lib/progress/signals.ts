import type { CardRating, Confidence } from './types';

export type Signal = { score: number; misconception?: boolean };

/**
 * A multiple-choice answer. Hints and guesses count as partial success, so
 * areas you only get right with help still show up as needing work. A wrong
 * answer given with confidence is a misconception.
 */
export const scoreMcq = ({
  correct,
  usedHint = false,
  confidence,
}: {
  correct: boolean;
  usedHint?: boolean;
  confidence?: Confidence;
}): Signal => {
  if (!correct) return { score: 0, misconception: confidence === 'sure' };
  if (usedHint || confidence === 'guess') return { score: 0.5 };
  return { score: 1 };
};

export const scoreCardRating = (rating: CardRating): Signal => ({
  score: rating === 'again' ? 0 : rating === 'hard' ? 0.5 : 1,
});

/**
 * Recorded once per problem, when it is solved or the solution is revealed.
 * Viewing the solution first or needing every hint is a miss; passing after
 * failed submits is partial; passing on the first submit is a clean success.
 */
export const scoreCoding = ({
  solved,
  viewedSolution,
  hintsUsed,
  totalHints,
  failedSubmits,
}: {
  solved: boolean;
  viewedSolution: boolean;
  hintsUsed: number;
  totalHints: number;
  failedSubmits: number;
}): Signal => {
  if (!solved || viewedSolution) return { score: 0 };
  if (totalHints > 0 && hintsUsed >= totalHints) return { score: 0 };
  if (failedSubmits > 0) return { score: 0.5 };
  return { score: 1 };
};

/** Time and space answered in one complexity drill. */
export const scoreComplexity = (timeRight: boolean, spaceRight: boolean) => ({
  score: (Number(timeRight) + Number(spaceRight)) / 2,
});

export const scoreBinary = (correct: boolean): Signal => ({
  score: correct ? 1 : 0,
});
