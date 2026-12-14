import { createSelectors } from '@base-app/core';

import { asyncStorageProgressRepository } from './repository';
import { createProgressStore } from './store';

/** The app's progress store, saved on the device. */
export const useProgress = createSelectors(
  createProgressStore(asyncStorageProgressRepository())
);
