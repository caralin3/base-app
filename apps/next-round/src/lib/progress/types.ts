import type { ItemKind, Level, Topic } from '@/lib/types/content';

export type Confidence = 'sure' | 'unsure' | 'guess';
export type CardRating = 'again' | 'hard' | 'good' | 'easy';
export type CodeLanguage = 'typescript' | 'javascript';

export type HistoryEntry = {
  at: number;
  /** 0 = miss, 0.5 = partial (hint, guess), 1 = clean success. */
  score: number;
  misconception?: boolean;
};

/**
 * Results for one practice signal. The key is an item id, or an item id with
 * a drill suffix (`#pattern`, `#complexity`).
 */
export type Attempt = {
  seen: number;
  correct: number;
  lastScore: number;
  lastAt: number;
  usedHint?: boolean;
  confidence?: Confidence;
  /** The most recent results, oldest first, capped at HISTORY_LIMIT. */
  history: HistoryEntry[];
};

export type SrsCard = {
  ease: number;
  /** Days until the next review. 0 means "again, later today". */
  interval: number;
  due: number;
  reps: number;
  lapses: number;
  createdAt: number;
};

export type Playlist = {
  id: string;
  name: string;
  itemIds: string[];
  createdAt: number;
};

export type Note = { text: string; updatedAt: number };

export type ApproachPlan = {
  restate: string;
  io: string;
  edgeCases: string;
  approach: string;
  complexity: string;
};

export type CodingRecord = {
  solved: boolean;
  solvedAt?: number;
  failedSubmits: number;
  hintsUsed: number;
  viewedSolution: boolean;
  plan?: ApproachPlan;
};

export type SessionMode =
  | 'practice'
  | 'focus'
  | 'daily'
  | 'flashcards'
  | 'pseudocode'
  | 'assessment'
  | 'placement'
  | 'playlist'
  /** Practice started from a Library list or an item. */
  | 'library';

/** The Practice screen cards that start sessions. */
export type QuickStartKind =
  | 'quiz'
  | 'flashcards'
  | 'pseudocode'
  | 'assessment';

export type SessionRecord = {
  id: string;
  mode: SessionMode;
  title: string;
  /** The Practice screen card that started it, if one did. */
  origin?: QuickStartKind;
  score: number;
  total: number;
  durationMs: number;
  at: number;
};

export type DayActivity = Record<ItemKind, number> & {
  total: number;
  /** Sum of answer scores. Missing on days recorded before scores were kept. */
  score?: number;
  /** Answers counted in `score`. */
  scored?: number;
};

/** Readiness for the target level at the end of a day's practice. */
export type ReadinessPoint = { level: Level; score: number };

export type Prefs = {
  onboarded: boolean;
  topics: Topic[];
  currentLevel: Level;
  targetLevel: Level;
  language: CodeLanguage;
  newCardsPerDay: number;
  dailyGoal: number;
  approachFirstDefault: boolean;
  confidenceInAssessments: boolean;
  /** Study quiz questions as flashcards too. */
  cardsIncludeQuestions: boolean;
  reminder: { enabled: boolean; time: string };
  /** Interview day as `YYYY-MM-DD`. */
  interviewDate?: string;
  focusPins: string[];
  focusDismissed: string[];
};

export type ProgressData = {
  prefs: Prefs;
  attempts: Record<string, Attempt>;
  srs: Record<string, SrsCard>;
  bookmarks: string[];
  notes: Record<string, Note>;
  playlists: Playlist[];
  codingDrafts: Record<string, Partial<Record<CodeLanguage, string>>>;
  coding: Record<string, CodingRecord>;
  sessions: SessionRecord[];
  /** Answers per local day (`YYYY-MM-DD`), by item kind. */
  activity: Record<string, DayActivity>;
  /** Readiness per local day (`YYYY-MM-DD`), saved as the user practices. */
  readinessHistory: Record<string, ReadinessPoint>;
};

export const HISTORY_LIMIT = 10;
