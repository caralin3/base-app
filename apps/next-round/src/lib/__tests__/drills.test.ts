import { emptyPlan, isPlanReady } from '@/lib/coding/approach';
import { useProgress } from '@/lib/progress/use-progress';
import {
  assignModes,
  PSEUDO_MODES,
  pickPseudocodeSet,
  ratingFor,
} from '@/lib/pseudocode/drill';
import { recordDrillSession, summarizeDrill } from '@/lib/session/finish';
import { useSession } from '@/lib/session/session-store';
import { DAY_MS } from '@/lib/utils/dates';
import { seededRng } from '@/lib/utils/random';

import { NOW, pseudo } from './fixtures';

const card = (due: number) => ({
  ease: 2.5,
  interval: 1,
  due,
  reps: 1,
  lapses: 0,
  createdAt: NOW,
});

describe('pseudocode drill modes', () => {
  it('uses one mode for every item when one is chosen', () => {
    expect(assignModes(['a', 'b'], 'bug')).toEqual({ a: 'bug', b: 'bug' });
  });

  it('rotates through every mode before repeating when mixed', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'];
    const modes = assignModes(ids, 'mixed', seededRng(3));
    expect(new Set(ids.slice(0, 4).map((id) => modes[id]))).toEqual(
      new Set(PSEUDO_MODES)
    );
    expect(modes.e).toBe(modes.a);
  });

  it('grades right as Good and wrong as Again', () => {
    expect(ratingFor(true)).toBe('good');
    expect(ratingFor(false)).toBe('again');
  });
});

describe('pickPseudocodeSet', () => {
  const items = ['a', 'b', 'c', 'd'].map((id) => pseudo(id));

  it('puts due items first, then new ones, then the rest by due date', () => {
    const srs = {
      a: card(NOW + 3 * DAY_MS),
      b: card(NOW - DAY_MS),
      d: card(NOW + DAY_MS),
    };
    expect(pickPseudocodeSet(items, srs, NOW, 4).map((i) => i.id)).toEqual([
      'b',
      'c',
      'd',
      'a',
    ]);
  });

  it('limits the session size', () => {
    expect(pickPseudocodeSet(items, {}, NOW, 2)).toHaveLength(2);
  });
});

describe('approach plan', () => {
  it('needs the restatement and the approach before coding', () => {
    const plan = emptyPlan();
    expect(isPlanReady(plan)).toBe(false);
    expect(isPlanReady({ ...plan, restate: 'Find the first repeat' })).toBe(false);
    expect(
      isPlanReady({ ...plan, restate: 'Find the first repeat', approach: '   ' })
    ).toBe(false);
    expect(
      isPlanReady({ ...plan, restate: 'Find the first repeat', approach: 'Use a set' })
    ).toBe(true);
  });
});

describe('drill sessions', () => {
  beforeEach(() => {
    useSession.getState().clear();
    useProgress.getState().reset();
  });

  it('keeps each item score and summarizes them', () => {
    useSession.getState().start(
      { mode: 'pseudocode', title: 'Pseudocode', itemIds: ['a', 'b', 'c'] },
      NOW
    );
    useSession.getState().score('a', 1);
    useSession.getState().score('b', 0.5);
    useSession.getState().score('c', 0);
    const active = useSession.getState().active!;
    expect(summarizeDrill(active)).toEqual({ total: 3, score: 1.5, perfect: 1 });

    recordDrillSession(active, NOW + 60_000);
    expect(useProgress.getState().sessions[0]).toMatchObject({
      mode: 'pseudocode',
      score: 1,
      total: 3,
      durationMs: 60_000,
    });
  });

  it('schedules pseudocode and counts it as pseudocode activity', () => {
    useProgress.getState().rateCard('a', 'good', NOW, 'pseudocode');
    const s = useProgress.getState();
    expect(s.srs.a).toBeDefined();
    expect(s.attempts.a).toMatchObject({ lastScore: 1 });
    expect(Object.values(s.activity)[0]).toMatchObject({ pseudocode: 1, flashcard: 0 });
  });
});
