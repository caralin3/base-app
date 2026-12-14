import { DateTimeInput, Text } from '@base-app/ui';
import { Alert, Linking } from 'react-native';

import { Field, SwitchRow } from '@/components/form-fields';
import { REVIEW_ONLY_DAYS } from '@/lib/progress/study-plan';
import { useProgress } from '@/lib/progress/use-progress';
import {
  remindersSupported,
  requestReminderPermission,
} from '@/lib/reminders/notifications';
import { parseTime } from '@/lib/reminders/plan';
import { useNow } from '@/lib/session/use-now';

/** Any fixed day works: only the time of a time-only value is used. */
const TIME_DAY = '2000-01-01';

export const InterviewDateField = () => {
  const interviewDate = useProgress((s) => s.prefs.interviewDate);
  const updatePrefs = useProgress((s) => s.updatePrefs);
  const now = useNow(60_000);
  return (
    <Field
      label="Interview date"
      hint={`Optional. Builds a day-by-day study plan; the last ${REVIEW_ONLY_DAYS} days are for review.`}
    >
      <DateTimeInput
        mode="date"
        value={interviewDate ?? ''}
        minimumDate={new Date(now)}
        placeholder="Not set"
        onChange={(v) => updatePrefs({ interviewDate: v || undefined })}
      />
    </Field>
  );
};

export const ReminderField = () => {
  const reminder = useProgress((s) => s.prefs.reminder);
  const updatePrefs = useProgress((s) => s.updatePrefs);

  const setReminder = (patch: Partial<typeof reminder>) =>
    updatePrefs({
      reminder: { ...useProgress.getState().prefs.reminder, ...patch },
    });

  const toggle = async (on: boolean) => {
    if (!on) {
      setReminder({ enabled: false });
      return;
    }
    const permission = await requestReminderPermission();
    if (permission === 'granted') {
      setReminder({ enabled: true });
      return;
    }
    Alert.alert(
      'Notifications are off',
      permission === 'blocked'
        ? 'To get reminders, allow notifications for NextRound in your device settings.'
        : 'Reminders need permission to send notifications.',
      permission === 'blocked'
        ? [
            { text: 'Not now', style: 'cancel' },
            { text: 'Open settings', onPress: () => Linking.openSettings() },
          ]
        : [{ text: 'OK' }]
    );
  };

  if (!remindersSupported) {
    return (
      <Text size="sm" variant="muted">
        Daily reminders are available in the iOS and Android apps.
      </Text>
    );
  }

  return (
    <>
      <SwitchRow
        label="Daily review reminder"
        hint="A notification with the cards due and the days to your interview. Skipped once you meet the day’s goal."
        checked={reminder.enabled}
        onChange={(on) => void toggle(on)}
      />
      {reminder.enabled && (
        <Field label="Remind me at">
          <DateTimeInput
            mode="time"
            required
            value={`${TIME_DAY}T${reminder.time}`}
            onChange={(v) => {
              const time = v.slice(11, 16);
              if (parseTime(time)) setReminder({ time });
            }}
          />
        </Field>
      )}
    </>
  );
};
