import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';

import type { ContentIndex } from '@/lib/content/content-index';
import type { ItemKind } from '@/lib/types/content';
import { uid } from '@/lib/utils/random';

import type { AreaId } from './areas';
import { createInitialProgress } from './defaults';
import { snapshotReadiness } from './readiness';
import { type AttemptInput, recordAttempt } from './record';
import type { ProgressRepository, StoredProgress } from './repository';
import { scoreCardRating } from './signals';
import { rateCard } from './srs';
import type {
  CardRating,
  CodeLanguage,
  CodingRecord,
  Prefs,
  ProgressData,
  SessionRecord,
} from './types';

export const PROGRESS_VERSION = 1;
export const SESSION_LIMIT = 200;

export type ProgressActions = {
  recordAttempt: (input: AttemptInput) => void;
  /**
   * Schedules an item for review and records the attempt. `kind` is the
   * item's kind (flashcards, quiz questions studied as cards, pseudocode).
   */
  rateCard: (
    itemId: string,
    rating: CardRating,
    at?: number,
    kind?: ItemKind
  ) => void;
  toggleBookmark: (itemId: string) => void;
  setNote: (itemId: string, text: string) => void;
  createPlaylist: (name: string, itemIds?: string[]) => string;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addToPlaylist: (id: string, itemIds: string[]) => void;
  removeFromPlaylist: (id: string, itemId: string) => void;
  saveDraft: (problemId: string, language: CodeLanguage, code: string) => void;
  updateCoding: (problemId: string, patch: Partial<CodingRecord>) => void;
  addSession: (session: Omit<SessionRecord, 'id'>) => void;
  updatePrefs: (patch: Partial<Prefs>) => void;
  toggleFocusPin: (area: AreaId) => void;
  dismissArea: (area: AreaId) => void;
  restoreArea: (area: AreaId) => void;
  /** Clears all progress and keeps the settings. */
  resetProgress: () => void;
  reset: () => void;
};

export type ProgressState = ProgressData &
  ProgressActions & { hydrated: boolean };

const DATA_KEYS = Object.keys(
  createInitialProgress()
) as (keyof ProgressData)[];

export const pickData = (state: ProgressData): ProgressData =>
  Object.fromEntries(DATA_KEYS.map((k) => [k, state[k]])) as ProgressData;

const toPersistStorage = (
  repo: ProgressRepository
): PersistStorage<ProgressData> => ({
  getItem: () => repo.load(),
  setItem: (_name, value) => repo.save(value as StoredProgress),
  removeItem: () => repo.clear(),
});

/**
 * Fills fields added in later versions with their defaults, so older saved
 * progress keeps loading.
 */
export const migrateProgress = (persisted: unknown): ProgressData => {
  const initial = createInitialProgress();
  const old = (persisted ?? {}) as Partial<ProgressData>;
  return {
    ...initial,
    ...old,
    prefs: { ...initial.prefs, ...old.prefs },
  };
};

const NOOP_CODING: CodingRecord = {
  solved: false,
  failedSubmits: 0,
  hintsUsed: 0,
  viewedSolution: false,
};

export type ProgressStoreOptions = {
  /** When given, readiness is saved per day as the user practices. */
  content?: ContentIndex;
};

