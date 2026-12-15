import { Switch, Text, View } from '@base-app/ui';
import type { ReactNode } from 'react';

/** Form rows shared by Settings and onboarding. */

export const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <View className="gap-4">
    <Text size="lg" weight="bold">
      {title}
    </Text>
    {children}
  </View>
);

export const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) => (
  <View className="gap-2">
    <Text weight="semibold">{label}</Text>
    {!!hint && (
      <Text size="sm" variant="muted">
        {hint}
      </Text>
    )}
    {children}
  </View>
);

export const ChipWrap = ({ children }: { children: ReactNode }) => (
  <View className="flex-row flex-wrap gap-2">{children}</View>
);

export const SwitchRow = ({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <View className="flex-row items-center gap-4">
    <View className="flex-1 gap-1">
      <Text weight="semibold">{label}</Text>
      {!!hint && (
        <Text size="sm" variant="muted">
          {hint}
        </Text>
      )}
    </View>
    <Switch checked={checked} onChange={onChange} accessibilityLabel={label} />
  </View>
);
