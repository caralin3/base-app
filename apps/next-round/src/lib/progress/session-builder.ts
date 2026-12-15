import type { ContentIndex } from '@/lib/content/content-index';
import type { ItemKind, Level, PracticeItem, Topic } from '@/lib/types/content';
import { DAY_MS, dayKey } from '@/lib/utils/dates';
import { type Rng, shuffle } from '@/lib/utils/random';

import { type AreaId, itemMatchesArea } from './areas';
import { type AreaStat, topFocusAreas } from './focus-areas';
import { levelMix, splitCount } from './level-mix';
import { isMisconception, isMissed } from './missed';
import type { Attempt, ProgressData } from './types';

export type BuilderInput = {
  content: ContentIndex;
  progress: Pick<ProgressData, 'attempts' | 'srs' | 'prefs'>;
  stats: AreaStat[];
  now: number;
  rng?: Rng;
};

export type ItemFilter = {
  kinds?: ItemKind[];
  topics?: Topic[];
  levels?: Level[];
  tags?: string[];
};

/** Kinds that can be answered inside a mixed session. */
export const SESSION_KINDS: ItemKind[] = ['mcq', 'flashcard', 'pseudocode'];

export const filterItems = (items: PracticeItem[], f: ItemFilter) =>
  items.filter(
    (i) =>
      (!f.kinds?.length || f.kinds.includes(i.kind)) &&
      (!f.topics?.length || f.topics.includes(i.topic)) &&
      (!f.levels?.length || f.levels.includes(i.level)) &&
      (!f.tags?.length || f.tags.some((t) => i.tags.includes(t)))
  );

/** Items answered more recently than this are held back while others remain. */
export const REPEAT_COOLDOWN_MS = 3 * DAY_MS;

/** Not seen yet, or last seen before the repeat cooldown. */
export const isFresh = (attempt: Attempt | undefined, now: number) =>
  !attempt || now - attempt.lastAt >= REPEAT_COOLDOWN_MS;

/** Unseen items first, then the least recently seen; shuffled within ties. */
export const pickFresh = (
  items: PracticeItem[],
  input: Pick<BuilderInput, 'progress' | 'rng'>,
  count: number,
  exclude: Set<string> = new Set()
) => {
  const { attempts } = input.progress;
  const pool = shuffle(
    items.filter((i) => !exclude.has(i.id)),
    input.rng
  );
  return pool
    .map((item, order) => ({
      item,
      order,
      at: attempts[item.id]?.lastAt ?? -1,
    }))
    .sort((a, b) => a.at - b.at || a.order - b.order)
    .slice(0, count)
    .map((x) => x.item);
};

const take = (
  pool: PracticeItem[],
  count: number,
  chosen: PracticeItem[],
  ids: Set<string>
) => {
  for (const item of pool) {
    if (count <= 0) break;
    if (ids.has(item.id)) continue;
    chosen.push(item);
    ids.add(item.id);
    count -= 1;
  }
  return count;
};

/**
 * A practice set. With explicit levels it uses them, least recently seen
 * first. Otherwise it spreads across levels (see levelMix): each level's
 * share comes from items not seen within the repeat cooldown; a shortfall
 * is filled from fresh items at the other mix levels, nearest the target
 * first, and only then from recently seen items and other levels.
 */
