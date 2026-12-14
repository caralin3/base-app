import { defineProblems } from '../define';

export const algorithmsProblems = defineProblems([
  {
    id: 'al-code-longest-fresh-run',
    topic: 'algorithms',
    level: 'mid',
    tags: ['arrays-strings', 'hash-tables'],
    title: 'Longest run without a repeat',
    description: [
      {
        type: 'p',
        text: 'A music app shows listeners their longest stretch of back-to-back plays with no song repeated. Plays are given as song IDs in the order they were played.',
      },
      {
        type: 'p',
        text: 'Write `longestFreshRun(songs)` that returns the length of the longest contiguous stretch in which every song ID is different.',
      },
    ],
    examples: [
      {
        input: 'songs = [1, 2, 3, 1, 4, 5]',
        output: '5',
        explanation: 'The stretch [2, 3, 1, 4, 5] has no repeats.',
      },
      { input: 'songs = [7, 7, 7]', output: '1' },
    ],
    constraints: ['0 ≤ songs.length ≤ 10⁵', 'Song IDs are integers'],
    functionName: 'longestFreshRun',
    starter: {
      javascript:
        '/**\n * @param {number[]} songs\n * @return {number}\n */\nfunction longestFreshRun(songs) {\n  // Your code here\n  return 0;\n}\n',
      typescript:
        'function longestFreshRun(songs: number[]): number {\n  // Your code here\n  return 0;\n}\n',
    },
    tests: [
      { args: [[1, 2, 3, 1, 4, 5]], expected: 5 },
      { args: [[7, 7, 7]], expected: 1 },
      { args: [[]], expected: 0, hidden: true },
      { args: [[1, 2, 1, 3, 2, 4]], expected: 4, hidden: true },
      { args: [[5, 1, 2, 3, 4, 5, 6]], expected: 6, hidden: true },
      { args: [[3, 1, 3, 2, 1]], expected: 3, hidden: true },
    ],
    hints: [
      'Checking every stretch is O(n²) or worse. Try growing one stretch to the right instead.',
      'When the new song is already inside the stretch, move the start just past its earlier play.',
      'Remember the last index of each song in a map, but ignore entries that are before the current start.',
    ],
    pattern: 'sliding-window',
    patternDistractors: ['binary-search', 'stack', 'dynamic-programming'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript:
        'function longestFreshRun(songs: number[]): number {\n  const lastSeen = new Map<number, number>();\n  let start = 0;\n  let best = 0;\n  for (let i = 0; i < songs.length; i++) {\n    const prev = lastSeen.get(songs[i]);\n    if (prev !== undefined && prev >= start) start = prev + 1;\n    lastSeen.set(songs[i], i);\n    best = Math.max(best, i - start + 1);\n  }\n  return best;\n}\n',
      approach:
        'Keep a window [start, i] with no repeats. For each new song, if its last play is inside the window, move start just past it. Track the widest window.',
      explanation:
        'Each index enters the window once and start only moves forward, so the work is linear. The map of last positions lets you jump start directly instead of shrinking it one step at a time. Entries before start are stale and are ignored by the `prev >= start` check.',
      time: 'O(n)',
      space: 'O(n)',
    },
  },
]);
