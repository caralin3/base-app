import type { ItemKind } from '@/lib/types/content';
import { dayKey } from '@/lib/utils/dates';

import {
  type Attempt,
  type Confidence,
  type DayActivity,
  HISTORY_LIMIT,
  type ProgressData,
} from './types';

export type AttemptInput = {
  /** Item id, or item id + drill suffix (`#pattern`, `#complexity`). */
  key: string;
  /** Set for answers to the item itself; counts toward daily activity. */
  kind?: ItemKind;
  score: number;
  misconception?: boolean;
  usedHint?: boolean;
  confidence?: Confidence;
  at: number;
};

const emptyDay = (): DayActivity => ({
  mcq: 0,
  flashcard: 0,
  coding: 0,
  pseudocode: 0,
  total: 0,
});

export const applyAttempt = (
  attempts: Record<string, Attempt>,
  input: AttemptInput
): Record<string, Attempt> => {
  const prev = attempts[input.key];
  const entry = {
    at: input.at,
    score: input.score,
    ...(input.misconception ? { misconception: true } : {}),
  };
  const next: Attempt = {
    seen: (prev?.seen ?? 0) + 1,
    correct: (prev?.correct ?? 0) + (input.score >= 1 ? 1 : 0),
    lastScore: input.score,
    lastAt: input.at,
    usedHint: input.usedHint,
    confidence: input.confidence,
    history: [...(prev?.history ?? []), entry].slice(-HISTORY_LIMIT),
  };
  return { ...attempts, [input.key]: next };
};

export const applyActivity = (
  activity: Record<string, DayActivity>,
  kind: ItemKind,
  at: number,
  score?: number
): Record<string, DayActivity> => {
  const key = dayKey(at);
  const day = activity[key] ?? emptyDay();
  const next: DayActivity = {
    ...day,
    [kind]: day[kind] + 1,
    total: day.total + 1,
  };
  if (score !== undefined) {
    next.score = (day.score ?? 0) + score;
    next.scored = (day.scored ?? 0) + 1;
  }
  return { ...activity, [key]: next };
};

export const recordAttempt = (
  data: ProgressData,
  input: AttemptInput
): Pick<ProgressData, 'attempts' | 'activity'> => ({
  attempts: applyAttempt(data.attempts, input),
  activity: input.kind
    ? applyActivity(data.activity, input.kind, input.at, input.score)
    : data.activity,
});
