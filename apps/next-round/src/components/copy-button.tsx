import { IconSymbol, Pressable } from '@base-app/ui';
import { requireOptionalNativeModule } from 'expo';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { useNextRoundColors } from '@/theme/use-next-round-colors';

const RESET_MS = 1500;

/**
 * Whether the clipboard module is in this build. `expo-clipboard` throws as
 * soon as it is imported into a dev build made before it was added, so it is
 * only loaded on press, and the button is hidden when the module is missing.
 */
const clipboardAvailable =
  Platform.OS === 'web' || requireOptionalNativeModule('ExpoClipboard') != null;

/** A small icon button that copies `text` and briefly shows a checkmark. */
export const CopyButton = ({
  text,
  label = 'Copy code',
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) => {
  const colors = useNextRoundColors();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const Clipboard = await import('expo-clipboard');
    await Clipboard.setStringAsync(text);
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), RESET_MS);
  };

  if (!clipboardAvailable) return null;

  return (
    <Pressable
      onPress={copy}
      accessibilityRole="button"
      accessibilityLabel={copied ? 'Copied' : label}
      hitSlop={8}
      className={`rounded-lg bg-background p-1.5 dark:bg-background-dark ${className ?? ''}`}
    >
      <IconSymbol
        name={copied ? 'checkmark' : 'doc.on.doc'}
        color={copied ? colors.success : colors.muted}
        size={16}
      />
    </Pressable>
  );
};
