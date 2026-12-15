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
  {
    id: 'al-code-count-below',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    title: 'Scores below a cutoff',
    description: [
      {
        type: 'p',
        text: 'Exam scores are stored sorted from lowest to highest. Given a cutoff, the school wants to know how many students scored strictly below it.',
      },
      {
        type: 'p',
        text: 'Write `countBelow(scores, cutoff)` that returns that count in O(log n) time.',
      },
    ],
    examples: [
      { input: 'scores = [1, 3, 3, 5, 8], cutoff = 4', output: '3' },
      {
        input: 'scores = [1, 3, 3, 5, 8], cutoff = 3',
        output: '1',
        explanation: 'Only 1 is strictly below 3.',
      },
    ],
    constraints: [
      '0 ≤ scores.length ≤ 10⁶',
      'scores is sorted ascending and may contain duplicates',
    ],
    functionName: 'countBelow',
    starter: {
      javascript: `/**
 * @param {number[]} scores
 * @param {number} cutoff
 * @return {number}
 */
function countBelow(scores, cutoff) {
  // Your code here
  return 0;
}
`,
      typescript: `function countBelow(scores: number[], cutoff: number): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[1, 3, 3, 5, 8], 4], expected: 3 },
      { args: [[1, 3, 3, 5, 8], 3], expected: 1 },
      { args: [[], 1], expected: 0, hidden: true },
      { args: [[2, 2, 2], 5], expected: 3, hidden: true },
      { args: [[2, 4, 6], 1], expected: 0, hidden: true },
      { args: [[1, 2, 3, 4, 5, 6, 7, 8], 8], expected: 7, hidden: true },
    ],
    hints: [
      'The answer is the index of the first score that is not below the cutoff.',
      'Binary search for that boundary: keep a range where everything left of it is below the cutoff.',
    ],
    pattern: 'binary-search',
    patternDistractors: ['sliding-window', 'stack', 'hash-map'],
    complexityOptions: {
      time: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function countBelow(scores: number[], cutoff: number): number {
  let lo = 0;
  let hi = scores.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (scores[mid] < cutoff) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
`,
      approach:
        'Binary search for the first index whose score is at least the cutoff (the lower bound). Every index before it holds a smaller score, so that index is the count.',
      explanation:
        'Using a half-open range `[lo, hi)` with `hi = length` handles the case where every score is below the cutoff. The loop keeps everything left of `lo` below the cutoff and everything from `hi` on at or above it, and stops when they meet. Duplicates need no special case.',
      time: 'O(log n)',
      space: 'O(1)',
    },
  },
  {
    id: 'al-code-clean-palindrome',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['arrays-strings'],
    title: 'Palindrome, ignoring punctuation',
    description: [
      {
        type: 'p',
        text: 'A word-game app accepts phrases as palindromes if they read the same forwards and backwards once you ignore case and anything that is not a letter or digit.',
      },
      {
        type: 'p',
        text: 'Write `isPalindrome(s)` that returns `true` or `false`. Try not to build a cleaned copy of the string.',
      },
    ],
    examples: [
      { input: 's = "Never odd or even"', output: 'true' },
      { input: 's = "Hello"', output: 'false' },
    ],
    constraints: ['0 ≤ s.length ≤ 2 × 10⁵', 'Letters are ASCII'],
    functionName: 'isPalindrome',
    starter: {
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isPalindrome(s) {
  // Your code here
  return false;
}
`,
      typescript: `function isPalindrome(s: string): boolean {
  // Your code here
  return false;
}
`,
    },
    tests: [
      { args: ['Never odd or even'], expected: true },
      { args: ['Hello'], expected: false },
      { args: [''], expected: true, hidden: true },
      { args: ['Top spot!'], expected: true, hidden: true },
      { args: ['A1b2 2B1a'], expected: true, hidden: true },
      { args: ['race a car'], expected: false, hidden: true },
      { args: ['ab_a'], expected: true, hidden: true },
    ],
    hints: [
      'Compare characters from both ends, moving toward the middle.',
      'Skip characters that are not letters or digits on each side before comparing.',
    ],
    pattern: 'two-pointers',
    patternDistractors: ['stack', 'binary-search', 'dynamic-programming'],
    complexityOptions: {
      time: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function isPalindrome(s: string): boolean {
  const isWordChar = (c: string) => /[a-z0-9]/i.test(c);
  let i = 0;
  let j = s.length - 1;
  while (i < j) {
    if (!isWordChar(s[i])) {
      i++;
    } else if (!isWordChar(s[j])) {
      j--;
    } else {
      if (s[i].toLowerCase() !== s[j].toLowerCase()) return false;
      i++;
      j--;
    }
  }
  return true;
}
`,
      approach:
        'Walk one pointer from the start and one from the end. Skip characters that are not letters or digits; otherwise compare lowercase characters and move both pointers inward.',
      explanation:
        'Every character is looked at once by one of the pointers, so the scan is linear, and no cleaned copy is built. The empty string and single characters are palindromes because the loop never runs.',
      time: 'O(n)',
      space: 'O(1)',
    },
  },
  {
    id: 'al-code-rooms-needed',
    topic: 'algorithms',
    level: 'mid',
    tags: ['greedy', 'sorting-searching'],
    title: 'Meeting rooms needed',
    description: [
      {
        type: 'p',
        text: 'Each meeting is `[start, end]` in minutes. A meeting that ends at 10 frees its room for one that starts at 10.',
      },
      {
        type: 'p',
        text: 'Write `roomsNeeded(meetings)` that returns the smallest number of rooms that can hold every meeting.',
      },
    ],
    examples: [
      {
        input: 'meetings = [[9, 10], [9, 12], [11, 13]]',
        output: '2',
        explanation:
          'The two meetings at 9 overlap; the 11 o’clock one reuses the room freed at 10.',
      },
      { input: 'meetings = [[1, 5], [5, 8]]', output: '1' },
    ],
    constraints: ['0 ≤ meetings.length ≤ 10⁵', 'start < end'],
    functionName: 'roomsNeeded',
    starter: {
      javascript: `/**
 * @param {number[][]} meetings
 * @return {number}
 */
function roomsNeeded(meetings) {
  // Your code here
  return 0;
}
`,
      typescript: `function roomsNeeded(meetings: number[][]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      {
        args: [
          [
            [9, 10],
            [9, 12],
            [11, 13],
          ],
        ],
        expected: 2,
      },
      {
        args: [
          [
            [1, 5],
            [5, 8],
          ],
        ],
        expected: 1,
      },
      { args: [[]], expected: 0, hidden: true },
      {
        args: [
          [
            [1, 4],
            [2, 5],
            [3, 6],
          ],
        ],
        expected: 3,
        hidden: true,
      },
      {
        args: [
          [
            [0, 30],
            [5, 10],
            [15, 20],
          ],
        ],
        expected: 2,
        hidden: true,
      },
      {
        args: [
          [
            [7, 9],
            [1, 3],
            [2, 8],
            [3, 4],
            [8, 10],
          ],
        ],
        expected: 2,
        hidden: true,
      },
    ],
    hints: [
      'The answer is the largest number of meetings happening at the same moment.',
      'Sort the start times and the end times separately, then sweep through both in time order.',
    ],
    pattern: 'two-pointers',
    patternDistractors: ['stack', 'dynamic-programming', 'union-find'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function roomsNeeded(meetings: number[][]): number {
  const starts = meetings.map((m) => m[0]).sort((a, b) => a - b);
  const ends = meetings.map((m) => m[1]).sort((a, b) => a - b);
  let rooms = 0;
  let freed = 0;
  for (const start of starts) {
    if (start < ends[freed]) rooms++;
    else freed++;
  }
  return rooms;
}
`,
      approach:
        'Sort starts and ends separately. Walk through the starts in order: if the earliest unused end time is not yet reached, a new room is needed; otherwise reuse the room that just freed up.',
      explanation:
        'Only the order of events matters, not which meeting they belong to. Each start either takes a freed room (advance the end pointer) or opens a new one, so `rooms` ends at the peak overlap. Sorting dominates the cost. A min-heap of end times is another common way to write it.',
      time: 'O(n log n)',
      space: 'O(n)',
    },
  },
  {
    id: 'al-code-fewest-coins',
    topic: 'algorithms',
    level: 'mid',
    tags: ['greedy'],
    title: 'Fewest coins',
    description: [
      {
        type: 'p',
        text: 'A vending machine has unlimited coins of the given values and must return change of exactly `amount`.',
      },
      {
        type: 'p',
        text: 'Write `fewestCoins(coins, amount)` that returns the smallest number of coins that add up to `amount`, or `-1` if it cannot be done. Taking the largest coin first does not always work.',
      },
    ],
    examples: [
      {
        input: 'coins = [1, 3, 4], amount = 6',
        output: '2',
        explanation: '3 + 3. Greedy would pick 4 + 1 + 1.',
      },
      { input: 'coins = [2], amount = 3', output: '-1' },
    ],
    constraints: [
      '1 ≤ coins.length ≤ 12',
      '0 ≤ amount ≤ 10⁴',
      'Coin values are positive',
    ],
    functionName: 'fewestCoins',
    starter: {
      javascript: `/**
 * @param {number[]} coins
 * @param {number} amount
 * @return {number}
 */
function fewestCoins(coins, amount) {
  // Your code here
  return 0;
}
`,
      typescript: `function fewestCoins(coins: number[], amount: number): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0, hidden: true },
      { args: [[5, 10, 25], 30], expected: 2, hidden: true },
      { args: [[2, 5], 11], expected: 4, hidden: true },
      { args: [[7, 3], 1], expected: -1, hidden: true },
    ],
    hints: [
      'If you knew the best answer for every smaller amount, how would you get the answer for this one?',
      'best[a] = 1 + the smallest best[a − c] over every coin c ≤ a.',
      'Fill the table from 0 up to amount. Mark amounts that cannot be made as Infinity.',
    ],
    pattern: 'dynamic-programming',
    patternDistractors: ['two-pointers', 'binary-search', 'stack'],
    complexityOptions: {
      time: ['O(amount + k)', 'O(amount · k)', 'O(amount²)', 'O(kᵃᵐᵒᵘⁿᵗ)'],
      space: ['O(1)', 'O(k)', 'O(amount)', 'O(amount · k)'],
    },
    solution: {
      typescript: `function fewestCoins(coins: number[], amount: number): number {
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}
`,
      approach:
        'Bottom-up dynamic programming: `best[a]` is the fewest coins for amount `a`. Build it from 0 upward by trying each coin as the last coin used.',
      explanation:
        'Any optimal way to make `a` ends with some coin `c`, and the rest must be an optimal way to make `a − c`. Trying every coin for every amount covers all cases once. With k coin values that is O(amount · k) time and one array of size amount + 1.',
      time: 'O(amount · k)',
      space: 'O(amount)',
    },
  },
  {
    id: 'al-code-budget-combos',
    topic: 'algorithms',
    level: 'mid',
    tags: ['arrays-strings'],
    title: 'Every way to spend the budget',
    description: [
      {
        type: 'p',
        text: 'A team has a fixed budget and a list of add-ons with distinct positive prices. Each add-on can be bought at most once.',
      },
      {
        type: 'p',
        text: 'Write `budgetCombos(prices, budget)` that returns every set of prices that adds up to exactly `budget`. The order of the sets, and of prices within a set, does not matter.',
      },
    ],
    examples: [
      {
        input: 'prices = [2, 3, 5, 7], budget = 10',
        output: '[[3, 7], [2, 3, 5]]',
      },
      { input: 'prices = [1, 2, 3], budget = 7', output: '[]' },
    ],
    constraints: ['0 ≤ prices.length ≤ 20', 'Prices are distinct and positive'],
    functionName: 'budgetCombos',
    starter: {
      javascript: `/**
 * @param {number[]} prices
 * @param {number} budget
 * @return {number[][]}
 */
function budgetCombos(prices, budget) {
  // Your code here
  return [];
}
`,
      typescript: `function budgetCombos(prices: number[], budget: number): number[][] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [[2, 3, 5, 7], 10],
        expected: [
          [3, 7],
          [2, 3, 5],
        ],
      },
      { args: [[1, 2, 3], 7], expected: [] },
      { args: [[4], 4], expected: [[4]], hidden: true },
      {
        args: [[1, 2, 3, 4], 5],
        expected: [
          [1, 4],
          [2, 3],
        ],
        hidden: true,
      },
      { args: [[5, 1, 2], 3], expected: [[1, 2]], hidden: true },
      {
        args: [[1, 2, 3, 4, 5], 6],
        expected: [
          [1, 5],
          [2, 4],
          [1, 2, 3],
        ],
        hidden: true,
      },
    ],
    compare: 'unordered',
    hints: [
      'For each add-on you either take it or skip it. That is a tree of choices.',
      'Build a set step by step, recurse, then undo the last choice before trying the next one.',
      'Sort the prices first: once a price is bigger than what is left of the budget, every later one is too.',
    ],
    pattern: 'backtracking',
    patternDistractors: ['sliding-window', 'union-find', 'binary-search'],
    complexityOptions: {
      time: ['O(n log n)', 'O(n²)', 'O(2ⁿ)', 'O(n!)'],
      space: ['O(1)', 'O(log n)', 'O(n) besides the output', 'O(n²)'],
    },
    solution: {
      typescript: `function budgetCombos(prices: number[], budget: number): number[][] {
  const sorted = [...prices].sort((a, b) => a - b);
  const result: number[][] = [];
  const picked: number[] = [];
  const explore = (start: number, left: number) => {
    if (left === 0) {
      result.push([...picked]);
      return;
    }
    for (let i = start; i < sorted.length && sorted[i] <= left; i++) {
      picked.push(sorted[i]);
      explore(i + 1, left - sorted[i]);
      picked.pop();
    }
  };
  explore(0, budget);
  return result;
}
`,
      approach:
        'Backtracking over sorted prices: extend the current set with each later price that still fits, recurse with the reduced budget, and pop the price before trying the next one. Record the set when the budget reaches exactly 0.',
      explanation:
        'Starting each recursion at `i + 1` uses each add-on at most once and never produces the same set in two orders. Sorting lets the loop stop as soon as a price exceeds the remaining budget. In the worst case every subset is explored, so the time is exponential; the recursion itself only needs O(n) space.',
      time: 'O(2ⁿ)',
      space: 'O(n) besides the output',
    },
  },
  {
    id: 'al-code-count-regions',
    topic: 'algorithms',
    level: 'mid',
    tags: ['graphs'],
    title: 'Flooded regions',
    description: [
      {
        type: 'p',
        text: 'A flood map is a grid of strings. `#` is a flooded cell and `.` is dry. Flooded cells that touch up, down, left or right belong to the same region; diagonal contact does not count.',
      },
      {
        type: 'p',
        text: 'Write `countRegions(grid)` that returns the number of separate flooded regions.',
      },
    ],
    examples: [
      {
        input: 'grid = ["##..", "#..#", "...#"]',
        output: '2',
        explanation:
          'One region in the top-left corner, one along the right edge.',
      },
      { input: 'grid = ["#.#", ".#.", "#.#"]', output: '5' },
    ],
    constraints: ['0 ≤ rows, columns ≤ 300', 'All rows have the same length'],
    functionName: 'countRegions',
    starter: {
      javascript: `/**
 * @param {string[]} grid
 * @return {number}
 */
function countRegions(grid) {
  // Your code here
  return 0;
}
`,
      typescript: `function countRegions(grid: string[]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [['##..', '#..#', '...#']], expected: 2 },
      { args: [['#.#', '.#.', '#.#']], expected: 5 },
      { args: [[]], expected: 0, hidden: true },
      { args: [['....']], expected: 0, hidden: true },
      { args: [['###', '#.#', '###']], expected: 1, hidden: true },
      {
        args: [['#..#', '#..#', '####', '....', '##.#']],
        expected: 3,
        hidden: true,
      },
    ],
    hints: [
      'Treat each flooded cell as a node connected to its flooded neighbors.',
      'Scan the grid. When you find a flooded cell you have not visited, that is a new region: visit everything connected to it.',
      'Use an explicit stack instead of recursion so a large region cannot overflow the call stack.',
    ],
    pattern: 'dfs',
    patternDistractors: ['binary-search', 'top-k', 'sliding-window'],
    complexityOptions: {
      time: ['O(r + c)', 'O(r · c)', 'O((r · c)²)', 'O(r · c · log(r · c))'],
      space: ['O(1)', 'O(r + c)', 'O(r · c)', 'O((r · c)²)'],
    },
    solution: {
      typescript: `function countRegions(grid: string[]): number {
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  const seen = new Set<number>();
  let regions = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== '#' || seen.has(r * cols + c)) continue;
      regions++;
      const stack = [[r, c]];
      seen.add(r * cols + c);
      while (stack.length) {
        const [y, x] = stack.pop()!;
        for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny < 0 || nx < 0 || ny >= rows || nx >= cols) continue;
          if (grid[ny][nx] !== '#' || seen.has(ny * cols + nx)) continue;
          seen.add(ny * cols + nx);
          stack.push([ny, nx]);
        }
      }
    }
  }
  return regions;
}
`,
      approach:
        'Scan every cell. Each unvisited flooded cell starts a new region; flood-fill from it with a depth-first search (an explicit stack) so every connected flooded cell is marked visited.',
      explanation:
        'Every cell is pushed and popped at most once and checks four neighbors, so the work is proportional to the grid size. Marking cells as seen when they are pushed, not when popped, keeps a cell from being queued twice. BFS with a queue gives the same count.',
      time: 'O(r · c)',
      space: 'O(r · c)',
    },
  },
  {
    id: 'al-code-out-of-order-pairs',
    topic: 'algorithms',
    level: 'senior',
    tags: ['sorting-searching'],
    title: 'Out-of-order pairs',
    description: [
      {
        type: 'p',
        text: 'To compare two rankings, an analytics team counts how many pairs of items the second ranking puts in the opposite order. That reduces to this: given a list of numbers, count the pairs `i < j` with `a[i] > a[j]`.',
      },
      {
        type: 'p',
        text: 'Write `countOutOfOrder(a)` in better than O(n²) time.',
      },
    ],
    examples: [
      {
        input: 'a = [2, 4, 1, 3, 5]',
        output: '3',
        explanation: '(2, 1), (4, 1) and (4, 3).',
      },
      { input: 'a = [1, 2, 3]', output: '0' },
    ],
    constraints: ['0 ≤ a.length ≤ 10⁵', 'Equal values are not out of order'],
    functionName: 'countOutOfOrder',
    starter: {
      javascript: `/**
 * @param {number[]} a
 * @return {number}
 */
