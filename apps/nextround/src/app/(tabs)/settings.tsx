import { ThemeItem } from '@base-app/core';
import {
  Button,
  Item,
  Screen,
  ScrollView,
  Switch,
  Text,
  View,
} from '@base-app/ui';
import { Env } from '@env';
import type { ReactNode } from 'react';
import { Alert } from 'react-native';

import { Chip } from '@/components/chip';
import {
  DAILY_GOALS,
  LANGUAGES,
  levelPatch,
  NEW_CARD_LIMITS,
} from '@/lib/progress/prefs';
import { useProgress } from '@/lib/progress/use-progress';
import { useSession } from '@/lib/session/session-store';
import {
  LEVEL_LABELS,
  levelIndex,
  LEVELS,
  TOPIC_LABELS,
  TOPICS,
} from '@/lib/types/content';

export default function SettingsScreen() {
  const prefs = useProgress((s) => s.prefs);
  const updatePrefs = useProgress((s) => s.updatePrefs);
  const resetProgress = useProgress((s) => s.resetProgress);

  const toggleTopic = (topic: (typeof TOPICS)[number]) => {
    const topics = prefs.topics.includes(topic)
      ? prefs.topics.filter((t) => t !== topic)
      : [...prefs.topics, topic];
    // Keep at least one topic.
    if (topics.length) updatePrefs({ topics });
  };

  const confirmReset = () =>
    Alert.alert(
      'Reset all progress?',
      'This clears your answers, review schedule, bookmarks, notes, playlists, coding drafts and history. Your settings stay. This can’t be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            useSession.getState().clear();
            resetProgress();
          },
        },
      ]
    );

  return (
    <Screen headerProps={{ title: 'Settings', showBackButton: false }}>
      <ScrollView contentContainerClassName="gap-6 p-4 pb-12">
        <Section title="What you’re studying">
          <Field
            label="Focus topics"
            hint="Used for practice, daily review and readiness."
          >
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
          </Field>
          <Field label="Your level now">
            <ChipWrap>
              {LEVELS.map((l) => (
                <Chip
                  key={l}
                  label={LEVEL_LABELS[l]}
                  selected={prefs.currentLevel === l}
                  onPress={() => updatePrefs(levelPatch(prefs, 'current', l))}
                />
              ))}
            </ChipWrap>
          </Field>
          <Field
            label="Level you’re aiming for"
            hint="Practice mixes in questions at this level."
          >
            <ChipWrap>
              {LEVELS.map((l) => (
                <Chip
                  key={l}
                  label={LEVEL_LABELS[l]}
                  selected={prefs.targetLevel === l}
                  disabled={levelIndex(l) < levelIndex(prefs.currentLevel)}
                  onPress={() => updatePrefs(levelPatch(prefs, 'target', l))}
                />
              ))}
            </ChipWrap>
          </Field>
        </Section>

        <Section title="Daily practice">
          <Field
            label="Daily goal"
            hint="Answers a day. Meeting it keeps your streak and sizes the Daily review."
          >
            <ChipWrap>
              {DAILY_GOALS.map((n) => (
                <Chip
                  key={n}
                  label={String(n)}
                  selected={prefs.dailyGoal === n}
                  onPress={() => updatePrefs({ dailyGoal: n })}
                />
              ))}
            </ChipWrap>
          </Field>
          <Field label="New flashcards a day">
            <ChipWrap>
              {NEW_CARD_LIMITS.map((n) => (
                <Chip
                  key={n}
                  label={String(n)}
                  selected={prefs.newCardsPerDay === n}
                  onPress={() => updatePrefs({ newCardsPerDay: n })}
                />
              ))}
            </ChipWrap>
          </Field>
          <SwitchRow
            label="Quiz questions in flashcard decks"
            hint="Study multiple-choice questions as cards, with their own review schedule."
            checked={prefs.cardsIncludeQuestions}
            onChange={(v) => updatePrefs({ cardsIncludeQuestions: v })}
          />
          <SwitchRow
            label="Confidence in assessments"
            hint="Ask Sure, Unsure or Guessing for each answer. Confident wrong answers are marked as misconceptions."
            checked={prefs.confidenceInAssessments}
            onChange={(v) => updatePrefs({ confidenceInAssessments: v })}
          />
        </Section>

        <Section title="Coding">
          <Field label="Starting language">
            <ChipWrap>
              {LANGUAGES.map((l) => (
                <Chip
                  key={l.value}
                  label={l.label}
                  selected={prefs.language === l.value}
                  onPress={() => updatePrefs({ language: l.value })}
                />
              ))}
            </ChipWrap>
          </Field>
          <SwitchRow
            label="Interview mode by default"
            hint="Plan your approach before the editor unlocks, like in a real interview."
            checked={prefs.approachFirstDefault}
            onChange={(v) => updatePrefs({ approachFirstDefault: v })}
          />
        </Section>

        <Section title="Appearance">
          <View className="overflow-hidden rounded-2xl">
            <ThemeItem />
          </View>
        </Section>

        <Section title="Account">
          <View className="gap-1 rounded-2xl border border-border p-4 opacity-60 dark:border-border-dark">
            <Text weight="semibold">Create an account to back up progress</Text>
            <Text size="sm" variant="muted">
              Coming soon. For now, progress is saved on this device only.
            </Text>
          </View>
        </Section>

        <Section title="Data">
          <Button
            variant="destructive"
            label="Reset progress"
            onPress={confirmReset}
          />
        </Section>

        <View className="overflow-hidden rounded-2xl">
          <Item text="App version" value={Env.VERSION} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <View className="gap-4">
    <Text size="lg" weight="bold">
      {title}
    </Text>
    {children}
  </View>
);

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) => (
  <View className="gap-2">
    <Text weight="semibold">{label}</Text>
    {!!hint && (
      <Text size="sm" variant="muted">
        {hint}
      </Text>
    )}
    {children}
  </View>
);

const ChipWrap = ({ children }: { children: ReactNode }) => (
  <View className="flex-row flex-wrap gap-2">{children}</View>
);

const SwitchRow = ({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <View className="flex-row items-center gap-4">
    <View className="flex-1 gap-1">
      <Text weight="semibold">{label}</Text>
      {!!hint && (
        <Text size="sm" variant="muted">
          {hint}
        </Text>
      )}
    </View>
    <Switch checked={checked} onChange={onChange} accessibilityLabel={label} />
  </View>
);
