import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import { CategoryIcon } from '@/components/ActivityCard';
import { AppText, Button, EmptyState, GlassCard, Header, Row, Screen } from '@/components/ui';
import { fromKey } from '@/domain/dates';
import type { Status } from '@/domain/types';
import { fill, formatDate, useLanguage, useT, weekdayNames } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';

const HISTORY = 30;

export default function ActivityDetail() {
  const theme = useTheme();
  const t = useT();
  const language = useLanguage();
  const params = useLocalSearchParams<{ id: string; date?: string }>();
  const { activities, planner, today, setStatus, setActive, deleteActivity } = useStore();
  const activity = activities.find((a) => a.id === params.id);

  if (!activity) {
    return (
      <Screen kind="stack">
        <Header title="" />
        <EmptyState icon="alert-circle" title={t.common.error} />
      </Screen>
    );
  }

  const { id } = activity;
  const date = params.date ?? today;
  const occurrence = planner.on(date).find((o) => o.activity.id === id);
  const history = planner.history(id, today, HISTORY);
  const completed = history.filter((o) => o.status === 'completed').length;
  const day = (d: string) =>
    formatDate(fromKey(d), language, { weekday: 'long', day: 'numeric', month: 'short' });

  const toggle = (status: Status) =>
    occurrence && setStatus(id, date, occurrence.status === status ? 'pending' : status);

  const confirmDelete = () =>
    Alert.alert(t.detail.deleteTitle, t.detail.deleteText, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.common.delete,
        style: 'destructive',
        onPress: () => {
          deleteActivity(id);
          router.back();
        },
      },
    ]);

  const statusIcon = {
    completed: { name: 'checkmark-circle', color: theme.success },
    skipped: { name: 'remove-circle', color: theme.warning },
    pending: { name: 'ellipse-outline', color: theme.muted },
  } as const;

  return (
    <Screen kind="stack">
      <Header title={activity.title} />
      <GlassCard>
        <Row>
          <CategoryIcon category={activity.category} color={activity.color} />
          <View style={styles.flex}>
            <AppText variant="heading">{activity.title}</AppText>
            <AppText variant="small" muted>
              {t.categories[activity.category]}
            </AppText>
          </View>
        </Row>
        {activity.description !== '' && <AppText>{activity.description}</AppText>}
        <AppText muted>
          {activity.startTime} - {activity.endTime} ·{' '}
          {activity.weekdays.length === 7
            ? t.form.everyDay
            : activity.weekdays.map((d) => weekdayNames[language][d - 1]).join(', ')}
        </AppText>
      </GlassCard>

      {occurrence && date <= today && (
        <GlassCard>
          <AppText variant="strong">
            {day(date)} · {t.status[occurrence.status]}
          </AppText>
          <Row>
            <Button
              style={styles.flex}
              icon="checkmark"
              kind={occurrence.status === 'completed' ? 'secondary' : 'primary'}
              label={occurrence.status === 'completed' ? t.detail.undo : t.detail.complete}
              onPress={() => toggle('completed')}
            />
            <Button
              style={styles.flex}
              kind="secondary"
              label={occurrence.status === 'skipped' ? t.detail.undo : t.detail.skip}
              onPress={() => toggle('skipped')}
            />
          </Row>
        </GlassCard>
      )}

      {!activity.deletedAt && (
        <>
          <Row>
            <Button
              style={styles.flex}
              kind="secondary"
              icon="create-outline"
              label={t.common.edit}
              onPress={() => router.push({ pathname: '/activity/form', params: { id } })}
            />
            <Button
              style={styles.flex}
              kind="secondary"
              icon={activity.active ? 'pause' : 'play'}
              label={activity.active ? t.activities.pause : t.activities.resume}
              onPress={() => setActive(id, !activity.active)}
            />
          </Row>
          <Button
            kind="danger"
            icon="trash-outline"
            label={t.common.delete}
            onPress={confirmDelete}
          />
        </>
      )}

      <GlassCard>
        <AppText variant="heading">{t.detail.history}</AppText>
        {history.length === 0 ? (
          <AppText muted>{t.detail.noHistory}</AppText>
        ) : (
          <AppText muted>
            {t.detail.compliance}: {Math.round((completed / history.length) * 100)}% ·{' '}
            {fill(t.detail.last, { n: history.length })}
          </AppText>
        )}
        {history.map((o) => (
          <Row key={o.date}>
            <Ionicons {...statusIcon[o.status]} size={22} />
            <AppText style={styles.flex}>{day(o.date)}</AppText>
            <AppText variant="small" muted>
              {o.status === 'pending' && o.date < today ? t.detail.missed : t.status[o.status]}
            </AppText>
          </Row>
        ))}
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
