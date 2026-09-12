import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { PressableScale } from '@/components/pressable-scale';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function AppHeader({ subtitle }: { subtitle: string }) {
  const colors = Colors[useColorScheme()];

  return (
    <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <View style={[styles.mark, { backgroundColor: colors.brand }]}>
        <Feather name="clock" size={20} color={colors.onBrand} />
      </View>
      <View style={styles.titleGroup}>
        <Text style={[styles.title, { color: colors.text }]}>CalTrack</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      </View>
      <PressableScale style={styles.iconBtn} scaleTo={0.88}>
        <Feather name="calendar" size={22} color={colors.text} />
      </PressableScale>
      <PressableScale style={[styles.avatar, { backgroundColor: colors.brand }]} scaleTo={0.9}>
        <Feather name="user" size={18} color={colors.onBrand} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.screen,
    paddingBottom: 14,
    paddingTop: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  mark: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleGroup: { flex: 1, marginLeft: 12 },
  title: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 12, marginTop: 1 },
  iconBtn: { padding: 6, marginRight: 6 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
