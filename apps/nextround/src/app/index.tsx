import { Text, View } from '@base-app/ui';

// Placeholder home. Replaced by the onboarding redirect and tabs in later steps.
export default function Index() {
  return (
    <View className="flex-1 items-center justify-center p-4">
      <Text className="text-2xl font-bold">NextRound</Text>
      <Text variant="muted">Technical interview prep</Text>
    </View>
  );
}
