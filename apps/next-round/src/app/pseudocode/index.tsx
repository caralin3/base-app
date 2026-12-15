import {
  Button,
  IconSymbol,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { bundledContentRepository } from '@/lib/content/repository';
import { useProgress } from '@/lib/progress/use-progress';
import {
  assignModes,
  pickPseudocodeSet,
  PSEUDO_MODE_DESCRIPTIONS,
  PSEUDO_MODE_LABELS,
  PSEUDO_MODES,
  type PseudoModeChoice,
} from '@/lib/pseudocode/drill';
import { useSession } from '@/lib/session/session-store';
import { useNow } from '@/lib/session/use-now';
import { levelIndex } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const CHOICES: PseudoModeChoice[] = ['mixed', ...PSEUDO_MODES];

export default function PseudocodeSetupScreen() {
  const router = useRouter();
  const colors = useNextRoundColors();
  const srs = useProgress((s) => s.srs);
  const startSession = useSession((s) => s.start);
  const now = useNow(60_000);
  const [choice, setChoice] = useState<PseudoModeChoice>('mixed');

  const items = bundledContentRepository
    .pseudocode()
    .sort(
      (a, b) =>
        levelIndex(a.level) - levelIndex(b.level) ||
        a.name.localeCompare(b.name)
    );
  const due = items.filter((i) => srs[i.id] && srs[i.id].due <= now).length;

  const start = (itemIds: string[]) => {
    if (!itemIds.length) return;
    startSession({
      mode: 'pseudocode',
      title: 'Pseudocode',
      origin: 'pseudocode',
      itemIds,
      modes: assignModes(itemIds, choice),
    });
    router.push('/session/pseudocode');
  };

  return (
    <Screen headerProps={{ title: 'Pseudocode drills' }}>
      <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
        <Text size="sm" weight="semibold" variant="muted">
          Drill
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {CHOICES.map((c) => (
            <Chip
              key={c}
              label={PSEUDO_MODE_LABELS[c]}
              selected={choice === c}
              onPress={() => setChoice(c)}
            />
          ))}
        </View>
        <Text size="sm" variant="muted">
          {PSEUDO_MODE_DESCRIPTIONS[choice]}
        </Text>
        <Button
          label={due ? `Start drill · ${due} due` : 'Start drill'}
          disabled={!items.length}
          onPress={() =>
            start(
              pickPseudocodeSet(
                items,
                useProgress.getState().srs,
                Date.now()
              ).map((i) => i.id)
            )
          }
        />

        <Text size="sm" weight="semibold" variant="muted" className="pt-2">
          Or practice one
        </Text>
        {items.map((item) => {
          const card = srs[item.id];
          const status = !card
            ? 'New'
            : card.due <= now
              ? 'Due for review'
              : 'Practiced';
          return (
            <Card
              key={item.id}
              accessibilityLabel={`${item.name}, ${status}`}
              onPress={() => start([item.id])}
            >
              <View className="flex-row items-center gap-3">
                <View className="flex-1 gap-2">
                  <Text weight="bold">{item.name}</Text>
                  <View className="flex-row flex-wrap items-center gap-2">
                    <TopicBadge topic={item.topic} />
                    <LevelBadge level={item.level} />
                    <Text
                      size="xs"
                      weight="semibold"
                      style={{
                        color:
                          status === 'Due for review'
                            ? colors.warning
                            : colors.muted,
                      }}
                    >
                      {status}
                    </Text>
                  </View>
                </View>
                <IconSymbol
                  name="chevron.right"
                  color={colors.muted}
                  size={20}
                />
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
