import { isDue, newCard, nextReviewLabel, rateCard } from '@/lib/progress/srs';
import { DAY_MS } from '@/lib/utils/dates';

import { NOW } from './fixtures';

describe('rateCard (SM-2)', () => {
  it('schedules a new card by rating', () => {
    expect(rateCard(undefined, 'again', NOW).due - NOW).toBeLessThan(DAY_MS);
    expect(rateCard(undefined, 'hard', NOW).interval).toBe(1);
    expect(rateCard(undefined, 'good', NOW).interval).toBe(1);
    expect(rateCard(undefined, 'easy', NOW).interval).toBe(4);
  });

  it('grows the interval with repeated Good ratings', () => {
    let c = rateCard(undefined, 'good', NOW);
    c = rateCard(c, 'good', NOW);
    expect(c.interval).toBe(3);
    c = rateCard(c, 'good', NOW);
    expect(c.interval).toBe(Math.round(3 * 2.5));
  });

  it('resets on Again and lowers ease, never below 1.3', () => {
    let c = rateCard(undefined, 'good', NOW);
    c = rateCard(c, 'good', NOW);
    for (let i = 0; i < 10; i++) c = rateCard(c, 'again', NOW);
    expect(c.interval).toBe(0);
    expect(c.lapses).toBe(10);
    expect(c.ease).toBeCloseTo(1.3);
  });

  it('reports due cards and next review labels', () => {
    const c = newCard(NOW);
    expect(isDue(c, NOW)).toBe(true);
    expect(isDue(rateCard(c, 'good', NOW), NOW + DAY_MS / 2)).toBe(false);
    expect(nextReviewLabel(c, 'again', NOW)).toBe('10m');
    expect(nextReviewLabel(c, 'easy', NOW)).toBe('4d');
  });
});
