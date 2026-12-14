import {
  IconSymbol,
  type IconSymbolName,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { Card } from '@/components/card';
import {
  PracticeFilter,
  type PracticeFilterValue,
} from '@/components/practice-filter';
import { bundledContentRepository } from '@/lib/content/repository';
import {
  buildFlashcardDeck,
  buildPracticeSet,
  filterItems,
} from '@/lib/progress/session-builder';
import { useProgress } from '@/lib/progress/use-progress';
import {
  builderInputFrom,
  currentBuilderInput,
} from '@/lib/session/builder-input';
import { QUIZ_LENGTH } from '@/lib/session/mcq';
import { useSession } from '@/lib/session/session-store';
import { useNow } from '@/lib/session/use-now';
import { LEVEL_LABELS } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-nextround-colors';

const QuickStart = ({
  icon,
  title,
  description,
  disabled,
  onPress,
}: {
  icon: IconSymbolName;
  title: string;
  description: string;
  disabled?: boolean;
  onPress: () => void;
}) => {
  const colors = useNextRoundColors();
  return (
    <Card onPress={onPress} disabled={disabled} accessibilityLabel={title}>
      <View className="flex-row items-center gap-3">
        <IconSymbol name={icon} color={colors.primary} size={28} />
        <View className="flex-1">
          <Text weight="bold">{title}</Text>
          <Text size="sm" variant="muted">
            {description}
          </Text>
        </View>
        <IconSymbol name="chevron.right" color={colors.muted} size={20} />
      </View>
    </Card>
  );
};

export default function PracticeScreen() {
  const router = useRouter();
  const colors = useNextRoundColors();
  const prefs = useProgress((s) => s.prefs);
  const attempts = useProgress((s) => s.attempts);
  const srs = useProgress((s) => s.srs);
  const coding = useProgress((s) => s.coding);
  // Refreshes the due count as cards come due.
  const now = useNow(60_000);
  const startSession = useSession((s) => s.start);
  const [filter, setFilter] = useState<PracticeFilterValue>({
    topics: prefs.topics,
  });

  const mixLabel =
    prefs.currentLevel === prefs.targetLevel
      ? LEVEL_LABELS[prefs.currentLevel]
      : `${LEVEL_LABELS[prefs.currentLevel]} → ${LEVEL_LABELS[prefs.targetLevel]}`;

  const available = useMemo(
    () =>
      filterItems(bundledContentRepository.index.items, {
        kinds: ['mcq'],
        topics: filter.topics,
        levels: filter.level ? [filter.level] : undefined,
      }).length,
    [filter]
  );

  const deckFilter = {
    topics: filter.topics,
    levels: filter.level ? [filter.level] : undefined,
    includeQuestions: prefs.cardsIncludeQuestions,
  };
  // For the counts; the deck itself is rebuilt when the session starts.
  const deck = buildFlashcardDeck(
    builderInputFrom({ attempts, srs, prefs }, now),
    deckFilter
  );

  const startFlashcards = () => {
    const { items } = buildFlashcardDeck(currentBuilderInput(), deckFilter);
    if (!items.length) return;
    startSession({
      mode: 'flashcards',
      title: 'Flashcards',
      itemIds: items.map((i) => i.id),
    });
    router.push('/session/flashcards');
  };

  const startQuiz = () => {
    const items = buildPracticeSet(currentBuilderInput(), {
      kinds: ['mcq'],
      topics: filter.topics,
      levels: filter.level ? [filter.level] : undefined,
      count: QUIZ_LENGTH,
    });
    if (!items.length) return;
    startSession({
      mode: 'practice',
      title: 'Quiz',
      itemIds: items.map((i) => i.id),
    });
    router.push('/session/quiz');
  };

  const problems = bundledContentRepository
    .problems()
    .filter((p) => filter.topics.includes(p.topic));
  const pseudocode = bundledContentRepository.pseudocode();
  const pseudoDue = pseudocode.filter(
    (i) => srs[i.id] && srs[i.id].due <= now
  ).length;
  const solvedProblems = problems.filter((p) => coding[p.id]?.solved).length;

  const startAssessment = () =>
    router.push({
      pathname: '/session/assessment',
      params: {
        topics: filter.topics.join(','),
        ...(filter.level ? { level: filter.level } : {}),
      },
    });

  return (
    <Screen
      headerProps={{
        title: 'NextRound',
        showBackButton: false,
        titleColor: colors.primary,
      }}
    >
      <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
        <PracticeFilter
          value={filter}
          onChange={setFilter}
          mixLabel={mixLabel}
        />
        {available === 0 && (
          <Text variant="muted">
            No questions match these filters yet. Try another topic or level.
          </Text>
        )}
        <QuickStart
          icon="questionmark.circle"
          title="Quiz"
          description={`${QUIZ_LENGTH} questions with instant feedback and one hint each`}
          disabled={available === 0}
          onPress={startQuiz}
        />
        <QuickStart
          icon="rectangle.on.rectangle.angled"
          title="Flashcards"
          description={
            deck.items.length
              ? `${deck.dueCount} due · ${deck.newCount} new`
              : 'All caught up. New cards unlock tomorrow.'
          }
          disabled={deck.items.length === 0}
          onPress={startFlashcards}
        />
        <QuickStart
          icon="chevron.left.forwardslash.chevron.right"
          title="Coding"
          description={
            problems.length
              ? `${solvedProblems} of ${problems.length} problems solved · run in JS or TS`
              : 'No coding problems for these topics yet'
          }
          onPress={() => router.push('/coding')}
        />
        <QuickStart
          icon="list.bullet"
          title="Pseudocode"
          description={
            pseudoDue
              ? `${pseudoDue} due · recognize, order, debug or write it out`
              : `${pseudocode.length} algorithms · recognize, order, debug or write it out`
          }
          disabled={pseudocode.length === 0}
          onPress={() => router.push('/pseudocode')}
        />
        <QuickStart
          icon="timer"
          title="Timed assessment"
          description="10–30 questions against the clock, scored at the end"
          disabled={available === 0}
          onPress={startAssessment}
        />
      </ScrollView>
    </Screen>
  );
}
