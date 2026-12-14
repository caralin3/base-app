import type { ContentIndex } from '@/lib/content/content-index';
import { SESSION_KINDS } from '@/lib/progress/session-builder';
import type { Playlist, SessionMode, SrsCard } from '@/lib/progress/types';
import { planMixedSession, type SessionStart } from '@/lib/session/mixed';
import type { PracticeItem } from '@/lib/types/content';
import { type Rng, shuffle } from '@/lib/utils/random';

/** Most items practiced from one Library list at a time. */
export const LIBRARY_SESSION_LENGTH = 20;
/** Most items played from one playlist at a time. */
export const PLAYLIST_SESSION_LENGTH = 50;
export const PLAYLIST_NAME_MAX = 40;

/** Items that can be played in a session; coding problems open on their own. */
export const playableItems = (items: PracticeItem[]) =>
  items.filter((i) => SESSION_KINDS.includes(i.kind));

type SessionOptions = {
  srs: Record<string, SrsCard>;
  now: number;
  rng?: Rng;
};

/**
 * A session from a list of items. Library lists are shuffled and capped;
 * playlists keep their order. Undefined when nothing can be played.
 */
export const listSession = (
  items: PracticeItem[],
  {
    title,
    mode = 'library',
    ordered = false,
    limit = LIBRARY_SESSION_LENGTH,
    ...options
  }: SessionOptions & {
    title: string;
    mode?: SessionMode;
    ordered?: boolean;
    limit?: number;
  }
): SessionStart | undefined => {
  const playable = playableItems(items);
  const chosen = (ordered ? playable : shuffle(playable, options.rng)).slice(
    0,
    limit
  );
  if (!chosen.length) return undefined;
  return planMixedSession(chosen, { mode, title, ...options });
};

export const playlistItems = (playlist: Playlist, content: ContentIndex) =>
  playlist.itemIds
    .map((id) => content.byId.get(id))
    .filter((i): i is PracticeItem => !!i);

/** Plays a playlist in order. */
export const playlistSession = (
  playlist: Playlist,
  content: ContentIndex,
  options: SessionOptions
) =>
  listSession(playlistItems(playlist, content), {
    ...options,
    title: playlist.name,
    mode: 'playlist',
    ordered: true,
    limit: PLAYLIST_SESSION_LENGTH,
  });

/** Trims and collapses spaces; cut to PLAYLIST_NAME_MAX characters. */
export const cleanPlaylistName = (name: string) =>
  name.trim().replace(/\s+/g, ' ').slice(0, PLAYLIST_NAME_MAX);

/** Whether a playlist already holds every one of the items. */
export const playlistHasAll = (playlist: Playlist, itemIds: string[]) =>
  itemIds.length > 0 && itemIds.every((id) => playlist.itemIds.includes(id));
