import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import Animated from 'react-native-reanimated';
import { AppHeader } from '@/components/app-header';
import { CalorieRing } from '@/components/calorie-ring';
import { MacroBar } from '@/components/macro-bar';
import { MealGroupCard } from '@/components/meal-card';
import { PressableScale } from '@/components/pressable-scale';
import { useCalories } from '@/context/calorie-context';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MealType, MEAL_ORDER } from '@/types';
import { enter, enterUp, STAGGER } from '@/constants/motion';

export default function DashboardScreen() {
  const colors = Colors[useColorScheme()];
  const router = useRouter();
  const { todayLog, goals, totals, weekLogs, wellness, removeMeal, addWater, addActiveBurn, loading } =
    useCalories();

  const [firstPaint, setFirstPaint] = useState(true);
  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => setFirstPaint(false), 900);
    return () => clearTimeout(t);
  }, [loading]);
  const step = (n: number) => (firstPaint ? n * STAGGER : 0);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <AppHeader subtitle="Dashboard" />
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      </SafeAreaView>
    );
  }

  const remaining = Math.max(goals.dailyCalories - totals.calories, 0);
  const onTrack = totals.calories <= goals.dailyCalories;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const grouped = MEAL_ORDER.reduce<Record<MealType, typeof todayLog.meals>>((acc, type) => {
    acc[type] = todayLog.meals.filter((m) => m.mealType === type);
    return acc;
  }, {} as Record<MealType, typeof todayLog.meals>);

  const loggedCategories = MEAL_ORDER.filter((t) => grouped[t].length > 0).length;
  const waterL = wellness.waterMl / 1000;
  const waterGoalL = goals.dailyWaterMl / 1000;
  const loggedDays = weekLogs.filter(
    (l) => l.meals.reduce((s, m) => s + m.food.calories * m.quantity, 0) > 0
  ).length;

  const dateLabel = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader subtitle="Dashboard" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Date row */}
        <Animated.View entering={enterUp(step(0))} style={styles.dateRow}>
          <Feather name="chevron-left" size={20} color={colors.textTertiary} />
          <Text style={[styles.dateText, { color: colors.text }]}>Today, {dateLabel}</Text>
          <Feather name="chevron-right" size={20} color={colors.textTertiary} />
          <View style={styles.flex} />
          <View style={[styles.statusPill, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.statusText, { color: onTrack ? colors.brand : colors.fat }]}>
              {onTrack ? 'On Track' : 'Over Budget'}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={enterUp(step(0))}>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>{greeting}</Text>
        </Animated.View>

        {/* Summary card */}
        <Animated.View
          entering={enterUp(step(1))}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.ringWrap}>
            <CalorieRing consumed={totals.calories} goal={goals.dailyCalories} />
          </View>

          <View style={styles.statRow}>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Consumed</Text>
              <View style={styles.statValueRow}>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {Math.round(totals.calories).toLocaleString()}
                </Text>
                <Text style={[styles.statUnit, { color: colors.textSecondary }]}>kcal</Text>
              </View>
            </View>
            <View style={{ width: Spacing.gap }} />
            <View style={[styles.statBox, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Daily Budget</Text>
              <View style={styles.statValueRow}>
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {goals.dailyCalories.toLocaleString()}
                </Text>
                <Text style={[styles.statUnit, { color: colors.textSecondary }]}>kcal</Text>
              </View>
            </View>
          </View>

          <MacroBar
            label="Protein"
            current={totals.protein}
            goal={goals.dailyProtein}
            color={colors.protein}
            delay={step(2)}
          />
          <MacroBar
            label="Carbs"
            current={totals.carbs}
            goal={goals.dailyCarbs}
            color={colors.carbs}
            delay={step(2) + 60}
          />
          <MacroBar
            label="Fat"
            current={totals.fat}
            goal={goals.dailyFat}
            color={colors.fat}
            delay={step(2) + 120}
          />
        </Animated.View>

        {/* Hydration + Active burn */}
        <Animated.View entering={enterUp(step(2))} style={styles.miniRow}>
          <View style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.miniHead}>
              <View style={[styles.miniIcon, { backgroundColor: colors.surfaceAlt }]}>
                <Feather name="droplet" size={13} color={colors.textSecondary} />
              </View>
              <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>Hydration</Text>
            </View>
            <View style={styles.miniBottom}>
              <View style={styles.statValueRow}>
                <Text style={[styles.miniValue, { color: colors.text }]}>{waterL.toFixed(1)}</Text>
                <Text style={[styles.miniUnit, { color: colors.textSecondary }]}>
                  / {waterGoalL.toFixed(1)}L
                </Text>
              </View>
              <PressableScale
                style={[styles.miniBtn, { backgroundColor: colors.surfaceAlt }]}
                onPress={() => addWater(250)}
                onLongPress={() => addWater(-wellness.waterMl)}
                delayLongPress={500}>
                <Feather name="plus" size={15} color={colors.text} />
              </PressableScale>
            </View>
          </View>

          <View style={{ width: Spacing.gap }} />

          <View style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.miniHead}>
              <View style={[styles.miniIcon, { backgroundColor: colors.surfaceAlt }]}>
                <Feather name="activity" size={13} color={colors.textSecondary} />
              </View>
              <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>Active Burn</Text>
            </View>
            <View style={styles.miniBottom}>
              <View style={styles.statValueRow}>
                <Text style={[styles.miniValue, { color: colors.text }]}>
                  {wellness.activeBurnKcal}
                </Text>
                <Text style={[styles.miniUnit, { color: colors.textSecondary }]}>kcal</Text>
              </View>
              <PressableScale
                style={[styles.miniBtn, { backgroundColor: colors.surfaceAlt }]}
                onPress={() => addActiveBurn(50)}
                onLongPress={() => addActiveBurn(-wellness.activeBurnKcal)}
                delayLongPress={500}>
                <Feather name="trending-up" size={15} color={colors.brand} />
              </PressableScale>
            </View>
          </View>
        </Animated.View>

        {/* Meals */}
        <Animated.View entering={enterUp(step(3))} style={styles.sectionHead}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Meals Logged</Text>
          <Text style={[styles.sectionMeta, { color: colors.textSecondary }]}>
            {loggedCategories} {loggedCategories === 1 ? 'CATEGORY' : 'CATEGORIES'}
          </Text>
        </Animated.View>

        {MEAL_ORDER.map((type, i) => (
          <MealGroupCard
            key={type}
            mealType={type}
            entries={grouped[type]}
            onDelete={removeMeal}
            onAdd={() => router.push('/log')}
            upcoming={type === 'dinner' && hour < 17}
            delay={step(4 + i)}
          />
        ))}

        {/* Insight */}
        <Animated.View
          entering={enter(step(8))}
          style={[styles.insight, { backgroundColor: colors.surfaceAlt }]}>
          <Feather name="award" size={15} color={colors.brand} />
          <Text style={[styles.insightText, { color: colors.textSecondary }]}>
            {remaining > 0
              ? `${Math.round(remaining).toLocaleString()} kcal still available today.`
              : 'Daily budget reached — well logged.'}
          </Text>
          <Text style={[styles.insightLink, { color: colors.brand }]}>{loggedDays}/7 days</Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: Spacing.screen, paddingTop: 14, paddingBottom: 32 },
  flex: { flex: 1 },

  dateRow: { flexDirection: 'row', alignItems: 'center' },
  dateText: { fontSize: 16, fontWeight: '700', marginHorizontal: 6 },
  statusPill: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: Radii.pill },
  statusText: { fontSize: 11.5, fontWeight: '600' },
  greeting: { fontSize: 13, marginTop: 6, marginBottom: 14 },

  card: {
    borderRadius: Radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.card,
    marginBottom: Spacing.gap,
  },
  ringWrap: { alignItems: 'center', paddingVertical: 6 },

  statRow: { flexDirection: 'row', marginTop: 14 },
  statBox: { flex: 1, borderRadius: Radii.md, paddingVertical: 11, alignItems: 'center' },
  statLabel: { fontSize: 11.5 },
  statValueRow: { flexDirection: 'row', alignItems: 'baseline' },
  statValue: { fontSize: 18, fontWeight: '700' },
  statUnit: { fontSize: 11, marginLeft: 4 },

  miniRow: { flexDirection: 'row', marginBottom: 22 },
  miniCard: {
    flex: 1,
    borderRadius: Radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 13,
  },
  miniHead: { flexDirection: 'row', alignItems: 'center' },
  miniIcon: {
    width: 24,
    height: 24,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  miniLabel: { fontSize: 12 },
  miniBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  miniValue: { fontSize: 19, fontWeight: '700' },
  miniUnit: { fontSize: 11, marginLeft: 4 },
  miniBtn: {
    width: 30,
    height: 30,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 19, fontWeight: '700', letterSpacing: -0.3 },
  sectionMeta: { fontSize: 10.5, fontWeight: '600', letterSpacing: 0.6 },

  insight: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginTop: 4,
  },
  insightText: { flex: 1, fontSize: 12.5, marginLeft: 9 },
  insightLink: { fontSize: 12.5, fontWeight: '700' },
});
