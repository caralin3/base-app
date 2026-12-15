import { Pressable, Text, View } from '@base-app/ui';
import { Platform } from 'react-native';

import { indentLevel } from '@/lib/pseudocode/parsons';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

import { CopyButton } from '../copy-button';

export const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

export type LineState = 'idle' | 'correct' | 'wrong' | 'dimmed';

/** One pseudocode line, indented by its leading spaces (2 per level). */
export const PseudoLine = ({
  line,
  number,
  state = 'idle',
  onPress,
  accessibilityHint,
}: {
  line: string;
  number?: number;
  state?: LineState;
  onPress?: () => void;
  accessibilityHint?: string;
}) => {
  const colors = useNextRoundColors();
  const tone =
    state === 'correct'
      ? 'border-success bg-success-soft dark:border-success-dark dark:bg-success-soft-dark'
      : state === 'wrong'
        ? 'border-danger bg-danger-soft dark:border-danger-dark dark:bg-danger-soft-dark'
        : 'border-transparent';
  const body = (
    <View
      className={`flex-row rounded-lg border px-2 py-1.5 ${tone} ${
        state === 'dimmed' ? 'opacity-50' : ''
      }`}
    >
      {number !== undefined && (
        <Text
          size="sm"
          style={{ fontFamily: MONO, color: colors.muted, width: 24 }}
        >
          {number}
        </Text>
      )}
      <Text
        size="sm"
        selectable={!onPress}
        style={{ fontFamily: MONO, paddingLeft: indentLevel(line) * 14 }}
        className="flex-1"
      >
        {line.trimStart()}
      </Text>
    </View>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={line.trim()}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
    >
      {body}
    </Pressable>
  ) : (
    body
  );
};

/** A block of pseudocode, optionally with tappable lines. */
export const PseudoBlock = ({
  lines,
  lineState,
  onPressLine,
  accessibilityHint,
}: {
  lines: string[];
  lineState?: (index: number) => LineState;
  onPressLine?: (index: number) => void;
  accessibilityHint?: string;
}) => {
  // Tappable lines are a drill in progress; copying is for reading only.
  const copyable = !onPressLine;
  return (
    <View
      className={`gap-0.5 rounded-2xl border border-border bg-surface p-2 dark:border-border-dark dark:bg-surface-dark ${copyable ? 'pr-11' : ''}`}
    >
      {lines.map((line, i) => (
        <PseudoLine
          key={i}
          line={line}
          number={i + 1}
          state={lineState?.(i)}
          onPress={onPressLine ? () => onPressLine(i) : undefined}
          accessibilityHint={accessibilityHint}
        />
      ))}
      {copyable && (
        <CopyButton
          text={lines.join('\n')}
          label="Copy pseudocode"
          className="absolute right-2 top-2"
        />
      )}
    </View>
  );
};
