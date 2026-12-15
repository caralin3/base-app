import { Button, IconSymbol, Input, Pressable, Text, View } from '@base-app/ui';
import { useState } from 'react';

import { useProgress } from '@/lib/progress/use-progress';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

export const NOTE_MAX_LENGTH = 1000;

/**
 * The user's own note on an item: shown with the explanation each time the
 * item comes up, and searchable in the Library.
 */
export const NoteField = ({ itemId }: { itemId: string }) => {
  const colors = useNextRoundColors();
  const note = useProgress((s) => s.notes[itemId]);
  const setNote = useProgress((s) => s.setNote);
  const [draft, setDraft] = useState<string>();
  const editing = draft !== undefined;

  const save = () => {
    setNote(itemId, draft ?? '');
    setDraft(undefined);
  };

  if (editing) {
    return (
      <View className="gap-2">
        <Text weight="semibold">My note</Text>
        <Input
          multiline
          autoFocus
          value={draft}
          onChangeText={setDraft}
          maxLength={NOTE_MAX_LENGTH}
          placeholder="What to remember next time"
          accessibilityLabel="My note"
          textAlignVertical="top"
          style={{ minHeight: 96 }}
        />
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Button label="Save note" onPress={save} />
          </View>
          <View className="flex-1">
            <Button
              variant="outline"
              label="Cancel"
              onPress={() => setDraft(undefined)}
            />
          </View>
        </View>
        {!!note && (
          <Button
            variant="ghost"
            label="Delete note"
            onPress={() => {
              setNote(itemId, '');
              setDraft(undefined);
            }}
          />
        )}
      </View>
    );
  }

  if (note) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`My note: ${note.text}. Edit`}
        onPress={() => setDraft(note.text)}
        className="bg-warning-soft dark:bg-warning-soft-dark gap-1 rounded-2xl p-4"
      >
        <View className="flex-row items-center gap-2">
          <IconSymbol name="note.text" color={colors.warning} size={18} />
          <Text weight="semibold" className="flex-1">
            My note
          </Text>
          <IconSymbol name="pencil" color={colors.muted} size={18} />
        </View>
        <Text>{note.text}</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => setDraft('')}
      className="flex-row items-center gap-2 self-start py-1"
    >
      <IconSymbol name="note.text" color={colors.primary} size={18} />
      <Text size="sm" weight="semibold" variant="accent">
        Add a note
      </Text>
    </Pressable>
  );
};
