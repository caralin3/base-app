import { Button, Input, ScrollView, Text, View } from '@base-app/ui';
import { useState } from 'react';
import { Platform } from 'react-native';

import { InlineText } from '@/components/rich-text';
import { emptyPlan, isPlanReady, PLAN_FIELDS } from '@/lib/coding/approach';
import type { ApproachPlan } from '@/lib/progress/types';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

/**
 * Interview mode: plan before you code. The editor unlocks once the
 * required fields are filled in.
 */
export const ApproachForm = ({
  initial,
  onStart,
}: {
  initial?: ApproachPlan;
  onStart: (plan: ApproachPlan) => void;
}) => {
  const [plan, setPlan] = useState(() => initial ?? emptyPlan());

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-4 p-4 pb-10"
    >
      <View className="gap-1">
        <Text weight="bold">Plan first</Text>
        <Text size="sm" variant="muted">
          Talk it through like you would with an interviewer. You’ll see your
          plan next to the reference approach once you’re done.
        </Text>
      </View>
      {PLAN_FIELDS.map((f) => (
        <Input
          key={f.key}
          label={f.label}
          required={f.required}
          placeholder={f.placeholder}
          value={plan[f.key]}
          onChangeText={(text) => setPlan({ ...plan, [f.key]: text })}
          multiline
          autoCapitalize="sentences"
          style={
            f.key === 'approach'
              ? { fontFamily: MONO, minHeight: 120 }
              : { minHeight: 56 }
          }
          textAlignVertical="top"
        />
      ))}
      <Button
        label="Start coding"
        disabled={!isPlanReady(plan)}
        onPress={() => onStart(plan)}
      />
    </ScrollView>
  );
};

/** Your plan, shown beside the reference approach after solving. */
export const PlanReview = ({ plan }: { plan: ApproachPlan }) => (
  <View className="gap-2 rounded-2xl border border-border p-3 dark:border-border-dark">
    <Text weight="bold">Your plan</Text>
    {PLAN_FIELDS.filter((f) => plan[f.key].trim()).map((f) => (
      <View key={f.key} className="gap-0.5">
        <Text size="xs" weight="semibold" variant="muted">
          {f.label}
        </Text>
        <InlineText text={plan[f.key].trim()} />
      </View>
    ))}
  </View>
);
