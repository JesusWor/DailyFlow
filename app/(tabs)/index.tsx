import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ActivityCard } from '@/components/ActivityCard';
import { ProgressRing } from '@/components/ProgressRing';
import { AppText, Avatar, Button, EmptyState, GlassCard, Row, Screen } from '@/components/ui';
import { addDays, fromKey, weekStart } from '@/domain/dates';
import { rate } from '@/domain/planner';
import { countDays, fill, formatDate, useLanguage, useT, weekdayLetters } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

export default function Home() {
  const theme = useTheme();
  const t = useT();
  const language = useLanguage();
  const { profile, planner, today } = useStore();

  const occurrences = planner.on(today);
  const stats = planner.stats(today);
  const value = rate(stats) ?? 0;
  const { current } = planner.streak(today);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.home.morning : hour < 19 ? t.home.afternoon : t.home.evening;
  const monday = weekStart(today);

  return (
    <Screen kind="tabs">
      <Row>
        <View style={styles.flex}>
          <AppText muted>
            {formatDate(fromKey(today), language, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </AppText>
          <AppText variant="title" numberOfLines={2}>
            {greeting}, {profile?.name}
          </AppText>
        </View>
        <Avatar uri={profile?.avatar ?? null} name={profile?.name ?? ''} size={54} />
      </Row>

      <GlassCard style={styles.summary}>
        <ProgressRing value={value} size={118}>
          <AppText style={styles.percent}>{Math.round(value * 100)}%</AppText>
        </ProgressRing>
        <View style={styles.summaryText}>
          <AppText variant="heading">{t.home.progress}</AppText>
          <AppText muted>
            {stats.total === 0
              ? t.home.empty
              : value === 1
                ? t.home.allDone
                : fill(t.stats.completed, { a: stats.completed, b: stats.total })}
          </AppText>
          <Row style={styles.streak}>
            <Ionicons name="flame" size={20} color={theme.warning} />
            <AppText variant="strong">{countDays(current, t)}</AppText>
            <AppText variant="small" muted style={styles.flex} numberOfLines={1}>
              {t.stats.streak}
            </AppText>
          </Row>
        </View>
      </GlassCard>

      <GlassCard>
        <AppText variant="small" muted>
          {t.home.week}
        </AppText>
        <View style={styles.week}>
          {weekdayLetters[language].map((letter, i) => {
            const d = addDays(monday, i);
            const done = d <= today && planner.isProductive(d);
            return (
              <View key={d} style={styles.day}>
                <View
                  style={[
                    styles.dot,
                    { borderColor: d === today ? theme.primary : 'transparent' },
                    { backgroundColor: done ? theme.success : theme.track },
                  ]}
                >
                  {done && <Ionicons name="checkmark" size={16} color={theme.onPrimary} />}
                </View>
                <AppText variant="small" muted={d !== today}>
                  {letter}
                </AppText>
              </View>
            );
          })}
        </View>
      </GlassCard>

      {occurrences.length > 0 ? (
        <>
          <AppText variant="heading">{t.home.today}</AppText>
          {occurrences.map((o) => (
            <ActivityCard key={o.activity.id} occurrence={o} />
          ))}
        </>
      ) : (
        <EmptyState icon="leaf" title={t.home.empty} hint={t.home.emptyHint}>
          <Button
            icon="add"
            label={t.activities.add}
            onPress={() => router.push('/activity/form')}
          />
        </EmptyState>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  summaryText: { flex: 1, gap: 6 },
  percent: { fontSize: 26, fontWeight: '800' },
  streak: { gap: 6 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 6 },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
