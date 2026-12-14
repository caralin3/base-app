import type { ContentIndex } from '@/lib/content/content-index';
import type { McqQuestion, PracticeItem, Topic } from '@/lib/types/content';

import { type AreaId, itemTags, tagArea } from './areas';
import type { Confidence } from './types';

export type McqAnswer = {
  itemId: string;
  choiceIds: string[];
  confidence?: Confidence;
  usedHint?: boolean;
};

/** Correct only when exactly the correct choices are picked. */
export const isMcqCorrect = (q: McqQuestion, choiceIds: string[]) =>
  choiceIds.length === q.correctChoiceIds.length &&
  q.correctChoiceIds.every((id) => choiceIds.includes(id));

export type AreaMisses = { area: AreaId; misses: number }[];

/** Tag areas of the missed items, most misses first. */
export const countAreaMisses = (missed: PracticeItem[]): AreaMisses => {
  const misses = new Map<AreaId, number>();
  for (const item of missed) {
    for (const tag of itemTags(item)) {
      const area = tagArea(tag);
      misses.set(area, (misses.get(area) ?? 0) + 1);
    }
  }
  return [...misses]
    .map(([area, n]) => ({ area, misses: n }))
    .sort((a, b) => b.misses - a.misses);
};

export type TopicScore = { correct: number; total: number };

export type AssessmentResult = {
  correct: number;
  total: number;
  byTopic: Partial<Record<Topic, TopicScore>>;
  /** Tag areas with misses, most misses first. */
  struggled: AreaMisses;
  /** Wrong answers marked "Sure". */
  misconceptions: string[];
};

/**
 * Scores an assessment. Unanswered questions (for example, when time runs
 * out) count as misses.
 */
export const scoreAssessment = (
  itemIds: string[],
  answers: Record<string, McqAnswer | undefined>,
  content: ContentIndex
): AssessmentResult => {
  const byTopic: AssessmentResult['byTopic'] = {};
  const missed: McqQuestion[] = [];
  const misconceptions: string[] = [];
  let correct = 0;

  for (const id of itemIds) {
    const item = content.byId.get(id);
    if (!item || item.kind !== 'mcq') continue;
    const answer = answers[id];
    const ok = !!answer && isMcqCorrect(item, answer.choiceIds);
    const t = (byTopic[item.topic] ??= { correct: 0, total: 0 });
    t.total += 1;
    if (ok) {
      t.correct += 1;
      correct += 1;
      continue;
    }
    if (answer?.confidence === 'sure') misconceptions.push(id);
    missed.push(item);
  }

  return {
    correct,
    total: Object.values(byTopic).reduce((a, t) => a + (t?.total ?? 0), 0),
    byTopic,
    struggled: countAreaMisses(missed),
    misconceptions,
  };
};
