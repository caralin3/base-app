import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ProgressData } from './types';

export type StoredProgress = { state: ProgressData; version?: number };

/**
 * Where progress is saved. v1 keeps it on the device; an account-backed
 * implementation (Firestore) can replace this without changing screens.
 */
export interface ProgressRepository {
  load(): Promise<StoredProgress | null>;
  save(value: StoredProgress): Promise<void>;
  clear(): Promise<void>;
}

export const PROGRESS_STORAGE_KEY = 'next-round-progress';

export const asyncStorageProgressRepository = (
  key = PROGRESS_STORAGE_KEY
): ProgressRepository => ({
  load: async () => {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as StoredProgress) : null;
  },
  save: (value) => AsyncStorage.setItem(key, JSON.stringify(value)),
  clear: () => AsyncStorage.removeItem(key),
});

/** An in-memory repository, for tests and previews. */
export const memoryProgressRepository = (
  initial: StoredProgress | null = null
): ProgressRepository & { current: () => StoredProgress | null } => {
  let value = initial;
  return {
    current: () => value,
    load: async () => value,
    save: async (v) => {
      value = v;
    },
    clear: async () => {
      value = null;
    },
  };
};
