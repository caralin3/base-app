import {
  Button,
  IconSymbol,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { ConfidencePicker } from '@/components/confidence-picker';
import { ExplanationCard } from '@/components/explanation-card';
import { McqView } from '@/components/mcq-view';
import { InlineText } from '@/components/rich-text';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import { isMcqCorrect } from '@/lib/progress/scoring';
import { scoreMcq } from '@/lib/progress/signals';
import type { Confidence } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import { finishActiveSession } from '@/lib/session/finish';
import { answerNote, toggleChoice } from '@/lib/session/mcq';
import { useSession } from '@/lib/session/session-store';
import type { McqQuestion } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-nextround-colors';

export default function QuizScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);

  const itemId = active?.itemIds[active.index];
  const item = itemId ? bundledContentRepository.getById(itemId) : undefined;

  if (!active || !item || item.kind !== 'mcq') {
    return <NoSession onBack={() => router.back()} />;
  }

  const bookmarked = bookmarks.includes(item.id);
  const isLast = active.index === active.itemIds.length - 1;

  const next = () => {
    if (isLast) {
      finishActiveSession(active);
      router.replace('/session/results');
    } else {
      useSession.getState().goTo(active.index + 1);
    }
  };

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
      {/* Keyed by item so each question starts with fresh state. */}
      <QuizQuestion
        key={item.id}
        question={item}
        isLast={isLast}
        onNext={next}
      />
    </Screen>
  );
}

const QuizQuestion = ({
  question,
  isLast,
  onNext,
}: {
  question: McqQuestion;
  isLast: boolean;
  onNext: () => void;
}) => {
  const colors = useNextRoundColors();
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const answer = useSession((s) => s.answer);
  const [selected, setSelected] = useState<string[]>([]);
  const [confidence, setConfidence] = useState<Confidence>();
  const [hintShown, setHintShown] = useState(false);
  const [checked, setChecked] = useState(false);

  const correct = isMcqCorrect(question, selected);

  const check = () => {
    setChecked(true);
    recordAttempt({
      key: question.id,
      kind: 'mcq',
      at: Date.now(),
      usedHint: hintShown,
      confidence,
      ...scoreMcq({ correct, usedHint: hintShown, confidence }),
    });
    answer({
      itemId: question.id,
      choiceIds: selected,
      confidence,
      usedHint: hintShown,
    });
  };

  return (
    <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
      <McqView
        question={question}
        selected={selected}
        checked={checked}
        onToggle={
          checked
            ? undefined
            : (id) => setSelected(toggleChoice(question, selected, id))
        }
      />

      {!checked && (
        <>
          {hintShown ? (
            <View className="bg-warning-soft dark:bg-warning-soft-dark flex-row gap-2 rounded-2xl p-3">
              <IconSymbol name="lightbulb" color={colors.warning} size={20} />
              <InlineText className="flex-1" text={question.hint} />
            </View>
          ) : (
            <Button
              variant="outline"
              size="sm"
              fullWidth={false}
              label="Show hint"
              onPress={() => setHintShown(true)}
            />
          )}
          <ConfidencePicker value={confidence} onChange={setConfidence} />
          <Button
            label="Check answer"
            disabled={selected.length === 0}
            onPress={check}
          />
        </>
      )}

      {checked && (
        <>
          <ExplanationCard
            correct={correct}
            partial={answerNote({ correct, usedHint: hintShown, confidence })}
            explanation={question.explanation}
          />
          <Button label={isLast ? 'See results' : 'Next'} onPress={onNext} />
        </>
      )}
    </ScrollView>
  );
};

const NoSession = ({ onBack }: { onBack: () => void }) => (
  <Screen headerProps={{ title: 'Quiz' }}>
    <View className="gap-4 p-4">
      <Text variant="muted">This session has ended.</Text>
      <Button label="Back to practice" onPress={onBack} />
    </View>
  </Screen>
);
