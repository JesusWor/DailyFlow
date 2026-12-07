import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Category, Occurrence } from '@/domain/types';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';
import { AppText, GlassCard, type IconName } from './ui';

export const CATEGORY_ICONS: Record<Category, IconName> = {
  study: 'book',
  work: 'briefcase',
  health: 'barbell',
  home: 'home',
  personal: 'person',
  other: 'sparkles',
};

export function CategoryIcon({ category, color }: { category: Category; color: string }) {
  return (
    <View style={[styles.icon, { backgroundColor: `${color}33` }]}>
      <Ionicons name={CATEGORY_ICONS[category]} size={20} color={color} />
    </View>
  );
}

export function ActivityCard({ occurrence: o }: { occurrence: Occurrence }) {
  const theme = useTheme();
  const t = useT();
  const today = useStore((s) => s.today);
  const setStatus = useStore((s) => s.setStatus);
  const done = o.status === 'completed';
  const { id, title, category, color } = o.activity;

  return (
    <GlassCard style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${o.startTime} - ${o.endTime}, ${t.status[o.status]}`}
        style={styles.info}
        onPress={() => router.push({ pathname: '/activity/[id]', params: { id, date: o.date } })}
      >
        <CategoryIcon category={category} color={color} />
        <View style={styles.text}>
          <AppText
            variant="strong"
            muted={o.status !== 'pending'}
            numberOfLines={2}
            style={done && styles.done}
          >
            {title}
          </AppText>
          <AppText variant="small" muted>
            {o.startTime} - {o.endTime}
            {o.status === 'skipped' && ` · ${t.status.skipped}`}
          </AppText>
        </View>
      </Pressable>
      {o.date <= today && (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done }}
          accessibilityLabel={`${t.detail.complete}: ${title}`}
          hitSlop={8}
          onPress={() => setStatus(id, o.date, done ? 'pending' : 'completed')}
          style={[
            styles.check,
            { borderColor: done ? theme.success : theme.muted },
            done && { backgroundColor: theme.success },
          ]}
        >
          {done && <Ionicons name="checkmark" size={20} color={theme.onPrimary} />}
        </Pressable>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  info: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  done: { textDecorationLine: 'line-through' },
  icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  check: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
