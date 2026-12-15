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
  {
    id: 'be-status-created',
    topic: 'backend',
    level: 'beginner',
    tags: ['http-apis'],
    prompt:
      '`POST /orders` creates a new order. Which status code fits a successful response best?',
    choices: [
      {
        id: 'a',
        text: '200 OK',
        explanation:
          'Acceptable, but less precise than the code made for this case.',
      },
      {
        id: 'b',
        text: '201 Created',
        explanation:
          'It says a resource was created, usually with a `Location` header pointing at it.',
      },
      {
        id: 'c',
        text: '204 No Content',
        explanation:
          '204 means success with no body, which hides the new order’s id.',
      },
      {
        id: 'd',
        text: '302 Found',
        explanation: '302 is a redirect, not a success result.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Status codes let clients react without parsing the body. 201 says the request created something new; pair it with a `Location` header and, usually, the created resource in the body.',
    hint: 'One 2xx code exists specifically for “a new resource now exists”.',
  },
  {
    id: 'be-sql-injection',
    topic: 'backend',
    level: 'beginner',
    tags: ['security', 'databases'],
    prompt: 'What is the most reliable defense against SQL injection?',
    code: '// risky\ndb.query("SELECT * FROM users WHERE email = \'" + email + "\'");',
    choices: [
      {
        id: 'a',
        text: 'Parameterized queries, so input is sent separately from the SQL text',
        explanation:
          'The database never parses the input as SQL, whatever it contains.',
      },
      {
        id: 'b',
        text: 'Removing quote characters from the input',
        explanation:
          'Blocklists miss encodings and edge cases, and break legitimate input like O’Brien.',
      },
      {
        id: 'c',
        text: 'Checking input length',
        explanation: 'A short string can still be malicious.',
      },
      {
        id: 'd',
        text: 'Using HTTPS',
        explanation:
          'HTTPS protects data in transit; it does nothing about how the server builds queries.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Injection happens when user input becomes part of the code the database parses. With placeholders (`WHERE email = $1`), the query and the values travel separately, so input is only ever treated as data. ORMs and query builders do this for you as long as you avoid raw string building.',
    hint: 'The fix is about keeping code and data apart, not about cleaning the data.',
  },
  {
    id: 'be-primary-key',
    topic: 'backend',
    level: 'beginner',
    tags: ['databases'],
    prompt: 'What does a primary key guarantee for a table?',
    choices: [
      {
        id: 'a',
        text: 'Each row has a value for it, and no two rows share that value',
        explanation:
          'A primary key is unique and not null, so it identifies exactly one row.',
      },
      {
        id: 'b',
        text: 'Rows are stored in insertion order',
        explanation: 'Physical order is not part of the guarantee.',
      },
      {
        id: 'c',
        text: 'The column is an auto-incrementing number',
        explanation: 'Keys can be UUIDs, text or several columns.',
      },
      {
        id: 'd',
        text: 'Other tables must reference it',
        explanation: 'References are optional foreign keys elsewhere.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A primary key is the row’s identity: unique and never null. Databases index it automatically, which makes lookups by key fast, and other tables can point at it with foreign keys.',
    hint: 'Think about what you need to pick out exactly one row.',
  },
  {
    id: 'be-lost-update',
    topic: 'backend',
    level: 'mid',
    tags: ['concurrency', 'databases'],
    prompt:
      'Two requests run this at the same time on a stock count of 10. The final count is 9. What fixes it?',
    code: "const { stock } = await db.one('SELECT stock FROM items WHERE id = $1', [id]);\nawait db.none('UPDATE items SET stock = $1 WHERE id = $2', [stock - 1, id]);",
    choices: [
      {
        id: 'a',
        text: 'Make the change atomic: `UPDATE items SET stock = stock - 1 WHERE id = $1`',
        explanation:
          'The database applies each decrement to the current value, so none is lost.',
      },
      {
        id: 'b',
        text: 'Add a retry when the update fails',
        explanation:
          'Nothing fails here; both updates succeed and one overwrites the other.',
      },
      {
        id: 'c',
        text: 'Cache `stock` in memory',
        explanation:
          'With several server instances, caches make the race worse.',
      },
      {
        id: 'd',
        text: 'Add an index on `items.id`',
        explanation:
          'An index speeds up lookups but does not order concurrent writes.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'This is a lost update: both requests read 10 and both write 9. Moving the arithmetic into a single `UPDATE` makes it atomic. Other fixes are `SELECT ... FOR UPDATE` inside a transaction, or optimistic locking with a version column that rejects stale writes.',
    hint: 'Where does the read happen relative to the write, and could another request slip in between?',
  },
  {
    id: 'be-cache-control-no-cache',
    topic: 'backend',
    level: 'mid',
    tags: ['caching', 'http-apis'],
    prompt: 'What does `Cache-Control: no-cache` tell a browser?',
    choices: [
      {
        id: 'a',
        text: 'It may store the response, but must check with the server before reusing it',
        explanation:
          'A cheap revalidation (often a 304) still beats downloading the body again.',
      },
      {
        id: 'b',
        text: 'It must never store the response',
        explanation: 'That is `no-store`.',
      },
      {
        id: 'c',
        text: 'It may reuse the response without checking for a day',
        explanation: 'That would be `max-age=86400`.',
      },
      {
        id: 'd',
        text: 'Only CDNs may cache it',
        explanation: 'That is closer to `private` vs `public` and `s-maxage`.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The name is misleading. `no-cache` allows storing but requires revalidation, typically with `If-None-Match` and an ETag; the server answers 304 Not Modified when nothing changed. Use `no-store` for responses that must never be kept, such as sensitive data.',
    hint: 'The name sounds absolute. Compare it with the directive whose name says “store”.',
  },
  {
    id: 'be-non-repeatable-read',
    topic: 'backend',
    level: 'senior',
    tags: ['databases', 'concurrency'],
    prompt:
      'Under READ COMMITTED, a transaction reads the same row twice and gets two different values because another transaction committed in between. What is this anomaly called?',
    choices: [
      {
        id: 'a',
        text: 'Dirty read',
        explanation:
          'A dirty read sees uncommitted data; here the other change was committed.',
      },
      {
        id: 'b',
        text: 'Non-repeatable read',
        explanation:
          'Re-reading the same row gives a different result within one transaction.',
      },
      {
        id: 'c',
        text: 'Phantom read',
        explanation:
          'Phantoms are new rows appearing in a repeated range query.',
      },
      {
        id: 'd',
        text: 'Deadlock',
        explanation:
          'A deadlock is two transactions waiting on each other, not a read anomaly.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'READ COMMITTED takes a fresh snapshot for each statement, so a second read can see another transaction’s commit. REPEATABLE READ keeps one snapshot for the whole transaction and prevents it. Choose the weakest level that is still correct for the workload, since stronger levels mean more conflicts and retries.',
    hint: 'The other transaction committed, and it is the same row both times.',
  },
  {
    id: 'be-password-hashing',
    topic: 'backend',
    level: 'senior',
    tags: ['security'],
    prompt: 'How should a service store user passwords?',
    choices: [
      {
        id: 'a',
        text: 'With a slow, salted password hash such as Argon2id, bcrypt or scrypt',
        explanation:
          'Unique salts defeat precomputed tables, and the cost factor slows down guessing.',
      },
      {
        id: 'b',
        text: 'SHA-256 of the password',
        explanation:
          'Fast hashes let attackers try billions of guesses per second.',
      },
      {
        id: 'c',
        text: 'AES-encrypted with a key on the server',
        explanation: 'Anyone who gets the key gets every password back.',
      },
      {
        id: 'd',
        text: 'Plain text in a restricted table',
        explanation: 'One leak or misused query exposes every password.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Passwords should be verifiable but not recoverable. A password hash adds a per-user salt and is deliberately expensive, with a tunable cost you raise as hardware gets faster. On login, hash the attempt with the stored salt and compare in constant time.',
    hint: 'You want guessing to be expensive and identical passwords to look different.',
  },
  {
    id: 'be-idempotency-keys',
    topic: 'backend',
    level: 'staff',
    tags: ['concurrency', 'http-apis'],
    prompt:
      'A payment provider delivers webhooks at least once, so some arrive twice. How do you make sure each customer is credited once?',
    choices: [
      {
        id: 'a',
        text: 'Store each event id under a unique constraint in the same transaction as the credit, and skip ids already seen',
        explanation:
          'The consumer becomes idempotent: a repeat delivery finds its id and does nothing.',
      },
      {
        id: 'b',
        text: 'Ask the provider for exactly-once delivery',
        explanation:
          'Over an unreliable network, exactly-once delivery is not something a sender can promise.',
      },
      {
        id: 'c',
        text: 'Ignore webhooks that arrive within a second of another',
        explanation:
          'Retries can come minutes later, and distinct events can arrive close together.',
      },
      {
        id: 'd',
        text: 'Keep seen ids in each server’s memory',
        explanation:
          'Memory is lost on restart and not shared between instances.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'At-least-once delivery plus an idempotent consumer gives effectively-once processing. Recording the id and applying the effect in one transaction matters: if they were separate, a crash between them would either drop or double the credit.',
    hint: 'You cannot stop duplicates from arriving, so make processing one twice harmless.',
  },
  {
    id: 'be-shard-key',
    topic: 'backend',
    level: 'staff',
    tags: ['databases', 'system-design'],
    prompt:
      'A multi-tenant SaaS outgrows one database. Almost every query is scoped to one tenant. Which shard key is the best starting point?',
    choices: [
      {
        id: 'a',
        text: '`tenant_id`',
        explanation:
          'Each query hits a single shard. Very large tenants may still need special handling.',
      },
      {
        id: 'b',
        text: '`created_at`',
        explanation:
          'All new writes land on the newest shard, creating one hot spot.',
      },
      {
        id: 'c',
        text: 'A random value per row',
        explanation:
          'Writes spread evenly, but every tenant query must fan out to all shards.',
      },
      {
        id: 'd',
        text: '`country`',
        explanation:
          'A few countries would dominate, and tenants span countries.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A good shard key matches the dominant access pattern and spreads load. Sharding by tenant keeps each tenant’s queries and transactions on one shard. Watch for skew: the largest tenants may need their own shard, so keep a lookup from tenant to shard rather than a fixed hash.',
    hint: 'Pick the key most queries already filter on, then check how evenly it spreads load.',
  },
  {
    id: 'be-distributed-rate-limit',
    topic: 'backend',
    level: 'staff',
    tags: ['http-apis', 'system-design'],
    prompt:
      'An API runs on 20 instances behind a load balancer. Each instance limits a client to 100 requests per minute in memory. What actually happens?',
    choices: [
      {
        id: 'a',
        text: 'A client can make up to about 2,000 requests per minute',
        explanation:
          'Each instance counts separately, so the real limit scales with instance count.',
      },
      {
        id: 'b',
        text: 'The limit is exactly 100 per minute',
        explanation: 'Only if every request went to the same instance.',
      },
      {
        id: 'c',
        text: 'Clients are blocked after 5 requests',
        explanation: 'Nothing divides the limit across instances.',
      },
      {
        id: 'd',
        text: 'The load balancer merges the counters',
        explanation: 'A plain load balancer does not see application counters.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'In-memory counters are per instance, so the effective limit multiplies as you scale out and changes with autoscaling. Keep the counter in a shared store (for example a token bucket in Redis), or enforce limits at the gateway in front of all instances.',
    hint: 'How many separate counters exist for one client?',
  },
]);
