import { Button, Screen, Text, View } from '@base-app/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { KeyboardScroll } from '@/components/keyboard-scroll';
import { ConceptLinks } from '@/components/library/concept-links';
import { useItemActions } from '@/components/library/item-actions';
import { NoteField } from '@/components/library/note-field';
import { McqView } from '@/components/mcq-view';
import { PseudoBlock } from '@/components/pseudocode/pseudo-lines';
import { CodeBlock, InlineText } from '@/components/rich-text';
import { useLaunchers } from '@/components/session/use-launchers';
import { bundledContentRepository } from '@/lib/content/repository';
import { listSession } from '@/lib/library/practice';
import { isMisconception, isMissed } from '@/lib/progress/missed';
import { useProgress } from '@/lib/progress/use-progress';
import { ITEM_KIND_LABELS, type PracticeItem } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

/**
 * One question, card or pseudocode item, opened from the Library: read it,
 * reveal the answer, practice it, and keep a note.
 */
export default function ItemScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? bundledContentRepository.getById(id) : undefined;
  const actions = useItemActions(item?.id);

  if (!item) {
    return (
      <Screen headerProps={{ title: 'Item' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">This item isn’t available.</Text>
          <Button label="Back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      headerProps={{ title: ITEM_KIND_LABELS[item.kind], right: actions }}
    >
      {/* Keyed so a different item starts with its answer hidden. */}
      <ItemDetail key={item.id} item={item} />
    </Screen>
  );
}

const ItemDetail = ({ item }: { item: PracticeItem }) => {
  const router = useRouter();
  const launch = useLaunchers();
  const [revealed, setRevealed] = useState(false);

  const practice = () =>
    launch.mixed(
      listSession([item], {
        title: 'Practice',
        srs: useProgress.getState().srs,
        now: Date.now(),
      })
    );

  return (
    <KeyboardScroll
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-5 p-4 pb-10"
    >
      {item.kind === 'mcq' ? (
        <McqView
          question={item}
          selected={revealed ? item.correctChoiceIds : []}
          checked={revealed}
        />
      ) : (
        <View className="flex-row gap-2">
          <TopicBadge topic={item.topic} />
          <LevelBadge level={item.level} />
        </View>
      )}

      {item.kind === 'flashcard' && (
        <>
          <InlineText className="text-lg font-semibold" text={item.front} />
          {!!item.code && <CodeBlock code={item.code} />}
        </>
      )}
      {item.kind === 'pseudocode' && (
        <>
          <Text size="lg" weight="semibold">
            {item.name}
          </Text>
          <InlineText text={item.summary} />
        </>
      )}
      {item.kind === 'coding' && (
        <>
          <Text size="lg" weight="semibold">
            {item.title}
          </Text>
          <Button
            label="Open problem"
            onPress={() =>
              router.replace({
                pathname: '/coding/[id]',
                params: { id: item.id },
              })
            }
          />
        </>
      )}

      {item.kind !== 'coding' &&
        (revealed ? (
          <Answer item={item} />
        ) : (
          <Button
            variant="outline"
            label={
              item.kind === 'pseudocode' ? 'Show pseudocode' : 'Show answer'
            }
            onPress={() => setRevealed(true)}
          />
        ))}

      <History itemId={item.id} />

      {item.kind !== 'coding' && (
        <Button label="Practice this" onPress={practice} />
      )}
      <ConceptLinks item={item} />
      <NoteField itemId={item.id} />
    </KeyboardScroll>
  );
};

const Answer = ({ item }: { item: PracticeItem }) => {
  switch (item.kind) {
    case 'mcq':
      return (
        <Card>
          <Text weight="bold">Why</Text>
          <InlineText text={item.explanation} />
        </Card>
      );
    case 'flashcard':
      return (
        <Card>
          <Text size="sm" variant="muted">
            Answer
          </Text>
          <InlineText className="text-lg font-semibold" text={item.back} />
        </Card>
      );
    case 'pseudocode':
      return (
        <View className="gap-3">
          <PseudoBlock lines={item.lines} />
          <InlineText text={item.explanation} />
          <InlineText
            variant="muted"
            text={`Time \`${item.time}\` · Space \`${item.space}\``}
          />
        </View>
      );
    case 'coding':
      return null;
  }
};

/** How the user has done on this item so far. */
const History = ({ itemId }: { itemId: string }) => {
  const colors = useNextRoundColors();
  const attempt = useProgress((s) => s.attempts[itemId]);
  if (!attempt) {
    return (
      <Text size="sm" variant="muted">
        You haven’t practiced this yet.
      </Text>
    );
  }
  return (
    <View className="flex-row flex-wrap items-center gap-2">
      <Text size="sm" variant="muted">
        {attempt.correct} of {attempt.seen} right
      </Text>
      {isMissed(attempt) && (
        <Text size="sm" weight="semibold" style={{ color: colors.danger }}>
          Missed last time
        </Text>
      )}
      {isMisconception(attempt) && (
        <Text size="sm" weight="semibold" style={{ color: colors.warning }}>
          Misconception
        </Text>
      )}
    </View>
  );
};
