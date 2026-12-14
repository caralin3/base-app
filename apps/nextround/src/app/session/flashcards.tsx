import { Button, Screen, ScrollView, Text, View } from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { FlipCard } from '@/components/flip-card';
import { RatingButtons } from '@/components/rating-buttons';
import { CodeBlock, InlineText } from '@/components/rich-text';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import { nextReviewLabel } from '@/lib/progress/srs';
import type { CardRating } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import { recordFlashcardDeck } from '@/lib/session/finish';
import {
  CARD_RATINGS,
  cardFaces,
  type DeckSummary,
  RATING_LABELS,
  summarizeDeck,
} from '@/lib/session/flashcards';
import { useSession } from '@/lib/session/session-store';
import type { PracticeItem } from '@/lib/types/content';

export default function FlashcardsScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);

  const leave = () => {
    useSession.getState().clear();
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  if (!active || active.mode !== 'flashcards') {
    return <NoDeck onBack={() => router.back()} />;
  }

  if (active.index >= active.itemIds.length) {
    return (
      <DeckDone
        title={active.title}
        summary={summarizeDeck(active.ratings ?? {})}
        onDone={leave}
      />
    );
  }

  const itemId = active.itemIds[active.index];
  const item = bundledContentRepository.getById(itemId);
  if (!item) return <NoDeck onBack={() => router.back()} />;
  const bookmarked = bookmarks.includes(item.id);

  return (
    <Screen
      headerProps={{
        title: active.title,
        right: [
          {
            icon: { name: bookmarked ? 'bookmark.fill' : 'bookmark' },
            onPress: () => toggleBookmark(item.id),
          },
        ],
      }}
    >
      <SessionProgress index={active.index} total={active.itemIds.length} />
      {/* Keyed by position: a relearned card is shown face down again. */}
      <CardStep key={`${active.index}-${item.id}`} item={item} />
    </Screen>
  );
}

const CardStep = ({ item }: { item: PracticeItem }) => {
  const rateCard = useProgress((s) => s.rateCard);
  const card = useProgress((s) => s.srs[item.id]);
  const rate = useSession((s) => s.rate);
  const [flipped, setFlipped] = useState(false);
  // Fixed per card, so the "next review" labels stay put while it's shown.
  const [now] = useState(Date.now);
  const faces = cardFaces(item);

  if (!faces) return null;

  const onRate = (rating: CardRating) => {
    rateCard(item.id, rating);
    rate(item.id, rating);
    const after = useSession.getState().active;
    if (after && after.index >= after.itemIds.length) {
      recordFlashcardDeck(after);
    }
  };

  return (
    <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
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
        <RatingButtons
          nextLabel={(rating) => nextReviewLabel(card, rating, now)}
          onRate={onRate}
        />
      ) : (
        <Button label="Show answer" onPress={() => setFlipped(true)} />
      )}
    </ScrollView>
  );
};

const DeckDone = ({
  title,
  summary,
  onDone,
}: {
  title: string;
  summary: DeckSummary;
  onDone: () => void;
}) => (
  <Screen headerProps={{ title }}>
    <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
      <Card className="items-center gap-1 py-6">
        <Text size="sm" variant="muted">
          Deck complete
        </Text>
        <Text size="3xl" weight="bold">
          {summary.firstTry} / {summary.cards}
        </Text>
        <Text variant="muted" className="text-center">
          {summary.cards === 1 ? 'card' : 'cards'} remembered on the first try
        </Text>
      </Card>
      <Card>
        <Text weight="bold">First ratings</Text>
        {CARD_RATINGS.map((rating) => (
          <View key={rating} className="flex-row justify-between">
            <Text>{RATING_LABELS[rating]}</Text>
            <Text weight="semibold">{summary.firstRatings[rating]}</Text>
          </View>
        ))}
      </Card>
      <Text size="sm" variant="muted">
        Cards you found hard come back sooner. Ones you rated Again are due
        again later today.
      </Text>
      <Button label="Done" onPress={onDone} />
    </ScrollView>
  </Screen>
);

const NoDeck = ({ onBack }: { onBack: () => void }) => (
  <Screen headerProps={{ title: 'Flashcards' }}>
    <View className="gap-4 p-4">
      <Text variant="muted">This deck has ended.</Text>
      <Button label="Back to practice" onPress={onBack} />
    </View>
  </Screen>
);
