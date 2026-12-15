import { defineMcqs } from '../define';

export const algorithmsMcqs = defineMcqs([
  {
    id: 'al-binary-search-steps',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    prompt:
      'About how many comparisons does binary search need, at most, on a sorted array of 1,000,000 items?',
    choices: [
      {
        id: 'a',
        text: '20',
        explanation: '2^20 is about a million, so about 20 halvings.',
      },
      {
        id: 'b',
        text: '1,000',
        explanation: 'That is the square root of n, not log n.',
      },
      {
        id: 'c',
        text: '500,000',
        explanation: 'That is the average for a linear scan.',
      },
      {
        id: 'd',
        text: '6',
        explanation: 'That is log base 10, but each step halves the range.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Each comparison halves the remaining range, so the count is about log₂(n). Since 2^20 ≈ 1,048,576, a million items need about 20 comparisons.',
    hint: 'How many times can you halve a million before one item is left?',
  },
  {
    id: 'al-doubling-outer-loop',
    topic: 'algorithms',
    level: 'mid',
    tags: ['big-o'],
    prompt: 'What is the time complexity of this code?',
    code: 'for (let i = 1; i < n; i *= 2) {\n  for (let j = 0; j < n; j++) {\n    work();\n  }\n}',
    choices: [
      {
        id: 'a',
        text: 'O(n²)',
        explanation: 'The outer loop does not run n times; `i` doubles.',
      },
      {
        id: 'b',
        text: 'O(n log n)',
        explanation: 'log n outer passes, each doing n work.',
      },
      {
        id: 'c',
        text: 'O(log n)',
        explanation:
          'That ignores the inner loop, which runs n times per pass.',
      },
      {
        id: 'd',
        text: 'O(n)',
        explanation:
          'The inner loop alone is O(n), and it runs more than once.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Because `i` doubles, the outer loop runs about log₂(n) times. The inner loop runs n times on every pass, so the total is n · log n.',
    hint: 'Count the outer passes separately from the work done in each one.',
  },
  {
    id: 'al-nested-loops',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['big-o'],
    prompt: 'What is the time complexity of this function?',
    code: 'function hasPairWithSum(a, target) {\n  for (let i = 0; i < a.length; i++) {\n    for (let j = i + 1; j < a.length; j++) {\n      if (a[i] + a[j] === target) return true;\n    }\n  }\n  return false;\n}',
    choices: [
      {
        id: 'a',
        text: 'O(n)',
        explanation: 'That would need a single pass, for example with a set.',
      },
      {
        id: 'b',
        text: 'O(n log n)',
        explanation: 'Nothing is halved or sorted here.',
      },
      {
        id: 'c',
        text: 'O(n²)',
        explanation:
          'About n²/2 pairs are checked in the worst case; constants are dropped.',
      },
      {
        id: 'd',
        text: 'O(2ⁿ)',
        explanation: 'It checks pairs, not every subset.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'The inner loop runs n − 1, then n − 2, … times, which adds up to n(n − 1)/2. Big-O keeps the fastest-growing term and drops constants. The early `return` helps only in good cases; the worst case still checks every pair.',
    hint: 'Count how many pairs (i, j) the loops can visit when no pair matches.',
  },
  {
    id: 'al-binary-search-needs-sorted',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    prompt:
      'What must be true of an array before you can binary search it for a value?',
    choices: [
      {
        id: 'a',
        text: 'It is sorted by the value you search for',
        explanation:
          'Each comparison then tells you which half cannot contain the target.',
      },
      {
        id: 'b',
        text: 'Its length is a power of two, so halves are equal',
        explanation: 'Any length works; the midpoint is rounded.',
      },
      {
        id: 'c',
        text: 'It has no duplicate values anywhere in it',
        explanation: 'Duplicates are fine; you may just find any one of them.',
      },
      {
        id: 'd',
        text: 'It holds only numbers, not strings or objects',
        explanation: 'Anything you can compare consistently works.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Binary search throws away half of the range after each comparison. That is only safe if everything left of the midpoint is smaller and everything right of it is larger. More generally, it works on any yes/no condition that flips once across the range.',
    hint: 'After comparing with the middle element, how do you know which half to drop?',
  },
  {
    id: 'al-greedy-coins',
    topic: 'algorithms',
    level: 'mid',
    tags: ['greedy'],
    prompt:
      'Coins are worth 1, 3 and 4. A greedy algorithm always takes the largest coin that fits. How many coins does it use for 6, and what is the minimum?',
    choices: [
      {
        id: 'a',
        text: 'Greedy uses 3 (4 + 1 + 1); the minimum is 2 (3 + 3)',
        explanation: 'Taking the 4 first leaves 2, which only 1s can fill.',
      },
      {
        id: 'b',
        text: 'Both use 2 coins (3 + 3), since greedy skips the 4',
        explanation:
          'Greedy takes the 4 first because it fits, and cannot reach 6 with one more coin.',
      },
      {
        id: 'c',
        text: 'Both use 3 coins (4 + 1 + 1); no 2-coin sum makes 6',
        explanation: '3 + 3 makes 6 with 2 coins.',
      },
      {
        id: 'd',
        text: 'Greedy uses 2 coins (3 + 3); the minimum is 3 (4 + 1 + 1)',
        explanation:
          'Greedy can never beat the true minimum, and it takes the 4 first.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Greedy works for some coin systems (like 1, 5, 10, 25) but not in general. Here the locally best choice, 4, blocks the better answer. Dynamic programming finds the true minimum by trying every last coin for every amount up to 6.',
    hint: 'Work out the greedy answer by hand, then look for a better split of 6.',
  },
  {
    id: 'al-merge-vs-quick',
    topic: 'algorithms',
    level: 'mid',
    tags: ['sorting-searching', 'big-o'],
    prompt: 'Which sorting algorithm is O(n log n) even in the worst case?',
    choices: [
      {
        id: 'a',
        text: 'Merge sort',
        explanation:
          'It always splits in half, so there are log n levels of O(n) merging.',
      },
      {
        id: 'b',
        text: 'Quicksort with the first element as pivot',
        explanation: 'Already-sorted input makes every split lopsided: O(n²).',
      },
      {
        id: 'c',
        text: 'Insertion sort',
        explanation:
          'O(n²) in the worst case, though great on nearly sorted data.',
      },
      { id: 'd', text: 'Bubble sort', explanation: 'O(n²) in the worst case.' },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Merge sort’s split does not depend on the data, so it is always O(n log n), at the cost of O(n) extra memory. Quicksort is usually faster in practice and sorts in place, but a bad pivot sequence makes it quadratic; random pivots make that very unlikely.',
    hint: 'Which algorithm splits the input the same way no matter what the values are?',
  },
  {
    id: 'al-dijkstra-negative',
    topic: 'algorithms',
    level: 'senior',
    tags: ['graphs', 'pattern:shortest-path'],
    prompt:
      'A route graph has some negative edge weights (rebates), but no negative cycles. Which algorithm finds correct shortest paths from one source?',
    choices: [
      {
        id: 'a',
        text: 'Bellman-Ford',
        explanation:
          'It relaxes every edge V − 1 times, which handles negative weights and detects negative cycles.',
      },
      {
        id: 'b',
        text: 'Dijkstra’s algorithm',
        explanation:
          'It finalizes a node when first popped, which a later negative edge can prove wrong.',
      },
      {
        id: 'c',
        text: 'Breadth-first search',
        explanation: 'BFS counts edges and ignores weights.',
      },
      {
        id: 'd',
        text: 'Prim’s algorithm',
        explanation: 'Prim builds a minimum spanning tree, not shortest paths.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Dijkstra’s greedy step assumes a path can only get longer as it is extended, which fails with negative edges. Bellman-Ford is slower, O(V·E), but makes no such assumption. If one more round still improves a distance, the graph has a negative cycle.',
    hint: 'Which algorithm’s greedy step assumes extending a path never makes it shorter?',
  },
  {
    id: 'al-amortized-append',
    topic: 'algorithms',
    level: 'senior',
    tags: ['big-o', 'arrays-strings'],
    prompt:
      'A dynamic array doubles its capacity when full, copying every element. What is the amortized cost of one append?',
    choices: [
      {
        id: 'a',
        text: 'O(1)',
        explanation:
          'Copies of 1, 2, 4, … elements add up to less than 2n over n appends.',
      },
      {
        id: 'b',
        text: 'O(log n)',
        explanation:
          'There are log n resizes, but their costs add up to O(n) in total.',
      },
      {
        id: 'c',
        text: 'O(n)',
        explanation: 'That is the cost of a single resize, not the average.',
      },
      {
        id: 'd',
        text: 'O(n log n)',
        explanation: 'That overcounts the total copying work.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Most appends just write into spare space. A resize copies everything, but each resize doubles the space, so copies total 1 + 2 + 4 + … + n < 2n. Spread over n appends, that is constant work each. Growing by a fixed amount (say +10) instead would make appends O(n) amortized.',
    hint: 'Add up the cost of every copy over n appends, then divide by n.',
  },
  {
    id: 'al-recognize-dp',
    topic: 'algorithms',
    level: 'senior',
    tags: ['pattern:dynamic-programming', 'big-o'],
    prompt:
      'A brute-force recursion solves the same subproblems over and over, and the best answer is built from best answers to smaller subproblems. What should you try?',
    choices: [
      {
        id: 'a',
        text: 'Dynamic programming: memoize or tabulate subproblem answers',
        explanation:
          'Each distinct subproblem is solved once, turning exponential time into polynomial.',
      },
      {
        id: 'b',
        text: 'A greedy choice at each step, taking the locally best option',
        explanation: 'Greedy works only when a local choice is provably safe.',
      },
      {
        id: 'c',
        text: 'Binary search on the answer, testing each guess for feasibility',
        explanation:
          'That needs a monotonic yes/no test, which is not described.',
      },
      {
        id: 'd',
        text: 'Sort the input first so the recursion can prune branches',
        explanation:
          'Sorting may help pruning, but it does not remove repeated work.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Overlapping subproblems plus optimal substructure is the signature of dynamic programming. Define the state (what the subproblem depends on), write the recurrence, and either cache the recursion or fill a table in order. The cost becomes the number of states times the work per state.',
    hint: 'Repeated work plus answers built from smaller answers points to one family of techniques.',
  },
  {
    id: 'al-external-sort',
    topic: 'algorithms',
    level: 'staff',
    tags: ['sorting-searching'],
    prompt:
      'You must sort a 500 GB log file on a machine with 16 GB of RAM. What is the standard approach?',
    choices: [
      {
        id: 'a',
        text: 'External merge sort: sort chunks in memory, then k-way merge them',
        explanation:
          'Sort chunks that fit in memory, write each out as a run, then merge the runs. Disk is read and written sequentially in a few passes.',
      },
      {
        id: 'b',
        text: 'Memory-map the whole file and quicksort it in place',
        explanation:
          'It does not fit in RAM; the OS would page heavily on every partition step.',
      },
      {
        id: 'c',
        text: 'Binary-insert each line into a sorted output file on disk',
        explanation: 'Every insert would rewrite large parts of the file.',
      },
      {
        id: 'd',
        text: 'Split the file into 16 GB parts, sort each, and concatenate them',
        explanation:
          'Each part is sorted, but concatenating them does not sort the whole; the parts need merging.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'When data is larger than memory, disk access patterns dominate. Sort roughly 16 GB chunks in memory to make about 32 sorted runs, then merge them with a min-heap holding the head of each run. Each byte is read and written about twice. The same idea underlies database sorts and MapReduce shuffles.',
    hint: 'Sort what fits in memory, then think about how sorted pieces combine.',
  },
  {
    id: 'al-hyperloglog',
    topic: 'algorithms',
    level: 'staff',
    tags: ['hash-tables', 'system-design'],
    prompt:
      'You need daily unique-visitor counts for 50,000 pages, with billions of events, within about 2% accuracy, using little memory. What fits?',
    choices: [
      {
        id: 'a',
        text: 'A HyperLogLog sketch per page',
        explanation:
          'A few kilobytes per page estimate distinct counts within a couple of percent, and sketches can be merged.',
      },
      {
        id: 'b',
        text: 'A hash set of visitor ids per page',
        explanation: 'Exact, but memory grows with every unique visitor.',
      },
      {
        id: 'c',
        text: 'A counter incremented on each event',
        explanation: 'That counts visits, not unique visitors.',
      },
      {
        id: 'd',
        text: 'Sort all events nightly and count runs',
        explanation: 'Exact, but heavy, and only available the next day.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'HyperLogLog hashes each id and tracks the longest run of leading zeros seen in many buckets; rare patterns imply many distinct values. Memory is fixed regardless of volume, and sketches merge, so per-hour sketches combine into daily or weekly counts. Use exact sets only where exact numbers are required.',
    hint: 'Exact answers are not required. Look for a fixed-size structure built for distinct counts.',
  },
  {
    id: 'al-np-hard-routing',
    topic: 'algorithms',
    level: 'staff',
    tags: ['greedy', 'graphs'],
    prompt:
      'A delivery company wants the optimal route for each of 300 vans, visiting 80 stops each, recomputed every morning. What is the realistic approach?',
    choices: [
      {
        id: 'a',
        text: 'Heuristics or a solver with a time limit, checked against a lower bound',
        explanation:
          'Good routes in minutes beat perfect routes that never finish.',
      },
      {
        id: 'b',
        text: 'Try every ordering of stops for each van, in parallel on a cluster',
        explanation: '80! orderings is far beyond any computer.',
      },
      {
        id: 'c',
        text: 'Run Dijkstra’s algorithm once per van from the depot to each stop',
        explanation:
          'Dijkstra finds paths between points, not the best visiting order.',
      },
      {
        id: 'd',
        text: 'Sort stops by distance from the depot and visit them in that order',
        explanation:
          'Simple, but often far from good; it ignores stops near each other.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Vehicle routing is NP-hard, so no known algorithm finds guaranteed optimal routes at this size quickly. Production systems combine construction heuristics (nearest neighbor, savings) with local search (2-opt, swaps) or a solver, stop at a time budget, and compare against bounds to know how much better is even possible.',
    hint: 'How many orderings of 80 stops are there?',
  },
  {
    id: 'al-drop-constants',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['big-o'],
    prompt: 'An algorithm does `3n² + 100n + 5` steps. What is its Big-O?',
    choices: [
      {
        id: 'a',
        text: 'O(n²)',
        explanation: 'The fastest-growing term wins, and constants drop.',
      },
      {
        id: 'b',
        text: 'O(3n²)',
        explanation: 'Constant factors are dropped in Big-O.',
      },
      {
        id: 'c',
        text: 'O(n)',
        explanation: 'For large n the squared term dominates.',
      },
      {
        id: 'd',
        text: 'O(n² + n)',
        explanation: 'Lower-order terms are dropped too.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Big-O describes growth as n gets large, so it keeps only the dominant term and drops constant factors. At n = 1,000 the n² term is 3,000,000 steps, while 100n is only 100,000.',
    hint: 'Which term matters most when n is a million?',
  },
  {
    id: 'al-js-default-sort',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching', 'javascript'],
    prompt: 'What does this log?',
    code: 'console.log([10, 9, 1, 100].sort());',
    choices: [
      {
        id: 'a',
        text: '`[1, 9, 10, 100]`',
        explanation: 'That needs a numeric compare function.',
      },
      {
        id: 'b',
        text: '`[1, 10, 100, 9]`',
        explanation: 'The default sort compares values as strings.',
      },
      {
        id: 'c',
        text: '`[100, 10, 9, 1]`',
        explanation: 'The default order is ascending, not descending.',
      },
      {
        id: 'd',
        text: '`[10, 9, 1, 100]`',
        explanation: '`sort` does reorder the array, in place.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Without a compare function, `Array.prototype.sort` converts values to strings and compares them in code-unit order, so "10" comes before "9". Use `.sort((a, b) => a - b)` for numbers.',
    hint: 'What type does the default sort compare?',
  },
  {
    id: 'al-insertion-sort-best',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching', 'big-o'],
    prompt:
      'Insertion sort is given an array that is already sorted. How long does it take?',
    choices: [
      {
        id: 'a',
        text: 'O(n)',
        explanation:
          'Each item is compared once with its neighbor and stays put.',
      },
      {
        id: 'b',
        text: 'O(n log n)',
        explanation: 'Insertion sort does no halving.',
      },
      {
        id: 'c',
        text: 'O(n²)',
        explanation: 'That is its worst case, on reversed input.',
      },
      {
        id: 'd',
        text: 'O(1)',
        explanation: 'It still has to look at every item once.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Insertion sort shifts each item left past larger ones. On sorted input nothing is larger, so each item costs one comparison. That is why it is fast on nearly sorted data, and why hybrid sorts such as Timsort use it for small runs.',
    hint: 'How far does each item move when the input is already in order?',
  },
  {
    id: 'al-linear-search-worst',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    prompt:
      'You search an unsorted list of n names one by one. In the worst case, how many names do you check?',
    choices: [
      {
        id: 'a',
        text: '1',
        explanation: 'That is the best case, when the first name matches.',
      },
      {
        id: 'b',
        text: 'n / 2',
        explanation: 'That is the average when the name is present.',
      },
      {
        id: 'c',
        text: 'n',
        explanation: 'The name is last, or missing.',
      },
      {
        id: 'd',
        text: 'log n',
        explanation: 'That would need sorted data and binary search.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'Linear search may need to look at every item: when the target is last or not there at all. Worst case O(n) is the usual way to state its cost.',
    hint: 'What if the name is not in the list at all?',
  },
  {
    id: 'al-pair-sum-hash',
    topic: 'algorithms',
    level: 'mid',
    tags: ['pattern:hash-map', 'hash-tables'],
    prompt:
      'Given an unsorted array, find whether two numbers add up to a target. Which approach is fastest?',
    choices: [
      {
        id: 'a',
        text: 'Check every pair',
        explanation: 'Gives the right answer, but in O(n²).',
      },
      {
        id: 'b',
        text: 'One pass with a set of numbers seen so far, checking `target - x`',
        explanation: 'O(n) time and O(n) space.',
      },
      {
        id: 'c',
        text: 'Sort, then binary search each number’s complement',
        explanation: 'Works, but O(n log n).',
      },
      {
        id: 'd',
        text: 'Sort, then use two pointers',
        explanation: 'Works, but the sort makes it O(n log n).',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'For each number x, the pair exists if `target - x` was seen earlier. A hash set answers that in O(1) on average, so one pass is enough. If the array is already sorted, two pointers do it in O(n) time with O(1) space.',
    hint: 'For each number, you know exactly which partner you need.',
  },
  {
    id: 'al-naive-fibonacci',
    topic: 'algorithms',
    level: 'mid',
    tags: ['big-o', 'pattern:dynamic-programming'],
    prompt: 'What is the time complexity of this function?',
    code: 'function fib(n) {\n  if (n < 2) return n;\n  return fib(n - 1) + fib(n - 2);\n}',
    choices: [
      {
        id: 'a',
        text: 'O(n)',
        explanation: 'Only with memoization, which this code lacks.',
      },
      {
        id: 'b',
        text: 'O(n²)',
        explanation: 'The call tree grows much faster than that.',
      },
      {
        id: 'c',
        text: 'O(2ⁿ)',
        explanation:
          'Each call branches into two, recomputing the same values.',
      },
      {
        id: 'd',
        text: 'O(log n)',
        explanation: 'n shrinks by 1 or 2 per call, not by half.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'The call tree roughly doubles at each level, and the same values (like `fib(n - 3)`) are computed many times. The tight bound is about O(1.6ⁿ), usually stated as O(2ⁿ). Caching results, or building up from the bottom, makes it O(n).',
    hint: 'Draw the calls made by `fib(5)` and count repeats.',
  },
  {
    id: 'al-maze-bfs',
    topic: 'algorithms',
    level: 'mid',
    tags: ['graphs', 'pattern:bfs'],
    prompt:
      'You need the fewest moves from start to exit in a grid maze where every move costs the same. Which algorithm?',
    choices: [
      {
        id: 'a',
        text: 'Depth-first search',
        explanation: 'DFS finds a path, but not necessarily the shortest one.',
      },
      {
        id: 'b',
        text: 'Breadth-first search',
        explanation: 'It explores in rings of increasing distance.',
      },
      {
        id: 'c',
        text: 'Dijkstra’s algorithm',
        explanation:
          'Gives the same answer, but its heap is unnecessary work when every move costs the same.',
      },
      {
        id: 'd',
        text: 'Binary search',
        explanation: 'Binary search works on sorted data, not on graphs.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'BFS visits every cell at distance d before any at d + 1, so the first time it reaches the exit is via a shortest path. Dijkstra gives the same answer with an extra heap, which is only needed when moves have different costs.',
    hint: 'Which search explores nearest cells first?',
  },
  {
    id: 'al-meeting-greedy',
    topic: 'algorithms',
    level: 'mid',
    tags: ['greedy'],
    prompt:
      'You want to fit the most non-overlapping meetings into one room. Which greedy rule is optimal?',
    choices: [
      {
        id: 'a',
        text: 'Pick the meeting that starts first',
        explanation:
          'An early but very long meeting can block many short ones.',
      },
      {
        id: 'b',
        text: 'Pick the shortest meeting',
        explanation:
          'A short meeting can overlap two others that would both fit.',
      },
      {
        id: 'c',
        text: 'Pick the meeting that ends first',
        explanation: 'It leaves the most time for everything else.',
      },
      {
        id: 'd',
        text: 'Pick the meeting with the fewest overlaps',
        explanation: 'Sounds reasonable, but there are inputs where it fails.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'Sort by end time and take each meeting that starts after the last one picked. Ending first never hurts: any optimal schedule can swap its first meeting for this one without losing a meeting. O(n log n) for the sort.',
    hint: 'Which choice leaves the room free the soonest?',
  },
  {
    id: 'al-quickselect',
    topic: 'algorithms',
    level: 'senior',
    tags: ['sorting-searching'],
    prompt:
      'You need the k-th largest value of an unsorted array, once. Which approach has the best average time?',
    choices: [
      {
        id: 'a',
        text: 'Quickselect',
        explanation:
          'Partition, then recurse into one side only. O(n) on average.',
      },
      {
        id: 'b',
        text: 'Sort, then index',
        explanation: 'O(n log n), more work than needed.',
      },
      {
        id: 'c',
        text: 'Build a max-heap and pop k times',
        explanation: 'O(n + k log n), slower when k is large.',
      },
      {
        id: 'd',
        text: 'Binary search on the unsorted array',
        explanation: 'Binary search needs sorted data.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Quickselect partitions around a pivot like quicksort, but only follows the side that holds the k-th position, so the work shrinks geometrically: n + n/2 + n/4 + … ≈ 2n. A random pivot makes the O(n²) worst case unlikely. Median-of-medians makes it O(n) guaranteed.',
    hint: 'After partitioning, which side do you still need?',
  },
  {
    id: 'al-window-negatives',
    topic: 'algorithms',
    level: 'senior',
    tags: ['pattern:sliding-window', 'arrays-strings'],
    prompt:
      'A sliding window finds the longest subarray with sum ≤ k by growing right and shrinking left while the sum is too big. Why does it fail when the array has negative numbers?',
    choices: [
      {
        id: 'a',
        text: 'Shrinking may raise the sum, so the window cannot decide how to move',
        explanation:
          'The window relies on the sum rising and falling predictably.',
      },
      {
        id: 'b',
        text: 'Negative numbers can overflow the running sum of the window',
        explanation: 'Overflow is not the issue.',
      },
      {
        id: 'c',
        text: 'The left pointer can pass the right one and leave an empty window',
        explanation:
          'Implementations guard against that; the real problem is that the sum stops moving predictably.',
      },
      {
        id: 'd',
        text: 'It does not fail; the window works the same with any integers',
        explanation: 'With negatives it can skip the correct answer.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The technique needs monotonic behavior: adding an item never lowers the sum, and removing one never raises it. Negatives break that, so a window that is too big now might fit later. Use prefix sums with a sorted structure or a monotonic deque instead.',
    hint: 'With negatives, what can happen to the sum when you drop the leftmost item?',
  },
  {
    id: 'al-recurrence-tree-walk',
    topic: 'algorithms',
    level: 'senior',
    tags: ['big-o', 'pattern:divide-and-conquer'],
    prompt:
      'A function calls itself on both halves of its input and does O(1) other work: T(n) = 2T(n/2) + O(1). What is T(n)?',
    choices: [
      {
        id: 'a',
        text: 'O(log n)',
        explanation:
          'That would be one recursive call per level, as in binary search.',
      },
      {
        id: 'b',
        text: 'O(n)',
        explanation:
          'The call tree has about 2n nodes, each doing constant work.',
      },
      {
        id: 'c',
        text: 'O(n log n)',
        explanation: 'That needs O(n) work per level, as in merge sort.',
      },
      {
        id: 'd',
        text: 'O(n²)',
        explanation: 'The total work is far less than that.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Level i of the call tree has 2ⁱ calls, each doing O(1), so the sum is 1 + 2 + 4 + … + n ≈ 2n. Examples are summing a tree or finding the maximum by splitting. Merge sort is different because each level does O(n) merging.',
    hint: 'Add up the constant work over every level of the call tree.',
  },
  {
    id: 'al-kruskal-union-find',
    topic: 'algorithms',
    level: 'senior',
    tags: ['graphs', 'pattern:union-find', 'greedy'],
    prompt:
      'Kruskal’s algorithm builds a minimum spanning tree by adding the cheapest edges first. Which structure tells it whether an edge would form a cycle?',
    choices: [
      {
        id: 'a',
        text: 'Union-find (disjoint sets)',
        explanation:
          'An edge whose ends are already in one set would close a cycle.',
      },
      {
        id: 'b',
        text: 'A stack of visited nodes',
        explanation: 'A stack does not track which nodes are connected.',
      },
      {
        id: 'c',
        text: 'A min-heap of edge weights',
        explanation: 'A heap can order the edges, but it cannot detect cycles.',
      },
      {
        id: 'd',
        text: 'A trie of node labels',
        explanation: 'Tries index strings, not connectivity.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Sort edges by weight, then for each edge check `find(u) !== find(v)`. If they differ, add the edge and `union` the sets. With path compression and union by rank, each check is nearly O(1), so sorting dominates at O(E log E).',
    hint: 'You need to ask “are these two nodes already connected?” quickly, many times.',
  },
  {
    id: 'al-merge-percentiles',
    topic: 'algorithms',
    level: 'staff',
    tags: ['sorting-searching', 'system-design'],
    prompt:
      'Each of 500 servers reports its own p99 latency. How do you get the true p99 across the whole fleet?',
    choices: [
      {
        id: 'a',
        text: 'Average the 500 p99 values, weighted by each server’s traffic',
        explanation:
          'Percentiles do not average, even weighted. The result can be far off.',
      },
      {
        id: 'b',
        text: 'Take the maximum of the 500 p99 values as a safe upper bound',
        explanation: 'That reports the worst server, not the fleet.',
      },
      {
        id: 'c',
        text: 'Merge per-server sketches, such as t-digests, and read p99 from them',
        explanation:
          'Mergeable sketches (histograms, t-digest) combine without losing the distribution.',
      },
      {
        id: 'd',
        text: 'Send every request’s latency to one server and sort them',
        explanation: 'Accurate but very costly at fleet scale.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'A percentile depends on the whole distribution, and averaging per-server percentiles is mathematically wrong, especially when load is uneven. Histograms with fixed buckets (HDR, Prometheus) or t-digests can be added together, then queried for any percentile.',
    hint: 'Can you combine two p99 values without knowing the data behind them?',
  },
  {
    id: 'al-dedupe-huge-file',
    topic: 'algorithms',
    level: 'staff',
    tags: ['hash-tables', 'sorting-searching'],
    prompt:
      'Find the duplicate URLs among 10 billion URLs (about 1 TB) on machines with 32 GB of RAM. What is the standard approach?',
    choices: [
      {
        id: 'a',
        text: 'Load them all into one hash set, spilling to swap when RAM fills',
        explanation:
          '1 TB does not fit in 32 GB, and a hash set in swap is painfully slow.',
      },
      {
        id: 'b',
        text: 'Hash-partition URLs into files so duplicates meet, then dedupe each',
        explanation: 'Each part fits in RAM, and parts can run in parallel.',
      },
      {
        id: 'c',
        text: 'Sort them all in memory and compare neighboring URLs',
        explanation:
          'An in-memory sort needs the whole 1 TB in RAM, which does not fit.',
      },
      {
        id: 'd',
        text: 'Use a Bloom filter and report every URL it has already seen',
        explanation:
          'False positives would report URLs as duplicates that are not.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Identical URLs have the same hash, so `hash(url) % 1000` sends all copies to the same partition. Each ~1 GB partition fits in memory, and partitions can be processed on many machines. This is how MapReduce-style group-bys work. An external sort is the other classic option.',
    hint: 'How can you guarantee that copies of a URL end up in the same small chunk?',
  },
  {
    id: 'al-sharded-top-k',
    topic: 'algorithms',
    level: 'staff',
    tags: ['pattern:top-k', 'heaps', 'system-design'],
    prompt:
      'A search index is split across 50 shards. How do you return the global top 10 results by score?',
    choices: [
      {
        id: 'a',
        text: 'Each shard returns its top 10, and a coordinator merges them',
        explanation: 'The global top 10 must be within the shards’ top 10s.',
      },
      {
        id: 'b',
        text: 'Each shard returns its top 1, and the best 10 shards win',
        explanation: 'One shard may hold several of the best results.',
      },
      {
        id: 'c',
        text: 'Each shard returns all matches for central sorting',
        explanation:
          'Gives the right answer, but moves far too much data over the network.',
      },
      {
        id: 'd',
        text: 'Query shards one by one until 10 results are found',
        explanation: 'The first shards may not hold the best results.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Any item in the global top 10 is also in its own shard’s top 10, so asking each shard for k items is enough. The coordinator merges 50 × 10 candidates with a heap. Scores must be comparable across shards, which is why engines share term statistics.',
    hint: 'Could an item in the global top 10 be ranked 11th on its own shard?',
  },
  {
    id: 'al-rate-limit-window',
    topic: 'algorithms',
    level: 'staff',
    tags: ['system-design', 'http-apis'],
    prompt:
      'A limiter allows 100 requests per fixed calendar minute. What weakness does this have, and what avoids it?',
    choices: [
      {
        id: 'a',
        text: 'Boundary bursts allow 200 in two seconds; use a sliding window',
        explanation:
          'Fixed windows allow bursts at the boundary: 100 at 0:59 and 100 at 1:00. A sliding window or token bucket avoids this.',
      },
      {
        id: 'b',
        text: 'It needs too much memory per client; use a token bucket instead',
        explanation:
          'A fixed window needs one counter per client, which is the cheapest option.',
      },
      {
        id: 'c',
        text: 'It cannot limit by IP address; key it by API token instead',
        explanation: 'The key can be anything, including IP.',
      },
      {
        id: 'd',
        text: 'There is no weakness; a fixed minute is the most accurate window',
        explanation: 'The boundary burst is a well-known flaw.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Fixed windows reset all at once, so traffic can bunch up around the reset. A sliding-window counter weights the previous window, and a token bucket refills steadily and caps bursts at its size. Both smooth traffic for about the same memory.',
    hint: 'Look at the moment one minute ends and the next one starts.',
  },
]);
