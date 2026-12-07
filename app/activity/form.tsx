import Ionicons from '@expo/vector-icons/Ionicons';
import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { CATEGORY_ICONS } from '@/components/ActivityCard';
import { Field, PickerRow, TextField } from '@/components/fields';
import { AppText, Button, Chip, GlassCard, Header, Row, Screen } from '@/components/ui';
import { addDays, fromKey, toKey, toTime, weekday } from '@/domain/dates';
import { validate } from '@/domain/planner';
import { type ActivityInput, CATEGORIES, REMINDERS } from '@/domain/types';
import { fill, useLanguage, useT, weekdayLetters, weekdayNames } from '@/i18n';
import { requestPermission } from '@/services/notifications';
import { useStore } from '@/store';
import { ACTIVITY_COLORS, useTheme } from '@/theme';

const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];

export default function ActivityForm() {
  const theme = useTheme();
  const t = useT();
  const language = useLanguage();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { activities, today, settings, saveActivity } = useStore();
  const existing = activities.find((a) => a.id === id);
  const [newId] = useState(() => randomUUID());
  const saving = useRef(false);
  const [form, setForm] = useState<ActivityInput>(
    () =>
      existing ?? {
        title: '',
        description: '',
        category: 'study',
        color: ACTIVITY_COLORS[0] ?? '#8B7CFF',
        weekdays: [weekday(today)],
        startTime: '15:00',
        endTime: '16:00',
        startDate: today,
        endDate: null,
        reminder: 10,
      },
  );
  const [showError, setShowError] = useState(false);
  const error = validate(form);
  const set = (change: Partial<ActivityInput>) => setForm((f) => ({ ...f, ...change }));

  const toggleDay = (d: number) =>
    set({
      weekdays: ALL_DAYS.filter((x) =>
        x === d ? !form.weekdays.includes(d) : form.weekdays.includes(x),
      ),
    });

  // Al mover el inicio se conserva la duración, sin pasar de medianoche.
  const setStart = (date: Date) => {
    const startTime = toTime(date);
    const length =
      fromKey(today, form.endTime).getTime() - fromKey(today, form.startTime).getTime();
    const end = new Date(date.getTime() + Math.max(length, 0));
    set({ startTime, endTime: toKey(end) === toKey(date) ? toTime(end) : '23:59' });
  };

  const save = async () => {
    if (error) return setShowError(true);
    if (saving.current) return;
    saving.current = true;
    try {
      const wantsReminder = form.reminder !== null && settings.notifications;
      const allowed = !wantsReminder || (await requestPermission());
      saveActivity(existing?.id ?? newId, form);
      router.back();
      if (!allowed && existing?.reminder !== form.reminder) Alert.alert(t.profile.denied);
    } catch (e) {
      console.warn(e);
      saving.current = false;
      Alert.alert(t.common.error);
    }
  };

  // Una actividad que ya empezó conserva su fecha inicial.
  const started = existing && existing.startDate <= today;

  return (
    <Screen kind="modal">
      <Header title={existing ? t.form.edit : t.form.create} icon="close" />
      <GlassCard style={styles.card}>
        <TextField
          label={t.form.name}
          placeholder={t.form.namePlaceholder}
          value={form.title}
          onChangeText={(title) => set({ title })}
          maxLength={60}
        />
        <TextField
          label={t.form.description}
          value={form.description}
          onChangeText={(description) => set({ description })}
          maxLength={300}
          multiline
        />
      </GlassCard>

      <GlassCard style={styles.card}>
        <Field label={t.form.days}>
          <View style={styles.days}>
            {ALL_DAYS.map((d) => {
              const selected = form.weekdays.includes(d);
              return (
                <Pressable
                  key={d}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={weekdayNames[language][d - 1]}
                  onPress={() => toggleDay(d)}
                  style={[styles.day, { backgroundColor: selected ? theme.primary : theme.track }]}
                >
                  <AppText
                    variant="strong"
                    maxFontSizeMultiplier={1.1}
                    color={selected ? theme.onPrimary : theme.text}
                  >
                    {weekdayLetters[language][d - 1]}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </Field>
        <Field label={t.form.schedule}>
          <PickerRow
            label={t.form.from}
            mode="time"
            value={fromKey(today, form.startTime)}
            onChange={setStart}
          />
          <PickerRow
            label={t.form.to}
            mode="time"
            value={fromKey(today, form.endTime)}
            onChange={(d) => set({ endTime: toTime(d) })}
          />
        </Field>
        {!started && (
          <PickerRow
            label={t.form.startDate}
            mode="date"
            value={fromKey(form.startDate)}
            minimumDate={fromKey(today, '00:00')}
            onChange={(d) => set({ startDate: toKey(d) })}
          />
        )}
        <Row>
          <AppText style={styles.flex}>{t.form.hasEnd}</AppText>
          <Switch
            accessibilityLabel={t.form.hasEnd}
            value={form.endDate !== null}
            trackColor={{ true: theme.primary }}
            onValueChange={(on) =>
              set({
                endDate: on ? addDays(form.startDate > today ? form.startDate : today, 30) : null,
              })
            }
          />
        </Row>
        {form.endDate && (
          <PickerRow
            label={t.form.endDate}
            mode="date"
            value={fromKey(form.endDate)}
            minimumDate={fromKey(form.startDate > today ? form.startDate : today, '00:00')}
            onChange={(d) => set({ endDate: toKey(d) })}
          />
        )}
      </GlassCard>

      <GlassCard style={styles.card}>
        <Field label={t.form.reminder}>
          <View style={styles.wrap}>
            {[null, ...REMINDERS].map((n) => (
              <Chip
                key={String(n)}
                label={
                  n === null ? t.form.none : n === 0 ? t.form.atStart : fill(t.form.minutes, { n })
                }
                selected={form.reminder === n}
                onPress={() => set({ reminder: n })}
              />
            ))}
          </View>
        </Field>
        <Field label={t.form.category}>
          <View style={styles.wrap}>
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                label={t.categories[c]}
                icon={CATEGORY_ICONS[c]}
                selected={form.category === c}
                onPress={() => set({ category: c })}
              />
            ))}
          </View>
        </Field>
        <Field label={t.form.color}>
          <View style={styles.days}>
            {ACTIVITY_COLORS.map((color, i) => (
              <Pressable
                key={color}
                accessibilityRole="radio"
                accessibilityState={{ selected: form.color === color }}
                accessibilityLabel={`${t.form.color} ${i + 1}`}
                hitSlop={6}
                onPress={() => set({ color })}
                style={[styles.color, { backgroundColor: color }]}
              >
                {form.color === color && <Ionicons name="checkmark" size={18} color="#0B1020" />}
              </Pressable>
            ))}
          </View>
        </Field>
      </GlassCard>

      {showError && error && (
        <AppText color={theme.danger} style={styles.center} accessibilityRole="alert">
          {t.errors[error]}
        </AppText>
      )}
      <Button label={t.common.save} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  card: { gap: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  color: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
