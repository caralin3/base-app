import { IconSymbol, Pressable, Text, View } from '@base-app/ui';
import { useRouter } from 'expo-router';

import { Card } from '@/components/card';
import { isMissed } from '@/lib/progress/missed';
import { useProgress } from '@/lib/progress/use-progress';
import {
  ITEM_KIND_LABELS,
  itemTitle,
  LEVEL_LABELS,
  type PracticeItem,
  TOPIC_LABELS,
} from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

/** Inline-code backticks read as noise in a one-line title. */
const plainTitle = (item: PracticeItem) => itemTitle(item).replace(/`/g, '');

/** Opens an item: coding problems in the editor, the rest in item detail. */
export const useOpenItem = () => {
  const router = useRouter();
  return (item: PracticeItem) =>
    item.kind === 'coding'
      ? router.push({ pathname: '/coding/[id]', params: { id: item.id } })
      : router.push({ pathname: '/item/[id]', params: { id: item.id } });
};

/** An item in a Library list, with what the user has saved about it. */
export const ItemRow = ({
  item,
  onRemove,
}: {
  item: PracticeItem;
  /** Shows a remove button, e.g. in a playlist. */
  onRemove?: () => void;
}) => {
  const colors = useNextRoundColors();
  const open = useOpenItem();
  const bookmarked = useProgress((s) => s.bookmarks.includes(item.id));
  const hasNote = useProgress((s) => !!s.notes[item.id]);
  const missed = useProgress((s) => isMissed(s.attempts[item.id]));
  const title = plainTitle(item);

  return (
    <Card onPress={() => open(item)} accessibilityLabel={title}>
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-1">
          <Text weight="semibold" numberOfLines={2}>
            {title}
          </Text>
          <View className="flex-row flex-wrap items-center gap-2">
            <Text size="xs" variant="muted">
              {ITEM_KIND_LABELS[item.kind]} · {TOPIC_LABELS[item.topic]} ·{' '}
              {LEVEL_LABELS[item.level]}
            </Text>
            {missed && (
              <Text
                size="xs"
                weight="semibold"
                style={{ color: colors.danger }}
              >
                Missed
              </Text>
            )}
            {bookmarked && (
              <View accessible accessibilityLabel="Bookmarked">
                <IconSymbol
                  name="bookmark.fill"
                  color={colors.primary}
                  size={14}
                />
              </View>
            )}
            {hasNote && (
              <View accessible accessibilityLabel="Has your note">
                <IconSymbol name="note.text" color={colors.warning} size={14} />
              </View>
            )}
          </View>
        </View>
        {onRemove && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${title}`}
            hitSlop={12}
            onPress={onRemove}
          >
            <IconSymbol name="xmark" color={colors.muted} size={20} />
          </Pressable>
        )}
      </View>
    </Card>
  );
};
