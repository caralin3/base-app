import {
  Button,
  Pressable,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { Chip } from '@/components/chip';
import { ConfidencePicker } from '@/components/confidence-picker';
import { McqView } from '@/components/mcq-view';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import { buildAssessmentSet } from '@/lib/progress/session-builder';
import { useProgress } from '@/lib/progress/use-progress';
import { currentBuilderInput } from '@/lib/session/builder-input';
import { finishActiveSession } from '@/lib/session/finish';
import {
  ASSESSMENT_LENGTHS,
  ASSESSMENT_MINUTES,
  formatClock,
  toggleChoice,
} from '@/lib/session/mcq';
import {
  type ActiveSession,
  timeLeft,
  useSession,
} from '@/lib/session/session-store';
import { useNow } from '@/lib/session/use-now';
import {
  type Level,
  LEVEL_LABELS,
  LEVELS,
  type Topic,
  TOPIC_LABELS,
  TOPICS,
} from '@/lib/types/content';

const MINUTE = 60_000;

export default function AssessmentScreen() {
  const active = useSession((s) => s.active);
  return active?.mode === 'assessment' ? (
    <RunningAssessment active={active} />
  ) : (
    <AssessmentSetup />
  );
}

const parseTopics = (raw?: string): Topic[] =>
  (raw ?? '')
    .split(',')
    .filter((t): t is Topic => (TOPICS as readonly string[]).includes(t));

const AssessmentSetup = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ topics?: string; level?: string }>();
  const prefs = useProgress((s) => s.prefs);
  const start = useSession((s) => s.start);

  const topicsFromParams = parseTopics(params.topics);
  const topics = topicsFromParams.length ? topicsFromParams : prefs.topics;
  const level = LEVELS.find((l) => l === params.level) as Level | undefined;

  const [count, setCount] = useState<number>(ASSESSMENT_LENGTHS[0]);
  const [minutes, setMinutes] = useState<number>(ASSESSMENT_MINUTES[0]);
  const [noMatch, setNoMatch] = useState(false);

  const chooseCount = (n: number) => {
    setCount(n);
    // A minute per question unless the user picks otherwise.
    setMinutes(
      ASSESSMENT_MINUTES.find((m) => m >= n) ?? ASSESSMENT_MINUTES.at(-1)!
    );
  };

  const begin = () => {
    const items = buildAssessmentSet(currentBuilderInput(), {
      topics,
      levels: level ? [level] : undefined,
      count,
    });
    if (!items.length) {
      setNoMatch(true);
      return;
    }
    start({
      mode: 'assessment',
      origin: 'assessment',
      title: `Assessment · ${items.length} questions`,
      itemIds: items.map((i) => i.id),
      timeLimitMs: minutes * MINUTE,
    });
  };

  return (
    <Screen headerProps={{ title: 'Timed assessment' }}>
      <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
        <Text variant="muted">
          No hints and no feedback until the end. When time runs out, your
          answers are submitted and unanswered questions count as misses.
        </Text>
        <View className="gap-1">
          <Text size="sm" weight="semibold" variant="muted">
            Topics
          </Text>
          <Text>{topics.map((t) => TOPIC_LABELS[t]).join(', ')}</Text>
          <Text size="sm" variant="muted">
            {level
              ? LEVEL_LABELS[level]
              : `${LEVEL_LABELS[prefs.currentLevel]} and ${LEVEL_LABELS[prefs.targetLevel]} mix`}
          </Text>
        </View>
        <View className="gap-2">
          <Text size="sm" weight="semibold" variant="muted">
            Questions
          </Text>
          <View className="flex-row gap-2">
            {ASSESSMENT_LENGTHS.map((n) => (
              <Chip
                key={n}
                label={String(n)}
                selected={count === n}
                onPress={() => chooseCount(n)}
              />
            ))}
          </View>
        </View>
        <View className="gap-2">
          <Text size="sm" weight="semibold" variant="muted">
            Time limit
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {ASSESSMENT_MINUTES.map((m) => (
              <Chip
                key={m}
                label={`${m} min`}
                selected={minutes === m}
                onPress={() => setMinutes(m)}
              />
            ))}
          </View>
        </View>
        {noMatch && (
          <Text variant="destructive">
            No questions match these topics and level yet.
          </Text>
        )}
        <Button label="Start" onPress={begin} />
        <Button
          variant="outline"
          label="Cancel"
          onPress={() => router.back()}
        />
      </ScrollView>
    </Screen>
  );
};

const confirm = (message: string, onYes: () => void) => {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onYes();
    return;
  }
  Alert.alert('Submit assessment?', message, [
    { text: 'Keep going', style: 'cancel' },
    { text: 'Submit', onPress: onYes },
  ]);
};

