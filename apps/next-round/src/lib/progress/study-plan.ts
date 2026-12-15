import type { ContentIndex } from '@/lib/content/content-index';
import { ITEM_KINDS, type ItemKind } from '@/lib/types/content';
import { dayKey, daysUntil } from '@/lib/utils/dates';

import { studyLevels } from './level-mix';
import type { ProgressData } from './types';

/** In the last few days before the interview the plan is review-only. */
export const REVIEW_ONLY_DAYS = 3;

/** Upper bounds per day, so a close interview date doesn't ask for 80 items. */
export const DAILY_CAPS: Record<ItemKind, number> = {
  mcq: 20,
  flashcard: 30,
  coding: 3,
  pseudocode: 3,
};

export type KindCounts = Record<ItemKind, number>;

export type StudyPlan =
  | { status: 'none' }
  | { status: 'past'; interviewDate: string; daysLeft: number }
  | {
      status: 'learn' | 'review';
      interviewDate: string;
      daysLeft: number;
      /** Items still to cover, by kind (not seen yet, or last answer wrong). */
      remaining: KindCounts;
      /** Today's targets, by kind. */
      targets: KindCounts;
      /** Answers given today, by kind. */
      done: KindCounts;
      /** In review mode: suggest a timed assessment today. */
      suggestAssessment: boolean;
    };

const zero = (): KindCounts => ({
  mcq: 0,
  flashcard: 0,
  coding: 0,
  pseudocode: 0,
});

/**
 * Daily targets from the interview date: the content still to cover between
 * the current and target levels, in the user's topics, spread over the days
 * before the review-only window. Recomputed every day, so targets shrink as
 * content is covered.
 */
export const buildStudyPlan = ({
  content,
  progress,
  now,
}: {
  content: ContentIndex;
  progress: Pick<ProgressData, 'prefs' | 'attempts' | 'activity'>;
  now: number;
}): StudyPlan => {
  const { prefs, attempts, activity } = progress;
  if (!prefs.interviewDate) return { status: 'none' };
  const daysLeft = daysUntil(prefs.interviewDate, now);
  if (daysLeft < 0) {
    return { status: 'past', interviewDate: prefs.interviewDate, daysLeft };
  }

  const levels = studyLevels(prefs.currentLevel, prefs.targetLevel);
  const remaining = zero();
  for (const item of content.items) {
    if (!prefs.topics.includes(item.topic) || !levels.includes(item.level)) {
      continue;
    }
    const a = attempts[item.id];
    if (!a || a.lastScore < 1) remaining[item.kind] += 1;
  }

  const today = activity[dayKey(now)];
  const done = zero();
  for (const kind of ITEM_KINDS) done[kind] = today?.[kind] ?? 0;

  const reviewOnly = daysLeft <= REVIEW_ONLY_DAYS;
  const targets = zero();
  if (reviewOnly) {
    // Review days: missed items and focus areas, plus a timed assessment.
    targets.mcq = Math.max(prefs.dailyGoal, 10);
    targets.flashcard = Math.min(DAILY_CAPS.flashcard, prefs.newCardsPerDay);
  } else {
    const studyDays = Math.max(daysLeft - REVIEW_ONLY_DAYS, 1);
    for (const kind of ITEM_KINDS) {
      targets[kind] = Math.min(
        DAILY_CAPS[kind],
        Math.ceil(remaining[kind] / studyDays)
      );
    }
  }

  return {
    status: reviewOnly ? 'review' : 'learn',
    interviewDate: prefs.interviewDate,
    daysLeft,
    remaining,
    targets,
    done,
    suggestAssessment: reviewOnly,
  };
};

/** 0–1 progress toward today's plan, counting each kind up to its target. */
export const planProgress = (targets: KindCounts, done: KindCounts) => {
  let want = 0;
  let got = 0;
  for (const kind of ITEM_KINDS) {
    want += targets[kind];
    got += Math.min(done[kind], targets[kind]);
  }
  return want ? got / want : 1;
};

/** "Interview today", "Interview tomorrow" or "12 days to your interview". */
export const countdownLabel = (daysLeft: number) => {
  if (daysLeft === 0) return 'Interview today';
  if (daysLeft === 1) return 'Interview tomorrow';
  return `${daysLeft} days to your interview`;
};
