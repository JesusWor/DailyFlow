import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ActivityCard } from '@/components/ActivityCard';
import { AppText, DateNav, EmptyState, GlassCard, Screen, Segmented } from '@/components/ui';
import {
  addDays,
  type DateKey,
  daysBetween,
  fromKey,
  monthEnd,
  monthStart,
  weekStart,
} from '@/domain/dates';
import { rate } from '@/domain/planner';
import { formatDate, useLanguage, useT, weekdayLetters } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

type Mode = 'month' | 'week' | 'day';

export default function Calendar() {
  const theme = useTheme();
  const t = useT();
  const language = useLanguage();
  const { planner, today } = useStore();
  const [mode, setMode] = useState<Mode>('month');
  const [selected, setSelected] = useState(today);

  const month = monthStart(selected);
  const days =
    mode === 'month'
      ? daysBetween(weekStart(month), addDays(weekStart(monthEnd(month)), 6))
      : daysBetween(weekStart(selected), addDays(weekStart(selected), 6));
  const occurrences = planner.on(selected);
  const dayLabel = formatDate(fromKey(selected), language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const move = (step: 1 | -1) => {
    if (mode !== 'month') return setSelected(addDays(selected, mode === 'week' ? 7 * step : step));
    const target = monthStart(selected, step);
    setSelected(target === monthStart(today) ? today : target);
  };

  const cell = (d: DateKey) => {
    const stats = planner.stats(d);
    const value = d <= today ? (rate(stats) ?? 0) : 0;
    const isSelected = d === selected;
    return (
      <Pressable
        key={d}
        accessibilityRole="button"
        accessibilityLabel={`${formatDate(fromKey(d), language, { day: 'numeric', month: 'long' })}, ${stats.completed}/${stats.total}`}
        accessibilityState={{ selected: isSelected }}
        onPress={() => setSelected(d)}
        style={styles.cell}
      >
        <View
          style={[
            styles.number,
            { borderColor: d === today ? theme.primary : 'transparent' },
            isSelected && { backgroundColor: theme.primary },
          ]}
        >
          <AppText
            maxFontSizeMultiplier={1.2}
            muted={mode === 'month' && monthStart(d) !== month}
            color={isSelected ? theme.onPrimary : undefined}
            style={d === today && styles.bold}
          >
            {fromKey(d).getDate()}
          </AppText>
        </View>
        <View style={[styles.bar, stats.total > 0 && { backgroundColor: `${theme.muted}66` }]}>
          {value > 0 && (
            <View
              style={{
                width: `${value * 100}%`,
                height: '100%',
                backgroundColor: value === 1 ? theme.success : theme.accent,
              }}
            />
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <Screen kind="tabs">
      <AppText variant="title">{t.calendar.title}</AppText>
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'month', label: t.calendar.month },
          { value: 'week', label: t.calendar.week },
          { value: 'day', label: t.calendar.day },
        ]}
      />
      <DateNav
        label={
          mode === 'day'
            ? dayLabel
            : formatDate(fromKey(selected), language, { month: 'long', year: 'numeric' })
        }
        onMove={move}
        onToday={selected === today ? undefined : () => setSelected(today)}
      />
      {mode !== 'day' && (
        <GlassCard style={styles.grid}>
          {weekdayLetters[language].map((letter, i) => (
            <AppText key={i} variant="small" muted style={styles.letter}>
              {letter}
            </AppText>
          ))}
          {days.map(cell)}
        </GlassCard>
      )}
      {mode !== 'day' && <AppText variant="heading">{dayLabel}</AppText>}
      {occurrences.length === 0 && <EmptyState icon="calendar-clear" title={t.calendar.empty} />}
      {occurrences.map((o) => (
        <ActivityCard key={o.activity.id} occurrence={o} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '800' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 0,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  letter: { width: `${100 / 7}%`, textAlign: 'center', marginBottom: 4 },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4, gap: 4 },
  number: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: { width: 20, height: 4, borderRadius: 2, overflow: 'hidden' },
});
