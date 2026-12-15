import { IconSymbol, Pressable, View } from '@base-app/ui';

import { InlineText } from '@/components/rich-text';
import type { ChoiceState } from '@/lib/session/mcq';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const CONTAINER: Record<ChoiceState, string> = {
  idle: 'border-border dark:border-border-dark',
  selected:
    'border-primary bg-primary-soft dark:border-primary-dark dark:bg-primary-soft-dark',
  correct:
    'border-success bg-success-soft dark:border-success-dark dark:bg-success-soft-dark',
  missed: 'border-success border-dashed dark:border-success-dark',
  wrong:
    'border-danger bg-danger-soft dark:border-danger-dark dark:bg-danger-soft-dark',
  dimmed: 'border-border opacity-60 dark:border-border-dark',
};

export const ChoiceOption = ({
  text,
  state,
  multi,
  explanation,
  onPress,
}: {
  text: string;
  state: ChoiceState;
  /** Checkbox look for questions with more than one answer. */
  multi?: boolean;
  /** Why this choice is right or wrong, shown after checking. */
  explanation?: string;
  onPress?: () => void;
}) => {
  const colors = useNextRoundColors();
  const checked = state !== 'idle' && state !== 'selected';
  const icon =
    state === 'correct' || state === 'missed'
      ? { name: 'checkmark.circle.fill' as const, color: colors.success }
      : state === 'wrong'
        ? { name: 'xmark.circle.fill' as const, color: colors.danger }
        : state === 'selected'
          ? {
              name: multi
                ? ('checkmark.square' as const)
                : ('checkmark.circle.fill' as const),
              color: colors.primary,
            }
          : null;

  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{
        checked:
          state === 'selected' || state === 'correct' || state === 'wrong',
        disabled: checked,
      }}
      disabled={!onPress || checked}
      onPress={onPress}
      className={`gap-2 rounded-2xl border-2 p-3 ${CONTAINER[state]}`}
    >
      <View className="flex-row items-start gap-3">
        <View className="size-6 items-center justify-center">
          {icon ? (
            <IconSymbol name={icon.name} color={icon.color} size={22} />
          ) : (
            <View
              className={`size-5 border-2 border-muted dark:border-muted-dark ${
                multi ? 'rounded-md' : 'rounded-full'
              }`}
            />
          )}
        </View>
        {/* Copyable once checked; before that a tap picks the choice. */}
        <InlineText className="flex-1" selectable={checked} text={text} />
      </View>
      {checked && !!explanation && (
        <InlineText className="ml-9" variant="muted" text={explanation} />
      )}
    </Pressable>
  );
};
