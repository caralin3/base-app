import type { McqQuestion } from '@/lib/types/content';

/**
 * - idle / selected: before checking
 * - correct: a right choice the user picked
 * - missed: a right choice the user didn't pick
 * - wrong: a wrong choice the user picked
 * - dimmed: a wrong choice the user didn't pick
 */
export type ChoiceState =
  | 'idle'
  | 'selected'
  | 'correct'
  | 'missed'
  | 'wrong'
  | 'dimmed';

export const choiceState = (
  id: string,
  selected: string[],
  correct: string[],
  checked: boolean
): ChoiceState => {
  const picked = selected.includes(id);
  if (!checked) return picked ? 'selected' : 'idle';
  if (correct.includes(id)) return picked ? 'correct' : 'missed';
  return picked ? 'wrong' : 'dimmed';
};

/** Toggles a choice: radio behaviour for one answer, checkbox for several. */
export const toggleChoice = (
  q: McqQuestion,
  selected: string[],
  id: string
): string[] => {
  if (q.correctChoiceIds.length === 1) return [id];
  return selected.includes(id)
    ? selected.filter((c) => c !== id)
    : [...selected, id];
};

/** Why a checked answer counted as half, or was flagged. */
export const answerNote = ({
  correct,
  usedHint,
  confidence,
}: {
  correct: boolean;
  usedHint: boolean;
  confidence?: string;
}): string | undefined => {
  if (correct && usedHint) return 'Counts as half: you used the hint.';
  if (correct && confidence === 'guess')
    return 'Counts as half: you were guessing.';
  if (!correct && confidence === 'sure')
    return 'You were sure, so this is marked as a misconception to review.';
  return undefined;
};

/** `m:ss` for a countdown. */
export const formatClock = (ms: number) => {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

/** A minute per question by default. */
export const ASSESSMENT_LENGTHS = [10, 20, 30] as const;
export const ASSESSMENT_MINUTES = [10, 15, 20, 30, 45] as const;
export const QUIZ_LENGTH = 10;
