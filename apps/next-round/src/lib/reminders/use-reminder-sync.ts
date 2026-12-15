import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useProgress } from '@/lib/progress/use-progress';

import { remindersSupported, scheduleReminders } from './notifications';
import { planReminders } from './plan';

/** Waits for answers to settle before rescheduling during a session. */
const SYNC_DELAY_MS = 3000;

/**
 * Keeps the scheduled reminders in step with progress: due counts, the
 * interview countdown, and whether today's goal is met. Mounted once, at the
 * root.
 */
export const useReminderSync = () => {
  const hydrated = useProgress((s) => s.hydrated);
  const reminder = useProgress((s) => s.prefs.reminder);
  const interviewDate = useProgress((s) => s.prefs.interviewDate);
  const dailyGoal = useProgress((s) => s.prefs.dailyGoal);
  const srs = useProgress((s) => s.srs);
  const activity = useProgress((s) => s.activity);
  // Bumped each time the app comes to the foreground.
  const [opened, setOpened] = useState(0);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setOpened((n) => n + 1);
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!hydrated || !remindersSupported) return;
    const id = setTimeout(() => {
      const { prefs, srs: cards, activity: days } = useProgress.getState();
      scheduleReminders(
        planReminders({ now: Date.now(), prefs, srs: cards, activity: days })
      ).catch((e: unknown) => console.warn('Could not schedule reminders', e));
    }, SYNC_DELAY_MS);
    return () => clearTimeout(id);
  }, [hydrated, reminder, interviewDate, dailyGoal, srs, activity, opened]);
};
