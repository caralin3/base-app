import {
  Button,
  IconSymbol,
  Input,
  Pressable,
  Screen,
  ScrollView,
  SearchInput,
  Text,
  View,
} from '@base-app/ui';
import { useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { FlatList } from 'react-native';

import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { KeyboardScroll } from '@/components/keyboard-scroll';
import { ItemRow } from '@/components/library/item-row';
import { openPlaylistSheet } from '@/components/library/playlist-sheet';
import { SegmentedTabs } from '@/components/segmented-tabs';
import { useLaunchers } from '@/components/session/use-launchers';
import { getTag, tagLabel } from '@/content/tags';
import { bundledContentRepository } from '@/lib/content/repository';
import {
  cleanPlaylistName,
  LIBRARY_SESSION_LENGTH,
  listSession,
  playableItems,
  PLAYLIST_NAME_MAX,
} from '@/lib/library/practice';
import {
  LIBRARY_LIST_LABELS,
  type LibraryList,
  listCounts,
  searchItems,
  searchNotes,
} from '@/lib/library/search';
import { useProgress } from '@/lib/progress/use-progress';
import {
  ITEM_KINDS,
  type ItemKind,
  type Level,
  LEVEL_LABELS,
  LEVELS,
  type Topic,
  TOPIC_LABELS,
  TOPICS,
} from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-nextround-colors';

type Pane = 'browse' | 'concepts' | 'playlists';

const LISTS: LibraryList[] = ['all', 'bookmarks', 'missed', 'notes'];

const KIND_CHIP_LABELS: Record<ItemKind, string> = {
  mcq: 'Questions',
  flashcard: 'Flashcards',
  coding: 'Coding',
  pseudocode: 'Pseudocode',
};

const EMPTY_LIST_TEXT: Record<LibraryList, string> = {
  all: 'Nothing matches. Try fewer words or clear the filters.',
  bookmarks:
    'No bookmarks yet. Tap the bookmark icon on any question, card or problem to keep it here.',
  missed:
    'Nothing missed right now. Items you get wrong show up here until you answer them correctly.',
  notes:
    'No notes yet. Add a note after any answer to remember what tripped you up.',
};

/** Adds or removes a value. */
const toggle = <T,>(values: T[], value: T) =>
  values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];

export default function LibraryScreen() {
  const [pane, setPane] = useState<Pane>('browse');
  const [query, setQuery] = useState('');

  return (
    <Screen headerProps={{ title: 'Library', showBackButton: false }}>
      <SegmentedTabs
        value={pane}
        onChange={setPane}
        options={[
          { value: 'browse', label: 'Browse' },
          { value: 'concepts', label: 'Concepts' },
          { value: 'playlists', label: 'Playlists' },
        ]}
      />
      {pane !== 'playlists' && (
        <View className="flex-row px-4">
          <SearchInput
            autoFocus={false}
            value={query}
            onChangeText={setQuery}
            placeholder={
              pane === 'browse' ? 'Search items and notes' : 'Search concepts'
            }
          />
        </View>
      )}
      {pane === 'browse' && <BrowsePane query={query} />}
      {pane === 'concepts' && <ConceptsPane query={query} />}
      {pane === 'playlists' && <PlaylistsPane />}
    </Screen>
  );
}

const BrowsePane = ({ query }: { query: string }) => {
  const launch = useLaunchers();
  const bookmarks = useProgress((s) => s.bookmarks);
  const notes = useProgress((s) => s.notes);
  const attempts = useProgress((s) => s.attempts);
  const [list, setList] = useState<LibraryList>('all');
  const [kinds, setKinds] = useState<ItemKind[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);

  const content = bundledContentRepository.index;
  const progress = { bookmarks, notes, attempts };
  const counts = listCounts(content, progress);
  const items = searchItems(content, progress, {
    query,
    list,
    kinds,
    topics,
    levels,
  });
  const playable = Math.min(
    playableItems(items).length,
    LIBRARY_SESSION_LENGTH
  );
  const filtered = kinds.length + topics.length + levels.length > 0;

  const practice = () =>
    launch.mixed(
      listSession(items, {
        title: list === 'all' ? 'Library practice' : LIBRARY_LIST_LABELS[list],
        srs: useProgress.getState().srs,
        now: Date.now(),
      })
    );

  const header = (
    <View className="gap-3 pb-3">
      <ChipRow>
        {LISTS.map((l) => (
          <Chip
            key={l}
            label={
              l === 'all'
                ? LIBRARY_LIST_LABELS[l]
                : `${LIBRARY_LIST_LABELS[l]} ${counts[l]}`
            }
            selected={list === l}
            onPress={() => setList(l)}
          />
        ))}
      </ChipRow>
      <ChipRow>
        {ITEM_KINDS.map((k) => (
          <Chip
            key={k}
            label={KIND_CHIP_LABELS[k]}
            selected={kinds.includes(k)}
            onPress={() => setKinds(toggle(kinds, k))}
          />
        ))}
      </ChipRow>
      <ChipRow>
        {TOPICS.map((t) => (
          <Chip
            key={t}
            label={TOPIC_LABELS[t]}
            selected={topics.includes(t)}
            onPress={() => setTopics(toggle(topics, t))}
          />
        ))}
      </ChipRow>
      <ChipRow>
        {LEVELS.map((l) => (
          <Chip
            key={l}
            label={LEVEL_LABELS[l]}
            selected={levels.includes(l)}
            onPress={() => setLevels(toggle(levels, l))}
          />
        ))}
      </ChipRow>
      <View className="flex-row items-center justify-between">
        <Text size="sm" variant="muted">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </Text>
        {filtered && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setKinds([]);
              setTopics([]);
              setLevels([]);
            }}
          >
            <Text size="sm" weight="semibold" variant="accent">
              Clear filters
            </Text>
          </Pressable>
        )}
      </View>
      {items.length > 0 && (list !== 'all' || filtered || !!query) && (
        <View className="flex-row gap-2">
          {playable > 0 && (
            <View className="flex-1">
              <Button
                size="sm"
                label={`Practice ${playable}`}
                onPress={practice}
              />
            </View>
          )}
          <View className="flex-1">
            <Button
              size="sm"
              variant="outline"
              label="Add to playlist"
              onPress={() => openPlaylistSheet(items.map((i) => i.id))}
            />
          </View>
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={(i) => i.id}
      renderItem={({ item }) => <ItemRow item={item} />}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Text variant="muted">
          {query || filtered ? EMPTY_LIST_TEXT.all : EMPTY_LIST_TEXT[list]}
        </Text>
      }
      ItemSeparatorComponent={Separator}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerClassName="p-4 pb-10"
    />
  );
};

