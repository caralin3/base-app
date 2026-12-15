import { Button, IconSymbol, Text, View } from '@base-app/ui';

import { Card } from '@/components/card';
import {
  type AreaStat,
  type AreaStatus,
  STATUS_LABELS,
  type Trend,
} from '@/lib/progress/focus-areas';
import {
  type NextRoundPalette,
  useNextRoundColors,
} from '@/theme/use-next-round-colors';

export const statusColor = (status: AreaStatus, colors: NextRoundPalette) =>
  ({
    new: colors.muted,
    'needs-work': colors.danger,
    improving: colors.primary,
    ok: colors.warning,
    strong: colors.success,
  })[status];

export const StatusPill = ({ status }: { status: AreaStatus }) => {
  const colors = useNextRoundColors();
  const color = statusColor(status, colors);
  return (
    <View
      className="self-start rounded-full border px-2 py-0.5"
      style={{ borderColor: color }}
    >
      <Text size="xs" weight="semibold" style={{ color }}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
};

const TREND = {
  up: { icon: 'arrow.up.right', label: 'Trending up' },
  down: { icon: 'arrow.down.right', label: 'Trending down' },
  flat: { icon: 'arrow.right', label: 'Steady' },
} as const;

export const TrendIcon = ({ trend }: { trend: Trend }) => {
  const colors = useNextRoundColors();
  const color =
    trend === 'up'
      ? colors.success
      : trend === 'down'
        ? colors.danger
        : colors.muted;
  return (
    <View accessible accessibilityLabel={TREND[trend].label}>
      <IconSymbol name={TREND[trend].icon} color={color} size={18} />
    </View>
  );
};

export const percent = (x: number) => `${Math.round(x * 100)}%`;

/** One focus area: label, status and accuracy; opens its detail. */
export const AreaRow = ({
  stat,
  onPress,
  onDrill,
  onConcept,
}: {
  stat: AreaStat;
  onPress: () => void;
  /** Shows a Drill button. */
  onDrill?: () => void;
  /** Shows a button to read the area's concept note before drilling. */
  onConcept?: () => void;
}) => {
  const colors = useNextRoundColors();
  const hasData = stat.status !== 'new';
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${stat.label}, ${STATUS_LABELS[stat.status]}${
        hasData ? `, ${percent(stat.accuracy)}` : ''
      }`}
    >
      <View className="flex-row items-center gap-3">
        <View className="flex-1 gap-1">
          <View className="flex-row items-center gap-1">
            {stat.pinned && (
              <IconSymbol name="pin" color={colors.primary} size={14} />
            )}
            <Text weight="semibold" className="flex-1">
              {stat.label}
            </Text>
          </View>
          <View className="flex-row flex-wrap items-center gap-2">
            <StatusPill status={stat.status} />
            {stat.attempts > 0 && (
              <Text size="xs" variant="muted">
                {hasData ? `${percent(stat.accuracy)} · ` : ''}
                {stat.attempts} {stat.attempts === 1 ? 'answer' : 'answers'}
              </Text>
            )}
            {hasData && <TrendIcon trend={stat.trend} />}
          </View>
        </View>
        {onConcept && (
          <Button
            size="sm"
            variant="outline"
            fullWidth={false}
            label="Concept"
            accessibilityLabel={`Review the concept: ${stat.label}`}
            onPress={onConcept}
          />
        )}
        {onDrill ? (
          <Button size="sm" fullWidth={false} label="Drill" onPress={onDrill} />
        ) : (
          <IconSymbol name="chevron.right" color={colors.muted} size={20} />
        )}
      </View>
    </Card>
  );
};
