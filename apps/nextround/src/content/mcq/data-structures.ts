import { defineMcqs } from '../define';

export const dataStructuresMcqs = defineMcqs([
  {
    id: 'ds-hash-lookup-average',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['hash-tables', 'big-o'],
    prompt: 'What is the average time to look up a key in a hash map?',
    choices: [
      {
        id: 'a',
        text: 'O(1)',
        explanation:
          'Hashing jumps straight to a bucket, which holds few keys on average.',
      },
      {
        id: 'b',
        text: 'O(log n)',
        explanation: 'That is a balanced search tree, which keeps keys sorted.',
      },
      {
        id: 'c',
        text: 'O(n)',
        explanation:
          'Only the worst case, when many keys collide into one bucket.',
      },
      {
        id: 'd',
        text: 'O(n log n)',
        explanation: 'That is the cost of sorting, not of a single lookup.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A good hash function spreads keys across buckets and the table resizes to keep the load factor low, so a lookup checks a constant number of keys on average. Heavy collisions can push a lookup toward O(n).',
    hint: 'How many keys does the map look at after computing the hash, on a typical day?',
  },
  {
    id: 'ds-top-k-stream',
    topic: 'data-structures',
    level: 'mid',
    tags: ['heaps'],
    prompt:
      'You need the k largest numbers from a stream of n numbers. Which approach runs in O(n log k) time with O(k) memory?',
    choices: [
      {
        id: 'a',
        text: 'Keep a min-heap of size k; replace the top when a bigger number arrives',
        explanation:
          'Each number costs at most one O(log k) heap operation, and the heap never holds more than k items.',
      },
      {
        id: 'b',
        text: 'Push everything into a max-heap, then pop k times',
        explanation: 'That stores all n numbers, so memory is O(n).',
      },
      {
        id: 'c',
        text: 'Collect all numbers, sort them and take the last k',
        explanation: 'O(n log n) time and O(n) memory.',
      },
      {
        id: 'd',
        text: 'Keep a sorted array of size k and insert into it',
        explanation:
          'Inserting into a sorted array shifts up to k items, so it is O(n·k).',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A min-heap of size k keeps the k largest seen so far, with the smallest of them on top. A new number only matters if it beats that top, and swapping it in costs O(log k).',
    hint: 'To decide whether a new number belongs in the top k, which of the current k do you compare it against?',
  },
]);
