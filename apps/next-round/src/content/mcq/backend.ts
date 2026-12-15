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
        text: 'Parameterized queries that send input separately from the SQL',
        explanation:
          'The database never parses the input as SQL, whatever it contains.',
      },
      {
        id: 'b',
        text: 'Strip or escape quote characters from every input before querying',
        explanation:
          'Blocklists miss encodings and edge cases, and break legitimate input like O’Brien.',
      },
      {
        id: 'c',
        text: 'Validate input length and reject anything unusually long',
        explanation: 'A short string can still be malicious.',
      },
      {
        id: 'd',
        text: 'Serve the API over HTTPS so requests cannot be tampered with',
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
        text: 'Each row has a non-null value for it, unique across the table',
        explanation:
          'A primary key is unique and not null, so it identifies exactly one row.',
      },
      {
        id: 'b',
        text: 'Rows are stored on disk in the order they were inserted',
        explanation: 'Physical order is not part of the guarantee.',
      },
      {
        id: 'c',
        text: 'The column is an auto-incrementing integer assigned by the database',
        explanation: 'Keys can be UUIDs, text or several columns.',
      },
      {
        id: 'd',
        text: 'Other tables must reference it through a foreign key',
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
        text: 'Decrement in one statement: `SET stock = stock - 1`',
        explanation:
          'The database applies each decrement to the current value, so none is lost.',
      },
      {
        id: 'b',
        text: 'Wrap both queries in a retry loop that re-runs them if the update fails',
        explanation:
          'Nothing fails here; both updates succeed and one overwrites the other.',
      },
      {
        id: 'c',
        text: 'Cache `stock` in memory so both requests see the same value',
        explanation:
          'With several server instances, caches make the race worse.',
      },
      {
        id: 'd',
        text: 'Add an index on `items.id` so the second read sees the first write',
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
        text: 'It may store the response but must revalidate before reusing it',
        explanation:
          'A cheap revalidation (often a 304) still beats downloading the body again.',
      },
      {
        id: 'b',
        text: 'It must never store the response, in memory or on disk',
        explanation: 'That is `no-store`.',
      },
      {
        id: 'c',
        text: 'It may reuse the response without checking for a day',
        explanation: 'That would be `max-age=86400`.',
      },
      {
        id: 'd',
        text: 'Only shared caches such as CDNs may store the response',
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
        text: 'A slow, salted hash such as Argon2id or bcrypt',
        explanation:
          'Unique salts defeat precomputed tables, and the cost factor slows down guessing.',
      },
      {
        id: 'b',
        text: 'A SHA-256 hash of the password with a per-user salt',
        explanation:
          'SHA-256 is fast even with a salt, so attackers can still try billions of guesses per second.',
      },
      {
        id: 'c',
        text: 'AES-encrypted, with the key kept on the server',
        explanation: 'Anyone who gets the key gets every password back.',
      },
      {
        id: 'd',
        text: 'Plain text in a table only the auth service can read',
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
        text: 'Record each event id under a unique constraint in the credit’s transaction',
        explanation:
          'The consumer becomes idempotent: a repeat delivery hits the constraint, finds its id already seen and does nothing.',
      },
      {
        id: 'b',
        text: 'Ask the provider to enable exactly-once delivery for the webhook endpoint',
        explanation:
          'Over an unreliable network, exactly-once delivery is not something a sender can promise.',
      },
      {
        id: 'c',
        text: 'Ignore webhooks that arrive within a second of an identical one',
        explanation:
          'Retries can come minutes later, and distinct events can arrive close together.',
      },
      {
        id: 'd',
        text: 'Keep a set of seen event ids in each server’s memory and skip repeats',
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
        text: 'The limit holds at exactly 100 requests per minute per client',
        explanation: 'Only if every request went to the same instance.',
      },
      {
        id: 'c',
        text: 'Clients are blocked after 5 requests, since 100 is split 20 ways',
        explanation: 'Nothing divides the limit across instances.',
      },
      {
        id: 'd',
        text: 'The load balancer merges the counters into a single shared limit',
        explanation: 'A plain load balancer does not see application counters.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'In-memory counters are per instance, so the effective limit multiplies as you scale out and changes with autoscaling. Keep the counter in a shared store (for example a token bucket in Redis), or enforce limits at the gateway in front of all instances.',
    hint: 'How many separate counters exist for one client?',
  },
  {
    id: 'be-sql-group-by-count',
    topic: 'backend',
    level: 'beginner',
    tags: ['databases'],
    prompt: 'Which query returns the number of orders for each customer?',
    choices: [
      {
        id: 'a',
        text: '`SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id;`',
        explanation: 'One row per customer, with that customer’s count.',
      },
      {
        id: 'b',
        text: '`SELECT customer_id, COUNT(*) FROM orders ORDER BY customer_id;`',
        explanation:
          'ORDER BY only sorts. Without GROUP BY, COUNT(*) collapses the whole table into one row, and most databases reject the extra column.',
      },
      {
        id: 'c',
        text: '`SELECT COUNT(DISTINCT customer_id) FROM orders;`',
        explanation:
          'That counts how many customers have ordered, not the orders per customer.',
      },
      {
        id: 'd',
        text: '`SELECT DISTINCT customer_id, COUNT(*) FROM orders;`',
        explanation:
          'DISTINCT does not group. COUNT(*) still collapses the table into one row, and most databases reject the extra column.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      '`GROUP BY` splits the rows into one group per `customer_id`, and an aggregate like `COUNT(*)` then runs once per group. Every selected column must either be in the GROUP BY or be inside an aggregate.',
    hint: 'An aggregate needs to know which rows belong together.',
  },
  {
    id: 'be-sql-left-join',
    topic: 'backend',
    level: 'beginner',
    tags: ['databases'],
    prompt:
      'You need every customer, including those who never placed an order. Which join do you use?',
    code: 'SELECT c.name, o.id\nFROM customers c\n____ orders o ON o.customer_id = c.id;',
    choices: [
      {
        id: 'a',
        text: '`INNER JOIN`',
        explanation: 'Drops customers with no matching orders.',
      },
      {
        id: 'b',
        text: '`LEFT JOIN`',
        explanation:
          'Keeps every customer, with NULL order columns when there is no match.',
      },
      {
        id: 'c',
        text: '`RIGHT JOIN`',
        explanation:
          'Keeps every order instead, and drops customers without orders.',
      },
      {
        id: 'd',
        text: '`CROSS JOIN`',
        explanation:
          'Pairs every customer with every order and ignores the ON condition.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'A LEFT JOIN keeps every row from the left table (`customers`) and fills the right side with NULL when nothing matches. Adding `WHERE o.id IS NULL` turns it into “customers with no orders”.',
    hint: 'Which table must keep all of its rows, and on which side of the join is it?',
  },
  {
    id: 'be-hash-vs-encrypt',
    topic: 'backend',
    level: 'beginner',
    tags: ['security'],
    prompt: 'What is the key difference between hashing and encryption?',
    choices: [
      {
        id: 'a',
        text: 'Hashing is one-way; encryption can be reversed with a key',
        explanation: 'You cannot get the input back from a good hash.',
      },
      {
        id: 'b',
        text: 'Hashing is always faster, so it is more secure',
        explanation:
          'Speed is not security. Password hashes are deliberately slow.',
      },
      {
        id: 'c',
        text: 'Encryption output is always the same length',
        explanation: 'That is true of hashes, not encryption.',
      },
      {
        id: 'd',
        text: 'They are the same thing with different names',
        explanation: 'They solve different problems.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Encryption protects data you need to read again, so it is reversible with the key. Hashing maps data to a fixed-size digest that cannot be reversed. It is used to check passwords and file integrity without storing the original.',
    hint: 'After you process the data, can you ever get the original back?',
  },
  {
    id: 'be-status-not-found',
    topic: 'backend',
    level: 'beginner',
    tags: ['http-apis'],
    prompt:
      '`GET /users/42` is called, but no user 42 exists. Which response fits best?',
    choices: [
      {
        id: 'a',
        text: '`200 OK` with an empty body',
        explanation:
          'Clients would treat it as success and try to read a user.',
      },
      {
        id: 'b',
        text: '`404 Not Found`',
        explanation: 'The resource does not exist.',
      },
      {
        id: 'c',
        text: '`500 Internal Server Error`',
        explanation:
          'Nothing failed on the server. The client asked for something missing.',
      },
      {
        id: 'd',
        text: '`401 Unauthorized`',
        explanation:
          'That is about missing credentials, not a missing resource.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      '4xx codes mean the request cannot be fulfilled as asked, and 404 says the target resource does not exist. 5xx codes are for server failures, and clients may retry them, which would be pointless here.',
    hint: 'Is this the client’s problem or the server’s?',
  },
  {
    id: 'be-sql-having',
    topic: 'backend',
    level: 'mid',
    tags: ['databases'],
    prompt: 'Which query finds customers with more than 5 orders?',
    choices: [
      {
        id: 'a',
        text: '`SELECT customer_id FROM orders WHERE COUNT(*) > 5 GROUP BY customer_id;`',
        explanation:
          'WHERE runs before grouping, so it cannot use an aggregate.',
      },
      {
        id: 'b',
        text: '`SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) > 5;`',
        explanation: 'HAVING filters groups after aggregation.',
      },
      {
        id: 'c',
        text: '`SELECT customer_id FROM orders HAVING id > 5;`',
        explanation: 'That compares order ids, not order counts.',
      },
      {
        id: 'd',
        text: '`SELECT customer_id, COUNT(*) > 5 FROM orders;`',
        explanation:
          'That returns a boolean column and does not group or filter.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      "WHERE filters rows before they are grouped, and HAVING filters the groups afterwards, so only HAVING can use `COUNT(*)`. A query can use both, for example `WHERE status = 'paid' … HAVING COUNT(*) > 5`.",
    hint: 'Which clause runs after the rows have been grouped?',
  },
  {
    id: 'be-cache-aside-read',
    topic: 'backend',
    level: 'mid',
    tags: ['caching'],
    prompt:
      'A service uses the cache-aside pattern. What happens on a cache miss?',
    choices: [
      {
        id: 'a',
        text: 'The app reads the database, fills the cache, then returns the value',
        explanation: 'The app fills the cache lazily as data is requested.',
      },
      {
        id: 'b',
        text: 'The cache loads the value from the database on the app’s behalf',
        explanation:
          'That is read-through caching, where the cache knows about the database.',
      },
      {
        id: 'c',
        text: 'The request fails until a background job fills the cache',
        explanation: 'Misses fall back to the database. They do not fail.',
      },
      {
        id: 'd',
        text: 'Every write goes to the cache first, then to the database',
        explanation: 'That describes write-behind, a write pattern.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'In cache-aside the application owns both steps: check the cache, and on a miss load from the database and store the value with a TTL. On writes the app usually updates the database and deletes the cache key, so the next read reloads it.',
    hint: 'In this pattern, who talks to the database: the cache or the application?',
  },
  {
    id: 'be-sequential-awaits',
    topic: 'backend',
    level: 'mid',
    tags: ['concurrency', 'http-apis'],
    prompt:
      'Each `fetchUser` call takes about 50 ms and they are independent. About how long does this take for 100 ids, and how do you speed it up?',
    code: 'const users = [];\nfor (const id of ids) {\n  users.push(await fetchUser(id));\n}',
    choices: [
      {
        id: 'a',
        text: 'About 50 ms, since `await` runs them in parallel',
        explanation:
          '`await` inside the loop waits for each call before starting the next.',
      },
      {
        id: 'b',
        text: 'About 5 s. Run them concurrently with `Promise.all`',
        explanation:
          'The calls are independent, so they can overlap. Add a concurrency limit if 100 at once is too many for the downstream service.',
      },
      {
        id: 'c',
        text: 'About 5 s, and nothing can be done in JavaScript',
        explanation: 'JavaScript can overlap I/O even on one thread.',
      },
      {
        id: 'd',
        text: 'About 500 ms, because Node.js uses 10 threads for this',
        explanation:
          'The loop waits on each call, so no overlap happens at all.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Awaiting in a loop makes the calls run one after another: 100 × 50 ms = 5 s. `await Promise.all(ids.map(fetchUser))` starts them together. For large lists, cap concurrency (for example 10 at a time) so you do not overload the downstream service.',
    hint: 'When does the second call start?',
  },
  {
    id: 'be-transaction-transfer',
    topic: 'backend',
    level: 'mid',
    tags: ['databases'],
    prompt:
      'A transfer debits account A, then credits account B. The server crashes between the two. What prevents money from disappearing?',
    choices: [
      {
        id: 'a',
        text: 'Run both updates in one database transaction',
        explanation: 'Atomicity means both happen or neither does.',
      },
      {
        id: 'b',
        text: 'Do the credit first, then the debit',
        explanation:
          'A crash in between now creates money instead of losing it.',
      },
      {
        id: 'c',
        text: 'Add an index on the account id',
        explanation: 'Indexes speed up lookups. They do not group writes.',
      },
      {
        id: 'd',
        text: 'Retry the debit if it fails',
        explanation: 'The debit succeeded. The credit is what never happened.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A transaction is atomic: if the server crashes before COMMIT, the database rolls back the debit when it recovers. This is the “A” in ACID, and it is why related writes belong in one transaction.',
    hint: 'Which ACID property is about “all or nothing”?',
  },
  {
    id: 'be-expression-index',
    topic: 'backend',
    level: 'senior',
    tags: ['databases'],
    prompt:
      'There is an index on `users(email)`, yet this query scans the whole table. Why, and what is the fix?',
    code: 'SELECT * FROM users WHERE LOWER(email) = LOWER($1);',
    choices: [
      {
        id: 'a',
        text: '`LOWER(email)` hides the column from the index; index the expression',
        explanation:
          'The index holds raw `email` values, not lowercased ones. Index `LOWER(email)`, or store emails already normalized.',
      },
      {
        id: 'b',
        text: 'Bound parameters like `$1` stop the planner from using indexes',
        explanation: 'Bound parameters use indexes normally.',
      },
      {
        id: 'c',
        text: 'B-tree indexes do not apply to text columns; it needs a hash index',
        explanation: 'B-tree indexes work fine on text.',
      },
      {
        id: 'd',
        text: 'The table needs `VACUUM ANALYZE` before the index is used',
        explanation:
          'Maintenance does not make the planner use an index for a different expression.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'An index on `email` is sorted by the raw value, so it cannot answer a question about `LOWER(email)`. Create an expression index on `LOWER(email)`, use a case-insensitive type such as Postgres `citext`, or lowercase emails when you write them.',
    hint: 'What values are actually stored in the index?',
  },
  {
    id: 'be-cache-stampede',
    topic: 'backend',
    level: 'senior',
    tags: ['caching'],
    prompt:
      'A hot cache key expires, and 2,000 requests hit the database at once to rebuild it. Which fixes help? Select all that apply.',
    choices: [
      {
        id: 'a',
        text: 'Let one request rebuild it while others wait or get the stale value',
        explanation:
          'Request coalescing (a lock or single-flight) means one rebuild, not 2,000.',
      },
      {
        id: 'b',
        text: 'Refresh popular keys early, with random jitter on TTLs',
        explanation:
          'Keys are rebuilt before they expire, and not all at the same moment.',
      },
      {
        id: 'c',
        text: 'Shorten the TTL so the value never gets very stale',
        explanation: 'More frequent expiry means more stampedes, not fewer.',
      },
      {
        id: 'd',
        text: 'Add more application servers to absorb the burst of requests',
        explanation:
          'More servers send even more concurrent queries to the database.',
      },
    ],
    correctChoiceIds: ['a', 'b'],
    explanation:
      'A stampede happens when many requests miss at the same moment. Coalescing collapses them into one database query. Early refresh and TTL jitter stop many keys, or one hot key, from expiring at a predictable instant.',
    hint: 'The database can handle one rebuild. The problem is how many happen at once.',
  },
  {
    id: 'be-ssrf-preview',
    topic: 'backend',
    level: 'senior',
    tags: ['security', 'http-apis'],
    prompt:
      'A link-preview feature fetches any URL a user posts. An attacker posts `http://169.254.169.254/latest/meta-data/`. What is the risk and the right defense?',
    choices: [
      {
        id: 'a',
        text: 'SSRF. Block private and link-local addresses after resolving the host',
        explanation:
          'The server must not reach internal addresses on a user’s behalf. Fetching from an isolated service limits the damage further.',
      },
      {
        id: 'b',
        text: 'XSS. Escape the fetched preview HTML before rendering it',
        explanation:
          'Escaping matters for display, but the danger here is what the server can reach.',
      },
      {
        id: 'c',
        text: 'CSRF. Require a CSRF token on the form that posts the link',
        explanation:
          'The attacker is a real user posting a link, so a token does not help.',
      },
      {
        id: 'd',
        text: 'SQL injection. Store the posted URL with a parameterized query',
        explanation: 'No SQL is involved in fetching a URL.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Server-side request forgery makes your server request internal resources, such as cloud metadata endpoints that hand out credentials. Check the resolved IP, not just the hostname, because DNS can point anywhere. Re-check after redirects, and run fetches from a network segment that cannot reach internal services.',
    hint: 'That address is only reachable from inside the cloud network. Who is making the request?',
  },
  {
    id: 'be-transactional-outbox',
    topic: 'backend',
    level: 'senior',
    tags: ['databases', 'concurrency'],
    prompt:
      'A service saves an order, then publishes `OrderCreated` to a queue. After a crash between the two steps, the event is lost. What is the standard fix?',
    choices: [
      {
        id: 'a',
        text: 'Write the event to an outbox table in the order’s transaction',
        explanation:
          'The order and its event commit together, and a relay publishes the event afterward.',
      },
      {
        id: 'b',
        text: 'Publish the event first, and save the order once the queue confirms',
        explanation:
          'A crash now leaves an event for an order that does not exist.',
      },
      {
        id: 'c',
        text: 'Wrap both steps in a try/catch that republishes on failure',
        explanation: 'A crash kills the process, so the catch never runs.',
      },
      {
        id: 'd',
        text: 'Switch to a faster queue so the gap between the steps is tiny',
        explanation:
          'Speed does not close the gap between two separate systems.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The database and the queue cannot share a transaction. The outbox pattern writes the event to a table in the same transaction as the order, and a relay process (polling or change data capture) publishes it. Delivery is at-least-once, so consumers must handle duplicates.',
    hint: 'You can make two writes atomic only if they go to the same system.',
  },
  {
    id: 'be-retry-amplification',
    topic: 'backend',
    level: 'staff',
    tags: ['http-apis', 'system-design'],
    prompt:
      'Services call each other in a chain, A → B → C → D, and D calls the database. Each service makes up to 4 attempts (1 call plus 3 retries). The database slows down. What happens, and what is the fix?',
    choices: [
      {
        id: 'a',
        text: 'Retries multiply to 4⁴ = 256× load. Retry at one layer, with a budget',
        explanation:
          'Each layer’s retries multiply those of the layer above. Retry at a single layer, with backoff, jitter and a retry budget.',
      },
      {
        id: 'b',
        text: 'Load rises at most 12×, three retries per layer, which is acceptable',
        explanation: 'Retries multiply across layers rather than add up.',
      },
      {
        id: 'c',
        text: 'Nothing changes, because retries only fire on errors, not on slow calls',
        explanation: 'Slow calls time out, and timeouts trigger retries.',
      },
      {
        id: 'd',
        text: 'Raise retries to 5 at each layer so more requests eventually succeed',
        explanation: 'That makes the overload worse.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Each attempt at layer 1 makes up to 4 attempts at layer 2, and so on, so a struggling database can get hundreds of times its normal load. Retry at one layer, use exponential backoff with jitter, cap retries with a budget (for example, 10% of requests), and add circuit breakers.',
    hint: 'One call into A makes up to 4 calls to B. How many reach C?',
  },
  {
    id: 'be-expand-contract-migration',
    topic: 'backend',
    level: 'staff',
    tags: ['databases'],
    prompt:
      'You must rename a column on a 2-billion-row table used by a live service, without downtime. What is the safest approach?',
    choices: [
      {
        id: 'a',
        text: 'Add the new column, dual-write, backfill, switch reads, drop the old one',
        explanation:
          'Every step is backward compatible and can be rolled back.',
      },
      {
        id: 'b',
        text: '`ALTER TABLE … RENAME COLUMN` during the lowest-traffic window',
        explanation:
          'Running code still uses the old name and breaks the moment the rename lands.',
      },
      {
        id: 'c',
        text: 'Copy the table to a new one with the new name, then swap names',
        explanation:
          'Writes that land during the copy are lost unless you add dual writes anyway.',
      },
      {
        id: 'd',
        text: 'Deploy the code change and the migration in the same release',
        explanation:
          'Deploys roll out gradually, so old and new code run at the same time.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The expand/contract (parallel change) pattern keeps old and new code working at every step: expand the schema, dual-write, backfill in small batches, move reads, stop writing the old column, then contract. Each deploy is small and reversible.',
    hint: 'During a rolling deploy, old and new code run side by side.',
  },
  {
    id: 'be-partition-ordering',
    topic: 'backend',
    level: 'staff',
    tags: ['concurrency', 'system-design'],
    prompt:
      'Account events must be processed in order per account, but throughput must scale to many consumers. How do you set up the log (e.g. Kafka)?',
    choices: [
      {
        id: 'a',
        text: 'Partition by account id, so each account’s events stay in one partition',
        explanation:
          'Order holds within a partition, and partitions run in parallel.',
      },
      {
        id: 'b',
        text: 'Use one partition for everything',
        explanation: 'That keeps order but caps throughput at one consumer.',
      },
      {
        id: 'c',
        text: 'Partition randomly and sort by timestamp in the consumer',
        explanation:
          'Consumers cannot know when all earlier events have arrived, and clocks drift.',
      },
      {
        id: 'd',
        text: 'Partition by event type',
        explanation:
          'One account’s events would be split across partitions, losing their order.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Logs like Kafka only guarantee order within a partition. Keying by account id sends all of an account’s events to one partition, so they stay in order, while different accounts spread across partitions and consumers. Watch for hot keys: one huge account can overload its partition.',
    hint: 'Where exactly does the log guarantee ordering?',
  },
  {
    id: 'be-multi-region-latency',
    topic: 'backend',
    level: 'staff',
    tags: ['databases', 'system-design'],
    prompt:
      'All writes go to one primary database in the US. Users in Asia see 300 ms writes. Most data belongs to a single user. What is the best direction?',
    choices: [
      {
        id: 'a',
        text: 'Give each user a home region and keep their data and writes there',
        explanation:
          'Writes stay local for each user, with no global coordination.',
      },
      {
        id: 'b',
        text: 'Add read replicas in Asia',
        explanation:
          'Replicas speed up reads, but writes still cross the ocean.',
      },
      {
        id: 'c',
        text: 'Multi-primary replication with last-write-wins everywhere',
        explanation:
          'Concurrent edits in two regions would silently drop data.',
      },
      {
        id: 'd',
        text: 'Use a bigger primary instance',
        explanation: 'The latency comes from distance, not from load.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'When data has a natural owner, partitioning it by region keeps writes local and avoids cross-region conflicts. It also helps with data residency rules. Truly global data, such as usernames, still needs one owner or a consensus-based store.',
    hint: 'The problem is distance. Which design keeps each user’s writes close to them?',
  },
  {
    id: 'be-document-store-fit',
    topic: 'backend',
    level: 'mid',
    tags: ['databases'],
    prompt:
      'A product catalog has thousands of product types, each with its own attributes. Products are read and written whole and are rarely joined. Which storage fits best?',
    choices: [
      {
        id: 'a',
        text: 'A document store, one document per product',
        explanation:
          'Each product keeps its own shape and is read in one lookup.',
      },
      {
        id: 'b',
        text: 'One SQL table with a column for every attribute',
        explanation:
          'Thousands of mostly empty columns, and a migration for each new attribute.',
      },
      {
        id: 'c',
        text: 'A key-value cache with no persistent storage behind it',
        explanation:
          'A cache can evict data. The catalog needs a durable store.',
      },
      {
        id: 'd',
        text: 'A graph database with an edge per attribute',
        explanation:
          'Graphs suit data that is mostly relationships, which this is not.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Document stores such as MongoDB keep each record as a self-contained JSON-like document, so records can differ in shape and are fetched in one read. They give up easy joins and multi-record transactions, which this workload rarely needs. Relational databases remain the default when data is highly related and consistency across records matters. A JSON column in Postgres is a common middle ground.',
    hint: 'The data varies in shape per record and is used one record at a time.',
  },
  {
    id: 'be-clustered-uuid-key',
    topic: 'backend',
    level: 'senior',
    tags: ['databases'],
    prompt:
      'A MySQL (InnoDB) table uses a random UUIDv4 primary key. Inserts get slower as it grows, and the table is badly fragmented. Why?',
    choices: [
      {
        id: 'a',
        text: 'Rows are stored in key order, so random keys split pages all over the table',
        explanation:
          'The primary key is the clustered index, which decides physical row order.',
      },
      {
        id: 'b',
        text: 'UUIDs take 16 bytes, which is too large for InnoDB to index efficiently',
        explanation:
          'Size adds some cost, but the order of the keys is the real problem.',
      },
      {
        id: 'c',
        text: 'Each insert must scan the whole table to check the UUID is unique',
        explanation: 'The unique check is an index lookup, not a table scan.',
      },
      {
        id: 'd',
        text: 'Random keys disable the buffer pool, so every insert writes to disk',
        explanation:
          'The buffer pool still works. Random keys just make its pages less useful.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'In InnoDB the primary key is a clustered index: the table itself is a B-tree sorted by that key. Random keys land on random pages, causing page splits, half-empty pages and poor cache use. A sequential key, such as an auto-increment `BIGINT` or a time-ordered UUIDv7, appends to the end instead. Non-clustered (secondary) indexes are separate structures that point back to the row.',
    hint: 'In InnoDB, the primary key also decides where each row physically lives.',
  },
  {
    id: 'be-find-slow-query',
    topic: 'backend',
    level: 'mid',
    tags: ['databases'],
    prompt:
      'An endpoint became slow after a release, and you suspect one SQL query. What should you do first?',
    choices: [
      {
        id: 'a',
        text: 'Add an index on every column in its WHERE clause',
        explanation:
          'Guessing at indexes adds write cost and may not touch the real problem.',
      },
      {
        id: 'b',
        text: 'Run `EXPLAIN ANALYZE` on it to see the plan and timings',
        explanation:
          'It shows how the database runs the query and where the time goes.',
      },
      {
        id: 'c',
        text: 'Raise the connection pool size so more queries run at once',
        explanation: 'More concurrency does not make one slow query faster.',
      },
      {
        id: 'd',
        text: 'Move the query into a stored procedure so it is precompiled',
        explanation:
          'Planning is rarely the slow part. The plan itself is what matters.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Measure before changing anything. The slow-query log or `pg_stat_statements` confirms which queries cost the most. `EXPLAIN ANALYZE` then shows the actual plan: sequential scans, bad row estimates, or a sort spilling to disk. The fix, whether an index, a rewrite or fresh statistics, follows from that.',
    hint: 'Before fixing anything, how do you see what the database is actually doing?',
  },
  {
    id: 'be-api-versioning',
    topic: 'backend',
    level: 'mid',
    tags: ['http-apis'],
    prompt:
      'You need a breaking change to the `GET /orders` response, but old mobile app versions will keep calling it for months. What do you do?',
    choices: [
      {
        id: 'a',
        text: 'Change the response and raise the minimum app version the same day',
        explanation: 'Users who have not updated yet break immediately.',
      },
      {
        id: 'b',
        text: 'Detect old apps by User-Agent and reshape the response just for them',
        explanation:
          'Fragile: User-Agent strings are easy to get wrong and hard to test.',
      },
      {
        id: 'c',
        text: 'Serve the new shape as `/v2/orders` and keep `/v1` until its traffic dies',
        explanation: 'Old clients keep working while new ones move to v2.',
      },
      {
        id: 'd',
        text: 'Send both shapes in one response under the same field names',
        explanation:
          'Two shapes cannot share field names. That is the breaking change.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'A breaking change needs a new version that runs alongside the old one. A version in the path (`/v2/orders`) is the most visible; a header or media type works too. Track v1 traffic, announce a sunset date (the `Sunset` header can carry it), and remove v1 when usage is low enough. Additive changes, such as new optional fields, need no new version.',
    hint: 'Old and new clients have to be served at the same time for a while.',
  },
  {
    id: 'be-rest-chatty-screen',
    topic: 'backend',
    level: 'mid',
    tags: ['http-apis'],
    prompt:
      'A mobile home screen makes 6 REST calls on a slow network before it can render. What is the usual fix?',
    choices: [
      {
        id: 'a',
        text: 'Make the six calls one after another to reduce load on the server',
        explanation: 'Sequential calls add six round-trips instead of one.',
      },
      {
        id: 'b',
        text: 'Add one endpoint shaped for that screen, or a GraphQL query',
        explanation: 'One request fetches exactly what the screen needs.',
      },
      {
        id: 'c',
        text: 'Cache all six responses on the device and never refresh them',
        explanation: 'The screen would show stale data forever.',
      },
      {
        id: 'd',
        text: 'Switch each endpoint from JSON to XML so responses are smaller',
        explanation:
          'XML is usually larger than JSON, and the round-trips remain.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'REST resources are shaped around data, not screens, so a client can need many requests (under-fetching) or get fields it does not use (over-fetching). A backend-for-frontend endpoint or a GraphQL query returns one response tailored to the screen. The cost is another layer to maintain, and GraphQL makes HTTP caching harder.',
    hint: 'On a slow network, the number of round-trips matters more than their size.',
  },
  {
    id: 'be-api-gateway',
    topic: 'backend',
    level: 'senior',
    tags: ['http-apis', 'system-design'],
    prompt:
      'Twelve services each implement token checks, rate limiting and request logging their own way. Which pattern centralizes these at the edge?',
    choices: [
      {
        id: 'a',
        text: 'A shared database that every service reads auth state from',
        explanation:
          'That adds coupling and still leaves each service doing the checks.',
      },
      {
        id: 'b',
        text: 'A message queue in front of every service',
        explanation:
          'Queues decouple async work. Clients still call services directly.',
      },
      {
        id: 'c',
        text: 'An API gateway that every client request passes through',
        explanation:
          'It applies cross-cutting checks once before routing to services.',
      },
      {
        id: 'd',
        text: 'A client SDK that signs and throttles requests before sending',
        explanation: 'Clients can bypass it, so the server cannot rely on it.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'An API gateway is a single entry point that routes requests to services and handles cross-cutting concerns: authentication, rate limiting, logging, TLS termination and sometimes response aggregation. Services can then trust what the gateway has checked. Keep business logic out of it, and run it highly available, since every request depends on it.',
    hint: 'Where do all client requests already have to go before reaching a service?',
  },
  {
    id: 'be-sticky-session-loss',
    topic: 'backend',
    level: 'mid',
    tags: ['system-design'],
    prompt:
      'A load balancer uses sticky sessions, and each instance keeps shopping carts in memory. When an instance crashes, its users lose their carts. What is the best fix?',
    choices: [
      {
        id: 'a',
        text: 'Make sessions stickier, with a longer affinity cookie',
        explanation: 'Stickiness does not help once the instance is gone.',
      },
      {
        id: 'b',
        text: 'Switch the load balancer to round-robin with no affinity',
        explanation:
          'Carts would then be missing on most requests, not just after a crash.',
      },
      {
        id: 'c',
        text: 'Add more instances so each one holds fewer carts',
        explanation: 'Fewer users lose carts per crash, but some still do.',
      },
      {
        id: 'd',
        text: 'Keep carts in a shared store such as Redis or the database',
        explanation:
          'Any instance can serve any user, and a crash loses nothing.',
      },
    ],
    correctChoiceIds: ['d'],
    explanation:
      'Session affinity sends a user to the same instance each time, which lets state live in that instance\u2019s memory. It also ties the user to that instance: a crash or deploy loses the state, and load spreads unevenly. Keeping session state in a shared store makes instances stateless, so they can be added, removed or restarted freely.',
    hint: 'The state disappears with the instance. Where could it live instead?',
  },
  {
    id: 'be-ha-database',
    topic: 'backend',
    level: 'senior',
    tags: ['databases', 'system-design'],
    prompt:
      'The only database runs on one server in one availability zone. Which change most improves its availability?',
    choices: [
      {
        id: 'a',
        text: 'Take nightly backups to object storage in another region',
        explanation:
          'Backups help recovery but mean hours of downtime and lost writes.',
      },
      {
        id: 'b',
        text: 'A standby replica in another zone with automatic failover',
        explanation:
          'If the primary or its zone fails, the standby takes over in seconds.',
      },
      {
        id: 'c',
        text: 'Move to a larger server with more CPU and memory',
        explanation:
          'A bigger single server is still a single point of failure.',
      },
      {
        id: 'd',
        text: 'Add two read replicas in the same zone for read traffic',
        explanation:
          'Same-zone replicas share the zone\u2019s failures, and nothing promotes them.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'High availability means removing single points of failure and recovering automatically. For a database that usually means a synchronous (or semi-synchronous) standby in another zone, health checks, and automatic promotion with clients reconnecting to a stable endpoint. Backups are still needed, but they protect against data loss, not downtime.',
    hint: 'What removes the single point of failure and recovers without a human?',
  },
  {
    id: 'be-tls-key-exchange',
    topic: 'backend',
    level: 'mid',
    tags: ['security', 'http-apis'],
    prompt:
      'In a TLS handshake, how do the browser and server end up sharing an encryption key that was never sent over the network?',
    choices: [
      {
        id: 'a',
        text: 'The server encrypts a key with its private key and sends it',
        explanation:
          'Anyone with the public key could decrypt that, so it would not be secret.',
      },
      {
        id: 'b',
        text: 'They exchange public values, and each side derives the same secret',
        explanation: 'This is (EC)Diffie-Hellman key exchange.',
      },
      {
        id: 'c',
        text: 'The browser sends a key in plain text before encryption starts',
        explanation:
          'An eavesdropper would see the key and decrypt everything.',
      },
      {
        id: 'd',
        text: 'All traffic is encrypted with the certificate\u2019s public key',
        explanation:
          'Public-key crypto is slow, and the server could not reply securely.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Modern TLS uses ephemeral (EC)Diffie-Hellman: each side sends a public value, and both compute the same shared secret that an observer cannot derive. The server signs the exchange with the private key of its certificate, which proves its identity. The shared secret then feeds fast symmetric encryption for the session. Ephemeral keys also give forward secrecy.',
    hint: 'Each side contributes something public. What can they compute from those?',
  },
]);
