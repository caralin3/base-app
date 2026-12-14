import type { ConceptNote, PracticeItem } from '@/lib/types/content';

import { algorithmsMcqs } from './mcq/algorithms';
import { backendMcqs } from './mcq/backend';
import { dataStructuresMcqs } from './mcq/data-structures';
import { frontendMcqs } from './mcq/frontend';
import { fullstackMcqs } from './mcq/fullstack';

/**
 * The bundled, curated content bank. Every item is validated against the
 * zod schemas in the content tests.
 */
export const PRACTICE_ITEMS: PracticeItem[] = [
  ...frontendMcqs,
  ...backendMcqs,
  ...fullstackMcqs,
  ...dataStructuresMcqs,
  ...algorithmsMcqs,
];

export const CONCEPT_NOTES: ConceptNote[] = [];
