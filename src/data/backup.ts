import { z } from 'zod';
import { fromKey, toKey } from '@/domain/dates';
import { CATEGORIES, type Snapshot } from '@/domain/types';

const date = z.string().refine((s) => /^\d{4}-\d\d-\d\d$/.test(s) && toKey(fromKey(s)) === s);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const weekdays = z
  .array(z.number().int().min(1).max(7))
  .min(1)
  .refine((d) => new Set(d).size === d.length);

const schema = z.object({
  app: z.literal('DailyFlow'),
  backupVersion: z.literal(1),
  exportedAt: z.string(),
  data: z
    .object({
      profile: z.object({
        name: z.string().min(1),
        avatar: z.string().startsWith('data:image/').nullable(),
      }),
      settings: z.object({
        language: z.enum(['es', 'en']),
        theme: z.enum(['system', 'dark', 'light']),
        notifications: z.boolean(),
      }),
      activities: z.array(
        z
          .object({
            id: z.string().min(1),
            title: z.string().min(1),
            description: z.string(),
            category: z.enum(CATEGORIES),
            color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
            weekdays,
            startTime: time,
            endTime: time,
            startDate: date,
            endDate: date.nullable(),
            reminder: z.number().int().min(0).max(1440).nullable(),
            active: z.boolean(),
            deletedAt: z.string().nullable(),
            createdAt: z.string(),
            updatedAt: z.string(),
          })
          .refine((a) => a.endTime > a.startTime),
      ),
      versions: z.array(
        z.object({
          activityId: z.string(),
          from: date,
          to: date.nullable(),
          weekdays,
          startTime: time,
          endTime: time,
        }),
      ),
      completions: z.array(
        z.object({
          activityId: z.string(),
          date,
          status: z.enum(['completed', 'skipped']),
          markedAt: z.string(),
        }),
      ),
    })
    .refine((d) => {
      const ids = new Set(d.activities.map((a) => a.id));
      return [...d.versions, ...d.completions].every((x) => ids.has(x.activityId));
    }),
});

export const serialize = (data: Snapshot) =>
  JSON.stringify({
    app: 'DailyFlow',
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    data,
  });

/** Devuelve null si el archivo está dañado o no es un respaldo compatible. */
export function parse(text: string): { exportedAt: string; data: Snapshot } | null {
  try {
    const result = schema.safeParse(JSON.parse(text));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
