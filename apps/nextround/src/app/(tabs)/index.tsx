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
import { buildPracticeSet, filterItems } from '@/lib/progress/session-builder';
import { useProgress } from '@/lib/progress/use-progress';
import { currentBuilderInput } from '@/lib/session/builder-input';
import { QUIZ_LENGTH } from '@/lib/session/mcq';
import { useSession } from '@/lib/session/session-store';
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
