import { Pressable, Text, View } from '@base-app/ui';

import type { CardRating } from '@/lib/progress/types';
import { CARD_RATINGS, RATING_LABELS } from '@/lib/session/flashcards';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

/** Again / Hard / Good / Easy, each with when the card would come back. */
export const RatingButtons = ({
  nextLabel,
  onRate,
}: {
  nextLabel: (rating: CardRating) => string;
  onRate: (rating: CardRating) => void;
}) => {
  const colors = useNextRoundColors();
  const tone: Record<CardRating, string> = {
    again: colors.danger,
    hard: colors.warning,
    good: colors.primary,
    easy: colors.success,
  };
  return (
    <View className="gap-2">
      <Text size="sm" variant="muted" className="text-center">
        How well did you know it?
      </Text>
      <View className="flex-row gap-2">
        {CARD_RATINGS.map((rating) => (
          <Pressable
            key={rating}
            accessibilityRole="button"
            accessibilityLabel={`${RATING_LABELS[rating]}, next review in ${nextLabel(rating)}`}
            onPress={() => onRate(rating)}
            className="min-h-14 flex-1 items-center justify-center rounded-2xl border-2 py-2"
            style={{ borderColor: tone[rating] }}
          >
            <Text weight="bold" style={{ color: tone[rating] }}>
              {RATING_LABELS[rating]}
            </Text>
            <Text size="xs" variant="muted">
              {nextLabel(rating)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};
