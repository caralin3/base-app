import type { QuickStartKind, SessionRecord } from '@/lib/progress/types';
import { dayKey } from '@/lib/utils/dates';

import { type ActiveSession, timeLeft } from './session-store';

export type QuickStartState =
  | {
      status: 'active';
      /** Zero-based position of the current item. */
      index: number;
      total: number;
      /** Set for timed sessions. */
      timeLeftMs?: number;
    }
  | { status: 'done'; record: SessionRecord }
  | { status: 'idle' };

/**
 * What a Practice screen card shows: the session it started and left
 * unfinished (its slot in the session store), else the one it finished
 * today, else nothing.
 */
export const quickStartState = (
  kind: QuickStartKind,
  active: ActiveSession | undefined,
  sessions: readonly SessionRecord[],
  now: number
): QuickStartState => {
  // Flashcards and drills stay active on their summary screen once done.
  if (active?.origin === kind && active.index < active.itemIds.length) {
    const left = timeLeft(active, now);
    return {
      status: 'active',
      index: active.index,
      total: active.itemIds.length,
      ...(Number.isFinite(left) ? { timeLeftMs: left } : {}),
    };
  }
  // Newest first.
  const record = sessions.find((s) => s.origin === kind);
  if (record && dayKey(record.at) === dayKey(now)) {
    return { status: 'done', record };
  }
  return { status: 'idle' };
};
