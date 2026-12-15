import type { Topic } from '@/lib/types/content';

export type TagInfo = { id: string; label: string; topic: Topic };

/** Problem-solving patterns, shared by coding problems and pseudocode drills. */
export const PATTERNS = {
  'hash-map': 'Hash map lookup',
  'two-pointers': 'Two pointers',
  'sliding-window': 'Sliding window',
  'binary-search': 'Binary search',
  stack: 'Stack',
  bfs: 'Breadth-first search',
  dfs: 'Depth-first search',
  'dynamic-programming': 'Dynamic programming',
  backtracking: 'Backtracking',
  'top-k': 'Heap / top-K',
  'topological-sort': 'Topological sort',
  'union-find': 'Union-find',
  'divide-and-conquer': 'Divide and conquer',
  'shortest-path': 'Shortest path',
  design: 'Data structure design',
} as const;
export type PatternId = keyof typeof PATTERNS;

export const patternTag = (pattern: string) => `pattern:${pattern}`;

const subjectTags: TagInfo[] = [
  // Frontend
  { id: 'javascript', label: 'JavaScript fundamentals', topic: 'frontend' },
  { id: 'typescript', label: 'TypeScript', topic: 'frontend' },
  { id: 'react', label: 'React', topic: 'frontend' },
  { id: 'html', label: 'HTML', topic: 'frontend' },
  { id: 'semantic-html', label: 'Semantic HTML', topic: 'frontend' },
  { id: 'css', label: 'CSS', topic: 'frontend' },
  { id: 'css-specificity', label: 'CSS specificity', topic: 'frontend' },
  {
    id: 'browser-performance',
    label: 'Browser performance',
    topic: 'frontend',
  },
  { id: 'accessibility', label: 'Accessibility', topic: 'frontend' },
  // Backend
  { id: 'http-apis', label: 'HTTP & APIs', topic: 'backend' },
  { id: 'databases', label: 'Databases & SQL', topic: 'backend' },
  { id: 'caching', label: 'Caching', topic: 'backend' },
  { id: 'concurrency', label: 'Concurrency', topic: 'backend' },
  { id: 'security', label: 'Security', topic: 'backend' },
  // Full-stack
  { id: 'auth', label: 'Authentication & sessions', topic: 'fullstack' },
  { id: 'system-design', label: 'System design', topic: 'fullstack' },
  { id: 'testing', label: 'Testing & delivery', topic: 'fullstack' },
  // Data structures
  { id: 'arrays-strings', label: 'Arrays & strings', topic: 'data-structures' },
  { id: 'hash-tables', label: 'Hash tables', topic: 'data-structures' },
  { id: 'linked-lists', label: 'Linked lists', topic: 'data-structures' },
  { id: 'stacks-queues', label: 'Stacks & queues', topic: 'data-structures' },
  { id: 'trees', label: 'Trees', topic: 'data-structures' },
  { id: 'graphs', label: 'Graphs', topic: 'data-structures' },
  { id: 'heaps', label: 'Heaps', topic: 'data-structures' },
  // Algorithms
  { id: 'big-o', label: 'Big-O & complexity', topic: 'algorithms' },
  {
    id: 'sorting-searching',
    label: 'Sorting & searching',
    topic: 'algorithms',
  },
  { id: 'greedy', label: 'Greedy algorithms', topic: 'algorithms' },
];

const patternTags: TagInfo[] = Object.entries(PATTERNS).map(([id, label]) => ({
  id: patternTag(id),
  label: `Pattern: ${label}`,
  topic: 'algorithms',
}));

export const TAGS: TagInfo[] = [...subjectTags, ...patternTags];

const tagsById = new Map(TAGS.map((t) => [t.id, t]));

export const getTag = (tagId: string) => tagsById.get(tagId);

export const tagLabel = (tagId: string) => tagsById.get(tagId)?.label ?? tagId;

export const patternLabel = (pattern: string) =>
  (PATTERNS as Record<string, string>)[pattern] ?? pattern;

/** The tag that complexity drills feed. */
export const COMPLEXITY_TAG = 'big-o';
