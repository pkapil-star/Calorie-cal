import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Durations, Ease } from '@/constants/motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CalorieRingProps {
  consumed: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

export function CalorieRing({ consumed, goal, size = 176, strokeWidth = 16 }: CalorieRingProps) {
  const colors = Colors[useColorScheme()];

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const target = Math.min(consumed / goal, 1);
  const remaining = Math.max(goal - consumed, 0);
  const isOver = consumed > goal;

  const progress = useSharedValue(0);
  const over = useSharedValue(isOver ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(target, { duration: Durations.sweep, easing: Ease.out });
  }, [target, progress]);

  useEffect(() => {
    over.value = withTiming(isOver ? 1 : 0, { duration: Durations.base, easing: Ease.inOut });
  }, [isOver, over]);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
    stroke: interpolateColor(over.value, [0, 1], [colors.brand, colors.fat]),
  }));

  const valueStyle = useAnimatedStyle(() => ({
    color: interpolateColor(over.value, [0, 1], [colors.text, colors.fat]),
  }));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.track}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeLinecap="round"
          transform={`rotate(-90, ${size / 2}, ${size / 2})`}
          animatedProps={ringProps}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.caption, { color: colors.textSecondary }]}>
          {isOver ? 'OVER BUDGET' : 'REMAINING'}
        </Text>
        <Animated.Text style={[styles.value, valueStyle]}>
          {Math.round(isOver ? consumed - goal : remaining).toLocaleString()}
        </Animated.Text>
        <Text style={[styles.unit, { color: colors.textSecondary }]}>
          {isOver ? 'kcal over' : 'kcal left'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center' },
  caption: { fontSize: 10, fontWeight: '600', letterSpacing: 1.1 },
  value: { fontSize: 40, fontWeight: '700', lineHeight: 46, letterSpacing: -1 },
  unit: { fontSize: 12, marginTop: -2 },
});
