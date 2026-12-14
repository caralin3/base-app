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
]);
