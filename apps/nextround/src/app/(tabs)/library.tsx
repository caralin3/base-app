import { Screen, Text, View } from '@base-app/ui';

// Placeholder until this tab is built in a later step.
export default function LibraryScreen() {
  return (
    <Screen headerProps={{ title: 'Library', showBackButton: false }}>
      <View className="p-4">
        <Text variant="muted">
          Browse questions, playlists and concept notes.
        </Text>
      </View>
    </Screen>
  );
}
