import { Pressable, Text, View } from '@base-app/ui';
import { type ReactNode, useState } from 'react';
import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Polyline } from 'react-native-svg';

import type { TrendPoint } from '@/lib/progress/trends';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const PLOT_HEIGHT = 112;
const GUTTER = 36;
const BAR_GAP = 2;
const BAR_RADIUS = 4;
const DOT_RADIUS = 4;

type Readout<V> = (point: TrendPoint<V>) => string;

/**
 * The shared frame: y labels on the left, the plot, x labels below and a
 * readout of the tapped bucket above. Tapping the plot picks the nearest
 * bucket; tapping it again clears the pick.
 */
const ChartFrame = <V,>({
  points,
  yLabels,
  readout,
  summary,
  accessibilityLabel,
  children,
}: {
  points: TrendPoint<V>[];
  /** Labels from top to bottom, spread evenly over the plot height. */
  yLabels: string[];
  readout: Readout<V>;
  summary: ReactNode;
  accessibilityLabel: string;
  children: (width: number) => ReactNode;
}) => {
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number>();
  const plotWidth = Math.max(0, width - GUTTER);
  const point = picked !== undefined ? points[picked] : undefined;
  const mid = Math.floor((points.length - 1) / 2);

  const onPress = (e: GestureResponderEvent) => {
    if (!plotWidth) return;
    const i = Math.min(
      points.length - 1,
      Math.max(
        0,
        Math.floor((e.nativeEvent.locationX / plotWidth) * points.length)
      )
    );
    setPicked(i === picked ? undefined : i);
  };

  return (
    <View className="gap-2">
      <View className="min-h-5">
        {point ? (
          <Text size="sm" weight="semibold">
            {readout(point)}
          </Text>
        ) : (
          summary
        )}
      </View>
      <View
        className="flex-row"
        onLayout={(e: LayoutChangeEvent) =>
          setWidth(e.nativeEvent.layout.width)
        }
      >
        <View
          style={{ width: GUTTER, height: PLOT_HEIGHT }}
          className="justify-between"
        >
          {yLabels.map((l, i) => (
            <Text
              key={`${l}-${i}`}
              size="xs"
              variant="muted"
              style={{ lineHeight: 14 }}
            >
              {l}
            </Text>
          ))}
        </View>
        <Pressable
          accessible
          accessibilityRole="image"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint="Tap a bar or point to see its value"
          onPress={onPress}
          style={{ width: plotWidth, height: PLOT_HEIGHT }}
        >
          {plotWidth > 0 && children(plotWidth)}
          {picked !== undefined && plotWidth > 0 && (
            <PickMarker
              index={picked}
              count={points.length}
              width={plotWidth}
            />
          )}
        </Pressable>
      </View>
      <View className="flex-row justify-between" style={{ marginLeft: GUTTER }}>
        <Text size="xs" variant="muted">
          {points[0]?.label}
        </Text>
        {points.length > 2 && (
          <Text size="xs" variant="muted">
            {points[mid]?.label}
          </Text>
        )}
        <Text size="xs" variant="muted">
          {points.length > 1 ? 'Today' : ''}
        </Text>
      </View>
    </View>
  );
};

/** A faint column behind the picked bucket. */
const PickMarker = ({
  index,
  count,
  width,
}: {
  index: number;
  count: number;
  width: number;
}) => {
  const colors = useNextRoundColors();
  const step = width / count;
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: index * step,
        width: step,
        top: 0,
        bottom: 0,
        borderRadius: 4,
        backgroundColor: `${colors.primary}26`,
      }}
    />
  );
};

/** Horizontal guide lines at the given fractions of the plot height (0 = bottom). */
const GridLines = ({ width, at }: { width: number; at: number[] }) => {
  const colors = useNextRoundColors();
  return (
    <>
      {at.map((f) => {
        const y =
          PLOT_HEIGHT - f * PLOT_HEIGHT + (f === 0 ? -0.5 : f === 1 ? 0.5 : 0);
        return (
          <Line
            key={f}
            x1={0}
            x2={width}
            y1={y}
            y2={y}
            stroke={colors.border}
            strokeWidth={1}
          />
        );
      })}
    </>
  );
};