export const createProgressStore = (
  repo: ProgressRepository,
  { content }: ProgressStoreOptions = {}
) => {
  /** Adds today's readiness point to a state update, if content is known. */
  const withReadiness = <T extends Partial<ProgressData>>(
    s: ProgressData,
    patch: T,
    at: number
  ): T | (T & Pick<ProgressData, 'readinessHistory'>) =>
    content
      ? {
          ...patch,
          readinessHistory: snapshotReadiness({ ...s, ...patch }, content, at),
        }
      : patch;

  const store = create<ProgressState>()(
    persist(
      (set, get) => ({
        ...createInitialProgress(),
        hydrated: false,

        recordAttempt: (input) =>
          set((s) => withReadiness(s, recordAttempt(s, input), input.at)),

        rateCard: (itemId, rating, at = Date.now(), kind = 'flashcard') => {
          const card = rateCard(get().srs[itemId], rating, at);
          set((s) =>
            withReadiness(
              s,
              {
                srs: { ...s.srs, [itemId]: card },
                ...recordAttempt(s, {
                  key: itemId,
                  kind,
                  at,
                  ...scoreCardRating(rating),
                }),
              },
              at
            )
          );
        },

        toggleBookmark: (itemId) =>
          set((s) => ({
            bookmarks: s.bookmarks.includes(itemId)
              ? s.bookmarks.filter((b) => b !== itemId)
              : [...s.bookmarks, itemId],
          })),

        setNote: (itemId, text) =>
          set((s) => {
            const notes = { ...s.notes };
            if (text.trim()) notes[itemId] = { text, updatedAt: Date.now() };
            else delete notes[itemId];
            return { notes };
          }),

        createPlaylist: (name, itemIds = []) => {
          const id = uid('pl-');
          set((s) => ({
            playlists: [
              ...s.playlists,
              {
                id,
                name,
                itemIds: [...new Set(itemIds)],
                createdAt: Date.now(),
              },
            ],
          }));
          return id;
        },

        renamePlaylist: (id, name) =>
          set((s) => ({
            playlists: s.playlists.map((p) =>
              p.id === id ? { ...p, name } : p
            ),
          })),

        deletePlaylist: (id) =>
          set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) })),

        addToPlaylist: (id, itemIds) =>
          set((s) => ({
            playlists: s.playlists.map((p) =>
              p.id === id
                ? { ...p, itemIds: [...new Set([...p.itemIds, ...itemIds])] }
                : p
            ),
          })),

        removeFromPlaylist: (id, itemId) =>
          set((s) => ({
            playlists: s.playlists.map((p) =>
              p.id === id
                ? { ...p, itemIds: p.itemIds.filter((i) => i !== itemId) }
                : p
            ),
          })),

        saveDraft: (problemId, language, code) =>
          set((s) => ({
            codingDrafts: {
              ...s.codingDrafts,
              [problemId]: { ...s.codingDrafts[problemId], [language]: code },
            },
          })),

        updateCoding: (problemId, patch) =>
          set((s) => ({
            coding: {
              ...s.coding,
              [problemId]: {
                ...NOOP_CODING,
                ...s.coding[problemId],
                ...patch,
              },
            },
          })),

        addSession: (session) =>
          set((s) => ({
            sessions: [{ ...session, id: uid('s-') }, ...s.sessions].slice(
              0,
              SESSION_LIMIT
            ),
          })),

        updatePrefs: (patch) =>
          set((s) => {
            const next = { prefs: { ...s.prefs, ...patch } };
            // A new target or topic mix changes what readiness measures.
            const changesReadiness =
              ('targetLevel' in patch &&
                patch.targetLevel !== s.prefs.targetLevel) ||
              ('topics' in patch && patch.topics !== s.prefs.topics);
            return changesReadiness ? withReadiness(s, next, Date.now()) : next;
          }),

        toggleFocusPin: (area) =>
          set((s) => ({
            prefs: {
              ...s.prefs,
              focusPins: s.prefs.focusPins.includes(area)
                ? s.prefs.focusPins.filter((a) => a !== area)
                : [...s.prefs.focusPins, area],
              focusDismissed: s.prefs.focusDismissed.filter((a) => a !== area),
            },
          })),

        dismissArea: (area) =>
          set((s) => ({
            prefs: {
              ...s.prefs,
              focusPins: s.prefs.focusPins.filter((a) => a !== area),
              focusDismissed: [...new Set([...s.prefs.focusDismissed, area])],
            },
          })),

        restoreArea: (area) =>
          set((s) => ({
            prefs: {
              ...s.prefs,
              focusDismissed: s.prefs.focusDismissed.filter((a) => a !== area),
            },
          })),

        resetProgress: () =>
          set((s) => ({ ...createInitialProgress(), prefs: s.prefs })),

        reset: () => set({ ...createInitialProgress() }),
      }),
      {
        name: 'next-round-progress',
        version: PROGRESS_VERSION,
        storage: toPersistStorage(repo),
        partialize: (s) => pickData(s),
        migrate: (persisted) => migrateProgress(persisted),
        merge: (persisted, current) => ({
          ...current,
          ...migrateProgress(persisted),
        }),
      }
    )
  );
  // Screens wait for saved progress to load before building sessions.
  const markHydrated = () => store.setState({ hydrated: true });
  if (store.persist.hasHydrated()) markHydrated();
  else store.persist.onFinishHydration(markHydrated);
  return store;
};
