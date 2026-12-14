import { defineProblems } from '../define';

export const dataStructuresProblems = defineProblems([
  {
    id: 'ds-code-first-repeat',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['hash-tables', 'arrays-strings'],
    title: 'First repeated order ID',
    description: [
      {
        type: 'p',
        text: 'A checkout service logs order IDs as they arrive. A retry bug sometimes logs the same order twice.',
      },
      {
        type: 'p',
        text: 'Write `firstRepeat(ids)` that returns the first ID to show up a second time, reading left to right. Return `null` if no ID repeats.',
      },
    ],
    examples: [
      {
        input: 'ids = ["a1", "b2", "c3", "b2", "a1"]',
        output: '"b2"',
        explanation:
          '"b2" is seen again at index 3, before "a1" is seen again at index 4.',
      },
      { input: 'ids = ["x", "y", "z"]', output: 'null' },
    ],
    constraints: ['0 ≤ ids.length ≤ 10⁵', 'IDs are non-empty strings'],
    functionName: 'firstRepeat',
    starter: {
      javascript:
        '/**\n * @param {string[]} ids\n * @return {string | null}\n */\nfunction firstRepeat(ids) {\n  // Your code here\n  return null;\n}\n',
      typescript:
        'function firstRepeat(ids: string[]): string | null {\n  // Your code here\n  return null;\n}\n',
    },
    tests: [
      { args: [['a1', 'b2', 'c3', 'b2', 'a1']], expected: 'b2' },
      { args: [['x', 'y', 'z']], expected: null },
      { args: [[]], expected: null, hidden: true },
      { args: [['q', 'q']], expected: 'q', hidden: true },
      { args: [['m', 'n', 'o', 'n', 'm', 'o']], expected: 'n', hidden: true },
    ],
    hints: [
      'For each ID, you need to know quickly whether you have already seen it.',
      'A Set answers "have I seen this?" in constant time on average.',
    ],
    pattern: 'hash-map',
    patternDistractors: ['two-pointers', 'binary-search', 'stack'],
    complexityOptions: {
      time: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript:
        'function firstRepeat(ids: string[]): string | null {\n  const seen = new Set<string>();\n  for (const id of ids) {\n    if (seen.has(id)) return id;\n    seen.add(id);\n  }\n  return null;\n}\n',
      approach:
        'Walk the list once and remember every ID in a set. The first ID already in the set is the answer.',
      explanation:
        'Checking each ID against every earlier one works but is O(n²). A set turns each check into an average O(1) lookup, so one pass is enough. The first hit is the earliest second occurrence because we read in order.',
      time: 'O(n)',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-first-unmatched-bracket',
    topic: 'data-structures',
    level: 'mid',
    tags: ['stacks-queues', 'arrays-strings'],
    title: 'First unmatched bracket',
    description: [
      {
        type: 'p',
        text: 'A template linter needs to point at the bracket that breaks a template. Templates contain text plus the brackets `()`, `[]` and `{}`.',
      },
      {
        type: 'p',
        text: 'Write `firstUnmatched(s)` that returns an index, using these rules:',
      },
      {
        type: 'list',
        items: [
          'Read left to right. If a closing bracket does not match the most recent open bracket that is still open, return its index.',
          'If every closing bracket matches but some brackets are left open, return the index of the earliest one left open.',
          'If the brackets are balanced, return `-1`. Other characters are ignored.',
        ],
      },
    ],
    examples: [
      { input: 's = "a(b)c"', output: '-1' },
      {
        input: 's = "(]"',
        output: '1',
        explanation: '"]" closes while "(" is open.',
      },
      {
        input: 's = "x{y[z]"',
        output: '1',
        explanation: '"[z]" matches, but "{" at index 1 is never closed.',
      },
    ],
    constraints: ['0 ≤ s.length ≤ 10⁵'],
    functionName: 'firstUnmatched',
    starter: {
      javascript:
        '/**\n * @param {string} s\n * @return {number}\n */\nfunction firstUnmatched(s) {\n  // Your code here\n  return -1;\n}\n',
      typescript:
        'function firstUnmatched(s: string): number {\n  // Your code here\n  return -1;\n}\n',
    },
    tests: [
      { args: ['a(b)c'], expected: -1 },
      { args: ['(]'], expected: 1 },
      { args: ['x{y[z]'], expected: 1 },
      { args: [''], expected: -1, hidden: true },
      { args: ['}'], expected: 0, hidden: true },
      { args: ['([]{})'], expected: -1, hidden: true },
      { args: ['(()'], expected: 0, hidden: true },
      { args: ['{[}]'], expected: 2, hidden: true },
    ],
    hints: [
      'The bracket a closer must match is always the most recently opened one that is still open.',
      'Keep a stack of the indexes of open brackets, not just the characters, so you can report where they are.',
      'After the loop, anything left on the stack was never closed. The bottom of the stack is the earliest.',
    ],
    pattern: 'stack',
    patternDistractors: ['two-pointers', 'hash-map', 'sliding-window'],
    complexityOptions: {
      time: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript:
        "function firstUnmatched(s: string): number {\n  const opener: Record<string, string> = { ')': '(', ']': '[', '}': '{' };\n  const open: number[] = [];\n  for (let i = 0; i < s.length; i++) {\n    const ch = s[i];\n    if (ch === '(' || ch === '[' || ch === '{') {\n      open.push(i);\n    } else if (ch in opener) {\n      const top = open.at(-1);\n      if (top === undefined || s[top] !== opener[ch]) return i;\n      open.pop();\n    }\n  }\n  return open.length ? open[0] : -1;\n}\n",
      approach:
        'Push the index of each open bracket. On a closer, check it against the top of the stack: pop on a match, report on a mismatch. At the end, report the bottom of the stack if anything is left.',
      explanation:
        'Brackets nest, so the last one opened must be the first one closed: that is exactly a stack. Storing indexes instead of characters lets you report positions. Each character is pushed and popped at most once.',
      time: 'O(n)',
      space: 'O(n)',
    },
  },
]);
