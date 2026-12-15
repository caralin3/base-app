import {
  Button,
  IconSymbol,
  type IconSymbolName,
  Pressable,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image } from 'react-native';

import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { ChipWrap, Field } from '@/components/form-fields';
import {
  InterviewDateField,
  ReminderField,
} from '@/components/plan/schedule-fields';
import { SessionProgress } from '@/components/session-progress';
import { PLACEMENT_LENGTH } from '@/lib/progress/placement';
import { levelPatch } from '@/lib/progress/prefs';
import { useProgress } from '@/lib/progress/use-progress';
import {
  type Level,
  LEVEL_LABELS,
  levelIndex,
  LEVELS,
  type Topic,
  TOPIC_LABELS,
  TOPICS,
} from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const STEPS = ['welcome', 'topics', 'target', 'current', 'schedule'] as const;

const FEATURES: { icon: IconSymbolName; title: string; body: string }[] = [
  {
    icon: 'bolt.fill',
    title: 'Quizzes and timed assessments',
    body: 'Every answer comes with an explanation.',
  },
  {
    icon: 'rectangle.on.rectangle.angled',
    title: 'Flashcards that space themselves out',
    body: "Review each card just before you'd forget it.",
  },
  {
    icon: 'chevron.left.forwardslash.chevron.right',
    title: 'Coding and pseudocode drills',
    body: 'Run JavaScript or TypeScript right on your phone.',
  },
  {
    icon: 'chart.bar.fill',
    title: 'Focus areas and a study plan',
    body: 'See where you struggle and drill it before the interview.',
  },
];

