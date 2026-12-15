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
        text: 'Its length is a power of two',
        explanation: 'Any length works; the midpoint is rounded.',
      },
      {
        id: 'c',
        text: 'It has no duplicates',
        explanation: 'Duplicates are fine; you may just find any one of them.',
      },
      {
        id: 'd',
        text: 'It contains only numbers',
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
        text: 'Greedy uses 3 coins (4 + 1 + 1); the minimum is 2 (3 + 3)',
        explanation: 'Taking the 4 first leaves 2, which only 1s can fill.',
      },
      {
        id: 'b',
        text: 'Both use 2 coins',
        explanation:
          'Greedy takes 4 first and cannot reach 6 with one more coin.',
      },
      {
        id: 'c',
        text: 'Both use 3 coins',
        explanation: '3 + 3 makes 6 with 2 coins.',
      },
      {
        id: 'd',
        text: 'Greedy uses 2 coins; the minimum is 3',
        explanation: 'Greedy can never beat the true minimum.',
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
        text: 'Dynamic programming: memoize or tabulate the subproblem answers',
        explanation:
          'Each distinct subproblem is solved once, turning exponential time into polynomial.',
      },
      {
        id: 'b',
        text: 'A greedy choice at each step',
        explanation: 'Greedy works only when a local choice is provably safe.',
      },
      {
        id: 'c',
        text: 'Binary search on the answer',
        explanation:
          'That needs a monotonic yes/no test, which is not described.',
      },
      {
        id: 'd',
        text: 'Sort the input first',
        explanation: 'Sorting does not remove repeated work.',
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
        text: 'External merge sort: sort chunks that fit in memory, write them out, then k-way merge the sorted runs',
        explanation: 'Disk is read and written sequentially in a few passes.',
      },
      {
        id: 'b',
        text: 'Load it all and use quicksort',
        explanation: 'It does not fit; the OS would swap heavily.',
      },
      {
        id: 'c',
        text: 'Binary insertion into a file',
        explanation: 'Every insert would rewrite large parts of the file.',
      },
      {
        id: 'd',
        text: 'Bubble sort in place on disk',
        explanation: 'O(n²) passes over 500 GB would never finish.',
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
        text: 'Use heuristics or an optimization solver with a time limit, and measure the result against a lower bound',
        explanation:
          'Good routes in minutes beat perfect routes that never finish.',
      },
      {
        id: 'b',
        text: 'Try every ordering of stops for each van',
        explanation: '80! orderings is far beyond any computer.',
      },
      {
        id: 'c',
        text: 'Run Dijkstra’s algorithm once per van',
        explanation:
          'Dijkstra finds paths between points, not the best visiting order.',
      },
      {
        id: 'd',
        text: 'Sort stops by distance from the depot',
        explanation:
          'Simple, but often far from good; it ignores stops near each other.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Vehicle routing is NP-hard, so no known algorithm finds guaranteed optimal routes at this size quickly. Production systems combine construction heuristics (nearest neighbor, savings) with local search (2-opt, swaps) or a solver, stop at a time budget, and compare against bounds to know how much better is even possible.',
    hint: 'How many orderings of 80 stops are there?',
  },
]);
