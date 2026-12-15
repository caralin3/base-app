import { Text, View } from '@base-app/ui';

import { Chip } from '@/components/chip';
import type { Confidence } from '@/lib/progress/types';

const OPTIONS: { value: Confidence; label: string }[] = [
  { value: 'sure', label: 'Sure' },
  { value: 'unsure', label: 'Unsure' },
  { value: 'guess', label: 'Guessing' },
];

/** "How sure are you?" Tapping the selected option clears it. */
export const ConfidencePicker = ({
  value,
  onChange,
  disabled,
}: {
  value?: Confidence;
  onChange: (value: Confidence | undefined) => void;
  disabled?: boolean;
}) => (
  <View className="gap-2">
    <Text size="sm" variant="muted">
      How sure are you?
    </Text>
    <View className="flex-row gap-2">
      {OPTIONS.map((o) => (
        <Chip
          key={o.value}
          label={o.label}
          selected={value === o.value}
          disabled={disabled}
          onPress={() => onChange(value === o.value ? undefined : o.value)}
        />
      ))}
    </View>
  </View>
);
