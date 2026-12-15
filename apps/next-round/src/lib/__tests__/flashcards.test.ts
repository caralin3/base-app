import { useProgress } from '@/lib/progress/use-progress';
import { recordFlashcardDeck } from '@/lib/session/finish';
import {
  cardFaces,
  MAX_RELEARNS,
  shouldRelearn,
  summarizeDeck,
} from '@/lib/session/flashcards';
import { useSession } from '@/lib/session/session-store';

import { card, mcq, NOW, pseudo } from './fixtures';

describe('cardFaces', () => {
  it('shows a flashcard as written', () => {
    expect(cardFaces(card('c1'))).toEqual({
      front: 'Front c1',
      code: undefined,
      answer: 'Back c1',
    });
  });

  it('turns a quiz question into a card with its answer and explanation', () => {
    expect(cardFaces(mcq('q1'))).toMatchObject({
      front: 'Question q1?',
      answer: 'Right',
      detail: 'Because.',
    });
  });

  it('lists every correct choice for multi-answer questions', () => {
    const multi = { ...mcq('q2'), correctChoiceIds: ['a', 'b'] };
    expect(cardFaces(multi)?.answer).toBe('• Right\n• Wrong');
  });

  it('has no card faces for other kinds', () => {
    expect(cardFaces(pseudo('p1'))).toBeUndefined();
  });
});

describe('deck rules', () => {
  it(`relearns an "Again" card up to ${MAX_RELEARNS} times`, () => {
    expect(shouldRelearn([], 'again')).toBe(true);
    expect(shouldRelearn(['again'], 'again')).toBe(true);
    expect(shouldRelearn(['again', 'again'], 'again')).toBe(false);
    expect(shouldRelearn([], 'good')).toBe(false);
  });

  it('scores a deck by first ratings', () => {
    expect(
      summarizeDeck({ a: ['again', 'good'], b: ['easy'], c: ['hard'] })
    ).toEqual({
      cards: 3,
      firstTry: 2,
      firstRatings: { again: 1, hard: 1, good: 0, easy: 1 },
    });
  });
});

describe('flashcard session', () => {
  beforeEach(() => {
    useSession.getState().clear();
    useProgress.getState().reset();
  });

  it('moves on after each rating and requeues "Again" cards', () => {
    const s = useSession.getState();
    s.start({ mode: 'flashcards', title: 'Flashcards', itemIds: ['a', 'b'] }, NOW);
    s.rate('a', 'again');
    s.rate('b', 'good');
    let active = useSession.getState().active!;
    expect(active.itemIds).toEqual(['a', 'b', 'a']);
    expect(active.index).toBe(2);
    s.rate('a', 'good');
    active = useSession.getState().active!;
    expect(active.index).toBe(3);
    expect(active.ratings).toEqual({ a: ['again', 'good'], b: ['good'] });
  });

  it('stops requeueing after the relearn limit', () => {
    const s = useSession.getState();
    s.start({ mode: 'flashcards', title: 'F', itemIds: ['a'] }, NOW);
    for (let i = 0; i <= MAX_RELEARNS; i++) s.rate('a', 'again');
    const active = useSession.getState().active!;
    expect(active.itemIds).toHaveLength(1 + MAX_RELEARNS);
    expect(active.index).toBe(active.itemIds.length);
  });

  it('records the finished deck in the history', () => {
    const s = useSession.getState();
    s.start({ mode: 'flashcards', title: 'Flashcards', itemIds: ['a', 'b'] }, NOW);
    s.rate('a', 'again');
    s.rate('b', 'easy');
    s.rate('a', 'good');
    recordFlashcardDeck(useSession.getState().active!, NOW + 60_000);
    expect(useProgress.getState().sessions[0]).toMatchObject({
      mode: 'flashcards',
      score: 1,
      total: 2,
      durationMs: 60_000,
    });
  });
});
