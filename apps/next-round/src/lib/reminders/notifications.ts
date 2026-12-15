import { AndroidImportance } from 'expo-notifications';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { PlannedReminder } from './plan';

const CHANNEL_ID = 'daily-review';

/** Local notifications aren't available on web. */
export const remindersSupported = Platform.OS !== 'web';

/** Android 13+ asks for permission only once a channel exists. */
const ensureChannel = async () => {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Daily review reminders',
    importance: AndroidImportance.DEFAULT,
  });
};

export type PermissionResult = 'granted' | 'denied' | 'blocked';

/**
 * Asks for permission to notify, if needed. `blocked` means the system won't
 * ask again, so the user has to allow it in the device settings.
 */
export const requestReminderPermission =
  async (): Promise<PermissionResult> => {
    if (!remindersSupported) return 'blocked';
    await ensureChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return 'granted';
    if (!current.canAskAgain) return 'blocked';
    const next = await Notifications.requestPermissionsAsync();
    if (next.granted) return 'granted';
    return next.canAskAgain ? 'denied' : 'blocked';
  };

/**
 * Replaces every scheduled reminder with `reminders`. With no permission,
 * it only clears them.
 */
export const scheduleReminders = async (reminders: PlannedReminder[]) => {
  if (!remindersSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!reminders.length) return;
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;
  await ensureChannel();
  for (const r of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: r.at,
        channelId: CHANNEL_ID,
      },
    });
  }
};
