import { useRouter } from 'expo-router';

import type { AreaId } from '@/lib/progress/areas';
import { useProgress } from '@/lib/progress/use-progress';
import { currentBuilderInput } from '@/lib/session/builder-input';
import {
  dailySession,
  focusDeck,
  focusSession,
  type SessionStart,
} from '@/lib/session/mixed';
import { useSession } from '@/lib/session/session-store';

/**
 * Starts sessions built from the saved progress at the moment of the tap.
 * Each returns false when there was nothing to practice.
 */
export const useLaunchers = () => {
  const router = useRouter();

  const open = (
    session: SessionStart | undefined,
    path: '/session/mixed' | '/session/flashcards',
    replace: boolean
  ) => {
    if (!session) return false;
    useSession.getState().start(session);
    if (replace) router.replace(path);
    else router.push(path);
    return true;
  };

  return {
    daily: () =>
      open(dailySession(currentBuilderInput()), '/session/mixed', false),
    /** `replace` swaps the current session screen for the drill. */
    focus: (areaIds: AreaId[], { replace = false } = {}) =>
      open(
        focusSession(currentBuilderInput(), { areaIds }),
        '/session/mixed',
        replace
      ),
    deck: (areaIds: AreaId[]) =>
      open(
        focusDeck(currentBuilderInput(), {
          areaIds,
          includeQuestions: useProgress.getState().prefs.cardsIncludeQuestions,
        }),
        '/session/flashcards',
        false
      ),
    /** Plays a prebuilt session (a playlist, a Library list or one item). */
    mixed: (session: SessionStart | undefined) =>
      open(session, '/session/mixed', false),
    area: (id: AreaId) =>
      router.push({ pathname: '/area/[id]', params: { id } }),
  };
};
