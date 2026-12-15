import type { CardRating, SrsCard } from '@/lib/progress/types';
import type { PseudocodeItem } from '@/lib/types/content';
import { type Rng, shuffle } from '@/lib/utils/random';

export const PSEUDO_MODES = ['recognize', 'order', 'bug', 'write'] as const;
export type PseudoMode = (typeof PSEUDO_MODES)[number];
export type PseudoModeChoice = PseudoMode | 'mixed';

export const PSEUDO_MODE_LABELS: Record<PseudoModeChoice, string> = {
  mixed: 'Mixed',
  recognize: 'Recognize',
  order: 'Order the lines',
  bug: 'Spot the bug',
  write: 'Write it out',
};

export const PSEUDO_MODE_DESCRIPTIONS: Record<PseudoModeChoice, string> = {
  mixed: 'A different drill for each algorithm',
  recognize: 'Read the pseudocode and name the algorithm',
  order: 'Tap the shuffled lines into the right order',
  bug: 'Find the one line that is subtly wrong',
  write: 'Write it from memory, then compare and rate yourself',
};

export const PSEUDO_SESSION_SIZE = 5;

/**
 * The drill for each item. Mixed rotates through the modes from a random
 * start, so a session uses each one before repeating.
 */
export const assignModes = (
  itemIds: string[],
  choice: PseudoModeChoice,
  rng: Rng = Math.random
): Record<string, PseudoMode> => {
  const offset = Math.floor(rng() * PSEUDO_MODES.length);
  return Object.fromEntries(
    itemIds.map((id, i) => [
      id,
      choice === 'mixed'
        ? PSEUDO_MODES[(offset + i) % PSEUDO_MODES.length]
        : choice,
    ])
  );
};

/**
 * Items for a session: due for review first (most overdue first), then ones
 * never practiced, then the rest, which come back soonest first.
 */
export const pickPseudocodeSet = (
  items: PseudocodeItem[],
  srs: Record<string, SrsCard>,
  now: number,
  count = PSEUDO_SESSION_SIZE,
  rng: Rng = Math.random
) => {
  const due = items
    .filter((i) => srs[i.id] && srs[i.id].due <= now)
    .sort((a, b) => srs[a.id].due - srs[b.id].due);
  const fresh = shuffle(
    items.filter((i) => !srs[i.id]),
    rng
  );
  const later = items
    .filter((i) => srs[i.id] && srs[i.id].due > now)
    .sort((a, b) => srs[a.id].due - srs[b.id].due);
  return [...due, ...fresh, ...later].slice(0, count);
};

/** Graded drills schedule the item like a card: right is Good, wrong Again. */
export const ratingFor = (correct: boolean): CardRating =>
  correct ? 'good' : 'again';

/** A score from 0 to 1 for the session summary. */
export const RATING_SCORES: Record<CardRating, number> = {
  again: 0,
  hard: 0.5,
  good: 1,
  easy: 1,
};
