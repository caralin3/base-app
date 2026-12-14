import { bundledContentRepository } from '@/lib/content/repository';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import type { BuilderInput } from '@/lib/progress/session-builder';
import { useProgress } from '@/lib/progress/use-progress';

/** Session-builder input from the saved progress, read at call time. */
export const currentBuilderInput = (now = Date.now()): BuilderInput => {
  const { attempts, srs, prefs } = useProgress.getState();
  const content = bundledContentRepository.index;
  return {
    content,
    progress: { attempts, srs, prefs },
    stats: computeAreaStats(attempts, content, {
      now,
      pins: prefs.focusPins,
      dismissed: prefs.focusDismissed,
    }),
    now,
  };
};
