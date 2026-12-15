import { DAY_MS } from '@/lib/utils/dates';

import type { CardRating, SrsCard } from './types';

const MIN_EASE = 1.3;
/** "Again" cards come back in the same session or later the same day. */
const RELEARN_MS = 10 * 60 * 1000;

export const newCard = (now: number): SrsCard => ({
  ease: 2.5,
  interval: 0,
  due: now,
  reps: 0,
  lapses: 0,
  createdAt: now,
});

/** SM-2 style scheduling with four ratings. */
export const rateCard = (
  card: SrsCard | undefined,
  rating: CardRating,
  now: number
): SrsCard => {
  const c = card ?? newCard(now);

  if (rating === 'again') {
    return {
      ...c,
      ease: Math.max(MIN_EASE, c.ease - 0.2),
      interval: 0,
      reps: 0,
      lapses: c.lapses + 1,
      due: now + RELEARN_MS,
    };
  }

  let interval: number;
  let ease = c.ease;
  if (rating === 'hard') {
    interval = c.reps === 0 ? 1 : Math.max(1, Math.round(c.interval * 1.2));
    ease = Math.max(MIN_EASE, ease - 0.15);
  } else if (rating === 'good') {
    interval =
      c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.round(c.interval * c.ease);
  } else {
    interval =
      c.reps === 0 ? 4 : Math.round(Math.max(c.interval, 1) * c.ease * 1.3);
    ease = ease + 0.15;
  }

  return {
    ...c,
    ease,
    interval,
    reps: c.reps + 1,
    due: now + interval * DAY_MS,
  };
};

export const isDue = (card: SrsCard | undefined, now: number) =>
  !!card && card.due <= now;

/** A human hint for the next review, e.g. "10m", "3d". */
export const nextReviewLabel = (
  card: SrsCard | undefined,
  rating: CardRating,
  now: number
) => {
  const next = rateCard(card, rating, now);
  const ms = next.due - now;
  if (ms < DAY_MS) return `${Math.max(1, Math.round(ms / 60000))}m`;
  const days = Math.round(ms / DAY_MS);
  return days >= 30 ? `${Math.round(days / 30)}mo` : `${days}d`;
};
