import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { AppHeader } from '@/components/app-header';
import { PressableScale } from '@/components/pressable-scale';
import { Colors, Palette, Radii, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCalories } from '@/context/calorie-context';
import { UserGoals } from '@/types';
import { Durations, Ease, enterUp, STAGGER } from '@/constants/motion';

const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 };

export default function GoalsScreen() {
  const colors = Colors[useColorScheme()];
  const { goals, updateGoals, weekLogs } = useCalories();

  const [draft, setDraft] = useState<UserGoals>(goals);
  const [syncedGoals, setSyncedGoals] = useState(goals);
  if (goals !== syncedGoals) {
    setSyncedGoals(goals);
    setDraft(goals);
  }

  const dirty =
    draft.dailyCalories !== goals.dailyCalories ||
    draft.dailyProtein !== goals.dailyProtein ||
    draft.dailyCarbs !== goals.dailyCarbs ||
    draft.dailyFat !== goals.dailyFat ||
    draft.dailyWaterMl !== goals.dailyWaterMl ||
    draft.dailyFiberG !== goals.dailyFiberG;

  const bump = (key: keyof UserGoals, delta: number, min: number) =>
    setDraft((d) => ({ ...d, [key]: Math.max(min, d[key] + delta) }));

  const save = async () => {
    await updateGoals(draft);
    Alert.alert('Saved', 'Your daily targets have been updated.');
  };

  // Weekly figures, all derived from real logs.
  const weekCalories = weekLogs.map((log) =>
    log.meals.reduce((sum, m) => sum + m.food.calories * m.quantity, 0)
  );
  const loggedDays = weekCalories.filter((c) => c > 0);
  const withinTarget = loggedDays.filter((c) => c <= draft.dailyCalories).length;
  const weeklyAvg = loggedDays.length
    ? Math.round(loggedDays.reduce((a, b) => a + b, 0) / loggedDays.length)
    : 0;

  // Consistency: how close logged days sit to the target, on average.
  const consistency = loggedDays.length
    ? Math.max(
        0,
        Math.round(
          100 -
            (loggedDays.reduce((s, c) => s + Math.abs(c - draft.dailyCalories), 0) /
              loggedDays.length /
              draft.dailyCalories) *
              100
        )
      )
    : 0;

  const maxCal = Math.max(...weekCalories, draft.dailyCalories) * 1.12;

  const dayLabels = weekLogs.map((log) =>
    new Date(log.date + 'T00:00:00').toLocaleDateString('en', { weekday: 'narrow' })
  );

  const proteinKcal = draft.dailyProtein * KCAL_PER_G.protein;
  const carbsKcal = draft.dailyCarbs * KCAL_PER_G.carbs;
  const fatKcal = draft.dailyFat * KCAL_PER_G.fat;
  const macroKcal = proteinKcal + carbsKcal + fatKcal;
  const pct = (v: number) => (macroKcal > 0 ? Math.round((v / macroKcal) * 100) : 0);
  const accounted = Math.round((macroKcal / draft.dailyCalories) * 100);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader subtitle="Goals" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Animated.View entering={enterUp(0)}>
          <Text style={[styles.eyebrow, { color: colors.textSecondary }]}>WEEKLY DISCIPLINE</Text>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text }]}>Nutrition Goals</Text>
            <View style={[styles.planPill, { backgroundColor: colors.surfaceAlt }]}>
              <View style={[styles.dot, { backgroundColor: colors.brand }]} />
              <Text style={[styles.planText, { color: colors.text }]}>Active Plan</Text>
            </View>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Weekly average: {weeklyAvg.toLocaleString()} kcal / day
          </Text>
        </Animated.View>

        {/* Consistency */}
        <Animated.View
          entering={enterUp(STAGGER)}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardHead}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>7-Day Consistency</Text>
            <View style={[styles.pctPill, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.pctText, { color: colors.text }]}>{consistency}%</Text>
            </View>
          </View>
          <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
            {withinTarget} of {loggedDays.length} logged days within target window
          </Text>

          <View style={styles.benchmarkRow}>
            <Text style={[styles.benchmarkLabel, { color: colors.textTertiary }]}>GOAL BENCHMARK</Text>
            <Text style={[styles.benchmarkValue, { color: colors.textSecondary }]}>
              {draft.dailyCalories.toLocaleString()} kcal
            </Text>
          </View>

          <View style={styles.chart}>
            <View
              style={[
                styles.benchmarkLine,
                { borderColor: colors.border, bottom: `${(draft.dailyCalories / maxCal) * 100}%` },
              ]}
            />
            {weekCalories.map((cal, i) => {
              const isToday = i === weekCalories.length - 1;
              const color =
                cal === 0 || isToday
                  ? colors.barOngoing
                  : cal > draft.dailyCalories
                    ? colors.barElevated
                    : i % 2 === 0
                      ? colors.barWithin
                      : colors.barWithinSoft;
              return (
                <View key={i} style={styles.chartCol}>
                  <View style={styles.barSlot}>
                    <ChartBar
                      heightPct={maxCal > 0 ? (cal / maxCal) * 100 : 0}
                      color={color}
                      delay={STAGGER * 2 + i * 45}
                    />
                  </View>
                  <Text
                    style={[
                      styles.barValue,
                      { color: cal > draft.dailyCalories ? colors.barElevated : colors.textSecondary },
                    ]}>
                    {cal > 0 ? `${(cal / 1000).toFixed(2)}k` : '—'}
                  </Text>
                  <Text
                    style={[
                      styles.barDay,
                      { color: isToday ? colors.brand : colors.textSecondary },
                    ]}>
                    {isToday ? 'Today' : dayLabels[i]}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={[styles.legend, { borderTopColor: colors.border }]}>
            <LegendDot color={colors.barWithin} label="Within Target" colors={colors} />
            <LegendDot color={colors.barElevated} label="Elevated Intake" colors={colors} />
            <LegendDot color={colors.barOngoing} label="Ongoing" colors={colors} />
          </View>
        </Animated.View>

        {/* Energy budget */}
        <Animated.View
          entering={enterUp(STAGGER * 2)}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardHead}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily Energy Budget</Text>
            <View style={[styles.iconChip, { backgroundColor: colors.surfaceAlt }]}>
              <Feather name="sliders" size={14} color={colors.textSecondary} />
            </View>
          </View>
          <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
            Target ceiling for your daily intake
          </Text>

          <View style={[styles.ceiling, { backgroundColor: colors.surfaceAlt }]}>
            <View style={styles.flex}>
              <Text style={[styles.ceilingLabel, { color: colors.textTertiary }]}>TARGET CEILING</Text>
              <View style={styles.ceilingValueRow}>
                <Text style={[styles.ceilingValue, { color: colors.text }]}>
                  {draft.dailyCalories.toLocaleString()}
                </Text>
                <Text style={[styles.ceilingUnit, { color: colors.textSecondary }]}>kcal / day</Text>
              </View>
            </View>
            <Stepper
              onMinus={() => bump('dailyCalories', -50, 800)}
              onPlus={() => bump('dailyCalories', 50, 800)}
              colors={colors}
            />
          </View>

          <View style={styles.splitRow}>
            <Text style={[styles.splitLabel, { color: colors.textSecondary }]}>
              Energy Split Allocation
            </Text>
            <Text style={[styles.splitValue, { color: accounted > 105 ? colors.fat : colors.textSecondary }]}>
              {accounted}% Accounted
            </Text>
          </View>
          <View style={[styles.splitBar, { backgroundColor: colors.track }]}>
            <View style={{ flex: proteinKcal, backgroundColor: colors.protein }} />
            <View style={{ flex: carbsKcal, backgroundColor: colors.carbs }} />
            <View style={{ flex: fatKcal, backgroundColor: colors.fat }} />
          </View>
          <View style={styles.splitLegend}>
            <LegendDot color={colors.protein} label={`Protein ${pct(proteinKcal)}%`} colors={colors} />
            <LegendDot color={colors.carbs} label={`Carbs ${pct(carbsKcal)}%`} colors={colors} />
            <LegendDot color={colors.fat} label={`Fats ${pct(fatKcal)}%`} colors={colors} />
          </View>
        </Animated.View>

        {/* Macro targets */}
        <Animated.View
          entering={enterUp(STAGGER * 3)}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardHead}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Macronutrient Targets</Text>
            <Text style={[styles.cardAction, { color: colors.brand }]}>
              {accounted}% of budget
            </Text>
          </View>

          <MacroTarget
            label="Protein"
            perGram={KCAL_PER_G.protein}
            grams={draft.dailyProtein}
            kcal={proteinKcal}
            ratio={proteinKcal / Math.max(macroKcal, 1)}
            color={colors.protein}
            onMinus={() => bump('dailyProtein', -5, 10)}
            onPlus={() => bump('dailyProtein', 5, 10)}
            colors={colors}
          />
          <MacroTarget
            label="Carbohydrates"
            perGram={KCAL_PER_G.carbs}
            grams={draft.dailyCarbs}
            kcal={carbsKcal}
            ratio={carbsKcal / Math.max(macroKcal, 1)}
            color={colors.carbs}
            onMinus={() => bump('dailyCarbs', -10, 20)}
            onPlus={() => bump('dailyCarbs', 10, 20)}
            colors={colors}
          />
          <MacroTarget
            label="Dietary Fat"
            perGram={KCAL_PER_G.fat}
            grams={draft.dailyFat}
            kcal={fatKcal}
            ratio={fatKcal / Math.max(macroKcal, 1)}
            color={colors.fat}
            onMinus={() => bump('dailyFat', -5, 10)}
            onPlus={() => bump('dailyFat', 5, 10)}
            colors={colors}
          />
        </Animated.View>

        {/* Water + fiber */}
        <Animated.View entering={enterUp(STAGGER * 4)} style={styles.miniRow}>
          <TargetCard
            icon="droplet"
            label="Water Volume"
            value={draft.dailyWaterMl.toLocaleString()}
            unit="ml"
            ratio={draft.dailyWaterMl / 4000}
            color={colors.brand}
            onChange={(v) => setDraft((d) => ({ ...d, dailyWaterMl: Math.max(500, v) }))}
            current={draft.dailyWaterMl}
            stepBy={250}
            colors={colors}
          />
          <View style={{ width: Spacing.gap }} />
          <TargetCard
            icon="feather"
            label="Dietary Fiber"
            value={String(draft.dailyFiberG)}
            unit="g"
            ratio={draft.dailyFiberG / 60}
            color={colors.carbs}
            onChange={(v) => setDraft((d) => ({ ...d, dailyFiberG: Math.max(5, v) }))}
            current={draft.dailyFiberG}
            stepBy={2}
            colors={colors}
          />
        </Animated.View>

        {dirty && (
          <Animated.View entering={enterUp(0, 14)}>
            <PressableScale
              style={[styles.saveBtn, { backgroundColor: colors.brand }]}
              onPress={save}>
              <Text style={[styles.saveBtnText, { color: colors.onBrand }]}>Save targets</Text>
            </PressableScale>
          </Animated.View>
        )}

        <Animated.View
          entering={enterUp(STAGGER * 5)}
          style={[styles.note, { backgroundColor: colors.surfaceAlt }]}>
          <Feather name="check-circle" size={16} color={colors.brand} />
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            Targets are optimized for steady recovery and sustainable metabolic health. Daily
            fluctuations up to ±75 kcal remain fully on course.
          </Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ChartBar({ heightPct, color, delay }: { heightPct: number; color: string; delay: number }) {
  const height = useSharedValue(0);

  useEffect(() => {
    height.value = withDelay(
      delay,
      withTiming(heightPct, { duration: Durations.slow, easing: Ease.out })
    );
  }, [heightPct, delay, height]);

  const barStyle = useAnimatedStyle(() => ({ height: `${height.value}%` }));

  return <Animated.View style={[styles.bar, { backgroundColor: color }, barStyle]} />;
}

function LegendDot({ color, label, colors }: { color: string; label: string; colors: Palette }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.legendText, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

function Stepper({
  onMinus, onPlus, colors,
}: {
  onMinus: () => void; onPlus: () => void; colors: Palette;
}) {
  return (
    <View style={styles.stepper}>
      <PressableScale
        style={[styles.stepBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={onMinus}>
        <Feather name="minus" size={16} color={colors.text} />
      </PressableScale>
      <PressableScale
        style={[styles.stepBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={onPlus}>
        <Feather name="plus" size={16} color={colors.text} />
      </PressableScale>
    </View>
  );
}

function MacroTarget({
  label, perGram, grams, kcal, ratio, color, onMinus, onPlus, colors,
}: {
  label: string; perGram: number; grams: number; kcal: number; ratio: number;
  color: string; onMinus: () => void; onPlus: () => void; colors: Palette;
}) {
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(Math.min(ratio, 1), { duration: Durations.slow, easing: Ease.out });
  }, [ratio, fill]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={styles.macroRow}>
      <View style={styles.macroHead}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.macroLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.macroPerGram, { color: colors.textTertiary }]}>{perGram} kcal/g</Text>
        <View style={styles.flex} />
        <Text style={[styles.macroGrams, { color: colors.text }]}>{grams}</Text>
        <Text style={[styles.macroUnit, { color: colors.textSecondary }]}>g</Text>
      </View>
      <View style={styles.macroBottom}>
        <View style={[styles.macroTrack, { backgroundColor: colors.track }]}>
          <Animated.View style={[styles.macroFill, { backgroundColor: color }, fillStyle]} />
        </View>
        <Text style={[styles.macroKcal, { color: colors.textTertiary }]}>({kcal} kcal)</Text>
        <Stepper onMinus={onMinus} onPlus={onPlus} colors={colors} />
      </View>
    </View>
  );
}

function TargetCard({
  icon, label, value, unit, ratio, color, current, stepBy, onChange, colors,
}: {
  icon: string; label: string; value: string; unit: string; ratio: number; color: string;
  current: number; stepBy: number; onChange: (v: number) => void; colors: Palette;
}) {
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(Math.min(ratio, 1), { duration: Durations.slow, easing: Ease.out });
  }, [ratio, fill]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={[styles.targetCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.targetHead}>
        <View style={[styles.iconChip, { backgroundColor: colors.surfaceAlt }]}>
          <Feather name={icon as any} size={14} color={colors.textSecondary} />
        </View>
        <View style={styles.flex} />
        <PressableScale scaleTo={0.85} onPress={() => onChange(current - stepBy)} style={styles.tinyBtn}>
          <Feather name="minus" size={14} color={colors.textSecondary} />
        </PressableScale>
        <PressableScale scaleTo={0.85} onPress={() => onChange(current + stepBy)} style={styles.tinyBtn}>
          <Feather name="plus" size={14} color={colors.textSecondary} />
        </PressableScale>
      </View>
      <Text style={[styles.targetLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View style={styles.ceilingValueRow}>
        <Text style={[styles.targetValue, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.targetUnit, { color: colors.textSecondary }]}>{unit}</Text>
      </View>
      <View style={[styles.targetTrack, { backgroundColor: colors.track }]}>
        <Animated.View style={[styles.macroFill, { backgroundColor: color }, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.screen, paddingTop: 14, paddingBottom: 40 },
  flex: { flex: 1 },
  dot: { width: 7, height: 7, borderRadius: Radii.pill, marginRight: 7 },

  eyebrow: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  title: { flex: 1, fontSize: 26, fontWeight: '700', letterSpacing: -0.6 },
  planPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  planText: { fontSize: 11.5, fontWeight: '600' },
  subtitle: { fontSize: 13, marginTop: 4, marginBottom: 16 },

  card: {
    borderRadius: Radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.card,
    marginBottom: Spacing.gap,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { flex: 1, fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  cardSub: { fontSize: 12.5, marginTop: 4 },
  cardAction: { fontSize: 12, fontWeight: '600' },
  pctPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.pill },
  pctText: { fontSize: 12.5, fontWeight: '700' },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },

  benchmarkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 8,
  },
  benchmarkLabel: { fontSize: 9.5, fontWeight: '700', letterSpacing: 0.8 },
  benchmarkValue: { fontSize: 11.5, fontWeight: '600' },

  chart: { flexDirection: 'row', height: 128, paddingTop: 4 },
  benchmarkLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    marginBottom: 34,
  },
  chartCol: { flex: 1, alignItems: 'center' },
  barSlot: { flex: 1, width: 18, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 4, minHeight: 3 },
  barValue: { fontSize: 9.5, fontWeight: '600', marginTop: 7 },
  barDay: { fontSize: 10, fontWeight: '600', marginTop: 2 },

  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: 10,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendText: { fontSize: 11 },

  ceiling: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    padding: 14,
    marginTop: 14,
  },
  ceilingLabel: { fontSize: 9.5, fontWeight: '700', letterSpacing: 0.8 },
  ceilingValueRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 3 },
  ceilingValue: { fontSize: 26, fontWeight: '700', letterSpacing: -0.8 },
  ceilingUnit: { fontSize: 11.5, marginLeft: 6 },

  stepper: { flexDirection: 'row', gap: 8 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: Radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },

  splitRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, marginBottom: 7 },
  splitLabel: { fontSize: 11.5 },
  splitValue: { fontSize: 11.5, fontWeight: '600' },
  splitBar: { flexDirection: 'row', height: 8, borderRadius: Radii.pill, overflow: 'hidden' },
  splitLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10 },

  macroRow: { marginTop: 16 },
  macroHead: { flexDirection: 'row', alignItems: 'center' },
  macroLabel: { fontSize: 14, fontWeight: '600' },
  macroPerGram: { fontSize: 10.5, marginLeft: 7 },
  macroGrams: { fontSize: 19, fontWeight: '700' },
  macroUnit: { fontSize: 12, marginLeft: 2 },
  macroBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  macroTrack: { flex: 1, height: 7, borderRadius: Radii.pill, overflow: 'hidden' },
  macroFill: { height: '100%', borderRadius: Radii.pill },
  macroKcal: { fontSize: 10.5, marginHorizontal: 10 },

  miniRow: { flexDirection: 'row', marginBottom: Spacing.gap },
  targetCard: {
    flex: 1,
    borderRadius: Radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 13,
  },
  targetHead: { flexDirection: 'row', alignItems: 'center' },
  tinyBtn: { padding: 5 },
  targetLabel: { fontSize: 11.5, marginTop: 10 },
  targetValue: { fontSize: 20, fontWeight: '700', letterSpacing: -0.5 },
  targetUnit: { fontSize: 11.5, marginLeft: 4 },
  targetTrack: { height: 6, borderRadius: Radii.pill, overflow: 'hidden', marginTop: 10 },

  saveBtn: {
    borderRadius: Radii.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: Spacing.gap,
  },
  saveBtnText: { fontSize: 15, fontWeight: '700' },

  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: Radii.md,
    padding: 14,
  },
  noteText: { flex: 1, fontSize: 12, lineHeight: 18, marginLeft: 10 },
});
