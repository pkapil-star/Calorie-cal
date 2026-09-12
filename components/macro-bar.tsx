import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { Colors, Radii } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Durations, Ease } from '@/constants/motion';

interface MacroBarProps {
  label: string;
  current: number;
  goal: number;
  color: string;
  unit?: string;
  delay?: number;
}

export function MacroBar({ label, current, goal, color, unit = 'g', delay = 0 }: MacroBarProps) {
  const colors = Colors[useColorScheme()];
  const ratio = goal > 0 ? current / goal : 0;
  const pct = Math.round(ratio * 100);

  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withDelay(
      delay,
      withTiming(Math.min(ratio, 1), { duration: Durations.slow, easing: Ease.out })
    );
  }, [ratio, delay, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.values, { color: colors.textSecondary }]}>
          {Math.round(current)}g / {goal}
          {unit}
        </Text>
        <Text style={[styles.pct, { color }]}>{pct}%</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.track }]}>
        <Animated.View style={[styles.fill, { backgroundColor: color }, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: 14 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  dot: { width: 7, height: 7, borderRadius: Radii.pill, marginRight: 8 },
  label: { flex: 1, fontSize: 13, fontWeight: '600' },
  values: { fontSize: 12.5, marginRight: 8 },
  pct: { fontSize: 12.5, fontWeight: '700', minWidth: 34, textAlign: 'right' },
  track: { height: 7, borderRadius: Radii.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: Radii.pill },
});
