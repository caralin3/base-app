import { createSelectors } from '@base-app/core';

import { bundledContentRepository } from '@/lib/content/repository';

import { asyncStorageProgressRepository } from './repository';
import { createProgressStore } from './store';

/** The app's progress store, saved on the device. */
export const useProgress = createSelectors(
  createProgressStore(asyncStorageProgressRepository(), {
    content: bundledContentRepository.index,
  })
);
