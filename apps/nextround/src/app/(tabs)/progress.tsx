import { Screen, Text, View } from '@base-app/ui';

// Placeholder until this tab is built in a later step.
export default function ProgressScreen() {
  return (
    <Screen headerProps={{ title: 'Progress', showBackButton: false }}>
      <View className="p-4">
        <Text variant="muted">Your accuracy, streak and focus areas.</Text>
      </View>
    </Screen>
  );
}
