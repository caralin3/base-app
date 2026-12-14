import type { McqQuestion } from '@/lib/types/content';

/** Fills the fields every curated question shares. */
export const defineMcqs = (
  questions: Omit<McqQuestion, 'kind' | 'source'>[]
): McqQuestion[] =>
  questions.map((q) => ({ ...q, kind: 'mcq', source: 'curated' }));
