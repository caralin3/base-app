import { useProgress } from '@/lib/progress/use-progress';
import type { CodingProblem } from '@/lib/types/content';

import { applyCodingEvent, type CodingEvent } from './progress';

/** Saves a coding event to progress; returns the signal it recorded, if any. */
export const recordCodingEvent = (
  problem: Pick<CodingProblem, 'id' | 'hints'>,
  event: CodingEvent,
  at = Date.now()
) => {
  const progress = useProgress.getState();
  const { patch, signal } = applyCodingEvent(
    progress.coding[problem.id],
    event,
    { totalHints: problem.hints.length, at }
  );
  if (Object.keys(patch).length) progress.updateCoding(problem.id, patch);
  if (signal) {
    progress.recordAttempt({ key: problem.id, kind: 'coding', at, ...signal });
  }
  return signal;
};
