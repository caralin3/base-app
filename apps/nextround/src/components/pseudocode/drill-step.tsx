import { Button, Input, Text, View } from '@base-app/ui';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { ChoiceOption } from '@/components/choice-option';
import { ExplanationCard } from '@/components/explanation-card';
import { KeyboardScroll } from '@/components/keyboard-scroll';
import { ConceptLinks } from '@/components/library/concept-links';
import { NoteField } from '@/components/library/note-field';
import { RatingButtons } from '@/components/rating-buttons';
import { InlineText } from '@/components/rich-text';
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
import { useSession } from '@/lib/session/session-store';
import type { PseudocodeItem } from '@/lib/types/content';

import { ParsonsBoard } from './parsons-board';
import { type LineState, MONO, PseudoBlock } from './pseudo-lines';

const PROMPTS: Record<PseudoMode, (item: PseudocodeItem) => string> = {
  recognize: () => 'Which algorithm is this?',
  order: (item) => `Put the lines of ${item.name.toLowerCase()} in order.`,
  bug: (item) =>
    `One line of this ${item.name.toLowerCase()} is subtly wrong. Tap it.`,
  write: (item) => `Write ${item.name.toLowerCase()} from memory.`,
};

/**
 * One pseudocode drill. Recognize, order and bug are graded right or wrong;
 * write-it-out is self-rated and moves on when rated.
 */
export const DrillStep = ({
  item,
  mode,
  nextLabel,
  onNext,
}: {
  item: PseudocodeItem;
  mode: PseudoMode;
  nextLabel: string;
  onNext: () => void;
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
    <KeyboardScroll
      bottomOffset={24}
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
      {mode === 'write' && <WriteItOut item={item} onRated={onNext} />}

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
          <ConceptLinks item={item} inSession />
          <NoteField itemId={item.id} />
          <Button label={nextLabel} onPress={onNext} />
        </>
      )}
    </KeyboardScroll>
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

const WriteItOut = ({
  item,
  onRated,
}: {
  item: PseudocodeItem;
  onRated: () => void;
}) => {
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
    onRated();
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
