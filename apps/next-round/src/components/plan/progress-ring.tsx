import { Text, View } from '@base-app/ui';
import Svg, { Circle } from 'react-native-svg';

import { useNextRoundColors } from '@/theme/use-next-round-colors';

const SIZE = 56;
const STROKE = 6;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** A ring filled to `done / target`, with the count inside and a label. */
export const ProgressRing = ({
  label,
  done,
  target,
}: {
  label: string;
  done: number;
  target: number;
}) => {
  const colors = useNextRoundColors();
  const shown = Math.min(done, target);
  const fraction = target ? shown / target : 1;
  const complete = fraction >= 1;
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${shown} of ${target}`}
      className="items-center gap-1"
    >
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={colors.border}
            strokeWidth={STROKE}
            fill="none"
          />
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={complete ? colors.success : colors.primary}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
            fill="none"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </Svg>
        <View className="absolute inset-0 items-center justify-center">
          <Text size="sm" weight="semibold">
            {shown}/{target}
          </Text>
        </View>
      </View>
      <Text size="xs" variant="muted">
        {label}
      </Text>
    </View>
  );
};
