import { Screen, Text, View } from '@base-app/ui';

// Placeholder until this tab is built in a later step.
export default function SettingsScreen() {
  return (
    <Screen headerProps={{ title: 'Settings', showBackButton: false }}>
      <View className="p-4">
        <Text variant="muted">Topics, levels, goals and reminders.</Text>
      </View>
    </Screen>
  );
}
