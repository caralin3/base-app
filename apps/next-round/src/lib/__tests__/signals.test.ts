import {
  scoreCardRating,
  scoreCoding,
  scoreComplexity,
  scoreMcq,
} from '@/lib/progress/signals';

describe('signals', () => {
  it('counts a correct answer that used the hint as 0.5', () => {
    expect(scoreMcq({ correct: true, usedHint: true }).score).toBe(0.5);
    expect(scoreMcq({ correct: true }).score).toBe(1);
  });

  it('counts a correct guess as 0.5 and a sure miss as a misconception', () => {
    expect(scoreMcq({ correct: true, confidence: 'guess' }).score).toBe(0.5);
    expect(scoreMcq({ correct: false, confidence: 'sure' })).toEqual({
      score: 0,
      misconception: true,
    });
    expect(scoreMcq({ correct: false, confidence: 'unsure' }).misconception).toBe(
      false
    );
  });

  it('scores flashcard ratings', () => {
    expect(scoreCardRating('again').score).toBe(0);
    expect(scoreCardRating('hard').score).toBe(0.5);
    expect(scoreCardRating('easy').score).toBe(1);
  });

  it('scores coding outcomes', () => {
    const base = { solved: true, viewedSolution: false, hintsUsed: 0, totalHints: 2, failedSubmits: 0 };
    expect(scoreCoding(base).score).toBe(1);
    expect(scoreCoding({ ...base, failedSubmits: 2 }).score).toBe(0.5);
    expect(scoreCoding({ ...base, hintsUsed: 2 }).score).toBe(0);
    expect(scoreCoding({ ...base, viewedSolution: true }).score).toBe(0);
    expect(scoreCoding({ ...base, solved: false }).score).toBe(0);
  });

  it('averages the complexity drill', () => {
    expect(scoreComplexity(true, false).score).toBe(0.5);
  });
});
