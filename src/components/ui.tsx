import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  type TextProps,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useT } from '@/i18n';
import { useTheme } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

const VARIANTS = {
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  heading: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 16 },
  strong: { fontSize: 16, fontWeight: '600' },
  small: { fontSize: 13 },
} as const;

interface AppTextProps extends TextProps {
  variant?: keyof typeof VARIANTS;
  muted?: boolean;
  color?: string;
}

export function AppText({ variant = 'body', muted, color, style, ...props }: AppTextProps) {
  const theme = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      style={[VARIANTS[variant], { color: color ?? (muted ? theme.muted : theme.text) }, style]}
      {...props}
    />
  );
}

function Background() {
  const theme = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={theme.background} style={StyleSheet.absoluteFill} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="a" cx="0%" cy="8%" r="75%">
            <Stop offset="0" stopColor={theme.glowA} stopOpacity={0.5} />
            <Stop offset="1" stopColor={theme.glowA} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="b" cx="100%" cy="62%" r="70%">
            <Stop offset="0" stopColor={theme.glowB} stopOpacity={0.32} />
            <Stop offset="1" stopColor={theme.glowB} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#a)" />
        <Rect width="100%" height="100%" fill="url(#b)" />
      </Svg>
    </View>
  );
}

/** `tabs` deja espacio para la barra inferior; `modal` ya viene por debajo de la barra de estado. */
export function Screen({
  children,
  kind,
}: {
  children: ReactNode;
  kind: 'tabs' | 'stack' | 'modal';
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.flex}>
      <Background />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.screen,
          {
            paddingTop: kind === 'modal' ? 20 : insets.top + 12,
            paddingBottom: insets.bottom + (kind === 'tabs' ? 88 : 24),
          },
        ]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

export function GlassCard({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { borderColor: theme.border }]}>
      <BlurView
        intensity={theme.dark ? 28 : 45}
        tint={theme.dark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.cardContent, { backgroundColor: theme.glass }, style]}>{children}</View>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  kind?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, icon, kind = 'primary', disabled, style }: ButtonProps) {
  const theme = useTheme();
  const primary = kind === 'primary';
  const color = primary ? theme.onPrimary : kind === 'danger' ? theme.danger : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: primary ? theme.primary : theme.glass,
          borderColor: primary ? theme.primary : theme.border,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={color} />}
      <AppText variant="strong" color={color} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  filled?: boolean;
}

export function IconButton({ icon, label, onPress, filled }: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: filled ? theme.primary : theme.glass,
          borderColor: filled ? theme.primary : theme.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={22} color={filled ? theme.onPrimary : theme.text} />
    </Pressable>
  );
}

/** Encabezado de las pantallas que se abren encima de las pestañas. */
export function Header({ title, icon = 'chevron-back' }: { title: string; icon?: IconName }) {
  const t = useT();
  return (
    <Row>
      <IconButton
        icon={icon}
        label={icon === 'close' ? t.common.close : t.common.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
      <AppText variant="heading" style={styles.flex} numberOfLines={1}>
        {title}
      </AppText>
    </Row>
  );
}

interface SegmentedProps<T> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string | number | null>({
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  const theme = useTheme();
  return (
    <View style={[styles.segmented, { backgroundColor: theme.track }]}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, selected && { backgroundColor: theme.primary }]}
          >
            <AppText
              variant="small"
              color={selected ? theme.onPrimary : theme.text}
              style={selected && styles.bold}
              numberOfLines={1}
            >
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  label,
  icon,
  color,
  selected,
  onPress,
}: {
  label: string;
  icon?: IconName;
  color?: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const ink = selected ? theme.onPrimary : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? (color ?? theme.primary) : theme.track,
        },
      ]}
    >
      {icon && <Ionicons name={icon} size={16} color={ink} />}
      <AppText variant="small" color={ink}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function DateNav({
  label,
  onMove,
  onToday,
}: {
  label: string;
  onMove: (step: 1 | -1) => void;
  onToday?: () => void;
}) {
  const t = useT();
  return (
    <Row>
      <IconButton icon="chevron-back" label={t.common.previous} onPress={() => onMove(-1)} />
      <Pressable
        style={styles.flex}
        onPress={onToday}
        disabled={!onToday}
        accessibilityRole="button"
      >
        <AppText variant="strong" style={styles.center} numberOfLines={1}>
          {label}
        </AppText>
        {onToday && (
          <AppText variant="small" muted style={styles.center}>
            {t.common.today}
          </AppText>
        )}
      </Pressable>
      <IconButton icon="chevron-forward" label={t.common.next} onPress={() => onMove(1)} />
    </Row>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
  children,
}: {
  icon: IconName;
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <GlassCard style={styles.empty}>
      <Ionicons name={icon} size={40} color={theme.primary} />
      <AppText variant="heading" style={styles.center}>
        {title}
      </AppText>
      {hint && (
        <AppText muted style={styles.center}>
          {hint}
        </AppText>
      )}
      {children}
    </GlassCard>
  );
}

export function Avatar({ uri, name, size }: { uri: string | null; name: string; size: number }) {
  const theme = useTheme();
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={shape} accessibilityIgnoresInvertColors />;
  return (
    <LinearGradient colors={[theme.primary, theme.accent]} style={[shape, styles.avatar]}>
      {name.trim() ? (
        <Text style={[styles.initial, { fontSize: size * 0.42, color: theme.onPrimary }]}>
          {name.trim().charAt(0).toUpperCase()}
        </Text>
      ) : (
        <Ionicons name="camera" size={size * 0.36} color={theme.onPrimary} />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  bold: { fontWeight: '700' },
  screen: { paddingHorizontal: 20, gap: 16, flexGrow: 1 },
  card: { borderRadius: 24, borderWidth: 1, overflow: 'hidden' },
  cardContent: { padding: 18, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  button: {
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmented: { flexDirection: 'row', borderRadius: 16, padding: 4 },
  segment: {
    flex: 1,
    minHeight: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  empty: { alignItems: 'center', paddingVertical: 32 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  initial: { fontWeight: '800' },
});
