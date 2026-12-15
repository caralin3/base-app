import { bundledContentRepository } from '@/lib/content/repository';
import { isMcqCorrect, scoreAssessment } from '@/lib/progress/scoring';
import { scoreMcq } from '@/lib/progress/signals';
import { useProgress } from '@/lib/progress/use-progress';

import { summarizeDeck } from './flashcards';
import { summarizeMixed } from './mixed';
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
    origin: active.origin,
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

/**
 * Saves a finished flashcard deck to the history. The deck stays active so
 * its summary can be shown; each rating was saved as it was given.
 */
export const recordFlashcardDeck = (
  active: ActiveSession,
  now = Date.now()
) => {
  const summary = summarizeDeck(active.ratings ?? {});
  useProgress.getState().addSession({
    mode: active.mode,
    title: active.title,
    origin: active.origin,
    score: summary.firstTry,
    total: summary.cards,
    durationMs: now - active.startedAt,
    at: now,
  });
  return summary;
};

/** Total score of a drill session; half credit counts as half. */
export const summarizeDrill = (
  active: Pick<ActiveSession, 'itemIds' | 'scores'>
) => {
  const scores = Object.values(active.scores ?? {});
  return {
    total: active.itemIds.length,
    score: scores.reduce((sum, s) => sum + s, 0),
    perfect: scores.filter((s) => s >= 1).length,
  };
};

/**
 * Saves a finished pseudocode drill to the history. Like flashcards, the
 * session stays active so its summary can be shown.
 */
export const recordDrillSession = (active: ActiveSession, now = Date.now()) => {
  const summary = summarizeDrill(active);
  useProgress.getState().addSession({
    mode: active.mode,
    title: active.title,
    origin: active.origin,
    score: summary.perfect,
    total: summary.total,
    durationMs: now - active.startedAt,
    at: now,
  });
  return summary;
};

/**
 * Saves a finished Daily review or focus drill to the history. The session
 * stays active so its summary can be shown.
 */
export const recordMixedSession = (active: ActiveSession, now = Date.now()) => {
  const summary = summarizeMixed(active, bundledContentRepository.index);
  useProgress.getState().addSession({
    mode: active.mode,
    title: active.title,
    origin: active.origin,
    score: summary.perfect,
    total: summary.total,
    durationMs: now - active.startedAt,
    at: now,
  });
  return summary;
};
