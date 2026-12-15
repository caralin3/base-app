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
        text: 'The browser, since the response did not allow that origin',
        explanation:
          'The server answered; the browser refused to hand the response to your script.',
      },
      {
        id: 'b',
        text: 'The API server’s firewall, which rejected the foreign origin',
        explanation:
          'A firewall would block the request, not cause a CORS error.',
      },
      {
        id: 'c',
        text: 'Your own web server, which refused the outgoing cross-origin call',
        explanation:
          'Your server is not involved in a request the browser sends elsewhere.',
      },
      {
        id: 'd',
        text: 'The DNS resolver, which would not resolve the other domain',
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
        text: 'The server cannot revoke a token it does not store until it expires',
        explanation:
          'Use short-lived access tokens with refresh tokens that can be revoked, or a denylist.',
      },
      {
        id: 'b',
        text: 'JWTs can be decoded by anyone, exposing the user’s password',
        explanation:
          'They are usually signed, not encrypted, but they never hold the password; reading them is not the issue here.',
      },
      {
        id: 'c',
        text: 'The thief can forge a new signature for any user they choose',
        explanation: 'Not without the signing key.',
      },
      {
        id: 'd',
        text: 'JWTs are tied to the laptop’s IP, so they stop working anyway',
        explanation:
          'Plain JWTs are not tied to a device or address; they work from anywhere.',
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
        text: 'Wait until “Saved” appears, with a timeout, instead of sleeping',
        explanation:
          'The test then waits exactly as long as needed and fails only if it never appears.',
      },
      {
        id: 'b',
        text: 'Increase the sleep to 5 seconds to cover slow CI runners',
        explanation: 'Slower and still flaky on a bad day.',
      },
      {
        id: 'c',
        text: 'Retry the test up to 3 times in CI before reporting a failure',
        explanation: 'Hides the flakiness instead of fixing it.',
      },
      {
        id: 'd',
        text: 'Delete the test, since the save is covered by unit tests',
        explanation:
          'Unit tests do not cover the real user flow end to end, so you lose that coverage.',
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
        text: 'New items shift later pages, causing duplicates or gaps',
        explanation:
          'Page 2 is computed after inserts, so its window has moved.',
      },
      {
        id: 'c',
        text: 'OFFSET is non-standard SQL, so it breaks on other databases',
        explanation: 'It is widely supported.',
      },
      {
        id: 'd',
        text: 'Clients cannot change the page size once they start paging',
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
        text: 'Behind a feature flag, rolled out gradually while watching metrics',
        explanation:
          'Problems hit few users, error and conversion metrics show them early, and the flag turns the change off without a deploy.',
      },
      {
        id: 'b',
        text: 'Release it to everyone on Friday evening, when traffic is lowest',
        explanation:
          'Low traffic hides problems, and fewer people are around to respond.',
      },
      {
        id: 'c',
        text: 'Keep it on a long-lived branch until it is perfect, then merge',
        explanation:
          'Merge conflicts grow and nothing is learned from real traffic.',
      },
      {
        id: 'd',
        text: 'Test it fully in the QA environment, then release it to everyone',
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
        text: 'Read from the primary for a user briefly after they write',
        explanation:
          'Only recent writers pay the primary cost, until the replica catches up, and they always see their own changes.',
      },
      {
        id: 'b',
        text: 'Send all reads to the primary until replication lag is fixed',
        explanation: 'Correct, but gives up the scaling replicas provide.',
      },
      {
        id: 'c',
        text: 'Add more replicas so each one stays closer to the primary',
        explanation: 'More replicas do not make replication instant.',
      },
      {
        id: 'd',
        text: 'Show a banner telling users to refresh after they save',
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
        text: 'Draw module boundaries in the monolith; extract services only when needed',
        explanation:
          'A modular monolith gets most of the structure without network and deployment overhead.',
      },
      {
        id: 'b',
        text: 'Split everything now, before the codebase grows and it gets harder',
        explanation:
          'Boundaries guessed too early are expensive to move once they are network calls.',
      },
      {
        id: 'c',
        text: 'Rewrite the monolith from scratch as services, feature by feature',
        explanation:
          'Rewrites stall feature work and rarely fix the real problem.',
      },
      {
        id: 'd',
        text: 'Give every developer ownership of their own service or two',
        explanation:
          'Services should follow business capabilities, not headcount.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Microservices pay off when teams or scaling needs are truly independent. For a small team they mostly add distributed failures, deploy pipelines and data consistency problems. Enforce boundaries in code first; a well-separated module can become a service later when it needs to scale or deploy on its own.',
    hint: 'Weigh what 15 services cost a 12-person team against what they would gain.',
  },
  {
    id: 'fs-https-guarantees',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['security', 'http-apis'],
    prompt: 'What does HTTPS add over plain HTTP? Select all that apply.',
    choices: [
      {
        id: 'a',
        text: 'Encryption, so others on the network cannot read it',
        explanation: 'TLS encrypts the request and the response.',
      },
      {
        id: 'b',
        text: 'Proof that you are talking to the real server',
        explanation: 'The certificate shows the server owns the domain.',
      },
      {
        id: 'c',
        text: 'Protection against changes to the data in transit',
        explanation: 'TLS detects tampering.',
      },
      {
        id: 'd',
        text: 'Protection against bugs in the server’s code',
        explanation: 'HTTPS secures the connection, not the application.',
      },
    ],
    correctChoiceIds: ['a', 'b', 'c'],
    explanation:
      'TLS gives confidentiality, server authentication and integrity. It does nothing about what the server does with the data, so SQL injection, XSS and broken access control are still possible over HTTPS.',
    hint: 'HTTPS protects the data while it travels. What can happen to data on the way?',
  },
  {
    id: 'fs-cookie-auto-sent',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['auth'],
    prompt:
      'Which browser storage is sent to the server automatically with matching requests?',
    choices: [
      {
        id: 'a',
        text: '`localStorage`',
        explanation:
          'Only scripts can read it, and they must attach it to requests themselves.',
      },
      {
        id: 'b',
        text: 'Cookies',
        explanation: 'The browser adds them to every matching request.',
      },
      {
        id: 'c',
        text: '`sessionStorage`',
        explanation:
          'Like localStorage, it never leaves the browser on its own.',
      },
      {
        id: 'd',
        text: 'IndexedDB',
        explanation: 'A client-side database that is never sent automatically.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'The browser attaches cookies for the domain and path to each request, which is why they suit sessions. It is also why cookies need `SameSite` and other defenses against cross-site request forgery. Web Storage stays local unless your code sends it.',
    hint: 'Which one existed long before JavaScript storage APIs, to keep state between requests?',
  },
  {
    id: 'fs-config-secrets',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['security'],
    prompt: 'Where should a production database password live?',
    choices: [
      {
        id: 'a',
        text: 'In a config file committed to the repository, next to the code',
        explanation:
          'Everyone with repo access, and its history, gets the password.',
      },
      {
        id: 'b',
        text: 'In an environment variable or secret manager set at deploy time',
        explanation: 'It stays out of the code and can be rotated.',
      },
      {
        id: 'c',
        text: 'Hard-coded in the source, but in a private repository',
        explanation:
          'Private repos get cloned, forked and leaked. The secret lives in history forever.',
      },
      {
        id: 'd',
        text: 'In a team wiki page so on-call engineers can find it',
        explanation:
          'Wikis are widely readable, and not built for rotation or auditing.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Config that changes between environments, secrets above all, belongs outside the code. A secret manager adds access control, audit logs and rotation. If a secret is ever committed, treat it as leaked and rotate it. Deleting the line does not remove it from history.',
    hint: 'Who can see anything that ends up in git history?',
  },
  {
    id: 'fs-unit-test-fake',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['testing'],
    prompt:
      '`chargeOrder()` calls a real payment API. How should its unit test handle that call?',
    choices: [
      {
        id: 'a',
        text: 'Call the real API in a sandbox with a test card',
        explanation:
          'Fine for an integration test, but slow and network-dependent for a unit test.',
      },
      {
        id: 'b',
        text: 'Replace the API client with a fake that returns set responses',
        explanation: 'The test checks your logic, quickly and repeatably.',
      },
      {
        id: 'c',
        text: 'Skip it; payment code is tested by the provider',
        explanation:
          'The provider tests its API, not your logic around it. Payment logic is exactly what needs tests.',
      },
      {
        id: 'd',
        text: 'Test it only by hand against staging before releases',
        explanation:
          'Manual checks are slow and miss regressions between releases.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Unit tests should be fast and deterministic, so external services are replaced with test doubles. That also lets you test the error paths, such as declines and timeouts. A few integration tests against the provider’s sandbox then check the real contract.',
    hint: 'A unit test should give the same result every run, with no network.',
  },
  {
    id: 'fs-reset-token',
    topic: 'fullstack',
    level: 'mid',
    tags: ['auth', 'security'],
    prompt:
      'Which properties should a password-reset link token have? Select all that apply.',
    choices: [
      {
        id: 'a',
        text: 'Long and random, from a secure random generator',
        explanation: 'It must be impossible to guess.',
      },
      {
        id: 'b',
        text: 'Usable once, and expiring within about an hour',
        explanation: 'This limits the damage from old emails and logs.',
      },
      {
        id: 'c',
        text: 'Stored hashed on the server',
        explanation: 'A database leak then does not expose working tokens.',
      },
      {
        id: 'd',
        text: 'The user’s id and an expiry time, base64-encoded',
        explanation: 'Anyone can encode an id, so that is not a secret.',
      },
    ],
    correctChoiceIds: ['a', 'b', 'c'],
    explanation:
      'A reset token works like a temporary password. Make it unguessable, single-use and short-lived, and store only its hash. Also invalidate existing sessions after a reset, and show the same message whether or not the email exists.',
    hint: 'Treat the token like a password that anyone with the link can use.',
  },
  {
    id: 'fs-optimistic-rollback',
    topic: 'fullstack',
    level: 'mid',
    tags: ['http-apis', 'react'],
    prompt:
      'A “like” button updates the UI right away, before the server answers. The server then returns an error. What should the UI do?',
    choices: [
      {
        id: 'a',
        text: 'Keep showing the like, because the user wanted it',
        explanation:
          'The UI now disagrees with the server until the next reload.',
      },
      {
        id: 'b',
        text: 'Roll back to the previous state and tell the user it failed',
        explanation: 'Optimistic updates must be undone on failure.',
      },
      {
        id: 'c',
        text: 'Reload the whole page',
        explanation: 'Heavy-handed, and the user loses their place.',
      },
      {
        id: 'd',
        text: 'Retry forever until it succeeds',
        explanation: 'Some errors, such as a 403, will never succeed.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Optimistic UI guesses the result to feel instant, so it needs a rollback path: save the previous state, restore it on error, and explain what happened. Query libraries support this with an `onError` that restores a snapshot.',
    hint: 'The UI showed a guess. What if the guess was wrong?',
  },
  {
    id: 'fs-test-fixed-clock',
    topic: 'fullstack',
    level: 'mid',
    tags: ['testing'],
    prompt:
      'A test passes all week but fails every Monday in CI. The code computes “last week” from `new Date()`. What is the best fix?',
    choices: [
      {
        id: 'a',
        text: 'Inject a clock or use fake timers so the test sets the date',
        explanation: 'The test controls time and becomes deterministic.',
      },
      {
        id: 'b',
        text: 'Skip the test on Mondays with a date check in the setup',
        explanation: 'That hides the bug, which may be real date logic.',
      },
      {
        id: 'c',
        text: 'Retry the test 3 times when it fails on Mondays',
        explanation: 'It fails every time on Mondays, so retrying cannot help.',
      },
      {
        id: 'd',
        text: 'Run CI in UTC so dates do not depend on the runner',
        explanation:
          'The time zone is not the cause; it fails because the real date changes.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Hidden inputs like the current time make tests depend on when they run. Pass a clock in (or use `jest.useFakeTimers().setSystemTime(...)`), then add explicit cases for edges such as Mondays, month ends and time-zone changes.',
    hint: 'What input does the test not control?',
  },
  {
    id: 'fs-refresh-tokens',
    topic: 'fullstack',
    level: 'mid',
    tags: ['auth'],
    prompt:
      'Why pair a short-lived access token (15 minutes) with a long-lived refresh token?',
    choices: [
      {
        id: 'a',
        text: 'Leaked access tokens expire fast, and revoked sessions cannot refresh',
        explanation:
          'Short expiry plus a revocable refresh gives control without frequent logins.',
      },
      {
        id: 'b',
        text: 'Refresh tokens let each API request skip the signature check',
        explanation:
          'Refresh tokens are only used to get new access tokens, not sent on each request.',
      },
      {
        id: 'c',
        text: 'Access tokens are too small to hold user claims for long',
        explanation:
          'They often carry claims. Size is not the reason for the split.',
      },
      {
        id: 'd',
        text: 'Short tokens remove the need to send them over HTTPS',
        explanation: 'Every token must still travel over HTTPS.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Self-contained access tokens are hard to revoke, so you keep them short. The refresh token is checked against the server on each use, which is where you enforce logout and revocation. Rotate refresh tokens on use to detect theft.',
    hint: 'Which token does the server check on every use, and which one it simply trusts?',
  },
  {
    id: 'fs-double-submit-payment',
    topic: 'fullstack',
    level: 'senior',
    tags: ['http-apis', 'databases'],
    prompt:
      'Users who double-click “Pay” sometimes get charged twice. What is the robust fix?',
    choices: [
      {
        id: 'a',
        text: 'Send an idempotency key per checkout, kept unique on the server',
        explanation:
          'Duplicates are caught on the server, whatever the client does.',
      },
      {
        id: 'b',
        text: 'Disable the Pay button after the first click until a response',
        explanation:
          'Good for UX, but retries, double taps on slow devices and replays still get through.',
      },
      {
        id: 'c',
        text: 'Debounce the click handler by 300 ms so double clicks merge',
        explanation:
          'A slower second click or a network retry still creates a duplicate.',
      },
      {
        id: 'd',
        text: 'Show a warning not to double-click next to the Pay button',
        explanation: 'That does not fix anything.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Only the server can guarantee one charge. A key generated once per checkout attempt, checked under a unique constraint, makes the request idempotent: a repeat returns the first result. Disabling the button is still worth doing, as a UX layer on top.',
    hint: 'Client-side fixes can always be bypassed. Where must the guarantee live?',
  },
  {
    id: 'fs-sse-dashboard',
    topic: 'fullstack',
    level: 'senior',
    tags: ['http-apis', 'system-design'],
    prompt:
      'A dashboard needs live updates pushed from the server. The client never sends messages back. What is the simplest good fit?',
    choices: [
      {
        id: 'a',
        text: 'Server-Sent Events',
        explanation:
          'One-way streaming over plain HTTP, with automatic reconnect.',
      },
      {
        id: 'b',
        text: 'Polling every 100 ms',
        explanation: 'Wasteful, and most requests return nothing new.',
      },
      {
        id: 'c',
        text: 'WebSockets',
        explanation:
          'They work, but two-way messaging adds complexity that is not needed here.',
      },
      {
        id: 'd',
        text: 'Long-lived HTTP/1.0 connections with no framing',
        explanation:
          'Not a real protocol for this. You would rebuild SSE badly.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'SSE (`EventSource`) streams text events over a normal HTTP response. It reconnects on its own, resumes with `Last-Event-ID`, and passes through most proxies. Choose WebSockets when the client must also send frequent messages, as in chat or games.',
    hint: 'Data flows in only one direction here.',
  },
  {
    id: 'fs-spa-token-storage',
    topic: 'fullstack',
    level: 'senior',
    tags: ['auth', 'security'],
    prompt:
      'Where is the safest place for a browser SPA to keep a long-lived refresh token?',
    choices: [
      {
        id: 'a',
        text: 'An HttpOnly, Secure, SameSite cookie set by your backend',
        explanation: 'Page scripts, including injected ones, cannot read it.',
      },
      {
        id: 'b',
        text: '`localStorage`, encrypted with a key in the bundle',
        explanation: 'Any XSS can read it and the key, then send both away.',
      },
      {
        id: 'c',
        text: 'A JavaScript variable inside a closure, never on `window`',
        explanation:
          'Injected scripts run in the same page and can call the code that reads it, and it is lost on reload.',
      },
      {
        id: 'd',
        text: '`sessionStorage`, so it is cleared when the tab closes',
        explanation: 'Any XSS can still read it while the tab is open.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'XSS is the main threat to browser tokens. An HttpOnly cookie cannot be read by script. A backend-for-frontend can hold the tokens and give the browser only a session cookie. Add CSRF protection, since cookies are sent automatically.',
    hint: 'Which option can a malicious injected script not read?',
  },
  {
    id: 'fs-canary-analysis',
    topic: 'fullstack',
    level: 'senior',
    tags: ['testing'],
    prompt:
      'A new release goes to 5% of traffic as a canary. How should you decide whether to continue the rollout?',
    choices: [
      {
        id: 'a',
        text: 'Compare canary errors and latency to the current version, auto-rolling back',
        explanation: 'Same time window, same traffic mix, clear thresholds.',
      },
      {
        id: 'b',
        text: 'Continue if no user complaints or alerts come in within an hour',
        explanation:
          'Users rarely report problems, and 5% of traffic hides many.',
      },
      {
        id: 'c',
        text: 'Check that the canary pods started and pass their health checks',
        explanation: 'Starting is not the same as working.',
      },
      {
        id: 'd',
        text: 'Compare the canary against last week’s metrics for the same hour',
        explanation:
          'Traffic changes week to week, so the comparison is noisy.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A canary is an experiment. Compare it with a baseline running at the same time, on key metrics (errors, latency, business KPIs), with thresholds that trigger an automatic rollback. Then widen in steps: 5%, 25%, 100%.',
    hint: 'What makes a fair comparison for the canary?',
  },
  {
    id: 'fs-saga-compensation',
    topic: 'fullstack',
    level: 'staff',
    tags: ['system-design'],
    prompt:
      'Placing an order touches payments, inventory and shipping, each with its own database. How do you keep them consistent?',
    choices: [
      {
        id: 'a',
        text: 'A saga: local transactions, with compensating actions on failure',
        explanation:
          'Each service commits locally, and failures are undone explicitly.',
      },
      {
        id: 'b',
        text: 'A two-phase commit coordinated across all three databases',
        explanation:
          'It blocks when the coordinator fails, and many stores and queues do not support it.',
      },
      {
        id: 'c',
        text: 'One shared database for all three services, in one transaction',
        explanation:
          'That couples the services tightly and gives up their independence.',
      },
      {
        id: 'd',
        text: 'Call all three in order and retry any call that fails',
        explanation:
          'Some failures are permanent, so retries still leave charges with no shipment.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A saga breaks the operation into local steps. If shipping fails, compensations run, such as releasing the stock and refunding the payment. Use orchestration (a central coordinator) or choreography (events). Make every step idempotent, because retries will happen.',
    hint: 'Without a global transaction, how do you undo a step that already committed?',
  },
  {
    id: 'fs-noisy-neighbor',
    topic: 'fullstack',
    level: 'staff',
    tags: ['system-design'],
    prompt:
      'In a multi-tenant SaaS, one large customer’s reports slow the app down for everyone. What is the best long-term approach?',
    choices: [
      {
        id: 'a',
        text: 'Per-tenant quotas and rate limits, with heavy jobs on separate workers',
        explanation: 'One tenant’s load can no longer starve the others.',
      },
      {
        id: 'b',
        text: 'Scale up the shared database so it absorbs the large tenant’s load',
        explanation: 'Helps until the large tenant grows again.',
      },
      {
        id: 'c',
        text: 'Ask the customer to schedule their reports outside business hours',
        explanation: 'Fragile, and not enforced.',
      },
      {
        id: 'd',
        text: 'Give every tenant a dedicated server and database of their own',
        explanation: 'Costly and hard to run for thousands of small tenants.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Isolation is the fix for noisy neighbors: limit what each tenant can use, and keep expensive work off the request path in its own pools. The largest tenants can later move to their own shards or cells while small ones stay pooled.',
    hint: 'How do you stop one tenant from using everyone’s capacity?',
  },
  {
    id: 'fs-public-api-change',
    topic: 'fullstack',
    level: 'staff',
    tags: ['http-apis'],
    prompt:
      'A public API has 3,000 integrations, and a response field must change shape. How do you roll this out?',
    choices: [
      {
        id: 'a',
        text: 'Add the new shape alongside the old, version it, and deprecate the old',
        explanation:
          'Additive change first; track who still uses the old shape, and remove it after a deprecation window, once usage is near zero.',
      },
      {
        id: 'b',
        text: 'Change it in place and announce it in the changelog and newsletter',
        explanation:
          'Many integrations will break without anyone reading the changelog.',
      },
      {
        id: 'c',
        text: 'Change it in place but keep accepting the old shape in requests',
        explanation:
          'The field is in the response, so existing integrations still receive the new shape and break.',
      },
      {
        id: 'd',
        text: 'Make the change only for API keys created after the release',
        explanation:
          'Behavior tied to key age is confusing and hard to support.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'For public APIs, prefer additive changes. When something must break, ship it as a new version, add `Deprecation` and `Sunset` headers, watch per-client usage of the old version, and contact heavy users directly before removing it.',
    hint: 'You cannot deploy your clients’ code. What does that rule out?',
  },
  {
    id: 'fs-blameless-postmortem',
    topic: 'fullstack',
    level: 'staff',
    tags: ['testing'],
    prompt: 'After a major outage, what should the postmortem focus on?',
    choices: [
      {
        id: 'a',
        text: 'Systemic causes and tracked action items, written blamelessly',
        explanation: 'The goal is to stop the whole class of failure.',
      },
      {
        id: 'b',
        text: 'Finding who made the mistake so it is handled fairly',
        explanation:
          'Blame makes people hide information, so the real causes stay.',
      },
      {
        id: 'c',
        text: 'A precise timeline of events, from first alert to recovery',
        explanation:
          'A timeline is the start. Without action items nothing changes.',
      },
      {
        id: 'd',
        text: 'A public promise to customers that it will never happen again',
        explanation: 'Promises are not changes to the system.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Good postmortems ask why the system allowed the failure and why detection and recovery took as long as they did. Each action item gets an owner and a due date, and teams review completion. Blamelessness keeps people honest about what happened.',
    hint: 'If a person could make this mistake, what in the system let it through?',
  },
  {
    id: 'fs-mock-vs-stub',
    topic: 'fullstack',
    level: 'mid',
    tags: ['testing'],
    prompt:
      'A test checks that signing up calls `sendEmail` exactly once with the new user\u2019s address. Which kind of test double is that?',
    choices: [
      {
        id: 'a',
        text: 'A stub',
        explanation:
          'A stub returns set answers. It does not check how it was called.',
      },
      {
        id: 'b',
        text: 'A fake',
        explanation:
          'A fake is a working, simplified implementation, such as an in-memory store.',
      },
      {
        id: 'c',
        text: 'A mock',
        explanation: 'A mock records calls so the test can assert on them.',
      },
      {
        id: 'd',
        text: 'A dummy',
        explanation:
          'A dummy is passed in only to fill a parameter and is never used.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'Test doubles differ in what they do. A dummy fills a parameter. A stub returns canned values. A fake is a lightweight working implementation. A mock (or spy) records interactions so the test can verify them. Prefer checking outcomes with stubs and fakes, and use mocks where the call itself is the behavior, as with sending an email.',
    hint: 'This test checks how a dependency was called, not what it returned.',
  },
  {
    id: 'fs-ci-cd-terms',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['testing'],
    prompt:
      'Every merge to `main` is built, tested, and released to production automatically, with no manual approval. What is this called?',
    choices: [
      {
        id: 'a',
        text: 'Continuous integration',
        explanation: 'CI builds and tests every merge but does not release.',
      },
      {
        id: 'b',
        text: 'Continuous delivery',
        explanation:
          'Delivery keeps every build releasable, but a person approves the release.',
      },
      {
        id: 'c',
        text: 'Continuous deployment',
        explanation:
          'Every change that passes the pipeline goes live with no manual step.',
      },
      {
        id: 'd',
        text: 'Trunk-based development',
        explanation:
          'That is a branching style. It says nothing about releases.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'Continuous integration means merging small changes often, with each merge built and tested automatically. Continuous delivery adds that every passing build is ready to release, usually with a manual approval. Continuous deployment removes that approval, so each passing change reaches production on its own.',
    hint: 'Look at the last step: does a person decide when it goes live?',
  },
  {
    id: 'fs-spike-test',
    topic: 'fullstack',
    level: 'senior',
    tags: ['testing'],
    prompt:
      'Ticket sales open at 10:00, and traffic jumps 50 times higher within a minute. Which kind of performance test best checks you can cope?',
    choices: [
      {
        id: 'a',
        text: 'A soak test that holds normal load steady for 24 hours',
        explanation: 'Soak tests find slow leaks over time, not sudden surges.',
      },
      {
        id: 'b',
        text: 'A stress test that slowly ramps load up to the point of failure',
        explanation:
          'It finds the limit, but a gradual ramp lets autoscaling keep up.',
      },
      {
        id: 'c',
        text: 'A smoke test that sends a few requests after each deploy',
        explanation:
          'Smoke tests check that the system works, not how it handles load.',
      },
      {
        id: 'd',
        text: 'A spike test that jumps from normal to peak load in seconds',
        explanation:
          'It checks autoscaling, queues and limits under a sudden surge.',
      },
    ],
    correctChoiceIds: ['d'],
    explanation:
      'Load tests check expected traffic, stress tests push until something breaks, soak tests hold load for hours to expose leaks, and spike tests apply a sudden jump. A spike shows whether autoscaling reacts in time, whether connection pools and queues absorb the burst, and whether rate limiting fails gracefully. Run it against a production-like environment with realistic data.',
    hint: 'The danger here is how fast the traffic arrives, not just how much.',
  },
  {
    id: 'fs-god-class',
    topic: 'fullstack',
    level: 'mid',
    tags: ['system-design'],
    prompt:
      '`OrderService` is 4,000 lines and handles pricing, emails, PDF invoices and database access. Every change touches it and causes merge conflicts. What is the core problem?',
    choices: [
      {
        id: 'a',
        text: 'It has too few comments, so changes take longer to understand',
        explanation:
          'Comments would not stop unrelated changes from colliding.',
      },
      {
        id: 'b',
        text: 'It is too slow and should cache the results of its methods',
        explanation: 'The pain is in changing the code, not in running it.',
      },
      {
        id: 'c',
        text: 'It does too many unrelated jobs and should be split by responsibility',
        explanation:
          'A God class has low cohesion: its parts change for different reasons.',
      },
      {
        id: 'd',
        text: 'It uses raw SQL and should switch to an ORM to reduce coupling',
        explanation: 'The database code is only one of its many jobs.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'This is a God class: one module that knows and does too much. Its parts have low cohesion, since pricing, email and PDFs change for different reasons, and everything that uses any of them is coupled to the whole class. Split it into focused modules, each with one reason to change, and keep the dependencies between them small.',
    hint: 'How many different reasons might someone have to change this one class?',
  },
  {
    id: 'fs-container-image',
    topic: 'fullstack',
    level: 'beginner',
    tags: ['system-design'],
    prompt:
      'An app works on one developer\u2019s laptop but fails in production because of a different runtime version. What does packaging it as a container image give you?',
    choices: [
      {
        id: 'a',
        text: 'The app with its exact runtime and libraries, run in isolation',
        explanation:
          'Every environment runs the same image, so versions match.',
      },
      {
        id: 'b',
        text: 'A full virtual machine with its own operating system kernel',
        explanation:
          'Containers share the host\u2019s kernel. That is what makes them light.',
      },
      {
        id: 'c',
        text: 'Automatic scaling across many servers as traffic changes',
        explanation:
          'Scaling comes from an orchestrator such as Kubernetes, not the image.',
      },
      {
        id: 'd',
        text: 'A single compiled binary with no dependencies on anything',
        explanation:
          'An image still contains a runtime and libraries, plus the app.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A container image bundles the app with its runtime, libraries and config, and runs it as an isolated process on a shared kernel. The same image runs on a laptop, in CI and in production, which removes version drift. Virtual machines also isolate apps but each boots a whole operating system, so they are heavier and slower to start.',
    hint: 'The problem is that the environment differs between machines.',
  },
]);
