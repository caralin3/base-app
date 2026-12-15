import { defineProblems } from '../define';

// Test arguments are plain JSON, so lists and trees are nested objects.
type ListNode = { val: number; next: ListNode | null };
const list = (...vals: number[]) =>
  vals.reduceRight<ListNode | null>((next, val) => ({ val, next }), null);

type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };
const node = (
  val: number,
  left: TreeNode | null = null,
  right: TreeNode | null = null
): TreeNode => ({ val, left, right });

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
  {
    id: 'ds-code-pair-for-budget',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['arrays-strings'],
    title: 'Two gifts for the budget',
    description: [
      {
        type: 'p',
        text: 'A gift card must be spent exactly on two different items. Item prices are sorted from cheapest to most expensive.',
      },
      {
        type: 'p',
        text: 'Write `pairForBudget(prices, budget)` that returns the indexes `[i, j]` (with `i < j`) of the two items whose prices add up to `budget`. At most one such pair exists. Return `[]` if there is none.',
      },
    ],
    examples: [
      {
        input: 'prices = [1, 4, 6, 9, 12], budget = 15',
        output: '[2, 3]',
        explanation: '6 + 9 = 15.',
      },
      { input: 'prices = [1, 2, 3], budget = 10', output: '[]' },
    ],
    constraints: [
      '0 ≤ prices.length ≤ 10⁵',
      'prices is sorted ascending',
      'Use O(1) extra space',
    ],
    functionName: 'pairForBudget',
    starter: {
      javascript: `/**
 * @param {number[]} prices
 * @param {number} budget
 * @return {number[]}
 */
function pairForBudget(prices, budget) {
  // Your code here
  return [];
}
`,
      typescript: `function pairForBudget(prices: number[], budget: number): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      { args: [[1, 4, 6, 9, 12], 15], expected: [2, 3] },
      { args: [[1, 2, 3], 10], expected: [] },
      { args: [[3, 5, 8, 13], 18], expected: [1, 3], hidden: true },
      { args: [[], 5], expected: [], hidden: true },
      { args: [[5, 5], 10], expected: [0, 1], hidden: true },
      { args: [[1, 2, 4, 8, 16, 32], 40], expected: [3, 5], hidden: true },
    ],
    hints: [
      'Checking every pair works but is O(n²). The sorted order is a big clue.',
      'Start with the cheapest and the most expensive item. If their sum is too small, which one should change?',
    ],
    pattern: 'two-pointers',
    patternDistractors: ['stack', 'dynamic-programming', 'bfs'],
    complexityOptions: {
      time: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function pairForBudget(prices: number[], budget: number): number[] {
  let lo = 0;
  let hi = prices.length - 1;
  while (lo < hi) {
    const sum = prices[lo] + prices[hi];
    if (sum === budget) return [lo, hi];
    if (sum < budget) lo++;
    else hi--;
  }
  return [];
}
`,
      approach:
        'Put one pointer on the cheapest item and one on the most expensive. If the sum is too small, move the left pointer right; if too large, move the right pointer left.',
      explanation:
        'Because the array is sorted, a sum that is too small can only grow by moving the left pointer, and one that is too large can only shrink by moving the right one. Each step rules out one item for good, so the pointers meet after at most n steps. A hash set also works in O(n) time, but needs O(n) space.',
      time: 'O(n)',
      space: 'O(1)',
    },
  },
  {
    id: 'ds-code-list-middle',
    topic: 'data-structures',
    level: 'mid',
    tags: ['linked-lists'],
    title: 'Middle of the playlist',
    description: [
      {
        type: 'p',
        text: 'A playlist is stored as a singly linked list. Each node is `{ val, next }`, where `next` is the following node or `null`.',
      },
      {
        type: 'p',
        text: 'Write `middleValue(head)` that returns the value of the middle node. If the list has an even length, return the second of the two middle values. Return `null` for an empty list. Try to do it in one pass without counting first.',
      },
    ],
    examples: [
      { input: 'head = 1 → 2 → 3 → 4 → 5', output: '3' },
      {
        input: 'head = 1 → 2 → 3 → 4',
        output: '3',
        explanation: 'The two middle nodes are 2 and 3; return the second.',
      },
    ],
    constraints: ['0 ≤ number of nodes ≤ 10⁵'],
    functionName: 'middleValue',
    starter: {
      javascript: `/**
 * @param {{ val: number, next: object | null } | null} head
 * @return {number | null}
 */
function middleValue(head) {
  // Your code here
  return null;
}
`,
      typescript: `type ListNode = { val: number; next: ListNode | null };

function middleValue(head: ListNode | null): number | null {
  // Your code here
  return null;
}
`,
    },
    tests: [
      { args: [list(1, 2, 3, 4, 5)], expected: 3 },
      { args: [list(1, 2, 3, 4)], expected: 3 },
      { args: [list()], expected: null, hidden: true },
      { args: [list(7)], expected: 7, hidden: true },
      { args: [list(1, 2)], expected: 2, hidden: true },
      { args: [list(9, 8, 7, 6, 5, 4, 3)], expected: 6, hidden: true },
    ],
    hints: [
      'Two pointers can walk the same list at different speeds.',
      'If one pointer moves two nodes for every one node the other moves, where is the slow one when the fast one reaches the end?',
    ],
    pattern: 'two-pointers',
    patternDistractors: ['hash-map', 'binary-search', 'backtracking'],
    complexityOptions: {
      time: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `type ListNode = { val: number; next: ListNode | null };

function middleValue(head: ListNode | null): number | null {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow!.next;
    fast = fast.next.next;
  }
  return slow ? slow.val : null;
}
`,
      approach:
        'Move a slow pointer one node and a fast pointer two nodes at a time. When the fast pointer runs out of list, the slow pointer is in the middle.',
      explanation:
        'The fast pointer covers twice the distance, so when it reaches the end the slow one has covered half. Stopping when `fast` or `fast.next` is null lands on the second middle for even lengths. The same fast/slow idea detects cycles in a list.',
      time: 'O(n)',
      space: 'O(1)',
    },
  },
  {
    id: 'ds-code-tree-depth',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['trees'],
    title: 'Deepest folder',
    description: [
      {
        type: 'p',
        text: 'A folder tree is stored as a binary tree. Each node is `{ val, left, right }`, where `left` and `right` are child nodes or `null`.',
      },
      {
        type: 'p',
        text: 'Write `maxDepth(root)` that returns the number of nodes on the longest path from the root down to a leaf. An empty tree has depth 0.',
      },
    ],
    examples: [
      {
        input: 'root = 1 with children 2 and 3; 3 has a child 4',
        output: '3',
        explanation: 'The path 1 → 3 → 4 has three nodes.',
      },
      { input: 'root = null', output: '0' },
    ],
    constraints: ['0 ≤ number of nodes ≤ 10⁴'],
    functionName: 'maxDepth',
    starter: {
      javascript: `/**
 * @param {{ val: number, left: object | null, right: object | null } | null} root
 * @return {number}
 */
function maxDepth(root) {
  // Your code here
  return 0;
}
`,
      typescript: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function maxDepth(root: TreeNode | null): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [node(1, node(2), node(3, node(4)))], expected: 3 },
      { args: [null], expected: 0 },
      { args: [node(5)], expected: 1, hidden: true },
      {
        args: [node(1, node(2, node(3, node(4, node(5, node(6))))))],
        expected: 6,
        hidden: true,
      },
      {
        args: [
          node(1, node(2, null, node(4)), node(3, node(5, node(6), node(7)))),
        ],
        expected: 4,
        hidden: true,
      },
    ],
    hints: [
      'The depth of a tree is 1 plus the depth of its deeper subtree.',
      'What should the function return for `null`, so the recursion stops?',
    ],
    pattern: 'dfs',
    patternDistractors: ['sliding-window', 'two-pointers', 'union-find'],
    complexityOptions: {
      time: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(h), the tree height', 'O(n log n)', 'O(n²)'],
    },
    solution: {
      typescript: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function maxDepth(root: TreeNode | null): number {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
`,
      approach:
        'Recurse: an empty tree has depth 0, and any other tree has depth 1 plus the larger depth of its two subtrees.',
      explanation:
        'Each node is visited once. The recursion stack is as deep as the tree is tall: O(log n) for a balanced tree, O(n) for a chain. For very deep trees, an explicit stack or a level-by-level BFS avoids stack overflow.',
      time: 'O(n)',
      space: 'O(h), the tree height',
    },
  },
  {
    id: 'ds-code-level-counts',
    topic: 'data-structures',
    level: 'mid',
    tags: ['trees'],
    title: 'Org chart level sizes',
    description: [
      {
        type: 'p',
        text: 'An org chart is a binary tree of `{ val, left, right }` nodes, with the CEO at the root.',
      },
      {
        type: 'p',
        text: 'Write `levelCounts(root)` that returns how many people are at each level, from the top down. An empty chart returns `[]`.',
      },
    ],
    examples: [
      {
        input: 'root = 1 with children 2 and 3; 2 has 4 and 5; 3 has 6',
        output: '[1, 2, 3]',
      },
      { input: 'root = null', output: '[]' },
    ],
    constraints: ['0 ≤ number of nodes ≤ 10⁴'],
    functionName: 'levelCounts',
    starter: {
      javascript: `/**
 * @param {{ val: number, left: object | null, right: object | null } | null} root
 * @return {number[]}
 */
function levelCounts(root) {
  // Your code here
  return [];
}
`,
      typescript: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function levelCounts(root: TreeNode | null): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [node(1, node(2, node(4), node(5)), node(3, null, node(6)))],
        expected: [1, 2, 3],
      },
      { args: [null], expected: [] },
      { args: [node(1)], expected: [1], hidden: true },
      {
        args: [node(1, node(2, node(3, node(4))))],
        expected: [1, 1, 1, 1],
        hidden: true,
      },
      {
        args: [
          node(
            1,
            node(2, node(4, node(8)), node(5)),
            node(3, node(6), node(7))
          ),
        ],
        expected: [1, 2, 4, 1],
        hidden: true,
      },
    ],
    hints: [
      'Process the tree one level at a time instead of one path at a time.',
      'With a queue, the number of items in it at the start of a round is exactly the size of the current level.',
    ],
    pattern: 'bfs',
    patternDistractors: ['binary-search', 'sliding-window', 'top-k'],
    complexityOptions: {
      time: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(w), the widest level', 'O(n²)'],
    },
    solution: {
      typescript: `type TreeNode = { val: number; left: TreeNode | null; right: TreeNode | null };

function levelCounts(root: TreeNode | null): number[] {
  const counts: number[] = [];
  let level = root ? [root] : [];
  while (level.length) {
    counts.push(level.length);
    const next: TreeNode[] = [];
    for (const n of level) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    level = next;
  }
  return counts;
}
`,
      approach:
        'Breadth-first search, one level per round: record the size of the current level, then build the next level from its children.',
      explanation:
        'BFS visits nodes in order of distance from the root, so grouping by rounds gives the levels directly. Every node is handled once. Memory holds at most two levels at a time, which is O(w) where w is the widest level (up to about n/2).',
      time: 'O(n)',
      space: 'O(w), the widest level',
    },
  },
  {
    id: 'ds-code-top-tags',
    topic: 'data-structures',
    level: 'mid',
    tags: ['hash-tables', 'heaps'],
    title: 'Most-used tags',
    description: [
      {
        type: 'p',
        text: 'A blog wants to show its most-used tags. You get every tag use as a list of strings.',
      },
      {
        type: 'p',
        text: 'Write `topTags(tags, k)` that returns the `k` most frequent tags, most frequent first. Break ties alphabetically. If there are fewer than `k` distinct tags, return them all.',
      },
    ],
    examples: [
      {
        input: 'tags = ["react", "css", "react", "sql", "css", "react"], k = 2',
        output: '["react", "css"]',
      },
      {
        input: 'tags = ["b", "a", "b", "a", "c"], k = 2',
        output: '["a", "b"]',
        explanation:
          '"a" and "b" are tied at 2, so they are ordered alphabetically.',
      },
    ],
    constraints: ['0 ≤ tags.length ≤ 10⁵', '1 ≤ k'],
    functionName: 'topTags',
    starter: {
      javascript: `/**
 * @param {string[]} tags
 * @param {number} k
 * @return {string[]}
 */
function topTags(tags, k) {
  // Your code here
  return [];
}
`,
      typescript: `function topTags(tags: string[], k: number): string[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [['react', 'css', 'react', 'sql', 'css', 'react'], 2],
        expected: ['react', 'css'],
      },
      { args: [['b', 'a', 'b', 'a', 'c'], 2], expected: ['a', 'b'] },
      { args: [[], 3], expected: [], hidden: true },
      { args: [['x'], 5], expected: ['x'], hidden: true },
      {
        args: [['go', 'go', 'rust', 'js', 'js', 'js'], 3],
        expected: ['js', 'go', 'rust'],
        hidden: true,
      },
    ],
    hints: [
      'First count how often each tag appears.',
      'Then order the distinct tags by count (and name for ties) and keep the first k. A size-k heap avoids sorting everything.',
    ],
    pattern: 'top-k',
    patternDistractors: ['two-pointers', 'dfs', 'union-find'],
    complexityOptions: {
      time: ['O(k)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(k)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function topTags(tags: string[], k: number): string[] {
  const counts = new Map<string, number>();
  for (const t of tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, k)
    .map(([tag]) => tag);
}
`,
      approach:
        'Count each tag in a map, sort the distinct tags by count descending then name ascending, and take the first k.',
      explanation:
        'Counting is O(n). Sorting the u distinct tags is O(u log u), which is O(n log n) in the worst case when every tag is different. When u is huge and k is small, keep a min-heap of size k instead for O(n log k), or bucket tags by count for O(n).',
      time: 'O(n log n)',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-group-count',
    topic: 'data-structures',
    level: 'mid',
    tags: ['graphs'],
    title: 'Connected server groups',
    description: [
      {
        type: 'p',
        text: 'A data center has `n` servers numbered `0` to `n - 1`. Each link `[a, b]` connects two servers in both directions. Servers that can reach each other through links form one group.',
      },
      {
        type: 'p',
        text: 'Write `countGroups(n, links)` that returns the number of groups.',
      },
    ],
    examples: [
      {
        input: 'n = 5, links = [[0, 1], [1, 2], [3, 4]]',
        output: '2',
        explanation: '{0, 1, 2} and {3, 4}.',
      },
      { input: 'n = 3, links = []', output: '3' },
    ],
    constraints: ['1 ≤ n ≤ 10⁵', '0 ≤ links.length ≤ 10⁵', 'Links may repeat'],
    functionName: 'countGroups',
    starter: {
      javascript: `/**
 * @param {number} n
 * @param {number[][]} links
 * @return {number}
 */
function countGroups(n, links) {
  // Your code here
  return 0;
}
`,
      typescript: `function countGroups(n: number, links: number[][]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      {
        args: [
          5,
          [
            [0, 1],
            [1, 2],
            [3, 4],
          ],
        ],
        expected: 2,
      },
      { args: [3, []], expected: 3 },
      {
        args: [
          4,
          [
            [0, 1],
            [2, 3],
            [1, 2],
          ],
        ],
        expected: 1,
        hidden: true,
      },
      { args: [1, []], expected: 1, hidden: true },
      {
        args: [
          6,
          [
            [0, 1],
            [0, 1],
            [4, 5],
          ],
        ],
        expected: 4,
        hidden: true,
      },
    ],
    hints: [
      'Start with every server in its own group. Each link may merge two groups.',
      'Keep a parent pointer per server and follow it to find a group’s representative. Merge only when the representatives differ.',
    ],
    pattern: 'union-find',
    patternDistractors: ['sliding-window', 'binary-search', 'top-k'],
    complexityOptions: {
      time: ['O((n + e) · α(n))', 'O(n · e)', 'O(n²)', 'O(e log e)'],
      space: ['O(1)', 'O(n)', 'O(n · e)', 'O(n²)'],
    },
    solution: {
      typescript: `function countGroups(n: number, links: number[][]): number {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array<number>(n).fill(1);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  let groups = n;
  for (const [a, b] of links) {
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) continue;
    if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    size[ra] += size[rb];
    groups--;
  }
  return groups;
}
`,
      approach:
        'Union-find: every server starts as its own group. For each link, find both roots; if they differ, merge the smaller group under the larger one and decrease the group count.',
      explanation:
        'Path halving (pointing nodes at their grandparent while finding) and union by size keep the trees almost flat, so each operation costs O(α(n)), effectively constant. BFS or DFS over an adjacency list also works in O(n + e), but union-find also handles links that arrive one at a time.',
      time: 'O((n + e) · α(n))',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-days-until-higher',
    topic: 'data-structures',
    level: 'senior',
    tags: ['stacks-queues', 'arrays-strings'],
    title: 'Days until a higher price',
    description: [
      {
        type: 'p',
        text: 'You have a stock’s closing price for each day. For every day, a trader wants to know how many days they would wait for a strictly higher close.',
      },
      {
        type: 'p',
        text: 'Write `daysUntilHigher(prices)` that returns an array where entry `i` is the number of days after day `i` until a higher price, or `0` if no later day is higher.',
      },
    ],
    examples: [
      {
        input: 'prices = [5, 3, 4, 6, 2]',
        output: '[3, 1, 1, 0, 0]',
        explanation:
          'Day 0 (5) waits until day 3 (6). Day 1 (3) waits one day for 4.',
      },
      { input: 'prices = [1, 1, 1]', output: '[0, 0, 0]' },
    ],
    constraints: ['0 ≤ prices.length ≤ 10⁵', 'Aim for O(n)'],
    functionName: 'daysUntilHigher',
    starter: {
      javascript: `/**
 * @param {number[]} prices
 * @return {number[]}
 */
function daysUntilHigher(prices) {
  // Your code here
  return [];
}
`,
      typescript: `function daysUntilHigher(prices: number[]): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      { args: [[5, 3, 4, 6, 2]], expected: [3, 1, 1, 0, 0] },
      { args: [[1, 1, 1]], expected: [0, 0, 0] },
      { args: [[]], expected: [], hidden: true },
      { args: [[3, 2, 1, 4]], expected: [3, 2, 1, 0], hidden: true },
      { args: [[1, 2, 3]], expected: [1, 1, 0], hidden: true },
      {
        args: [[2, 7, 3, 3, 8, 1]],
        expected: [1, 3, 2, 1, 0, 0],
        hidden: true,
      },
    ],
    hints: [
      'Scanning ahead from every day is O(n²). Think about days that are still waiting for an answer.',
      'Keep the waiting days on a stack. When today’s price beats the price on top of the stack, that day’s wait is over.',
      'The prices of the days on the stack never increase from bottom to top.',
    ],
    pattern: 'stack',
    patternDistractors: [
      'sliding-window',
      'dynamic-programming',
      'binary-search',
    ],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function daysUntilHigher(prices: number[]): number[] {
  const wait = new Array<number>(prices.length).fill(0);
  const waiting: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    while (waiting.length && prices[waiting[waiting.length - 1]] < prices[i]) {
      const day = waiting.pop()!;
      wait[day] = i - day;
    }
    waiting.push(i);
  }
  return wait;
}
`,
      approach:
        'Keep a stack of days still waiting for a higher price. For each new day, pop every waiting day with a lower price and record how long it waited, then push today.',
      explanation:
        'This is a monotonic stack: prices on it never increase from bottom to top, because any lower price would already have been popped. Each day is pushed once and popped at most once, so the whole scan is linear even though there is a loop inside the loop.',
      time: 'O(n)',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-recent-cache',
    topic: 'data-structures',
    level: 'senior',
    tags: ['hash-tables', 'linked-lists'],
    title: 'Least-recently-used cache',
    description: [
      {
        type: 'p',
        text: 'Simulate a cache that holds at most `capacity` keys. Reading or writing a key makes it the most recently used. When a write would exceed the capacity, the least recently used key is evicted.',
      },
      {
        type: 'p',
        text: 'Write `runCache(capacity, ops)`. Each op is `["put", key, value]` or `["get", key]`. Return an array with the result of every `get`, in order: the stored value, or `-1` if the key is not in the cache.',
      },
    ],
    examples: [
      {
        input:
          'capacity = 2, ops = [["put","a",1], ["put","b",2], ["get","a"], ["put","c",3], ["get","b"], ["get","c"]]',
        output: '[1, -1, 3]',
        explanation:
          'Reading "a" makes "b" the least recently used, so adding "c" evicts "b".',
      },
    ],
    constraints: [
      '1 ≤ capacity ≤ 10⁴',
      '0 ≤ ops.length ≤ 10⁵',
      'Every operation should be O(1)',
    ],
    functionName: 'runCache',
    starter: {
      javascript: `/**
 * @param {number} capacity
 * @param {Array<Array<string | number>>} ops
 * @return {number[]}
 */
function runCache(capacity, ops) {
  // Your code here
  return [];
}
`,
      typescript: `function runCache(capacity: number, ops: (string | number)[][]): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [
          2,
          [
            ['put', 'a', 1],
            ['put', 'b', 2],
            ['get', 'a'],
            ['put', 'c', 3],
            ['get', 'b'],
            ['get', 'c'],
          ],
        ],
        expected: [1, -1, 3],
      },
      { args: [2, [['get', 'z']]], expected: [-1] },
      {
        args: [
          1,
          [
            ['put', 'x', 1],
            ['put', 'x', 5],
            ['get', 'x'],
            ['put', 'y', 2],
            ['get', 'x'],
          ],
        ],
        expected: [5, -1],
        hidden: true,
      },
      {
        args: [
          2,
          [
            ['put', 'a', 1],
            ['put', 'b', 2],
            ['put', 'a', 10],
            ['put', 'c', 3],
            ['get', 'a'],
            ['get', 'b'],
            ['get', 'c'],
          ],
        ],
        expected: [10, -1, 3],
        hidden: true,
      },
      {
        args: [
          3,
          [
            ['put', 'a', 1],
            ['put', 'b', 2],
            ['put', 'c', 3],
            ['get', 'a'],
            ['get', 'b'],
            ['put', 'd', 4],
            ['get', 'c'],
            ['get', 'a'],
            ['get', 'd'],
          ],
        ],
        expected: [1, 2, -1, 1, 4],
        hidden: true,
      },
    ],
    hints: [
      'You need two things fast: look up a key, and find the least recently used key.',
      'A hash map gives the lookup. Something ordered by recency gives the eviction: a doubly linked list, or a structure that remembers insertion order.',
      'A JavaScript `Map` iterates keys in insertion order. Deleting and re-inserting a key moves it to the end.',
    ],
    pattern: 'design',
    patternDistractors: ['binary-search', 'backtracking', 'bfs'],
    complexityOptions: {
      time: [
        'O(1) per operation',
        'O(log n) per operation',
        'O(capacity) per operation',
        'O(n) per operation',
      ],
      space: ['O(1)', 'O(capacity)', 'O(capacity²)', 'O(log n)'],
    },
    solution: {
      typescript: `function runCache(capacity: number, ops: (string | number)[][]): number[] {
  const cache = new Map<string, number>();
  const results: number[] = [];
  for (const [op, key, value] of ops as [string, string, number][]) {
    if (op === 'get') {
      const hit = cache.get(key);
      if (hit === undefined) {
        results.push(-1);
        continue;
      }
      cache.delete(key);
      cache.set(key, hit);
      results.push(hit);
    } else {
      cache.delete(key);
      cache.set(key, value);
      if (cache.size > capacity) {
        cache.delete(cache.keys().next().value!);
      }
    }
  }
  return results;
}
`,
      approach:
        'Use a Map as both the index and the recency list: on every access, delete the key and insert it again so it moves to the end. The first key in iteration order is the least recently used.',
      explanation:
        'The classic design pairs a hash map (key → node) with a doubly linked list ordered by recency; moving a node to the front and dropping the tail are O(1). JavaScript’s `Map` keeps insertion order, so delete-and-reinsert gives the same behavior with less code. In an interview, be ready to build the linked-list version too.',
      time: 'O(1) per operation',
      space: 'O(capacity)',
    },
  },
  {
    id: 'ds-code-can-finish',
    topic: 'data-structures',
    level: 'senior',
    tags: ['graphs'],
    title: 'Can every task finish?',
    description: [
      {
        type: 'p',
        text: 'A build has `n` tasks numbered `0` to `n - 1`. Each dependency `[a, b]` means task `a` can only start after task `b` has finished.',
      },
      {
        type: 'p',
        text: 'Write `canFinishAll(n, deps)` that returns `true` if there is some order that runs every task, or `false` if the dependencies make that impossible.',
      },
    ],
    examples: [
      {
        input: 'n = 3, deps = [[1, 0], [2, 1]]',
        output: 'true',
        explanation: 'Run 0, then 1, then 2.',
      },
      {
        input: 'n = 2, deps = [[0, 1], [1, 0]]',
        output: 'false',
        explanation: 'Each task waits for the other.',
      },
    ],
    constraints: ['1 ≤ n ≤ 10⁴', '0 ≤ deps.length ≤ 5 × 10⁴'],
    functionName: 'canFinishAll',
    starter: {
      javascript: `/**
 * @param {number} n
 * @param {number[][]} deps
 * @return {boolean}
 */
function canFinishAll(n, deps) {
  // Your code here
  return false;
}
`,
      typescript: `function canFinishAll(n: number, deps: number[][]): boolean {
  // Your code here
  return false;
}
`,
    },
    tests: [
      {
        args: [
          3,
          [
            [1, 0],
            [2, 1],
          ],
        ],
        expected: true,
      },
      {
        args: [
          2,
          [
            [0, 1],
            [1, 0],
          ],
        ],
        expected: false,
      },
      { args: [1, []], expected: true, hidden: true },
      {
        args: [
          4,
          [
            [1, 0],
            [2, 1],
            [3, 2],
            [1, 3],
          ],
        ],
        expected: false,
        hidden: true,
      },
      {
        args: [
          5,
          [
            [1, 0],
            [2, 0],
            [3, 1],
            [3, 2],
            [4, 3],
          ],
        ],
        expected: true,
        hidden: true,
      },
      { args: [3, [[0, 0]]], expected: false, hidden: true },
    ],
    hints: [
      'Tasks with no unfinished dependencies can run right away.',
      'Count each task’s unfinished dependencies. When a task finishes, lower the count of the tasks waiting on it.',
      'If some tasks never reach a count of 0, they are stuck in a cycle.',
    ],
    pattern: 'topological-sort',
    patternDistractors: ['two-pointers', 'sliding-window', 'top-k'],
    complexityOptions: {
      time: ['O(n + e)', 'O(n · e)', 'O(n²)', 'O(e log n)'],
      space: ['O(1)', 'O(n + e)', 'O(n²)', 'O(log n)'],
    },
    solution: {
      typescript: `function canFinishAll(n: number, deps: number[][]): boolean {
  const waiting: number[][] = Array.from({ length: n }, () => []);
  const remaining = new Array<number>(n).fill(0);
  for (const [task, before] of deps) {
    waiting[before].push(task);
    remaining[task]++;
  }
  const ready: number[] = [];
  for (let t = 0; t < n; t++) if (remaining[t] === 0) ready.push(t);
  let done = 0;
  while (ready.length) {
    const t = ready.pop()!;
    done++;
    for (const next of waiting[t]) {
      remaining[next]--;
      if (remaining[next] === 0) ready.push(next);
    }
  }
  return done === n;
}
`,
      approach:
        'Kahn’s algorithm: count each task’s unfinished dependencies, start from the tasks with none, and as each finishes, release the tasks that were waiting on it. If every task gets run, there is no cycle.',
      explanation:
        'A valid order exists exactly when the dependency graph has no cycle. Tasks in a cycle always have at least one unfinished dependency, so they are never released and `done` stays below `n`. Every task and dependency is handled once.',
      time: 'O(n + e)',
      space: 'O(n + e)',
    },
  },
  {
    id: 'ds-code-same-letters',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['hash-tables', 'arrays-strings'],
    title: 'Same letters, new order',
    description: [
      {
        type: 'p',
        text: 'A word game accepts a guess when it uses exactly the same letters as the target word, each as many times, in any order.',
      },
      {
        type: 'p',
        text: 'Write `sameLetters(a, b)` that returns `true` if `b` is a rearrangement of `a`, and `false` otherwise. Letters are case-sensitive.',
      },
    ],
    examples: [
      { input: 'a = "listen", b = "silent"', output: 'true' },
      {
        input: 'a = "rat", b = "car"',
        output: 'false',
        explanation: '"rat" has a t and "car" has a c.',
      },
    ],
    constraints: ['0 ≤ a.length, b.length ≤ 10⁵'],
    functionName: 'sameLetters',
    starter: {
      javascript: `/**
 * @param {string} a
 * @param {string} b
 * @return {boolean}
 */
function sameLetters(a, b) {
  // Your code here
  return false;
}
`,
      typescript: `function sameLetters(a: string, b: string): boolean {
  // Your code here
  return false;
}
`,
    },
    tests: [
      { args: ['listen', 'silent'], expected: true },
      { args: ['rat', 'car'], expected: false },
      { args: ['', ''], expected: true, hidden: true },
      { args: ['aab', 'abb'], expected: false, hidden: true },
      { args: ['abc', 'abcd'], expected: false, hidden: true },
      { args: ['dusty', 'study'], expected: true, hidden: true },
      { args: ['Ab', 'ab'], expected: false, hidden: true },
    ],
    hints: [
      'If the lengths differ, the answer is already known.',
      'Sorting both strings works, but you can do better than O(n log n).',
      'Count each letter of `a` in a map, then count down with the letters of `b`.',
    ],
    pattern: 'hash-map',
    patternDistractors: ['two-pointers', 'binary-search', 'stack'],
    complexityOptions: {
      time: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function sameLetters(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of b) {
    const left = counts.get(ch) ?? 0;
    if (left === 0) return false;
    counts.set(ch, left - 1);
  }
  return true;
}
`,
      approach:
        'Count the letters of `a`, then use up those counts with the letters of `b`. Any letter that runs out means the words differ.',
      explanation:
        'With equal lengths, if no count ever goes below zero then every count ends at exactly zero, so the letters match. Each string is read once, and the map holds at most one entry per distinct letter.',
      time: 'O(n)',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-most-common-word',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['hash-tables'],
    title: 'Most common search term',
    description: [
      {
        type: 'p',
        text: 'A search box logs every term users type. The team wants the term searched most often.',
      },
      {
        type: 'p',
        text: 'Write `mostCommon(terms)` that returns the most frequent term. If several terms tie, return the one that appears first in the list. Return an empty string for an empty list.',
      },
    ],
    examples: [
      { input: 'terms = ["red", "blue", "red"]', output: '"red"' },
      {
        input: 'terms = ["a", "b", "b", "a"]',
        output: '"a"',
        explanation: 'Both appear twice, and "a" appears first.',
      },
    ],
    constraints: ['0 ≤ terms.length ≤ 10⁵'],
    functionName: 'mostCommon',
    starter: {
      javascript: `/**
 * @param {string[]} terms
 * @return {string}
 */
function mostCommon(terms) {
  // Your code here
  return '';
}
`,
      typescript: `function mostCommon(terms: string[]): string {
  // Your code here
  return '';
}
`,
    },
    tests: [
      { args: [['red', 'blue', 'red']], expected: 'red' },
      { args: [['a', 'b', 'b', 'a']], expected: 'a' },
      { args: [[]], expected: '', hidden: true },
      { args: [['x']], expected: 'x', hidden: true },
      { args: [['c', 'b', 'b', 'c', 'c']], expected: 'c', hidden: true },
      {
        args: [['dog', 'cat', 'cat', 'dog', 'bird']],
        expected: 'dog',
        hidden: true,
      },
    ],
    hints: [
      'Count how many times each term appears.',
      'A JavaScript `Map` remembers the order in which keys were first added.',
      'Walk the counts in that order and only replace the best term when a count is strictly larger.',
    ],
    pattern: 'hash-map',
    patternDistractors: ['sliding-window', 'stack', 'binary-search'],
    complexityOptions: {
      time: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function mostCommon(terms: string[]): string {
  const counts = new Map<string, number>();
  for (const t of terms) counts.set(t, (counts.get(t) ?? 0) + 1);
  let best = '';
  let bestCount = 0;
  for (const [term, count] of counts) {
    if (count > bestCount) {
      best = term;
      bestCount = count;
    }
  }
  return best;
}
`,
      approach:
        'Count every term in a map, then pick the term with the highest count, walking the map in first-appearance order.',
      explanation:
        'A `Map` iterates keys in insertion order, which is the order of first appearance. Replacing the best only on a strictly larger count keeps the earliest term on ties. Counting is one pass, and the second pass is over distinct terms only.',
      time: 'O(n)',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-group-same-letters',
    topic: 'data-structures',
    level: 'mid',
    tags: ['hash-tables', 'arrays-strings'],
    title: 'Group words with the same letters',
    description: [
      {
        type: 'p',
        text: 'A puzzle editor wants to see which words in a list are rearrangements of each other.',
      },
      {
        type: 'p',
        text: 'Write `groupSameLetters(words)` that groups the words so that each group holds words made of exactly the same letters. Return the groups in any order, with the words in each group in any order.',
      },
    ],
    examples: [
      {
        input: 'words = ["eat", "tea", "tan", "ate", "nat", "bat"]',
        output: '[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]',
      },
      { input: 'words = ["a"]', output: '[["a"]]' },
    ],
    constraints: [
      '0 ≤ words.length ≤ 10⁴',
      '0 ≤ words[i].length ≤ 100',
      'Words use lowercase letters',
    ],
    functionName: 'groupSameLetters',
    starter: {
      javascript: `/**
 * @param {string[]} words
 * @return {string[][]}
 */
function groupSameLetters(words) {
  // Your code here
  return [];
}
`,
      typescript: `function groupSameLetters(words: string[]): string[][] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
        expected: [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']],
      },
      { args: [['a']], expected: [['a']] },
      { args: [[]], expected: [], hidden: true },
      {
        args: [['ab', 'ba', 'abc', 'cab', 'bca', 'xyz']],
        expected: [['ab', 'ba'], ['abc', 'cab', 'bca'], ['xyz']],
        hidden: true,
      },
      { args: [['', '']], expected: [['', '']], hidden: true },
      { args: [['abc', 'def']], expected: [['abc'], ['def']], hidden: true },
    ],
    compare: 'unordered',
    hints: [
      'Two words belong together when they have the same letters. What single value could stand for “these letters”?',
      'Sorting a word’s letters gives the same key for every rearrangement.',
      'Use that key in a map from key to the list of words.',
    ],
    pattern: 'hash-map',
    patternDistractors: ['two-pointers', 'sliding-window', 'union-find'],
    complexityOptions: {
      time: ['O(n log n)', 'O(n · k log k)', 'O(n² · k)', 'O(2ⁿ)'],
      space: ['O(1)', 'O(k)', 'O(n · k)', 'O(n²)'],
    },
    solution: {
      typescript: `function groupSameLetters(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = [...word].sort().join('');
    const group = groups.get(key);
    if (group) group.push(word);
    else groups.set(key, [word]);
  }
  return [...groups.values()];
}
`,
      approach:
        'Give each word a key made of its letters in sorted order. Words with the same key are rearrangements of each other, so collect them in a map by key.',
      explanation:
        'Sorting each word of length k costs O(k log k), for n words. The map holds every word once. For long words over a small alphabet, a key made of 26 letter counts avoids the sort and makes each key O(k).',
      time: 'O(n · k log k)',
      space: 'O(n · k)',
    },
  },
  {
    id: 'ds-code-kth-highest',
    topic: 'data-structures',
    level: 'mid',
    tags: ['heaps'],
    title: 'K-th highest score',
    description: [
      {
        type: 'p',
        text: 'A leaderboard needs the score of the player in k-th place. Duplicate scores each take a place.',
      },
      {
        type: 'p',
        text: 'Write `kthHighest(scores, k)` that returns the k-th largest value in `scores`. Try to do better than sorting everything when k is small.',
      },
    ],
    examples: [
      { input: 'scores = [3, 2, 1, 5, 6, 4], k = 2', output: '5' },
      {
        input: 'scores = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4',
        output: '4',
        explanation: 'From the top: 6, 5, 5, 4.',
      },
    ],
    constraints: ['1 ≤ k ≤ scores.length ≤ 10⁵'],
    functionName: 'kthHighest',
    starter: {
      javascript: `/**
 * @param {number[]} scores
 * @param {number} k
 * @return {number}
 */
function kthHighest(scores, k) {
  // Your code here
  return 0;
}
`,
      typescript: `function kthHighest(scores: number[], k: number): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
      { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
      { args: [[7], 1], expected: 7, hidden: true },
      { args: [[1, 2, 3, 4, 5], 5], expected: 1, hidden: true },
      { args: [[-1, -1, -2], 2], expected: -1, hidden: true },
      { args: [[9, 8, 7, 6], 1], expected: 9, hidden: true },
    ],
    hints: [
      'You only ever need to remember the k largest values seen so far.',
      'Keep them in a min-heap of size k, so the smallest of them is on top.',
      'When the heap grows past k, pop its top. At the end the top is the answer.',
    ],
    pattern: 'top-k',
    patternDistractors: ['binary-search', 'sliding-window', 'union-find'],
    complexityOptions: {
      time: ['O(n)', 'O(n log k)', 'O(n · k)', 'O(n²)'],
      space: ['O(1)', 'O(k)', 'O(n)', 'O(n log n)'],
    },
    solution: {
      typescript: `function kthHighest(scores: number[], k: number): number {
  const heap: number[] = [];
  const swap = (i: number, j: number) => {
    [heap[i], heap[j]] = [heap[j], heap[i]];
  };
  const push = (v: number) => {
    heap.push(v);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      swap(i, p);
      i = p;
    }
  };
  const pop = () => {
    const last = heap.pop()!;
    if (heap.length === 0) return;
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let m = i;
      if (l < heap.length && heap[l] < heap[m]) m = l;
      if (r < heap.length && heap[r] < heap[m]) m = r;
      if (m === i) break;
      swap(i, m);
      i = m;
    }
  };
  for (const s of scores) {
    push(s);
    if (heap.length > k) pop();
  }
  return heap[0];
}
`,
      approach:
        'Keep a min-heap holding the k largest scores seen so far. Push each score, and pop the smallest whenever the heap holds more than k. The top is then the k-th largest.',
      explanation:
        'Each push or pop on a heap of size k costs O(log k), and there are n of each at most. That beats sorting when k is much smaller than n. Quickselect is another option, O(n) on average.',
      time: 'O(n log k)',
      space: 'O(k)',
    },
  },
  {
    id: 'ds-code-extra-cable',
    topic: 'data-structures',
    level: 'senior',
    tags: ['graphs'],
    title: 'Find the extra cable',
    description: [
      {
        type: 'p',
        text: 'An office network of `n` computers, labeled 1 to `n`, was wired as a tree: every computer connected, with no loops. Then one extra cable was added, which created exactly one loop.',
      },
      {
        type: 'p',
        text: 'Write `extraCable(n, cables)` that returns a cable that can be removed to leave a tree again. Each cable is `[a, b]`. If several cables would work, return the one that appears last in the list.',
      },
    ],
    examples: [
      { input: 'n = 3, cables = [[1, 2], [1, 3], [2, 3]]', output: '[2, 3]' },
      {
        input: 'n = 5, cables = [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]',
        output: '[1, 4]',
        explanation:
          'The loop is 1–2–3–4–1, and [1, 4] is its last cable in the list.',
      },
    ],
    constraints: [
      '3 ≤ n ≤ 1000',
      'cables.length = n',
      'No cable is listed twice',
    ],
    functionName: 'extraCable',
    starter: {
      javascript: `/**
 * @param {number} n
 * @param {number[][]} cables
 * @return {number[]}
 */
function extraCable(n, cables) {
  // Your code here
  return [];
}
`,
      typescript: `function extraCable(n: number, cables: number[][]): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [
          3,
          [
            [1, 2],
            [1, 3],
            [2, 3],
          ],
        ],
        expected: [2, 3],
      },
      {
        args: [
          5,
          [
            [1, 2],
            [2, 3],
            [3, 4],
            [1, 4],
            [1, 5],
          ],
        ],
        expected: [1, 4],
      },
      {
        args: [
          4,
          [
            [1, 2],
            [2, 3],
            [3, 4],
            [4, 1],
          ],
        ],
        expected: [4, 1],
        hidden: true,
      },
      {
        args: [
          4,
          [
            [1, 2],
            [1, 3],
            [1, 4],
            [3, 4],
          ],
        ],
        expected: [3, 4],
        hidden: true,
      },
      {
        args: [
          5,
          [
            [2, 3],
            [5, 2],
            [1, 5],
            [4, 2],
            [4, 1],
          ],
        ],
        expected: [4, 1],
        hidden: true,
      },
      {
        args: [
          3,
          [
            [2, 3],
            [1, 2],
            [1, 3],
          ],
        ],
        expected: [1, 3],
        hidden: true,
      },
    ],
    hints: [
      'Add the cables one by one. Which cable is the first one that connects two computers that were already connected?',
      'You need a fast way to ask “are a and b already in the same group?” and to merge groups.',
      'Union-find does both in nearly O(1). The first cable whose ends share a root is the answer.',
    ],
    pattern: 'union-find',
    patternDistractors: ['top-k', 'sliding-window', 'binary-search'],
    complexityOptions: {
      time: ['O(n · α(n))', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function extraCable(n: number, cables: number[][]): number[] {
  const parent = Array.from({ length: n + 1 }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  for (const [a, b] of cables) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return [a, b];
    parent[ra] = rb;
  }
  return [];
}
`,
      approach:
        'Add cables in order with union-find. The first cable whose two ends already share a root closes the loop, so it is the one to remove.',
      explanation:
        'Only one loop exists, and the cable that closes it while adding in order is the loop’s last cable in the list, which is exactly what the rule asks for. Path compression keeps `find` nearly constant, written α(n).',
      time: 'O(n · α(n))',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-merge-server-logs',
    topic: 'data-structures',
    level: 'staff',
    tags: ['heaps', 'sorting-searching'],
    title: 'Merge sorted logs from many servers',
    description: [
      {
        type: 'p',
        text: 'Each server writes log timestamps in sorted order. To build one timeline, the logs of all k servers must be merged.',
      },
      {
        type: 'p',
        text: 'Write `mergeLogs(logs)` that takes an array of sorted arrays and returns one sorted array with every timestamp. Aim for O(N log k), where N is the total number of timestamps.',
      },
    ],
    examples: [
      {
        input: 'logs = [[1, 4, 5], [1, 3, 4], [2, 6]]',
        output: '[1, 1, 2, 3, 4, 4, 5, 6]',
      },
      { input: 'logs = []', output: '[]' },
    ],
    constraints: [
      '0 ≤ k ≤ 10⁴',
      '0 ≤ N ≤ 10⁵',
      'Each inner array is sorted ascending',
    ],
    functionName: 'mergeLogs',
    starter: {
      javascript: `/**
 * @param {number[][]} logs
 * @return {number[]}
 */
function mergeLogs(logs) {
  // Your code here
  return [];
}
`,
      typescript: `function mergeLogs(logs: number[][]): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      {
        args: [
          [
            [1, 4, 5],
            [1, 3, 4],
            [2, 6],
          ],
        ],
        expected: [1, 1, 2, 3, 4, 4, 5, 6],
      },
      { args: [[]], expected: [] },
      { args: [[[], []]], expected: [], hidden: true },
      { args: [[[5], [1], [3]]], expected: [1, 3, 5], hidden: true },
      { args: [[[1, 2, 3]]], expected: [1, 2, 3], hidden: true },
      { args: [[[2, 2], [1, 2], []]], expected: [1, 2, 2, 2], hidden: true },
    ],
    hints: [
      'The next timestamp in the output is always the smallest of the k current fronts.',
      'Finding the smallest of k values every step is O(k). A structure can do it in O(log k).',
      'Keep a min-heap of [value, server, position]. Pop the smallest, output it, and push that server’s next value.',
    ],
    pattern: 'top-k',
    patternDistractors: ['binary-search', 'union-find', 'sliding-window'],
    complexityOptions: {
      time: ['O(N log k)', 'O(N · k)', 'O(N log N)', 'O(k²)'],
      space: ['O(1)', 'O(k)', 'O(N · k)', 'O(k²)'],
    },
    solution: {
      typescript: `function mergeLogs(logs: number[][]): number[] {
  type Entry = [number, number, number];
  const heap: Entry[] = [];
  const less = (a: Entry, b: Entry) => a[0] < b[0];
  const push = (e: Entry) => {
    heap.push(e);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!less(heap[i], heap[p])) break;
      [heap[i], heap[p]] = [heap[p], heap[i]];
      i = p;
    }
  };
  const pop = (): Entry => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && less(heap[l], heap[m])) m = l;
        if (r < heap.length && less(heap[r], heap[m])) m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };
  logs.forEach((log, i) => {
    if (log.length > 0) push([log[0], i, 0]);
  });
  const out: number[] = [];
  while (heap.length > 0) {
    const [value, list, index] = pop();
    out.push(value);
    if (index + 1 < logs[list].length) push([logs[list][index + 1], list, index + 1]);
  }
  return out;
}
`,
      approach:
        'Put the first timestamp of each server in a min-heap. Repeatedly pop the smallest, add it to the output, and push the next timestamp from the same server.',
      explanation:
        'The heap never holds more than k entries, so each of the N pops and pushes costs O(log k). Space is O(k) for the heap, not counting the output. Concatenating and sorting is O(N log N), which is worse when k is much smaller than N.',
      time: 'O(N log k)',
      space: 'O(k)',
    },
  },
  {
    id: 'ds-code-running-median',
    topic: 'data-structures',
    level: 'staff',
    tags: ['heaps'],
    title: 'Running median latency',
    description: [
      {
        type: 'p',
        text: 'A monitoring tool shows the median request latency so far, updated after every request.',
      },
      {
        type: 'p',
        text: 'Write `runningMedians(latencies)` that returns an array where item i is the median of the first i + 1 latencies. For an even count, the median is the average of the two middle values. Each update should cost O(log n).',
      },
    ],
    examples: [
      {
        input: 'latencies = [5, 15, 1, 3]',
        output: '[5, 10, 5, 4]',
        explanation:
          'Sorted prefixes: [5], [5, 15], [1, 5, 15], [1, 3, 5, 15].',
      },
      { input: 'latencies = [2]', output: '[2]' },
    ],
    constraints: ['0 ≤ latencies.length ≤ 10⁵'],
    functionName: 'runningMedians',
    starter: {
      javascript: `/**
 * @param {number[]} latencies
 * @return {number[]}
 */
function runningMedians(latencies) {
  // Your code here
  return [];
}
`,
      typescript: `function runningMedians(latencies: number[]): number[] {
  // Your code here
  return [];
}
`,
    },
    tests: [
      { args: [[5, 15, 1, 3]], expected: [5, 10, 5, 4] },
      { args: [[2]], expected: [2] },
      { args: [[]], expected: [], hidden: true },
      { args: [[1, 2, 3, 4, 5]], expected: [1, 1.5, 2, 2.5, 3], hidden: true },
      { args: [[-1, -2, -3]], expected: [-1, -1.5, -2], hidden: true },
      { args: [[4, 4, 4, 1]], expected: [4, 4, 4, 4], hidden: true },
      {
        args: [[10, 1, 9, 2, 8]],
        expected: [10, 5.5, 9, 5.5, 8],
        hidden: true,
      },
    ],
    compare: 'float',
    hints: [
      'Re-sorting after every value is O(n log n) per update. You only need the middle.',
      'Split the values into a lower half and an upper half. The median sits at the edge between them.',
      'Keep the lower half in a max-heap and the upper half in a min-heap, with sizes that differ by at most one.',
    ],
    pattern: 'top-k',
    patternDistractors: ['binary-search', 'two-pointers', 'sliding-window'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n² log n)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function runningMedians(latencies: number[]): number[] {
  const makeHeap = (before: (a: number, b: number) => boolean) => {
    const h: number[] = [];
    return {
      size: () => h.length,
      top: () => h[0],
      push(v: number) {
        h.push(v);
        let i = h.length - 1;
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (!before(h[i], h[p])) break;
          [h[i], h[p]] = [h[p], h[i]];
          i = p;
        }
      },
      pop(): number {
        const top = h[0];
        const last = h.pop()!;
        if (h.length > 0) {
          h[0] = last;
          let i = 0;
          for (;;) {
            const l = 2 * i + 1;
            const r = l + 1;
            let m = i;
            if (l < h.length && before(h[l], h[m])) m = l;
            if (r < h.length && before(h[r], h[m])) m = r;
            if (m === i) break;
            [h[i], h[m]] = [h[m], h[i]];
            i = m;
          }
        }
        return top;
      },
    };
  };
  const lower = makeHeap((a, b) => a > b);
  const upper = makeHeap((a, b) => a < b);
  const out: number[] = [];
  for (const v of latencies) {
    if (lower.size() === 0 || v <= lower.top()) lower.push(v);
    else upper.push(v);
    if (lower.size() > upper.size() + 1) upper.push(lower.pop());
    else if (upper.size() > lower.size()) lower.push(upper.pop());
    out.push(lower.size() > upper.size() ? lower.top() : (lower.top() + upper.top()) / 2);
  }
  return out;
}
`,
      approach:
        'Keep the smaller half in a max-heap and the larger half in a min-heap. Add each value to the right half, then rebalance so the lower half has the same size or one more. The median is read from the tops.',
      explanation:
        'Every value in the lower heap is at most every value in the upper heap, so the two tops are the middle values. Each insert does a constant number of heap operations, O(log n) each, giving O(n log n) for the whole stream.',
      time: 'O(n log n)',
      space: 'O(n)',
    },
  },
  {
    id: 'ds-code-largest-billboard',
    topic: 'data-structures',
    level: 'staff',
    tags: ['stacks-queues', 'arrays-strings'],
    title: 'Largest billboard on a skyline',
    description: [
      {
        type: 'p',
        text: 'A row of buildings, each 1 unit wide, has the given heights. A rectangular billboard must be painted flat across the faces of neighboring buildings, so it can be no taller than the shortest building it covers.',
      },
      {
        type: 'p',
        text: 'Write `largestBillboard(heights)` that returns the largest billboard area possible.',
      },
    ],
    examples: [
      {
        input: 'heights = [2, 1, 5, 6, 2, 3]',
        output: '10',
        explanation: 'Height 5 across the buildings of height 5 and 6.',
      },
      { input: 'heights = [2, 4]', output: '4' },
    ],
    constraints: ['0 ≤ heights.length ≤ 10⁵', '0 ≤ heights[i] ≤ 10⁴'],
    functionName: 'largestBillboard',
    starter: {
      javascript: `/**
 * @param {number[]} heights
 * @return {number}
 */
function largestBillboard(heights) {
  // Your code here
  return 0;
}
`,
      typescript: `function largestBillboard(heights: number[]): number {
  // Your code here
  return 0;
}
`,
    },
    tests: [
      { args: [[2, 1, 5, 6, 2, 3]], expected: 10 },
      { args: [[2, 4]], expected: 4 },
      { args: [[]], expected: 0, hidden: true },
      { args: [[6]], expected: 6, hidden: true },
      { args: [[1, 1, 1, 1]], expected: 4, hidden: true },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 6, hidden: true },
      { args: [[2, 1, 2]], expected: 3, hidden: true },
      { args: [[1, 2, 3, 4, 5]], expected: 9, hidden: true },
    ],
    hints: [
      'For each building, the widest billboard at exactly its height stretches until a shorter building on each side.',
      'Finding those shorter neighbors one by one is O(n²). Can you find them all in one pass?',
      'Keep a stack of indexes with rising heights. When a shorter building arrives, pop: the popped building’s billboard ends here, and starts just after the new stack top.',
    ],
    pattern: 'stack',
    patternDistractors: ['two-pointers', 'binary-search', 'sliding-window'],
    complexityOptions: {
      time: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
      space: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    },
    solution: {
      typescript: `function largestBillboard(heights: number[]): number {
  const stack: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (stack.length > 0 && heights[stack[stack.length - 1]] >= h) {
      const height = heights[stack.pop()!];
      const left = stack.length > 0 ? stack[stack.length - 1] + 1 : 0;
      best = Math.max(best, height * (i - left));
    }
    stack.push(i);
  }
  return best;
}
`,
      approach:
        'Scan left to right with a stack of indexes whose heights rise. When a building is not taller than the top, pop it: its billboard spans from just after the new top to just before the current index. A height-0 sentinel at the end flushes the stack.',
      explanation:
        'Each index is pushed and popped once, so the scan is linear. When a bar is popped, the current index is the first shorter bar to its right, and the bar below it on the stack is the nearest shorter bar to its left, which fixes the widest billboard at that height.',
      time: 'O(n)',
      space: 'O(n)',
    },
  },
]);