/** Asks before leaving a running assessment, which then starts over. */
const confirmLeave = (onLeave: () => void) => {
  const message =
    'The clock keeps running, so leaving ends this attempt. Your answers won’t be saved, and you’ll start a new assessment next time.';
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onLeave();
    return;
  }
  Alert.alert('Leave the assessment?', message, [
    { text: 'Keep going', style: 'cancel' },
    { text: 'Leave', style: 'destructive', onPress: onLeave },
  ]);
};

const RunningAssessment = ({ active }: { active: ActiveSession }) => {
  const router = useRouter();
  const askConfidence = useProgress((s) => s.prefs).confidenceInAssessments;
  const answer = useSession((s) => s.answer);
  const goTo = useSession((s) => s.goTo);
  const now = useNow(500);
  const left = timeLeft(active, now);
  const navigation = useNavigation();
  const submitted = useRef(false);
  // Set when leaving is allowed; runs once the screen stops blocking it.
  const [exit, setExit] = useState<(() => void) | undefined>();

  usePreventRemove(!exit, ({ data }) =>
    confirmLeave(() =>
      setExit(() => () => {
        useSession.getState().clear();
        navigation.dispatch(data.action);
      })
    )
  );
  useEffect(() => {
    exit?.();
  }, [exit]);

  const submit = (timedOut: boolean) => {
    if (submitted.current) return;
    submitted.current = true;
    setExit(() => () => {
      finishActiveSession(active, { timedOut });
      router.replace('/session/results');
    });
  };

  // The clock runs from startedAt, so time spent in the background counts
  // and the test submits itself once it's over.
  const onTimeUp = useEffectEvent(() => submit(true));
  useEffect(() => {
    if (left <= 0) onTimeUp();
  }, [left]);

  const itemId = active.itemIds[active.index];
  const item = bundledContentRepository.getById(itemId);
  const current = active.answers[itemId];
  const unanswered = active.itemIds.filter(
    (id) => !active.answers[id]?.choiceIds.length
  ).length;
  const isLast = active.index === active.itemIds.length - 1;

  const requestSubmit = () => {
    if (unanswered === 0) return submit(false);
    confirm(
      `${unanswered} question${unanswered === 1 ? ' is' : 's are'} unanswered and will count as misses.`,
      () => submit(false)
    );
  };

  const clock = (
    <Text
      weight="bold"
      variant={left < MINUTE ? 'destructive' : 'default'}
      accessibilityLabel={`Time left ${formatClock(left)}`}
    >
      {formatClock(left)}
    </Text>
  );

  return (
    <Screen headerProps={{ title: 'Assessment' }}>
      <SessionProgress
        index={active.index}
        total={active.itemIds.length}
        right={clock}
      />
      <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
        {item?.kind === 'mcq' && (
          <McqView
            key={item.id}
            question={item}
            selected={current?.choiceIds ?? []}
            checked={false}
            onToggle={(id) =>
              answer({
                itemId,
                confidence: current?.confidence,
                choiceIds: toggleChoice(item, current?.choiceIds ?? [], id),
              })
            }
          />
        )}
        {askConfidence && (
          <ConfidencePicker
            value={current?.confidence}
            onChange={(confidence) =>
              answer({
                itemId,
                choiceIds: current?.choiceIds ?? [],
                confidence,
              })
            }
          />
        )}

        <QuestionGrid active={active} onJump={goTo} />

        <View className="flex-row gap-3">
          <Button
            className="flex-1"
            variant="outline"
            label="Previous"
            disabled={active.index === 0}
            onPress={() => goTo(active.index - 1)}
          />
          {isLast ? (
            <Button className="flex-1" label="Submit" onPress={requestSubmit} />
          ) : (
            <Button
              className="flex-1"
              label="Next"
              onPress={() => goTo(active.index + 1)}
            />
          )}
        </View>
        {!isLast && (
          <Button variant="link" label="Submit now" onPress={requestSubmit} />
        )}
      </ScrollView>
    </Screen>
  );
};

/** Numbered buttons to jump between questions; answered ones are filled. */
const QuestionGrid = ({
  active,
  onJump,
}: {
  active: ActiveSession;
  onJump: (index: number) => void;
}) => (
  <View className="flex-row flex-wrap gap-2">
    {active.itemIds.map((id, i) => {
      const answered = !!active.answers[id]?.choiceIds.length;
      const current = i === active.index;
      return (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={`Question ${i + 1}${answered ? ', answered' : ''}`}
          onPress={() => onJump(i)}
          className={`size-9 items-center justify-center rounded-lg border ${
            current
              ? 'border-primary dark:border-primary-dark'
              : 'border-border dark:border-border-dark'
          } ${answered ? 'bg-primary-soft dark:bg-primary-soft-dark' : ''}`}
        >
          <Text size="sm" weight={current ? 'bold' : 'normal'}>
            {i + 1}
          </Text>
        </Pressable>
      );
    })}
  </View>
);
