import { buildStudyPlan, planProgress } from '@/lib/progress/study-plan';
import { addDays, dayKey } from '@/lib/utils/dates';

import { attemptWith, indexOf, mcq, NOW, progressWith } from './fixtures';

const content = indexOf(
  Array.from({ length: 40 }, (_, i) => mcq(`q${i}`, { level: 'mid' }))
);
const prefs = {
  topics: ['frontend' as const],
  currentLevel: 'mid' as const,
  targetLevel: 'senior' as const,
};
const inDays = (n: number) => addDays(dayKey(NOW), n);

describe('study plan', () => {
  it('has no plan without an interview date', () => {
    expect(buildStudyPlan({ content, progress: progressWith({ prefs }), now: NOW }).status).toBe('none');
  });

  it('spreads remaining content over the days before review', () => {
    const plan = buildStudyPlan({
      content,
      progress: progressWith({ prefs: { ...prefs, interviewDate: inDays(13) } }),
      now: NOW,
    });
    expect(plan.status).toBe('learn');
    if (plan.status !== 'learn') return;
    expect(plan.remaining.mcq).toBe(40);
    expect(plan.targets.mcq).toBe(4); // 40 over 10 study days
  });

  it('shrinks targets as content is covered', () => {
    const attempts = Object.fromEntries(
      Array.from({ length: 20 }, (_, i) => [`q${i}`, attemptWith([1])])
    );
    const plan = buildStudyPlan({
      content,
      progress: progressWith({ attempts, prefs: { ...prefs, interviewDate: inDays(13) } }),
      now: NOW,
    });
    if (plan.status !== 'learn') throw new Error(plan.status);
    expect(plan.remaining.mcq).toBe(20);
    expect(plan.targets.mcq).toBe(2);
  });

  it('switches to review-only inside 3 days', () => {
    const plan = buildStudyPlan({
      content,
      progress: progressWith({ prefs: { ...prefs, interviewDate: inDays(3) } }),
      now: NOW,
    });
    expect(plan.status).toBe('review');
    if (plan.status === 'review') expect(plan.suggestAssessment).toBe(true);
  });

  it('reports a past interview', () => {
    const plan = buildStudyPlan({
      content,
      progress: progressWith({ prefs: { ...prefs, interviewDate: inDays(-1) } }),
      now: NOW,
    });
    expect(plan.status).toBe('past');
  });

  it('measures progress toward today\'s targets', () => {
    expect(
      planProgress(
        { mcq: 4, flashcard: 0, coding: 1, pseudocode: 0 },
        { mcq: 6, flashcard: 3, coding: 0, pseudocode: 0 }
      )
    ).toBeCloseTo(0.8);
  });
});
