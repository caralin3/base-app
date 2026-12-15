import { defineNotes } from '../define';

export const fullstackNotes = defineNotes([
  {
    tag: 'caching',
    title: 'Caching and invalidation',
    body: [
      {
        type: 'p',
        text: 'A cache keeps a copy of data closer to where it is needed so repeated reads are fast and cheap. The hard part is not storing the copy but knowing when it is wrong.',
      },
      {
        type: 'list',
        items: [
          'Cache-aside: the app reads the cache, and on a miss loads from the database and fills the cache.',
          'Write-through: every write goes to the cache and the database together, so reads are always warm.',
          'Write-behind: writes land in the cache and are flushed later; fast, but data can be lost.',
        ],
      },
      {
        type: 'p',
        text: 'Invalidate with a time-to-live, by deleting the key when the source changes, or by versioning the key so old entries are simply never read again. When a popular key expires, many requests can miss at once and stampede the database; a lock or early background refresh prevents that.',
      },
    ],
    keyPoints: [
      'Caches trade freshness for speed; decide how stale is acceptable.',
      'Cache-aside is the common default for read-heavy data.',
      'Invalidate on write, with a TTL, or by versioning keys.',
      'Guard hot keys against a stampede when they expire.',
    ],
    relatedItemIds: ['fs-read-heavy-scaling', 'fs-card-cache-invalidation'],
  },
  {
    tag: 'auth',
    title: 'Authentication, sessions and tokens',
    body: [
      {
        type: 'p',
        text: 'Authentication answers “who is this?”; authorization answers “may they do this?”. After login, the server needs a way to recognize the user on later requests: either a session id in a cookie, looked up on the server, or a signed token the server can verify on its own.',
      },
      {
        type: 'p',
        text: 'Session cookies should be `HttpOnly` (not readable by scripts), `Secure` (HTTPS only) and `SameSite` (not sent on most cross-site requests). Self-contained tokens avoid a lookup but are hard to revoke, so keep them short-lived and pair them with revocable refresh tokens.',
      },
      {
        type: 'p',
        text: 'For signing in with another provider, use OAuth 2.0 with OpenID Connect. Apps that cannot keep a secret, such as mobile apps and single-page apps, use the authorization code flow with PKCE.',
      },
    ],
    keyPoints: [
      '401 means not authenticated; 403 means authenticated but not allowed.',
      'Cookies for sessions: `HttpOnly`, `Secure`, `SameSite`.',
      'Short-lived access tokens plus revocable refresh tokens.',
      'Public clients use authorization code flow with PKCE.',
    ],
    relatedItemIds: [
      'fs-session-cookie-flags',
      'fs-jwt-revocation',
      'fs-oauth-pkce',
      'be-card-status-401-403',
      'fs-card-session-vs-token',
    ],
  },
  {
    tag: 'system-design',
    title: 'Approaching system design',
    body: [
      {
        type: 'p',
        text: 'Start with requirements: what the system must do, how many users and requests, how much data, and which qualities matter most (latency, consistency, availability, cost). Rough numbers decide the design: 100 requests per second and 100,000 need different answers.',
      },
      {
        type: 'list',
        items: [
          'Scale reads with caches, CDNs and read replicas.',
          'Scale writes by partitioning (sharding) on a key that matches the access pattern.',
          'Decouple slow or bursty work with queues, and add backpressure.',
          'Choose consistency per operation: money needs it, view counts do not.',
        ],
      },
      {
        type: 'p',
        text: 'Every choice is a trade-off; name it. Prefer the simplest design that meets the requirements, such as a modular monolith with one database, and say what would make you add complexity later.',
      },
    ],
    keyPoints: [
      'Clarify requirements and estimate load before drawing boxes.',
      'Caches and replicas for reads, partitioning for writes.',
      'Queues decouple work; idempotency makes retries safe.',
      'State the trade-offs and what would change your design.',
    ],
    relatedItemIds: [
      'fs-read-heavy-scaling',
      'fs-read-your-writes',
      'fs-modular-monolith',
      'be-shard-key',
      'be-distributed-rate-limit',
      'ds-consistent-hashing',
      'be-card-cap',
      'fs-card-strangler-fig',
      'fs-card-slo-error-budget',
    ],
  },
  {
    tag: 'testing',
    title: 'Testing and safe delivery',
    body: [
      {
        type: 'p',
        text: 'Tests buy confidence to change code. Fast unit tests check logic in isolation; integration tests check that parts work together, such as a handler with a real database; a few end-to-end tests cover the journeys that must never break.',
      },
      {
        type: 'p',
        text: 'Flaky tests destroy trust. Wait for conditions instead of sleeping, control time and randomness, and give each test its own data. Fix or quarantine a flaky test quickly instead of retrying it forever.',
      },
      {
        type: 'p',
        text: 'Delivery is part of quality. Feature flags separate deploying code from releasing it, gradual rollouts limit the blast radius, and SLOs with error budgets tell you when to slow down and invest in reliability.',
      },
    ],
    keyPoints: [
      'Many unit tests, fewer integration tests, a handful of end-to-end tests.',
      'Wait for conditions, not fixed delays.',
      'Contract tests protect APIs that other teams depend on.',
      'Flags and gradual rollouts make releases reversible.',
    ],
    relatedItemIds: [
      'fs-test-pyramid',
      'fs-flaky-test-sleep',
      'fs-feature-flag-rollout',
      'fs-card-test-kinds',
      'fs-card-contract-tests',
    ],
  },
]);
