import { defineNotes } from '../define';

export const dataStructuresNotes = defineNotes([
  {
    tag: 'hash-tables',
    title: 'Hash tables',
    body: [
      {
        type: 'p',
        text: 'A hash table turns a key into an array index with a hash function, so finding, inserting and deleting a key take constant time on average. Two keys can land on the same slot; tables handle these collisions by chaining entries in a list or by probing for the next free slot.',
      },
      {
        type: 'p',
        text: 'As the table fills up, collisions get more frequent, so it grows (usually doubling) and rehashes every entry. A single resize is O(n), but spread over all the inserts that caused it, each insert is still O(1) amortized.',
      },
      {
        type: 'p',
        text: 'In interviews, a hash map is the usual way to swap time for space: remember what you have seen so a second pass or a nested loop becomes a single lookup.',
      },
    ],
    keyPoints: [
      'Average O(1) lookup, insert and delete; O(n) in the worst case.',
      'Collisions are handled by chaining or open addressing.',
      'Resizing is O(n) but amortized O(1) per insert.',
      'Reach for a map when a nested loop is "searching for something seen before".',
    ],
    relatedItemIds: [
      'ds-hash-lookup-average',
      'ds-code-first-repeat',
      'al-code-longest-fresh-run',
    ],
  },
  {
    tag: 'trees',
    title: 'Binary trees and binary search trees',
    body: [
      {
        type: 'p',
        text: 'A binary tree is a set of nodes where each has at most two children. Most tree problems are solved recursively: answer the question for the left and right subtrees, then combine the answers at the current node.',
      },
      {
        type: 'p',
        text: 'A binary search tree adds an ordering rule: every key in the left subtree is smaller than the node, and every key in the right subtree is larger. That makes search, insert and delete O(height), and an in-order traversal visits the keys in sorted order.',
      },
      {
        type: 'code',
        code: 'function inorder(node, out = []) {\n  if (!node) return out;\n  inorder(node.left, out);\n  out.push(node.val);\n  inorder(node.right, out);\n  return out;\n}',
      },
      {
        type: 'p',
        text: 'Height is what matters: a balanced tree has height O(log n), but inserting sorted keys into a plain BST builds a linked list of height n. Self-balancing trees (red-black, AVL) keep the height logarithmic.',
      },
    ],
    keyPoints: [
      'Think recursively: solve for each subtree, then combine.',
      'BST operations cost O(height), which is O(log n) only when balanced.',
      'In-order traversal of a BST yields the keys in sorted order.',
      'Use BFS with a queue for level-by-level questions.',
    ],
    relatedItemIds: ['ds-card-bst-inorder'],
  },
]);
