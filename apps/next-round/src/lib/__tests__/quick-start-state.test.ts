import type { SessionRecord } from '@/lib/progress/types';
import { quickStartState } from '@/lib/session/quick-start-state';
import type { ActiveSession } from '@/lib/session/session-store';
import { DAY_MS } from '@/lib/utils/dates';

import { NOW } from './fixtures';

const session = (over: Partial<ActiveSession> = {}): ActiveSession => ({
  mode: 'practice',
  title: 'Quiz',
  origin: 'quiz',
  itemIds: ['a', 'b', 'c'],
  index: 1,
  answers: {},
  startedAt: NOW - 60_000,
  ...over,
});

const record = (over: Partial<SessionRecord> = {}): SessionRecord => ({
  id: 's-1',
  mode: 'practice',
  title: 'Quiz',
  origin: 'quiz',
  score: 7,
  total: 10,
  durationMs: 60_000,
  at: NOW - 1000,
  ...over,
});

describe('quickStartState', () => {
  it('shows an unfinished session started from the card', () => {
    expect(quickStartState('quiz', session(), [], NOW)).toEqual({
      status: 'active',
      index: 1,
      total: 3,
    });
  });

  it('includes the time left for timed sessions', () => {
    const timed = session({
      mode: 'assessment',
      origin: 'assessment',
      timeLimitMs: 5 * 60_000,
    });
    expect(quickStartState('assessment', timed, [], NOW)).toMatchObject({
      status: 'active',
      timeLeftMs: 4 * 60_000,
    });
  });

  it('ignores sessions started elsewhere', () => {
    const focus = session({ mode: 'flashcards', origin: undefined });
    expect(quickStartState('flashcards', focus, [], NOW)).toEqual({
      status: 'idle',
    });
    expect(quickStartState('flashcards', session(), [], NOW)).toEqual({
      status: 'idle',
    });
  });

  it('treats a session on its summary screen as done', () => {
    const ended = session({ index: 3 });
    expect(quickStartState('quiz', ended, [record()], NOW)).toMatchObject({
      status: 'done',
    });
  });

  it('shows the newest session the card finished today', () => {
    const newest = record({ id: 's-2', score: 9 });
    const other = record({ id: 's-3', origin: undefined });
    expect(
      quickStartState('quiz', undefined, [other, newest, record()], NOW)
    ).toEqual({ status: 'done', record: newest });
  });

  it('forgets sessions from earlier days', () => {
    const old = record({ at: NOW - DAY_MS });
    expect(quickStartState('quiz', undefined, [old], NOW)).toEqual({
      status: 'idle',
    });
  });
});
