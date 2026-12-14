import { createContentIndex } from '@/lib/content/content-index';
import { createInitialProgress } from '@/lib/progress/defaults';
import type { Attempt, Prefs, ProgressData } from '@/lib/progress/types';
import type {
  CodingProblem,
  Flashcard,
  Level,
  McqQuestion,
  PracticeItem,
  PseudocodeItem,
  Topic,
} from '@/lib/types/content';
import { DAY_MS } from '@/lib/utils/dates';

/** A fixed "now": 2026-06-15 12:00 local time. */
export const NOW = new Date(2026, 5, 15, 12).getTime();

type Meta = { topic?: Topic; level?: Level; tags?: string[] };

export const mcq = (id: string, m: Meta = {}): McqQuestion => ({
  id,
  kind: 'mcq',
  topic: m.topic ?? 'frontend',
  level: m.level ?? 'mid',
  tags: m.tags ?? ['javascript'],
  source: 'curated',
  prompt: `Question ${id}?`,
  choices: [
    { id: 'a', text: 'Right' },
    { id: 'b', text: 'Wrong' },
  ],
  correctChoiceIds: ['a'],
  explanation: 'Because.',
  hint: 'Think about it.',
});

export const card = (id: string, m: Meta = {}): Flashcard => ({
  id,
  kind: 'flashcard',
  topic: m.topic ?? 'frontend',
  level: m.level ?? 'mid',
  tags: m.tags ?? ['javascript'],
  source: 'curated',
  front: `Front ${id}`,
  back: `Back ${id}`,
});

export const pseudo = (
  id: string,
  over: Partial<PseudocodeItem> = {}
): PseudocodeItem => ({
  id,
  kind: 'pseudocode',
  topic: 'algorithms',
  level: 'mid',
  tags: ['sorting-searching'],
  source: 'curated',
  name: 'Binary search',
  pattern: 'binary-search',
  summary: 'Halve the range each step.',
  lines: [
    'lo = 0, hi = n - 1',
    'while lo <= hi',
    '  mid = (lo + hi) / 2',
    '  if a[mid] == target: return mid',
    '  if a[mid] < target: lo = mid + 1',
    '  else: hi = mid - 1',
    'return -1',
  ],
  distractorNames: ['Linear search', 'Two pointers', 'Merge sort'],
  bugVariants: [
    { lineIndex: 1, wrongLine: 'while lo < hi', why: 'Skips the last element.' },
  ],
  explanation: 'Classic.',
  time: 'O(log n)',
  space: 'O(1)',
  ...over,
});

export const problem = (
  id: string,
  over: Partial<CodingProblem> = {}
): CodingProblem => ({
  id,
  kind: 'coding',
  topic: 'algorithms',
  level: 'beginner',
  tags: ['arrays-strings'],
  source: 'curated',
  title: 'Sum',
  description: [{ type: 'p', text: 'Add two numbers.' }],
  examples: [{ input: 'a = 1, b = 2', output: '3' }],
  constraints: [],
  functionName: 'sum',
  starter: {
    javascript: 'function sum(a, b) {\n  // your code\n}',
    typescript: 'function sum(a: number, b: number): number {\n  return 0;\n}',
  },
  tests: [
    { args: [1, 2], expected: 3 },
    { args: [-1, 1], expected: 0, hidden: true },
  ],
  compare: 'deep',
  hints: ['Use +.'],
  pattern: 'hash-map',
  patternDistractors: ['stack', 'bfs', 'dfs'],
  complexityOptions: {
    time: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
    space: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
  },
  solution: {
    typescript: 'function sum(a: number, b: number): number {\n  return a + b;\n}',
    approach: 'Add them.',
    explanation: 'Addition.',
    time: 'O(1)',
    space: 'O(1)',
  },
  ...over,
});

export const indexOf = (items: PracticeItem[]) => createContentIndex(items);

/** An attempt whose history has the given scores, one per day, ending at `at`. */
export const attemptWith = (scores: number[], at = NOW): Attempt => ({
  seen: scores.length,
  correct: scores.filter((s) => s >= 1).length,
  lastScore: scores.at(-1) ?? 0,
  lastAt: at,
  history: scores.map((score, i) => ({
    score,
    at: at - (scores.length - 1 - i) * DAY_MS,
  })),
});

export const progressWith = (
  over: Partial<Omit<ProgressData, 'prefs'>> & { prefs?: Partial<Prefs> } = {}
): ProgressData => {
  const base = createInitialProgress();
  return { ...base, ...over, prefs: { ...base.prefs, ...over.prefs } };
};
