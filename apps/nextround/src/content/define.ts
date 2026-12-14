import type {
  CodingProblem,
  Flashcard,
  McqQuestion,
  PseudocodeItem,
} from '@/lib/types/content';

/** Fills the fields every curated question shares. */
export const defineMcqs = (
  questions: Omit<McqQuestion, 'kind' | 'source'>[]
): McqQuestion[] =>
  questions.map((q) => ({ ...q, kind: 'mcq', source: 'curated' }));

/** Fills the fields every curated flashcard shares. */
export const defineFlashcards = (
  cards: Omit<Flashcard, 'kind' | 'source'>[]
): Flashcard[] =>
  cards.map((c) => ({ ...c, kind: 'flashcard', source: 'curated' }));

type ProblemInput = Omit<CodingProblem, 'kind' | 'source' | 'compare'> & {
  compare?: CodingProblem['compare'];
};

/** Fills the fields every curated coding problem shares. */
export const defineProblems = (problems: ProblemInput[]): CodingProblem[] =>
  problems.map((p) => ({
    ...p,
    compare: p.compare ?? 'deep',
    kind: 'coding',
    source: 'curated',
  }));

/** Fills the fields every curated pseudocode item shares. */
export const definePseudocode = (
  items: Omit<PseudocodeItem, 'kind' | 'source'>[]
): PseudocodeItem[] =>
  items.map((i) => ({ ...i, kind: 'pseudocode', source: 'curated' }));
