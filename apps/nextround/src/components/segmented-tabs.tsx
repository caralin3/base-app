import { Pressable, Text, View } from '@base-app/ui';

/** A row of equal-width tabs; the parent owns which pane is shown. */
export const SegmentedTabs = <T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) => (
  <View
    accessibilityRole="tablist"
    className="mx-4 my-2 flex-row rounded-xl bg-surface p-1 dark:bg-surface-dark"
  >
    {options.map((o) => {
      const selected = o.value === value;
      return (
        <Pressable
          key={o.value}
          accessibilityRole="tab"
          accessibilityState={{ selected }}
          onPress={() => onChange(o.value)}
          className={`flex-1 items-center rounded-lg py-2 ${
            selected ? 'bg-background dark:bg-background-dark' : ''
          }`}
        >
          <Text
            size="sm"
            weight={selected ? 'bold' : 'medium'}
            variant={selected ? 'default' : 'muted'}
          >
            {o.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);
