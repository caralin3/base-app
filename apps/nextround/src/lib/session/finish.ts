import { bundledContentRepository } from '@/lib/content/repository';
import { isMcqCorrect, scoreAssessment } from '@/lib/progress/scoring';
import { scoreMcq } from '@/lib/progress/signals';
import { useProgress } from '@/lib/progress/use-progress';

import { type ActiveSession, useSession } from './session-store';

/**
 * Scores the active session, saves it to the history and keeps the result
 * for the results screen. Assessments save every answer here, unanswered
 * ones as misses; practice answers were saved as they were checked.
 */
export const finishActiveSession = (
  active: ActiveSession,
  { timedOut = false, now = Date.now() } = {}
) => {
  const content = bundledContentRepository.index;
  const progress = useProgress.getState();
  const result = scoreAssessment(active.itemIds, active.answers, content);

  if (active.mode === 'assessment') {
    for (const id of active.itemIds) {
      const item = content.byId.get(id);
      if (item?.kind !== 'mcq') continue;
      const answer = active.answers[id];
      progress.recordAttempt({
        key: id,
        kind: 'mcq',
        at: now,
        confidence: answer?.confidence,
        ...scoreMcq({
          correct: !!answer && isMcqCorrect(item, answer.choiceIds),
          confidence: answer?.confidence,
        }),
      });
    }
  }

  const durationMs = now - active.startedAt;
  progress.addSession({
    mode: active.mode,
    title: active.title,
    score: result.correct,
    total: result.total,
    durationMs,
    at: now,
  });
  useSession.getState().finish({
    mode: active.mode,
    title: active.title,
    itemIds: active.itemIds,
    answers: active.answers,
    result,
    durationMs,
    timedOut,
  });
};