function countOutOfOrder(a) {
  // Your code here
  return 0;
}
`,
      typescript: `function countOutOfOrder(a: number[]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[2, 4, 1, 3, 5]], expected: 3 },
      { args: [[1, 2, 3]], expected: 0 },
      { args: [[3, 2, 1]], expected: 3, hidden: true },
      { args: [[]], expected: 0, hidden: true },
      { args: [[5, 4, 3, 2, 1, 0]], expected: 15, hidden: true },
      { args: [[1, 5, 2, 2, 4]], expected: 3, hidden: true },
    ],
    hints: [
      'Split the list in half. Pairs are either inside the left half, inside the right half, or cross between them.',
      'If both halves are sorted, you can count crossing pairs while merging them.',
      'When an element from the right half is merged before the remaining left elements, it is smaller than all of them.',
    ],
    pattern: 'divide-and-conquer',
    patternDistractors: ['sliding-window', 'hash-map', 'bfs'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n² log n)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function countOutOfOrder(a: number[]): number {
  const sortCount = (xs: number[]): [number[], number] => {
    if (xs.length < 2) return [xs, 0];
    const mid = xs.length >> 1;
    const [left, l] = sortCount(xs.slice(0, mid));
    const [right, r] = sortCount(xs.slice(mid));
    const merged: number[] = [];
    let count = l + r;
    let i = 0;
    let j = 0;
    while (i < left.length || j < right.length) {
      if (j >= right.length || (i < left.length && left[i] <= right[j])) {
        merged.push(left[i++]);
      } else {
        count += left.length - i;
        merged.push(right[j++]);
      }
    }
    return [merged, count];
  };
  return sortCount(a)[1];
}
`,
      approach:
        'Merge sort that counts: sort and count each half recursively, then while merging, every time an element is taken from the right half, all remaining left elements are larger and form out-of-order pairs with it.',
      explanation:
        'Each level of recursion does O(n) merging work and there are log n levels. Taking from the left on ties (`<=`) keeps equal values from being counted. The counting adds nothing to merge sort’s cost, which is the whole trick of divide and conquer here.',
      time: 'O(n log n)',
      space: 'O(n)',
    },
  },
  {
    id: 'al-code-shared-steps',
    topic: 'algorithms',
    level: 'senior',
    tags: ['arrays-strings'],
    title: 'Longest shared sequence of steps',
    description: [
      {
        type: 'p',
        text: 'Two users’ checkout journeys are recorded as strings, one character per step. Product wants the length of the longest sequence of steps both users took in the same order, not necessarily back to back.',
      },
      {
        type: 'p',
        text: 'Write `sharedSteps(a, b)` that returns that length.',
      },
    ],
    examples: [
      {
        input: 'a = "ABCBDAB", b = "BDCABA"',
        output: '4',
        explanation: '"BCBA" appears in order in both.',
      },
      { input: 'a = "abc", b = "def"', output: '0' },
    ],
    constraints: ['0 ≤ a.length, b.length ≤ 1000'],
    functionName: 'sharedSteps',
    starter: {
      javascript: `/**
 * @param {string} a
 * @param {string} b
 * @return {number}
 */
