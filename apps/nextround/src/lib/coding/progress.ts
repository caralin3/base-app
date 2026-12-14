import { scoreCoding, type Signal } from '@/lib/progress/signals';
import type { CodingRecord } from '@/lib/progress/types';

export type CodingEvent =
  | { type: 'submit'; passed: boolean }
  | { type: 'hint' }
  | { type: 'reveal' };

const EMPTY: CodingRecord = {
  solved: false,
  failedSubmits: 0,
  hintsUsed: 0,
  viewedSolution: false,
};

/**
 * How a coding event changes the problem's record, and the signal to save,
 * if any. A problem is scored once: when it's first solved, or when the
 * solution is revealed before solving. Later submits don't change it.
 */
export const applyCodingEvent = (
  previous: CodingRecord | undefined,
  event: CodingEvent,
  { totalHints, at }: { totalHints: number; at: number }
): { patch: Partial<CodingRecord>; signal?: Signal } => {
  const prev = { ...EMPTY, ...previous };
  switch (event.type) {
    case 'hint':
      return {
        patch: { hintsUsed: Math.min(prev.hintsUsed + 1, totalHints) },
      };
    case 'reveal':
      if (prev.viewedSolution) return { patch: {} };
      return {
        patch: { viewedSolution: true },
        signal: prev.solved
          ? undefined
          : scoreCoding({ ...prev, viewedSolution: true, totalHints }),
      };
    case 'submit':
      if (prev.solved) return { patch: {} };
      if (!event.passed) {
        return { patch: { failedSubmits: prev.failedSubmits + 1 } };
      }
      return {
        patch: { solved: true, solvedAt: at },
        signal: prev.viewedSolution
          ? undefined
          : scoreCoding({ ...prev, solved: true, totalHints }),
      };
  }
};
