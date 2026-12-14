import { Button, Text, View } from '@base-app/ui';
import { useState } from 'react';

import { Card } from '@/components/card';
import { ChoiceOption } from '@/components/choice-option';
import { InlineText } from '@/components/rich-text';
import { patternLabel } from '@/content/tags';
import { patternOptions } from '@/lib/coding/drills';
import { scoreBinary } from '@/lib/progress/signals';
import { useProgress } from '@/lib/progress/use-progress';
import type { CodingProblem } from '@/lib/types/content';

export const patternKey = (problemId: string) => `${problemId}#pattern`;

const recordPattern = (problem: CodingProblem, picked: string) =>
  useProgress.getState().recordAttempt({
    key: patternKey(problem.id),
    at: Date.now(),
    ...scoreBinary(picked === problem.pattern),
  });

/**
 * "Which pattern fits?", asked before coding. Shown until it's answered once
 * for this problem; it can be skipped.
 */
export const PatternDrill = ({ problem }: { problem: CodingProblem }) => {
  // Read once: answering keeps the card up so the result can be read.
  const [answeredBefore] = useState(
    () => !!useProgress.getState().attempts[patternKey(problem.id)]
  );
  const [options] = useState(() => patternOptions(problem));
  const [picked, setPicked] = useState<string>();
  const [skipped, setSkipped] = useState(false);

  if (answeredBefore || skipped) return null;

  const pick = (id: string) => {
    setPicked(id);
    recordPattern(problem, id);
  };

  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text weight="bold">Which pattern fits?</Text>
        {!picked && (
          <Button
            variant="link"
            size="sm"
            fullWidth={false}
            label="Skip"
            onPress={() => setSkipped(true)}
          />
        )}
      </View>
      <Text size="sm" variant="muted">
        Naming the pattern first is how you’d open in an interview.
      </Text>
      {options.map((o) => (
        <ChoiceOption
          key={o.id}
          text={o.label}
          state={
            !picked
              ? 'idle'
              : o.correct
                ? picked === o.id
                  ? 'correct'
                  : 'missed'
                : picked === o.id
                  ? 'wrong'
                  : 'dimmed'
          }
          onPress={picked ? undefined : () => pick(o.id)}
        />
      ))}
      {!!picked && (
        <InlineText
          text={`${picked === problem.pattern ? 'Right.' : `It’s ${patternLabel(problem.pattern)}.`} ${problem.solution.approach}`}
        />
      )}
    </Card>
  );
};
