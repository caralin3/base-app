import AsyncStorage from '@react-native-async-storage/async-storage';

import { bundledContentRepository } from '@/lib/content/repository';
import { SESSIONS_STORAGE_KEY, useSession } from '@/lib/session/session-store';

const [a, b, c] = bundledContentRepository.index.items.map((i) => i.id);

const quiz = { mode: 'practice', title: 'Quiz', origin: 'quiz' } as const;
const deck = {
  mode: 'flashcards',
  title: 'Flashcards',
  origin: 'flashcards',
} as const;

/** Waits for the persist middleware's write. */
const saved = async () => {
  await new Promise((r) => setTimeout(r, 0));
  const raw = await AsyncStorage.getItem(SESSIONS_STORAGE_KEY);
  return raw ? JSON.parse(raw).state.slots : undefined;
};

describe('session slots', () => {
  beforeEach(async () => {
    useSession.getState().clearAll();
    await AsyncStorage.clear();
  });

  it('keeps each card’s session when another starts', () => {
    const s = useSession.getState();
    s.start({ ...quiz, itemIds: [a, b, c] });
    useSession.getState().goTo(2);
    useSession.getState().start({ ...deck, itemIds: [a, b] });

    expect(useSession.getState().active?.origin).toBe('flashcards');
    expect(useSession.getState().slots.quiz?.index).toBe(2);

    expect(useSession.getState().resume('quiz')).toBe(true);
    expect(useSession.getState().active).toMatchObject({
      origin: 'quiz',
      index: 2,
    });
  });

  it('updates only the current slot', () => {
    useSession.getState().start({ ...quiz, itemIds: [a, b] });
    useSession.getState().start({ ...deck, itemIds: [a, b] });
    useSession.getState().goTo(1);
    expect(useSession.getState().slots.quiz?.index).toBe(0);
    expect(useSession.getState().slots.flashcards?.index).toBe(1);
  });

  it('shares one slot for sessions not started from a card', () => {
    const s = useSession.getState();
    s.start({ mode: 'daily', title: 'Daily review', itemIds: [a] });
    s.start({ mode: 'focus', title: 'Focus', itemIds: [b] });
    expect(Object.keys(useSession.getState().slots)).toEqual(['other']);
  });

  it('clears the current session only, or every one', () => {
    useSession.getState().start({ ...quiz, itemIds: [a] });
    useSession.getState().start({ ...deck, itemIds: [b] });
    useSession.getState().clear();
    expect(useSession.getState().active).toBeUndefined();
    expect(Object.keys(useSession.getState().slots)).toEqual(['quiz']);

    useSession.getState().clearAll();
    expect(useSession.getState().slots).toEqual({});
  });

  it('cannot resume an empty slot', () => {
    expect(useSession.getState().resume('pseudocode')).toBe(false);
    expect(useSession.getState().active).toBeUndefined();
  });

  it('saves unfinished sessions except assessments', async () => {
    useSession.getState().start({ ...quiz, itemIds: [a, b] });
    useSession.getState().start({
      mode: 'assessment',
      title: 'Assessment',
      origin: 'assessment',
      itemIds: [a],
      timeLimitMs: 60_000,
    });
    expect(Object.keys(await saved())).toEqual(['quiz']);
  });

  it('restores saved sessions without making one current', async () => {
    await AsyncStorage.setItem(
      SESSIONS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: {
          slots: {
            quiz: {
              ...quiz,
              itemIds: [a, b],
              index: 1,
              answers: {},
              startedAt: 1,
            },
            // Done, or with items no longer in the app: dropped.
            flashcards: {
              ...deck,
              itemIds: [a],
              index: 1,
              answers: {},
              startedAt: 1,
            },
            other: {
              mode: 'daily',
              title: 'Daily review',
              itemIds: ['gone'],
              index: 0,
              answers: {},
              startedAt: 1,
            },
          },
        },
      })
    );
    await useSession.persist.rehydrate();
    const state = useSession.getState();
    expect(Object.keys(state.slots)).toEqual(['quiz']);
    expect(state.slots.quiz?.index).toBe(1);
    expect(state.active).toBeUndefined();
  });
});
