import { defineFlashcards } from '../define';

export const algorithmsFlashcards = defineFlashcards([
  {
    id: 'al-card-stable-sort',
    topic: 'algorithms',
    level: 'beginner',
    tags: ['sorting-searching'],
    front: 'What makes a sorting algorithm stable?',
    back: 'Items that compare as equal keep their original relative order. That matters when you sort by one key after another, such as by name and then by team.',
  },
  {
    id: 'al-card-bfs-shortest-path',
    topic: 'algorithms',
    level: 'mid',
    tags: ['graphs'],
    front: 'Why does BFS find the shortest path in an unweighted graph?',
    back: 'It visits nodes in order of distance from the start: every node one edge away, then two, and so on. The first time it reaches a node is therefore along a path with the fewest edges.',
  },
]);
