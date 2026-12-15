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
        text: 'Keep a min-heap of size k, evicting its top for bigger numbers',
        explanation:
          'Each number costs at most one O(log k) heap operation, and the heap never holds more than k items.',
      },
      {
        id: 'b',
        text: 'Push every number into a max-heap, then pop it k times at the end',
        explanation: 'That stores all n numbers, so memory is O(n).',
      },
      {
        id: 'c',
        text: 'Collect all numbers, sort them and take the last k',
        explanation: 'O(n log n) time and O(n) memory.',
      },
      {
        id: 'd',
        text: 'Keep a sorted array of size k and binary-search where each goes',
        explanation:
          'Finding the spot is O(log k), but inserting shifts up to k items, so it is O(n·k).',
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
        text: 'Inserts degrade to O(n), so O(n²) total; runtimes use a random hash seed',
        explanation:
          'Without knowing the seed, attackers cannot predict which keys collide.',
      },
      {
        id: 'b',
        text: 'Inserts fail once a bucket is full; runtimes cap the number of keys',
        explanation:
          'Collisions are handled, just slowly. Key caps help, but are not the main defense.',
      },
      {
        id: 'c',
        text: 'Memory use explodes from chaining; runtimes compress long key names',
        explanation: 'Memory stays linear; the cost is time.',
      },
      {
        id: 'd',
        text: 'Nothing much; lookups stay O(1) because tables resize as they grow',
        explanation:
          'Resizing does not separate keys with identical hashes. O(1) is an average that assumes keys spread across buckets.',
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
        text: 'Consistent hashing, so a new node takes only about 1/n of keys',
        explanation:
          'Keys and nodes share a ring; a new node only takes keys from its neighbors.',
      },
      {
        id: 'b',
        text: 'Switch to a stronger hash function that spreads keys more evenly',
        explanation: 'The modulo, not the hash, causes the reshuffle.',
      },
      {
        id: 'c',
        text: 'Add nodes only at night, when cache traffic is at its lowest',
        explanation:
          'The same keys still move, so the database takes the hit whenever it happens.',
      },
      {
        id: 'd',
        text: 'Double the TTL so cached values survive the resize longer',
        explanation: 'Keys are on the wrong nodes, however long they live.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'With modulo, changing the node count changes almost every key’s node, so nearly every lookup misses at once. Consistent hashing places nodes on a ring (usually many virtual points each, to balance load) and assigns each key to the next node clockwise. Adding or removing a node only moves the keys next to it.',
    hint: 'With `% nodeCount`, what happens to most keys when the count changes?',
  },
  {
    id: 'ds-undo-stack',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['stacks-queues'],
    prompt:
      'An editor’s Undo button reverses the most recent change first, then the one before it. Which structure fits the change history?',
    choices: [
      {
        id: 'a',
        text: 'Queue',
        explanation: 'A queue gives back the oldest change first.',
      },
      {
        id: 'b',
        text: 'Stack',
        explanation: 'Last in, first out: the newest change comes off first.',
      },
      {
        id: 'c',
        text: 'Hash set',
        explanation:
          'A set has no order, so it cannot say which change was last.',
      },
      {
        id: 'd',
        text: 'Sorted array',
        explanation: 'Sorting adds cost and gives nothing a stack does not.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Undo always needs the most recent change, which is exactly what a stack’s pop returns. Redo is usually a second stack: undone changes are pushed onto it, and any new edit clears it.',
    hint: 'Which change does Undo need first: the oldest or the newest?',
  },
  {
    id: 'ds-array-index-constant',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['arrays-strings', 'big-o'],
    prompt: 'Why is reading `arr[i]` O(1) in an array?',
    choices: [
      {
        id: 'a',
        text: 'Elements are contiguous, so the address is computed from i directly',
        explanation: 'start + i × size gives the address in one step.',
      },
      {
        id: 'b',
        text: 'The runtime finds the element with a binary search over the indexes',
        explanation: 'Indexing does not compare values at all.',
      },
      {
        id: 'c',
        text: 'Arrays keep a lookup table from each index to its element',
        explanation:
          'No table is needed; the address comes from arithmetic on the index.',
      },
      {
        id: 'd',
        text: 'It is O(n), because the array is scanned from the start',
        explanation: 'That describes a linked list.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'An array is one contiguous block, so element i is at `base + i × elementSize`. The computer can jump straight there. A linked list has no such formula and must follow i pointers.',
    hint: 'How could you compute where element i lives in memory?',
  },
  {
    id: 'ds-set-dedupe-order',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['hash-tables'],
    prompt: 'What does this log?',
    code: 'const ids = [3, 1, 3, 2, 1];\nconsole.log([...new Set(ids)]);',
    choices: [
      {
        id: 'a',
        text: '`[1, 2, 3]`',
        explanation: 'A Set does not sort its values.',
      },
      {
        id: 'b',
        text: '`[3, 1, 2]`',
        explanation: 'Duplicates are dropped, and first-seen order is kept.',
      },
      {
        id: 'c',
        text: '`[3, 1, 3, 2, 1]`',
        explanation: 'A Set keeps only one copy of each value.',
      },
      {
        id: 'd',
        text: '`[2]`',
        explanation:
          'A Set keeps every distinct value, not only those that appear once.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'A JavaScript `Set` stores each value once and iterates in insertion order. Spreading it back into an array is a common O(n) way to remove duplicates while keeping the order of first appearance.',
    hint: 'A Set remembers when each value was first added.',
  },
  {
    id: 'ds-string-immutable',
    topic: 'data-structures',
    level: 'beginner',
    tags: ['arrays-strings'],
    prompt: 'What does this log (outside strict mode)?',
    code: "let word = 'cat';\nword[0] = 'b';\nconsole.log(word);",
    choices: [
      {
        id: 'a',
        text: '`bat`',
        explanation: 'Strings cannot be changed in place.',
      },
      {
        id: 'b',
        text: '`cat`',
        explanation: 'The assignment is silently ignored.',
      },
      {
        id: 'c',
        text: '`b`',
        explanation: 'The variable still holds the whole original string.',
      },
      {
        id: 'd',
        text: '`undefined`',
        explanation: 'The variable is never reassigned.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      "JavaScript strings are immutable. Writing to an index does nothing (in strict mode it throws a TypeError). To change a character, build a new string, as in `'b' + word.slice(1)`. Building a string in a loop with `+=` can therefore be costly, so join an array instead.",
    hint: 'Can a string be modified after it is created?',
  },
  {
    id: 'ds-cycle-fast-slow',
    topic: 'data-structures',
    level: 'mid',
    tags: ['linked-lists'],
    prompt:
      'How can you detect a cycle in a singly linked list with O(1) extra space?',
    choices: [
      {
        id: 'a',
        text: 'Move pointers at speeds 1 and 2; if they ever meet, there is a cycle',
        explanation: 'Floyd’s fast/slow pointers.',
      },
      {
        id: 'b',
        text: 'Store every visited node in a set and stop on a repeat',
        explanation: 'That works, but uses O(n) space.',
      },
      {
        id: 'c',
        text: 'Count nodes and report a cycle once the count passes 1,000',
        explanation: 'A long list without a cycle would be reported wrongly.',
      },
      {
        id: 'd',
        text: 'Walk the list until you reach a node whose `next` is null',
        explanation:
          'That never finishes when there is a cycle, so it can only confirm there is none.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Inside a cycle the fast pointer gains one step per move on the slow pointer, so it must land on it. Without a cycle the fast pointer reaches null. This is Floyd’s algorithm, O(n) time and O(1) space.',
    hint: 'Picture two runners on a circular track at different speeds.',
  },
  {
    id: 'ds-preorder-output',
    topic: 'data-structures',
    level: 'mid',
    tags: ['trees'],
    prompt: 'What is the pre-order traversal of this tree?',
    code: '      4\n     / \\\n    2   6\n   / \\\n  1   3',
    choices: [
      {
        id: 'a',
        text: '`4 2 1 3 6`',
        explanation: 'Node, then left subtree, then right subtree.',
      },
      {
        id: 'b',
        text: '`1 2 3 4 6`',
        explanation: 'That is in-order (left, node, right).',
      },
      {
        id: 'c',
        text: '`1 3 2 6 4`',
        explanation: 'That is post-order (left, right, node).',
      },
      {
        id: 'd',
        text: '`4 2 6 1 3`',
        explanation: 'That is level order (breadth-first).',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Pre-order visits a node before its children: 4, then the whole left subtree (2, 1, 3), then the right (6). Pre-order is used to copy or serialize a tree, because each parent comes before its children.',
    hint: 'The “pre” says when the node itself is visited, compared with its children.',
  },
  {
    id: 'ds-queue-two-stacks',
    topic: 'data-structures',
    level: 'mid',
    tags: ['stacks-queues', 'big-o'],
    prompt:
      'A queue is built from two stacks: push onto `in`, and when `out` is empty, pop everything from `in` onto `out` before popping from `out`. What is the amortized cost per operation?',
    choices: [
      {
        id: 'a',
        text: 'O(1)',
        explanation: 'Each item moves from `in` to `out` at most once.',
      },
      {
        id: 'b',
        text: 'O(n)',
        explanation:
          'A single dequeue can be O(n), but that cost is spread over many cheap ones.',
      },
      {
        id: 'c',
        text: 'O(log n)',
        explanation: 'Nothing here halves the work.',
      },
      {
        id: 'd',
        text: 'O(n²)',
        explanation: 'No item is ever moved more than once.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Every item is pushed onto `in` once, moved to `out` once and popped once, so n operations cost O(n) in total, which is O(1) each on average. The occasional transfer is expensive but rare.',
    hint: 'Count how many times one item can ever be moved.',
  },
  {
    id: 'ds-adjacency-matrix',
    topic: 'data-structures',
    level: 'mid',
    tags: ['graphs'],
    prompt: 'When is an adjacency matrix a better choice than adjacency lists?',
    choices: [
      {
        id: 'a',
        text: 'When the graph is dense and you need fast “is there an edge?” checks',
        explanation:
          'O(1) edge lookup, and little space is wasted when most pairs are connected.',
      },
      {
        id: 'b',
        text: 'When the graph has millions of nodes but only a few edges each',
        explanation: 'A matrix would need n² cells, almost all empty.',
      },
      {
        id: 'c',
        text: 'When you often iterate over every neighbor of each node',
        explanation:
          'A matrix scans the whole row, O(n), even for few neighbors.',
      },
      {
        id: 'd',
        text: 'Never; lists are always better in both time and space',
        explanation:
          'Dense graphs and some algorithms, such as Floyd–Warshall, suit matrices.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A matrix uses O(V²) space and answers edge queries in O(1). Lists use O(V + E) and make neighbor iteration fast. Pick the matrix when E is close to V², or when constant-time edge checks dominate the work.',
    hint: 'Compare the space each one uses as the edge count grows.',
  },
  {
    id: 'ds-trie-prefix-cost',
    topic: 'data-structures',
    level: 'senior',
    tags: ['trees', 'arrays-strings'],
    prompt:
      'An autocomplete box stores 2 million words in a trie. What is the cost of finding the node for a prefix of length L?',
    choices: [
      {
        id: 'a',
        text: 'O(L), whatever the number of words',
        explanation: 'One step per character of the prefix.',
      },
      {
        id: 'b',
        text: 'O(log n) in the number of words',
        explanation: 'That is the cost for a balanced tree of whole words.',
      },
      {
        id: 'c',
        text: 'O(n · L)',
        explanation: 'That is scanning every word, which a trie avoids.',
      },
      {
        id: 'd',
        text: 'O(1)',
        explanation: 'You still walk one node per character.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A trie walks one edge per character, so reaching the prefix node is O(L) whether it holds a thousand words or millions. Listing completions then costs the size of that subtree, so real systems store the top suggestions at each node.',
    hint: 'What does the trie do for each character you type?',
  },
  {
    id: 'ds-lru-structures',
    topic: 'data-structures',
    level: 'senior',
    tags: ['hash-tables', 'linked-lists'],
    prompt:
      'An LRU cache needs O(1) `get` and `put`, evicting the least recently used key when full. Which combination gives that?',
    choices: [
      {
        id: 'a',
        text: 'A hash map to nodes plus a doubly linked list in recency order',
        explanation:
          'The map finds the node, and the list moves or evicts it in O(1).',
      },
      {
        id: 'b',
        text: 'An array of keys sorted by last-used time, with binary search',
        explanation: 'Moving an item to the end is O(n).',
      },
      {
        id: 'c',
        text: 'A min-heap keyed by last-used time, plus a hash map to entries',
        explanation: 'Updating a key’s time in the heap is O(log n), not O(1).',
      },
      {
        id: 'd',
        text: 'A hash map alone, storing a last-used timestamp per key',
        explanation:
          'Finding the least recently used key means scanning every timestamp, which is O(n).',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The map gives O(1) lookup. The doubly linked list keeps recency order, with O(1) unlink and move-to-front because each node knows its neighbors. Evict from the tail. In JavaScript, a `Map` keeps insertion order, so deleting and re-setting a key gives the same effect.',
    hint: 'One structure finds the key fast, the other keeps the order cheaply.',
  },
  {
    id: 'ds-running-median',
    topic: 'data-structures',
    level: 'senior',
    tags: ['heaps'],
    prompt:
      'Numbers arrive one at a time, and after each one you must report the median. Which structure gives O(log n) per insert?',
    choices: [
      {
        id: 'a',
        text: 'A max-heap for the lower half and a min-heap for the upper half',
        explanation: 'The median is at the top of one or both heaps.',
      },
      {
        id: 'b',
        text: 'An array kept sorted, using insertion sort after each number',
        explanation: 'Insertion shifts elements, so each insert is O(n).',
      },
      {
        id: 'c',
        text: 'A hash map of counts, scanned for the middle value',
        explanation:
          'A hash map has no order, so the middle cannot be found quickly.',
      },
      {
        id: 'd',
        text: 'One min-heap holding every number seen so far',
        explanation: 'A single heap only exposes its smallest value.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Keep the smaller half in a max-heap and the larger half in a min-heap, and rebalance so their sizes differ by at most one. Each insert is O(log n), and the median is read from the tops in O(1).',
    hint: 'The median splits the data into two halves. What do you need from each half?',
  },
  {
    id: 'ds-directed-cycle',
    topic: 'data-structures',
    level: 'senior',
    tags: ['graphs'],
    prompt:
      'You detect cycles in a directed dependency graph with DFS. Why is a single `visited` set not enough?',
    choices: [
      {
        id: 'a',
        text: 'A visited node seen from another branch is not a cycle; track the current path',
        explanation: 'Only an edge back to the current path is a cycle.',
      },
      {
        id: 'b',
        text: 'DFS cannot detect cycles in directed graphs, only in undirected ones',
        explanation: 'It can, with three states per node.',
      },
      {
        id: 'c',
        text: 'A `visited` set grows too large on deep dependency graphs',
        explanation: 'Memory is not the issue. The answers would be wrong.',
      },
      {
        id: 'd',
        text: 'Directed graphs need BFS, which visits each node exactly once',
        explanation:
          'BFS can detect cycles too (Kahn’s algorithm), but DFS works fine.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'In a diamond A→B, A→C, B→D, C→D, D is visited twice with no cycle. Mark nodes as unvisited, in progress (on the current DFS path) or done. A cycle exists only when you reach an in-progress node.',
    hint: 'Think of two different paths that lead to the same node.',
  },
  {
    id: 'ds-btree-disk',
    topic: 'data-structures',
    level: 'staff',
    tags: ['trees', 'databases'],
    prompt:
      'Why do databases index with B-trees rather than balanced binary search trees?',
    choices: [
      {
        id: 'a',
        text: 'High fanout keeps the tree shallow, so lookups read few disk pages',
        explanation:
          'Hundreds of keys per node means 3–4 levels for billions of rows.',
      },
      {
        id: 'b',
        text: 'B-trees have a better big-O lookup time than balanced BSTs',
        explanation:
          'Both are O(log n). The difference is the base of the log and the I/O pattern.',
      },
      {
        id: 'c',
        text: 'Binary search trees cannot be serialized to disk pages',
        explanation: 'They can, but each level would cost another disk read.',
      },
      {
        id: 'd',
        text: 'B-trees never need rebalancing as rows are inserted',
        explanation: 'They split and merge nodes to stay balanced.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Storage is read in pages. A B-tree node fills a page with hundreds of keys, so the height is log base ~500 of n. A binary tree with a billion keys is about 30 levels deep, which could mean 30 random reads per lookup.',
    hint: 'The cost that matters is the number of disk reads, not comparisons.',
  },
  {
    id: 'ds-heavy-hitters',
    topic: 'data-structures',
    level: 'staff',
    tags: ['heaps', 'hash-tables'],
    prompt:
      'You need the top 100 most frequent search terms per minute from a stream of billions, within a fixed amount of memory. What fits best?',
    choices: [
      {
        id: 'a',
        text: 'A count-min sketch for approximate counts, plus a small top-k heap',
        explanation:
          'Fixed memory, and errors only overcount, by a bounded amount.',
      },
      {
        id: 'b',
        text: 'An exact hash map of every term, cleared each minute',
        explanation:
          'Memory grows with the number of distinct terms, which is unbounded.',
      },
      {
        id: 'c',
        text: 'Sort the whole minute’s stream and count runs of equal terms',
        explanation: 'Far too slow and memory hungry at this volume.',
      },
      {
        id: 'd',
        text: 'Sample 1 in 1,000 events and count those exactly',
        explanation:
          'Works for very common terms, but the error is worse for the same memory.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A count-min sketch is a small grid of counters indexed by several hashes. It estimates any term’s count in fixed space and never undercounts. A min-heap of size 100 keeps the current leaders. Algorithms like Space-Saving solve the same problem.',
    hint: 'You cannot store every distinct term. What can you afford to get slightly wrong?',
  },
  {
    id: 'ds-crdt-collab',
    topic: 'data-structures',
    level: 'staff',
    tags: ['system-design'],
    prompt:
      'A notes app must let users edit offline on several devices and merge without conflicts or a central lock. Which approach fits?',
    choices: [
      {
        id: 'a',
        text: 'CRDTs, whose concurrent edits always merge to the same result',
        explanation: 'Any order of merges converges.',
      },
      {
        id: 'b',
        text: 'Last write wins on the whole note, by device timestamp',
        explanation:
          'Concurrent edits on two devices would silently lose one side.',
      },
      {
        id: 'c',
        text: 'Lock the note on the server while anyone edits',
        explanation: 'Offline devices cannot reach the lock.',
      },
      {
        id: 'd',
        text: 'Ask users to resolve every conflict by hand on sync',
        explanation: 'Frequent prompts make offline editing painful.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Conflict-free replicated data types (for example sequence CRDTs for text) are designed so that replicas applying the same set of operations, in any order, reach the same state. Libraries like Yjs and Automerge use them for offline-first collaboration.',
    hint: 'You need merges that give the same result no matter which device syncs first.',
  },
  {
    id: 'ds-spatial-index',
    topic: 'data-structures',
    level: 'staff',
    tags: ['trees', 'system-design'],
    prompt:
      'A ride app must find the drivers nearest to a rider, among 1 million drivers whose locations update every few seconds. What should index them?',
    choices: [
      {
        id: 'a',
        text: 'A spatial index such as geohash cells, a quadtree or H3 hexagons',
        explanation: 'Look up the rider’s cell and its neighbors only.',
      },
      {
        id: 'b',
        text: 'A B-tree on latitude, filtered by longitude in the query',
        explanation:
          'Many drivers share a latitude band thousands of miles wide.',
      },
      {
        id: 'c',
        text: 'Scan every driver per request and sort them by distance',
        explanation: 'A million distance checks per request does not scale.',
      },
      {
        id: 'd',
        text: 'A hash map from exact coordinates to the driver there',
        explanation: 'Exact matches are useless for “nearby” queries.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Spatial indexes map 2D positions into cells, so nearby points share cells or prefixes. A query checks the rider’s cell and neighbors, then ranks a small candidate set. Frequent location updates just move a driver between cells, which is cheap.',
    hint: 'Nearness is two-dimensional. How do you group points that are close together?',
  },
  {
    id: 'ds-recursion-stack-overflow',
    topic: 'data-structures',
    level: 'mid',
    tags: ['trees', 'stacks-queues'],
    prompt:
      'A recursive depth-first search works on most trees but crashes with \u201cMaximum call stack size exceeded\u201d on one that is 100,000 levels deep. What is the fix?',
    choices: [
      {
        id: 'a',
        text: 'Rewrite it with an explicit stack in a loop',
        explanation:
          'The stack then lives on the heap, which can grow much larger.',
      },
      {
        id: 'b',
        text: 'Switch from depth-first to a recursive breadth-first search',
        explanation: 'Recursive BFS still recurses once per level.',
      },
      {
        id: 'c',
        text: 'Add memoization so each node is visited only once',
        explanation: 'Each node is already visited once. Depth is the problem.',
      },
      {
        id: 'd',
        text: 'Wrap the recursive call in a `try`/`catch` block',
        explanation: 'Catching the error does not finish the traversal.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Each recursive call adds a frame to the call stack, which has a fixed, fairly small size. A very deep tree needs more frames than fit, so the stack overflows. An explicit stack array lives on the heap, which can grow far larger, and gives the same visiting order. Most JavaScript engines do not perform tail-call optimization, so rewriting as a tail call does not help.',
    hint: 'The limit is on how many calls can be waiting at once. Where else could that pending work live?',
  },
]);
