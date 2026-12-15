import { defineFlashcards } from '../define';

export const algorithmsFlashcards = defineFlashcards([
  {
    id: 'al-card-stable-sort',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    front: 'What makes a sorting algorithm stable?',
    back: 'Items that compare as equal keep their original relative order. That matters when you sort by one key after another, such as by name and then by team.',
  },
  {
    id: 'al-card-bfs-shortest-path',
    topic: 'algorithms',
    level: 'mid',
    tags: ['graphs'],
    front: 'Why does BFS find the shortest path in an unweighted graph?',
    back: 'It visits nodes in order of distance from the start: every node one edge away, then two, and so on. The first time it reaches a node is therefore along a path with the fewest edges.',
  },
  {
    id: 'al-card-log-n',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['big-o'],
    front: 'What does O(log n) mean in everyday terms?',
    back: 'The work grows by a fixed step each time the input doubles. Halving a million items takes about 20 steps; a billion takes about 30. It usually means the algorithm throws away a constant fraction of the data at each step, as binary search does.',
  },
  {
    id: 'al-card-memo-vs-table',
    topic: 'algorithms',
    level: 'mid',
    tags: ['pattern:dynamic-programming'],
    front: 'Memoization vs. tabulation: how do they differ?',
    back: 'Memoization keeps the natural recursion and caches each result, computing only the states actually reached. Tabulation fills a table bottom-up in an order where every dependency is ready, avoiding deep recursion and often allowing you to keep only the last row. Both give the same complexity.',
  },
  {
    id: 'al-card-topo-uses',
    topic: 'algorithms',
    level: 'senior',
    tags: ['graphs', 'pattern:topological-sort'],
    front: 'What problems does topological sorting solve?',
    back: 'Ordering tasks so each comes after everything it depends on: build systems, package installs, course prerequisites, spreadsheet recalculation, database migrations. It only exists for a directed acyclic graph, so the same algorithm also detects cycles.',
  },
  {
    id: 'al-card-union-find',
    topic: 'algorithms',
    level: 'senior',
    tags: ['graphs', 'pattern:union-find'],
    front: 'Which two tricks make union-find nearly O(1) per operation?',
    back: 'Path compression: while finding a root, point every visited node straight at it. Union by rank (or size): attach the shorter tree under the taller one. Together, operations cost O(α(n)), the inverse Ackermann function, which is under 5 for any real input.',
  },
  {
    id: 'al-card-reservoir-sampling',
    topic: 'algorithms',
    level: 'staff',
    tags: ['arrays-strings'],
    front:
      'How do you pick k items uniformly at random from a stream of unknown length in one pass?',
    back: 'Reservoir sampling: keep the first k items. For the i-th item after that (1-based), pick a random number from 1 to i; if it is ≤ k, replace that slot. Every item ends up in the sample with probability k/n, using O(k) memory.',
  },
  {
    id: 'al-card-constants-matter',
    topic: 'algorithms',
    level: 'staff',
    tags: ['big-o', 'arrays-strings'],
    front:
      'When can an O(n log n) or O(n²) approach beat a “better” one in practice?',
    back: 'When n is small or memory access dominates. Contiguous arrays use CPU caches well; pointer-heavy structures (linked lists, trees, hash tables with chaining) miss the cache often. That is why sorts switch to insertion sort for small slices and a linear scan can beat a hash lookup for a dozen items. Measure.',
  },
]);
