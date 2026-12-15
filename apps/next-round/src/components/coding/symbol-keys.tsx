import { IconSymbol, Pressable, ScrollView, Text, View } from '@base-app/ui';
import { Platform } from 'react-native';

import { useNextRoundColors } from '@/theme/use-next-round-colors';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

/** Label, what it types, and what a screen reader says. */
const KEYS: [string, string, string][] = [
  ['⇥', '  ', 'Indent'],
  ['{', '{', 'Open brace'],
  ['}', '}', 'Close brace'],
  ['(', '(', 'Open parenthesis'],
  [')', ')', 'Close parenthesis'],
  ['[', '[', 'Open bracket'],
  [']', ']', 'Close bracket'],
  [';', ';', 'Semicolon'],
  ['=', '=', 'Equals'],
  ['=>', ' => ', 'Arrow'],
  ['<', '<', 'Less than'],
  ['>', '>', 'Greater than'],
  ['!', '!', 'Not'],
  ['&', '&', 'Ampersand'],
  ['|', '|', 'Pipe'],
  ["'", "'", 'Quote'],
  ['`', '`', 'Backtick'],
  ['.', '.', 'Dot'],
  [',', ',', 'Comma'],
  [':', ':', 'Colon'],
];

/**
 * Symbols that are slow to reach on a phone keyboard, in a row above it.
 * The last key closes the keyboard.
 */
export const SymbolKeys = ({
  onKey,
  onDismiss,
  disabled,
}: {
  onKey: (text: string) => void;
  onDismiss: () => void;
  disabled?: boolean;
}) => {
  const colors = useNextRoundColors();
  return (
    <View
      className={`flex-row items-center border-t border-border bg-surface dark:border-border-dark dark:bg-surface-dark ${
        disabled ? 'opacity-50' : ''
      }`}
    >
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="always"
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-1 px-2 py-1.5"
      >
        {KEYS.map(([label, text, name]) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={name}
            disabled={disabled}
            onPress={() => onKey(text)}
            className="min-w-10 items-center rounded-lg bg-background p-2 dark:bg-background-dark"
          >
            <Text weight="semibold" style={{ fontFamily: MONO }}>
              {label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Hide keyboard"
        onPress={onDismiss}
        className="px-3 py-2"
      >
        <IconSymbol name="chevron.down" color={colors.muted} size={22} />
      </Pressable>
    </View>
  );
};
