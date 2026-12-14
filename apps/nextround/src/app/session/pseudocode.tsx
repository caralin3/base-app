import { Button, Screen, ScrollView, Text, View } from '@base-app/ui';
import { useRouter } from 'expo-router';

import { Card } from '@/components/card';
import { DrillStep } from '@/components/pseudocode/drill-step';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import { useProgress } from '@/lib/progress/use-progress';
import { recordDrillSession, summarizeDrill } from '@/lib/session/finish';
import { useSession } from '@/lib/session/session-store';

export default function PseudocodeScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);

  const leave = () => {
    useSession.getState().clear();
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  if (!active || active.mode !== 'pseudocode') {
    return (
      <Screen headerProps={{ title: 'Pseudocode' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">This drill has ended.</Text>
          <Button label="Back to practice" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  if (active.index >= active.itemIds.length) {
    const summary = summarizeDrill(active);
    return (
      <Screen headerProps={{ title: active.title }}>
        <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
          <Card className="items-center gap-1 py-6">
            <Text size="sm" variant="muted">
              Drill complete
            </Text>
            <Text size="3xl" weight="bold">
              {summary.perfect} / {summary.total}
            </Text>
            <Text variant="muted" className="text-center">
              {summary.total === 1 ? 'algorithm' : 'algorithms'} done without a
              slip
            </Text>
          </Card>
          <Text size="sm" variant="muted">
            Each algorithm is scheduled like a flashcard: the ones you missed
            come back sooner.
          </Text>
          <Button label="Done" onPress={leave} />
        </ScrollView>
      </Screen>
    );
  }

  const id = active.itemIds[active.index];
  const item = bundledContentRepository.getById(id);
  if (item?.kind !== 'pseudocode') return null;
  const bookmarked = bookmarks.includes(id);

  return (
    <Screen
      headerProps={{
        title: active.title,
        right: [
          {
            icon: { name: bookmarked ? 'bookmark.fill' : 'bookmark' },
            onPress: () => toggleBookmark(id),
          },
        ],
      }}
    >
      <SessionProgress index={active.index} total={active.itemIds.length} />
      <DrillStep
        key={`${active.index}-${id}`}
        item={item}
        mode={active.modes?.[id] ?? 'recognize'}
        nextLabel={
          active.index === active.itemIds.length - 1 ? 'Finish' : 'Next'
        }
        onNext={next}
      />
    </Screen>
  );
}

const next = () => {
  const { active, goTo } = useSession.getState();
  if (!active) return;
  if (active.index === active.itemIds.length - 1) recordDrillSession(active);
  goTo(active.index + 1);
};
