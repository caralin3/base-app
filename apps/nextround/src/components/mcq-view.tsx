import { Text, View } from '@base-app/ui';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { ChoiceOption } from '@/components/choice-option';
import { CodeBlock, InlineText } from '@/components/rich-text';
import { choiceState } from '@/lib/session/mcq';
import type { McqQuestion } from '@/lib/types/content';

/** A question with its choices; after checking, shows right and wrong. */
export const McqView = ({
  question,
  selected,
  checked,
  onToggle,
}: {
  question: McqQuestion;
  selected: string[];
  checked: boolean;
  onToggle?: (choiceId: string) => void;
}) => {
  const multi = question.correctChoiceIds.length > 1;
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
        {question.choices.map((c) => (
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
