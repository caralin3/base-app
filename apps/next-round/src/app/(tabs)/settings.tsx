import { ThemeItem } from '@base-app/core';
import { Button, Item, Screen, ScrollView, Text, View } from '@base-app/ui';
import { Env } from '@env';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { Chip } from '@/components/chip';
import { ChipWrap, Field, Section, SwitchRow } from '@/components/form-fields';
import {
  InterviewDateField,
  ReminderField,
} from '@/components/plan/schedule-fields';
import {
  DAILY_GOALS,
  LANGUAGES,
  levelPatch,
  NEW_CARD_LIMITS,
} from '@/lib/progress/prefs';
import { useProgress } from '@/lib/progress/use-progress';
import { useSession } from '@/lib/session/session-store';
import {
  LEVEL_DESCRIPTIONS,
  LEVEL_LABELS,
  levelIndex,
  LEVELS,
  TOPIC_LABELS,
  TOPICS,
} from '@/lib/types/content';

export default function SettingsScreen() {
  const router = useRouter();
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
            useSession.getState().clearAll();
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
            <Text size="sm" variant="muted">
              {LEVEL_DESCRIPTIONS[prefs.currentLevel]}
            </Text>
          </Field>
          <Field
            label="Level you’re aiming for"
            hint="Most practice comes from this level, with review of the levels below."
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
            <Text size="sm" variant="muted">
              {LEVEL_DESCRIPTIONS[prefs.targetLevel]}
            </Text>
          </Field>
          <Button
            variant="outline"
            label="Retake placement check"
            onPress={() => router.push('/placement')}
          />
        </Section>

        <Section title="Interview and reminders">
          <InterviewDateField />
          <ReminderField />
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
          <View className="border-border dark:border-border-dark gap-1 rounded-2xl border p-4 opacity-60">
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
