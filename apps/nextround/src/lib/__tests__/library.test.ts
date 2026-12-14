import { createContentIndex } from '@/lib/content/content-index';
import {
  conceptItems,
  conceptsForItem,
  conceptTagFor,
} from '@/lib/library/concepts';
import {
  cleanPlaylistName,
  LIBRARY_SESSION_LENGTH,
  listSession,
  PLAYLIST_NAME_MAX,
  playlistHasAll,
  playlistSession,
} from '@/lib/library/practice';
import {
  itemSearchText,
  listCounts,
  listItems,
  matchesWords,
  queryWords,
  searchItems,
  searchNotes,
} from '@/lib/library/search';
import { levelPatch } from '@/lib/progress/prefs';
import { memoryProgressRepository } from '@/lib/progress/repository';
import { createProgressStore } from '@/lib/progress/store';
import type { Playlist } from '@/lib/progress/types';
import { doneLabel, isMixedMode } from '@/lib/session/mixed';
import type { ConceptNote } from '@/lib/types/content';
import { seededRng } from '@/lib/utils/random';

import {
  attemptWith,
  card,
  mcq,
  NOW,
  problem,
  progressWith,
  pseudo,
} from './fixtures';

const note = (tag: string, over: Partial<ConceptNote> = {}): ConceptNote => ({
  id: `note-${tag}`,
  kind: 'note',
  tag,
  title: `About ${tag}`,
  body: [{ type: 'p', text: `The idea behind ${tag}.` }],
  keyPoints: ['First point', 'Second point'],
  relatedItemIds: [],
  ...over,
});

const items = [
  {
    ...mcq('q-closure', { tags: ['javascript'] }),
    prompt: 'What does a closure capture?',
  },
  mcq('q-react', { tags: ['react'], level: 'senior' }),
  {
    ...card('c-index', { topic: 'backend', tags: ['databases'] }),
    back: 'A sorted copy of columns',
  },
  problem('p-two-sum'),
  pseudo('ps-bs'),
];
const content = createContentIndex(items, [
  note('javascript', { relatedItemIds: ['q-closure'] }),
  note('react', { title: 'Rendering in React' }),
]);

describe('library search', () => {
  const empty = { bookmarks: [], notes: {}, attempts: {} };

  it('splits queries into lowercase words', () => {
    expect(queryWords('  Closure  CAPTURE ')).toEqual(['closure', 'capture']);
    expect(queryWords('')).toEqual([]);
    expect(matchesWords('A closure captures scope', ['closure', 'scope'])).toBe(
      true
    );
    expect(matchesWords('A closure', ['closure', 'scope'])).toBe(false);
  });

  it('searches prompts, answers and tag labels', () => {
    expect(itemSearchText(items[2])).toContain('sorted copy');
    const ids = (query: string) =>
      searchItems(content, empty, { query }).map((i) => i.id);
    expect(ids('closure')).toEqual(['q-closure']);
    expect(ids('sorted copy')).toEqual(['c-index']);
    expect(ids('databases & sql')).toEqual(['c-index']);
    expect(ids('react')).toEqual(['q-react']);
  });

  it('searches the user’s own notes', () => {
    const progress = {
      ...empty,
      notes: { 'q-react': { text: 'Remember batching!', updatedAt: NOW } },
    };
    expect(
      searchItems(content, progress, { query: 'batching' }).map((i) => i.id)
    ).toEqual(['q-react']);
  });

  it('filters by kind, topic and level', () => {
    const ids = (f: Parameters<typeof searchItems>[2]) =>
      searchItems(content, empty, f).map((i) => i.id);
    expect(ids({ kinds: ['flashcard'] })).toEqual(['c-index']);
    expect(ids({ topics: ['backend'] })).toEqual(['c-index']);
    expect(ids({ levels: ['senior'] })).toEqual(['q-react']);
    expect(ids({ kinds: ['mcq'], levels: ['mid'] })).toEqual(['q-closure']);
  });

  it('orders each list naturally', () => {
    const progress = {
      bookmarks: ['q-closure', 'c-index'],
      notes: {
        'q-closure': { text: 'old', updatedAt: NOW - 1000 },
        'ps-bs': { text: 'new', updatedAt: NOW },
      },
      attempts: {
        'q-react': attemptWith([1, 0]),
        'q-closure': attemptWith([0, 1]),
        'c-index': attemptWith([0], NOW - 5000),
        'p-two-sum#pattern': attemptWith([0]),
      },
    };
    const ids = (list: Parameters<typeof listItems>[2]) =>
      listItems(content, progress, list).map((i) => i.id);
    expect(ids('bookmarks')).toEqual(['c-index', 'q-closure']);
    expect(ids('notes')).toEqual(['ps-bs', 'q-closure']);
    // Drill keys (#pattern) aren't items; the most recent miss comes first.
    expect(ids('missed')).toEqual(['q-react', 'c-index']);
    expect(listCounts(content, progress)).toEqual({
      all: 5,
      bookmarks: 2,
      missed: 2,
      notes: 2,
    });
  });

  it('skips list entries whose item no longer exists', () => {
    expect(
      listItems(content, { ...empty, bookmarks: ['gone', 'q-react'] }, 'bookmarks')
    ).toHaveLength(1);
  });

  it('searches concept notes', () => {
    expect(searchNotes(content.notes, 'rendering').map((n) => n.tag)).toEqual([
      'react',
    ]);
    expect(searchNotes(content.notes, 'second point')).toHaveLength(2);
    expect(searchNotes(content.notes, '')).toHaveLength(2);
  });
});

