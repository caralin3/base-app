import { CONCEPT_NOTES, PRACTICE_ITEMS } from '@/content';
import type {
  CodingProblem,
  ConceptNote,
  PracticeItem,
  PseudocodeItem,
} from '@/lib/types/content';

import { type ContentIndex, createContentIndex } from './content-index';

/**
 * Where practice content comes from. v1 bundles a curated bank; later
 * sources (AI-generated, Firestore) can implement the same interface.
 */
export interface ContentRepository {
  index: ContentIndex;
  getById(id: string): PracticeItem | undefined;
  getNote(tag: string): ConceptNote | undefined;
  problems(): CodingProblem[];
  pseudocode(): PseudocodeItem[];
}

export const createContentRepository = (
  index: ContentIndex
): ContentRepository => ({
  index,
  getById: (id) => index.byId.get(id),
  getNote: (tag) => index.notesByTag.get(tag),
  problems: () =>
    index.items.filter((i): i is CodingProblem => i.kind === 'coding'),
  pseudocode: () =>
    index.items.filter((i): i is PseudocodeItem => i.kind === 'pseudocode'),
});

export const bundledContentRepository = createContentRepository(
  createContentIndex(PRACTICE_ITEMS, CONCEPT_NOTES)
);
