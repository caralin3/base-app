import { Button, Screen, Text, View } from '@base-app/ui';
import { useRouter } from 'expo-router';

import { QuizStep } from '@/components/session/quiz-step';
import { SessionProgress } from '@/components/session-progress';
import { bundledContentRepository } from '@/lib/content/repository';
import { useProgress } from '@/lib/progress/use-progress';
import { finishActiveSession } from '@/lib/session/finish';
import { useSession } from '@/lib/session/session-store';

export default function QuizScreen() {
  const router = useRouter();
  const active = useSession((s) => s.active);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);

  const itemId = active?.itemIds[active.index];
  const item = itemId ? bundledContentRepository.getById(itemId) : undefined;

  if (!active || !item || item.kind !== 'mcq') {
    return <NoSession onBack={() => router.back()} />;
  }

  const bookmarked = bookmarks.includes(item.id);
  const isLast = active.index === active.itemIds.length - 1;

  const next = () => {
    if (isLast) {
      finishActiveSession(active);
      router.replace('/session/results');
    } else {
      useSession.getState().goTo(active.index + 1);
    }
  };

  return (
    <Screen
      headerProps={{
        title: active.title,
        right: [
          {
            icon: { name: bookmarked ? 'bookmark.fill' : 'bookmark' },
            onPress: () => toggleBookmark(item.id),
          },
        ],
      }}
    >
      <SessionProgress index={active.index} total={active.itemIds.length} />
      {/* Keyed by item so each question starts with fresh state. */}
      <QuizStep
        key={item.id}
        question={item}
        nextLabel={isLast ? 'See results' : 'Next'}
        onNext={next}
      />
    </Screen>
  );
}

const NoSession = ({ onBack }: { onBack: () => void }) => (
  <Screen headerProps={{ title: 'Quiz' }}>
    <View className="gap-4 p-4">
      <Text variant="muted">This session has ended.</Text>
      <Button label="Back to practice" onPress={onBack} />
    </View>
  </Screen>
);
