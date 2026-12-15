import { Text, View } from '@base-app/ui';
import { useState } from 'react';

import { Card } from '@/components/card';
import { percent } from '@/components/focus/area-row';
import { SegmentedTabs } from '@/components/segmented-tabs';
import {
  accuracySeries,
  activitySeries,
  isWeekly,
  rangeAccuracy,
  readinessSeries,
  TREND_RANGES,
  type TrendPoint,
  type TrendRange,
} from '@/lib/progress/trends';
import type { DayActivity, ReadinessPoint } from '@/lib/progress/types';
import { type Level, LEVEL_LABELS } from '@/lib/types/content';

import { BarChart, LineChart } from './trend-charts';

const RANGE_OPTIONS = TREND_RANGES.map((r) => ({
  value: String(r) as `${TrendRange}`,
  label: `${r} days`,
}));

const when = (p: TrendPoint<unknown>, weekly: boolean) =>
  weekly ? `Week of ${p.label}` : p.label;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Answers, accuracy and readiness over the last 7, 30 or 90 days. */
export const TrendsSection = ({
  activity,
  readinessHistory,
  targetLevel,
  dailyGoal,
  now,
}: {
  activity: Record<string, DayActivity>;
  readinessHistory: Record<string, ReadinessPoint>;
  targetLevel: Level;
  dailyGoal: number;
  now: number;
}) => {
  const [rangeKey, setRangeKey] = useState<`${TrendRange}`>('30');
  const range = Number(rangeKey) as TrendRange;
  const weekly = isWeekly(range);
  const unit = weekly ? 'week' : 'day';

  const answers = activitySeries(activity, range, now);
  const answerTotal = answers.reduce((sum, p) => sum + p.value, 0);
  const activeBuckets = answers.filter((p) => p.value > 0).length;
  const perBucket = answerTotal / answers.length;

  const accuracy = accuracySeries(activity, range, now);
  const avgAccuracy = rangeAccuracy(activity, range, now);

  const readiness = readinessSeries(readinessHistory, targetLevel, range, now);
  const known = readiness.filter((p) => p.value !== null);
  const first = known[0]?.value ?? null;
  const latest = known[known.length - 1]?.value ?? null;
  const change =
    first !== null && latest !== null
      ? Math.round((latest - first) * 100)
      : null;
  const level = LEVEL_LABELS[targetLevel];

  return (
    <View className="gap-2">
      <Text weight="bold">Over time</Text>
      <View className="-mx-4">
        <SegmentedTabs
          value={rangeKey}
          onChange={setRangeKey}
          options={RANGE_OPTIONS}
        />
      </View>

      <Card>
        <Text weight="semibold">Answers</Text>
        <BarChart
          key={`a-${range}`}
          points={answers}
          goal={dailyGoal * (weekly ? 7 : 1)}
          readout={(p) => `${when(p, weekly)}: ${plural(p.value, 'answer')}`}
          summary={
            <Text size="sm" variant="muted">
              {plural(answerTotal, 'answer')} · avg{' '}
              {perBucket.toFixed(perBucket < 10 ? 1 : 0)} a {unit} · dashed line
              is your goal
            </Text>
          }
          accessibilityLabel={`Answers per ${unit}, last ${range} days: ${answerTotal} in total, ${activeBuckets} active ${unit}s, goal ${dailyGoal * (weekly ? 7 : 1)} a ${unit}`}
        />
      </Card>

      <Card>
        <Text weight="semibold">Accuracy</Text>
        {avgAccuracy === null ? (
          <Text size="sm" variant="muted">
            Accuracy is tracked from now on. Answer a few questions to start the
            line.
          </Text>
        ) : (
          <LineChart
            key={`c-${range}`}
            points={accuracy}
            readout={(p) =>
              `${when(p, weekly)}: ${
                p.value === null ? 'no scored answers' : percent(p.value)
              }`
            }
            summary={
              <Text size="sm" variant="muted">
                {percent(avgAccuracy)} average over the last {range} days
              </Text>
            }
            accessibilityLabel={`Accuracy per ${unit}, last ${range} days: ${percent(avgAccuracy)} average`}
          />
        )}
      </Card>

      <Card>
        <Text weight="semibold">Readiness for {level}</Text>
        {latest === null ? (
          <Text size="sm" variant="muted">
            Readiness for {level} is saved each day you practice. Your line
            starts with your next answer.
          </Text>
        ) : (
          <LineChart
            key={`r-${range}`}
            points={readiness}
            readout={(p) =>
              `${when(p, weekly)}: ${
                p.value === null ? 'not tracked yet' : percent(p.value)
              }`
            }
            summary={
              <Text size="sm" variant="muted">
                {percent(latest)} now
                {change !== null && known.length > 1
                  ? ` · ${change >= 0 ? '+' : '−'}${Math.abs(change)} pts in ${range} days`
                  : ''}
              </Text>
            }
            accessibilityLabel={`Readiness for ${level}, last ${range} days: ${percent(latest)} now${
              change !== null && known.length > 1
                ? `, ${change >= 0 ? 'up' : 'down'} ${Math.abs(change)} points`
                : ''
            }`}
          />
        )}
      </Card>
    </View>
  );
};
