import { COMPLEXITY_TAG, getTag, patternTag, tagLabel } from '@/content/tags';
import type { ContentIndex } from '@/lib/content/content-index';
import {
  type Level,
  LEVEL_LABELS,
  type PracticeItem,
  type Topic,
  TOPIC_LABELS,
} from '@/lib/types/content';

/**
 * Areas are what the focus view ranks: a subtopic tag (`tag:react`) or a
 * topic × level cell (`cell:frontend:mid`).
 */
export type AreaId = string;

export const tagArea = (tag: string): AreaId => `tag:${tag}`;
export const cellArea = (topic: Topic, level: Level): AreaId =>
  `cell:${topic}:${level}`;

export type ParsedArea =
  | { kind: 'tag'; tag: string }
  | { kind: 'cell'; topic: Topic; level: Level };

export const parseArea = (id: AreaId): ParsedArea | null => {
  if (id.startsWith('tag:')) return { kind: 'tag', tag: id.slice(4) };
  const [prefix, topic, level] = id.split(':');
  if (prefix === 'cell' && topic && level) {
    return { kind: 'cell', topic: topic as Topic, level: level as Level };
  }
  return null;
};

export const areaLabel = (id: AreaId) => {
  const area = parseArea(id);
  if (!area) return id;
  if (area.kind === 'tag') return tagLabel(area.tag);
  return `${TOPIC_LABELS[area.topic]} · ${LEVEL_LABELS[area.level]}`;
};

export const areaTopic = (id: AreaId): Topic | undefined => {
  const area = parseArea(id);
  if (!area) return undefined;
  return area.kind === 'cell' ? area.topic : getTag(area.tag)?.topic;
};

/** All tags of an item, including its pattern tag. */
export const itemTags = (item: PracticeItem): string[] => {
  const tags = [...item.tags];
  if (item.kind === 'coding' || item.kind === 'pseudocode') {
    const pt = patternTag(item.pattern);
    if (!tags.includes(pt)) tags.push(pt);
  }
  return tags;
};

export const itemAreas = (item: PracticeItem): AreaId[] => [
  ...itemTags(item).map(tagArea),
  cellArea(item.topic, item.level),
];

/** The areas a recorded attempt key feeds. */
export const areasForKey = (key: string, content: ContentIndex): AreaId[] => {
  const [itemId, drill] = key.split('#');
  const item = content.byId.get(itemId);
  if (!item) return [];
  if (drill === 'pattern' && item.kind === 'coding') {
    return [tagArea(patternTag(item.pattern))];
  }
  if (drill === 'complexity') return [tagArea(COMPLEXITY_TAG)];
  return itemAreas(item);
};

export const itemMatchesArea = (item: PracticeItem, id: AreaId) => {
  const area = parseArea(id);
  if (!area) return false;
  if (area.kind === 'cell') {
    return item.topic === area.topic && item.level === area.level;
  }
  // Complexity is drilled on every coding problem.
  if (area.tag === COMPLEXITY_TAG) return item.kind === 'coding';
  return itemTags(item).includes(area.tag);
};
