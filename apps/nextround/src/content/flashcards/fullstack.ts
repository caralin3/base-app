import { defineFlashcards } from '../define';

export const fullstackFlashcards = defineFlashcards([
  {
    id: 'fs-card-cors-preflight',
    topic: 'fullstack',
    level: 'mid',
    tags: ['http-apis', 'security'],
    front: 'Why does the browser send a CORS preflight request?',
    back: 'For cross-origin requests that are not "simple" (for example a JSON body or a custom header), the browser first sends `OPTIONS` to ask whether the server allows that origin, method and headers. The real request is sent only if the answer allows it.',
  },
  {
    id: 'fs-card-cache-invalidation',
    topic: 'fullstack',
    level: 'senior',
    tags: ['caching', 'system-design'],
    front: 'Name two ways to keep a cache from serving stale data.',
    back: 'Expire entries with a TTL, and delete or update the entry when the source of truth changes (write-through or invalidate-on-write). Short TTLs bound staleness; explicit invalidation removes it but must not miss a write path.',
  },
]);
