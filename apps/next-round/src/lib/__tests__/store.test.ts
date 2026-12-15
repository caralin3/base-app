import { tagArea } from '@/lib/progress/areas';
import { memoryProgressRepository } from '@/lib/progress/repository';
import { createProgressStore, PROGRESS_VERSION } from '@/lib/progress/store';

import { NOW } from './fixtures';

const flush = () => new Promise((r) => setTimeout(r, 0));

const makeStore = async (initial = memoryProgressRepository()) => {
  const store = createProgressStore(initial);
  await flush();
  return { store, repo: initial };
};

describe('progress store', () => {
  it('hydrates and saves to the repository', async () => {
    const { store, repo } = await makeStore();
    expect(store.getState().hydrated).toBe(true);
    store.getState().recordAttempt({ key: 'q1', kind: 'mcq', score: 1, at: NOW });
    await flush();
    const saved = repo.current();
    expect(saved?.version).toBe(PROGRESS_VERSION);
    expect(saved?.state.attempts.q1.seen).toBe(1);
    expect(saved?.state).not.toHaveProperty('recordAttempt');
    expect(saved?.state).not.toHaveProperty('hydrated');
  });

  it('loads saved progress and fills new fields from defaults', async () => {
    const repo = memoryProgressRepository({
      version: PROGRESS_VERSION,
      state: { bookmarks: ['x'], prefs: { dailyGoal: 8 } } as never,
    });
    const { store } = await makeStore(repo);
    expect(store.getState().bookmarks).toEqual(['x']);
    expect(store.getState().prefs.dailyGoal).toBe(8);
    expect(store.getState().prefs.newCardsPerDay).toBe(15);
    expect(store.getState().playlists).toEqual([]);
  });

  it('rates cards, creating them on first review', async () => {
    const { store } = await makeStore();
    store.getState().rateCard('c1', 'good', NOW);
    const s = store.getState();
    expect(s.srs.c1.reps).toBe(1);
    expect(s.attempts.c1.lastScore).toBe(1);
    expect(Object.values(s.activity)[0].flashcard).toBe(1);
  });

  it('manages bookmarks, notes and playlists', async () => {
    const { store } = await makeStore();
    const a = store.getState();
    a.toggleBookmark('q1');
    expect(store.getState().bookmarks).toEqual(['q1']);
    a.toggleBookmark('q1');
    expect(store.getState().bookmarks).toEqual([]);

    a.setNote('q1', 'remember closures');
    expect(store.getState().notes.q1.text).toBe('remember closures');
    a.setNote('q1', '  ');
    expect(store.getState().notes.q1).toBeUndefined();

    const id = a.createPlaylist('Graphs', ['g1']);
    a.addToPlaylist(id, ['g1', 'g2']);
    a.renamePlaylist(id, 'Graph drills');
    a.removeFromPlaylist(id, 'g1');
    expect(store.getState().playlists).toMatchObject([
      { id, name: 'Graph drills', itemIds: ['g2'] },
    ]);
    a.deletePlaylist(id);
    expect(store.getState().playlists).toEqual([]);
  });

  it('pins, dismisses and restores focus areas', async () => {
    const { store } = await makeStore();
    const area = tagArea('system-design');
    store.getState().toggleFocusPin(area);
    expect(store.getState().prefs.focusPins).toEqual([area]);
    store.getState().dismissArea(area);
    expect(store.getState().prefs).toMatchObject({ focusPins: [], focusDismissed: [area] });
    store.getState().restoreArea(area);
    expect(store.getState().prefs.focusDismissed).toEqual([]);
  });

  it('keeps coding records, drafts and sessions, and resets', async () => {
    const { store } = await makeStore();
    const a = store.getState();
    a.saveDraft('p1', 'typescript', 'code');
    a.updateCoding('p1', { failedSubmits: 1 });
    a.updateCoding('p1', { solved: true });
    a.addSession({ mode: 'practice', title: 'Quiz', score: 3, total: 5, durationMs: 1000, at: NOW });
    const s = store.getState();
    expect(s.codingDrafts.p1.typescript).toBe('code');
    expect(s.coding.p1).toMatchObject({ solved: true, failedSubmits: 1 });
    expect(s.sessions[0].id).toMatch(/^s-/);
    a.reset();
    expect(store.getState().sessions).toEqual([]);
    expect(store.getState().hydrated).toBe(true);
  });
});
