import { defineMcqs } from '../define';

export const fullstackMcqs = defineMcqs([
  {
    id: 'fs-session-cookie-flags',
    topic: 'fullstack',
    level: 'mid',
    tags: ['auth'],
    prompt:
      'Which cookie attributes stop a session cookie from being read by page scripts and from being sent on most cross-site requests?',
    choices: [
      {
        id: 'a',
        text: '`HttpOnly`',
        explanation:
          'Hides the cookie from `document.cookie`, which limits what an XSS bug can steal.',
      },
      {
        id: 'b',
        text: '`SameSite=Lax`',
        explanation:
          'The browser leaves the cookie off most cross-site requests, which blocks common CSRF attacks.',
      },
      {
        id: 'c',
        text: '`Secure`',
        explanation:
          'Useful, but it only keeps the cookie off plain HTTP. Scripts can still read it.',
      },
      {
        id: 'd',
        text: '`Domain=example.com`',
        explanation:
          'This widens the cookie to subdomains; it does not protect it.',
      },
    ],
    correctChoiceIds: ['a', 'b'],
    explanation:
      '`HttpOnly` keeps the cookie away from JavaScript, and `SameSite` controls whether it travels on cross-site requests. A session cookie should normally also be `Secure`, but that attribute is about the transport, not scripts or cross-site requests.',
    hint: 'One attribute is about JavaScript access, the other about which sites trigger the request.',
  },
  {
    id: 'fs-read-heavy-scaling',
    topic: 'fullstack',
    level: 'staff',
    tags: ['system-design', 'caching'],
    prompt:
      'A product catalog runs on a single primary database. Reads are 95% of traffic and p99 latency is climbing. What is the best first step?',
    choices: [
      {
        id: 'a',
        text: 'Shard the database by product id',
        explanation:
          'Sharding spreads writes and data size, at a high operational cost. Writes are not the problem here.',
      },
      {
        id: 'b',
        text: 'Add read replicas and cache the hottest reads',
        explanation:
          'Takes load off the primary for the 95% case with little change to the data model.',
      },
      {
        id: 'c',
        text: 'Split the catalog into microservices',
        explanation:
          'An org and deployment change that does not reduce database load by itself.',
      },
      {
        id: 'd',
        text: 'Go multi-region active-active',
        explanation:
          'Adds conflict resolution and cost; it targets availability and geography, not this bottleneck.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Match the fix to the bottleneck. For a read-heavy load, replicas and a cache scale reads cheaply and are easy to reverse. Plan for replica lag and cache invalidation, and keep sharding for when write volume or data size outgrows one primary.',
    hint: 'Which option targets the reads specifically, with the least to undo if it is wrong?',
  },
  {
    id: 'fs-secret-in-bundle',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['security'],
    prompt:
      'A React app calls a paid third-party API that needs a secret key. Where should the key live?',
    choices: [
      {
        id: 'a',
        text: 'On your server, which calls the API on the app’s behalf',
        explanation:
          'The browser never sees the key; your server can also add rate limits and checks.',
      },
      {
        id: 'b',
        text: 'In a frontend environment variable',
        explanation:
          'Frontend env vars are inlined into the bundle that every visitor downloads.',
      },
      {
        id: 'c',
        text: 'In `localStorage` after the first load',
        explanation: 'Any script on the page, and the user, can read it.',
      },
      {
        id: 'd',
        text: 'In the code, minified so it is hard to find',
        explanation:
          'Minifying hides nothing; the string is still in the file.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Anything shipped to the browser is public. Secrets belong on the server, which proxies the call. Frontend config should only hold values that are safe to publish, like a public API URL or a publishable key designed for it.',
    hint: 'Ask who can read the JavaScript files a website sends.',
  },
  {
    id: 'fs-test-pyramid',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['testing'],
    prompt:
      'In a typical test suite, which kind of test should you have the most of?',
    choices: [
      {
        id: 'a',
        text: 'Unit tests',
        explanation:
          'They are fast, precise about what broke, and cheap to write.',
      },
      {
        id: 'b',
        text: 'End-to-end tests',
        explanation:
          'Valuable but slow and brittle; keep a few for critical journeys.',
      },
      {
        id: 'c',
        text: 'Manual tests',
        explanation:
          'Useful for exploration, but they do not run on every change.',
      },
      {
        id: 'd',
        text: 'Load tests',
        explanation:
          'They answer a different question: performance under traffic.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The test pyramid puts many fast, focused tests at the bottom, fewer integration tests in the middle, and a handful of end-to-end tests at the top. Slow tests are still worth having, but only for the flows where nothing else gives confidence.',
    hint: 'Think about which tests run in milliseconds and point straight at the broken function.',
  },
  {
    id: 'fs-cors-enforced-by',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['http-apis', 'security'],
    prompt:
      'A request from `app.example.com` to `api.other.com` fails with a CORS error. Who blocked it?',
    choices: [
      {
        id: 'a',
        text: 'The browser, because the API’s response did not allow that origin',
        explanation:
          'The server answered; the browser refused to hand the response to your script.',
      },
      {
        id: 'b',
        text: 'The API server’s firewall',
        explanation:
          'A firewall would block the request, not cause a CORS error.',
      },
      {
        id: 'c',
        text: 'Your own web server',
        explanation:
          'Your server is not involved in a request the browser sends elsewhere.',
      },
      {
        id: 'd',
        text: 'The DNS resolver',
        explanation: 'DNS only turns the name into an address.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'CORS is a browser rule. Scripts may only read cross-origin responses when the server opts in with headers like `Access-Control-Allow-Origin`. That is why the same request works from curl or a server: they do not enforce CORS. The fix is on the API, not in the frontend.',
    hint: 'Would the same request fail if you ran it with curl?',
  },
  {
    id: 'fs-jwt-revocation',
    topic: 'fullstack',
    level: 'mid',
    tags: ['auth'],
    prompt:
      'Your API uses self-contained JWT access tokens that expire after 30 days. A user’s laptop is stolen. What is the core problem?',
    choices: [
      {
        id: 'a',
        text: 'The server cannot easily revoke a token it does not store, so it stays valid until it expires',
        explanation:
          'Use short-lived access tokens with refresh tokens that can be revoked, or a denylist.',
      },
      {
        id: 'b',
        text: 'JWTs can be decrypted by anyone',
        explanation:
          'They are usually signed, not encrypted; reading them is not the issue here.',
      },
      {
        id: 'c',
        text: 'The signature can be forged',
        explanation: 'Not without the signing key.',
      },
      {
        id: 'd',
        text: 'JWTs only work over HTTP/2',
        explanation: 'They work over any transport.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Self-contained tokens are checked by signature alone, which is fast but means the server holds no record to delete. Keep access tokens short (minutes) and pair them with refresh tokens stored server-side, so logging out or revoking a device takes effect quickly.',
    hint: 'What would the server need to keep in order to say “this token is no longer valid”?',
  },
  {
    id: 'fs-flaky-test-sleep',
    topic: 'fullstack',
    level: 'mid',
    tags: ['testing'],
    prompt:
      'An end-to-end test clicks Save, waits 2 seconds, then checks for “Saved”. It fails about 1 run in 20. What is the best fix?',
    choices: [
      {
        id: 'a',
        text: 'Wait until “Saved” appears, with a timeout, instead of sleeping a fixed time',
        explanation:
          'The test then waits exactly as long as needed and fails only if it never appears.',
      },
      {
        id: 'b',
        text: 'Increase the sleep to 5 seconds',
        explanation: 'Slower and still flaky on a bad day.',
      },
      {
        id: 'c',
        text: 'Retry the test 3 times in CI',
        explanation: 'Hides the flakiness instead of fixing it.',
      },
      {
        id: 'd',
        text: 'Delete the test',
        explanation: 'You lose coverage of a real user flow.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Fixed sleeps race against real timing, which varies between machines and runs. Wait for the condition you care about: the text, a network response, or an element state. Most test tools have built-in waiting assertions for this.',
    hint: 'The test guesses how long saving takes. What could it check instead?',
  },
  {
    id: 'fs-oauth-pkce',
    topic: 'fullstack',
    level: 'senior',
    tags: ['auth', 'security'],
    prompt:
      'A mobile app signs users in with an external OAuth provider. Which flow should it use?',
    choices: [
      {
        id: 'a',
        text: 'Authorization code flow with PKCE',
        explanation:
          'The app proves it started the flow without needing a client secret.',
      },
      {
        id: 'b',
        text: 'Implicit flow',
        explanation:
          'Deprecated: tokens are returned in the redirect URL, where they can leak.',
      },
      {
        id: 'c',
        text: 'Authorization code flow with a client secret embedded in the app',
        explanation:
          'Anything in the app binary can be extracted, so the secret is not secret.',
      },
      {
        id: 'd',
        text: 'Resource owner password flow',
        explanation:
          'The app would handle the user’s password directly, which OAuth exists to avoid.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Mobile and single-page apps are public clients: they cannot keep a secret. PKCE has the app create a random verifier, send its hash at the start, and reveal the verifier when exchanging the code. An attacker who intercepts the code cannot use it without the verifier.',
    hint: 'The app cannot keep a secret, so it needs a one-time proof it creates itself.',
  },
  {
    id: 'fs-cursor-pagination',
    topic: 'fullstack',
    level: 'senior',
    tags: ['http-apis', 'databases'],
    prompt:
      'An activity feed uses `?page=500&size=20` (OFFSET pagination). New items arrive constantly. What are the two main problems?',
    choices: [
      {
        id: 'a',
        text: 'Deep pages get slow because skipped rows are still scanned',
        explanation: 'OFFSET 10,000 reads and throws away 10,000 rows.',
      },
      {
        id: 'b',
        text: 'Items shift between pages as new ones arrive, causing duplicates or gaps',
        explanation:
          'Page 2 is computed after inserts, so its window has moved.',
      },
      {
        id: 'c',
        text: 'OFFSET is not supported in SQL',
        explanation: 'It is widely supported.',
      },
      {
        id: 'd',
        text: 'Page sizes cannot be changed',
        explanation: 'They can; that is not the problem.',
      },
    ],
    correctChoiceIds: ['a', 'b'],
    explanation:
      'Cursor (keyset) pagination fixes both: return an opaque cursor for the last item, and query `WHERE (created_at, id) < (:c_at, :c_id) ORDER BY created_at DESC, id DESC LIMIT 20`. It uses an index to jump straight to the spot, and inserts at the top no longer shift what comes next.',
    hint: 'Think about the cost of reaching page 500, and what happens to page 2 when ten new items arrive.',
  },
  {
    id: 'fs-feature-flag-rollout',
    topic: 'fullstack',
    level: 'senior',
    tags: ['testing'],
    prompt:
      'You are replacing the checkout flow. What is the safest way to release it?',
    choices: [
      {
        id: 'a',
        text: 'Ship it behind a feature flag, roll out to a small percentage, watch error and conversion metrics, then widen',
        explanation:
          'Problems hit few users and the flag turns the change off without a deploy.',
      },
      {
        id: 'b',
        text: 'Release it to everyone on Friday evening',
        explanation:
          'Low traffic hides problems, and fewer people are around to respond.',
      },
      {
        id: 'c',
        text: 'Keep it on a long-lived branch until it is perfect',
        explanation:
          'Merge conflicts grow and nothing is learned from real traffic.',
      },
      {
        id: 'd',
        text: 'Rely on the QA environment alone',
        explanation: 'Production data and traffic always find new cases.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Separating deploy from release lets code ship continuously while exposure is controlled. A gradual rollout with clear metrics and a kill switch keeps the blast radius small. Remove the flag once the rollout is complete so flags do not pile up.',
    hint: 'Look for the option that limits how many users a bug could reach and how fast you can undo it.',
  },
  {
    id: 'fs-read-your-writes',
    topic: 'fullstack',
    level: 'staff',
    tags: ['system-design', 'databases'],
    prompt:
      'Reads go to database replicas. Users report that right after editing their profile, the page shows the old values. Which fix keeps most reads on replicas?',
    choices: [
      {
        id: 'a',
        text: 'Read from the primary for that user for a short time after they write, or until the replica catches up',
        explanation:
          'Only recent writers pay the primary cost, and they always see their own changes.',
      },
      {
        id: 'b',
        text: 'Send all reads to the primary',
        explanation: 'Correct, but gives up the scaling replicas provide.',
      },
      {
        id: 'c',
        text: 'Add more replicas',
        explanation: 'More replicas do not make replication instant.',
      },
      {
        id: 'd',
        text: 'Tell users to refresh',
        explanation: 'That pushes the bug onto users.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Replication lag is normal. Users accept that others’ changes appear a moment later, but not their own. Read-your-writes consistency routes a user’s reads to the primary after they write, using a timestamp, a session flag, or the replication position.',
    hint: 'Who notices the stale data, and when?',
  },
  {
    id: 'fs-modular-monolith',
    topic: 'fullstack',
    level: 'staff',
    tags: ['system-design'],
    prompt:
      'A 12-person startup wants to split its monolith into 15 microservices. What would you advise first?',
    choices: [
      {
        id: 'a',
        text: 'Draw clear module boundaries inside the monolith, and extract a service only when one has a concrete need',
        explanation:
          'A modular monolith gets most of the structure without network and deployment overhead.',
      },
      {
        id: 'b',
        text: 'Split everything now before it gets harder',
        explanation:
          'Boundaries guessed too early are expensive to move once they are network calls.',
      },
      {
        id: 'c',
        text: 'Rewrite the monolith from scratch',
        explanation:
          'Rewrites stall feature work and rarely fix the real problem.',
      },
      {
        id: 'd',
        text: 'Give every developer their own service',
        explanation:
          'Services should follow business capabilities, not headcount.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Microservices pay off when teams or scaling needs are truly independent. For a small team they mostly add distributed failures, deploy pipelines and data consistency problems. Enforce boundaries in code first; a well-separated module can become a service later when it needs to scale or deploy on its own.',
    hint: 'Weigh what 15 services cost a 12-person team against what they would gain.',
  },
]);
