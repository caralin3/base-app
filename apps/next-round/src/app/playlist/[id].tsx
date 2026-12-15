import { Button, Input, Screen, Text, View } from '@base-app/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { KeyboardScroll } from '@/components/keyboard-scroll';
import { ItemRow } from '@/components/library/item-row';
import { useLaunchers } from '@/components/session/use-launchers';
import { bundledContentRepository } from '@/lib/content/repository';
import {
  cleanPlaylistName,
  playableItems,
  PLAYLIST_NAME_MAX,
  PLAYLIST_SESSION_LENGTH,
  playlistItems,
  playlistSession,
} from '@/lib/library/practice';
import { useProgress } from '@/lib/progress/use-progress';

/** A playlist: play it, rename it, and add or remove items. */
export default function PlaylistScreen() {
  const router = useRouter();
  const launch = useLaunchers();
  const { id } = useLocalSearchParams<{ id: string }>();
  const playlist = useProgress((s) => s.playlists.find((p) => p.id === id));
  const renamePlaylist = useProgress((s) => s.renamePlaylist);
  const deletePlaylist = useProgress((s) => s.deletePlaylist);
  const removeFromPlaylist = useProgress((s) => s.removeFromPlaylist);
  const [draftName, setDraftName] = useState<string>();

  if (!playlist) {
    return (
      <Screen headerProps={{ title: 'Playlist' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">This playlist no longer exists.</Text>
          <Button label="Back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const items = playlistItems(playlist, bundledContentRepository.index);
  const playable = playableItems(items).length;
  const coding = items.length - playable;
  const cleanName = cleanPlaylistName(draftName ?? '');

  const play = () =>
    launch.mixed(
      playlistSession(playlist, bundledContentRepository.index, {
        srs: useProgress.getState().srs,
        now: Date.now(),
      })
    );

  const saveName = () => {
    if (cleanName) renamePlaylist(playlist.id, cleanName);
    setDraftName(undefined);
  };

  const confirmDelete = () =>
    Alert.alert(
      `Delete “${playlist.name}”?`,
      'The playlist goes away. The items themselves and your progress on them stay.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deletePlaylist(playlist.id);
            router.back();
          },
        },
      ]
    );

  return (
    <Screen
      headerProps={{
        title: playlist.name,
        right: [
          {
            icon: { name: 'pencil' },
            accessibilityLabel: 'Rename playlist',
            onPress: () => setDraftName(playlist.name),
          },
          {
            icon: { name: 'trash', type: 'community' },
            accessibilityLabel: 'Delete playlist',
            onPress: confirmDelete,
          },
        ],
      }}
    >
      <KeyboardScroll
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 p-4 pb-10"
      >
        {draftName !== undefined && (
          <View className="gap-2">
            <Input
              autoFocus
              value={draftName}
              onChangeText={setDraftName}
              accessibilityLabel="Playlist name"
              maxLength={PLAYLIST_NAME_MAX}
              returnKeyType="done"
              onSubmitEditing={saveName}
            />
            <View className="flex-row gap-2">
              <View className="flex-1">
                <Button
                  label="Save name"
                  disabled={!cleanName}
                  onPress={saveName}
                />
              </View>
              <View className="flex-1">
                <Button
                  variant="outline"
                  label="Cancel"
                  onPress={() => setDraftName(undefined)}
                />
              </View>
            </View>
          </View>
        )}

        {playable > 0 && (
          <Button
            label={`Play ${Math.min(playable, PLAYLIST_SESSION_LENGTH)} in order`}
            onPress={play}
          />
        )}
        {coding > 0 && (
          <Text size="sm" variant="muted">
            {coding === 1
              ? 'The coding problem opens on its own; tap it below.'
              : `The ${coding} coding problems open on their own; tap them below.`}
          </Text>
        )}

        {items.length === 0 ? (
          <Text variant="muted">
            This playlist is empty. Add items with the playlist button at the
            top of any question, card or problem, or from a Library list.
          </Text>
        ) : (
          <View className="gap-2">
            {items.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                onRemove={() => removeFromPlaylist(playlist.id, item.id)}
              />
            ))}
          </View>
        )}
      </KeyboardScroll>
    </Screen>
  );
}
