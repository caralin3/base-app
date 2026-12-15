import { Pressable, View } from '@base-app/ui';
import type { PropsWithChildren } from 'react';

const BASE = 'gap-2 rounded-2xl border bg-surface p-4 dark:bg-surface-dark';
const BORDER = 'border-border dark:border-border-dark';
const HIGHLIGHT = 'border-primary dark:border-primary-dark';

/** A surface panel; pressable when given onPress. `highlighted` tints the border. */
export const Card = ({
  children,
  className = '',
  onPress,
  disabled,
  accessibilityLabel,
  highlighted,
}: PropsWithChildren<{
  className?: string;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  highlighted?: boolean;
}>) => {
  const base = `${BASE} ${highlighted ? HIGHLIGHT : BORDER}`;
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`${base} ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      {children}
    </Pressable>
  ) : (
    <View className={`${base} ${className}`}>{children}</View>
  );
};
