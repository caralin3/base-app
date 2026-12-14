import { useProgress } from '@/lib/progress/use-progress';
import { finishActiveSession } from '@/lib/session/finish';
import {
  answerNote,
  choiceState,
  formatClock,
  toggleChoice,
} from '@/lib/session/mcq';
import { timeLeft, useSession } from '@/lib/session/session-store';

import { mcq, NOW } from './fixtures';

describe('choice helpers', () => {
  const single = mcq('q1');
  const multi = { ...mcq('q2'), correctChoiceIds: ['a', 'b'] };

  it('replaces the pick for single-answer questions', () => {
    expect(toggleChoice(single, ['a'], 'b')).toEqual(['b']);
  });

  it('toggles picks for multi-answer questions', () => {
    expect(toggleChoice(multi, ['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleChoice(multi, ['a', 'b'], 'a')).toEqual(['b']);
  });

  it('marks choices after checking', () => {
    const correct = ['a', 'b'];
    expect(choiceState('a', ['a'], correct, false)).toBe('selected');
    expect(choiceState('c', ['a'], correct, false)).toBe('idle');
    expect(choiceState('a', ['a', 'c'], correct, true)).toBe('correct');
    expect(choiceState('b', ['a', 'c'], correct, true)).toBe('missed');
    expect(choiceState('c', ['a', 'c'], correct, true)).toBe('wrong');
    expect(choiceState('d', ['a', 'c'], correct, true)).toBe('dimmed');
  });

  it('explains half credit and misconceptions', () => {
    expect(answerNote({ correct: true, usedHint: true })).toMatch(/hint/);
    expect(
      answerNote({ correct: true, usedHint: false, confidence: 'guess' })
    ).toMatch(/guessing/);
    expect(
      answerNote({ correct: false, usedHint: false, confidence: 'sure' })
    ).toMatch(/misconception/);
    expect(answerNote({ correct: true, usedHint: false })).toBeUndefined();
  });

  it('formats the countdown', () => {
    expect(formatClock(10 * 60_000)).toBe('10:00');
    expect(formatClock(61_000)).toBe('1:01');
    expect(formatClock(400)).toBe('0:01');
    expect(formatClock(0)).toBe('0:00');
  });
});

describe('session store', () => {
  beforeEach(() => {
    useSession.getState().clear();
    useProgress.getState().reset();
  });

  it('counts time left from the start time', () => {
    useSession.getState().start(
      {
        mode: 'assessment',
        title: 'A',
        itemIds: ['x'],
        timeLimitMs: 60_000,
      },
      NOW
    );
    const active = useSession.getState().active!;
    expect(timeLeft(active, NOW + 15_000)).toBe(45_000);
    expect(timeLeft(active, NOW + 120_000)).toBe(0);
  });

  it('is untimed without a limit', () => {
    useSession
      .getState()
      .start({ mode: 'practice', title: 'Q', itemIds: ['x'] }, NOW);
    expect(timeLeft(useSession.getState().active!, NOW + 1e9)).toBe(Infinity);
  });

  it('keeps answers and position', () => {
    const s = useSession.getState();
    s.start({ mode: 'practice', title: 'Q', itemIds: ['x', 'y'] }, NOW);
    s.answer({ itemId: 'x', choiceIds: ['a'] });
    s.goTo(1);
    const active = useSession.getState().active!;
    expect(active.index).toBe(1);
    expect(active.answers.x.choiceIds).toEqual(['a']);
  });

  it('scores an assessment and saves every answer, unanswered as misses', () => {
    const s = useSession.getState();
    s.start(
      {
        mode: 'assessment',
        title: 'Assessment',
        itemIds: ['al-binary-search-steps', 'ds-hash-lookup-average'],
        timeLimitMs: 60_000,
      },
      NOW
    );
    s.answer({
      itemId: 'al-binary-search-steps',
      choiceIds: ['a'],
      confidence: 'sure',
    });
    finishActiveSession(useSession.getState().active!, {
      timedOut: true,
      now: NOW + 60_000,
    });

    const { finished, active } = useSession.getState();
    expect(active).toBeUndefined();
    expect(finished?.result.correct).toBe(1);
    expect(finished?.result.total).toBe(2);
    expect(finished?.timedOut).toBe(true);
    expect(finished?.durationMs).toBe(60_000);

    const { attempts, sessions } = useProgress.getState();
    expect(attempts['al-binary-search-steps'].lastScore).toBe(1);
    expect(attempts['ds-hash-lookup-average'].lastScore).toBe(0);
    expect(sessions[0]).toMatchObject({
      mode: 'assessment',
      score: 1,
      total: 2,
    });
  });

  it('does not record practice answers twice', () => {
    const s = useSession.getState();
    s.start(
      { mode: 'practice', title: 'Quiz', itemIds: ['al-binary-search-steps'] },
      NOW
    );
    s.answer({ itemId: 'al-binary-search-steps', choiceIds: ['a'] });
    finishActiveSession(useSession.getState().active!, { now: NOW + 1000 });

    expect(useProgress.getState().attempts).toEqual({});
    expect(useProgress.getState().sessions).toHaveLength(1);
  });
});
