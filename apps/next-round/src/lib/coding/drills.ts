import { patternLabel } from '@/content/tags';
import type { CodingProblem } from '@/lib/types/content';
import { type Rng, shuffle } from '@/lib/utils/random';

/** "Which pattern fits?": the pattern plus its three distractors. */
export const patternOptions = (problem: CodingProblem, rng?: Rng) =>
  shuffle([problem.pattern, ...problem.patternDistractors], rng).map((p) => ({
    id: p,
    label: patternLabel(p),
    correct: p === problem.pattern,
  }));

/** Time and space choices; the correct ones match the reference solution. */
export const complexityOptions = (problem: CodingProblem, rng?: Rng) => ({
  time: shuffle(problem.complexityOptions.time, rng),
  space: shuffle(problem.complexityOptions.space, rng),
  correctTime: problem.solution.time,
  correctSpace: problem.solution.space,
});
