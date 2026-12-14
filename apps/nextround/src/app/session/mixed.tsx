import {
  Button,
  IconSymbol,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Card } from '@/components/card';
import { DrillStep } from '@/components/pseudocode/drill-step';
import { CardStep } from '@/components/session/card-step';
import { QuizStep } from '@/components/session/quiz-step';
import { useLaunchers } from '@/components/session/use-launchers';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import { areaLabel } from '@/lib/progress/areas';
import { scoreCardRating } from '@/lib/progress/signals';
import type { CardRating } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import { currentBuilderInput } from '@/lib/session/builder-input';
import { recordMixedSession } from '@/lib/session/finish';
import {
  type MixedSummary,
  nextDailyRound,
  stepFor,
  summarizeMixed,
} from '@/lib/session/mixed';
import { type ActiveSession, useSession } from '@/lib/session/session-store';
import { useNextRoundColors } from '@/theme/use-nextround-colors';

const STRUGGLED_SHOWN = 3;

/** Moves to the next item, saving the session after the last one. */
const advance = () => {
  const { active, goTo } = useSession.getState();
  if (!active) return;
  if (active.index === active.itemIds.length - 1) recordMixedSession(active);
  goTo(active.index + 1);
};

const rateAndAdvance = (itemId: string, rating: CardRating) => {
  useSession.getState().score(itemId, scoreCardRating(rating).score);
  advance();
};

/** The Daily review and focus drills: quiz, cards and pseudocode mixed. */
export default function MixedSessionScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);

  const leave = () => {
    useSession.getState().clear();
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  if (!active || (active.mode !== 'daily' && active.mode !== 'focus')) {
    return (
      <Screen headerProps={{ title: 'Practice' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">This session has ended.</Text>
          <Button label="Back to practice" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  if (active.index >= active.itemIds.length) {
    return (
      <SessionDone
        // A new round starts with a fresh summary.
        key={active.startedAt}
        active={active}
        summary={summarizeMixed(active, bundledContentRepository.index)}
        onDone={leave}
      />
    );
  }

  const id = active.itemIds[active.index];
  const item = bundledContentRepository.getById(id);
  if (!item) return null;
  const step = stepFor(item, active);
  const bookmarked = bookmarks.includes(id);
  const nextLabel =
    active.index === active.itemIds.length - 1 ? 'Finish' : 'Next';
  const key = `${active.startedAt}-${active.index}`;

  return (
    <Screen
      headerProps={{
        title: active.title,
        right: [
          {
            icon: { name: bookmarked ? 'bookmark.fill' : 'bookmark' },
            onPress: () => toggleBookmark(id),
          },
        ],
      }}
    >
      <SessionProgress index={active.index} total={active.itemIds.length} />
      {step.type === 'quiz' && item.kind === 'mcq' && (
        <QuizStep
          key={key}
          question={item}
          nextLabel={nextLabel}
          onNext={advance}
        />
      )}
      {step.type === 'card' && (
        <CardStep
          key={key}
          item={item}
          onRate={(rating) => rateAndAdvance(id, rating)}
        />
      )}
      {step.type === 'pseudo' && item.kind === 'pseudocode' && (
        <DrillStep
          key={key}
          item={item}
          mode={step.mode}
          nextLabel={nextLabel}
          onNext={advance}
        />
      )}
    </Screen>
  );
}

const SessionDone = ({
  active,
  summary,
  onDone,
}: {
  active: ActiveSession;
  summary: MixedSummary;
  onDone: () => void;
}) => {
  const colors = useNextRoundColors();
  const launch = useLaunchers();
  const [nothingLeft, setNothingLeft] = useState(false);
  const struggled = summary.struggled.slice(0, STRUGGLED_SHOWN);
  const isDaily = active.mode === 'daily';

  const keepGoing = () => {
    const next = nextDailyRound(currentBuilderInput(), active);
    if (next) useSession.getState().start(next);
    else setNothingLeft(true);
  };

  const drillStruggled = () => {
    // Starting the drill replaces this session on the same screen.
    launch.focus(
      struggled.map((s) => s.area),
      { replace: true }
    );
  };

  return (
    <Screen headerProps={{ title: active.title }}>
      <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
        <Card className="items-center gap-1 py-6">
          <Text size="sm" variant="muted">
            {isDaily ? 'Round complete' : 'Drill complete'}
          </Text>
          <Text size="3xl" weight="bold">
            {summary.perfect} / {summary.total}
          </Text>
          <Text variant="muted" className="text-center">
            answered cleanly
          </Text>
        </Card>

        {struggled.length > 0 ? (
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
              onPress={drillStruggled}
            />
          </View>
        ) : (
          <Text variant="muted">
            Nothing slipped this time. Strong answers push items further out in
            your review schedule.
          </Text>
        )}

        {isDaily && (
          <>
            <Button
              variant="outline"
              label="Keep going"
              disabled={nothingLeft}
              onPress={keepGoing}
            />
            {nothingLeft && (
              <Text size="sm" variant="muted">
                That’s everything due today. New items unlock as you practice.
              </Text>
            )}
          </>
        )}
        <Button label="Done" onPress={onDone} />
      </ScrollView>
    </Screen>
  );
};
