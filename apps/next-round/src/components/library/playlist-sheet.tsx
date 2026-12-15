import {
  BottomSheetKeyboardAwareScrollView,
  Button,
  CheckboxIcon,
  Input,
  Modal,
  Pressable,
  Text,
  useModal,
  View,
} from '@base-app/ui';
import { useEffect, useState } from 'react';
import { create } from 'zustand';

import {
  cleanPlaylistName,
  PLAYLIST_NAME_MAX,
  playlistHasAll,
} from '@/lib/library/practice';
import { useProgress } from '@/lib/progress/use-progress';

const sheetStore = create<{ itemIds?: string[] }>()(() => ({}));

/** Opens the "Add to playlist" sheet for these items. */
export const openPlaylistSheet = (itemIds: string[]) =>
  sheetStore.setState({ itemIds: [...itemIds] });

const SNAP_POINTS = ['70%'];

/**
 * The "Add to playlist" bottom sheet. Mounted once at the root; any screen
 * opens it with openPlaylistSheet.
 */
export const PlaylistSheetHost = () => {
  const { ref, present } = useModal();
  const itemIds = sheetStore((s) => s.itemIds);

  useEffect(() => {
    if (itemIds) present();
  }, [itemIds, present]);

  return (
    <Modal
      ref={ref}
      title={
        itemIds && itemIds.length > 1
          ? 'Add all to playlist'
          : 'Add to playlist'
      }
      snapPoints={SNAP_POINTS}
      onDismiss={() => sheetStore.setState({ itemIds: undefined })}
    >
      {itemIds && <PlaylistPicker itemIds={itemIds} />}
    </Modal>
  );
};

const PlaylistPicker = ({ itemIds }: { itemIds: string[] }) => {
  const playlists = useProgress((s) => s.playlists);
  const createPlaylist = useProgress((s) => s.createPlaylist);
  const addToPlaylist = useProgress((s) => s.addToPlaylist);
  const removeFromPlaylist = useProgress((s) => s.removeFromPlaylist);
  const [name, setName] = useState('');
  const cleanName = cleanPlaylistName(name);

  const toggle = (id: string, has: boolean) => {
    if (has) for (const itemId of itemIds) removeFromPlaylist(id, itemId);
    else addToPlaylist(id, itemIds);
  };

  const create = () => {
    createPlaylist(cleanName, itemIds);
    setName('');
  };

  return (
    <BottomSheetKeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      bottomOffset={24}
      contentContainerStyle={{ padding: 16, gap: 12 }}
    >
      {playlists.length === 0 && (
        <Text variant="muted">
          No playlists yet. Name one below to start collecting items to practice
          together.
        </Text>
      )}
      {playlists.map((p) => {
        const has = playlistHasAll(p, itemIds);
        return (
          <Pressable
            key={p.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: has }}
            accessibilityLabel={`${p.name}, ${p.itemIds.length} items`}
            onPress={() => toggle(p.id, has)}
            className="flex-row items-center gap-3 rounded-2xl border border-border p-3 dark:border-border-dark"
          >
            <CheckboxIcon checked={has} />
            <Text weight="semibold" className="flex-1">
              {p.name}
            </Text>
            <Text size="sm" variant="muted">
              {p.itemIds.length}
            </Text>
          </Pressable>
        );
      })}

      <View className="gap-2 pt-2">
        <Text weight="semibold">New playlist</Text>
        <Input
          value={name}
          onChangeText={setName}
          placeholder="e.g. Before the onsite"
          accessibilityLabel="New playlist name"
          maxLength={PLAYLIST_NAME_MAX}
          returnKeyType="done"
          onSubmitEditing={() => cleanName && create()}
        />
        <Button
          label={itemIds.length > 1 ? 'Create and add all' : 'Create and add'}
          disabled={!cleanName}
          onPress={create}
        />
      </View>
    </BottomSheetKeyboardAwareScrollView>
  );
};
