import type { ConceptNote, PracticeItem } from '@/lib/types/content';

/**
 * The bundled, curated content bank. Filled in by the seed-content step;
 * every item is validated against the zod schemas in the content tests.
 */
export const PRACTICE_ITEMS: PracticeItem[] = [];

export const CONCEPT_NOTES: ConceptNote[] = [];