describe('concepts', () => {
  it('finds the notes for an item’s tags', () => {
    expect(conceptsForItem(items[0], content).map((n) => n.tag)).toEqual([
      'javascript',
    ]);
    expect(conceptsForItem(items[2], content)).toEqual([]);
  });

  it('lists the note’s picked items first, without repeats', () => {
    const extra = mcq('q-more', { tags: ['javascript'] });
    const c = createContentIndex([extra, ...items], content.notes);
    const related = conceptItems(c.notesByTag.get('javascript')!, c);
    expect(related.map((i) => i.id)).toEqual(['q-closure', 'q-more']);
  });

  it('maps tag areas with notes to their tag', () => {
    expect(conceptTagFor('tag:react', content)).toBe('react');
    expect(conceptTagFor('tag:databases', content)).toBeUndefined();
    expect(conceptTagFor('cell:frontend:mid', content)).toBeUndefined();
  });
});

describe('library practice', () => {
  const srs = {};

  it('plays quiz, card and pseudocode items, not coding problems', () => {
    const session = listSession(items, {
      title: 'Bookmarks',
      srs,
      now: NOW,
      rng: seededRng(1),
    });
    expect(session?.mode).toBe('library');
    expect(session?.title).toBe('Bookmarks');
    expect(session?.itemIds).toHaveLength(4);
    expect(session?.itemIds).not.toContain('p-two-sum');
    expect(session?.modes?.['ps-bs']).toBeDefined();
  });

  it('caps a list and returns nothing when nothing is playable', () => {
    const many = Array.from({ length: 30 }, (_, i) => mcq(`m${i}`));
    expect(
      listSession(many, { title: 'All', srs, now: NOW })?.itemIds
    ).toHaveLength(LIBRARY_SESSION_LENGTH);
    expect(
      listSession([problem('p1')], { title: 'All', srs, now: NOW })
    ).toBeUndefined();
  });

  it('plays a playlist in order and skips removed items', () => {
    const playlist: Playlist = {
      id: 'pl',
      name: 'Onsite',
      itemIds: ['c-index', 'gone', 'p-two-sum', 'q-closure'],
      createdAt: NOW,
    };
    const session = playlistSession(playlist, content, { srs, now: NOW });
    expect(session).toMatchObject({
      mode: 'playlist',
      title: 'Onsite',
      itemIds: ['c-index', 'q-closure'],
    });
  });

  it('shows due quiz questions as cards', () => {
    const session = listSession([items[0]], {
      title: 'Practice',
      srs: {
        'q-closure': {
          ease: 2.5,
          interval: 1,
          due: NOW - 1,
          reps: 1,
          lapses: 0,
          createdAt: NOW - 1000,
        },
      },
      now: NOW,
    });
    expect(session?.cards).toEqual(['q-closure']);
  });

  it('cleans playlist names', () => {
    expect(cleanPlaylistName('  Before   the onsite ')).toBe(
      'Before the onsite'
    );
    expect(cleanPlaylistName('x'.repeat(60))).toHaveLength(PLAYLIST_NAME_MAX);
    expect(cleanPlaylistName('   ')).toBe('');
  });

  it('knows when a playlist already has the items', () => {
    const p: Playlist = { id: 'p', name: 'P', itemIds: ['a', 'b'], createdAt: 0 };
    expect(playlistHasAll(p, ['a'])).toBe(true);
    expect(playlistHasAll(p, ['a', 'c'])).toBe(false);
    expect(playlistHasAll(p, [])).toBe(false);
  });

  it('plays library and playlist sessions on the mixed screen', () => {
    expect(isMixedMode('library')).toBe(true);
    expect(isMixedMode('playlist')).toBe(true);
    expect(isMixedMode('assessment')).toBe(false);
    expect(doneLabel('playlist')).toBe('Playlist complete');
    expect(doneLabel('library')).toBe('Practice complete');
  });
});

describe('settings', () => {
  it('keeps the target level at or above the current level', () => {
    const prefs = { currentLevel: 'mid' as const, targetLevel: 'senior' as const };
    expect(levelPatch(prefs, 'current', 'beginner')).toEqual({
      currentLevel: 'beginner',
    });
    expect(levelPatch(prefs, 'current', 'staff')).toEqual({
      currentLevel: 'staff',
      targetLevel: 'staff',
    });
    expect(levelPatch(prefs, 'target', 'staff')).toEqual({
      targetLevel: 'staff',
    });
  });

  it('resets progress but keeps settings', async () => {
    const store = createProgressStore(memoryProgressRepository());
    await new Promise((r) => setTimeout(r, 0));
    const s = store.getState();
    s.updatePrefs({ dailyGoal: 10, topics: ['backend'] });
    s.toggleBookmark('q1');
    s.setNote('q1', 'note');
    s.createPlaylist('List', ['q1']);
    s.recordAttempt({ key: 'q1', kind: 'mcq', score: 1, at: NOW });

    store.getState().resetProgress();
    const after = store.getState();
    expect(after.prefs.dailyGoal).toBe(10);
    expect(after.prefs.topics).toEqual(['backend']);
    expect(after.bookmarks).toEqual([]);
    expect(after.notes).toEqual({});
    expect(after.playlists).toEqual([]);
    expect(after.attempts).toEqual({});
    expect(progressWith().prefs.dailyGoal).toBe(5);
  });
});
