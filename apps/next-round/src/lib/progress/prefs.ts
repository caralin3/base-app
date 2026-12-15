import { type Level, levelIndex } from '@/lib/types/content';

import type { CodeLanguage, Prefs } from './types';

export const DAILY_GOALS = [3, 5, 10, 15, 20];
export const NEW_CARD_LIMITS = [5, 10, 15, 20, 30];

export const LANGUAGES: { value: CodeLanguage; label: string }[] = [
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
];

/**
 * Changing the current level never leaves the target below it; the target
 * can't be set below the current level.
 */
export const levelPatch = (
  prefs: Pick<Prefs, 'currentLevel' | 'targetLevel'>,
  which: 'current' | 'target',
  level: Level
): Partial<Prefs> => {
  if (which === 'target') return { targetLevel: level };
  return levelIndex(prefs.targetLevel) < levelIndex(level)
    ? { currentLevel: level, targetLevel: level }
    : { currentLevel: level };
};
