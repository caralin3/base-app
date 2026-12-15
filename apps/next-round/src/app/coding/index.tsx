import { IconSymbol, Screen, ScrollView, Text, View } from '@base-app/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import {
  PracticeFilter,
  type PracticeFilterValue,
} from '@/components/practice-filter';
import { bundledContentRepository } from '@/lib/content/repository';
import { areaLabel, itemMatchesArea, parseArea } from '@/lib/progress/areas';
import { useProgress } from '@/lib/progress/use-progress';
import { levelIndex } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

export default function CodingListScreen() {
  const router = useRouter();
  const colors = useNextRoundColors();
  const topics = useProgress((s) => s.prefs.topics);
  const coding = useProgress((s) => s.coding);
  const drafts = useProgress((s) => s.codingDrafts);
  const params = useLocalSearchParams<{ area?: string }>();
  const [area, setArea] = useState(
    params.area && parseArea(params.area) ? params.area : undefined
  );
  const [filter, setFilter] = useState<PracticeFilterValue>({ topics });

  const problems = bundledContentRepository
    .problems()
    .filter((p) =>
      area
        ? itemMatchesArea(p, area)
        : filter.topics.includes(p.topic) &&
          (!filter.level || p.level === filter.level)
    )
    .sort(
      (a, b) =>
        levelIndex(a.level) - levelIndex(b.level) ||
        a.title.localeCompare(b.title)
    );
  const solved = problems.filter((p) => coding[p.id]?.solved).length;

  return (
    <Screen headerProps={{ title: 'Coding problems' }}>
      <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
        {area ? (
          <View className="flex-row flex-wrap items-center gap-2">
            <Text size="sm" variant="muted">
              Showing problems for
            </Text>
            <Chip
              label={`${areaLabel(area)}  ✕`}
              selected
              onPress={() => setArea(undefined)}
            />
          </View>
        ) : (
          <PracticeFilter
            value={filter}
            onChange={setFilter}
            mixLabel="All levels"
            showCaption={false}
          />
        )}
        <Text size="sm" variant="muted">
          {problems.length
            ? `${solved} of ${problems.length} solved`
            : 'No problems match these filters yet. Try another topic or level.'}
        </Text>
        {problems.map((p) => {
          const record = coding[p.id];
          const started = !!drafts[p.id] || !!record;
          const status = record?.solved
            ? 'Solved'
            : started
              ? 'In progress'
              : undefined;
          return (
            <Card
              key={p.id}
              accessibilityLabel={`${p.title}${status ? `, ${status}` : ''}`}
              onPress={() =>
                router.push({ pathname: '/coding/[id]', params: { id: p.id } })
              }
            >
              <View className="flex-row items-center gap-3">
                <View className="flex-1 gap-2">
                  <Text weight="bold">{p.title}</Text>
                  <View className="flex-row flex-wrap gap-2">
                    <TopicBadge topic={p.topic} />
                    <LevelBadge level={p.level} />
                    {!!status && (
                      <Text
                        size="xs"
                        weight="semibold"
                        style={{
                          color: record?.solved ? colors.success : colors.muted,
                        }}
                      >
                        {status}
                      </Text>
                    )}
                  </View>
                </View>
                {record?.solved ? (
                  <IconSymbol
                    name="checkmark.circle.fill"
                    color={colors.success}
                    size={24}
                  />
                ) : (
                  <IconSymbol
                    name="chevron.right"
                    color={colors.muted}
                    size={20}
                  />
                )}
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
