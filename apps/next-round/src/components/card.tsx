import { Pressable, View } from '@base-app/ui';
import type { PropsWithChildren } from 'react';

const BASE =
  'gap-2 rounded-2xl border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark';

/** A surface panel; pressable when given onPress. */
export const Card = ({
  children,
  className = '',
  onPress,
  disabled,
  accessibilityLabel,
}: PropsWithChildren<{
  className?: string;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}>) =>
  onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`${BASE} ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      {children}
    </Pressable>
  ) : (
    <View className={`${BASE} ${className}`}>{children}</View>
  );
