import { Tabs } from 'expo-router';
import React, { useEffect } from 'react';
import { ColorValue, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { HapticTab } from '@/components/haptic-tab';
import { Colors, Radii } from '@/constants/theme';
import { Spring } from '@/constants/motion';
import { useColorScheme } from '@/hooks/use-color-scheme';

function TabIcon({ name, color, focused }: { name: string; color: ColorValue; focused: boolean }) {
  const active = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    active.value = withSpring(focused ? 1 : 0, Spring.settle);
  }, [focused, active]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + active.value * 0.08 }, { translateY: active.value * -1 }],
  }));

  return (
    <Animated.View style={iconStyle}>
      <Feather name={name as any} size={21} color={color} />
    </Animated.View>
  );
}

function CenterIcon({ focused }: { focused: boolean }) {
  const colors = Colors[useColorScheme()];
  const active = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    active.value = withSpring(focused ? 1 : 0, Spring.settle);
  }, [focused, active]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + active.value * 0.06 }],
  }));

  return (
    <Animated.View style={[styles.fab, { backgroundColor: colors.brand }, style]}>
      <Feather name="plus" size={22} color={colors.onBrand} />
    </Animated.View>
  );
}

export default function TabLayout() {
  const colors = Colors[useColorScheme()];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        animation: 'fade',
        tabBarActiveTintColor: colors.tabIconSelected,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarLabelStyle: styles.label,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          height: 64,
          paddingTop: 6,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="calendar" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: 'Log Food',
          tabBarIcon: ({ focused }) => <CenterIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Goals',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="bar-chart-2" color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: '600' },
  fab: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -4,
  },
});
