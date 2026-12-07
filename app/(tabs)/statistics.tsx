import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ConsistencyMap, DayBars } from '@/components/charts';
import {
  AppText,
  DateNav,
  EmptyState,
  GlassCard,
  type IconName,
  Row,
  Screen,
  Segmented,
} from '@/components/ui';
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
import { countDays, fill, formatDate, useLanguage, useT } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

type Period = 'week' | 'month';

/** Días de la semana o el mes que está a `offset` periodos de hoy. */
function periodDays(period: Period, today: DateKey, offset: number) {
  if (period === 'month') {
    const start = monthStart(today, offset);
    return daysBetween(start, monthEnd(start));
  }
  const start = addDays(weekStart(today), 7 * offset);
  return daysBetween(start, addDays(start, 6));
}

const percent = (value: number) => Math.round(value * 100);

export default function Statistics() {
  const theme = useTheme();
  const t = useT();
  const language = useLanguage();
  const { planner, today } = useStore();
  const [period, setPeriod] = useState<Period>('week');
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<DateKey | null>(null);

  const go = (newPeriod: Period, newOffset: number) => {
    setPeriod(newPeriod);
    setOffset(Math.min(0, newOffset));
    setSelected(null);
  };

  const streak = planner.streak(today);
  const days = periodDays(period, today, offset);
  const total = planner.sum(days, today);
  const value = rate(total);
  // Un periodo en curso se compara con los mismos días transcurridos del anterior.
  const elapsed = offset === 0 ? days.filter((d) => d <= today).length : days.length;
  const previousDays = periodDays(period, today, offset - 1);
  const previous = rate(
    planner.sum(offset === 0 ? previousDays.slice(0, elapsed) : previousDays, today),
  );
  const change = value === null || previous === null ? null : percent(value) - percent(previous);

  const short = (d: DateKey) =>
    formatDate(fromKey(d), language, { day: 'numeric', month: 'short' });
  const label =
    period === 'month'
      ? formatDate(fromKey(days[0] ?? today), language, { month: 'long', year: 'numeric' })
      : `${short(days[0] ?? today)} - ${short(days[6] ?? today)}`;
  const selectedStats = selected ? planner.stats(selected) : null;

  const tile = (icon: IconName, color: string, n: number, text: string) => (
    <View style={styles.flex}>
      <GlassCard style={styles.tile}>
        <Ionicons name={icon} size={26} color={color} />
        <AppText style={styles.number}>{countDays(n, t)}</AppText>
        <AppText variant="small" muted>
          {text}
        </AppText>
      </GlassCard>
    </View>
  );

  return (
    <Screen kind="tabs">
      <AppText variant="title">{t.stats.title}</AppText>
      <Row>
        {tile('flame', theme.warning, streak.current, t.stats.streak)}
        {tile('trophy', theme.accent, streak.best, t.stats.best)}
      </Row>

      <Segmented
        value={period}
        onChange={(p) => go(p, 0)}
        options={[
          { value: 'week', label: t.stats.week },
          { value: 'month', label: t.stats.month },
        ]}
      />
      <DateNav
        label={label}
        onMove={(step) => go(period, offset + step)}
        onToday={offset === 0 ? undefined : () => go(period, 0)}
      />

      {value === null ? (
        <EmptyState icon="stats-chart" title={t.stats.empty} hint={t.stats.emptyHint} />
      ) : (
        <>
          <GlassCard>
            <AppText style={styles.hero}>{percent(value)}%</AppText>
            <AppText>{fill(t.stats.completed, { a: total.completed, b: total.total })}</AppText>
            <AppText variant="small" muted>
              {change === null
                ? t.stats.noCompare
                : fill(t.stats.change, { n: change > 0 ? `+${change}` : change })}
            </AppText>
          </GlassCard>

          <GlassCard>
            <AppText variant="heading">{t.stats.byDay}</AppText>
            <AppText variant="small" muted>
              {selected && selectedStats
                ? `${formatDate(fromKey(selected), language, { weekday: 'long', day: 'numeric' })}: ${
                    selectedStats.total === 0
                      ? t.stats.noActivities
                      : fill(t.stats.completed, {
                          a: selectedStats.completed,
                          b: selectedStats.total,
                        })
                  }`
                : t.stats.tapBar}
            </AppText>
            <DayBars dates={days} selected={selected} onSelect={setSelected} />
          </GlassCard>

          <GlassCard>
            <AppText variant="heading">{t.stats.ranking}</AppText>
            {planner
              .ranking(days, today)
              .slice(0, 5)
              .map(({ activity, total: all, completed }) => (
                <View key={activity.id} style={styles.rank}>
                  <Row>
                    <AppText style={styles.flex} numberOfLines={1}>
                      {activity.title}
                    </AppText>
                    <AppText variant="small" muted>
                      {completed}/{all} · {percent(completed / all)}%
                    </AppText>
                  </Row>
                  <View style={[styles.track, { backgroundColor: theme.track }]}>
                    <View
                      style={{
                        width: `${(completed / all) * 100}%`,
                        height: '100%',
                        borderRadius: 4,
                        backgroundColor: theme.primary,
                      }}
                    />
                  </View>
                </View>
              ))}
          </GlassCard>
        </>
      )}

      <GlassCard>
        <AppText variant="heading">{t.stats.consistency}</AppText>
        <AppText variant="small" muted>
          {t.stats.consistencyHint}
        </AppText>
        <ConsistencyMap />
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tile: { gap: 4 },
  number: { fontSize: 26, fontWeight: '800' },
  hero: { fontSize: 48, fontWeight: '800', letterSpacing: -1 },
  rank: { gap: 6 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
});
