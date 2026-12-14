import type { Flashcard, McqQuestion } from '@/lib/types/content';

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
