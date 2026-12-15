import { Text, View } from '@base-app/ui';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { ChoiceOption } from '@/components/choice-option';
import { CodeBlock, InlineText } from '@/components/rich-text';
import { choiceState } from '@/lib/session/mcq';
import type { McqQuestion } from '@/lib/types/content';
import { type Rng, shuffle } from '@/lib/utils/random';

/**
 * A question with its choices; after checking, shows right and wrong.
 * Choices are shuffled once per question, so their written order never
 * hints at the answer, and stay put while the question is on screen.
 */
export const McqView = ({
  question,
  selected,
  checked,
  onToggle,
  rng,
}: {
  question: McqQuestion;
  selected: string[];
  checked: boolean;
  onToggle?: (choiceId: string) => void;
  rng?: Rng;
}) => {
  const multi = question.correctChoiceIds.length > 1;
  const [order, setOrder] = useState(() => ({
    id: question.id,
    choices: shuffle(question.choices, rng),
  }));
  if (order.id !== question.id) {
    setOrder({ id: question.id, choices: shuffle(question.choices, rng) });
  }
  const choices = order.id === question.id ? order.choices : question.choices;
  return (
    <View className="gap-4">
      <View className="flex-row gap-2">
        <TopicBadge topic={question.topic} />
        <LevelBadge level={question.level} />
      </View>
      <InlineText className="text-lg font-semibold" text={question.prompt} />
      {!!question.code && <CodeBlock code={question.code} />}
      {multi && (
        <Text size="sm" variant="muted">
          Select all that apply ({question.correctChoiceIds.length}).
        </Text>
      )}
      <View className="gap-2">
        {choices.map((c) => (
          <ChoiceOption
            key={c.id}
            text={c.text}
            multi={multi}
            explanation={c.explanation}
            state={choiceState(
              c.id,
              selected,
              question.correctChoiceIds,
              checked
            )}
            onPress={onToggle ? () => onToggle(c.id) : undefined}
          />
        ))}
      </View>
    </View>
  );
};
