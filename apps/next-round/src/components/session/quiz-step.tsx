import { Button, IconSymbol, View } from '@base-app/ui';
import { useState } from 'react';

import { ConfidencePicker } from '@/components/confidence-picker';
import { ExplanationCard } from '@/components/explanation-card';
import { KeyboardScroll } from '@/components/keyboard-scroll';
import { ConceptLinks } from '@/components/library/concept-links';
import { NoteField } from '@/components/library/note-field';
import { McqView } from '@/components/mcq-view';
import { InlineText } from '@/components/rich-text';
import { isMcqCorrect } from '@/lib/progress/scoring';
import { scoreMcq } from '@/lib/progress/signals';
import type { Confidence } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import { answerNote, toggleChoice } from '@/lib/session/mcq';
import { useSession } from '@/lib/session/session-store';
import type { McqQuestion } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

/**
 * One practice question: pick, optionally show the hint and rate confidence,
 * then check. The answer is saved to progress and to the session.
 */
export const QuizStep = ({
  question,
  nextLabel,
  onNext,
}: {
  question: McqQuestion;
  nextLabel: string;
  onNext: () => void;
}) => {
  const colors = useNextRoundColors();
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const answer = useSession((s) => s.answer);
  const score = useSession((s) => s.score);
  const [selected, setSelected] = useState<string[]>([]);
  const [confidence, setConfidence] = useState<Confidence>();
  const [hintShown, setHintShown] = useState(false);
  const [checked, setChecked] = useState(false);

  const correct = isMcqCorrect(question, selected);

  const check = () => {
    setChecked(true);
    const signal = scoreMcq({ correct, usedHint: hintShown, confidence });
    recordAttempt({
      key: question.id,
      kind: 'mcq',
      at: Date.now(),
      usedHint: hintShown,
      confidence,
      ...signal,
    });
    answer({
      itemId: question.id,
      choiceIds: selected,
      confidence,
      usedHint: hintShown,
    });
    score(question.id, signal.score);
  };

  return (
    <KeyboardScroll
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-5 p-4 pb-10"
    >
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
          <ConceptLinks item={question} inSession />
          <NoteField itemId={question.id} />
          <Button label={nextLabel} onPress={onNext} />
        </>
      )}
    </KeyboardScroll>
  );
};
