import { createSelectors } from '@base-app/core';
import { create } from 'zustand';

import type { AssessmentResult, McqAnswer } from '@/lib/progress/scoring';
import type { SessionMode } from '@/lib/progress/types';

export type ActiveSession = {
  mode: SessionMode;
  title: string;
  itemIds: string[];
  index: number;
  answers: Record<string, McqAnswer>;
  startedAt: number;
  /** Set for timed assessments. */
  timeLimitMs?: number;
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

type SessionState = {
  active?: ActiveSession;
  finished?: FinishedSession;
  start: (
    session: Omit<ActiveSession, 'index' | 'answers' | 'startedAt'>,
    now?: number
  ) => void;
  answer: (answer: McqAnswer) => void;
  goTo: (index: number) => void;
  finish: (finished: FinishedSession) => void;
  clear: () => void;
};

/**
 * The session being played and the last finished one. Kept in memory only:
 * answers are saved to progress as they are scored.
 */
const sessionStore = create<SessionState>()((set) => ({
  active: undefined,
  finished: undefined,
  start: (session, now = Date.now()) =>
    set({
      active: { ...session, index: 0, answers: {}, startedAt: now },
      finished: undefined,
    }),
  answer: (answer) =>
    set((s) =>
      s.active
        ? {
            active: {
              ...s.active,
              answers: { ...s.active.answers, [answer.itemId]: answer },
            },
          }
        : s
    ),
  goTo: (index) =>
    set((s) => (s.active ? { active: { ...s.active, index } } : s)),
  finish: (finished) => set({ active: undefined, finished }),
  clear: () => set({ active: undefined, finished: undefined }),
}));

export const useSession = createSelectors(sessionStore);

/** Milliseconds left in a timed session; Infinity when untimed. */
export const timeLeft = (session: ActiveSession, now: number) =>
  session.timeLimitMs === undefined
    ? Infinity
    : Math.max(0, session.startedAt + session.timeLimitMs - now);
