import { createSelectors } from '@base-app/core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { bundledContentRepository } from '@/lib/content/repository';
import type { AssessmentResult, McqAnswer } from '@/lib/progress/scoring';
import type {
  CardRating,
  QuickStartKind,
  SessionMode,
} from '@/lib/progress/types';
import type { PseudoMode } from '@/lib/pseudocode/drill';

import { type DeckRatings, shouldRelearn } from './flashcards';

export type ActiveSession = {
  mode: SessionMode;
  title: string;
  /** The Practice screen card that started it, if one did. */
  origin?: QuickStartKind;
  itemIds: string[];
  index: number;
  answers: Record<string, McqAnswer>;
  startedAt: number;
  /** Set for timed assessments. */
  timeLimitMs?: number;
  /** Flashcard ratings given in this session. */
  ratings?: DeckRatings;
  /** Pseudocode drills: which drill each item gets. */
  modes?: Record<string, PseudoMode>;
  /** Quiz questions shown as flashcards, because they are due for review. */
  cards?: string[];
  /** Daily review: items from earlier rounds, left out of the next one. */
  earlierIds?: string[];
  /** Drill and mixed sessions: each item's score, 0 to 1. */
  scores?: Record<string, number>;
};

export type FinishedSession = {
  mode: SessionMode;
  title: string;
  itemIds: string[];
  answers: Record<string, McqAnswer>;
  result: AssessmentResult;
  durationMs: number;
  timedOut: boolean;
};

/**
 * Where a session is kept. Each Practice card has its own, so leaving a quiz
 * for flashcards doesn't lose the quiz; Daily review, focus drills and
 * Library practice share `other`.
 */
export type SessionSlot = QuickStartKind | 'other';

/** Slots that are not saved on the device. Assessments restart instead. */
const UNSAVED: readonly SessionSlot[] = ['assessment'];

export const slotOf = (session: Pick<ActiveSession, 'origin'>): SessionSlot =>
  session.origin ?? 'other';

type Slots = Partial<Record<SessionSlot, ActiveSession>>;

type SessionState = {
  /** Unfinished sessions, by slot. */
  slots: Slots;
  /** The slot being played. */
  current?: SessionSlot;
  /** The current slot's session; the one the session screens show. */
  active?: ActiveSession;
  finished?: FinishedSession;
  start: (
    session: Omit<ActiveSession, 'index' | 'answers' | 'startedAt'>,
    now?: number
  ) => void;
  /** Makes a slot's unfinished session current again. False if there's none. */
  resume: (slot: SessionSlot) => boolean;
  answer: (answer: McqAnswer) => void;
  /**
   * Rates the current flashcard and moves on. "Again" puts the card back at
   * the end of the deck, up to MAX_RELEARNS times.
   */
  rate: (itemId: string, rating: CardRating) => void;
  /** Saves a drill item's score; the screen moves on with `goTo`. */
  score: (itemId: string, score: number) => void;
  goTo: (index: number) => void;
  finish: (finished: FinishedSession) => void;
  /** Drops the current session and the last result. */
  clear: () => void;
  /** Drops every session, e.g. when progress is reset. */
  clearAll: () => void;
};

/** State with `slots` and `current` set, and `active` kept in step. */
const withSlots = (slots: Slots, current?: SessionSlot) => ({
  slots,
  current,
  active: current ? slots[current] : undefined,
});

/** Applies `update` to the current session, if there is one. */
const updateActive =
  (update: (active: ActiveSession) => ActiveSession) =>
  (s: SessionState): Partial<SessionState> =>
    s.active && s.current
      ? withSlots({ ...s.slots, [s.current]: update(s.active) }, s.current)
      : s;

const without = (slots: Slots, slot?: SessionSlot): Slots => {
  if (!slot) return slots;
  const { [slot]: _dropped, ...rest } = slots;
  return rest;
};

/** Saved sessions still worth resuming: unfinished, with all their items. */
const resumable = (slots: Slots | undefined): Slots =>
  Object.fromEntries(
    Object.entries(slots ?? {}).filter(
      ([slot, session]) =>
        !UNSAVED.includes(slot as SessionSlot) &&
        !!session &&
        session.index < session.itemIds.length &&
        session.itemIds.every((id) => bundledContentRepository.getById(id))
    )
  );

export const SESSIONS_STORAGE_KEY = 'next-round-sessions';

/**
 * Sessions being played and the last finished one. Unfinished sessions are
 * saved on the device, except assessments; answers are saved to progress as
 * they are scored.
 */
const sessionStore = create<SessionState>()(
  persist(
    (set) => ({
      slots: {},
      current: undefined,
      active: undefined,
      finished: undefined,
      start: (session, now = Date.now()) =>
        set((s) => {
          const slot = slotOf(session);
          return {
            ...withSlots(
              {
                ...s.slots,
                [slot]: { ...session, index: 0, answers: {}, startedAt: now },
              },
              slot
            ),
            finished: undefined,
          };
        }),
      resume: (slot) => {
        const session = sessionStore.getState().slots[slot];
        if (!session) return false;
        set((s) => ({ ...withSlots(s.slots, slot), finished: undefined }));
        return true;
      },
      answer: (answer) =>
        set(
          updateActive((a) => ({
            ...a,
            answers: { ...a.answers, [answer.itemId]: answer },
          }))
        ),
      rate: (itemId, rating) =>
        set(
          updateActive((a) => {
            const previous = a.ratings?.[itemId] ?? [];
            return {
              ...a,
              ratings: { ...a.ratings, [itemId]: [...previous, rating] },
              itemIds: shouldRelearn(previous, rating)
                ? [...a.itemIds, itemId]
                : a.itemIds,
              index: a.index + 1,
            };
          })
        ),
      score: (itemId, score) =>
        set(
          updateActive((a) => ({
            ...a,
            scores: { ...a.scores, [itemId]: score },
          }))
        ),
      goTo: (index) => set(updateActive((a) => ({ ...a, index }))),
      finish: (finished) =>
        set((s) => ({ ...withSlots(without(s.slots, s.current)), finished })),
      clear: () =>
        set((s) => ({
          ...withSlots(without(s.slots, s.current)),
          finished: undefined,
        })),
      clearAll: () => set({ ...withSlots({}), finished: undefined }),
    }),
    {
      name: SESSIONS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // Only unfinished sessions; nothing is current after a restart.
      partialize: (s) => ({ slots: resumable(s.slots) }),
      merge: (persisted, current) => ({
        ...current,
        slots: {
          ...resumable((persisted as { slots?: Slots } | undefined)?.slots),
          // Sessions started before loading finished win.
          ...current.slots,
        },
      }),
    }
  )
);

export const useSession = createSelectors(sessionStore);

/** Milliseconds left in a timed session; Infinity when untimed. */
export const timeLeft = (session: ActiveSession, now: number) =>
  session.timeLimitMs === undefined
    ? Infinity
    : Math.max(0, session.startedAt + session.timeLimitMs - now);
