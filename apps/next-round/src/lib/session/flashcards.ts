import type { CardRating } from '@/lib/progress/types';
import type { PracticeItem } from '@/lib/types/content';

export const CARD_RATINGS: CardRating[] = ['again', 'hard', 'good', 'easy'];

export const RATING_LABELS: Record<CardRating, string> = {
  again: 'Again',
  hard: 'Hard',
  good: 'Good',
  easy: 'Easy',
};

/**
 * A card rated "Again" comes back at the end of the deck, at most this many
 * extra times in one session.
 */
export const MAX_RELEARNS = 2;

export type CardFaces = {
  front: string;
  /** Code shown with the front. */
  code?: string;
  answer: string;
  detail?: string;
};

/** What a flashcard, or a quiz question studied as one, shows on each side. */
export const cardFaces = (item: PracticeItem): CardFaces | undefined => {
  if (item.kind === 'flashcard') {
    return { front: item.front, code: item.code, answer: item.back };
  }
  if (item.kind === 'mcq') {
    const correct = item.choices.filter((c) =>
      item.correctChoiceIds.includes(c.id)
    );
    return {
      front: item.prompt,
      code: item.code,
      answer:
        correct.length === 1
          ? correct[0].text
          : correct.map((c) => `• ${c.text}`).join('\n'),
      detail: item.explanation,
    };
  }
  return undefined;
};

/** Ratings given in a session, per card, in order. */
export type DeckRatings = Record<string, CardRating[]>;

export const shouldRelearn = (previous: CardRating[], rating: CardRating) =>
  rating === 'again' &&
  previous.filter((r) => r === 'again').length < MAX_RELEARNS;

export type DeckSummary = {
  cards: number;
  /** Cards not rated "Again" the first time they were shown. */
  firstTry: number;
  /** How each card was rated the first time it was shown. */
  firstRatings: Record<CardRating, number>;
};

export const summarizeDeck = (ratings: DeckRatings): DeckSummary => {
  const firstRatings: Record<CardRating, number> = {
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  };
  const firsts = Object.values(ratings)
    .map((r) => r[0])
    .filter(Boolean);
  for (const r of firsts) firstRatings[r] += 1;
  return {
    cards: firsts.length,
    firstTry: firsts.length - firstRatings.again,
    firstRatings,
  };
};
