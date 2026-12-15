import { Button, Screen, ScrollView, Text, View } from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { LevelBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { ExplanationCard } from '@/components/explanation-card';
import { McqView } from '@/components/mcq-view';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import {
  answerPlacement,
  isPlacementDone,
  nextPlacementItem,
  PLACEMENT_LENGTH,
  type PlacementState,
  startPlacement,
  STEP_UP_STREAK,
  suggestedLevel,
} from '@/lib/progress/placement';
import { levelPatch } from '@/lib/progress/prefs';
import { isMcqCorrect } from '@/lib/progress/scoring';
import { useProgress } from '@/lib/progress/use-progress';
import { toggleChoice } from '@/lib/session/mcq';
import {
  type Level,
  LEVEL_LABELS,
  levelIndex,
  LEVELS,
  type McqQuestion,
} from '@/lib/types/content';

/**
 * The placement check: up to PLACEMENT_LENGTH adaptive questions in the
 * user's topics, capped at their target level. Answers count toward focus
 * areas like any quiz answer. Ends with a suggested current level, which the
 * user can accept or change.
 */
export default function PlacementScreen() {
  const router = useRouter();
  const prefs = useProgress((s) => s.prefs);
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const addSession = useProgress((s) => s.addSession);
  const updatePrefs = useProgress((s) => s.updatePrefs);
  const content = bundledContentRepository.index;

  const [state, setState] = useState<PlacementState>(() =>
    startPlacement(prefs.targetLevel)
  );
  const [question, setQuestion] = useState<McqQuestion>();
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [result, setResult] = useState<Level>();

  const available = content.items.some(
    (i) =>
      i.kind === 'mcq' &&
      prefs.topics.includes(i.topic) &&
      levelIndex(i.level) <= levelIndex(prefs.targetLevel)
  );

  const finish = (final: PlacementState) => {
    const level = suggestedLevel(final);
    const correctCount = final.answers.filter((a) => a.correct).length;
    setQuestion(undefined);
    setResult(level);
    addSession({
      mode: 'placement',
      title: 'Placement check',
      score: correctCount,
      total: final.answers.length,
      durationMs: Date.now() - startedAt,
      at: Date.now(),
    });
  };

  const start = () => {
    const fresh = startPlacement(prefs.targetLevel);
    setState(fresh);
    setStartedAt(Date.now());
    const first = nextPlacementItem(fresh, content, prefs.topics);
    if (first) setQuestion(first);
  };

  const correct = question ? isMcqCorrect(question, selected) : false;

  const check = () => {
    if (!question) return;
    setChecked(true);
    recordAttempt({
      key: question.id,
      kind: 'mcq',
      at: Date.now(),
      score: correct ? 1 : 0,
    });
  };

  const next = () => {
    if (!question) return;
    const after = answerPlacement(state, question.id, correct);
    setState(after);
    setSelected([]);
    setChecked(false);
    const following = isPlacementDone(after)
      ? undefined
      : nextPlacementItem(after, content, prefs.topics);
    if (following) setQuestion(following);
    else finish(after);
  };

  const accept = (level: Level) => {
    updatePrefs(levelPatch(prefs, 'current', level));
    router.back();
  };

  const isLast = state.answers.length + 1 >= PLACEMENT_LENGTH;

  return (
    <Screen headerProps={{ title: 'Placement check', showBackButton: true }}>
      {result ? (
        <PlacementResult
          state={state}
          suggested={result}
          targetLevel={prefs.targetLevel}
          currentLevel={prefs.currentLevel}
          onAccept={accept}
          onKeep={() => router.back()}
        />
      ) : question ? (
        <>
          <SessionProgress
            index={state.answers.length}
            total={PLACEMENT_LENGTH}
          />
          <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
            <McqView
              question={question}
              selected={selected}
              checked={checked}
              onToggle={
                checked
                  ? undefined
                  : (id) => setSelected(toggleChoice(question, selected, id))
              }
            />
            {checked ? (
              <>
                <ExplanationCard
                  correct={correct}
                  explanation={question.explanation}
                />
                <Button
                  label={isLast ? 'See your result' : 'Next question'}
                  onPress={next}
                />
              </>
            ) : (
              <Button
                label="Check answer"
                disabled={selected.length === 0}
                onPress={check}
              />
            )}
          </ScrollView>
        </>
      ) : (
        <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
          <Card className="gap-3">
            <Text size="lg" weight="bold">
              Find your level
            </Text>
            <Text variant="muted">
              {PLACEMENT_LENGTH} questions in your focus topics. The check
              starts at {LEVEL_LABELS[startPlacement(prefs.targetLevel).level]},
              moves up a level after {STEP_UP_STREAK} right answers in a row and
              down a level after a miss, up to your target,{' '}
              {LEVEL_LABELS[prefs.targetLevel]}.
            </Text>
            <Text variant="muted">
              There are no hints. Your answers also show where to focus first.
            </Text>
          </Card>
          {!available && (
            <Text variant="muted">
              There are no questions for your focus topics yet. Choose more
              topics in Settings, or set your level by hand.
            </Text>
          )}
          <Button
            label="Start the check"
            disabled={!available}
            onPress={start}
          />
        </ScrollView>
      )}
    </Screen>
  );
}

const PlacementResult = ({
  state,
  suggested,
  targetLevel,
  currentLevel,
  onAccept,
  onKeep,
}: {
  state: PlacementState;
  suggested: Level;
  targetLevel: Level;
  currentLevel: Level;
  onAccept: (level: Level) => void;
  onKeep: () => void;
}) => {
  const [chosen, setChosen] = useState<Level>(suggested);
  const byLevel = LEVELS.map((level) => {
    const at = state.answers.filter((a) => a.level === level);
    return {
      level,
      total: at.length,
      correct: at.filter((a) => a.correct).length,
    };
  }).filter((r) => r.total > 0);
  const correctCount = state.answers.filter((a) => a.correct).length;

  return (
    <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
      <Card className="gap-3">
        <Text size="sm" variant="muted">
          {correctCount} of {state.answers.length} correct
        </Text>
        <Text size="xl" weight="bold">
          Suggested level: {LEVEL_LABELS[suggested]}
        </Text>
        <Text variant="muted">
          The highest level where you answered at least half the questions
          correctly.
        </Text>
        <View className="gap-2">
          {byLevel.map((r) => (
            <View key={r.level} className="flex-row items-center gap-3">
              <LevelBadge level={r.level} />
              <Text size="sm">
                {r.correct} of {r.total} correct
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <View className="gap-2">
        <Text weight="semibold">Your level now</Text>
        <Text size="sm" variant="muted">
          Change it if the suggestion doesn’t feel right.
          {levelIndex(chosen) > levelIndex(targetLevel)
            ? ` Your target moves up to ${LEVEL_LABELS[chosen]} too.`
            : ''}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {LEVELS.map((l) => (
            <Chip
              key={l}
              label={LEVEL_LABELS[l]}
              selected={chosen === l}
              onPress={() => setChosen(l)}
            />
          ))}
        </View>
      </View>

      <Button
        label={`Use ${LEVEL_LABELS[chosen]}`}
        onPress={() => onAccept(chosen)}
      />
      {chosen !== currentLevel && (
        <Button
          variant="outline"
          label={`Keep ${LEVEL_LABELS[currentLevel]}`}
          onPress={onKeep}
        />
      )}
    </ScrollView>
  );
};
