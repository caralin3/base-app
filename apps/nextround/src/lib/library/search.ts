import { patternLabel, tagLabel } from '@/content/tags';
import type { ContentIndex } from '@/lib/content/content-index';
import { itemTags } from '@/lib/progress/areas';
import { missedItemIds } from '@/lib/progress/missed';
import type { ProgressData } from '@/lib/progress/types';
import {
  type Block,
  type ConceptNote,
  type ItemKind,
  type Level,
  type PracticeItem,
  type Topic,
  TOPIC_LABELS,
} from '@/lib/types/content';

/** Which of the user's lists to browse. */
export type LibraryList = 'all' | 'bookmarks' | 'missed' | 'notes';

export const LIBRARY_LIST_LABELS: Record<LibraryList, string> = {
  all: 'All',
  bookmarks: 'Bookmarks',
  missed: 'Missed',
  notes: 'My notes',
};

export type LibraryFilter = {
  query?: string;
  list?: LibraryList;
  kinds?: ItemKind[];
  topics?: Topic[];
  levels?: Level[];
};

export type LibraryProgress = Pick<
  ProgressData,
  'bookmarks' | 'notes' | 'attempts'
>;

/** The words of a query, lowercased; empty for a blank query. */
export const queryWords = (query = '') =>
  query.toLowerCase().split(/\s+/).filter(Boolean);

/** True when every word appears somewhere in the text. */
export const matchesWords = (text: string, words: string[]) => {
  if (!words.length) return true;
  const haystack = text.toLowerCase();
  return words.every((w) => haystack.includes(w));
};

const blocksText = (blocks: Block[]) =>
  blocks
    .map((b) =>
      b.type === 'p' ? b.text : b.type === 'list' ? b.items.join(' ') : ''
    )
    .join(' ');

/** Everything searchable about an item, apart from the user's note. */
export const itemSearchText = (item: PracticeItem): string => {
  const shared = [
    TOPIC_LABELS[item.topic],
    ...itemTags(item).map(tagLabel),
    ...item.tags,
  ];
  switch (item.kind) {
    case 'mcq':
      return [
        item.prompt,
        item.code ?? '',
        ...item.choices.map((c) => c.text),
        item.explanation,
        ...shared,
      ].join(' ');
    case 'flashcard':
      return [item.front, item.back, item.code ?? '', ...shared].join(' ');
    case 'coding':
      return [
        item.title,
        blocksText(item.description),
        patternLabel(item.pattern),
        ...shared,
      ].join(' ');
    case 'pseudocode':
      return [
        item.name,
        item.summary,
        patternLabel(item.pattern),
        ...shared,
      ].join(' ');
  }
};

/**
 * The items in a list, in that list's natural order: newest bookmark first,
 * misconceptions then most recent misses, most recently edited note first.
 * "All" keeps the content order.
 */
export const listItems = (
  content: ContentIndex,
  progress: LibraryProgress,
  list: LibraryList = 'all'
): PracticeItem[] => {
  const byIds = (ids: string[]) =>
    ids.map((id) => content.byId.get(id)).filter((i): i is PracticeItem => !!i);
  switch (list) {
    case 'all':
      return content.items;
    case 'bookmarks':
      return byIds([...progress.bookmarks].reverse());
    case 'missed':
      return byIds(missedItemIds(progress.attempts));
    case 'notes':
      return byIds(
        Object.entries(progress.notes)
          .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
          .map(([id]) => id)
      );
  }
};

/** Items in the chosen list that pass the filters and match the query. */
export const searchItems = (
  content: ContentIndex,
  progress: LibraryProgress,
  filter: LibraryFilter
): PracticeItem[] => {
  const words = queryWords(filter.query);
  return listItems(content, progress, filter.list).filter(
    (i) =>
      (!filter.kinds?.length || filter.kinds.includes(i.kind)) &&
      (!filter.topics?.length || filter.topics.includes(i.topic)) &&
      (!filter.levels?.length || filter.levels.includes(i.level)) &&
      matchesWords(
        `${itemSearchText(i)} ${progress.notes[i.id]?.text ?? ''}`,
        words
      )
  );
};

/** How many items each list holds, for the list chips. */
export const listCounts = (
  content: ContentIndex,
  progress: LibraryProgress
): Record<LibraryList, number> => ({
  all: content.items.length,
  bookmarks: listItems(content, progress, 'bookmarks').length,
  missed: listItems(content, progress, 'missed').length,
  notes: listItems(content, progress, 'notes').length,
});

export const noteSearchText = (note: ConceptNote) =>
  [
    note.title,
    tagLabel(note.tag),
    note.tag,
    ...note.keyPoints,
    blocksText(note.body),
  ].join(' ');

/** Concept notes that match the query, in content order. */
export const searchNotes = (notes: ConceptNote[], query = '') => {
  const words = queryWords(query);
  return notes.filter((n) => matchesWords(noteSearchText(n), words));
};
