import type { ProgressData } from './types';

export const DEFAULT_DAILY_GOAL = 5;

export const createInitialProgress = (): ProgressData => ({
  prefs: {
    onboarded: false,
    topics: ['frontend', 'data-structures', 'algorithms'],
    currentLevel: 'mid',
    targetLevel: 'senior',
    language: 'typescript',
    newCardsPerDay: 15,
    dailyGoal: DEFAULT_DAILY_GOAL,
    approachFirstDefault: false,
    confidenceInAssessments: true,
    cardsIncludeQuestions: true,
    reminder: { enabled: false, time: '19:00' },
    interviewDate: undefined,
    focusPins: [],
    focusDismissed: [],
  },
  attempts: {},
  srs: {},
  bookmarks: [],
  notes: {},
  playlists: [],
  codingDrafts: {},
  coding: {},
  sessions: [],
  activity: {},
  readinessHistory: {},
});
