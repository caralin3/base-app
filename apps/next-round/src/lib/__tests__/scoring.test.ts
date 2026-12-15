import { isMcqCorrect, scoreAssessment } from '@/lib/progress/scoring';

import { indexOf, mcq } from './fixtures';

const multi = { ...mcq('multi'), correctChoiceIds: ['a', 'b'] };
const content = indexOf([
  mcq('f1', { tags: ['react'] }),
  mcq('f2', { tags: ['react'] }),
  mcq('b1', { topic: 'backend', tags: ['caching'] }),
  multi,
]);

describe('assessment scoring', () => {
  it('needs exactly the correct choices', () => {
    expect(isMcqCorrect(multi, ['a', 'b'])).toBe(true);
    expect(isMcqCorrect(multi, ['a'])).toBe(false);
    expect(isMcqCorrect(multi, ['a', 'b', 'c'])).toBe(false);
  });

  it('scores by topic, counts unanswered as misses, and lists struggles', () => {
    const r = scoreAssessment(
      ['f1', 'f2', 'b1'],
      {
        f1: { itemId: 'f1', choiceIds: ['a'] },
        f2: { itemId: 'f2', choiceIds: ['b'], confidence: 'sure' },
      },
      content
    );
    expect(r).toMatchObject({ correct: 1, total: 3 });
    expect(r.byTopic.frontend).toEqual({ correct: 1, total: 2 });
    expect(r.byTopic.backend).toEqual({ correct: 0, total: 1 });
    expect(r.misconceptions).toEqual(['f2']);
    expect(r.struggled.map((s) => s.area)).toEqual(['tag:react', 'tag:caching']);
  });
});
