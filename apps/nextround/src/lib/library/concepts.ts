import type { ContentIndex } from '@/lib/content/content-index';
import { bundledContentRepository } from '@/lib/content/repository';
import {
  type AreaId,
  itemMatchesArea,
  itemTags,
  parseArea,
  tagArea,
} from '@/lib/progress/areas';
import type { ConceptNote, PracticeItem } from '@/lib/types/content';

/** Concept notes for an item's tags, in the item's tag order. */
export const conceptsForItem = (
  item: PracticeItem,
  content: ContentIndex
): ConceptNote[] =>
  itemTags(item)
    .map((tag) => content.notesByTag.get(tag))
    .filter((n): n is ConceptNote => !!n);

/**
 * Items to practice after reading a note: the note's hand-picked items
 * first, then every other item with its tag.
 */
export const conceptItems = (
  note: ConceptNote,
  content: ContentIndex
): PracticeItem[] => {
  const picked = note.relatedItemIds
    .map((id) => content.byId.get(id))
    .filter((i): i is PracticeItem => !!i);
  const ids = new Set(picked.map((i) => i.id));
  const rest = content.items.filter(
    (i) => !ids.has(i.id) && itemMatchesArea(i, tagArea(note.tag))
  );
  return [...picked, ...rest];
};

/** The tag of an area whose concept has a note, or undefined. */
export const conceptTagFor = (
  areaId: AreaId,
  content: ContentIndex = bundledContentRepository.index
) => {
  const area = parseArea(areaId);
  return area?.kind === 'tag' && content.notesByTag.has(area.tag)
    ? area.tag
    : undefined;
};
