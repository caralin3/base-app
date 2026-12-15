import { Pressable, Text } from '@base-app/ui';

/** A selectable pill, used by filters and pickers. */
export const Chip = ({
  label,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected, disabled }}
    disabled={disabled}
    onPress={onPress}
    className={`rounded-full border px-3 py-1.5 ${
      selected
        ? 'border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark'
        : 'border-border dark:border-border-dark'
    } ${disabled ? 'opacity-50' : ''}`}
  >
    <Text
      size="sm"
      weight="medium"
      className={
        selected ? 'text-on-primary dark:text-on-primary-dark' : undefined
      }
    >
      {label}
    </Text>
  </Pressable>
);
