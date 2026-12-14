import { defineFlashcards } from '../define';

export const dataStructuresFlashcards = defineFlashcards([
  {
    id: 'ds-card-stack-vs-queue',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['stacks-queues'],
    front: 'Stack vs queue: which order does each remove items in?',
    back: 'A stack is last in, first out (LIFO): you remove the newest item. A queue is first in, first out (FIFO): you remove the oldest item.',
  },
  {
    id: 'ds-card-bst-inorder',
    topic: 'data-structures',
    level: 'mid',
    tags: ['trees'],
    front: 'What does an in-order traversal of a binary search tree produce?',
    back: 'The keys in ascending order: left subtree, then the node, then the right subtree. It is a quick way to check that a tree is a valid BST.',
  },
]);
