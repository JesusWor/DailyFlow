import type { DateKey } from './dates';

export type Status = 'pending' | 'completed' | 'skipped';

export const CATEGORIES = ['study', 'work', 'health', 'home', 'personal', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

export const REMINDERS = [0, 5, 10, 15] as const;

export interface Schedule {
  /** Lunes = 1 ... domingo = 7, ordenados. */
  weekdays: number[];
  startTime: string;
  endTime: string;
  startDate: DateKey;
  endDate: DateKey | null;
}

export interface ActivityInput extends Schedule {
  title: string;
  description: string;
  category: Category;
  color: string;
  /** Minutos de anticipación; null = sin recordatorio. */
  reminder: number | null;
}

export interface Activity extends ActivityInput {
  id: string;
  active: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Horario que rigió entre dos fechas, ambas incluidas. Es la base del historial. */
export interface Version {
  activityId: string;
  from: DateKey;
  to: DateKey | null;
  weekdays: number[];
  startTime: string;
  endTime: string;
}

export interface Completion {
  activityId: string;
  date: DateKey;
  status: 'completed' | 'skipped';
  markedAt: string;
}

export interface Profile {
  name: string;
  /** Imagen JPEG pequeña como data URI. */
  avatar: string | null;
}

export interface Settings {
  language: 'es' | 'en';
  theme: 'system' | 'dark' | 'light';
  notifications: boolean;
}

export interface Snapshot {
  profile: Profile | null;
  settings: Settings;
  activities: Activity[];
  versions: Version[];
  completions: Completion[];
}

export interface Occurrence {
  activity: Activity;
  date: DateKey;
  startTime: string;
  endTime: string;
  status: Status;
}
