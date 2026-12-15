import type { ConceptNote, PracticeItem } from '@/lib/types/content';

export type ContentIndex = {
  items: PracticeItem[];
  byId: Map<string, PracticeItem>;
  notes: ConceptNote[];
  notesByTag: Map<string, ConceptNote>;
};

export const createContentIndex = (
  items: PracticeItem[],
  notes: ConceptNote[] = []
): ContentIndex => ({
  items,
  byId: new Map(items.map((i) => [i.id, i])),
  notes,
  notesByTag: new Map(notes.map((n) => [n.tag, n])),
});
