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
]);
