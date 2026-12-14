import { defineMcqs } from '../define';

export const backendMcqs = defineMcqs([
  {
    id: 'be-idempotent-methods',
    topic: 'backend',
    level: 'mid',
    tags: ['http-apis'],
    prompt: 'Which of these HTTP methods are idempotent by definition?',
    choices: [
      {
        id: 'a',
        text: '`PUT`',
        explanation:
          'Putting the same representation twice leaves the same state.',
      },
      {
        id: 'b',
        text: '`DELETE`',
        explanation:
          'Deleting twice leaves the resource deleted, even if the second response differs.',
      },
      {
        id: 'c',
        text: '`POST`',
        explanation: 'Each `POST` may create a new resource or side effect.',
      },
      {
        id: 'd',
        text: '`PATCH`',
        explanation:
          'A patch like "increment by 1" changes state again each time, so it is not guaranteed idempotent.',
      },
    ],
    correctChoiceIds: ['a', 'b'],
    explanation:
      'A method is idempotent when repeating the same request has the same effect on the server as sending it once. That matters for safe retries: clients and proxies can retry `PUT` and `DELETE`, while `POST` needs an idempotency key to be retried safely.',
    hint: 'Imagine the client retries after a timeout. Which requests leave the server in the same state either way?',
  },
  {
    id: 'be-composite-index-order',
    topic: 'backend',
    level: 'senior',
    tags: ['databases'],
    prompt:
      "A large table is queried with `WHERE status = 'open' ORDER BY created_at DESC LIMIT 20`. Which index helps this query most?",
    choices: [
      {
        id: 'a',
        text: 'Two separate indexes: one on `status`, one on `created_at`',
        explanation:
          'The database usually picks one of them, so it still filters or sorts many rows.',
      },
      {
        id: 'b',
        text: 'A composite index on `(status, created_at)`',
        explanation:
          'Equality column first, then the sort column: the first 20 matching entries are already in order.',
      },
      {
        id: 'c',
        text: 'A composite index on `(created_at, status)`',
        explanation:
          'The index is ordered by time, so it walks entries and skips the ones that are not open.',
      },
      {
        id: 'd',
        text: 'An index on `status` only',
        explanation:
          'It finds the open rows, but they still have to be sorted before the limit applies.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Put equality filters first and the sort column after them. With `(status, created_at)`, all open rows sit together in the index in time order, so the database reads the 20 newest and stops, with no sort step.',
    hint: 'Think about which index lets the database read exactly 20 entries and stop.',
  },
]);
