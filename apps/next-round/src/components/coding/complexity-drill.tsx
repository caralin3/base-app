import { Button, Text, View } from '@base-app/ui';
import { useState } from 'react';

import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { InlineText } from '@/components/rich-text';
import { complexityOptions } from '@/lib/coding/drills';
import { scoreComplexity } from '@/lib/progress/signals';
import { useProgress } from '@/lib/progress/use-progress';
import type { CodingProblem } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

export const complexityKey = (problemId: string) => `${problemId}#complexity`;

const Row = ({
  label,
  options,
  value,
  correct,
  checked,
  onChange,
}: {
  label: string;
  options: string[];
  value?: string;
  correct: string;
  checked: boolean;
  onChange: (value: string) => void;
}) => {
  const colors = useNextRoundColors();
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Text size="sm" weight="semibold">
          {label}
        </Text>
        {checked && (
          <Text
            size="sm"
            weight="semibold"
            style={{
              color: value === correct ? colors.success : colors.danger,
            }}
          >
            {value === correct ? 'Right' : `It’s ${correct}`}
          </Text>
        )}
      </View>
      <View className="flex-row flex-wrap gap-2">
        {options.map((o) => (
          <Chip
            key={o}
            label={o}
            selected={value === o}
            disabled={checked}
            onPress={() => onChange(o)}
          />
        ))}
      </View>
    </View>
  );
};

/**
 * Time and space of the reference solution, asked after an accepted
 * submission. Asked once per problem.
 */
export const ComplexityDrill = ({ problem }: { problem: CodingProblem }) => {
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const [answeredBefore] = useState(
    () => !!useProgress.getState().attempts[complexityKey(problem.id)]
  );
  const [options] = useState(() => complexityOptions(problem));
  const [time, setTime] = useState<string>();
  const [space, setSpace] = useState<string>();
  const [checked, setChecked] = useState(false);

  if (answeredBefore) return null;

  const check = () => {
    setChecked(true);
    recordAttempt({
      key: complexityKey(problem.id),
      at: Date.now(),
      ...scoreComplexity(
        time === options.correctTime,
        space === options.correctSpace
      ),
    });
  };

  return (
    <Card className="gap-4">
      <View className="gap-1">
        <Text weight="bold">What does the reference solution cost?</Text>
        <Text size="sm" variant="muted">
          Interviewers almost always ask. Answer for the reference solution, not
          necessarily yours.
        </Text>
      </View>
      <Row
        label="Time"
        options={options.time}
        value={time}
        correct={options.correctTime}
        checked={checked}
        onChange={setTime}
      />
      <Row
        label="Space"
        options={options.space}
        value={space}
        correct={options.correctSpace}
        checked={checked}
        onChange={setSpace}
      />
      {checked ? (
        <InlineText variant="muted" text={problem.solution.explanation} />
      ) : (
        <Button label="Check" disabled={!time || !space} onPress={check} />
      )}
    </Card>
  );
};
