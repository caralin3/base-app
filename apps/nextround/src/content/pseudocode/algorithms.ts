import { definePseudocode } from '../define';

export const algorithmsPseudocode = definePseudocode([
  {
    id: 'al-pseudo-binary-search',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    name: 'Binary search',
    pattern: 'binary-search',
    summary: 'Find a value in a sorted array by halving the range each step.',
    lines: [
      'function binarySearch(a, target)',
      '  lo = 0',
      '  hi = length(a) - 1',
      '  while lo <= hi',
      '    mid = floor((lo + hi) / 2)',
      '    if a[mid] == target',
      '      return mid',
      '    else if a[mid] < target',
      '      lo = mid + 1',
      '    else',
      '      hi = mid - 1',
      '  return -1',
    ],
    // `lo` and `hi` can be set in either order.
    acceptedOrders: [[0, 2, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
    distractorNames: ['Linear search', 'Two pointers', 'Ternary search'],
    bugVariants: [
      {
        lineIndex: 3,
        wrongLine: '  while lo < hi',
        why: 'With `<`, the loop stops while one element is still in range, so a target in that last slot is never checked.',
      },
      {
        lineIndex: 8,
        wrongLine: '      lo = mid',
        why: 'If `lo` does not move past `mid`, the range can stop shrinking and the loop never ends.',
      },
      {
        lineIndex: 2,
        wrongLine: '  hi = length(a)',
        why: '`hi` starts one past the last index, so `a[mid]` can read outside the array.',
      },
    ],
    explanation:
      'The range `[lo, hi]` always contains the target if it exists. Each comparison discards half of it, and the loop ends when the range is empty.',
    time: 'O(log n)',
    space: 'O(1)',
  },
  {
    id: 'al-pseudo-max-window-sum',
    topic: 'algorithms',
    level: 'mid',
    tags: ['arrays-strings'],
    name: 'Sliding window (fixed size)',
    pattern: 'sliding-window',
    summary:
      'Find the largest sum of k consecutive elements by sliding one window across the array.',
    lines: [
      'function maxWindowSum(a, k)',
      '  sum = 0',
      '  for i from 0 to k - 1',
      '    sum = sum + a[i]',
      '  best = sum',
      '  for i from k to length(a) - 1',
      '    sum = sum + a[i] - a[i - k]',
      '    best = max(best, sum)',
      '  return best',
    ],
    distractorNames: [
      'Prefix sums',
      'Two pointers from both ends',
      'Divide and conquer',
    ],
    bugVariants: [
      {
        lineIndex: 6,
        wrongLine: '    sum = sum + a[i] - a[i - k + 1]',
        why: 'This subtracts the wrong element. The one leaving the window is `a[i - k]`, exactly k places back.',
      },
      {
        lineIndex: 5,
        wrongLine: '  for i from k + 1 to length(a) - 1',
        why: 'Starting at `k + 1` skips the window that ends at index `k`.',
      },
      {
        lineIndex: 4,
        wrongLine: '  best = 0',
        why: 'If every window sum is negative, the answer would wrongly be 0. Start from the first window’s sum.',
      },
    ],
    explanation:
      'Instead of re-adding k elements for every window, add the element entering and subtract the one leaving. Each element is added and removed once.',
    time: 'O(n)',
    space: 'O(1)',
  },
]);
