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
import { type Href, useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useMemo, useState } from 'react';

import { Card } from '@/components/card';
import { AreaRow, percent } from '@/components/focus/area-row';
import { StudyPlanCard } from '@/components/plan/study-plan-card';
import {
  PracticeFilter,
  type PracticeFilterValue,
} from '@/components/practice-filter';
import { useLaunchers } from '@/components/session/use-launchers';
import { bundledContentRepository } from '@/lib/content/repository';
import { conceptTagFor } from '@/lib/library/concepts';
import { topFocusAreas } from '@/lib/progress/focus-areas';
import { describeMix, levelMix } from '@/lib/progress/level-mix';
import { missedItemIds } from '@/lib/progress/missed';
import { computeReadiness } from '@/lib/progress/readiness';
import {
  buildFlashcardDeck,
  buildPracticeSet,
  dueItems,
  filterItems,
  SESSION_KINDS,
} from '@/lib/progress/session-builder';
import { currentStreak, todayCount } from '@/lib/progress/stats';
import { buildStudyPlan } from '@/lib/progress/study-plan';
import type { QuickStartKind, SessionRecord } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import {
  builderInputFrom,
  currentBuilderInput,
} from '@/lib/session/builder-input';
import { QUIZ_LENGTH } from '@/lib/session/mcq';
import {
  type QuickStartState,
  quickStartState,
} from '@/lib/session/quick-start-state';
import { useSession } from '@/lib/session/session-store';
import { useNow } from '@/lib/session/use-now';
import { LEVEL_LABELS } from '@/lib/types/content';
import { dayKey } from '@/lib/utils/dates';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const MINUTE_MS = 60_000;

type QuickStartBadge = { label: string; tone: 'accent' | 'success' };

const BADGE_TONES = {
  accent: {
    box: 'bg-primary-soft dark:bg-primary-soft-dark',
    text: 'text-primary dark:text-primary-dark',
  },
  success: {
    box: 'bg-success-soft dark:bg-success-soft-dark',
    text: 'text-success dark:text-success-dark',
  },
};