function sharedSteps(a, b) {
  // Your code here
  return 0;
}
`,
      typescript: `function sharedSteps(a: string, b: string): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: ['ABCBDAB', 'BDCABA'], expected: 4 },
      { args: ['abc', 'def'], expected: 0 },
      { args: ['abc', 'abc'], expected: 3, hidden: true },
      { args: ['', 'abc'], expected: 0, hidden: true },
      { args: ['kitten', 'sitting'], expected: 4, hidden: true },
      { args: ['aaaa', 'aa'], expected: 2, hidden: true },
    ],
    hints: [
      'Compare the last characters of the two strings. What if they match? What if they do not?',
      'Let L[i][j] be the answer for the first i characters of a and the first j of b.',
      'If a[i−1] equals b[j−1], L[i][j] = L[i−1][j−1] + 1; otherwise it is the larger of L[i−1][j] and L[i][j−1].',
    ],
    pattern: 'dynamic-programming',
    patternDistractors: ['two-pointers', 'sliding-window', 'stack'],
    complexityOptions: {
      time: ['O(n + m)', 'O(n · m)', 'O(n log m)', 'O(2ⁿ⁺ᵐ)'],
      space: ['O(1)', 'O(log n)', 'O(n · m)', 'O(2ⁿ)'],
    },
    solution: {
      typescript: `function sharedSteps(a: string, b: string): number {
  const L = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0)
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      L[i][j] =
        a[i - 1] === b[j - 1]
          ? L[i - 1][j - 1] + 1
          : Math.max(L[i - 1][j], L[i][j - 1]);
    }
  }
  return L[a.length][b.length];
}
`,
      approach:
        'Longest common subsequence by dynamic programming: fill a table where each cell is the answer for two prefixes, using the cell diagonally above when the last characters match and the better of the two neighbors when they do not.',
      explanation:
        'There are (n + 1)(m + 1) prefix pairs and each takes O(1) to fill. Every cell depends only on the row above and the cell to its left, so you can keep just two rows to cut space to O(m) when only the length is needed.',
      time: 'O(n · m)',
      space: 'O(n · m)',
    },
  },
  {
    id: 'al-code-cheapest-route',
    topic: 'algorithms',
    level: 'senior',
    tags: ['graphs'],
    title: 'Cheapest delivery route',
    description: [
      {
        type: 'p',
        text: 'A delivery network has `n` hubs numbered `0` to `n - 1`. Each road `[a, b, cost]` can be driven in both directions for that non-negative cost.',
      },
      {
        type: 'p',
        text: 'Write `cheapestCost(n, roads, from, to)` that returns the lowest total cost to get from `from` to `to`, or `-1` if `to` cannot be reached.',
      },
    ],
    examples: [
      {
        input:
          'n = 4, roads = [[0,1,4], [0,2,1], [2,1,2], [1,3,5]], from = 0, to = 3',
        output: '8',
        explanation: '0 → 2 → 1 → 3 costs 1 + 2 + 5.',
      },
      { input: 'n = 3, roads = [[0,1,2]], from = 0, to = 2', output: '-1' },
    ],
    constraints: [
      '1 ≤ n ≤ 10⁴',
      '0 ≤ roads.length ≤ 5 × 10⁴',
      '0 ≤ cost ≤ 10⁴',
    ],
    functionName: 'cheapestCost',
    starter: {
      javascript: `/**
 * @param {number} n
 * @param {number[][]} roads
 * @param {number} from
 * @param {number} to
 * @return {number}
 */
function cheapestCost(n, roads, from, to) {
  // Your code here
  return 0;
}
`,
      typescript: `function cheapestCost(n: number, roads: number[][], from: number, to: number): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      {
        args: [
          4,
          [
            [0, 1, 4],
            [0, 2, 1],
            [2, 1, 2],
            [1, 3, 5],
          ],
          0,
          3,
        ],
        expected: 8,
      },
      { args: [3, [[0, 1, 2]], 0, 2], expected: -1 },
      { args: [1, [], 0, 0], expected: 0, hidden: true },
      {
        args: [
          5,
          [
            [0, 1, 10],
            [0, 2, 3],
            [2, 3, 4],
            [3, 1, 1],
            [1, 4, 2],
          ],
          0,
          4,
        ],
        expected: 10,
        hidden: true,
      },
      {
        args: [
          4,
          [
            [0, 1, 1],
            [1, 2, 1],
            [0, 2, 5],
            [2, 3, 1],
          ],
          3,
          0,
        ],
        expected: 3,
        hidden: true,
      },
    ],
    hints: [
      'With weighted roads, the route with the fewest roads is not always the cheapest, so plain BFS is not enough.',
      'Always expand the hub with the lowest known cost so far. Its cost can no longer improve.',
      'A min-heap (priority queue) finds that hub quickly. Skip heap entries that are older than the hub’s best cost.',
    ],
    pattern: 'shortest-path',
    patternDistractors: ['union-find', 'two-pointers', 'backtracking'],
    complexityOptions: {
      time: ['O(V + E)', 'O((V + E) log V)', 'O(V · E)', 'O(V³)'],
      space: ['O(1)', 'O(log V)', 'O(V + E)', 'O(V²)'],
    },
    solution: {
      typescript: `function cheapestCost(n: number, roads: number[][], from: number, to: number): number {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b, cost] of roads) {
    adj[a].push([b, cost]);
    adj[b].push([a, cost]);
  }
  const best = new Array<number>(n).fill(Infinity);
  best[from] = 0;
  // Binary min-heap of [cost, hub].
  const heap: [number, number][] = [[0, from]];
  const swap = (i: number, j: number) => ([heap[i], heap[j]] = [heap[j], heap[i]]);
  const push = (item: [number, number]) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0 && heap[(i - 1) >> 1][0] > heap[i][0]) {
      swap(i, (i - 1) >> 1);
      i = (i - 1) >> 1;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        swap(i, m);
        i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [cost, hub] = pop();
    if (hub === to) return cost;
    if (cost > best[hub]) continue;
    for (const [next, road] of adj[hub]) {
      if (cost + road < best[next]) {
        best[next] = cost + road;
        push([best[next], next]);
      }
    }
  }
  return -1;
}
`,
      approach:
        'Dijkstra’s algorithm with a min-heap: repeatedly take the cheapest unsettled hub, and try to improve the cost of each neighbor through it. The first time `to` comes off the heap, its cost is final.',
      explanation:
        'With non-negative costs, the cheapest hub on the heap cannot be reached more cheaply later, so it is safe to settle. Instead of a decrease-key operation, push a new entry and skip stale ones when they surface. Each road can add one heap entry, giving O((V + E) log V).',
      time: 'O((V + E) log V)',
      space: 'O(V + E)',
    },
  },
  {
    id: 'al-code-merge-sorted',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching', 'arrays-strings'],
    title: 'Merge two sorted timelines',
    description: [
      {
        type: 'p',
        text: 'Two calendars each list event times in ascending order. The app shows them as one combined timeline.',
      },
      {
        type: 'p',
        text: 'Write `mergeSorted(a, b)` that returns one ascending array with every time from both. Do it in one pass, without calling `sort`.',
      },
    ],
    examples: [
      { input: 'a = [1, 4, 9], b = [2, 3, 10]', output: '[1, 2, 3, 4, 9, 10]' },
      { input: 'a = [], b = [5]', output: '[5]' },
    ],
    constraints: [
      '0 ≤ a.length, b.length ≤ 10⁵',
      'a and b are sorted ascending',
    ],
    functionName: 'mergeSorted',
    starter: {
      javascript: `/**
 * @param {number[]} a
 * @param {number[]} b
 * @return {number[]}
 */
