import { Text, View } from '@base-app/ui';

/** "3 of 10" with a thin bar, under a session's header. */
export const SessionProgress = ({
  index,
  total,
  right,
}: {
  index: number;
  total: number;
  right?: React.ReactNode;
}) => (
  <View className="gap-2 px-4 pt-3">
    <View className="flex-row items-center justify-between">
      <Text size="sm" variant="muted">
        {index + 1} of {total}
      </Text>
      {right}
    </View>
    <View className="h-1.5 overflow-hidden rounded-full bg-border dark:bg-border-dark">
      <View
        className="h-full rounded-full bg-primary dark:bg-primary-dark"
        style={{ width: `${((index + 1) / Math.max(1, total)) * 100}%` }}
      />
    </View>
  </View>
);
