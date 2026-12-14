import { defineNotes } from '../define';

export const backendNotes = defineNotes([
  {
    tag: 'http-apis',
    title: 'HTTP semantics for API design',
    body: [
      {
        type: 'p',
        text: 'Each HTTP method carries a promise. `GET`, `HEAD` and `OPTIONS` are safe: they should not change anything. `PUT` and `DELETE` are idempotent: sending the same request twice leaves the server in the same state as sending it once. `POST` makes neither promise, which is why retrying a `POST` can create duplicates.',
      },
      {
        type: 'p',
        text: 'Status codes tell the client what to do next. 2xx means it worked. 4xx means the request needs to change: `400` malformed, `401` not authenticated, `403` authenticated but not allowed, `404` not found, `409` conflicts with current state, `429` slow down. 5xx means the server failed and a retry may help.',
      },
      {
        type: 'list',
        items: [
          'Make retries safe with an idempotency key on unsafe requests.',
          'Paginate large collections with a cursor rather than an offset when data changes often.',
          'Version the API, or evolve it only by adding optional fields.',
        ],
      },
    ],
    keyPoints: [
      'Safe methods do not change state; idempotent ones can be repeated safely.',
      '`401` means "who are you?"; `403` means "you can’t do that".',
      '4xx asks the client to change the request; 5xx is the server’s fault.',
      'Idempotency keys let clients retry unsafe requests without duplicates.',
    ],
    relatedItemIds: [
      'be-idempotent-methods',
      'be-card-status-401-403',
      'fs-card-cors-preflight',
    ],
  },
  {
    tag: 'databases',
    title: 'Indexes and query patterns',
    body: [
      {
        type: 'p',
        text: 'An index is a sorted copy of some columns that points back to the rows, usually stored as a B-tree. It turns a full table scan into a short walk down the tree, at the cost of extra storage and slower writes, since every insert and update must keep the index in order.',
      },
      {
        type: 'p',
        text: 'A composite index on `(a, b)` is sorted by `a` first, then by `b` within each `a`. It helps queries that filter on `a`, or on `a` and `b`, but not queries that filter only on `b`: the leftmost columns must be used.',
      },
      {
        type: 'p',
        text: 'The N+1 problem is one query for a list, then one more query per row to load something related. It looks fine with ten rows and falls over with ten thousand. Fetch the related rows in one query with a join or an `IN (...)` list instead.',
      },
    ],
    keyPoints: [
      'Indexes speed up reads and slow down writes.',
      'Composite indexes follow the leftmost-prefix rule.',
      'Watch for N+1 queries when loading related data in a loop.',
      'Check the query plan instead of guessing which index is used.',
    ],
    relatedItemIds: ['be-composite-index-order', 'be-card-n-plus-one'],
  },
]);
