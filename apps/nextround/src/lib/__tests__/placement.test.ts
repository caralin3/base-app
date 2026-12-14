import {
  answerPlacement,
  isPlacementDone,
  nextPlacementItem,
  PLACEMENT_LENGTH,
  startPlacement,
  suggestedLevel,
} from '@/lib/progress/placement';
import { LEVELS } from '@/lib/types/content';
import { seededRng } from '@/lib/utils/random';

import { indexOf, mcq } from './fixtures';

const content = indexOf(
  LEVELS.flatMap((level) =>
    Array.from({ length: 6 }, (_, i) => mcq(`${level}-${i}`, { level }))
  )
);

describe('placement check', () => {
  it('starts at Mid, or lower when the target is lower', () => {
    expect(startPlacement('staff').level).toBe('mid');
    expect(startPlacement('beginner').level).toBe('beginner');
  });

  it('moves up after 2 correct in a row and down after a miss', () => {
    let s = startPlacement('staff');
    s = answerPlacement(s, 'a', true);
    expect(s.level).toBe('mid');
    s = answerPlacement(s, 'b', true);
    expect(s.level).toBe('senior');
    s = answerPlacement(s, 'c', false);
    expect(s.level).toBe('mid');
  });

  it('never goes above the target level', () => {
    let s = startPlacement('senior');
    for (let i = 0; i < 6; i++) s = answerPlacement(s, `x${i}`, true);
    expect(s.level).toBe('senior');
    expect(s.answers.every((a) => a.level !== 'staff')).toBe(true);
  });

  it('serves unasked questions at the current level until done', () => {
    let s = startPlacement('staff');
    const rng = seededRng(3);
    const asked = new Set<string>();
    while (!isPlacementDone(s)) {
      const q = nextPlacementItem(s, content, ['frontend'], rng);
      expect(q).toBeDefined();
      expect(q!.level).toBe(s.level);
      expect(asked.has(q!.id)).toBe(false);
      asked.add(q!.id);
      s = answerPlacement(s, q!.id, true);
    }
    expect(s.answers).toHaveLength(PLACEMENT_LENGTH);
  });

  it('suggests the highest level with at least 50% correct', () => {
    let s = startPlacement('staff');
    s = answerPlacement(s, 'a', true);
    s = answerPlacement(s, 'b', true); // up to senior
    s = answerPlacement(s, 'c', false); // senior 0/1, back to mid
    s = answerPlacement(s, 'd', true);
    s = answerPlacement(s, 'e', true); // up to senior
    s = answerPlacement(s, 'f', true); // senior 1/2
    expect(suggestedLevel(s)).toBe('senior');
    expect(suggestedLevel(startPlacement('staff'))).toBe('beginner');
  });
});
