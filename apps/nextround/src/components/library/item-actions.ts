import { useProgress } from '@/lib/progress/use-progress';

import { openPlaylistSheet } from './playlist-sheet';

/** Header buttons for an item: add to playlist, and bookmark. */
export const useItemActions = (itemId: string | undefined) => {
  const bookmarked = useProgress(
    (s) => !!itemId && s.bookmarks.includes(itemId)
  );
  const toggleBookmark = useProgress((s) => s.toggleBookmark);
  if (!itemId) return [];
  return [
    {
      icon: { name: 'text.badge.plus' as const },
      accessibilityLabel: 'Add to playlist',
      onPress: () => openPlaylistSheet([itemId]),
    },
    {
      icon: {
        name: bookmarked ? ('bookmark.fill' as const) : ('bookmark' as const),
      },
      accessibilityLabel: bookmarked ? 'Remove bookmark' : 'Bookmark',
      onPress: () => toggleBookmark(itemId),
    },
  ];
};
