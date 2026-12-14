import { defineFlashcards } from '../define';

export const backendFlashcards = defineFlashcards([
  {
    id: 'be-card-status-401-403',
    topic: 'backend',
    level: 'beginner',
    tags: ['http-apis', 'auth'],
    front: 'HTTP 401 vs 403: what does each mean?',
    back: '401 Unauthorized: the server does not know who you are (missing or invalid credentials). 403 Forbidden: it knows who you are, but you are not allowed to do this.',
  },
  {
    id: 'be-card-n-plus-one',
    topic: 'backend',
    level: 'mid',
    tags: ['databases'],
    front: 'What is the N+1 query problem?',
    back: 'Loading a list with one query, then running one more query per row to fetch related data: N+1 round trips. Fix it with a join, or by batching the related lookups into a single `WHERE id IN (...)` query.',
  },
]);
