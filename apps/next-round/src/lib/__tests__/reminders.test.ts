import { countdownLabel } from '@/lib/progress/study-plan';
import type { SrsCard } from '@/lib/progress/types';
import {
  parseTime,
  planReminders,
  REMINDER_DAYS,
  reminderText,
} from '@/lib/reminders/plan';
import { planRoundSize, PLAN_ROUND_MAX } from '@/lib/session/mixed';
import { addDays, DAY_MS, dayKey } from '@/lib/utils/dates';

import { NOW, progressWith } from './fixtures';

const cardDue = (due: number): SrsCard => ({
  ease: 2.5,
  interval: 1,
  due,
  reps: 1,
  lapses: 0,
  createdAt: NOW - DAY_MS,
});

const reminderOn = (time = '19:00') => ({ enabled: true, time });

describe('parseTime', () => {
  it('reads HH:mm and rejects anything else', () => {
    expect(parseTime('07:30')).toEqual({ hour: 7, minute: 30 });
    expect(parseTime('7:05')).toEqual({ hour: 7, minute: 5 });
    expect(parseTime('24:00')).toBeUndefined();
    expect(parseTime('12:60')).toBeUndefined();
    expect(parseTime('noon')).toBeUndefined();
  });
});

describe('reminder text', () => {
  it('names the cards due and the days to the interview', () => {
    expect(reminderText({ due: 12, daysLeft: 5 }).body).toBe(
      '12 cards due · 5 days to your interview'
    );
    expect(reminderText({ due: 1 }).body).toBe('1 card due');
    expect(reminderText({ due: 0, daysLeft: 1 }).body).toBe(
      'Interview tomorrow'
    );
  });

  it('has a fallback with nothing due and no interview', () => {
    expect(reminderText({ due: 0 }).body).toMatch(/streak/);
  });

  it('changes the title on interview day', () => {
    const text = reminderText({ due: 3, daysLeft: 0 });
    expect(text.title).toBe('Interview day');
    expect(text.body).toMatch(/^3 cards due · /);
  });
});

describe('planned reminders', () => {
  it('schedules nothing when reminders are off', () => {
    expect(planReminders({ now: NOW, ...progressWith() })).toEqual([]);
  });

  it('schedules one a day at the reminder time, starting today', () => {
    // NOW is noon, so today's 19:00 is still ahead.
    const list = planReminders({
      now: NOW,
      ...progressWith({ prefs: { reminder: reminderOn() } }),
    });
    expect(list).toHaveLength(REMINDER_DAYS);
    const first = new Date(list[0].at);
    expect(dayKey(first)).toBe(dayKey(NOW));
    expect([first.getHours(), first.getMinutes()]).toEqual([19, 0]);
    expect(dayKey(list[1].at)).toBe(addDays(dayKey(NOW), 1));
  });

  it('starts tomorrow when today’s time has passed', () => {
    const list = planReminders({
      now: NOW,
      ...progressWith({ prefs: { reminder: reminderOn('08:00') } }),
    });
    expect(dayKey(list[0].at)).toBe(addDays(dayKey(NOW), 1));
    expect(list).toHaveLength(REMINDER_DAYS - 1);
  });

  it('skips today once the daily goal is met', () => {
    const list = planReminders({
      now: NOW,
      ...progressWith({
        prefs: { reminder: reminderOn(), dailyGoal: 5 },
        activity: {
          [dayKey(NOW)]: {
            mcq: 5,
            flashcard: 0,
            coding: 0,
            pseudocode: 0,
            total: 5,
          },
        },
      }),
    });
    expect(dayKey(list[0].at)).toBe(addDays(dayKey(NOW), 1));
  });

  it('counts the cards due by each reminder and the days left', () => {
    const list = planReminders({
      now: NOW,
      ...progressWith({
        prefs: {
          reminder: reminderOn(),
          interviewDate: addDays(dayKey(NOW), 3),
        },
        srs: {
          a: cardDue(NOW - DAY_MS),
          b: cardDue(NOW + DAY_MS),
          c: cardDue(NOW + 10 * DAY_MS),
        },
      }),
    });
    expect(list[0].body).toBe('1 card due · 3 days to your interview');
    expect(list[1].body).toBe('2 cards due · 2 days to your interview');
    expect(list[2].body).toBe('2 cards due · Interview tomorrow');
    expect(list[3].title).toBe('Interview day');
    // After the interview, the countdown drops out.
    expect(list[4].body).toBe('2 cards due');
  });

  it('ignores a malformed time', () => {
    expect(
      planReminders({
        now: NOW,
        ...progressWith({ prefs: { reminder: reminderOn('late') } }),
      })
    ).toEqual([]);
  });
});

describe('study plan wording and rounds', () => {
  it('labels the countdown', () => {
    expect(countdownLabel(0)).toBe('Interview today');
    expect(countdownLabel(1)).toBe('Interview tomorrow');
    expect(countdownLabel(9)).toBe('9 days to your interview');
  });

  const zero = { mcq: 0, flashcard: 0, coding: 0, pseudocode: 0 };

  it('sizes a plan round to what is left, ignoring coding', () => {
    expect(
      planRoundSize(
        { mcq: 8, flashcard: 6, coding: 2, pseudocode: 1 },
        { ...zero, mcq: 3 },
        5
      )
    ).toBe(12);
  });

  it('plays at least the daily goal and at most a full round', () => {
    expect(planRoundSize({ ...zero, mcq: 2 }, zero, 5)).toBe(5);
    expect(planRoundSize({ ...zero, mcq: 20, flashcard: 30 }, zero, 5)).toBe(
      PLAN_ROUND_MAX
    );
  });
});
