import type { ConceptNote, PracticeItem } from '@/lib/types/content';

import { algorithmsProblems } from './coding/algorithms';
import { dataStructuresProblems } from './coding/data-structures';
import { algorithmsFlashcards } from './flashcards/algorithms';
import { backendFlashcards } from './flashcards/backend';
import { dataStructuresFlashcards } from './flashcards/data-structures';
import { frontendFlashcards } from './flashcards/frontend';
import { fullstackFlashcards } from './flashcards/fullstack';
import { algorithmsMcqs } from './mcq/algorithms';
import { backendMcqs } from './mcq/backend';
import { dataStructuresMcqs } from './mcq/data-structures';
import { frontendMcqs } from './mcq/frontend';
import { fullstackMcqs } from './mcq/fullstack';
import { algorithmsNotes } from './notes/algorithms';
import { backendNotes } from './notes/backend';
import { dataStructuresNotes } from './notes/data-structures';
import { frontendNotes } from './notes/frontend';
import { fullstackNotes } from './notes/fullstack';
import { patternNotes } from './notes/patterns';
import { algorithmsPseudocode } from './pseudocode/algorithms';
import { dataStructuresPseudocode } from './pseudocode/data-structures';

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
  ...frontendFlashcards,
  ...backendFlashcards,
  ...fullstackFlashcards,
  ...dataStructuresFlashcards,
  ...algorithmsFlashcards,
  ...dataStructuresProblems,
  ...algorithmsProblems,
  ...dataStructuresPseudocode,
  ...algorithmsPseudocode,
];

/** One note per subtopic tag, explaining the concept behind its items. */
export const CONCEPT_NOTES: ConceptNote[] = [
  ...frontendNotes,
  ...backendNotes,
  ...fullstackNotes,
  ...dataStructuresNotes,
  ...algorithmsNotes,
  ...patternNotes,
];
