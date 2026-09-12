import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Animated, { FadeOut } from 'react-native-reanimated';
import { PressableScale } from '@/components/pressable-scale';
import { Colors, Radii } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MealEntry, MealType, MEAL_ICONS, MEAL_LABELS } from '@/types';
import { Durations, enterUp, reflow } from '@/constants/motion';

interface MealGroupCardProps {
  mealType: MealType;
  entries: MealEntry[];
  onDelete: (id: string) => void;
  onAdd: (mealType: MealType) => void;
  upcoming?: boolean;
  delay?: number;
}

export function MealGroupCard({
  mealType, entries, onDelete, onAdd, upcoming, delay = 0,
}: MealGroupCardProps) {
  const colors = Colors[useColorScheme()];
  const total = entries.reduce((sum, e) => sum + e.food.calories * e.quantity, 0);

  const confirmDelete = (entry: MealEntry) => {
    Alert.alert('Remove item?', entry.food.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onDelete(entry.id) },
    ]);
  };

  return (
    <Animated.View
      entering={enterUp(delay)}
      layout={reflow()}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Feather name={MEAL_ICONS[mealType] as any} size={16} color={colors.textSecondary} />
        <Text style={[styles.mealName, { color: colors.text }]}>{MEAL_LABELS[mealType]}</Text>
        {entries.length === 0 ? (
          <View style={[styles.pill, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.pillText, { color: colors.textSecondary }]}>
              {upcoming ? 'Upcoming' : 'Empty'}
            </Text>
          </View>
        ) : (
          <View style={styles.totalGroup}>
            <Text style={[styles.total, { color: colors.text }]}>{Math.round(total)}</Text>
            <Text style={[styles.totalUnit, { color: colors.textSecondary }]}>kcal</Text>
          </View>
        )}
      </View>

      {entries.length === 0 ? (
        <PressableScale
          style={[styles.addBtn, { backgroundColor: colors.surfaceAlt }]}
          onPress={() => onAdd(mealType)}>
          <Feather name="plus" size={15} color={colors.textSecondary} />
          <Text style={[styles.addBtnText, { color: colors.textSecondary }]}>
            Log {MEAL_LABELS[mealType].toLowerCase()}
          </Text>
        </PressableScale>
      ) : (
        entries.map((entry) => (
          <Animated.View key={entry.id} exiting={FadeOut.duration(Durations.fast)} layout={reflow()}>
            <PressableScale
              style={styles.item}
              scaleTo={0.985}
              onLongPress={() => confirmDelete(entry)}
              delayLongPress={350}>
              <View style={styles.itemInfo}>
                <Text style={[styles.itemName, { color: colors.text }]}>{entry.food.name}</Text>
                <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                  {entry.quantity > 1 ? `${entry.quantity}× · ` : ''}
                  {entry.food.servingSize} • {Math.round(entry.food.protein * entry.quantity)}g P •{' '}
                  {Math.round(entry.food.carbs * entry.quantity)}g C
                </Text>
              </View>
              <Text style={[styles.itemKcal, { color: colors.text }]}>
                {Math.round(entry.food.calories * entry.quantity)} kcal
              </Text>
            </PressableScale>
          </Animated.View>
        ))
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    marginBottom: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  mealName: { flex: 1, fontSize: 16, fontWeight: '700', marginLeft: 9 },
  totalGroup: { flexDirection: 'row', alignItems: 'baseline' },
  total: { fontSize: 17, fontWeight: '700' },
  totalUnit: { fontSize: 11, marginLeft: 3 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.pill },
  pillText: { fontSize: 11, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.md,
    paddingVertical: 13,
    marginTop: 12,
  },
  addBtnText: { fontSize: 14, fontWeight: '600', marginLeft: 7 },
  item: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 13 },
  itemInfo: { flex: 1, paddingRight: 12 },
  itemName: { fontSize: 14, fontWeight: '500', lineHeight: 19 },
  itemMeta: { fontSize: 11.5, marginTop: 3 },
  itemKcal: { fontSize: 13, fontWeight: '600' },
});