const Separator = () => <View className="h-2" />;

const ChipRow = ({ children }: { children: ReactNode }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    keyboardShouldPersistTaps="handled"
  >
    <View className="flex-row gap-2">{children}</View>
  </ScrollView>
);

const ConceptsPane = ({ query }: { query: string }) => {
  const router = useRouter();
  const colors = useNextRoundColors();
  const notes = searchNotes(bundledContentRepository.index.notes, query);
  const byTopic = TOPICS.map((topic) => ({
    topic,
    notes: notes.filter((n) => getTag(n.tag)?.topic === topic),
  })).filter((g) => g.notes.length);

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerClassName="gap-5 p-4 pb-10"
    >
      {byTopic.length === 0 && (
        <Text variant="muted">No concept notes match “{query}”.</Text>
      )}
      {byTopic.map((group) => (
        <View key={group.topic} className="gap-2">
          <Text weight="bold">{TOPIC_LABELS[group.topic]}</Text>
          {group.notes.map((note) => (
            <Card
              key={note.id}
              accessibilityLabel={note.title}
              onPress={() =>
                router.push({
                  pathname: '/concept/[tag]',
                  params: { tag: note.tag },
                })
              }
            >
              <View className="flex-row items-center gap-3">
                <View className="flex-1 gap-1">
                  <Text weight="semibold">{note.title}</Text>
                  <Text size="xs" variant="muted">
                    {tagLabel(note.tag)} · {note.keyPoints.length} key points
                  </Text>
                </View>
                <IconSymbol
                  name="chevron.right"
                  color={colors.muted}
                  size={20}
                />
              </View>
            </Card>
          ))}
        </View>
      ))}
    </ScrollView>
  );
};

const PlaylistsPane = () => {
  const router = useRouter();
  const colors = useNextRoundColors();
  const playlists = useProgress((s) => s.playlists);
  const createPlaylist = useProgress((s) => s.createPlaylist);
  const [name, setName] = useState('');
  const cleanName = cleanPlaylistName(name);

  const create = () => {
    const id = createPlaylist(cleanName);
    setName('');
    router.push({ pathname: '/playlist/[id]', params: { id } });
  };

  return (
    <KeyboardScroll
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-4 p-4 pb-10"
    >
      <View className="gap-2">
        <Text weight="bold">New playlist</Text>
        <Input
          value={name}
          onChangeText={setName}
          placeholder="e.g. System design week"
          accessibilityLabel="New playlist name"
          maxLength={PLAYLIST_NAME_MAX}
          returnKeyType="done"
          onSubmitEditing={() => cleanName && create()}
        />
        <Button
          label="Create playlist"
          disabled={!cleanName}
          onPress={create}
        />
      </View>

      {playlists.length === 0 ? (
        <Text variant="muted">
          Playlists collect questions, cards, problems and pseudocode to
          practice together. Add items from any question with the playlist
          button at the top of the screen.
        </Text>
      ) : (
        <View className="gap-2">
          <Text weight="bold">Your playlists</Text>
          {playlists.map((p) => (
            <Card
              key={p.id}
              accessibilityLabel={`${p.name}, ${p.itemIds.length} items`}
              onPress={() =>
                router.push({
                  pathname: '/playlist/[id]',
                  params: { id: p.id },
                })
              }
            >
              <View className="flex-row items-center gap-3">
                <View className="flex-1 gap-1">
                  <Text weight="semibold">{p.name}</Text>
                  <Text size="xs" variant="muted">
                    {p.itemIds.length}{' '}
                    {p.itemIds.length === 1 ? 'item' : 'items'}
                  </Text>
                </View>
                <IconSymbol
                  name="chevron.right"
                  color={colors.muted}
                  size={20}
                />
              </View>
            </Card>
          ))}
        </View>
      )}
    </KeyboardScroll>
  );
};
