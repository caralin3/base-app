import { ScrollView, Text, View } from '@base-app/ui';

import { Chip } from '@/components/chip';
import { describeLevel } from '@/lib/progress/level-mix';
import {
  type Level,
  LEVEL_LABELS,
  LEVELS,
  type Topic,
  TOPIC_LABELS,
  TOPICS,
} from '@/lib/types/content';

export type PracticeFilterValue = {
  topics: Topic[];
  /** Undefined means the current/target level mix. */
  level?: Level;
};

/** Topic and level chips for choosing what to practice. */
export const PracticeFilter = ({
  value,
  onChange,
  mixLabel,
  mixCaption,
  showCaption = true,
}: {
  value: PracticeFilterValue;
  onChange: (value: PracticeFilterValue) => void;
  /** Label for the level mix, e.g. "Recommended". */
  mixLabel: string;
  /** What the level mix covers; shown while the mix is selected. */
  mixCaption?: string;
  /** Whether to describe the selected level under the chips. */
  showCaption?: boolean;
}) => {
  const caption = !showCaption
    ? undefined
    : value.level
      ? describeLevel(value.level)
      : mixCaption;

  const toggleTopic = (t: Topic) => {
    const topics = value.topics.includes(t)
      ? value.topics.filter((x) => x !== t)
      : [...value.topics, t];
    // Keep at least one topic selected.
    if (topics.length) onChange({ ...value, topics });
  };

  return (
    <View className="gap-3">
      <Text size="sm" weight="semibold" variant="muted">
        Topics
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {TOPICS.map((t) => (
            <Chip
              key={t}
              label={TOPIC_LABELS[t]}
              selected={value.topics.includes(t)}
              onPress={() => toggleTopic(t)}
            />
          ))}
        </View>
      </ScrollView>
      <Text size="sm" weight="semibold" variant="muted">
        Level
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          <Chip
            label={mixLabel}
            selected={!value.level}
            onPress={() => onChange({ ...value, level: undefined })}
          />
          {LEVELS.map((l) => (
            <Chip
              key={l}
              label={LEVEL_LABELS[l]}
              selected={value.level === l}
              onPress={() => onChange({ ...value, level: l })}
            />
          ))}
        </View>
      </ScrollView>
      {caption ? (
        <Text size="sm" variant="muted">
          {caption}
        </Text>
      ) : null}
    </View>
  );
};
