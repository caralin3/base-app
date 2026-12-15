import { defineNotes } from '../define';

/**
 * One note per problem-solving pattern. Binary search lives with the
 * algorithms notes.
 */
export const patternNotes = defineNotes([
  {
    tag: 'pattern:hash-map',
    title: 'Pattern: hash map lookup',
    body: [
      {
        type: 'p',
        text: 'When a brute-force solution compares every item with every other item, ask what you are really looking for each time. If it is “have I seen this before?” or “where is the value that completes this one?”, store what you have seen in a map or set and look it up in O(1) on average.',
      },
      {
        type: 'p',
        text: 'Typical signals: duplicates, counting frequencies, grouping by a key, or finding a pair that adds up to a target in unsorted data. The trade is O(n) extra memory for turning O(n²) into O(n).',
      },
    ],
    keyPoints: [
      'Use it to replace an inner loop with an O(1) lookup.',
      'Count with a map, test membership with a set.',
      'It costs O(n) memory; sorting plus two pointers may avoid that.',
    ],
    relatedItemIds: [
      'ds-code-first-repeat',
      'ds-code-top-tags',
      'ds-hash-lookup-average',
    ],
  },
  {
    tag: 'pattern:two-pointers',
    title: 'Pattern: two pointers',
    body: [
      {
        type: 'p',
        text: 'Two indexes move through the data together, each step ruling out some possibilities. Opposite ends moving inward work on sorted arrays (pair sums) and symmetric checks (palindromes). A fast and a slow pointer on the same list find middles and cycles. Two pointers over two sorted lists merge them or sweep events in time order.',
      },
      {
        type: 'p',
        text: 'The key question is which pointer to move. In a sorted pair sum, a sum that is too small can only grow by moving the left pointer, so each step is forced and the whole scan is O(n) with O(1) memory.',
      },
    ],
    keyPoints: [
      'Signals: sorted input, pairs, palindromes, merging, linked-list middles.',
      'Every step must safely discard at least one candidate.',
      'Usually O(n) time and O(1) extra space.',
    ],
    relatedItemIds: [
      'ds-code-pair-for-budget',
      'al-pseudo-pair-sum',
      'al-code-clean-palindrome',
      'ds-code-list-middle',
      'al-code-rooms-needed',
    ],
  },
  {
    tag: 'pattern:sliding-window',
    title: 'Pattern: sliding window',
    body: [
      {
        type: 'p',
        text: 'For questions about contiguous runs (the longest, the shortest, or the best sum of k in a row), keep a window `[start, end]` and slide it instead of recomputing every subarray. Add the element entering on the right, remove the one leaving on the left, and update the answer.',
      },
      {
        type: 'p',
        text: 'Fixed-size windows move both ends together. Variable-size windows grow the right end and shrink the left end only when a condition breaks, such as a repeated character. Because each end only moves forward, the total work is O(n).',
      },
    ],
    keyPoints: [
      'Signals: “contiguous”, “substring”, “subarray”, “k in a row”.',
      'Update the window state incrementally as elements enter and leave.',
      'Both ends only move forward, so the scan is O(n).',
    ],
    relatedItemIds: ['al-pseudo-max-window-sum', 'al-code-longest-fresh-run'],
  },
  {
    tag: 'pattern:stack',
    title: 'Pattern: stack',
    body: [
      {
        type: 'p',
        text: 'Use a stack when the most recent unfinished thing is the one that matters next: matching brackets, parsing nested expressions, undo, or simulating recursion. Storing indexes instead of values lets you report positions or distances.',
      },
      {
        type: 'p',
        text: 'A monotonic stack keeps values in sorted order by popping anything a new value beats. Every popped item has just found its next greater (or smaller) element. Each item is pushed and popped once, so the scan is O(n) despite the inner loop.',
      },
    ],
    keyPoints: [
      'Signals: nesting, matching pairs, “next greater element”.',
      'Push indexes when you need positions or distances.',
      'Monotonic stacks turn O(n²) scans into O(n).',
    ],
    relatedItemIds: [
      'ds-code-first-unmatched-bracket',
      'ds-code-days-until-higher',
      'ds-card-monotonic-stack',
    ],
  },
  {
    tag: 'pattern:bfs',
    title: 'Pattern: breadth-first search',
    body: [
      {
        type: 'p',
        text: 'BFS explores in rings: first the start, then everything one step away, then two steps, and so on, using a queue. That makes it the tool for the fewest moves, the fewest edges, or anything level by level, like the levels of a tree.',
      },
      {
        type: 'p',
        text: 'Mark nodes as visited when you enqueue them, not when you dequeue them, so a node is never queued twice. To process one level at a time, read the queue’s length at the start of each round.',
      },
    ],
    keyPoints: [
      'Signals: shortest path in an unweighted graph, minimum steps, level order.',
      'Use a queue and mark nodes visited when queued.',
      'O(V + E) time; memory up to the widest level.',
    ],
    relatedItemIds: [
      'ds-pseudo-bfs',
      'ds-code-level-counts',
      'al-card-bfs-shortest-path',
    ],
  },
  {
    tag: 'pattern:dfs',
    title: 'Pattern: depth-first search',
    body: [
      {
        type: 'p',
        text: 'DFS follows one path as far as it goes, then backs up. It is natural for trees (depths, paths, subtree sums), connected regions in grids, and cycle detection. Write it recursively when the depth is small, or with an explicit stack when it could be large.',
      },
      {
        type: 'p',
        text: 'For trees, think about what each call should return to its parent: a depth, a sum, or whether a subtree is valid. For graphs and grids, keep a visited set so cycles do not loop forever.',
      },
    ],
    keyPoints: [
      'Signals: explore everything reachable, count regions, tree paths.',
      'Recursion depth equals path length; use a stack for deep inputs.',
      'O(V + E) time; track visited nodes in graphs.',
    ],
    relatedItemIds: [
      'ds-pseudo-dfs',
      'ds-code-tree-depth',
      'al-code-count-regions',
    ],
  },
  {
    tag: 'pattern:dynamic-programming',
    title: 'Pattern: dynamic programming',
    body: [
      {
        type: 'p',
        text: 'Use dynamic programming when a problem breaks into subproblems that repeat, and the best answer is built from best answers to smaller ones. Instead of solving the same subproblem many times, solve each once and store it.',
      },
      {
        type: 'list',
        items: [
          'Define the state: what one subproblem depends on (an index, a remaining amount, two prefixes).',
          'Write the recurrence: how a state is built from smaller states.',
          'Set base cases, then fill states in an order where dependencies come first, or memoize a recursion.',
          'Cost = number of states × work per state; then see if you can keep fewer rows.',
        ],
      },
    ],
    keyPoints: [
      'Signals: “minimum/maximum”, “number of ways”, choices that affect later choices.',
      'State, recurrence, base case, order.',
      'Memoization and tabulation give the same complexity.',
    ],
    relatedItemIds: [
      'al-recognize-dp',
      'al-card-memo-vs-table',
      'al-code-fewest-coins',
      'al-code-shared-steps',
      'al-pseudo-knapsack',
      'al-pseudo-lis',
    ],
  },
  {
    tag: 'pattern:backtracking',
    title: 'Pattern: backtracking',
    body: [
      {
        type: 'p',
        text: 'Backtracking builds a solution one choice at a time and explores every option, undoing each choice before trying the next: choose, recurse, un-choose. It fits problems that ask for all combinations, subsets or permutations, or any arrangement that satisfies constraints, like placing queens or filling a sudoku.',
      },
      {
        type: 'p',
        text: 'The output itself is often exponential, so the goal is to avoid useless work. Prune branches that cannot succeed (sorting helps: once an item is too big, every later one is too) and start each level after the last item chosen to avoid duplicate sets.',
      },
    ],
    keyPoints: [
      'Signals: “all combinations”, “every arrangement”, constraint puzzles.',
      'Choose, recurse, undo; copy the current choice when you record it.',
      'Prune early; runtime is usually exponential.',
    ],
    relatedItemIds: ['al-pseudo-subsets', 'al-code-budget-combos'],
  },
  {
    tag: 'pattern:top-k',
    title: 'Pattern: heap and top-K',
    body: [
      {
        type: 'p',
        text: 'When you need the k largest, smallest, most frequent or closest items, you rarely need to sort everything. Keep a heap of size k: for the k largest, a min-heap whose root is the weakest item kept, which each new item must beat to get in.',
      },
      {
        type: 'p',
        text: 'This takes O(n log k) time and O(k) memory, and works on streams. Heaps also merge k sorted lists (keep the head of each list) and schedule work by priority.',
      },
    ],
    keyPoints: [
      'Signals: “top k”, “k closest”, “k most frequent”, merging sorted lists.',
      'Size-k min-heap for the k largest, and vice versa.',
      'O(n log k), better than sorting when k is small.',
    ],
    relatedItemIds: [
      'ds-top-k-stream',
      'ds-code-top-tags',
      'ds-pseudo-heap-push',
    ],
  },
  {
    tag: 'pattern:topological-sort',
    title: 'Pattern: topological sort',
    body: [
      {
        type: 'p',
        text: 'When items depend on other items (tasks, courses, packages, build steps), a topological order lists each one after everything it depends on. It exists only if the dependencies have no cycle, so the same algorithm answers “can this all be done?”.',
      },
      {
        type: 'p',
        text: 'Kahn’s algorithm counts each node’s incoming edges, starts with the nodes at zero, and lowers counts as nodes are placed. A DFS that adds a node after all of its descendants, then reverses the list, also works.',
      },
    ],
    keyPoints: [
      'Signals: prerequisites, dependency order, build or install order.',
      'Kahn’s algorithm: repeatedly take nodes with no remaining dependencies.',
      'If not every node is placed, there is a cycle.',
    ],
    relatedItemIds: [
      'al-pseudo-topo-sort',
      'ds-code-can-finish',
      'al-card-topo-uses',
    ],
  },
  {
    tag: 'pattern:union-find',
    title: 'Pattern: union-find',
    body: [
      {
        type: 'p',
        text: 'Union-find (disjoint set union) tracks which items belong to the same group as connections arrive. `find` returns a group’s representative, and `union` merges two groups. With path compression and union by size, both are effectively O(1).',
      },
      {
        type: 'p',
        text: 'It answers connectivity questions without building or traversing the whole graph: counting groups, checking whether an edge would create a cycle (the core of Kruskal’s minimum spanning tree), and merging accounts that share an email.',
      },
    ],
    keyPoints: [
      'Signals: “are these connected?”, grouping, edges arriving over time.',
      'Path compression plus union by size or rank.',
      'An edge whose ends share a root would close a cycle.',
    ],
    relatedItemIds: [
      'ds-pseudo-union-find',
      'ds-code-group-count',
      'al-card-union-find',
    ],
  },
  {
    tag: 'pattern:divide-and-conquer',
    title: 'Pattern: divide and conquer',
    body: [
      {
        type: 'p',
        text: 'Split the problem into independent parts, solve each recursively, and combine the results. Merge sort splits in half and merges; quicksort partitions around a pivot and sorts each side. When the combine step is linear and the split is even, the total is O(n log n).',
      },
      {
        type: 'p',
        text: 'The combine step can carry extra work for free. Counting out-of-order pairs piggybacks on merging: when an item from the right half is placed before the rest of the left half, it forms a pair with each of them.',
      },
    ],
    keyPoints: [
      'Split, solve recursively, combine.',
      'Even splits with linear combining give O(n log n).',
      'Look for answers that can be assembled during the combine step.',
    ],
    relatedItemIds: [
      'al-pseudo-merge-sort',
      'al-pseudo-quicksort',
      'al-code-out-of-order-pairs',
    ],
  },
  {
    tag: 'pattern:shortest-path',
    title: 'Pattern: shortest paths',
    body: [
      {
        type: 'p',
        text: 'Pick the algorithm by the edge weights. Unweighted or all equal: BFS. Non-negative weights: Dijkstra with a min-heap, O((V + E) log V). Negative weights: Bellman-Ford, O(V · E), which also detects negative cycles. Every pair in a small graph: Floyd-Warshall, O(V³).',
      },
      {
        type: 'p',
        text: 'Dijkstra settles the cheapest unsettled node each round; with non-negative weights nothing found later can beat it. Push a new heap entry whenever a distance improves and skip stale entries when they come out.',
      },
    ],
    keyPoints: [
      'Signals: cheapest, fastest or shortest route with weights.',
      'BFS for unweighted, Dijkstra for non-negative, Bellman-Ford for negative.',
      'Skip stale heap entries instead of decreasing keys.',
    ],
    relatedItemIds: [
      'al-pseudo-dijkstra',
      'al-code-cheapest-route',
      'al-dijkstra-negative',
    ],
  },
  {
    tag: 'pattern:design',
    title: 'Pattern: data structure design',
    body: [
      {
        type: 'p',
        text: 'Design questions ask for a structure with specific operations at specific costs, such as an LRU cache with O(1) `get` and `put`. Start from the operations: list each one and the cost it needs, then pick structures that each make one operation cheap, and combine them.',
      },
      {
        type: 'p',
        text: 'A hash map gives O(1) lookup by key; a doubly linked list gives O(1) reordering and removal at a known node; a heap gives the minimum or maximum; a sorted structure gives ordered iteration. Keep the structures in sync on every operation, and talk through edge cases such as updating an existing key or a capacity of one.',
      },
    ],
    keyPoints: [
      'List the operations and their required costs first.',
      'Combine structures, each covering one operation.',
      'Keep every structure updated on every operation.',
    ],
    relatedItemIds: ['ds-pseudo-lru-cache', 'ds-code-recent-cache'],
  },
]);
