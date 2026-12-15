import { Button, Screen, ScrollView, Text, View } from '@base-app/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { TopicBadge } from '@/components/badges';
import { Card } from '@/components/card';
import { percent, StatusPill } from '@/components/focus/area-row';
import { ItemRow } from '@/components/library/item-row';
import { Blocks, InlineText } from '@/components/rich-text';
import { useLaunchers } from '@/components/session/use-launchers';
import { getTag, tagLabel } from '@/content/tags';
import { bundledContentRepository } from '@/lib/content/repository';
import { conceptItems } from '@/lib/library/concepts';
import { tagArea } from '@/lib/progress/areas';
import { computeAreaStats } from '@/lib/progress/focus-areas';
import { areaItemCounts } from '@/lib/progress/overview';
import { useProgress } from '@/lib/progress/use-progress';
import { useNow } from '@/lib/session/use-now';

const RELATED_SHOWN = 8;

/**
 * A concept note: the idea behind a subtopic, its key points, and ways to
 * practice it. Opened from a session (`inSession`), it leaves out anything
 * that would start a new session.
 */
export default function ConceptScreen() {
  const router = useRouter();
  const launch = useLaunchers();
  const { tag, inSession } = useLocalSearchParams<{
    tag: string;
    inSession?: string;
  }>();
  const attempts = useProgress((s) => s.attempts);
  const prefs = useProgress((s) => s.prefs);
  const toggleFocusPin = useProgress((s) => s.toggleFocusPin);
  const now = useNow(60_000);

  const content = bundledContentRepository.index;
  const note = tag ? bundledContentRepository.getNote(tag) : undefined;

  if (!tag || !note) {
    return (
      <Screen headerProps={{ title: 'Concept' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">There’s no note for this concept yet.</Text>
          <Button label="Back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const area = tagArea(tag);
  const topic = getTag(tag)?.topic;
  const stat = computeAreaStats(attempts, content, {
    now,
    pins: prefs.focusPins,
  }).find((s) => s.id === area);
  const counts = areaItemCounts(content, area);
  const pinned = prefs.focusPins.includes(area);
  const related = conceptItems(note, content).slice(0, RELATED_SHOWN);
  const canStart = inSession !== '1';

  const drillable = counts.mcq + counts.flashcard + counts.pseudocode > 0;
  const deckable =
    counts.flashcard + (prefs.cardsIncludeQuestions ? counts.mcq : 0) > 0;

  return (
    <Screen headerProps={{ title: tagLabel(tag) }}>
      <ScrollView contentContainerClassName="gap-5 p-4 pb-10">
        <View className="gap-2">
          {topic && <TopicBadge topic={topic} />}
          <Text size="2xl" weight="bold">
            {note.title}
          </Text>
        </View>

        <Blocks blocks={note.body} />

        <Card className="gap-2">
          <Text weight="bold">Key points</Text>
          {note.keyPoints.map((point) => (
            <View key={point} className="flex-row gap-2">
              <Text>•</Text>
              <InlineText className="flex-1" text={point} />
            </View>
          ))}
        </Card>

        <Card className="gap-2">
          <Text weight="bold">How you’re doing</Text>
          <View className="flex-row flex-wrap items-center gap-2">
            <StatusPill status={stat?.status ?? 'new'} />
            {stat && stat.attempts > 0 && (
              <Text size="sm" variant="muted">
                {stat.status !== 'new' ? `${percent(stat.accuracy)} · ` : ''}
                {stat.attempts} {stat.attempts === 1 ? 'answer' : 'answers'}
              </Text>
            )}
          </View>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Button
                size="sm"
                variant="outline"
                label={pinned ? 'Unpin' : 'Pin to focus'}
                onPress={() => toggleFocusPin(area)}
              />
            </View>
            {canStart && (
              <View className="flex-1">
                <Button
                  size="sm"
                  variant="outline"
                  label="Details"
                  onPress={() => launch.area(area)}
                />
              </View>
            )}
          </View>
        </Card>

        {canStart ? (
          <View className="gap-2">
            {drillable && (
              <Button
                label="Practice this concept"
                onPress={() => launch.focus([area])}
              />
            )}
            {deckable && (
              <Button
                variant="outline"
                label="Flashcards"
                onPress={() => launch.deck([area])}
              />
            )}
            {counts.coding > 0 && (
              <Button
                variant="outline"
                label={`Coding problems (${counts.coding})`}
                onPress={() =>
                  router.push({ pathname: '/coding', params: { area } })
                }
              />
            )}
          </View>
        ) : (
          <Button label="Back to the session" onPress={() => router.back()} />
        )}

        {canStart && related.length > 0 && (
          <View className="gap-2">
            <Text weight="bold">Items on this concept</Text>
            {related.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
