import type { ContentIndex } from '@/lib/content/content-index';
import type { AreaId } from '@/lib/progress/areas';
import { areaLabel } from '@/lib/progress/areas';
import { type AreaMisses, countAreaMisses } from '@/lib/progress/scoring';
import {
  buildDailySet,
  type BuilderInput,
  buildFocusSet,
} from '@/lib/progress/session-builder';
import type { SessionMode, SrsCard } from '@/lib/progress/types';
import { assignModes, type PseudoMode } from '@/lib/pseudocode/drill';
import type { ItemKind, PracticeItem } from '@/lib/types/content';
import type { Rng } from '@/lib/utils/random';

import type { ActiveSession } from './session-store';

/** Session modes played on the mixed-session screen. */
export const MIXED_MODES: SessionMode[] = [
  'daily',
  'focus',
  'playlist',
  'library',
];

export const isMixedMode = (mode: SessionMode) => MIXED_MODES.includes(mode);

const DONE_LABELS: Partial<Record<SessionMode, string>> = {
  daily: 'Round complete',
  focus: 'Drill complete',
  playlist: 'Playlist complete',
};

/** The heading of a finished mixed session's summary. */
export const doneLabel = (mode: SessionMode) =>
  DONE_LABELS[mode] ?? 'Practice complete';

/** Items in one focus drill. */
export const FOCUS_LENGTH = 10;
/** Cards in a flashcard deck for one area. */
export const FOCUS_DECK_LENGTH = 20;

export type SessionStart = Omit<
  ActiveSession,
  'index' | 'answers' | 'startedAt'
>;

/** How one item of a mixed session is practiced. */
export type MixedStep =
  | { type: 'quiz' }
  | { type: 'card' }
  | { type: 'pseudo'; mode: PseudoMode };

export const stepFor = (
  item: PracticeItem,
  session: Pick<ActiveSession, 'modes' | 'cards'>
): MixedStep => {
  if (item.kind === 'pseudocode') {
    return { type: 'pseudo', mode: session.modes?.[item.id] ?? 'recognize' };
  }
  if (item.kind === 'flashcard' || session.cards?.includes(item.id)) {
    return { type: 'card' };
  }
  return { type: 'quiz' };
};

/**
 * Turns a set of items into a session. Quiz questions that are due as
 * flashcards are shown as cards, so rating them moves their review date;
 * pseudocode items get a drill each.
 */
export const planMixedSession = (
  items: PracticeItem[],
  {
    mode,
    title,
    srs,
    now,
    rng,
  }: {
    mode: SessionMode;
    title: string;
    srs: Record<string, SrsCard>;
    now: number;
    rng?: Rng;
  }
): SessionStart => {
  const pseudo = items.filter((i) => i.kind === 'pseudocode').map((i) => i.id);
  return {
    mode,
    title,
    itemIds: items.map((i) => i.id),
    modes: assignModes(pseudo, 'mixed', rng),
    cards: items
      .filter((i) => i.kind === 'mcq' && srs[i.id] && srs[i.id].due <= now)
      .map((i) => i.id),
  };
};

export const DAILY_TITLE = 'Daily review';

/**
 * A Daily review round sized to the daily goal, or undefined if empty.
 * "Keep going" passes the ids of earlier rounds so they aren't repeated.
 */
export const dailySession = (
  input: BuilderInput,
  {
    earlierIds = [],
    count = input.progress.prefs.dailyGoal,
    title = DAILY_TITLE,
  }: { earlierIds?: string[]; count?: number; title?: string } = {}
): SessionStart | undefined => {
  const items = buildDailySet(input, {
    count: Math.max(1, count),
    exclude: new Set(earlierIds),
  });
  if (!items.length) return undefined;
  return {
    ...planMixedSession(items, {
      mode: 'daily',
      title,
      srs: input.progress.srs,
      now: input.now,
      rng: input.rng,
    }),
    ...(earlierIds.length ? { earlierIds } : {}),
  };
};

export const PLAN_TITLE = 'Today’s plan';
/** The most items in one round of today's plan. */
export const PLAN_ROUND_MAX = 20;
/** Plan targets played in a mixed session; coding has its own screen. */
const PLAN_SESSION_KINDS: ItemKind[] = ['mcq', 'flashcard', 'pseudocode'];

/**
 * Items in the next round of today's plan: what is left of today's targets,
 * at least the daily goal and at most PLAN_ROUND_MAX.
 */
export const planRoundSize = (
  targets: Record<ItemKind, number>,
  done: Record<ItemKind, number>,
  dailyGoal: number
) => {
  const left = PLAN_SESSION_KINDS.reduce(
    (sum, kind) => sum + Math.max(0, targets[kind] - done[kind]),
    0
  );
  return Math.min(PLAN_ROUND_MAX, Math.max(dailyGoal, left));
};

/** The next Daily review round after `active`, leaving out what was done. */
export const nextDailyRound = (
  input: BuilderInput,
  active: Pick<ActiveSession, 'itemIds' | 'earlierIds'>
) =>
  dailySession(input, {
    earlierIds: [...(active.earlierIds ?? []), ...active.itemIds],
  });

export const focusTitle = (areaIds: AreaId[]) =>
  areaIds.length === 1 ? areaLabel(areaIds[0]) : 'Focus drill';

/** A drill aimed at the given areas, or undefined if they have no items. */
export const focusSession = (
  input: BuilderInput,
  { areaIds, count = FOCUS_LENGTH }: { areaIds: AreaId[]; count?: number }
): SessionStart | undefined => {
  const items = buildFocusSet(input, { areaIds, count });
  if (!items.length) return undefined;
  return planMixedSession(items, {
    mode: 'focus',
    title: focusTitle(areaIds),
    srs: input.progress.srs,
    now: input.now,
    rng: input.rng,
  });
};

/** Flashcards for the given areas (quiz questions too, if the user wants). */
export const focusDeck = (
  input: BuilderInput,
  {
    areaIds,
    includeQuestions,
  }: { areaIds: AreaId[]; includeQuestions: boolean }
): SessionStart | undefined => {
  const kinds: ItemKind[] = includeQuestions
    ? ['flashcard', 'mcq']
    : ['flashcard'];
  const items = buildFocusSet(input, {
    areaIds,
    kinds,
    count: FOCUS_DECK_LENGTH,
  });
  if (!items.length) return undefined;
  return {
    mode: 'flashcards',
    title: `${focusTitle(areaIds)} cards`,
    itemIds: items.map((i) => i.id),
  };
};

export type MixedSummary = {
  total: number;
  /** Sum of scores; half credit counts as half. */
  score: number;
  /** Items with full credit. */
  perfect: number;
  struggled: AreaMisses;
};

/** Scores a mixed session. Items with less than full credit count as misses. */
export const summarizeMixed = (
  active: Pick<ActiveSession, 'itemIds' | 'scores'>,
  content: ContentIndex
): MixedSummary => {
  const scores = active.scores ?? {};
  const values = active.itemIds.map((id) => scores[id] ?? 0);
  const missed = active.itemIds
    .filter((id) => (scores[id] ?? 0) < 1)
    .map((id) => content.byId.get(id))
    .filter((i): i is PracticeItem => !!i);
  return {
    total: active.itemIds.length,
    score: values.reduce((a, b) => a + b, 0),
    perfect: values.filter((s) => s >= 1).length,
    struggled: countAreaMisses(missed),
  };
};
