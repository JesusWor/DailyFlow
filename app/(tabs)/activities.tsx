import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { CategoryIcon } from '@/components/ActivityCard';
import { AppText, Button, EmptyState, GlassCard, IconButton, Row, Screen } from '@/components/ui';
import type { Activity } from '@/domain/types';
import { useLanguage, useT, weekdayNames } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

function ActivityRow({ activity: a }: { activity: Activity }) {
  const theme = useTheme();
  const t = useT();
  const names = weekdayNames[useLanguage()];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/activity/[id]', params: { id: a.id } })}
      style={!a.active && styles.paused}
    >
      <GlassCard style={styles.card}>
        <CategoryIcon category={a.category} color={a.color} />
        <View style={styles.flex}>
          <AppText variant="strong" numberOfLines={2}>
            {a.title}
          </AppText>
          <AppText variant="small" muted>
            {a.startTime} - {a.endTime}
          </AppText>
          <AppText variant="small" muted>
            {a.weekdays.length === 7
              ? t.form.everyDay
              : a.weekdays.map((d) => names[d - 1]).join(', ')}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={18} color={theme.muted} />
      </GlassCard>
    </Pressable>
  );
}

export default function Activities() {
  const t = useT();
  const activities = useStore((s) => s.activities).filter((a) => !a.deletedAt);
  const paused = activities.filter((a) => !a.active);
  const create = () => router.push('/activity/form');

  return (
    <Screen kind="tabs">
      <Row>
        <AppText variant="title" style={styles.flex}>
          {t.activities.title}
        </AppText>
        <IconButton icon="add" label={t.activities.add} onPress={create} filled />
      </Row>
      {activities.length === 0 && (
        <EmptyState icon="calendar" title={t.activities.empty} hint={t.activities.emptyHint}>
          <Button icon="add" label={t.activities.add} onPress={create} />
        </EmptyState>
      )}
      {activities
        .filter((a) => a.active)
        .map((a) => (
          <ActivityRow key={a.id} activity={a} />
        ))}
      {paused.length > 0 && <AppText variant="heading">{t.activities.paused}</AppText>}
      {paused.map((a) => (
        <ActivityRow key={a.id} activity={a} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  paused: { opacity: 0.6 },
});
