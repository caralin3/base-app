import {
  Button,
  IconSymbol,
  Pressable,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Card } from '@/components/card';
import { ExplanationCard } from '@/components/explanation-card';
import { McqView } from '@/components/mcq-view';
import { InlineText } from '@/components/rich-text';
import { useLaunchers } from '@/components/session/use-launchers';
import { bundledContentRepository } from '@/lib/content/repository';
import { areaLabel } from '@/lib/progress/areas';
import { isMcqCorrect, type McqAnswer } from '@/lib/progress/scoring';
import { formatClock } from '@/lib/session/mcq';
import { useSession } from '@/lib/session/session-store';
import { type McqQuestion, TOPIC_LABELS } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const STRUGGLED_SHOWN = 3;

export default function ResultsScreen() {
  const router = useRouter();
  const finished = useSession((s) => s.finished);
  const colors = useNextRoundColors();
  const launch = useLaunchers();

  const done = () => {
    useSession.getState().clear();
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  if (!finished) {
    return (
      <Screen headerProps={{ title: 'Results' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">No results to show.</Text>
          <Button label="Back to practice" onPress={done} />
        </View>
      </Screen>
    );
  }

  const { result } = finished;
  const struggled = result.struggled.slice(0, STRUGGLED_SHOWN);
  const percent = result.total
    ? Math.round((result.correct / result.total) * 100)
    : 0;
  const questions = finished.itemIds
    .map((id) => bundledContentRepository.getById(id))
    .filter((q): q is McqQuestion => q?.kind === 'mcq');

  return (
    <Screen headerProps={{ title: finished.title, showBackButton: false }}>
      <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
        <Card className="items-center">
          <Text size="3xl" weight="bold">
            {result.correct} / {result.total}
          </Text>
          <Text variant="muted">
            {percent}% correct · {formatClock(finished.durationMs)}
          </Text>
          {finished.timedOut && (
            <Text variant="destructive" size="sm">
              Time ran out, so your answers were submitted.
            </Text>
          )}
        </Card>

        <View className="gap-2">
          <Text weight="bold">By topic</Text>
          {Object.entries(result.byTopic).map(([topic, score]) => (
            <View key={topic} className="flex-row justify-between">
              <Text>{TOPIC_LABELS[topic as keyof typeof TOPIC_LABELS]}</Text>
              <Text variant="muted">
                {score?.correct} / {score?.total}
              </Text>
            </View>
          ))}
        </View>

        {result.struggled.length > 0 && (
          <View className="gap-2">
            <Text weight="bold">You struggled with</Text>
            {struggled.map((s) => (
              <Card
                key={s.area}
                accessibilityLabel={`${areaLabel(s.area)}, ${s.misses} missed`}
                onPress={() => launch.area(s.area)}
              >
                <View className="flex-row items-center gap-3">
                  <Text className="flex-1">{areaLabel(s.area)}</Text>
                  <Text size="sm" variant="muted">
                    {s.misses} missed
                  </Text>
                  <IconSymbol
                    name="chevron.right"
                    color={colors.muted}
                    size={20}
                  />
                </View>
              </Card>
            ))}
            <Button
              variant="outline"
              label="Drill these areas"
              onPress={() =>
                launch.focus(
                  struggled.map((s) => s.area),
                  { replace: true }
                )
              }
            />
          </View>
        )}

        {result.misconceptions.length > 0 && (
          <Text size="sm" variant="muted">
            {result.misconceptions.length} wrong answer
            {result.misconceptions.length === 1 ? ' was' : 's were'} marked
            Sure. They are flagged as misconceptions and come back first in
            focus practice.
          </Text>
        )}

        <View className="gap-2">
          <Text weight="bold">Review</Text>
          {questions.map((q, i) => (
            <ReviewRow
              key={q.id}
              number={i + 1}
              question={q}
              answer={finished.answers[q.id]}
            />
          ))}
        </View>

        <Button label="Done" onPress={done} />
      </ScrollView>
    </Screen>
  );
}

const ReviewRow = ({
  number,
  question,
  answer,
}: {
  number: number;
  question: McqQuestion;
  answer?: McqAnswer;
}) => {
  const colors = useNextRoundColors();
  const [open, setOpen] = useState(false);
  const selected = answer?.choiceIds ?? [];
  const correct = isMcqCorrect(question, selected);

  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className="flex-row items-start gap-3"
      >
        <IconSymbol
          name={correct ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
          color={correct ? colors.success : colors.danger}
          size={22}
        />
        <InlineText
          className="flex-1"
          selectable={false}
          text={`${number}. ${question.prompt}`}
        />
        <IconSymbol
          name={open ? 'chevron.down' : 'chevron.right'}
          color={colors.muted}
          size={20}
        />
      </Pressable>
      {open && (
        <View className="gap-4 pt-2">
          {selected.length === 0 && (
            <Text size="sm" variant="muted">
              Not answered.
            </Text>
          )}
          <McqView question={question} selected={selected} checked />
          <ExplanationCard
            correct={correct}
            explanation={question.explanation}
          />
        </View>
      )}
    </Card>
  );
};
