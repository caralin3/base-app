import { definePseudocode } from '../define';

export const dataStructuresPseudocode = definePseudocode([
  {
    id: 'ds-pseudo-bfs',
    topic: 'data-structures',
    level: 'mid',
    tags: ['graphs'],
    name: 'Breadth-first search',
    pattern: 'bfs',
    summary:
      'Visit a graph level by level from a start node, giving the fewest edges to every reachable node.',
    lines: [
      'function bfs(graph, start)',
      '  dist = { start: 0 }',
      '  queue = [start]',
      '  while queue is not empty',
      '    node = remove first item of queue',
      '    for each next in graph[node]',
      '      if next is not in dist',
      '        dist[next] = dist[node] + 1',
      '        add next to end of queue',
      '  return dist',
    ],
    // `dist` and `queue` can be set up in either order, and a newly found
    // node can be queued before or after its distance is recorded.
    acceptedOrders: [
      [0, 2, 1, 3, 4, 5, 6, 7, 8, 9],
      [0, 1, 2, 3, 4, 5, 6, 8, 7, 9],
      [0, 2, 1, 3, 4, 5, 6, 8, 7, 9],
    ],
    distractorNames: [
      'Depth-first search',
      "Dijkstra's algorithm",
      'Topological sort',
    ],
    bugVariants: [
      {
        lineIndex: 6,
        wrongLine: '      if next != node',
        why: 'Without checking `dist`, nodes are queued again every time they are reached. On a graph with a cycle the queue never empties.',
      },
      {
        lineIndex: 4,
        wrongLine: '    node = remove last item of queue',
        why: 'Taking from the back makes the queue a stack. That explores depth-first, so the first distance recorded is not always the shortest.',
      },
      {
        lineIndex: 7,
        wrongLine: '        dist[next] = dist[node]',
        why: 'Each step away from the start adds one edge. Without `+ 1`, every distance stays 0.',
      },
    ],
    explanation:
      'A queue hands out nodes in the order they were found, so every node at distance d is processed before any at d + 1. Recording a node in `dist` when it is first queued stops it being queued twice.',
    time: 'O(V + E)',
    space: 'O(V)',
  },
  {
    id: 'ds-pseudo-dfs',
    topic: 'data-structures',
    level: 'mid',
    tags: ['graphs'],
    name: 'Depth-first search',
    pattern: 'dfs',
    summary:
      'Explore a graph by following one path as deep as it goes before backing up, using an explicit stack.',
    lines: [
      'function dfs(graph, start)',
      '  visited = empty set',
      '  stack = [start]',
      '  while stack is not empty',
      '    node = pop from stack',
      '    if node is in visited',
      '      continue',
      '    add node to visited',
      '    for each next in graph[node]',
      '      if next is not in visited',
      '        push next onto stack',
      '  return visited',
    ],
    // `visited` and `stack` can be set up in either order.
    acceptedOrders: [[0, 2, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
    distractorNames: [
      'Breadth-first search',
      'Dijkstra’s algorithm',
      'Topological sort',
    ],
    bugVariants: [
      {
        lineIndex: 4,
        wrongLine: '    node = remove first item of stack',
        why: 'Taking from the front turns the stack into a queue, so the search spreads level by level (breadth-first) instead of going deep.',
      },
      {
        lineIndex: 5,
        wrongLine: '    if node is not in visited',
        why: 'The check is inverted: every new node is skipped, so nothing is ever added to `visited`.',
      },
      {
        lineIndex: 10,
        wrongLine: '        push node onto stack',
        why: 'This pushes the current node again instead of its neighbor. It is skipped as already visited, so the search never leaves the start.',
      },
    ],
    explanation:
      'The stack always holds nodes waiting to be explored, and the most recently found one is explored next, which drives the search deep. A node can be pushed more than once before it is visited, so the visited check happens when it is popped.',
    time: 'O(V + E)',
    space: 'O(V + E)',
  },
  {
    id: 'ds-pseudo-heap-push',
    topic: 'data-structures',
    level: 'mid',
    tags: ['heaps'],
    name: 'Heap insert (sift up)',
    pattern: 'top-k',
    summary:
      'Add a value to an array-based min-heap and move it up until its parent is no larger.',
    lines: [
      'function heapPush(heap, value)',
      '  append value to heap',
      '  i = length(heap) - 1',
      '  while i > 0',
      '    parent = floor((i - 1) / 2)',
      '    if heap[parent] <= heap[i]',
      '      break',
      '    swap heap[parent] and heap[i]',
      '    i = parent',
    ],
    distractorNames: [
      'Insertion sort',
      'Heap pop (sift down)',
      'Binary search',
    ],
    bugVariants: [
      {
        lineIndex: 4,
        wrongLine: '    parent = floor(i / 2)',
        why: 'With 0-based indexes, the parent of i is (i − 1) / 2. Using i / 2 picks the wrong node, for example index 1 instead of 0 for i = 2.',
      },
      {
        lineIndex: 5,
        wrongLine: '    if heap[parent] >= heap[i]',
        why: 'This stops when the parent is larger and swaps when it is smaller, which breaks the min-heap rule.',
      },
      {
        lineIndex: 8,
        wrongLine: '    i = i - 1',
        why: 'After the swap, the new value sits at the parent’s index. Moving to i − 1 follows a different node.',
      },
    ],
    explanation:
      'A new value goes at the end, the only spot that keeps the tree complete. It may be smaller than its parent, so it swaps upward until the parent is smaller or it reaches the root. The tree is O(log n) tall, so at most that many swaps happen.',
    time: 'O(log n)',
    space: 'O(1)',
  },
  {
    id: 'ds-pseudo-union-find',
    topic: 'data-structures',
    level: 'senior',
    tags: ['graphs'],
    name: 'Union-find',
    pattern: 'union-find',
    summary:
      'Track which items are in the same group, merging groups and finding a group’s representative in nearly constant time.',
    lines: [
      'function find(parent, x)',
      '  while parent[x] != x',
      '    parent[x] = parent[parent[x]]',
      '    x = parent[x]',
      '  return x',
      'function union(parent, size, a, b)',
      '  ra = find(parent, a)',
      '  rb = find(parent, b)',
      '  if ra == rb',
      '    return false',
      '  if size[ra] < size[rb]',
      '    swap ra and rb',
      '  parent[rb] = ra',
      '  size[ra] = size[ra] + size[rb]',
      '  return true',
    ],
    // The two finds, and the last two updates, can go in either order.
    acceptedOrders: [
      [0, 1, 2, 3, 4, 5, 7, 6, 8, 9, 10, 11, 12, 13, 14],
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 12, 14],
      [0, 1, 2, 3, 4, 5, 7, 6, 8, 9, 10, 11, 13, 12, 14],
    ],
    distractorNames: [
      'Depth-first search',
      'Topological sort',
      'Binary search tree insert',
    ],
    bugVariants: [
      {
        lineIndex: 8,
        wrongLine: '  if ra != rb',
        why: 'Inverted: it returns early exactly when the groups are different, so separate groups are never merged.',
      },
      {
        lineIndex: 10,
        wrongLine: '  if size[ra] > size[rb]',
        why: 'This hangs the larger tree under the smaller one, so trees grow tall and every find gets slower.',
      },
      {
        lineIndex: 12,
        wrongLine: '  parent[ra] = rb',
        why: 'The size of `ra` is updated, but `ra` was attached under `rb`. The sizes no longer match the trees, so later unions balance badly.',
      },
    ],
    explanation:
      'Each group is a tree, and its root is the representative. Path halving in `find` points nodes at their grandparents as it walks, flattening the tree. Union by size attaches the smaller tree under the larger. Together they make each operation cost O(α(n)), which is effectively constant.',
    time: 'O(α(n)) per operation',
    space: 'O(n)',
  },
  {
    id: 'ds-pseudo-lru-cache',
    topic: 'data-structures',
    level: 'senior',
    tags: ['hash-tables', 'linked-lists'],
    name: 'LRU cache',
    pattern: 'design',
    summary:
      'A fixed-size cache that evicts the least recently used entry, using a hash map plus a doubly linked list ordered by recency.',
    lines: [
      'function get(cache, key)',
      '  if key is not in cache.map',
      '    return -1',
      '  node = cache.map[key]',
      '  move node to front of cache.list',
      '  return node.value',
      'function put(cache, key, value)',
      '  if key is in cache.map',
      '    remove cache.map[key] from cache.list',
      '  node = new node(key, value)',
      '  add node to front of cache.list',
      '  cache.map[key] = node',
      '  if size of cache.map > cache.capacity',
      '    oldest = remove last node of cache.list',
      '    delete oldest.key from cache.map',
    ],
    // The new node can be added to the list and the map in either order.
    acceptedOrders: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 10, 12, 13, 14]],
    distractorNames: [
      'FIFO cache',
      'Least-frequently-used cache',
      'Write-through cache',
    ],
    bugVariants: [
      {
        lineIndex: 4,
        wrongLine: '  move node to back of cache.list',
        why: 'A read must make the entry the most recent. Moving it to the back marks it as the next one to evict.',
      },
      {
        lineIndex: 12,
        wrongLine: '  if size of cache.map >= cache.capacity',
        why: 'This evicts as soon as the cache is full, so it never holds more than capacity − 1 entries.',
      },
      {
        lineIndex: 13,
        wrongLine: '    oldest = remove first node of cache.list',
        why: 'The front holds the entry that was just added. Evicting it throws away the newest item instead of the oldest.',
      },
    ],
    explanation:
      'The map finds a node in O(1), and the doubly linked list keeps nodes in recency order so moving a node to the front and dropping the tail are O(1). Each list node stores its key so the map entry can be deleted on eviction.',
    time: 'O(1) per operation',
    space: 'O(capacity)',
  },
]);
