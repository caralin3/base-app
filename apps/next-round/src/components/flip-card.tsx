import { Pressable, Text, View } from '@base-app/ui';
import { type ReactNode, useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const FACE =
  'absolute inset-x-0 top-0 gap-3 rounded-3xl border border-border bg-surface p-5 dark:border-border-dark dark:bg-surface-dark';
const MIN_HEIGHT = 220;

/**
 * A card that turns over to show its back. Both faces are measured so the
 * card is as tall as the taller one. Tapping the front turns it over.
 */
export const FlipCard = ({
  flipped,
  onFlip,
  front,
  back,
}: {
  flipped: boolean;
  onFlip: () => void;
  front: ReactNode;
  back: ReactNode;
}) => {
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(flipped ? 1 : 0);
  const [heights, setHeights] = useState({ front: 0, back: 0 });

  useEffect(() => {
    turn.set(withTiming(flipped ? 1 : 0, { duration: reduceMotion ? 0 : 350 }));
  }, [flipped, reduceMotion, turn]);

  const frontStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1200 },
      { rotateY: `${interpolate(turn.get(), [0, 1], [0, 180])}deg` },
    ],
  }));
  const backStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1200 },
      { rotateY: `${interpolate(turn.get(), [0, 1], [180, 360])}deg` },
    ],
  }));

  const measure = (face: 'front' | 'back') => (e: LayoutChangeEvent) => {
    const h = Math.ceil(e.nativeEvent.layout.height);
    setHeights((prev) => (prev[face] === h ? prev : { ...prev, [face]: h }));
  };

  return (
    <View style={{ height: Math.max(MIN_HEIGHT, heights.front, heights.back) }}>
      <Animated.View
        onLayout={measure('front')}
        className={FACE}
        style={[
          { minHeight: MIN_HEIGHT, backfaceVisibility: 'hidden' },
          frontStyle,
        ]}
        pointerEvents={flipped ? 'none' : 'auto'}
        importantForAccessibility={flipped ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={flipped}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Turns the card over to show the answer"
          onPress={onFlip}
          className="flex-1 gap-3"
        >
          {front}
          <Text size="sm" variant="muted" className="mt-auto text-center">
            Tap to show the answer
          </Text>
        </Pressable>
      </Animated.View>
      <Animated.View
        onLayout={measure('back')}
        className={FACE}
        style={[
          { minHeight: MIN_HEIGHT, backfaceVisibility: 'hidden' },
          backStyle,
        ]}
        pointerEvents={flipped ? 'auto' : 'none'}
        importantForAccessibility={flipped ? 'auto' : 'no-hide-descendants'}
        accessibilityElementsHidden={!flipped}
      >
        {back}
      </Animated.View>
    </View>
  );
};