export const buildPracticeSet = (
  input: BuilderInput,
  filter: ItemFilter & { count: number },
  exclude: Set<string> = new Set()
): PracticeItem[] => {
  const { prefs } = input.progress;
  const topics = filter.topics?.length ? filter.topics : prefs.topics;
  const kinds = filter.kinds?.length ? filter.kinds : ['mcq' as ItemKind];
  const base = filterItems(input.content.items, {
    kinds,
    topics,
    tags: filter.tags,
  });

  const chosen: PracticeItem[] = [];
  const ids = new Set(exclude);

  if (filter.levels?.length) {
    const pool = base.filter((i) => filter.levels!.includes(i.level));
    take(pickFresh(pool, input, filter.count, ids), filter.count, chosen, ids);
  } else {
    const mix = levelMix({
      currentLevel: prefs.currentLevel,
      targetLevel: prefs.targetLevel,
      topics,
      stats: input.stats,
    });
    const { attempts } = input.progress;
    const fresh = base.filter((i) => isFresh(attempts[i.id], input.now));
    for (const { level, count } of splitCount(filter.count, mix)) {
      const pool = fresh.filter((i) => i.level === level);
      take(pickFresh(pool, input, count, ids), count, chosen, ids);
    }
    // The mix lists the target first, then the levels below, nearest first.
    for (const { level } of mix) {
      const left = filter.count - chosen.length;
      if (left <= 0) break;
      const pool = fresh.filter((i) => i.level === level);
      take(pickFresh(pool, input, left, ids), left, chosen, ids);
    }
    const mixLevels = mix.map((m) => m.level);
    const left = filter.count - chosen.length;
    if (left > 0) {
      const sameMix = base.filter((i) => mixLevels.includes(i.level));
      take(pickFresh(sameMix, input, left, ids), left, chosen, ids);
    }
    const stillLeft = filter.count - chosen.length;
    if (stillLeft > 0) {
      take(pickFresh(base, input, stillLeft, ids), stillLeft, chosen, ids);
    }
  }
  return shuffle(chosen, input.rng);
};

/** Splits a count into `parts` near-equal whole numbers that sum to it. */
export const evenSplit = (count: number, parts: number) =>
  Array.from(
    { length: parts },
    (_, i) => Math.floor(count / parts) + (i < count % parts ? 1 : 0)
  );

export const FOCUS_MIX = { missed: 0.5, unseen: 0.3, review: 0.2 };

/**
 * Practice aimed at areas: about half missed items (misconceptions first),
 * 30% not seen yet, and 20% previously correct items for reinforcement.
 */
export const buildFocusSet = (
  input: BuilderInput,
  {
    areaIds,
    kinds = SESSION_KINDS,
    count,
  }: {
    areaIds: AreaId[];
    kinds?: ItemKind[];
    count: number;
  },
  exclude: Set<string> = new Set()
): PracticeItem[] => {
  const { attempts } = input.progress;
  const candidates = input.content.items.filter(
    (i) => kinds.includes(i.kind) && areaIds.some((a) => itemMatchesArea(i, a))
  );
  const missed = shuffle(
    candidates.filter((i) => isMissed(attempts[i.id])),
    input.rng
  ).sort(
    (a, b) =>
      Number(isMisconception(attempts[b.id])) -
      Number(isMisconception(attempts[a.id]))
  );
  const unseen = shuffle(
    candidates.filter((i) => !attempts[i.id]),
    input.rng
  );
  const review = candidates
    .filter((i) => attempts[i.id] && !isMissed(attempts[i.id]))
    .sort((a, b) => attempts[a.id].lastAt - attempts[b.id].lastAt);

  const nMissed = Math.round(count * FOCUS_MIX.missed);
  const nUnseen = Math.round(count * FOCUS_MIX.unseen);
  const nReview = count - nMissed - nUnseen;

  const chosen: PracticeItem[] = [];
  const ids = new Set(exclude);
  take(missed, nMissed, chosen, ids);
  take(unseen, nUnseen, chosen, ids);
  take(review, nReview, chosen, ids);
  for (const pool of [missed, unseen, review]) {
    take(pool, count - chosen.length, chosen, ids);
  }
  return shuffle(chosen, input.rng);
};

/** Due review cards, focus-area items first, then by due time. */
export const dueItems = (
  input: Pick<BuilderInput, 'content' | 'progress' | 'stats' | 'now'>,
  kinds: ItemKind[] = SESSION_KINDS
) => {
  const focus = topFocusAreas(input.stats, 5).map((s) => s.id);
  return Object.entries(input.progress.srs)
    .filter(([, card]) => card.due <= input.now)
    .map(([id, card]) => ({ item: input.content.byId.get(id), card }))
    .filter(
      (x): x is { item: PracticeItem; card: (typeof x)['card'] } =>
        !!x.item && kinds.includes(x.item.kind)
    )
    .map((x) => ({
      ...x,
      focus: focus.some((a) => itemMatchesArea(x.item, a)),
    }))
    .sort(
      (a, b) => Number(b.focus) - Number(a.focus) || a.card.due - b.card.due
    )
    .map((x) => x.item);
};

export const DAILY_MIX = { due: 0.4, missed: 0.3, focus: 0.3 };