/** A bar with rounded top corners, standing on the baseline. */
const barPath = (x: number, w: number, h: number) => {
  const r = Math.min(BAR_RADIUS, w / 2, h);
  const top = PLOT_HEIGHT - h;
  return [
    `M ${x} ${PLOT_HEIGHT}`,
    `L ${x} ${top + r}`,
    `Q ${x} ${top} ${x + r} ${top}`,
    `L ${x + w - r} ${top}`,
    `Q ${x + w} ${top} ${x + w} ${top + r}`,
    `L ${x + w} ${PLOT_HEIGHT}`,
    'Z',
  ].join(' ');
};

/** A round number at or above `n`, for the top of a count axis. */
const niceMax = (n: number) => {
  if (n <= 5) return 5;
  const pow = 10 ** Math.floor(Math.log10(n));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= n)! * pow;
  return step;
};

/** Counts per bucket as bars, with an optional dashed goal line. */
export const BarChart = ({
  points,
  goal,
  readout,
  summary,
  accessibilityLabel,
}: {
  points: TrendPoint<number>[];
  goal?: number;
  readout: Readout<number>;
  summary: ReactNode;
  accessibilityLabel: string;
}) => {
  const colors = useNextRoundColors();
  const max = niceMax(Math.max(goal ?? 0, ...points.map((p) => p.value)));
  return (
    <ChartFrame
      points={points}
      yLabels={[String(max), String(max / 2), '0']}
      readout={readout}
      summary={summary}
      accessibilityLabel={accessibilityLabel}
    >
      {(width) => {
        const step = width / points.length;
        const barW = Math.max(1, step - BAR_GAP);
        const goalY = goal
          ? PLOT_HEIGHT - (goal / max) * PLOT_HEIGHT
          : undefined;
        return (
          <Svg width={width} height={PLOT_HEIGHT}>
            <GridLines width={width} at={[0, 0.5, 1]} />
            {points.map((p, i) =>
              p.value > 0 ? (
                <Path
                  key={p.start}
                  d={barPath(
                    i * step + BAR_GAP / 2,
                    barW,
                    Math.max(2, (p.value / max) * PLOT_HEIGHT)
                  )}
                  fill={colors.primary}
                />
              ) : null
            )}
            {goalY !== undefined && (
              <Line
                x1={0}
                x2={width}
                y1={goalY}
                y2={goalY}
                stroke={colors.muted}
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
            )}
          </Svg>
        );
      }}
    </ChartFrame>
  );
};

/**
 * A 0–1 value per bucket as a line, broken where a bucket has no value.
 * Lone points (no neighbor on either side) still show as dots.
 */
export const LineChart = ({
  points,
  readout,
  summary,
  accessibilityLabel,
}: {
  points: TrendPoint<number | null>[];
  readout: Readout<number | null>;
  summary: ReactNode;
  accessibilityLabel: string;
}) => {
  const colors = useNextRoundColors();
  return (
    <ChartFrame
      points={points}
      yLabels={['100%', '50%', '0%']}
      readout={readout}
      summary={summary}
      accessibilityLabel={accessibilityLabel}
    >
      {(width) => {
        const step = width / points.length;
        const x = (i: number) => i * step + step / 2;
        const y = (v: number) =>
          DOT_RADIUS + (1 - v) * (PLOT_HEIGHT - 2 * DOT_RADIUS);
        const runs: { i: number; v: number }[][] = [];
        let run: { i: number; v: number }[] = [];
        points.forEach((p, i) => {
          if (p.value === null) {
            if (run.length) runs.push(run);
            run = [];
          } else run.push({ i, v: p.value });
        });
        if (run.length) runs.push(run);
        // Dots only where they help: short ranges, or points with no line.
        const showAllDots = points.length <= 14;
        return (
          <Svg width={width} height={PLOT_HEIGHT}>
            <GridLines width={width} at={[0, 0.5, 1]} />
            {runs.map((r) =>
              r.length > 1 ? (
                <Polyline
                  key={`l-${r[0].i}`}
                  points={r.map((q) => `${x(q.i)},${y(q.v)}`).join(' ')}
                  fill="none"
                  stroke={colors.primary}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ) : null
            )}
            {runs.flatMap((r) =>
              r
                .filter(
                  (_, k) => showAllDots || r.length === 1 || k === r.length - 1
                )
                .map((q) => (
                  <Circle
                    key={`d-${q.i}`}
                    cx={x(q.i)}
                    cy={y(q.v)}
                    r={DOT_RADIUS}
                    fill={colors.primary}
                    stroke={colors.surface}
                    strokeWidth={2}
                  />
                ))
            )}
          </Svg>
        );
      }}
    </ChartFrame>
  );
};
