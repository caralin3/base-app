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
]);
