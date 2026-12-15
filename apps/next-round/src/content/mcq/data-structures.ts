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
  {
    id: 'ds-array-insert-front',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['arrays-strings', 'big-o'],
    prompt:
      'What is the time cost of inserting a value at index 0 of an array with n elements?',
    choices: [
      {
        id: 'a',
        text: 'O(1)',
        explanation:
          'That is the cost of adding at the end, when there is spare capacity.',
      },
      {
        id: 'b',
        text: 'O(log n)',
        explanation: 'Nothing is being halved here.',
      },
      {
        id: 'c',
        text: 'O(n)',
        explanation: 'Every existing element shifts one slot to the right.',
      },
      {
        id: 'd',
        text: 'O(n²)',
        explanation: 'Each element moves once, not n times.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'Arrays store elements in one contiguous block, so making room at the front means moving all n elements. If you add at the front often, use a deque or a linked list, or build the array backwards and reverse it once.',
    hint: 'Picture the memory: what has to happen to the existing elements?',
  },
  {
    id: 'ds-queue-print-jobs',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['stacks-queues'],
    prompt:
      'A printer must handle jobs in the order they were sent. Which structure fits?',
    choices: [
      {
        id: 'a',
        text: 'Stack',
        explanation: 'A stack serves the newest job first.',
      },
      {
        id: 'b',
        text: 'Queue',
        explanation: 'First in, first out: the oldest job is printed next.',
      },
      {
        id: 'c',
        text: 'Set',
        explanation: 'A set has no order and drops duplicates.',
      },
      {
        id: 'd',
        text: 'Binary search tree',
        explanation: 'A BST orders by key, not by arrival.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'A queue adds at the back and removes from the front, so items leave in arrival order. Queues show up wherever work must be handled fairly in order: job runners, message brokers and breadth-first search.',
    hint: 'Which job should leave first: the oldest or the newest?',
  },
  {
    id: 'ds-linked-list-front',
    topic: 'data-structures',
    level: 'mid',
    tags: ['linked-lists', 'arrays-strings'],
    prompt:
      'Which operation is O(1) on a singly linked list (with a head pointer) but O(n) on an array?',
    choices: [
      {
        id: 'a',
        text: 'Inserting at the front',
        explanation: 'Point the new node at the old head; nothing else moves.',
      },
      {
        id: 'b',
        text: 'Reading the element at index i',
        explanation: 'That is O(1) on an array and O(n) on a list.',
      },
      {
        id: 'c',
        text: 'Finding a value',
        explanation: 'Both need a scan unless the data is sorted or indexed.',
      },
      {
        id: 'd',
        text: 'Removing the last element',
        explanation:
          'A singly linked list must walk to the node before the tail.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Linked lists trade random access for cheap splicing. Adding or removing next to a node you already hold is O(1), but reaching index i means walking i nodes. Arrays are the reverse, and their contiguous memory also makes scans faster in practice.',
    hint: 'Which operation only touches the first node of a list?',
  },
  {
    id: 'ds-bst-sorted-inserts',
    topic: 'data-structures',
    level: 'mid',
    tags: ['trees', 'big-o'],
    prompt:
      'You insert the keys 1, 2, 3, …, n in order into a plain (unbalanced) binary search tree. How long does a search take afterwards?',
    choices: [
      {
        id: 'a',
        text: 'O(log n)',
        explanation: 'Only if the tree stays balanced.',
      },
      {
        id: 'b',
        text: 'O(n)',
        explanation:
          'Every key goes to the right, so the tree is a chain n nodes tall.',
      },
      {
        id: 'c',
        text: 'O(1)',
        explanation: 'A tree search follows a path from the root.',
      },
      {
        id: 'd',
        text: 'O(n log n)',
        explanation:
          'That is the cost of all the inserts on a balanced tree, not one search.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'A search costs the height of the tree. Sorted input makes each new key the right child of the last one, so the height is n. Self-balancing trees (red-black, AVL) or B-trees rotate or split nodes to keep the height at O(log n).',
    hint: 'Draw the tree after inserting 1, 2, 3 and 4.',
  },
  {
    id: 'ds-heapify-cost',
    topic: 'data-structures',
    level: 'senior',
    tags: ['heaps', 'big-o'],
    prompt:
      'You build a binary heap from an unsorted array of n items with bottom-up heapify (sift down from the last parent to the root). What does it cost?',
    choices: [
      {
        id: 'a',
        text: 'O(n)',
        explanation:
          'Most nodes are near the bottom and sift down only a step or two.',
      },
      {
        id: 'b',
        text: 'O(n log n)',
        explanation:
          'That is the cost of n separate inserts, which is a different method.',
      },
      {
        id: 'c',
        text: 'O(log n)',
        explanation: 'Every item must be looked at, so it is at least O(n).',
      },
      {
        id: 'd',
        text: 'O(n²)',
        explanation: 'No node sifts more than the height of the tree.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Half of the nodes are leaves and do no work, a quarter sift down at most one level, an eighth at most two, and so on. The sum n/4·1 + n/8·2 + … converges to O(n). Inserting items one by one is O(n log n) because each insert can climb the full height.',
    hint: 'How many nodes are near the bottom of the tree, and how far can they move?',
  },
  {
    id: 'ds-sparse-graph',
    topic: 'data-structures',
    level: 'senior',
    tags: ['graphs'],
    prompt:
      'A social graph has 1 million users and 3 million friendships. How should you store it in memory?',
    choices: [
      {
        id: 'a',
        text: 'Adjacency list: for each user, a list of their friends',
        explanation:
          'Memory grows with users plus friendships: a few million entries.',
      },
      {
        id: 'b',
        text: 'Adjacency matrix: a 1M × 1M grid of booleans',
        explanation: 'That is 10¹² cells, almost all false.',
      },
      {
        id: 'c',
        text: 'One array of all users sorted by name',
        explanation: 'That stores users but not who is connected.',
      },
      {
        id: 'd',
        text: 'A single linked list of friendships',
        explanation: 'Finding someone’s friends would scan every edge.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The graph is sparse: each user has a handful of edges compared with a million possible ones. An adjacency list uses O(V + E) memory and lists a user’s neighbors directly, which is what traversals need. A matrix (O(V²)) only makes sense for small or dense graphs.',
    hint: 'Compare the number of friendships with the number of possible pairs.',
  },
  {
    id: 'ds-hash-flooding',
    topic: 'data-structures',
    level: 'senior',
    tags: ['hash-tables', 'security'],
    prompt:
      'An attacker sends a request with 50,000 form fields whose names all land in the same hash bucket. What happens, and how do runtimes defend against it?',
    choices: [
      {
        id: 'a',
        text: 'Each insert degrades to O(n), so parsing takes O(n²); runtimes use a secret random hash seed',
        explanation:
          'Without knowing the seed, attackers cannot predict which keys collide.',
      },
      {
        id: 'b',
        text: 'The table throws an error; runtimes cap the number of keys',
        explanation:
          'Collisions are handled, just slowly. Key caps help, but are not the main defense.',
      },
      {
        id: 'c',
        text: 'Memory use explodes; runtimes compress keys',
        explanation: 'Memory stays linear; the cost is time.',
      },
      {
        id: 'd',
        text: 'Nothing; lookups stay O(1) regardless of collisions',
        explanation:
          'O(1) is an average that assumes keys spread across buckets.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Hash tables are O(1) on average only when keys spread out. If an attacker can choose colliding keys, one bucket holds them all and every operation scans it, turning one request into seconds of CPU. Randomized, keyed hash functions (such as SipHash) make collisions unpredictable; some tables also switch busy buckets to balanced trees.',
    hint: 'O(1) is an average. What assumption behind it can an attacker break?',
  },
  {
    id: 'ds-bloom-filter',
    topic: 'data-structures',
    level: 'staff',
    tags: ['hash-tables', 'system-design'],
    prompt:
      'A signup form checks whether a username is taken. To avoid most database lookups, you want a small in-memory structure that may say “maybe taken” wrongly but must never say “free” wrongly. What fits?',
    choices: [
      {
        id: 'a',
        text: 'A Bloom filter',
        explanation:
          'False positives are possible, false negatives are not, and it uses a few bits per item.',
      },
      {
        id: 'b',
        text: 'A hash set of every username',
        explanation: 'Exact, but memory grows with full strings.',
      },
      {
        id: 'c',
        text: 'A sorted array with binary search',
        explanation: 'Exact and compact-ish, but inserts are O(n).',
      },
      {
        id: 'd',
        text: 'An LRU cache of recent lookups',
        explanation:
          'A miss in the cache says nothing about whether the name exists.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A Bloom filter sets k bits per item using k hash functions. If any of an item’s bits is 0, it was definitely never added; if all are 1, it probably was, so you confirm with the database. Size it from the expected count and an acceptable false-positive rate. Standard Bloom filters cannot delete items.',
    hint: 'The answer is allowed to be wrong in one direction only. Which probabilistic structure has that property?',
  },
  {
    id: 'ds-lsm-tree',
    topic: 'data-structures',
    level: 'staff',
    tags: ['trees', 'databases'],
    prompt:
      'A metrics store ingests millions of writes per second and is read less often. Which storage structure suits it better than a B-tree?',
    choices: [
      {
        id: 'a',
        text: 'A log-structured merge tree (LSM tree)',
        explanation:
          'Writes are buffered in memory and flushed as sorted files, so disk writes are sequential.',
      },
      {
        id: 'b',
        text: 'An unsorted heap file',
        explanation: 'Fast appends, but every read becomes a full scan.',
      },
      {
        id: 'c',
        text: 'A hash index only',
        explanation: 'No range queries, which time-series reads depend on.',
      },
      {
        id: 'd',
        text: 'A binary search tree on disk',
        explanation: 'Too tall; each level costs a disk read.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'B-trees update pages in place, which means random writes. LSM trees append to a memory table and write sorted runs, merging them in the background, so they sustain much higher write rates. The cost is reads that may check several runs (helped by Bloom filters) and compaction work.',
    hint: 'Which design turns many small random writes into large sequential ones?',
  },
  {
    id: 'ds-consistent-hashing',
    topic: 'data-structures',
    level: 'staff',
    tags: ['hash-tables', 'system-design'],
    prompt:
      'A cache cluster picks a node with `hash(key) % nodeCount`. Adding one node to 10 sends most traffic to the database. What fixes this?',
    choices: [
      {
        id: 'a',
        text: 'Consistent hashing, so adding a node moves only about 1/n of the keys',
        explanation:
          'Keys and nodes share a ring; a new node only takes keys from its neighbors.',
      },
      {
        id: 'b',
        text: 'Use a better hash function',
        explanation: 'The modulo, not the hash, causes the reshuffle.',
      },
      {
        id: 'c',
        text: 'Never add nodes',
        explanation: 'The cluster still has to grow and lose nodes.',
      },
      {
        id: 'd',
        text: 'Double the TTL',
        explanation: 'Keys are on the wrong nodes, however long they live.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'With modulo, changing the node count changes almost every key’s node, so nearly every lookup misses at once. Consistent hashing places nodes on a ring (usually many virtual points each, to balance load) and assigns each key to the next node clockwise. Adding or removing a node only moves the keys next to it.',
    hint: 'With `% nodeCount`, what happens to most keys when the count changes?',
  },
]);
