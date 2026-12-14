import { ScrollView, Text, View } from '@base-app/ui';
import { Platform } from 'react-native';

import type { Block } from '@/lib/types/content';

const MONO = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, Menlo, monospace',
});

/**
 * Text where `backticked` spans render as inline code. Selectable by
 * default so it can be copied; pass `selectable={false}` inside anything
 * tappable, where a long-press should not start a selection.
 */
export const InlineText = ({
  text,
  className,
  variant,
  selectable = true,
}: {
  text: string;
  className?: string;
  variant?: 'default' | 'muted';
  selectable?: boolean;
}) => (
  <Text className={className} variant={variant} selectable={selectable}>
    {text.split(/(`[^`]+`)/g).map((part, i) =>
      part.startsWith('`') && part.endsWith('`') && part.length > 1 ? (
        <Text
          key={i}
          style={{ fontFamily: MONO }}
          className="bg-surface text-sm dark:bg-surface-dark"
        >
          {part.slice(1, -1)}
        </Text>
      ) : (
        part
      )
    )}
  </Text>
);

export const CodeBlock = ({
  code,
  selectable = true,
}: {
  code: string;
  selectable?: boolean;
}) => (
  <ScrollView
    horizontal
    className="rounded-xl border border-border bg-surface dark:border-border-dark dark:bg-surface-dark"
    contentContainerClassName="p-3"
  >
    <Text
      selectable={selectable}
      style={{ fontFamily: MONO }}
      className="text-sm leading-5"
    >
      {code}
    </Text>
  </ScrollView>
);

export const Blocks = ({ blocks }: { blocks: Block[] }) => (
  <View className="gap-3">
    {blocks.map((block, i) => {
      switch (block.type) {
        case 'p':
          return <InlineText key={i} text={block.text} />;
        case 'code':
          return <CodeBlock key={i} code={block.code} />;
        case 'list':
          return (
            <View key={i} className="gap-1">
              {block.items.map((item, j) => (
                <View key={j} className="flex-row gap-2">
                  <Text>•</Text>
                  <InlineText className="flex-1" text={item} />
                </View>
              ))}
            </View>
          );
      }
    })}
  </View>
);
