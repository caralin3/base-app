import { IconSymbol, Pressable, Text, View } from '@base-app/ui';
import { useRouter } from 'expo-router';

import { bundledContentRepository } from '@/lib/content/repository';
import { conceptsForItem } from '@/lib/library/concepts';
import type { PracticeItem } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const SHOWN = 2;

/**
 * "Learn the concept" links for an item's tags that have a note. Inside a
 * session the note opens without practice buttons, so the session isn't
 * replaced.
 */
export const ConceptLinks = ({
  item,
  inSession = false,
}: {
  item: PracticeItem;
  inSession?: boolean;
}) => {
  const router = useRouter();
  const colors = useNextRoundColors();
  const notes = conceptsForItem(item, bundledContentRepository.index).slice(
    0,
    SHOWN
  );
  if (!notes.length) return null;

  return (
    <View className="gap-1">
      {notes.map((note) => (
        <Pressable
          key={note.id}
          accessibilityRole="link"
          accessibilityLabel={`Learn the concept: ${note.title}`}
          onPress={() =>
            router.push({
              pathname: '/concept/[tag]',
              params: {
                tag: note.tag,
                ...(inSession ? { inSession: '1' } : {}),
              },
            })
          }
          className="flex-row items-center gap-2 py-1"
        >
          <IconSymbol name="book" color={colors.primary} size={18} />
          <Text size="sm" variant="muted" className="flex-1">
            Learn the concept:{' '}
            <Text size="sm" weight="semibold" variant="accent">
              {note.title}
            </Text>
          </Text>
        </Pressable>
      ))}
    </View>
  );
};
