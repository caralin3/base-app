import { defineNotes } from '../define';

export const algorithmsNotes = defineNotes([
  {
    tag: 'big-o',
    title: 'Big-O and complexity analysis',
    body: [
      {
        type: 'p',
        text: 'Big-O describes how the work grows as the input grows, ignoring constant factors and smaller terms. `3n + 20` and `n` are both O(n): double the input, roughly double the work.',
      },
      {
        type: 'list',
        items: [
          'Sequential steps add: O(n) followed by O(n log n) is O(n log n).',
          'Nested loops multiply, but only when each inner loop depends on n.',
          'Halving the problem each step gives O(log n); a loop whose counter doubles runs log n times.',
          'Recursion: count the calls times the work per call.',
        ],
      },
      {
        type: 'p',
        text: 'Space complexity counts the extra memory used, including the call stack of recursion. Amortized cost averages an occasional expensive step over many cheap ones, like a dynamic array that doubles when full.',
      },
    ],
    keyPoints: [
      'Drop constants and lower-order terms.',
      'Add sequential costs; multiply nested ones.',
      'Repeated halving or doubling means a log factor.',
      'Recursion depth counts towards space.',
    ],
    relatedItemIds: ['ds-hash-lookup-average', 'al-doubling-outer-loop'],
  },
  {
    tag: 'pattern:binary-search',
    title: 'Binary search beyond sorted arrays',
    body: [
      {
        type: 'p',
        text: 'Binary search halves a search range on every step by checking the middle. It needs something monotonic: once a condition turns true, it stays true for everything after it. A sorted array is the classic case, but the same idea finds the smallest speed that finishes in time or the first bad build.',
      },
      {
        type: 'code',
        code: 'lo = 0, hi = n          // answer is in [lo, hi)\nwhile lo < hi:\n  mid = lo + (hi - lo) / 2\n  if ok(mid): hi = mid   // mid might be the answer\n  else: lo = mid + 1     // mid is too small\nreturn lo',
      },
      {
        type: 'p',
        text: 'Most bugs are in the boundaries. Pick one convention for the range, half-open `[lo, hi)` or closed `[lo, hi]`, and make every update keep it. Computing `lo + (hi - lo) / 2` avoids overflow in languages with fixed-size integers.',
      },
    ],
    keyPoints: [
      'Needs a monotonic condition, not necessarily a sorted array.',
      'O(log n) time, O(1) space when written as a loop.',
      'Choose one range convention and keep it in every update.',
      'Ask "what is the first value where the condition holds?"',
    ],
    relatedItemIds: ['al-pseudo-binary-search'],
  },
  {
    tag: 'sorting-searching',
    title: 'Sorting and searching',
    body: [
      {
        type: 'p',
        text: 'Comparison sorts cannot beat O(n log n) in the worst case. Merge sort guarantees it and is stable but needs O(n) extra space. Quicksort sorts in place and is usually fastest, but bad pivots make it O(n²). Built-in sorts are hybrids (such as Timsort) that are stable and fast on partly sorted data.',
      },
      {
        type: 'p',
        text: 'Sorting is often the first step of a better algorithm: once data is sorted, binary search finds items in O(log n), two pointers can scan from both ends, and duplicates or overlapping intervals sit next to each other.',
      },
      {
        type: 'p',
        text: 'Binary search works on any condition that flips once from false to true across a range, not only on finding a value. Searching for that boundary (the lower bound) answers questions like “how many are below x” and “what is the smallest capacity that works”.',
      },
    ],
    keyPoints: [
      'Comparison sorting is O(n log n) at best in the worst case.',
      'Stable sorts keep equal items in their original order.',
      'Sort first, then use binary search or two pointers.',
      'Binary search finds boundaries, not just values.',
    ],
    relatedItemIds: [
      'al-merge-vs-quick',
      'al-card-stable-sort',
      'al-pseudo-merge-sort',
      'al-pseudo-quicksort',
      'al-code-count-below',
      'al-code-out-of-order-pairs',
      'al-external-sort',
    ],
  },
  {
    tag: 'greedy',
    title: 'Greedy algorithms',
    body: [
      {
        type: 'p',
        text: 'A greedy algorithm makes the choice that looks best right now and never revisits it. When it works, it is simple and fast, often just a sort plus one pass. Classic examples: scheduling the most meetings by earliest end time, counting rooms with a sweep over start and end times, and building Huffman codes.',
      },
      {
        type: 'p',
        text: 'Greedy is only correct when a locally best choice can always be part of a best overall answer. Prove it with an exchange argument (swapping in the greedy choice never makes a solution worse) or find a counterexample. Making change with coins 1, 3 and 4 breaks greedy, which is why that problem needs dynamic programming.',
      },
    ],
    keyPoints: [
      'Make the best local choice and never undo it.',
      'Usually a sort plus a single pass: O(n log n).',
      'Justify it with an exchange argument, or look for a counterexample.',
      'If greedy fails, try dynamic programming.',
    ],
    relatedItemIds: [
      'al-greedy-coins',
      'al-code-rooms-needed',
      'al-code-fewest-coins',
      'al-np-hard-routing',
    ],
  },
]);
