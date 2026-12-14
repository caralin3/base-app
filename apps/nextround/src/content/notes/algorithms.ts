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
]);
