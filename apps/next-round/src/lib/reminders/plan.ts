import type { ProgressData } from '@/lib/progress/types';
import { addDays, dayKey, daysUntil, parseDayKey } from '@/lib/utils/dates';

/**
 * Reminders are scheduled one day at a time, so each can say what is due
 * that day. They are rescheduled whenever the app opens or progress changes;
 * after this many days without opening the app, they stop.
 */
export const REMINDER_DAYS = 14;

export type ReminderTime = { hour: number; minute: number };

/** `HH:mm` (24-hour) to hours and minutes, or undefined if malformed. */
export const parseTime = (time: string): ReminderTime | undefined => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) return undefined;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (hour > 23 || minute > 59) return undefined;
  return { hour, minute };
};

export type ReminderText = { title: string; body: string };

/** "12 cards due · 5 days to your interview", for example. */
export const reminderText = ({
  due,
  daysLeft,
}: {
  due: number;
  /** Days to the interview, when one is set and not past. */
  daysLeft?: number;
}): ReminderText => {
  const parts: string[] = [];
  if (due > 0) parts.push(`${due} ${due === 1 ? 'card' : 'cards'} due`);
  if (daysLeft === 1) parts.push('Interview tomorrow');
  else if (daysLeft !== undefined && daysLeft > 1) {
    parts.push(`${daysLeft} days to your interview`);
  }
  if (daysLeft === 0) {
    return {
      title: 'Interview day',
      body: [...parts, 'A short warm-up, then go get it.'].join(' · '),
    };
  }
  return {
    title: 'Time for your daily review',
    body: parts.length
      ? parts.join(' · ')
      : 'A few minutes of practice keeps your streak going.',
  };
};

export type PlannedReminder = ReminderText & { at: number };

/**
 * The reminders to schedule from `now`: one a day at the reminder time for
 * REMINDER_DAYS days. Today's is left out once the daily goal is met.
 */
export const planReminders = ({
  now,
  prefs,
  srs,
  activity,
  days = REMINDER_DAYS,
}: Pick<ProgressData, 'prefs' | 'srs' | 'activity'> & {
  now: number;
  days?: number;
}): PlannedReminder[] => {
  if (!prefs.reminder.enabled) return [];
  const time = parseTime(prefs.reminder.time);
  if (!time) return [];

  const today = dayKey(now);
  const goalMet = (activity[today]?.total ?? 0) >= prefs.dailyGoal;
  const cards = Object.values(srs);
  const reminders: PlannedReminder[] = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(today, i);
    if (i === 0 && goalMet) continue;
    const at = new Date(parseDayKey(day));
    at.setHours(time.hour, time.minute, 0, 0);
    const fireAt = at.getTime();
    if (fireAt <= now) continue;
    const daysLeft = prefs.interviewDate
      ? daysUntil(prefs.interviewDate, fireAt)
      : undefined;
    reminders.push({
      at: fireAt,
      ...reminderText({
        due: cards.filter((c) => c.due <= fireAt).length,
        daysLeft:
          daysLeft !== undefined && daysLeft >= 0 ? daysLeft : undefined,
      }),
    });
  }
  return reminders;
};
