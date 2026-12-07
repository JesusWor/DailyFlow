import * as Notifications from 'expo-notifications';
import type { Planner } from '@/domain/planner';
import { upcomingReminders } from '@/domain/reminders';
import { fill, type Language, strings } from '@/i18n';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function hasPermission() {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function requestPermission() {
  return (await hasPermission()) || (await Notifications.requestPermissionsAsync()).granted;
}

async function reschedule(planner: Planner | null, language: Language) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!planner || !(await hasPermission())) return;
  const t = strings[language].reminder;
  for (const { id, at, occurrence } of upcomingReminders(planner, new Date())) {
    const minutes = occurrence.activity.reminder ?? 0;
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: {
        title: occurrence.activity.title,
        body: `${minutes ? fill(t.soon, { n: minutes }) : t.now} · ${occurrence.startTime} - ${occurrence.endTime}`,
        sound: true,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  }
}

let running = false;
let next: [Planner | null, Language] | null = null;

/** Rehace los avisos. Las llamadas simultáneas se encadenan y solo cuenta la última. */
export async function syncReminders(planner: Planner | null, language: Language) {
  next = [planner, language];
  if (running) return;
  running = true;
  try {
    while (next) {
      const args: [Planner | null, Language] = next;
      next = null;
      await reschedule(...args);
    }
  } catch (error) {
    console.warn('No se pudieron programar los recordatorios', error);
  } finally {
    running = false;
  }
}
