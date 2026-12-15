import { Text, View } from '@base-app/ui';

import {
  type Level,
  LEVEL_LABELS,
  type Topic,
  TOPIC_LABELS,
} from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

export const LevelBadge = ({ level }: { level: Level }) => {
  const colors = useNextRoundColors();
  return (
    <View
      className="self-start rounded-full border px-2 py-0.5"
      style={{ borderColor: colors[level] }}
    >
      <Text size="xs" weight="semibold" style={{ color: colors[level] }}>
        {LEVEL_LABELS[level]}
      </Text>
    </View>
  );
};

export const TopicBadge = ({ topic }: { topic: Topic }) => (
  <View className="bg-primary-soft dark:bg-primary-soft-dark self-start rounded-full px-2 py-0.5">
    <Text size="xs" weight="semibold" variant="accent">
      {TOPIC_LABELS[topic]}
    </Text>
  </View>
);
