import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** `value` va de 0 a 1. */
export function ProgressRing({
  value,
  size,
  children,
}: {
  value: number;
  size: number;
  children: ReactNode;
}) {
  const theme = useTheme();
  const stroke = size / 11;
  const radius = (size - stroke) / 2;
  const length = 2 * Math.PI * radius;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(value, { duration: 600 });
  }, [progress, value]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.value),
  }));
  const circle = { cx: size / 2, cy: size / 2, r: radius, strokeWidth: stroke, fill: 'none' };

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={styles.start}>
        <Defs>
          <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={theme.accent} />
            <Stop offset="1" stopColor={theme.primary} />
          </LinearGradient>
        </Defs>
        <Circle {...circle} stroke={theme.track} />
        {value > 0 && (
          <AnimatedCircle
            {...circle}
            stroke="url(#ring)"
            strokeLinecap="round"
            strokeDasharray={length}
            animatedProps={animatedProps}
          />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  start: { transform: [{ rotate: '-90deg' }] },
  center: { alignItems: 'center', justifyContent: 'center' },
});