/**
 * First-launch setup. Each choice is saved to prefs as it is made, so the
 * placement check (its own screen) can set the current level; the app counts
 * as set up once the user finishes or skips.
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const prefs = useProgress((s) => s.prefs);
  const sessions = useProgress((s) => s.sessions);
  const updatePrefs = useProgress((s) => s.updatePrefs);
  const [step, setStep] = useState(0);

  const finish = () => {
    updatePrefs({ onboarded: true });
    router.replace('/(tabs)');
  };

  const toggleTopic = (topic: Topic) => {
    const topics = prefs.topics.includes(topic)
      ? prefs.topics.filter((t) => t !== topic)
      : [...prefs.topics, topic];
    updatePrefs({ topics });
  };

  /** A first guess at the current level: one below the target. */
  const chooseTarget = (level: Level) =>
    updatePrefs({
      targetLevel: level,
      currentLevel: LEVELS[Math.max(0, levelIndex(level) - 1)],
    });

  const placed = sessions.some((s) => s.mode === 'placement');
  const isWelcome = STEPS[step] === 'welcome';
  const isLast = step === STEPS.length - 1;
  const canContinue = STEPS[step] !== 'topics' || prefs.topics.length > 0;

  return (
    <Screen
      headerProps={{
        title: isWelcome ? '' : 'Set up NextRound',
        showBackButton: false,
      }}
      showHeader={!isWelcome}
    >
      {!isWelcome && (
        <SessionProgress index={step - 1} total={STEPS.length - 1} />
      )}
      <ScrollView contentContainerClassName="gap-6 p-4 pb-10">
        {isWelcome && <Welcome />}

        {STEPS[step] === 'topics' && (
          <>
            <Heading
              title="What are you preparing for?"
              body="Pick the topics your interviews will cover. Practice, the daily review and your study plan use these."
            />
            <ChipWrap>
              {TOPICS.map((t) => (
                <Chip
                  key={t}
                  label={TOPIC_LABELS[t]}
                  selected={prefs.topics.includes(t)}
                  onPress={() => toggleTopic(t)}
                />
              ))}
            </ChipWrap>
            {!prefs.topics.length && (
              <Text size="sm" variant="muted">
                Choose at least one topic.
              </Text>
            )}
          </>
        )}

        {STEPS[step] === 'target' && (
          <>
            <Heading
              title="Which level are you interviewing for?"
              body="Practice mixes in questions at this level, and your readiness is measured against it."
            />
            <ChipWrap>
              {LEVELS.map((l) => (
                <Chip
                  key={l}
                  label={LEVEL_LABELS[l]}
                  selected={prefs.targetLevel === l}
                  onPress={() => chooseTarget(l)}
                />
              ))}
            </ChipWrap>
          </>
        )}

        {STEPS[step] === 'current' && (
          <>
            <Heading
              title="Where are you now?"
              body={`Take a short check to find your level, or choose it yourself. It can be the same as your target, ${LEVEL_LABELS[prefs.targetLevel]}.`}
            />
            <Card className="gap-3">
              <Text weight="bold">Placement check</Text>
              <Text size="sm" variant="muted">
                {PLACEMENT_LENGTH} adaptive questions, about 5 minutes. It
                suggests a level and finds your first focus areas.
              </Text>
              <Button
                variant={placed ? 'outline' : 'default'}
                label={placed ? 'Retake the check' : 'Take the check'}
                onPress={() => router.push('/placement')}
              />
            </Card>
            <Field
              label={placed ? 'Your level now' : 'Or choose it yourself'}
              hint={placed ? 'Set from your placement check.' : undefined}
            >
              <ChipWrap>
                {LEVELS.map((l) => (
                  <Chip
                    key={l}
                    label={LEVEL_LABELS[l]}
                    selected={prefs.currentLevel === l}
                    disabled={levelIndex(l) > levelIndex(prefs.targetLevel)}
                    onPress={() => updatePrefs(levelPatch(prefs, 'current', l))}
                  />
                ))}
              </ChipWrap>
            </Field>
          </>
        )}

        {STEPS[step] === 'schedule' && (
          <>
            <Heading
              title="When is your interview?"
              body="With a date, the Practice tab shows a countdown and daily targets. You can change both later in Settings."
            />
            <InterviewDateField />
            <ReminderField />
          </>
        )}

        <View className="gap-3">
          <Button
            label={
              isWelcome
                ? 'Get started'
                : isLast
                  ? 'Start practicing'
                  : 'Continue'
            }
            disabled={!canContinue}
            onPress={isLast ? finish : () => setStep(step + 1)}
          />
          {step > 0 && (
            <Button
              variant="outline"
              label="Back"
              onPress={() => setStep(step - 1)}
            />
          )}
          {!isLast && (
            <Pressable
              accessibilityRole="button"
              className="items-center py-2"
              onPress={finish}
            >
              <Text size="sm" variant="muted">
                Skip setup
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const Heading = ({ title, body }: { title: string; body: string }) => (
  <View className="gap-2">
    <Text size="xl" weight="bold">
      {title}
    </Text>
    <Text variant="muted">{body}</Text>
  </View>
);

const appIcon = require('../../assets/images/icon.png');

const Welcome = () => {
  const colors = useNextRoundColors();
  return (
    <>
      <View className="items-center gap-3 pt-4">
        <Image
          source={appIcon}
          accessibilityIgnoresInvertColors
          style={{ width: 80, height: 80, borderRadius: 20 }}
        />
        <Text size="2xl" weight="bold" align="center">
          Welcome to NextRound
        </Text>
        <Text variant="muted" align="center">
          Practice for technical interviews a few minutes a day, at the level
          you&apos;re aiming for.
        </Text>
      </View>
      <Card className="gap-4">
        {FEATURES.map((f) => (
          <View key={f.title} className="flex-row items-start gap-3">
            <IconSymbol name={f.icon} color={colors.primary} size={24} />
            <View className="flex-1 gap-0.5">
              <Text weight="bold">{f.title}</Text>
              <Text size="sm" variant="muted">
                {f.body}
              </Text>
            </View>
          </View>
        ))}
      </Card>
      <Text size="sm" variant="muted" align="center">
        Setup takes about a minute. Everything stays on this device.
      </Text>
    </>
  );
};