function mergeSorted(a, b) {
  // Your code here
  return [];
}
`,
      typescript: `function mergeSorted(a: number[], b: number[]): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [
          [1, 4, 9],
          [2, 3, 10],
        ],
        expected: [1, 2, 3, 4, 9, 10],
      },
      { args: [[], [5]], expected: [5] },
      { args: [[1, 1], [1]], expected: [1, 1, 1], hidden: true },
      { args: [[], []], expected: [], hidden: true },
      {
        args: [
          [5, 6, 7],
          [1, 2],
        ],
        expected: [1, 2, 5, 6, 7],
        hidden: true,
      },
      { args: [[3], []], expected: [3], hidden: true },
    ],
    hints: [
      'The smallest remaining time is always at the front of one of the two arrays.',
      'Keep one index into each array, and move forward whichever one you take from.',
      'When one array runs out, copy the rest of the other.',
    ],
    pattern: 'two-pointers',
    patternDistractors: ['binary-search', 'stack', 'sliding-window'],
    complexityOptions: {
      time: ['O(n + m)', 'O((n + m) log(n + m))', 'O(n · m)', 'O(log(n + m))'],
      space: ['O(1)', 'O(log n)', 'O(n + m)', 'O(n · m)'],
    },
    solution: {
      typescript: `function mergeSorted(a: number[], b: number[]): number[] {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}
`,
      approach:
        'Walk both arrays with one pointer each. Take the smaller front value, advance that pointer, and copy the leftovers once one array is done.',
      explanation:
        'Every value is looked at and copied once, so the work is linear in the total length. This merge step is the heart of merge sort.',
      time: 'O(n + m)',
      space: 'O(n + m)',
    },
  },
  {
    id: 'al-code-first-failing-build',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    title: 'First failing build',
    description: [
      {
        type: 'p',
        text: 'A project’s builds are listed oldest first. Every build passed until a bad change landed, and every build since has failed. Each build is `true` (passed) or `false` (failed).',
      },
      {
        type: 'p',
        text: 'Write `firstFailing(builds)` that returns the index of the first failing build, or `-1` if none failed. Checking a build is slow, so use O(log n) checks.',
      },
    ],
    examples: [
      { input: 'builds = [true, true, true, false, false]', output: '3' },
      { input: 'builds = [true, true]', output: '-1' },
    ],
    constraints: [
      '0 ≤ builds.length ≤ 10⁶',
      'All true values come before all false values',
    ],
    functionName: 'firstFailing',
    starter: {
      javascript: `/**
 * @param {boolean[]} builds
 * @return {number}
 */
function firstFailing(builds) {
  // Your code here
  return -1;
}
`,
      typescript: `function firstFailing(builds: boolean[]): number {
  // Your code here
  return -1;
}
`,
    },
    tests: [
      { args: [[true, true, true, false, false]], expected: 3 },
      { args: [[true, true]], expected: -1 },
      { args: [[false, false]], expected: 0, hidden: true },
      { args: [[]], expected: -1, hidden: true },
      { args: [[true, false]], expected: 1, hidden: true },
      {
        args: [[true, true, true, true, true, true, false]],
        expected: 6,
        hidden: true,
      },
    ],
    hints: [
      'Checking the builds one by one is O(n). The list is “sorted” from passing to failing.',
      'Look at the middle build. Its result tells you which half holds the first failure.',
      'Keep a range [lo, hi) that must contain the answer, and stop when it is empty.',
    ],
    pattern: 'binary-search',
    patternDistractors: ['two-pointers', 'sliding-window', 'hash-map'],
    complexityOptions: {
      time: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function firstFailing(builds: boolean[]): number {
  let lo = 0;
  let hi = builds.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (builds[mid]) lo = mid + 1;
    else hi = mid;
  }
  return lo === builds.length ? -1 : lo;
}
`,
      approach:
        'Binary search for the boundary. If the middle build passed, the first failure is to its right. If it failed, it is the middle or to its left.',
      explanation:
        'Each step halves the range, so about log₂(n) builds are checked. When the loop ends, `lo` is the first failing index, or the length if every build passed. This is the same search as `git bisect`.',
      time: 'O(log n)',
      space: 'O(1)',
    },
  },
  {
    id: 'al-code-shortest-run-reaching',
    topic: 'algorithms',
    level: 'mid',
    tags: ['arrays-strings'],
    title: 'Shortest run that hits the goal',
    description: [
      {
        type: 'p',
        text: 'A shop records daily sales, all positive. Management asks: what is the fewest consecutive days whose sales add up to at least the goal?',
      },
      {
        type: 'p',
        text: 'Write `shortestRun(sales, goal)` that returns that number of days, or `0` if no run reaches the goal.',
      },
    ],
    examples: [
      {
        input: 'sales = [2, 3, 1, 2, 4, 3], goal = 7',
        output: '2',
        explanation: 'The run [4, 3] adds up to 7.',
      },
      { input: 'sales = [1, 1, 1], goal = 5', output: '0' },
    ],
    constraints: [
      '0 ≤ sales.length ≤ 10⁵',
      '1 ≤ sales[i] ≤ 10⁴',
      '1 ≤ goal ≤ 10⁹',
    ],
    functionName: 'shortestRun',
    starter: {
      javascript: `/**
 * @param {number[]} sales
 * @param {number} goal
 * @return {number}
 */
function shortestRun(sales, goal) {
  // Your code here
  return 0;
}
`,
      typescript: `function shortestRun(sales: number[], goal: number): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[2, 3, 1, 2, 4, 3], 7], expected: 2 },
      { args: [[1, 1, 1], 5], expected: 0 },
      { args: [[1, 4, 4], 4], expected: 1, hidden: true },
      { args: [[1, 2, 3, 4, 5], 11], expected: 3, hidden: true },
      {
        args: [[5, 1, 3, 5, 10, 7, 4, 9, 2, 8], 15],
        expected: 2,
        hidden: true,
      },
      { args: [[], 3], expected: 0, hidden: true },
    ],
    hints: [
      'Checking every run is O(n²). All sales are positive, which helps.',
      'Grow a window to the right until it reaches the goal.',
      'Once it does, shrink it from the left as long as it still reaches the goal, recording the length each time.',
    ],
    pattern: 'sliding-window',
    patternDistractors: ['binary-search', 'stack', 'backtracking'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function shortestRun(sales: number[], goal: number): number {
  let best = Infinity;
  let sum = 0;
  let start = 0;
  for (let end = 0; end < sales.length; end++) {
    sum += sales[end];
    while (sum >= goal) {
      best = Math.min(best, end - start + 1);
      sum -= sales[start++];
    }
  }
  return best === Infinity ? 0 : best;
}
`,
      approach:
        'Keep a window [start, end] and its sum. Extend `end` one day at a time. While the sum reaches the goal, record the length and drop days from the start.',
      explanation:
        'Because sales are positive, adding a day only raises the sum and dropping one only lowers it, so the window never needs to move backward. Each index enters and leaves once, so the scan is linear.',
      time: 'O(n)',
      space: 'O(1)',
    },
  },
  {
    id: 'al-code-outage-spread',
    topic: 'algorithms',
    level: 'mid',
    tags: ['graphs'],
    title: 'How fast an outage spreads',
    description: [
      {
        type: 'p',
        text: 'A data center is a grid of racks: `0` is an empty slot, `1` is a healthy server, and `2` is a server that is down. Each minute, every healthy server next to a down server (up, down, left or right) also goes down.',
      },
      {
        type: 'p',
        text: 'Write `minutesUntilAllDown(grid)` that returns the minutes until no healthy server is left. Return `0` if none are healthy at the start, and `-1` if some can never be reached.',
      },
    ],
    examples: [
      { input: 'grid = [[2, 1, 1], [1, 1, 0], [0, 1, 1]]', output: '4' },
      {
        input: 'grid = [[2, 1, 1], [0, 1, 1], [1, 0, 1]]',
        output: '-1',
        explanation:
          'The server in the bottom-left corner has no neighbors that can go down.',
      },
    ],
    constraints: ['1 ≤ rows, cols ≤ 100', 'Each cell is 0, 1 or 2'],
    functionName: 'minutesUntilAllDown',
    starter: {
      javascript: `/**
 * @param {number[][]} grid
 * @return {number}
 */
function minutesUntilAllDown(grid) {
  // Your code here
  return 0;
}
`,
      typescript: `function minutesUntilAllDown(grid: number[][]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      {
        args: [
          [
            [2, 1, 1],
            [1, 1, 0],
            [0, 1, 1],
          ],
        ],
        expected: 4,
      },
      {
        args: [
          [
            [2, 1, 1],
            [0, 1, 1],
            [1, 0, 1],
          ],
        ],
        expected: -1,
      },
      { args: [[[0, 2]]], expected: 0, hidden: true },
      { args: [[[1]]], expected: -1, hidden: true },
      { args: [[[2, 1, 1, 1]]], expected: 3, hidden: true },
      {
        args: [
          [
            [1, 2, 1],
            [1, 1, 1],
          ],
        ],
        expected: 2,
        hidden: true,
      },
      {
        args: [
          [
            [2, 0, 2],
            [1, 0, 1],
          ],
        ],
        expected: 1,
        hidden: true,
      },
    ],
    hints: [
      'All the down servers spread at the same time. Start from all of them at once.',
      'Process the spread minute by minute, one layer at a time, like ripples.',
      'Use a queue of down servers. Each round of the queue is one minute. At the end, check whether any healthy server is left.',
    ],
    pattern: 'bfs',
    patternDistractors: ['dfs', 'dynamic-programming', 'binary-search'],
    complexityOptions: {
      time: ['O(r · c)', 'O((r · c)²)', 'O(r + c)', 'O(r · c · log(r · c))'],
      space: ['O(1)', 'O(r + c)', 'O(r · c)', 'O((r · c)²)'],
    },
    solution: {
      typescript: `function minutesUntilAllDown(grid: number[][]): number {
  const g = grid.map((row) => [...row]);
  let queue: number[][] = [];
  let healthy = 0;
  g.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell === 2) queue.push([r, c]);
      else if (cell === 1) healthy++;
    })
  );
  let minutes = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length > 0 && healthy > 0) {
    const next: number[][] = [];
    for (const [r, c] of queue) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (g[nr]?.[nc] === 1) {
          g[nr][nc] = 2;
          healthy--;
          next.push([nr, nc]);
        }
      }
    }
    queue = next;
    minutes++;
  }
  return healthy === 0 ? minutes : -1;
}
`,
      approach:
        'Run a breadth-first search that starts from every down server at once. Each layer of the search is one minute. Count healthy servers as they go down, and return -1 if any remain.',
      explanation:
        'Multi-source BFS reaches each server at its shortest distance from any down server, which is exactly the minute it goes down. Each cell is queued at most once and checks four neighbors, so the work is linear in the grid size.',
      time: 'O(r · c)',
      space: 'O(r · c)',
    },
  },
  {
    id: 'al-code-rotated-search',
    topic: 'algorithms',
    level: 'mid',
    tags: ['sorting-searching'],
    title: 'Search a rotated schedule',
    description: [
      {
        type: 'p',
        text: 'A list of distinct ticket numbers was sorted ascending, then rotated: some prefix was moved to the end. For example, [0, 1, 2, 4, 5, 6, 7] may have become [4, 5, 6, 7, 0, 1, 2].',
      },
      {
        type: 'p',
        text: 'Write `findInRotated(nums, target)` that returns the index of `target`, or `-1` if it is missing, in O(log n) time.',
      },
    ],
    examples: [
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0', output: '4' },
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 3', output: '-1' },
    ],
    constraints: ['1 ≤ nums.length ≤ 10⁵', 'All values are distinct'],
    functionName: 'findInRotated',
    starter: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */
function findInRotated(nums, target) {
  // Your code here
  return -1;
}
`,
      typescript: `function findInRotated(nums: number[], target: number): number {
  // Your code here
  return -1;
}
`,
    },
    tests: [
      { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
      { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
      { args: [[1], 0], expected: -1, hidden: true },
      { args: [[1], 1], expected: 0, hidden: true },
      { args: [[5, 1, 3], 5], expected: 0, hidden: true },
      { args: [[3, 4, 5, 1, 2], 2], expected: 4, hidden: true },
      { args: [[6, 7, 1, 2, 3, 4, 5], 6], expected: 0, hidden: true },
      { args: [[1, 2, 3, 4, 5], 4], expected: 3, hidden: true },
    ],
    hints: [
      'Split the range at the middle. At least one of the two halves is still sorted.',
      'Compare the ends of a half to tell whether it is the sorted one.',
      'If the target lies within the sorted half’s range, search there. Otherwise search the other half.',
    ],
    pattern: 'binary-search',
    patternDistractors: ['two-pointers', 'sliding-window', 'hash-map'],
    complexityOptions: {
      time: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function findInRotated(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
`,
      approach:
        'Binary search, but at each step work out which half is sorted by comparing its ends. Search the sorted half if the target fits in its range, otherwise the other half.',
      explanation:
        'The rotation point lies in at most one half, so the other half is in order and its first and last values bound everything in it. Each step still discards half the range, so the search is logarithmic.',
      time: 'O(log n)',
      space: 'O(1)',
    },
  },
  {
    id: 'al-code-non-adjacent-shifts',
    topic: 'algorithms',
    level: 'mid',
    tags: ['arrays-strings'],
    title: 'Best non-adjacent shifts',
    description: [
      {
        type: 'p',
        text: 'A contractor can take shifts that pay the given bonuses, in order. They need rest, so they can never work two shifts in a row.',
      },
      {
        type: 'p',
        text: 'Write `maxBonus(bonuses)` that returns the largest total bonus they can earn.',
      },
    ],
    examples: [
      {
        input: 'bonuses = [2, 7, 9, 3, 1]',
        output: '12',
        explanation: 'Take shifts 0, 2 and 4: 2 + 9 + 1.',
      },
      { input: 'bonuses = [1, 2, 3, 1]', output: '4' },
    ],
    constraints: ['0 ≤ bonuses.length ≤ 10⁵', '0 ≤ bonuses[i] ≤ 10⁴'],
    functionName: 'maxBonus',
    starter: {
      javascript: `/**
 * @param {number[]} bonuses
 * @return {number}
 */
function maxBonus(bonuses) {
  // Your code here
  return 0;
}
`,
      typescript: `function maxBonus(bonuses: number[]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[2, 7, 9, 3, 1]], expected: 12 },
      { args: [[1, 2, 3, 1]], expected: 4 },
      { args: [[]], expected: 0, hidden: true },
      { args: [[5]], expected: 5, hidden: true },
      { args: [[2, 1, 1, 2]], expected: 4, hidden: true },
      { args: [[10, 1, 1, 10, 1]], expected: 20, hidden: true },
    ],
    hints: [
      'Always taking the biggest bonus fails: [2, 1, 1, 2] is best as 2 + 2.',
      'For each shift, the best total either skips it, or takes it plus the best total from two shifts back.',
      'You only need the best totals for the previous two shifts, not a whole table.',
    ],
    pattern: 'dynamic-programming',
    patternDistractors: ['sliding-window', 'two-pointers', 'backtracking'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function maxBonus(bonuses: number[]): number {
  let skipPrev = 0;
  let bestPrev = 0;
  for (const b of bonuses) {
    const best = Math.max(bestPrev, skipPrev + b);
    skipPrev = bestPrev;
    bestPrev = best;
  }
  return bestPrev;
}
`,
      approach:
        'Let best(i) be the most you can earn from the first i shifts. Then best(i) = max(best(i − 1), best(i − 2) + bonus[i]). Keep only the last two values.',
      explanation:
        'Every plan either skips shift i, so it earns best(i − 1), or takes it, which forbids shift i − 1 and earns best(i − 2) + bonus[i]. Trying all subsets is O(2ⁿ). This recurrence reuses answers and is linear with two variables.',
      time: 'O(n)',
      space: 'O(1)',
    },
  },
  {
    id: 'al-code-split-hashtag',
    topic: 'algorithms',
    level: 'senior',
    tags: ['arrays-strings', 'hash-tables'],
    title: 'Split a hashtag into words',
    description: [
      {
        type: 'p',
        text: 'A social app wants to read hashtags like `#ilovecode` aloud. A hashtag can be read only if it splits completely into words from a dictionary, and words may be reused.',
      },
      {
        type: 'p',
        text: 'Write `canSplit(text, words)` that returns `true` if `text` can be split that way. An empty text counts as split.',
      },
    ],
    examples: [
      {
        input: 'text = "ilovecode", words = ["i", "love", "code"]',
        output: 'true',
      },
      {
        input:
          'text = "catsandog", words = ["cats", "dog", "sand", "and", "cat"]',
        output: 'false',
        explanation:
          '"cats" + "and" leaves "og", and "cat" + "sand" leaves "og" too.',
      },
    ],
    constraints: ['0 ≤ text.length ≤ 300', '1 ≤ words.length ≤ 1000'],
    functionName: 'canSplit',
    starter: {
      javascript: `/**
 * @param {string} text
 * @param {string[]} words
 * @return {boolean}
 */
function canSplit(text, words) {
  // Your code here
  return false;
}
`,
      typescript: `function canSplit(text: string, words: string[]): boolean {
  // Your code here
  return false;
}
`,
    },
    tests: [
      { args: ['ilovecode', ['i', 'love', 'code']], expected: true },
      {
        args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']],
        expected: false,
      },
      { args: ['', ['a']], expected: true, hidden: true },
      { args: ['aaaaaaa', ['aaaa', 'aaa']], expected: true, hidden: true },
      {
        args: ['applepenapple', ['apple', 'pen']],
        expected: true,
        hidden: true,
      },
      { args: ['cars', ['car', 'ca', 'rs']], expected: true, hidden: true },
      { args: ['ab', ['a']], expected: false, hidden: true },
    ],
    hints: [
      'Trying every way to split the text is exponential, and the same suffixes get checked again and again.',
      'Ask a smaller question: can the first i characters be split?',
      'Prefix i can be split if some earlier prefix j can be, and text[j..i) is a dictionary word.',
    ],
    pattern: 'dynamic-programming',
    patternDistractors: ['two-pointers', 'sliding-window', 'stack'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n³)', 'O(2ⁿ)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function canSplit(text: string, words: string[]): boolean {
  const dict = new Set(words);
  const ok: boolean[] = new Array(text.length + 1).fill(false);
  ok[0] = true;
  for (let i = 1; i <= text.length; i++) {
    for (let j = 0; j < i; j++) {
      if (ok[j] && dict.has(text.slice(j, i))) {
        ok[i] = true;
        break;
      }
    }
  }
  return ok[text.length];
}
`,
      approach:
        'Let ok[i] say whether the first i characters can be split. ok[0] is true. For each i, look for an earlier j with ok[j] true and text[j..i) in the dictionary.',
      explanation:
        'There are about n² pairs (j, i), and each slice and set lookup costs up to O(n), giving O(n³) in the worst case. Limiting j to within the longest word’s length of i makes it much faster in practice. Without the table, plain recursion re-checks the same suffixes exponentially often.',
      time: 'O(n³)',
      space: 'O(n)',
    },
  },
  {
    id: 'al-code-keyword-snippet',
    topic: 'algorithms',
    level: 'senior',
    tags: ['arrays-strings', 'hash-tables'],
    title: 'Shortest snippet with every letter',
    description: [
      {
        type: 'p',
        text: 'A search page highlights the shortest snippet of a document that contains all the characters of a query, counting repeats: a query of "aab" needs two a’s and a b.',
      },
      {
        type: 'p',
        text: 'Write `shortestSnippet(text, query)` that returns that snippet. If several have the same length, return the leftmost. Return an empty string if no snippet works.',
      },
    ],
    examples: [
      { input: 'text = "ADOBECODEBANC", query = "ABC"', output: '"BANC"' },
      { input: 'text = "a", query = "aa"', output: '""' },
    ],
    constraints: [
      '0 ≤ text.length, query.length ≤ 10⁵',
      'Characters are case-sensitive',
    ],
    functionName: 'shortestSnippet',
    starter: {
      javascript: `/**
 * @param {string} text
 * @param {string} query
 * @return {string}
 */
function shortestSnippet(text, query) {
  // Your code here
  return '';
}
`,
      typescript: `function shortestSnippet(text: string, query: string): string {
  // Your code here
  return '';
}
`,
    },
    tests: [
      { args: ['ADOBECODEBANC', 'ABC'], expected: 'BANC' },
      { args: ['a', 'aa'], expected: '' },
      { args: ['a', 'a'], expected: 'a', hidden: true },
      { args: ['ab', 'b'], expected: 'b', hidden: true },
      { args: ['aaflslflsldkalskaaa', 'aaa'], expected: 'aaa', hidden: true },
      { args: ['xyzyx', 'xz'], expected: 'xyz', hidden: true },
      { args: ['abc', ''], expected: '', hidden: true },
    ],
    hints: [
      'Checking every snippet is O(n²) or worse. Try a window that grows and shrinks.',
      'Count how many of each character the query needs, and how many are still missing.',
      'Grow the right edge until nothing is missing, then shrink the left edge as far as possible, recording the shortest window.',
    ],
    pattern: 'sliding-window',
    patternDistractors: ['binary-search', 'stack', 'dynamic-programming'],
    complexityOptions: {
      time: ['O(n + m)', 'O(n · m)', 'O(n²)', 'O(n² · m)'],
      space: ['O(1)', 'O(m)', 'O(n · m)', 'O(n²)'],
    },
    solution: {
      typescript: `function shortestSnippet(text: string, query: string): string {
  if (query.length === 0) return '';
  const need = new Map<string, number>();
  for (const ch of query) need.set(ch, (need.get(ch) ?? 0) + 1);
  let missing = query.length;
  let bestStart = 0;
  let bestLen = Infinity;
  let start = 0;
  for (let end = 0; end < text.length; end++) {
    const ch = text[end];
    if (need.has(ch)) {
      if (need.get(ch)! > 0) missing--;
      need.set(ch, need.get(ch)! - 1);
    }
    while (missing === 0) {
      if (end - start + 1 < bestLen) {
        bestLen = end - start + 1;
        bestStart = start;
      }
      const out = text[start++];
      if (need.has(out)) {
        need.set(out, need.get(out)! + 1);
        if (need.get(out)! > 0) missing++;
      }
    }
  }
  return bestLen === Infinity ? '' : text.slice(bestStart, bestStart + bestLen);
}
`,
      approach:
        'Keep a count of what the query still needs. Extend the window to the right. Once nothing is missing, shrink it from the left while recording the shortest valid window, until a needed character drops out.',
      explanation:
        'Counts can go negative when the window holds extra copies, so `missing` only changes when a needed copy is gained or lost. Each index enters and leaves the window once, and recording only strictly shorter windows keeps the leftmost on ties.',
      time: 'O(n + m)',
      space: 'O(m)',
    },
  },
  {
    id: 'al-code-trapped-rain',
    topic: 'algorithms',
    level: 'senior',
    tags: ['arrays-strings'],
    title: 'Rain trapped on a rooftop',
    description: [
      {
        type: 'p',
        text: 'A rooftop is a row of blocks, each 1 unit wide, with the given heights. After heavy rain, water pools in the dips between taller blocks.',
      },
      {
        type: 'p',
        text: 'Write `trappedRain(heights)` that returns the total units of water held. Aim for O(n) time and O(1) extra space.',
      },
    ],
    examples: [
      { input: 'heights = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]', output: '6' },
      { input: 'heights = [4, 2, 0, 3, 2, 5]', output: '9' },
    ],
    constraints: ['0 ≤ heights.length ≤ 10⁵', '0 ≤ heights[i] ≤ 10⁵'],
    functionName: 'trappedRain',
    starter: {
      javascript: `/**
 * @param {number[]} heights
 * @return {number}
 */
function trappedRain(heights) {
  // Your code here
  return 0;
}
`,
      typescript: `function trappedRain(heights: number[]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[]], expected: 0, hidden: true },
      { args: [[3]], expected: 0, hidden: true },
      { args: [[2, 0, 2]], expected: 2, hidden: true },
      { args: [[5, 4, 3, 2, 1]], expected: 0, hidden: true },
      { args: [[1, 0, 3, 0, 1]], expected: 2, hidden: true },
    ],
    hints: [
      'Water above a block rises to the lower of the tallest block on its left and the tallest on its right.',
      'You could precompute both maxima in two arrays. Can you avoid the extra arrays?',
      'Move inward from both ends. The side with the lower max is limited by that max, so settle it and move it in.',
    ],
    pattern: 'two-pointers',
    patternDistractors: ['binary-search', 'sliding-window', 'bfs'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function trappedRain(heights: number[]): number {
  let left = 0;
  let right = heights.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  while (left < right) {
    if (heights[left] < heights[right]) {
      leftMax = Math.max(leftMax, heights[left]);
      water += leftMax - heights[left];
      left++;
    } else {
      rightMax = Math.max(rightMax, heights[right]);
      water += rightMax - heights[right];
      right--;
    }
  }
  return water;
}
`,
      approach:
        'Use pointers at both ends and track the tallest block seen from each side. Always move the side whose current block is lower, adding the water above it, which is its side’s max minus its height.',
      explanation:
        'When the left block is lower than the right one, something at least that tall exists on the right, so the left max alone decides the water there. The same holds in mirror for the right. Each block is settled once with a few variables.',
      time: 'O(n)',
      space: 'O(1)',
    },
  },
  {
    id: 'al-code-guard-placements',
    topic: 'algorithms',
    level: 'senior',
    tags: ['arrays-strings'],
    title: 'Place guards with clear sight lines',
    description: [
      {
        type: 'p',
        text: 'A museum floor is an n × n grid. You must place n guards so that no two share a row, a column or a diagonal, so none blocks another’s view.',
      },
      {
        type: 'p',
        text: 'Write `countPlacements(n)` that returns how many different placements exist.',
      },
    ],
    examples: [
      { input: 'n = 4', output: '2' },
      { input: 'n = 1', output: '1' },
    ],
    constraints: ['1 ≤ n ≤ 9'],
    functionName: 'countPlacements',
    starter: {
      javascript: `/**
 * @param {number} n
 * @return {number}
 */
function countPlacements(n) {
  // Your code here
  return 0;
}
`,
      typescript: `function countPlacements(n: number): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [4], expected: 2 },
      { args: [1], expected: 1 },
      { args: [2], expected: 0, hidden: true },
      { args: [3], expected: 0, hidden: true },
      { args: [5], expected: 10, hidden: true },
      { args: [6], expected: 4, hidden: true },
      { args: [8], expected: 92, hidden: true },
    ],
    hints: [
      'Every row holds exactly one guard, so place them one row at a time.',
      'Before placing a guard, check that its column and both diagonals are free. If no square works, undo the last choice.',
      'Squares on one diagonal share row − col, and on the other share row + col. Track used ones in sets.',
    ],
    pattern: 'backtracking',
    patternDistractors: ['dynamic-programming', 'bfs', 'top-k'],
    complexityOptions: {
      time: ['O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'],
      space: ['O(1)', 'O(n)', 'O(n²)', 'O(n!)'],
    },
    solution: {
      typescript: `function countPlacements(n: number): number {
  const cols = new Set<number>();
  const diag = new Set<number>();
  const anti = new Set<number>();
  const place = (row: number): number => {
    if (row === n) return 1;
    let count = 0;
    for (let col = 0; col < n; col++) {
      if (cols.has(col) || diag.has(row - col) || anti.has(row + col)) continue;
      cols.add(col);
      diag.add(row - col);
      anti.add(row + col);
      count += place(row + 1);
      cols.delete(col);
      diag.delete(row - col);
      anti.delete(row + col);
    }
    return count;
  };
  return place(0);
}
`,
      approach:
        'Backtrack row by row. Try each column that is not attacked, mark its column and diagonals as used, recurse into the next row, then unmark. Count each time all n rows are filled.',
      explanation:
        'Placing one guard per row and skipping attacked columns prunes most of the n^n raw choices. The search is bounded by about n! orderings, and the sets make each safety check O(1). The recursion is n deep.',
      time: 'O(n!)',
      space: 'O(n)',
    },
  },
  {
    id: 'al-code-window-peaks',
    topic: 'algorithms',
    level: 'staff',
    tags: ['arrays-strings', 'stacks-queues'],
    title: 'Peak load in every window',
    description: [
      {
        type: 'p',
        text: 'An autoscaler looks at server load per second. For every window of `k` consecutive seconds, it needs the peak load.',
      },
      {
        type: 'p',
        text: 'Write `windowPeaks(load, k)` that returns the maximum of each window, from left to right. Aim for O(n) in total, no matter how large k is.',
      },
    ],
    examples: [
      {
        input: 'load = [1, 3, -1, -3, 5, 3, 6, 7], k = 3',
        output: '[3, 3, 5, 5, 6, 7]',
      },
      { input: 'load = [1], k = 1', output: '[1]' },
    ],
    constraints: ['1 ≤ k ≤ load.length ≤ 10⁵'],
    functionName: 'windowPeaks',
    starter: {
      javascript: `/**
 * @param {number[]} load
 * @param {number} k
 * @return {number[]}
 */
function windowPeaks(load, k) {
  // Your code here
  return [];
}
`,
      typescript: `function windowPeaks(load: number[], k: number): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expected: [3, 3, 5, 5, 6, 7] },
      { args: [[1], 1], expected: [1] },
      { args: [[9, 8, 7, 6], 2], expected: [9, 8, 7], hidden: true },
      { args: [[1, 2, 3, 4], 4], expected: [4], hidden: true },
      { args: [[4, 2, 12, 3], 1], expected: [4, 2, 12, 3], hidden: true },
      { args: [[2, 2, 2, 1, 1], 2], expected: [2, 2, 2, 1], hidden: true },
    ],
    hints: [
      'Rescanning each window is O(n · k). A heap gets O(n log k). You can do better.',
      'If a newer value is at least as big as an older one, the older one can never be a peak again.',
      'Keep a deque of indexes with decreasing values. Drop smaller values from the back, expired indexes from the front, and read the peak at the front.',
    ],
    pattern: 'sliding-window',
    patternDistractors: ['binary-search', 'union-find', 'dfs'],
    complexityOptions: {
      time: ['O(n)', 'O(n log k)', 'O(n · k)', 'O(n²)'],
      space: ['O(1)', 'O(k)', 'O(n · k)', 'O(n²)'],
    },
    solution: {
      typescript: `function windowPeaks(load: number[], k: number): number[] {
  const deque: number[] = [];
  let head = 0;
  const out: number[] = [];
  for (let i = 0; i < load.length; i++) {
    while (deque.length > head && load[deque[deque.length - 1]] <= load[i]) deque.pop();
    deque.push(i);
    if (deque[head] <= i - k) head++;
    if (i >= k - 1) out.push(load[deque[head]]);
  }
  return out;
}
`,
      approach:
        'Slide the window and keep a deque of indexes whose values decrease from front to back. A new value removes every smaller value from the back. The front leaves once it falls out of the window, and it is always the current peak.',
      explanation:
        'A value that is smaller than a newer one can never be a window’s max again, so removing it loses nothing. Every index is pushed and removed at most once, so the total work is O(n). The deque holds at most k indexes from the current window.',
      time: 'O(n)',
      space: 'O(k)',
    },
  },
  {
    id: 'al-code-code-ladder',
    topic: 'algorithms',
    level: 'staff',
    tags: ['graphs', 'arrays-strings'],
    title: 'Shortest chain of approved codes',
    description: [
      {
        type: 'p',
        text: 'A product code may only change one letter at a time, and every code along the way must be in the approved list. The start code does not need to be approved.',
      },
      {
        type: 'p',
        text: 'Write `shortestChain(start, end, approved)` that returns the number of codes in the shortest chain from `start` to `end`, counting both. Return `0` if there is no chain.',
      },
    ],
    examples: [
      {
        input:
          'start = "hit", end = "cog", approved = ["hot", "dot", "dog", "lot", "log", "cog"]',
        output: '5',
        explanation: 'hit → hot → dot → dog → cog.',
      },
      {
        input:
          'start = "hit", end = "cog", approved = ["hot", "dot", "dog", "lot", "log"]',
        output: '0',
      },
    ],
    constraints: [
      '1 ≤ code length ≤ 10',
      '1 ≤ approved.length ≤ 5000',
      'Codes use lowercase letters, all the same length, and start ≠ end',
    ],
    functionName: 'shortestChain',
    starter: {
      javascript: `/**
 * @param {string} start
 * @param {string} end
 * @param {string[]} approved
 * @return {number}
 */
function shortestChain(start, end, approved) {
  // Your code here
  return 0;
}
`,
      typescript: `function shortestChain(start: string, end: string, approved: string[]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      {
        args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']],
        expected: 5,
      },
      {
        args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']],
        expected: 0,
      },
      { args: ['a', 'c', ['a', 'b', 'c']], expected: 2, hidden: true },
      {
        args: [
          'red',
          'tax',
          ['ted', 'tex', 'red', 'tax', 'tad', 'den', 'rex', 'pee'],
        ],
        expected: 4,
        hidden: true,
      },
      {
        args: ['lost', 'cost', ['most', 'fist', 'lost', 'cost', 'fish']],
        expected: 2,
        hidden: true,
      },
      { args: ['hot', 'dog', ['hot', 'dog']], expected: 0, hidden: true },
    ],
    hints: [
      'Treat each code as a node, with edges between codes that differ by one letter. You want the shortest path.',
      'In an unweighted graph, the shortest path comes from a search that explores level by level.',
      'Generate neighbors by changing each position to every letter a–z and checking a set of approved codes. Remove codes from the set once visited.',
    ],
    pattern: 'bfs',
    patternDistractors: ['dfs', 'dynamic-programming', 'binary-search'],
    complexityOptions: {
      time: ['O(n · L²)', 'O(n² · L)', 'O(L!)', 'O(2ⁿ)'],
      space: ['O(1)', 'O(L)', 'O(n · L)', 'O(n²)'],
    },
    solution: {
      typescript: `function shortestChain(start: string, end: string, approved: string[]): number {
  const unvisited = new Set(approved);
  if (!unvisited.has(end)) return 0;
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  let level: string[] = [start];
  let length = 1;
  while (level.length > 0) {
    const next: string[] = [];
    for (const code of level) {
      if (code === end) return length;
      for (let i = 0; i < code.length; i++) {
        for (const ch of letters) {
          const candidate = code.slice(0, i) + ch + code.slice(i + 1);
          if (unvisited.has(candidate)) {
            unvisited.delete(candidate);
            next.push(candidate);
          }
        }
      }
    }
    level = next;
    length++;
  }
  return 0;
}
`,
      approach:
        'Breadth-first search from the start code. For each code, try every one-letter change and keep the ones that are approved and unvisited. The level at which the end code appears is the chain length.',
      explanation:
        'BFS explores chains in order of length, so the first time it reaches the end code is via a shortest chain. Each of the n codes is expanded once, trying 26 · L candidates that each cost O(L) to build and hash. Comparing every pair of codes would be O(n² · L).',
      time: 'O(n · L²)',
      space: 'O(n · L)',
    },
  },
]);
