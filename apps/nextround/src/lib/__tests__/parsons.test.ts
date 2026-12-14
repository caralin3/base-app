import {
  buggyLines,
  firstWrongPosition,
  indentLevel,
  isOrderCorrect,
  recognizeOptions,
  shuffledLines,
} from '@/lib/pseudocode/parsons';
import { seededRng } from '@/lib/utils/random';

import { pseudo } from './fixtures';

describe('pseudocode drills', () => {
  const item = pseudo('bs');

  it('accepts the reference order and rejects others', () => {
    expect(isOrderCorrect(item, [0, 1, 2, 3, 4, 5, 6])).toBe(true);
    expect(isOrderCorrect(item, [0, 1, 2, 4, 3, 5, 6])).toBe(false);
    expect(isOrderCorrect(item, [0, 1, 2])).toBe(false);
    expect(firstWrongPosition(item, [0, 1, 2, 4, 3, 5, 6])).toBe(3);
  });

  it('accepts listed alternative orders', () => {
    const alt = { ...item, acceptedOrders: [[0, 1, 2, 4, 3, 5, 6]] };
    expect(isOrderCorrect(alt, [0, 1, 2, 4, 3, 5, 6])).toBe(true);
    expect(firstWrongPosition(alt, [0, 1, 2, 4, 3, 5, 6])).toBe(-1);
  });

  it('treats identical lines as interchangeable', () => {
    const dup = pseudo('dup', { lines: ['a', '  b', '  b', 'c'] });
    expect(isOrderCorrect(dup, [0, 2, 1, 3])).toBe(true);
  });

  it('never shuffles into a correct order', () => {
    const rng = seededRng(7);
    for (let i = 0; i < 20; i++) {
      expect(isOrderCorrect(item, shuffledLines(item, rng))).toBe(false);
    }
  });

  it('swaps in a bug variant that differs from the reference line', () => {
    const lines = buggyLines(item, 0);
    expect(lines[1]).toBe('while lo < hi');
    expect(lines[1]).not.toBe(item.lines[1]);
    expect(lines.filter((l, i) => l !== item.lines[i])).toHaveLength(1);
  });

  it('offers the name among three distractors', () => {
    const opts = recognizeOptions(item, seededRng(1));
    expect(opts).toHaveLength(4);
    expect(opts).toContain('Binary search');
  });

  it('reads indentation', () => {
    expect(indentLevel('    x')).toBe(2);
  });
});
