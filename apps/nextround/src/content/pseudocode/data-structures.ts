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
]);
