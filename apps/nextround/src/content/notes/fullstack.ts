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
]);
