import { Button, IconSymbol, Text, View } from '@base-app/ui';

import { Card } from '@/components/card';
import {
  countdownLabel,
  planProgress,
  type StudyPlan,
} from '@/lib/progress/study-plan';
import { ITEM_KINDS, type ItemKind } from '@/lib/types/content';
import { shortDay } from '@/lib/utils/dates';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

import { ProgressRing } from './progress-ring';

const KIND_LABELS: Record<ItemKind, string> = {
  mcq: 'Questions',
  flashcard: 'Cards',
  coding: 'Problems',
  pseudocode: 'Pseudocode',
};

/**
 * The interview countdown and today's targets. Shown on the Practice tab
 * when an interview date is set.
 */
export const StudyPlanCard = ({
  plan,
  onStart,
  onCoding,
  onAssessment,
  onChangeDate,
  onClearDate,
}: {
  plan: Exclude<StudyPlan, { status: 'none' }>;
  onStart: () => void;
  onCoding: () => void;
  onAssessment: () => void;
  onChangeDate: () => void;
  onClearDate: () => void;
}) => {
  const colors = useNextRoundColors();

  if (plan.status === 'past') {
    return (
      <Card className="gap-3">
        <Text weight="bold">Your interview date has passed</Text>
        <Text size="sm" variant="muted">
          How did it go? Set a new date for a fresh study plan, or clear it to
          practice without one.
        </Text>
        <Button label="Set a new date" onPress={onChangeDate} />
        <Button variant="outline" label="Clear date" onPress={onClearDate} />
      </Card>
    );
  }

  const kinds = ITEM_KINDS.filter((k) => plan.targets[k] > 0);
  const progress = planProgress(plan.targets, plan.done);
  const totalLeft = ITEM_KINDS.reduce((n, k) => n + plan.remaining[k], 0);

  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-2">
        <IconSymbol name="calendar" color={colors.primary} size={22} />
        <Text weight="bold" className="flex-1">
          {countdownLabel(plan.daysLeft)}
        </Text>
        <Text size="sm" variant="muted">
          {shortDay(plan.interviewDate)}
        </Text>
      </View>
      <Text size="sm" variant="muted">
        {plan.status === 'review'
          ? 'Review days: your missed questions, focus areas and a timed assessment.'
          : totalLeft
            ? `Today’s plan. ${totalLeft} items left to cover in your topics and levels.`
            : 'You’ve covered everything in your topics and levels. Keep reviewing.'}
      </Text>
      {kinds.length > 0 && (
        <View className="flex-row flex-wrap justify-around gap-3 py-1">
          {kinds.map((k) => (
            <ProgressRing
              key={k}
              label={KIND_LABELS[k]}
              done={plan.done[k]}
              target={plan.targets[k]}
            />
          ))}
        </View>
      )}
      <Button
        label={progress >= 1 ? 'Keep going' : 'Start today’s plan'}
        onPress={onStart}
      />
      {plan.targets.coding > plan.done.coding && (
        <Button variant="outline" label="Coding problems" onPress={onCoding} />
      )}
      {plan.suggestAssessment && (
        <Button
          variant="outline"
          label="Take a timed assessment"
          onPress={onAssessment}
        />
      )}
    </Card>
  );
};
