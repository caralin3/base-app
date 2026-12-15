import { useColorScheme } from 'nativewind';

import appTheme from './app-theme';

export type NextRoundPalette = typeof appTheme.light;

/** Current palette, including the NextRound-only tokens. */
export function useNextRoundColors(): NextRoundPalette {
  const { colorScheme } = useColorScheme();

  return colorScheme === 'dark' ? appTheme.dark : appTheme.light;
}
