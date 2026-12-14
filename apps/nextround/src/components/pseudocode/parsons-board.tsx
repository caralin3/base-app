import { Button, Text, View } from '@base-app/ui';
import { useState } from 'react';

import {
  firstWrongPosition,
  isOrderCorrect,
  shuffledLines,
} from '@/lib/pseudocode/parsons';
import type { PseudocodeItem } from '@/lib/types/content';

import { PseudoLine } from './pseudo-lines';

/**
 * Order the lines (a Parsons problem). Tap a line in the pool to place it
 * next; tap a placed line to send it back. Tapping is easier than dragging
 * on a phone, and works with a screen reader.
 */
export const ParsonsBoard = ({
  item,
  onChecked,
}: {
  item: PseudocodeItem;
  onChecked: (correct: boolean) => void;
}) => {
  const [pool, setPool] = useState(() => shuffledLines(item));
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  const correct = checked && isOrderCorrect(item, placed);
  const wrongAt = checked ? firstWrongPosition(item, placed) : -1;

  const place = (lineIndex: number) => {
    setPool(pool.filter((i) => i !== lineIndex));
    setPlaced([...placed, lineIndex]);
  };
  const unplace = (lineIndex: number) => {
    setPlaced(placed.filter((i) => i !== lineIndex));
    setPool([...pool, lineIndex]);
  };

  const check = () => {
    setChecked(true);
    onChecked(isOrderCorrect(item, placed));
  };

  return (
    <View className="gap-4">
      <View className="gap-1">
        <Text size="sm" weight="semibold" variant="muted">
          Your order
        </Text>
        <View className="min-h-12 gap-0.5 rounded-2xl border border-border bg-surface p-2 dark:border-border-dark dark:bg-surface-dark">
          {placed.length === 0 && (
            <Text size="sm" variant="muted" className="p-2">
              Tap lines below to place them here, first line first.
            </Text>
          )}
          {placed.map((lineIndex, pos) => (
            <PseudoLine
              key={lineIndex}
              line={item.lines[lineIndex]}
              number={pos + 1}
              state={
                !checked
                  ? 'idle'
                  : correct || pos < wrongAt
                    ? 'correct'
                    : pos === wrongAt
                      ? 'wrong'
                      : 'dimmed'
              }
              onPress={checked ? undefined : () => unplace(lineIndex)}
              accessibilityHint="Moves the line back to the pool"
            />
          ))}
        </View>
      </View>

      {pool.length > 0 && (
        <View className="gap-1">
          <Text size="sm" weight="semibold" variant="muted">
            Lines to place
          </Text>
          <View className="gap-1.5">
            {pool.map((lineIndex) => (
              <View
                key={lineIndex}
                className="rounded-lg border border-border dark:border-border-dark"
              >
                <PseudoLine
                  line={item.lines[lineIndex]}
                  onPress={() => place(lineIndex)}
                  accessibilityHint="Places the line next in your order"
                />
              </View>
            ))}
          </View>
        </View>
      )}

      {!checked && (
        <Button
          label="Check order"
          disabled={pool.length > 0}
          onPress={check}
        />
      )}
    </View>
  );
};