const QuickStart = ({
  icon,
  title,
  description,
  disabled,
  onPress,
  badge,
  highlighted,
  actionLabel,
  secondary,
}: {
  icon: IconSymbolName;
  title: string;
  description: string;
  disabled?: boolean;
  onPress: () => void;
  /** A pill next to the title, e.g. "In progress". */
  badge?: QuickStartBadge;
  highlighted?: boolean;
  /** Says what a tap does, in place of the chevron. */
  actionLabel?: string;
  /** A link under the card, e.g. to start over. */
  secondary?: { label: string; onPress: () => void };
}) => {
  const colors = useNextRoundColors();
  const label = [title, badge?.label, actionLabel].filter(Boolean).join(', ');
  return (
    <View className="gap-1">
      <Card
        onPress={onPress}
        disabled={disabled}
        highlighted={highlighted}
        accessibilityLabel={label}
      >
        <View className="flex-row items-center gap-3">
          <IconSymbol name={icon} color={colors.primary} size={28} />
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text weight="bold">{title}</Text>
              {badge && (
                <View
                  className={`rounded-full px-2 py-0.5 ${BADGE_TONES[badge.tone].box}`}
                >
                  <Text
                    size="xs"
                    weight="semibold"
                    className={BADGE_TONES[badge.tone].text}
                  >
                    {badge.label}
                  </Text>
                </View>
              )}
            </View>
            <Text size="sm" variant="muted">
              {description}
            </Text>
          </View>
          {actionLabel ? (
            <Text size="sm" variant="accent" weight="semibold">
              {actionLabel}
            </Text>
          ) : (
            <IconSymbol name="chevron.right" color={colors.muted} size={20} />
          )}
        </View>
      </Card>
      {secondary && (
        <Pressable
          accessibilityRole="button"
          onPress={secondary.onPress}
          className="self-end px-2 py-1"
        >
          <Text size="sm" variant="accent" weight="semibold">
            {secondary.label}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

const IN_PROGRESS: QuickStartBadge = { label: 'In progress', tone: 'accent' };
const DONE_TODAY: QuickStartBadge = { label: 'Done today', tone: 'success' };

/** Card props for a session left unfinished, or one finished today. */
const sessionCard = (
  state: QuickStartState,
  {
    unit,
    last,
    again,
    resume,
  }: {
    /** The item word, e.g. "Question". */
    unit: string;
    /** The result line, e.g. "Last quiz: 7/10". */
    last: (record: SessionRecord) => string;
    again: string;
    resume: () => void;
  }
) => {
  if (state.status === 'active') {
    const left =
      state.timeLeftMs === undefined
        ? ''
        : ` · ${Math.max(1, Math.ceil(state.timeLeftMs / MINUTE_MS))} min left`;
    return {
      badge: IN_PROGRESS,
      highlighted: true,
      actionLabel: 'Resume',
      description: `${unit} ${state.index + 1} of ${state.total}${left}`,
      onPress: resume,
    };
  }
  if (state.status === 'done') {
    return {
      badge: DONE_TODAY,
      actionLabel: again,
      description: last(state.record),
    };
  }
  return {};
};

const DailyReview = ({
  today,
  goal,
  streak,
  due,
  retry,
  onStart,
}: {
  today: number;
  goal: number;
  streak: number;
  due: number;
  retry: number;
  onStart: () => void;
}) => {
  const colors = useNextRoundColors();
  const met = today >= goal;
  const parts = [
    due ? `${due} due` : undefined,
    retry ? `${retry} to retry` : undefined,
  ].filter(Boolean);
  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-2">
        <IconSymbol name="calendar" color={colors.primary} size={22} />
        <Text weight="bold" className="flex-1">
          Daily review
        </Text>
        <View
          accessible
          accessibilityLabel={`${streak} day streak`}
          className="flex-row items-center gap-1"
        >
          <IconSymbol name="flame.fill" color={colors.warning} size={18} />
          <Text weight="semibold">{streak}</Text>
        </View>
      </View>
      <Text size="sm" variant="muted">
        {met
          ? `Goal met: ${today} answered today.`
          : `${today} of ${goal} answered today.`}{' '}
        {parts.length
          ? `${parts.join(' · ')}, mixed with your focus areas.`
          : 'Cards, retries and focus areas in one short set.'}
      </Text>
      <View className="bg-border dark:bg-border-dark h-2 overflow-hidden rounded-full">
        <View
          className="bg-success dark:bg-success-dark h-full rounded-full"
          style={{ width: `${Math.min(1, today / Math.max(1, goal)) * 100}%` }}
        />
      </View>
      <Button
        label={met ? 'Keep going' : today ? 'Continue' : 'Start daily review'}
        onPress={onStart}
      />
    </Card>
  );
};

// The ❯_ mark before the title, tinted to match the title in light and dark mode.
const headerLogo = require('../../../assets/images/header-logo.png');
const headerLogoDark = require('../../../assets/images/header-logo-dark.png');

export default function PracticeScreen() {
  const router = useRouter();
  const colors = useNextRoundColors();
  const { colorScheme } = useColorScheme();
  const prefs = useProgress((s) => s.prefs);
  const attempts = useProgress((s) => s.attempts);
  const srs = useProgress((s) => s.srs);
  const coding = useProgress((s) => s.coding);
  // Refreshes the due count as cards come due.
  const now = useNow(60_000);
  const activity = useProgress((s) => s.activity);
  const sessions = useProgress((s) => s.sessions);
  const slots = useSession((s) => s.slots);
  const updatePrefs = useProgress((s) => s.updatePrefs);
  const startSession = useSession((s) => s.start);
  const launch = useLaunchers();
  const [filter, setFilter] = useState<PracticeFilterValue>({
    topics: prefs.topics,
  });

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
  // For the counts; sessions are rebuilt from saved progress when started.
  const input = builderInputFrom({ attempts, srs, prefs }, now);
  const deck = buildFlashcardDeck(input, deckFilter);
  const mixCaption = describeMix(
    levelMix({
      currentLevel: prefs.currentLevel,
      targetLevel: prefs.targetLevel,
      topics: filter.topics,
      stats: input.stats,
    })
  );

  const startFlashcards = () => {
    const { items } = buildFlashcardDeck(currentBuilderInput(), deckFilter);
    if (!items.length) return;
    startSession({
      mode: 'flashcards',
      title: 'Flashcards',
      origin: 'flashcards',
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
      origin: 'quiz',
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
  const today = dayKey(now);
  const solvedToday = problems.filter((p) => {
    const at = coding[p.id]?.solvedAt;
    return at !== undefined && dayKey(at) === today;
  }).length;

  const cardState = (kind: QuickStartKind) =>
    quickStartState(kind, slots[kind], sessions, now);
  const resume = (kind: QuickStartKind, path: Href) => () => {
    if (useSession.getState().resume(kind)) router.push(path);
  };
  const quizCard = sessionCard(cardState('quiz'), {
    unit: 'Question',
    last: (r) => `Last quiz: ${r.score}/${r.total}`,
    again: 'New quiz',
    resume: resume('quiz', '/session/quiz'),
  });
  const deckState = cardState('flashcards');
  const deckCard = sessionCard(deckState, {
    unit: 'Card',
    last: (r) =>
      `Last deck: ${r.score}/${r.total} first try${deck.items.length ? '' : ' · new cards tomorrow'}`,
    again: deck.items.length ? 'New deck' : '',
    resume: resume('flashcards', '/session/flashcards'),
  });
  const pseudoState = cardState('pseudocode');
  const pseudoCard = sessionCard(pseudoState, {
    unit: 'Drill',
    last: (r) => `Last drill: ${r.score}/${r.total} without a slip`,
    again: 'Drill again',
    resume: resume('pseudocode', '/session/pseudocode'),
  });
  const assessmentCard = sessionCard(cardState('assessment'), {
    unit: 'Question',
    last: (r) => `Last assessment: ${r.score}/${r.total}`,
    again: 'Take another',
    resume: resume('assessment', '/session/assessment'),
  });

  const content = bundledContentRepository.index;
  const dueCount = dueItems(input).length;
  const retryCount = missedItemIds(attempts).filter((id) => {
    const kind = content.byId.get(id)?.kind;
    return !!kind && SESSION_KINDS.includes(kind);
  }).length;
  const focusAreas = topFocusAreas(input.stats);
  const readiness = computeReadiness({
    content,
    attempts,
    targetLevel: prefs.targetLevel,
    topics: prefs.topics,
  });

  const plan = buildStudyPlan({
    content,
    progress: { prefs, attempts, activity },
    now,
  });

  const drillArea = (id: string) => {
    // Areas with only coding problems open their detail instead.
    if (!launch.focus([id])) launch.area(id);
  };

  /** Opens the concept note of a tag area, when it has one. */
  const conceptOpener = (areaId: string) => {
    const tag = conceptTagFor(areaId);
    return tag
      ? () => router.push({ pathname: '/concept/[tag]', params: { tag } })
      : undefined;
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
        brand: colorScheme === 'dark' ? headerLogoDark : headerLogo,
        showBackButton: false,
        titleColor: colors.primary,
      }}
    >
      <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
        {plan.status !== 'none' && (
          <StudyPlanCard
            plan={plan}
            onStart={launch.plan}
            onCoding={() => router.push('/coding')}
            onAssessment={startAssessment}
            onChangeDate={() => router.navigate('/settings')}
            onClearDate={() => updatePrefs({ interviewDate: undefined })}
          />
        )}
        <DailyReview
          today={todayCount(activity, now)}
          goal={prefs.dailyGoal}
          streak={currentStreak(activity, prefs.dailyGoal, now)}
          due={dueCount}
          retry={retryCount}
          onStart={launch.daily}
        />

        <View className="gap-2">
          <View className="flex-row items-center justify-between">
            <Text weight="bold">Your focus areas</Text>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.navigate('/progress')}
            >
              <Text size="sm" variant="accent" weight="semibold">
                See all
              </Text>
            </Pressable>
          </View>
          {focusAreas.length ? (
            focusAreas.map((stat) => (
              <AreaRow
                key={stat.id}
                stat={stat}
                onPress={() => launch.area(stat.id)}
                onDrill={() => drillArea(stat.id)}
                onConcept={conceptOpener(stat.id)}
              />
            ))
          ) : (
            <Card>
              <Text variant="muted">
                Your weakest areas show up here after a few answers in each. A
                short assessment is the quickest way to find them.
              </Text>
              <Button
                variant="outline"
                label="Take a 10-question assessment"
                disabled={available === 0}
                onPress={startAssessment}
              />
            </Card>
          )}
          <Pressable
            accessibilityRole="link"
            onPress={() => router.navigate('/progress')}
          >
            <Text size="sm" variant="muted">
              Readiness for {LEVEL_LABELS[readiness.level]}:{' '}
              <Text size="sm" weight="semibold">
                {percent(readiness.score)}
              </Text>
            </Text>
          </Pressable>
        </View>

        <Text weight="bold">Practice</Text>
        <PracticeFilter
          value={filter}
          onChange={setFilter}
          mixLabel="Recommended"
          mixCaption={mixCaption}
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
          disabled={available === 0 && quizCard.badge !== IN_PROGRESS}
          onPress={startQuiz}
          {...quizCard}
          secondary={
            quizCard.badge === IN_PROGRESS && available > 0
              ? { label: 'Start a new quiz', onPress: startQuiz }
              : undefined
          }
        />
        <QuickStart
          icon="rectangle.on.rectangle.angled"
          title="Flashcards"
          description={
            deck.items.length
              ? `${deck.dueCount} due · ${deck.newCount} new`
              : 'All caught up. New cards unlock tomorrow.'
          }
          disabled={deck.items.length === 0 && deckState.status !== 'active'}
          onPress={startFlashcards}
          {...deckCard}
          secondary={
            deckState.status === 'active' && deck.items.length > 0
              ? { label: 'Start a new deck', onPress: startFlashcards }
              : undefined
          }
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
          {...(solvedToday
            ? {
                badge: DONE_TODAY,
                actionLabel: 'Next problem',
                description: `Solved ${solvedToday} today · ${solvedProblems} of ${problems.length} in all`,
              }
            : {})}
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
          {...pseudoCard}
          secondary={
            pseudoState.status === 'active'
              ? {
                  label: 'Choose new drills',
                  onPress: () => router.push('/pseudocode'),
                }
              : undefined
          }
        />
        <QuickStart
          icon="timer"
          title="Timed assessment"
          description="10–30 questions against the clock, scored at the end"
          disabled={available === 0 && assessmentCard.badge !== IN_PROGRESS}
          onPress={startAssessment}
          {...assessmentCard}
        />
      </ScrollView>
    </Screen>
  );
}
