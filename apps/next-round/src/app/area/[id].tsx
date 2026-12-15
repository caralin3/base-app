import { Button, Screen, ScrollView, Text, View } from '@base-app/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { Card } from '@/components/card';
import { percent, StatusPill, TrendIcon } from '@/components/focus/area-row';
import { useOpenItem } from '@/components/library/item-row';
import { InlineText } from '@/components/rich-text';
import { useLaunchers } from '@/components/session/use-launchers';
import { bundledContentRepository } from '@/lib/content/repository';
import { conceptTagFor } from '@/lib/library/concepts';
import { areaLabel, parseArea } from '@/lib/progress/areas';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import {
  accuracyByDay,
  areaEntries,
  areaItemCounts,
  type DayAccuracy,
  type MissedItem,
  mostMissed,
} from '@/lib/progress/overview';
import { useProgress } from '@/lib/progress/use-progress';
import { useNow } from '@/lib/session/use-now';
import { ITEM_KIND_LABELS, itemTitle } from '@/lib/types/content';
import { daysAgoLabel, shortDay } from '@/lib/utils/dates';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

/** One focus area: how it's going, what was missed, and ways to practice. */
export default function AreaScreen() {
  const router = useRouter();
  const launch = useLaunchers();
  const { id } = useLocalSearchParams<{ id: string }>();
  const attempts = useProgress((s) => s.attempts);
  const prefs = useProgress((s) => s.prefs);
  const toggleFocusPin = useProgress((s) => s.toggleFocusPin);
  const dismissArea = useProgress((s) => s.dismissArea);
  const restoreArea = useProgress((s) => s.restoreArea);
  const now = useNow(60_000);

  if (!id || !parseArea(id)) {
    return (
      <Screen headerProps={{ title: 'Focus area' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">This area doesn’t exist.</Text>
          <Button label="Back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const content = bundledContentRepository.index;
  const stat = computeAreaStats(attempts, content, {
    now,
    pins: prefs.focusPins,
  }).find((s) => s.id === id);
  const days = accuracyByDay(areaEntries(attempts, content, id));
  const missed = mostMissed(attempts, content, id);
  const counts = areaItemCounts(content, id);
  const pinned = prefs.focusPins.includes(id);
  const hidden = prefs.focusDismissed.includes(id);

  const conceptTag = conceptTagFor(id);
  const drillable = counts.mcq + counts.flashcard + counts.pseudocode > 0;
  const deckable =
    counts.flashcard + (prefs.cardsIncludeQuestions ? counts.mcq : 0) > 0;

  return (
    <Screen headerProps={{ title: areaLabel(id) }}>
      <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
        <Card className="gap-3">
          <View className="flex-row items-center gap-2">
            <StatusPill status={stat?.status ?? 'new'} />
            {stat && stat.status !== 'new' && <TrendIcon trend={stat.trend} />}
          </View>
          {stat && stat.attempts > 0 ? (
            <>
              <View className="flex-row gap-6">
                <Figure
                  label="Recent accuracy"
                  value={percent(stat.accuracy)}
                />
                <Figure label="Answers" value={String(stat.attempts)} />
                <Figure
                  label="Misconceptions"
                  value={String(stat.misconceptions)}
                />
              </View>
              <Text size="sm" variant="muted">
                Last practiced {daysAgoLabel(stat.lastAt, now)}. Recent answers
                count most, so the score rises as you improve.
                {stat.status === 'new' &&
                  ' A few more answers are needed before this area is rated.'}
              </Text>
            </>
          ) : (
            <Text variant="muted">
              No answers in this area yet. Drill it to see how you do.
            </Text>
          )}
        </Card>

        <View className="gap-2">
          {!!conceptTag && (
            <Button
              variant="outline"
              label="Review the concept"
              onPress={() =>
                router.push({
                  pathname: '/concept/[tag]',
                  params: { tag: conceptTag },
                })
              }
            />
          )}
          {drillable && (
            <Button
              label="Drill this area"
              onPress={() => launch.focus([id])}
            />
          )}
          {deckable && (
            <Button
              variant="outline"
              label="Flashcards for this area"
              onPress={() => launch.deck([id])}
            />
          )}
          {counts.coding > 0 && (
            <Button
              variant="outline"
              label={`Coding problems (${counts.coding})`}
              onPress={() =>
                router.push({ pathname: '/coding', params: { area: id } })
              }
            />
          )}
        </View>

        {days.length > 0 && <AccuracyChart days={days} />}

        {missed.length > 0 && (
          <View className="gap-2">
            <Text weight="bold">Most missed</Text>
            {missed.map((m) => (
              <MissedRow key={m.item.id} missed={m} />
            ))}
          </View>
        )}

        <View className="gap-2">
          <Button
            variant="outline"
            label={pinned ? 'Unpin from focus areas' : 'Pin to focus areas'}
            onPress={() => toggleFocusPin(id)}
          />
          <Button
            variant="ghost"
            label={
              hidden ? 'Show in focus areas again' : 'Hide from focus areas'
            }
            onPress={() => (hidden ? restoreArea(id) : dismissArea(id))}
          />
          <Text size="sm" variant="muted">
            Pinned areas come first on the Practice tab, even before there’s
            data. Hidden areas stay out of your focus list and daily review.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const Figure = ({ label, value }: { label: string; value: string }) => (
  <View>
    <Text size="xl" weight="bold">
      {value}
    </Text>
    <Text size="xs" variant="muted">
      {label}
    </Text>
  </View>
);

const CHART_HEIGHT = 80;

/** Accuracy for each day practiced, as bars. */
const AccuracyChart = ({ days }: { days: DayAccuracy[] }) => {
  const colors = useNextRoundColors();
  const barColor = (accuracy: number) =>
    accuracy >= 0.85
      ? colors.success
      : accuracy < 0.6
        ? colors.danger
        : colors.warning;

  return (
    <View className="gap-2">
      <Text weight="bold">Accuracy by day</Text>
      <Card>
        <View
          className="flex-row items-end gap-2"
          style={{ height: CHART_HEIGHT }}
        >
          {days.map((d) => (
            <View
              key={d.day}
              accessible
              accessibilityLabel={`${shortDay(d.day)}: ${percent(d.accuracy)} of ${d.count}`}
              className="flex-1 justify-end"
              style={{ height: CHART_HEIGHT }}
            >
              <View
                className="rounded-t-md"
                style={{
                  height: Math.max(4, d.accuracy * CHART_HEIGHT),
                  backgroundColor: barColor(d.accuracy),
                }}
              />
            </View>
          ))}
        </View>
        <View className="flex-row gap-2">
          {days.map((d) => (
            <Text
              key={d.day}
              size="xs"
              variant="muted"
              className="flex-1 text-center"
              numberOfLines={1}
            >
              {shortDay(d.day)}
            </Text>
          ))}
        </View>
      </Card>
    </View>
  );
};

const MissedRow = ({ missed }: { missed: MissedItem }) => {
  const colors = useNextRoundColors();
  const open = useOpenItem();
  const { item, attempt, misconception } = missed;
  return (
    <Card
      accessibilityLabel={itemTitle(item).replace(/`/g, '')}
      onPress={() => open(item)}
    >
      <InlineText selectable={false} text={itemTitle(item)} />
      <View className="flex-row flex-wrap items-center gap-2">
        <Text size="xs" variant="muted">
          {ITEM_KIND_LABELS[item.kind]} · {attempt.correct} of {attempt.seen}{' '}
          right
        </Text>
        {attempt.lastScore === 0 && (
          <Text size="xs" weight="semibold" style={{ color: colors.danger }}>
            Missed last time
          </Text>
        )}
        {misconception && (
          <Text size="xs" weight="semibold" style={{ color: colors.warning }}>
            Misconception
          </Text>
        )}
      </View>
    </Card>
  );
};
