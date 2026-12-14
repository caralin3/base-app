import { Button, Input, Screen, ScrollView, Text, View } from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { ChoiceOption } from '@/components/choice-option';
import { ExplanationCard } from '@/components/explanation-card';
import { ParsonsBoard } from '@/components/pseudocode/parsons-board';
import {
  type LineState,
  MONO,
  PseudoBlock,
} from '@/components/pseudocode/pseudo-lines';
import { RatingButtons } from '@/components/rating-buttons';
import { InlineText } from '@/components/rich-text';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import { nextReviewLabel } from '@/lib/progress/srs';
import type { CardRating } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import {
  PSEUDO_MODE_LABELS,
  type PseudoMode,
  RATING_SCORES,
  ratingFor,
} from '@/lib/pseudocode/drill';
import {
  buggyLines,
  pickBugVariant,
  recognizeOptions,
} from '@/lib/pseudocode/parsons';
import { recordDrillSession, summarizeDrill } from '@/lib/session/finish';
import { useSession } from '@/lib/session/session-store';
import type { PseudocodeItem } from '@/lib/types/content';

export default function PseudocodeScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);

  const leave = () => {
    useSession.getState().clear();
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  if (!active || active.mode !== 'pseudocode') {
    return (
      <Screen headerProps={{ title: 'Pseudocode' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">This drill has ended.</Text>
          <Button label="Back to practice" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  if (active.index >= active.itemIds.length) {
    const summary = summarizeDrill(active);
    return (
      <Screen headerProps={{ title: active.title }}>
        <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
          <Card className="items-center gap-1 py-6">
            <Text size="sm" variant="muted">
              Drill complete
            </Text>
            <Text size="3xl" weight="bold">
              {summary.perfect} / {summary.total}
            </Text>
            <Text variant="muted" className="text-center">
              {summary.total === 1 ? 'algorithm' : 'algorithms'} done without a
              slip
            </Text>
          </Card>
          <Text size="sm" variant="muted">
            Each algorithm is scheduled like a flashcard: the ones you missed
            come back sooner.
          </Text>
          <Button label="Done" onPress={leave} />
        </ScrollView>
      </Screen>
    );
  }

  const id = active.itemIds[active.index];
  const item = bundledContentRepository.getById(id);
  if (item?.kind !== 'pseudocode') return null;
  const bookmarked = bookmarks.includes(id);

  return (
    <Screen
      headerProps={{
        title: active.title,
        right: [
          {
            icon: { name: bookmarked ? 'bookmark.fill' : 'bookmark' },
            onPress: () => toggleBookmark(id),
          },
        ],
      }}
    >
      <SessionProgress index={active.index} total={active.itemIds.length} />
      <DrillStep
        key={`${active.index}-${id}`}
        item={item}
        mode={active.modes?.[id] ?? 'recognize'}
        isLast={active.index === active.itemIds.length - 1}
      />
    </Screen>
  );
}

const next = () => {
  const { active, goTo } = useSession.getState();
  if (!active) return;
  if (active.index === active.itemIds.length - 1) recordDrillSession(active);
  goTo(active.index + 1);
};

const PROMPTS: Record<PseudoMode, (item: PseudocodeItem) => string> = {
  recognize: () => 'Which algorithm is this?',
  order: (item) => `Put the lines of ${item.name.toLowerCase()} in order.`,
  bug: (item) =>
    `One line of this ${item.name.toLowerCase()} is subtly wrong. Tap it.`,
  write: (item) => `Write ${item.name.toLowerCase()} from memory.`,
};

const DrillStep = ({
  item,
  mode,
  isLast,
}: {
  item: PseudocodeItem;
  mode: PseudoMode;
  isLast: boolean;
}) => {
  const rateCard = useProgress((s) => s.rateCard);
  const score = useSession((s) => s.score);
  const [result, setResult] = useState<boolean>();

  /** Recognize, order and bug drills are graded right or wrong. */
  const grade = (correct: boolean) => {
    setResult(correct);
    rateCard(item.id, ratingFor(correct), Date.now(), 'pseudocode');
    score(item.id, correct ? 1 : 0);
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-5 p-4 pb-10"
    >
      <View className="flex-row flex-wrap items-center gap-2">
        <TopicBadge topic={item.topic} />
        <LevelBadge level={item.level} />
        <Text size="xs" weight="semibold" variant="accent">
          {PSEUDO_MODE_LABELS[mode]}
        </Text>
      </View>
      <Text size="lg" weight="semibold">
        {PROMPTS[mode](item)}
      </Text>

      {mode === 'recognize' && (
        <Recognize item={item} result={result} onAnswer={grade} />
      )}
      {mode === 'order' && <ParsonsBoard item={item} onChecked={grade} />}
      {mode === 'bug' && <SpotTheBug item={item} onAnswer={grade} />}
      {mode === 'write' && <WriteItOut item={item} />}

      {result !== undefined && (
        <>
          {mode === 'order' && !result && (
            <View className="gap-1">
              <Text size="sm" weight="semibold" variant="muted">
                Reference order
              </Text>
              <PseudoBlock lines={item.lines} />
            </View>
          )}
          <ExplanationCard
            correct={result}
            explanation={`${item.summary} ${item.explanation}`}
          />
          <InlineText
            variant="muted"
            text={`Time \`${item.time}\` · Space \`${item.space}\``}
          />
          <Button label={isLast ? 'Finish' : 'Next'} onPress={next} />
        </>
      )}
    </ScrollView>
  );
};

const Recognize = ({
  item,
  result,
  onAnswer,
}: {
  item: PseudocodeItem;
  result?: boolean;
  onAnswer: (correct: boolean) => void;
}) => {
  const [options] = useState(() => recognizeOptions(item));
  const [picked, setPicked] = useState<string>();
  const answered = result !== undefined;

  return (
    <View className="gap-3">
      <PseudoBlock lines={item.lines} />
      {options.map((name) => (
        <ChoiceOption
          key={name}
          text={name}
          state={
            !answered
              ? 'idle'
              : name === item.name
                ? picked === name
                  ? 'correct'
                  : 'missed'
                : picked === name
                  ? 'wrong'
                  : 'dimmed'
          }
          onPress={
            answered
              ? undefined
              : () => {
                  setPicked(name);
                  onAnswer(name === item.name);
                }
          }
        />
      ))}
    </View>
  );
};

const SpotTheBug = ({
  item,
  onAnswer,
}: {
  item: PseudocodeItem;
  onAnswer: (correct: boolean) => void;
}) => {
  const [variantIndex] = useState(() => pickBugVariant(item));
  const [picked, setPicked] = useState<number>();
  const variant = item.bugVariants[variantIndex];
  const lines = buggyLines(item, variantIndex);

  const lineState = (i: number): LineState =>
    picked === undefined
      ? 'idle'
      : i === variant.lineIndex
        ? 'correct'
        : i === picked
          ? 'wrong'
          : 'idle';

  return (
    <View className="gap-3">
      <PseudoBlock
        lines={lines}
        lineState={lineState}
        accessibilityHint="Marks this line as the bug"
        onPressLine={
          picked === undefined
            ? (i) => {
                setPicked(i);
                onAnswer(i === variant.lineIndex);
              }
            : undefined
        }
      />
      {picked !== undefined && (
        <Card>
          <Text weight="bold">Line {variant.lineIndex + 1} should be</Text>
          <Text size="sm" selectable style={{ fontFamily: MONO }}>
            {item.lines[variant.lineIndex].trim()}
          </Text>
          <InlineText text={variant.why} />
        </Card>
      )}
    </View>
  );
};

const WriteItOut = ({ item }: { item: PseudocodeItem }) => {
  const rateCard = useProgress((s) => s.rateCard);
  const card = useProgress((s) => s.srs[item.id]);
  const score = useSession((s) => s.score);
  const [text, setText] = useState('');
  const [compared, setCompared] = useState(false);
  // Fixed while shown, so the "next review" labels stay put.
  const [now] = useState(Date.now);

  const rate = (rating: CardRating) => {
    rateCard(item.id, rating, Date.now(), 'pseudocode');
    score(item.id, RATING_SCORES[rating]);
    next();
  };

  if (!compared) {
    return (
      <View className="gap-3">
        <InlineText variant="muted" text={item.summary} />
        <Input
          placeholder={'function name(input)\n  …'}
          value={text}
          onChangeText={setText}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          textAlignVertical="top"
          style={{ fontFamily: MONO, minHeight: 200 }}
        />
        <Button
          label="Compare with the reference"
          onPress={() => setCompared(true)}
        />
      </View>
    );
  }

  return (
    <View className="gap-4">
      <View className="gap-1">
        <Text size="sm" weight="semibold" variant="muted">
          Yours
        </Text>
        {text.trim() ? (
          <PseudoBlock lines={text.replace(/\t/g, '  ').split('\n')} />
        ) : (
          <Text variant="muted">Nothing written.</Text>
        )}
      </View>
      <View className="gap-1">
        <Text size="sm" weight="semibold" variant="muted">
          Reference
        </Text>
        <PseudoBlock lines={item.lines} />
      </View>
      <InlineText variant="muted" text={item.explanation} />
      <Text size="sm" variant="muted">
        Free-form pseudocode can’t be graded automatically. Judge whether yours
        would work, not whether the words match.
      </Text>
      <RatingButtons
        nextLabel={(rating) => nextReviewLabel(card, rating, now)}
        onRate={rate}
      />
    </View>
  );
};
