import { bundledContentRepository } from '@/lib/content/repository';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import type { BuilderInput } from '@/lib/progress/session-builder';
import type { ProgressData } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';

/** Session-builder input from a progress snapshot. */
export const builderInputFrom = (
  { attempts, srs, prefs }: Pick<ProgressData, 'attempts' | 'srs' | 'prefs'>,
  now: number
): BuilderInput => {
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

/** Session-builder input from the saved progress, read at call time. */
export const currentBuilderInput = (now = Date.now()): BuilderInput =>
  builderInputFrom(useProgress.getState(), now);
