import type { Attempt } from './types';

/** An item is missed until it is next answered correctly. */
export const isMissed = (attempt: Attempt | undefined) =>
  !!attempt && attempt.lastScore === 0;

/** Wrong answers given with confidence ("Sure"). */
export const isMisconception = (attempt: Attempt | undefined) =>
  !!attempt?.history.at(-1)?.misconception;

/** Ids of missed items, misconceptions first, then most recent. */
export const missedItemIds = (attempts: Record<string, Attempt>) =>
  Object.entries(attempts)
    .filter(([key, a]) => !key.includes('#') && isMissed(a))
    .sort(([, a], [, b]) => {
      const m = Number(isMisconception(b)) - Number(isMisconception(a));
      return m || b.lastAt - a.lastAt;
    })
    .map(([key]) => key);
