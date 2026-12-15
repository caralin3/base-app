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
  {
    tag: 'arrays-strings',
    title: 'Arrays and strings',
    body: [
      {
        type: 'p',
        text: 'An array stores elements side by side in memory, so reading index i is O(1) and scanning is fast thanks to CPU caches. Inserting or removing anywhere but the end shifts the elements after it, which is O(n). Dynamic arrays double their capacity when full, making appends O(1) amortized.',
      },
      {
        type: 'p',
        text: 'Strings behave like arrays of characters, and in JavaScript they are immutable: building one with `+=` in a loop can copy repeatedly, so collect parts in an array and `join` them. Many string problems reduce to array techniques: two pointers from both ends, a sliding window, or counting characters in a map.',
      },
    ],
    keyPoints: [
      'Index access O(1); insert or delete in the middle O(n).',
      'Appends are O(1) amortized thanks to capacity doubling.',
      'Common techniques: two pointers, sliding window, prefix sums, counting maps.',
      'Watch for off-by-one errors at both ends of ranges.',
    ],
    relatedItemIds: [
      'ds-array-insert-front',
      'al-amortized-append',
      'ds-code-pair-for-budget',
      'al-code-clean-palindrome',
      'al-code-longest-fresh-run',
      'ds-card-ring-buffer',
    ],
  },
  {
    tag: 'linked-lists',
    title: 'Linked lists',
    body: [
      {
        type: 'p',
        text: 'A linked list is a chain of nodes, each pointing to the next (and, in a doubly linked list, to the previous). Inserting or removing next to a node you already hold is O(1) because nothing shifts. Reaching the i-th node means walking i steps.',
      },
      {
        type: 'p',
        text: 'Linked lists shine as building blocks: an LRU cache pairs a hash map with a doubly linked list so it can move and evict entries in O(1). Interview problems lean on pointer techniques: a fast and a slow pointer to find the middle or detect a cycle, and a dummy head node to avoid special cases at the front.',
      },
      {
        type: 'code',
        code: 'let slow = head, fast = head;\nwhile (fast && fast.next) {\n  slow = slow.next;\n  fast = fast.next.next;\n}\n// slow is at the middle',
      },
    ],
    keyPoints: [
      'O(1) insert and delete at a known node; O(n) to find a position.',
      'Fast and slow pointers find the middle and detect cycles.',
      'A dummy head simplifies edge cases.',
      'Poor cache locality makes lists slower than arrays for scans.',
    ],
    relatedItemIds: [
      'ds-linked-list-front',
      'ds-code-list-middle',
      'ds-code-recent-cache',
      'ds-pseudo-lru-cache',
      'ds-card-skip-list',
    ],
  },
  {
    tag: 'stacks-queues',
    title: 'Stacks and queues',
    body: [
      {
        type: 'p',
        text: 'A stack is last in, first out: push and pop at the same end. It fits anything that nests or must be undone in reverse: matching brackets, the call stack, undo history, depth-first search. A queue is first in, first out: add at the back, remove from the front. It fits fair ordering and breadth-first search.',
      },
      {
        type: 'p',
        text: 'In JavaScript, an array is a fine stack (`push` and `pop`), but `shift` is O(n), so a large queue should use a head index or a ring buffer. A monotonic stack, whose values only ever decrease (or increase), answers “next larger element” questions for a whole array in O(n).',
      },
    ],
    keyPoints: [
      'Stack: LIFO; push and pop O(1).',
      'Queue: FIFO; avoid `Array.shift` for large queues.',
      'Stacks match nested structure; queues preserve arrival order.',
      'Monotonic stacks find next greater or smaller elements in O(n).',
    ],
    relatedItemIds: [
      'ds-card-stack-vs-queue',
      'ds-queue-print-jobs',
      'ds-code-first-unmatched-bracket',
      'ds-code-days-until-higher',
      'ds-card-monotonic-stack',
    ],
  },
  {
    tag: 'graphs',
    title: 'Graphs',
    body: [
      {
        type: 'p',
        text: 'A graph is a set of nodes connected by edges, which may be directed and may carry weights. Many problems are graphs in disguise: grids (cells connected to neighbors), dependencies (tasks pointing to prerequisites), and networks.',
      },
      {
        type: 'p',
        text: 'Store sparse graphs as adjacency lists, O(V + E) memory. Then pick the traversal by the question:',
      },
      {
        type: 'list',
        items: [
          'Reachability or connected regions: DFS or BFS, or union-find if edges arrive over time.',
          'Fewest edges between two nodes: BFS.',
          'Cheapest path with non-negative weights: Dijkstra; with negative weights: Bellman-Ford.',
          'Ordering with dependencies, or cycle detection in a directed graph: topological sort.',
        ],
      },
    ],
    keyPoints: [
      'Adjacency lists for sparse graphs, matrices only for small or dense ones.',
      'Always track visited nodes to avoid infinite loops.',
      'BFS for fewest edges, Dijkstra for weighted shortest paths.',
      'Topological order exists only if the directed graph has no cycle.',
    ],
    relatedItemIds: [
      'ds-sparse-graph',
      'ds-pseudo-bfs',
      'ds-pseudo-dfs',
      'ds-code-group-count',
      'ds-code-can-finish',
      'al-code-count-regions',
      'al-code-cheapest-route',
    ],
  },
  {
    tag: 'heaps',
    title: 'Heaps and priority queues',
    body: [
      {
        type: 'p',
        text: 'A binary heap is a complete binary tree stored in an array, where every parent is no larger than its children (a min-heap). The smallest item is always at index 0. Children of index i are at 2i + 1 and 2i + 2, and its parent is at ⌊(i − 1) / 2⌋.',
      },
      {
        type: 'p',
        text: 'Push appends and sifts the item up; pop moves the last item to the root and sifts it down. Both are O(log n). Building a heap from n items bottom-up is O(n). Heaps power priority queues, Dijkstra’s algorithm, scheduling and top-k problems.',
      },
      {
        type: 'p',
        text: 'For the k largest items in a stream, keep a min-heap of size k: if a new item beats the smallest kept one, replace it. That is O(n log k) time and O(k) memory.',
      },
    ],
    keyPoints: [
      'Peek O(1); push and pop O(log n); heapify O(n).',
      'Array layout: children at 2i + 1 and 2i + 2.',
      'Top-k largest uses a size-k min-heap.',
      'A heap is not sorted; only the root is guaranteed.',
    ],
    relatedItemIds: [
      'ds-top-k-stream',
      'ds-heapify-cost',
      'ds-pseudo-heap-push',
      'ds-code-top-tags',
    ],
  },
]);
