import { IconSymbol, Text, View } from '@base-app/ui';

import { InlineText } from '@/components/rich-text';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

/** The verdict and the question's explanation, shown after checking. */
export const ExplanationCard = ({
  correct,
  partial,
  explanation,
}: {
  correct: boolean;
  /** Correct, but with the hint or a guess: counts as half. */
  partial?: string;
  explanation: string;
}) => {
  const colors = useNextRoundColors();
  return (
    <View
      className={`gap-2 rounded-2xl p-4 ${
        correct
          ? 'bg-success-soft dark:bg-success-soft-dark'
          : 'bg-danger-soft dark:bg-danger-soft-dark'
      }`}
    >
      <View className="flex-row items-center gap-2">
        <IconSymbol
          name={correct ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
          color={correct ? colors.success : colors.danger}
          size={22}
        />
        <Text weight="bold">{correct ? 'Correct' : 'Not quite'}</Text>
      </View>
      {!!partial && (
        <Text size="sm" variant="muted">
          {partial}
        </Text>
      )}
      <InlineText text={explanation} />
    </View>
  );
};
