/**
 * NextRound brand palette.
 * Shared by tailwind.config.js and the AppThemeProvider, so the Tailwind
 * classes and the runtime colors always match. Keys beyond the shared
 * ThemePalette (success, warning, level colors) are NextRound-only tokens,
 * read at runtime through useNextRoundColors.
 */
const appTheme = {
  light: {
    primary: '#4F46E5',
    background: '#FFFFFF',
    surface: '#F5F7FB',
    foreground: '#0F172A',
    muted: '#64748B',
    border: '#E2E8F0',
    danger: '#DC2626',
    success: '#16A34A',
    successSoft: '#DCFCE7',
    dangerSoft: '#FEE2E2',
    warning: '#D97706',
    warningSoft: '#FEF3C7',
    primarySoft: '#EEF2FF',
    onPrimary: '#FFFFFF',
    beginner: '#0EA5E9',
    mid: '#16A34A',
    senior: '#9333EA',
    staff: '#EA580C',
  },
  dark: {
    primary: '#A5B4FC',
    background: '#0B1020',
    surface: '#141A2E',
    foreground: '#E2E8F0',
    muted: '#94A3B8',
    border: '#273049',
    danger: '#F87171',
    success: '#4ADE80',
    successSoft: '#14361F',
    dangerSoft: '#3B1418',
    warning: '#FBBF24',
    warningSoft: '#3A2A0A',
    primarySoft: '#1E2148',
    onPrimary: '#0B1020',
    beginner: '#38BDF8',
    mid: '#4ADE80',
    senior: '#C084FC',
    staff: '#FB923C',
  },
};

module.exports = appTheme;