/**
 * The Daily review, sized to the daily goal: about 40% due cards, 30% missed
 * items and 30% focus-area items, topped up with new items.
 */
export const buildDailySet = (
  input: BuilderInput,
  {
    count,
    exclude = new Set<string>(),
  }: { count: number; exclude?: Set<string> }
): PracticeItem[] => {
  const { attempts } = input.progress;
  const nDue = Math.round(count * DAILY_MIX.due);
  const nMissed = Math.round(count * DAILY_MIX.missed);
  const nFocus = count - nDue - nMissed;

  const chosen: PracticeItem[] = [];
  const ids = new Set(exclude);

  take(dueItems(input), nDue, chosen, ids);

  const missed = input.content.items
    .filter((i) => SESSION_KINDS.includes(i.kind) && isMissed(attempts[i.id]))
    .sort(
      (a, b) =>
        Number(isMisconception(attempts[b.id])) -
          Number(isMisconception(attempts[a.id])) ||
        attempts[b.id].lastAt - attempts[a.id].lastAt
    );
  take(missed, nMissed, chosen, ids);

  const focusAreas = topFocusAreas(input.stats, 3).map((s) => s.id);
  if (focusAreas.length) {
    const focus = buildFocusSet(
      input,
      { areaIds: focusAreas, count: nFocus },
      ids
    );
    take(focus, nFocus, chosen, ids);
  }

  const left = count - chosen.length;
  if (left > 0) {
    take(
      buildPracticeSet(input, { kinds: SESSION_KINDS, count: left }, ids),
      left,
      chosen,
      ids
    );
  }
  return chosen;
};

/** New SRS cards introduced today. */
export const newCardsToday = (srs: ProgressData['srs'], now: number) => {
  const today = dayKey(now);
  return Object.values(srs).filter((c) => dayKey(c.createdAt) === today).length;
};

/**
 * A flashcard deck: everything due, plus new cards up to the daily limit.
 * Quiz questions can be included and are shown as cards.
 */
export const buildFlashcardDeck = (
  input: BuilderInput,
  {
    topics,
    levels,
    includeQuestions = false,
  }: { topics?: Topic[]; levels?: Level[]; includeQuestions?: boolean }
) => {
  const kinds: ItemKind[] = includeQuestions
    ? ['flashcard', 'mcq']
    : ['flashcard'];
  const due = dueItems(input, kinds).filter(
    (i) =>
      (!topics?.length || topics.includes(i.topic)) &&
      (!levels?.length || levels.includes(i.level))
  );
  const allowance = Math.max(
    0,
    input.progress.prefs.newCardsPerDay -
      newCardsToday(input.progress.srs, input.now)
  );
  const notCards = input.content.items.filter((i) => !input.progress.srs[i.id]);
  const newOnes = buildPracticeSet(
    {
      ...input,
      content: { ...input.content, items: notCards },
    },
    { kinds, topics, levels, count: allowance },
    new Set(due.map((i) => i.id))
  );
  return {
    items: [...due, ...newOnes],
    dueCount: due.length,
    newCount: newOnes.length,
  };
};

/** Multiple-choice questions for a timed assessment, spread across topics. */
export const buildAssessmentSet = (
  input: BuilderInput,
  {
    topics,
    levels,
    count,
  }: { topics: Topic[]; levels?: Level[]; count: number }
) => {
  const chosen: PracticeItem[] = [];
  const ids = new Set<string>();
  const perTopic = evenSplit(count, topics.length);
  topics.forEach((topic, i) => {
    const n = perTopic[i];
    const set = levels?.length
      ? pickFresh(
          filterItems(input.content.items, {
            kinds: ['mcq'],
            topics: [topic],
            levels,
          }),
          input,
          n,
          ids
        )
      : buildPracticeSet(
          input,
          { kinds: ['mcq'], topics: [topic], count: n },
          ids
        );
    take(set, n, chosen, ids);
  });
  const left = count - chosen.length;
  if (left > 0) {
    const pool = filterItems(input.content.items, {
      kinds: ['mcq'],
      topics,
      levels,
    });
    take(pickFresh(pool, input, left, ids), left, chosen, ids);
  }
  return shuffle(chosen, input.rng);
};
