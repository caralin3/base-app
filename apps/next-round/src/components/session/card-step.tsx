import { Button, Text, View } from '@base-app/ui';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { FlipCard } from '@/components/flip-card';
import { KeyboardScroll } from '@/components/keyboard-scroll';
import { ConceptLinks } from '@/components/library/concept-links';
import { NoteField } from '@/components/library/note-field';
import { RatingButtons } from '@/components/rating-buttons';
import { CodeBlock, InlineText } from '@/components/rich-text';
import { nextReviewLabel } from '@/lib/progress/srs';
import type { CardRating } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import { cardFaces } from '@/lib/session/flashcards';
import type { PracticeItem } from '@/lib/types/content';

/**
 * A flashcard, or a quiz question studied as one: flip, then rate. The
 * rating schedules the next review.
 */
export const CardStep = ({
  item,
  onRate,
}: {
  item: PracticeItem;
  /** Called after the rating is saved to progress. */
  onRate: (rating: CardRating) => void;
}) => {
  const rateCard = useProgress((s) => s.rateCard);
  const card = useProgress((s) => s.srs[item.id]);
  const [flipped, setFlipped] = useState(false);
  // Fixed per card, so the "next review" labels stay put while it's shown.
  const [now] = useState(Date.now);
  const faces = cardFaces(item);

  if (!faces) return null;

  const rate = (rating: CardRating) => {
    rateCard(item.id, rating, Date.now(), item.kind);
    onRate(rating);
  };

  return (
    <KeyboardScroll
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-5 p-4 pb-10"
    >
      <View className="flex-row flex-wrap gap-2">
        <TopicBadge topic={item.topic} />
        <LevelBadge level={item.level} />
        {item.kind === 'mcq' && (
          <Text size="xs" variant="muted" className="self-center">
            From the quiz
          </Text>
        )}
        {!card && (
          <Text size="xs" variant="accent" className="self-center">
            New
          </Text>
        )}
      </View>
      <FlipCard
        flipped={flipped}
        onFlip={() => setFlipped(true)}
        front={
          <>
            {/* The front flips on tap, so it isn't selectable. */}
            <InlineText
              className="text-lg font-semibold"
              selectable={false}
              text={faces.front}
            />
            {!!faces.code && <CodeBlock code={faces.code} selectable={false} />}
          </>
        }
        back={
          <>
            <Text size="sm" variant="muted">
              Answer
            </Text>
            <InlineText className="text-lg font-semibold" text={faces.answer} />
            {!!faces.detail && (
              <InlineText variant="muted" text={faces.detail} />
            )}
          </>
        }
      />
      {flipped ? (
        <>
          <RatingButtons
            nextLabel={(rating) => nextReviewLabel(card, rating, now)}
            onRate={rate}
          />
          <ConceptLinks item={item} inSession />
          <NoteField itemId={item.id} />
        </>
      ) : (
        <Button label="Show answer" onPress={() => setFlipped(true)} />
      )}
    </KeyboardScroll>
  );
};
