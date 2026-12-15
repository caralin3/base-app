import {
  Button,
  IconSymbol,
  Pressable,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';

import { Card } from '@/components/card';
import { AreaRow, percent, statusColor } from '@/components/focus/area-row';
import { TrendsSection } from '@/components/progress/trends-section';
import { useLaunchers } from '@/components/session/use-launchers';
import { bundledContentRepository } from '@/lib/content/repository';
import { areaLabel } from '@/lib/progress/areas';
import {
  type AreaStat,
  computeAreaStats,
  groupByStatus,
} from '@/lib/progress/focus-areas';
import {
  accuracyGrid,
  type GridCell,
  progressTotals,
} from '@/lib/progress/overview';
import { computeReadiness, readinessGaps } from '@/lib/progress/readiness';
import { currentStreak, longestStreak, todayCount } from '@/lib/progress/stats';
import type { SessionRecord } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import { formatClock } from '@/lib/session/mcq';
import { useNow } from '@/lib/session/use-now';
import {
  type Level,
  LEVEL_LABELS,
  LEVELS,
  TOPIC_LABELS,
  TOPICS,
} from '@/lib/types/content';
import { daysAgoLabel } from '@/lib/utils/dates';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const RECENT_SESSIONS = 10;
const GAPS_SHOWN = 3;

const LEVEL_SHORT: Record<Level, string> = {
  beginner: 'Beg.',
  mid: 'Mid',
  senior: 'Senior',
  staff: 'Staff',
};

export default function ProgressScreen() {
  const launch = useLaunchers();
  const attempts = useProgress((s) => s.attempts);
  const coding = useProgress((s) => s.coding);
  const activity = useProgress((s) => s.activity);
  const readinessHistory = useProgress((s) => s.readinessHistory);
  const sessions = useProgress((s) => s.sessions);
  const prefs = useProgress((s) => s.prefs);
  const updatePrefs = useProgress((s) => s.updatePrefs);
  const restoreArea = useProgress((s) => s.restoreArea);
  const now = useNow(60_000);

  const content = bundledContentRepository.index;
  const stats = computeAreaStats(attempts, content, {
    now,
    pins: prefs.focusPins,
    dismissed: prefs.focusDismissed,
  });
  const totals = progressTotals({ attempts, coding, activity, sessions });
  const streak = currentStreak(activity, prefs.dailyGoal, now);
  const best = longestStreak(activity, prefs.dailyGoal);
  const today = todayCount(activity, now);
  const readiness = computeReadiness({
    content,
    attempts,
    targetLevel: prefs.targetLevel,
    topics: prefs.topics,
  });
  const gaps = readinessGaps({
    content,
    stats,
    targetLevel: prefs.targetLevel,
    topics: prefs.topics,
  }).slice(0, GAPS_SHOWN);
  const { suggestNext } = readiness;

  const pinned = stats.filter((s) => s.pinned);
  // Topic × level cells are in the grid; the list shows subtopics.
  const groups = groupByStatus(
    stats.filter((s) => !s.pinned && s.kind === 'tag')
  );
  const hasAreas =
    pinned.length +
      groups.needsWork.length +
      groups.improving.length +
      groups.ok.length +
      groups.strong.length >
    0;

  return (
    <Screen headerProps={{ title: 'Progress', showBackButton: false }}>
      <ScrollView contentContainerClassName="gap-6 p-4 pb-10">
        <View className="flex-row gap-3">
          <StatTile
            icon="flame.fill"
            value={String(streak)}
            label="day streak"
            detail={`Best ${best}`}
          />
          <StatTile
            icon="checkmark.circle.fill"
            value={`${Math.min(today, prefs.dailyGoal)}/${prefs.dailyGoal}`}
            label="today’s goal"
            detail={today > prefs.dailyGoal ? `${today} answered` : undefined}
          />
        </View>
        <Card>
          <View className="flex-row flex-wrap justify-between gap-y-3">
            <Total value={totals.answers} label="Answers" />
            <Total value={totals.itemsPracticed} label="Items practiced" />
            <Total value={totals.problemsSolved} label="Problems solved" />
            <Total value={totals.activeDays} label="Active days" />
          </View>
        </Card>

        <TrendsSection
          activity={activity}
          readinessHistory={readinessHistory}
          targetLevel={prefs.targetLevel}
          dailyGoal={prefs.dailyGoal}
          now={now}
        />

        <View className="gap-2">
          <Text weight="bold">
            Readiness for {LEVEL_LABELS[readiness.level]}
          </Text>
          <Card className="gap-3">
            <View className="flex-row items-end justify-between">
              <Text size="3xl" weight="bold">
                {percent(readiness.score)}
              </Text>
              <Text size="sm" variant="muted">
                {readiness.covered} of {readiness.total} items tried
              </Text>
            </View>
            <Bar value={readiness.score} />
            <Text size="sm" variant="muted">
              Based on your latest answer to each{' '}
              {LEVEL_LABELS[readiness.level]} item in your topics. Items you
              haven’t tried count as zero.
            </Text>
            {!!suggestNext && (
              <View className="gap-2">
                <Text weight="semibold">
                  You’re close. Aim for {LEVEL_LABELS[suggestNext]}?
                </Text>
                <Button
                  variant="outline"
                  label={`Set target to ${LEVEL_LABELS[suggestNext]}`}
                  onPress={() => updatePrefs({ targetLevel: suggestNext })}
                />
              </View>
            )}
          </Card>
          {gaps.map((gap) => (
            <AreaRow
              key={gap.id}
              stat={gap}
              onPress={() => launch.area(gap.id)}
              onDrill={() => launch.focus([gap.id])}
            />
          ))}
        </View>

        <View className="gap-2">
          <Text weight="bold">Focus areas</Text>
          {!hasAreas && (
            <Text variant="muted">
              Areas are rated after about 5 answers each. Practice a little and
              they’ll show up here, weakest first.
            </Text>
          )}
          <AreaSection title="Pinned" stats={pinned} launch={launch} />
          <AreaSection
            title="Needs work"
            stats={groups.needsWork}
            launch={launch}
          />
          <AreaSection
            title="Improving"
            stats={groups.improving}
            launch={launch}
          />
          <AreaSection
            title="Getting there"
            stats={groups.ok}
            launch={launch}
          />
          <AreaSection title="Strong" stats={groups.strong} launch={launch} />
        </View>

        <View className="gap-2">
          <Text weight="bold">Accuracy by topic and level</Text>
          <Grid
            rows={accuracyGrid(stats, [...TOPICS], content)}
            onPress={launch.area}
          />
          <Text size="xs" variant="muted">
            Tap a cell to see it in detail. A dash means not enough answers yet.
          </Text>
        </View>

        {sessions.length > 0 && (
          <View className="gap-2">
            <Text weight="bold">Recent sessions</Text>
            {sessions.slice(0, RECENT_SESSIONS).map((s) => (
              <SessionRow key={s.id} session={s} now={now} />
            ))}
          </View>
        )}

        {prefs.focusDismissed.length > 0 && (
          <View className="gap-2">
            <Text weight="bold">Hidden areas</Text>
            {prefs.focusDismissed.map((area) => (
              <Card key={area}>
                <View className="flex-row items-center gap-3">
                  <Text className="flex-1">{areaLabel(area)}</Text>
                  <Button
                    size="sm"
                    variant="outline"
                    fullWidth={false}
                    label="Show"
                    onPress={() => restoreArea(area)}
                  />
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const StatTile = ({
  icon,
  value,
  label,
  detail,
}: {
  icon: 'flame.fill' | 'checkmark.circle.fill';
  value: string;
  label: string;
  detail?: string;
}) => {
  const colors = useNextRoundColors();
  return (
    <Card className="flex-1 gap-1">
      <IconSymbol
        name={icon}
        color={icon === 'flame.fill' ? colors.warning : colors.success}
        size={22}
      />
      <Text size="2xl" weight="bold">
        {value}
      </Text>
      <Text size="sm" variant="muted">
        {label}
      </Text>
      {!!detail && (
        <Text size="xs" variant="muted">
          {detail}
        </Text>
      )}
    </Card>
  );
};

const Total = ({ value, label }: { value: number; label: string }) => (
  <View className="w-1/2">
    <Text size="lg" weight="bold">
      {value}
    </Text>
    <Text size="xs" variant="muted">
      {label}
    </Text>
  </View>
);

const Bar = ({ value }: { value: number }) => (
  <View className="bg-border dark:bg-border-dark h-2 overflow-hidden rounded-full">
    <View
      className="bg-primary dark:bg-primary-dark h-full rounded-full"
      style={{ width: `${Math.round(Math.min(1, value) * 100)}%` }}
    />
  </View>
);

const AreaSection = ({
  title,
  stats,
  launch,
}: {
  title: string;
  stats: AreaStat[];
  launch: ReturnType<typeof useLaunchers>;
}) =>
  stats.length ? (
    <View className="gap-2">
      <Text size="sm" weight="semibold" variant="muted">
        {title}
      </Text>
      {stats.map((s) => (
        <AreaRow key={s.id} stat={s} onPress={() => launch.area(s.id)} />
      ))}
    </View>
  ) : null;

const Grid = ({
  rows,
  onPress,
}: {
  rows: GridCell[][];
  onPress: (area: string) => void;
}) => (
  <Card className="gap-1">
    <View className="flex-row gap-1">
      <View className="flex-[1.6]" />
      {LEVELS.map((l) => (
        <Text
          key={l}
          size="xs"
          weight="semibold"
          variant="muted"
          className="flex-1 text-center"
        >
          {LEVEL_SHORT[l]}
        </Text>
      ))}
    </View>
    {rows.map((row) => (
      <View key={row[0].topic} className="flex-row items-center gap-1">
        <Text size="xs" weight="medium" className="flex-[1.6]">
          {TOPIC_LABELS[row[0].topic]}
        </Text>
        {row.map((cell) => (
          <GridCellView key={cell.area} cell={cell} onPress={onPress} />
        ))}
      </View>
    ))}
  </Card>
);

const GridCellView = ({
  cell,
  onPress,
}: {
  cell: GridCell;
  onPress: (area: string) => void;
}) => {
  const colors = useNextRoundColors();
  const rated = cell.stat && cell.stat.status !== 'new';
  const color = rated ? statusColor(cell.stat!.status, colors) : undefined;
  const label = `${TOPIC_LABELS[cell.topic]}, ${LEVEL_LABELS[cell.level]}: ${
    rated ? percent(cell.stat!.accuracy) : 'not enough answers'
  }`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={cell.items === 0}
      onPress={() => onPress(cell.area)}
      className="border-border dark:border-border-dark h-11 flex-1 items-center justify-center rounded-lg border"
      style={
        color
          ? { backgroundColor: `${color}26`, borderColor: color }
          : undefined
      }
    >
      <Text
        size="xs"
        weight="semibold"
        style={color ? { color } : undefined}
        variant={color ? undefined : 'muted'}
      >
        {cell.items === 0 ? '' : rated ? percent(cell.stat!.accuracy) : '–'}
      </Text>
    </Pressable>
  );
};

const SessionRow = ({
  session,
  now,
}: {
  session: SessionRecord;
  now: number;
}) => (
  <Card>
    <View className="flex-row items-center gap-3">
      <View className="flex-1">
        <Text weight="semibold">{session.title}</Text>
        <Text size="xs" variant="muted">
          {daysAgoLabel(session.at, now)} · {formatClock(session.durationMs)}
        </Text>
      </View>
      <Text weight="bold">
        {session.score} / {session.total}
      </Text>
    </View>
  </Card>
);
