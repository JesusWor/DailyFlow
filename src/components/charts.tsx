import { Pressable, StyleSheet, View } from 'react-native';
import { addDays, type DateKey, fromKey, weekday, weekStart } from '@/domain/dates';
import { rate } from '@/domain/planner';
import { formatDate, useLanguage, useT, weekdayLetters } from '@/i18n';
import { useStore } from '@/store';
import { useTheme } from '@/theme';
import { AppText, Row } from './ui';

const HEIGHT = 130;

/** Cumplimiento diario de 0 a 100 %. Un día sin actividades o futuro no lleva barra. */
export function DayBars({
  dates,
  selected,
  onSelect,
}: {
  dates: DateKey[];
  selected: DateKey | null;
  onSelect: (d: DateKey) => void;
}) {
  const theme = useTheme();
  const language = useLanguage();
  const { planner, today } = useStore();
  const week = dates.length === 7;

  return (
    <View>
      {[100, 50].map((n) => (
        <View
          key={n}
          style={[styles.grid, { top: HEIGHT * (1 - n / 100) + 18 }]}
          pointerEvents="none"
        >
          <View style={[styles.line, { backgroundColor: theme.track }]} />
          <AppText variant="small" muted style={styles.gridLabel}>
            {n}%
          </AppText>
        </View>
      ))}
      <View style={styles.bars}>
        {dates.map((d) => {
          const value = d <= today ? rate(planner.stats(d)) : null;
          const day = fromKey(d).getDate();
          return (
            <Pressable
              key={d}
              accessibilityRole="button"
              accessibilityLabel={`${formatDate(fromKey(d), language, { day: 'numeric', month: 'long' })}: ${value === null ? '-' : `${Math.round(value * 100)}%`}`}
              onPress={() => onSelect(d)}
              style={styles.column}
            >
              <View style={styles.plot}>
                {value !== null && (
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max(3, value * HEIGHT),
                        maxWidth: week ? 22 : undefined,
                        backgroundColor: value === 0 ? theme.muted : theme.primary,
                        opacity: !selected || selected === d ? 1 : 0.45,
                      },
                    ]}
                  />
                )}
              </View>
              <View style={[styles.axis, { backgroundColor: theme.border }]} />
              <View style={styles.label}>
                {(week || day === 1 || day % 5 === 0) && (
                  <AppText
                    variant="small"
                    muted={d !== today}
                    style={styles.labelText}
                    numberOfLines={1}
                  >
                    {week ? weekdayLetters[language][weekday(d) - 1] : day}
                  </AppText>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const WEEKS = 15;

/** Últimas 15 semanas; el tono pleno es un día que cuenta para la racha. */
export function ConsistencyMap() {
  const theme = useTheme();
  const t = useT();
  const language = useLanguage();
  const { planner, today } = useStore();
  const first = addDays(weekStart(today), -7 * (WEEKS - 1));

  const cell = (opacity: number) => (
    <View style={[styles.cell, { backgroundColor: theme.track }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.primary, opacity }]} />
    </View>
  );
  const level = (d: DateKey) => {
    const value = rate(planner.stats(d)) ?? 0;
    return value === 0 ? 0 : planner.isProductive(d) ? 1 : value >= 0.5 ? 0.5 : 0.25;
  };

  return (
    <View style={styles.map}>
      <View style={styles.heat}>
        <View style={styles.heatColumn}>
          {weekdayLetters[language].map((letter, i) => (
            <View key={i} style={styles.cell}>
              <AppText maxFontSizeMultiplier={1} style={styles.tiny} muted>
                {letter}
              </AppText>
            </View>
          ))}
        </View>
        {Array.from({ length: WEEKS }, (_, w) => (
          <View key={w} style={styles.heatColumn}>
            {Array.from({ length: 7 }, (_, i) => {
              const d = addDays(first, w * 7 + i);
              return d > today ? (
                <View key={d} style={styles.cell} />
              ) : (
                <View key={d}>{cell(level(d))}</View>
              );
            })}
          </View>
        ))}
      </View>
      <Row style={styles.legend}>
        <AppText variant="small" muted>
          {t.stats.less}
        </AppText>
        {[0, 0.25, 0.5, 1].map((o) => (
          <View key={o} style={styles.legendCell}>
            {cell(o)}
          </View>
        ))}
        <AppText variant="small" muted>
          {t.stats.more}
        </AppText>
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    height: 0,
  },
  line: { flex: 1, height: 1 },
  gridLabel: { width: 40, textAlign: 'right', fontSize: 11 },
  bars: { flexDirection: 'row', paddingTop: 18, marginRight: 40 },
  column: { flex: 1 },
  plot: { height: HEIGHT, justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 1 },
  bar: { width: '100%', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  axis: { height: 1 },
  label: { height: 22, alignItems: 'center', overflow: 'visible' },
  labelText: { fontSize: 12, marginTop: 4, width: 24, textAlign: 'center' },
  map: { gap: 10 },
  heat: { flexDirection: 'row', gap: 4 },
  heatColumn: { flex: 1, gap: 4 },
  cell: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 4,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tiny: { fontSize: 10 },
  legend: { justifyContent: 'flex-end', gap: 4 },
  legendCell: { width: 14 },
});
