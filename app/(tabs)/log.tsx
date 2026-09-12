import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ScrollView, View, Text, TextInput, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AppHeader } from '@/components/app-header';
import { PressableScale } from '@/components/pressable-scale';
import { Colors, Palette, Radii, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useCalories } from '@/context/calorie-context';
import { searchFoods, getCommonFoods } from '@/services/food-api';
import { FoodItem, MealType, MEAL_LABELS, MEAL_ORDER } from '@/types';
import { Durations, Ease, enter, enterUp, exit, reflow, STAGGER } from '@/constants/motion';

type SourceFilter = 'recent' | 'favorites' | 'common';

const FILTERS: { key: SourceFilter; label: string; icon: string }[] = [
  { key: 'recent', label: 'RECENT', icon: 'rotate-ccw' },
  { key: 'favorites', label: 'FAVORITES', icon: 'star' },
  { key: 'common', label: 'COMMON', icon: 'grid' },
];

const MODIFIERS = [1, 1.5, 2];

function foodIcon(name: string): string {
  const n = name.toLowerCase();
  if (/rice|roti|paratha|oat|bread|toast|grain|wheat/.test(n)) return 'circle';
  if (/oil|dressing|butter|ghee/.test(n)) return 'droplet';
  if (/milk|lassi|tea|coffee|water|juice/.test(n)) return 'coffee';
  if (/chicken|salmon|fish|egg|paneer|meat/.test(n)) return 'box';
  if (/banana|apple|fruit/.test(n)) return 'feather';
  return 'square';
}

export default function LogScreen() {
  const colors = Colors[useColorScheme()];
  const { addMeals, todayLog, weekLogs } = useCalories();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodItem[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('lunch');
  const [showManual, setShowManual] = useState(false);
  const [filter, setFilter] = useState<SourceFilter>('recent');
  const [staged, setStaged] = useState<FoodItem[]>([]);
  const [modifier, setModifier] = useState(1);
  const [quickOpen, setQuickOpen] = useState(true);
  const [quickCals, setQuickCals] = useState('');

  const [manualName, setManualName] = useState('');
  const [manualCals, setManualCals] = useState('');
  const [manualProtein, setManualProtein] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFat, setManualFat] = useState('');

  const [segWidth, setSegWidth] = useState(0);
  const seg = useSharedValue(0);
  useEffect(() => {
    seg.value = withTiming(showManual ? 1 : 0, { duration: Durations.base, easing: Ease.out });
  }, [showManual, seg]);
  const segThumb = useAnimatedStyle(() => ({
    transform: [{ translateX: seg.value * (segWidth / 2) }],
  }));

  // Foods drawn from what the user has actually logged this week.
  const historyFoods = useMemo(() => {
    const entries = [...weekLogs.flatMap((l) => l.meals), ...todayLog.meals];
    const byRecency = [...entries].sort((a, b) => b.timestamp - a.timestamp);
    const counts = new Map<string, number>();
    entries.forEach((e) => counts.set(e.food.name, (counts.get(e.food.name) ?? 0) + 1));

    const unique: FoodItem[] = [];
    const seen = new Set<string>();
    byRecency.forEach((e) => {
      if (!seen.has(e.food.name)) {
        seen.add(e.food.name);
        unique.push(e.food);
      }
    });
    return {
      recent: unique,
      favorites: [...unique].sort(
        (a, b) => (counts.get(b.name) ?? 0) - (counts.get(a.name) ?? 0)
      ),
    };
  }, [weekLogs, todayLog]);

  const browseFoods =
    filter === 'common' ? getCommonFoods().slice(0, 8)
    : filter === 'favorites' ? historyFoods.favorites.slice(0, 8)
    : historyFoods.recent.slice(0, 8);

  const shown = results ?? browseFoods;

  const doSearch = useCallback(async (text: string) => {
    setQuery(text);
    if (text.trim().length < 2) {
      setResults(null);
      return;
    }
    setSearching(true);
    const foods = await searchFoods(text.trim());
    setResults(foods);
    setSearching(false);
  }, []);

  const toggleStage = (food: FoodItem) => {
    setStaged((prev) =>
      prev.some((f) => f.id === food.id)
        ? prev.filter((f) => f.id !== food.id)
        : [...prev, food]
    );
  };

  const stagedKcal = staged.reduce((sum, f) => sum + f.calories * modifier, 0);

  const commitStaged = async () => {
    if (staged.length === 0) return;
    await addMeals(staged.map((food) => ({ food, quantity: modifier })), selectedMeal);
    setStaged([]);
    Alert.alert(
      'Logged',
      `${staged.length} ${staged.length === 1 ? 'item' : 'items'} added to ${MEAL_LABELS[selectedMeal].toLowerCase()}.`
    );
  };

  const handleQuickAdd = async () => {
    const cals = parseInt(quickCals, 10);
    if (isNaN(cals) || cals <= 0) {
      Alert.alert('Enter calories', 'Add a calorie amount above zero.');
      return;
    }
    await addMeals(
      [{
        food: {
          id: `quick_${Date.now()}`,
          name: 'Quick entry',
          calories: cals,
          protein: 0, carbs: 0, fat: 0,
          servingSize: `${modifier}× serving`,
          source: 'manual',
        },
        quantity: modifier,
      }],
      selectedMeal
    );
    setQuickCals('');
    Alert.alert('Logged', `${Math.round(cals * modifier)} kcal added.`);
  };

  const handleManualAdd = async () => {
    const cals = parseInt(manualCals, 10);
    if (!manualName.trim() || isNaN(cals) || cals <= 0) {
      Alert.alert('Missing info', 'Enter at least a name and calories.');
      return;
    }
    await addMeals(
      [{
        food: {
          id: `manual_${Date.now()}`,
          name: manualName.trim(),
          calories: cals,
          protein: parseInt(manualProtein, 10) || 0,
          carbs: parseInt(manualCarbs, 10) || 0,
          fat: parseInt(manualFat, 10) || 0,
          servingSize: '1 serving',
          source: 'manual',
        },
        quantity: 1,
      }],
      selectedMeal
    );
    Alert.alert('Logged', `${manualName.trim()} added to ${MEAL_LABELS[selectedMeal].toLowerCase()}.`);
    setManualName(''); setManualCals(''); setManualProtein(''); setManualCarbs(''); setManualFat('');
    setShowManual(false);
  };

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surfaceAlt, color: colors.text, borderColor: colors.border },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader subtitle="Add Food" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Meal tabs */}
        <Animated.View entering={enterUp(0)} style={styles.mealTabs}>
          {MEAL_ORDER.map((type) => (
            <MealTab
              key={type}
              label={MEAL_LABELS[type]}
              selected={selectedMeal === type}
              onPress={() => setSelectedMeal(type)}
              colors={colors}
            />
          ))}
        </Animated.View>

        {/* Segmented control */}
        <Animated.View
          entering={enterUp(STAGGER)}
          style={[styles.segment, { backgroundColor: colors.surfaceAlt }]}
          onLayout={(e) => setSegWidth(e.nativeEvent.layout.width - 8)}>
          <Animated.View
            style={[styles.segThumb, { backgroundColor: colors.surface, width: segWidth / 2 }, segThumb]}
          />
          <PressableScale style={styles.segBtn} scaleTo={0.97} onPress={() => setShowManual(false)}>
            <Text style={[styles.segText, { color: showManual ? colors.textSecondary : colors.text }]}>
              Search Database
            </Text>
          </PressableScale>
          <PressableScale style={styles.segBtn} scaleTo={0.97} onPress={() => setShowManual(true)}>
            <Text style={[styles.segText, { color: showManual ? colors.text : colors.textSecondary }]}>
              Manual Entry
            </Text>
          </PressableScale>
        </Animated.View>

        {showManual ? (
          <Animated.View key="manual" entering={enter(Durations.fast)} exiting={exit()}>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                style={inputStyle}
                placeholder="Food name"
                placeholderTextColor={colors.textTertiary}
                value={manualName}
                onChangeText={setManualName}
              />
              <TextInput
                style={inputStyle}
                placeholder="Calories (kcal)"
                placeholderTextColor={colors.textTertiary}
                keyboardType="numeric"
                value={manualCals}
                onChangeText={setManualCals}
              />
              <View style={styles.macroInputRow}>
                <TextInput
                  style={[inputStyle, styles.macroInput]}
                  placeholder="Protein"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={manualProtein}
                  onChangeText={setManualProtein}
                />
                <TextInput
                  style={[inputStyle, styles.macroInput]}
                  placeholder="Carbs"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={manualCarbs}
                  onChangeText={setManualCarbs}
                />
                <TextInput
                  style={[inputStyle, styles.macroInput]}
                  placeholder="Fat"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  value={manualFat}
                  onChangeText={setManualFat}
                />
              </View>
              <PressableScale
                style={[styles.primaryBtn, { backgroundColor: colors.brand }]}
                onPress={handleManualAdd}>
                <Text style={[styles.primaryBtnText, { color: colors.onBrand }]}>
                  Add to {MEAL_LABELS[selectedMeal].toLowerCase()}
                </Text>
              </PressableScale>
            </View>
          </Animated.View>
        ) : (
          <Animated.View key="search" entering={enter(Durations.fast)} exiting={exit()}>
            {/* Search + barcode */}
            <View style={styles.searchRow}>
              <View style={[styles.searchBar, { backgroundColor: colors.surfaceAlt }]}>
                <Feather name="search" size={17} color={colors.textSecondary} />
                <TextInput
                  style={[styles.searchInput, { color: colors.text }]}
                  placeholder="Search foods"
                  placeholderTextColor={colors.textTertiary}
                  value={query}
                  onChangeText={doSearch}
                  autoCorrect={false}
                  returnKeyType="search"
                />
                {searching ? (
                  <ActivityIndicator size="small" color={colors.brand} />
                ) : query.length > 0 ? (
                  <PressableScale scaleTo={0.85} onPress={() => doSearch('')}>
                    <Feather name="x-circle" size={17} color={colors.textTertiary} />
                  </PressableScale>
                ) : null}
              </View>
              <PressableScale
                style={[styles.barcodeBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
                onPress={() =>
                  Alert.alert(
                    'Barcode scanning',
                    'Scanning needs the device camera module, which is not installed in this build yet.'
                  )
                }>
                <Feather name="maximize" size={19} color={colors.text} />
              </PressableScale>
            </View>

            {/* Source filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}>
              {FILTERS.map((f) => {
                const active = filter === f.key && !results;
                return (
                  <PressableScale
                    key={f.key}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.brandSoft : colors.surfaceAlt,
                        borderColor: active ? colors.brand : colors.border,
                      },
                    ]}
                    onPress={() => {
                      setFilter(f.key);
                      setResults(null);
                      setQuery('');
                    }}>
                    <Feather
                      name={f.icon as any}
                      size={12}
                      color={active ? colors.brand : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.brand : colors.textSecondary },
                      ]}>
                      {f.label}
                    </Text>
                  </PressableScale>
                );
              })}
            </ScrollView>

            {/* Results */}
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {results ? 'Matching Foods' : 'Suggested Foods'}
              </Text>
              <Text style={[styles.sectionMeta, { color: colors.textSecondary }]}>
                {shown.length} {shown.length === 1 ? 'item' : 'items'}
              </Text>
            </View>

            {shown.length === 0 ? (
              <Animated.View
                entering={enter()}
                style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {results
                    ? 'No matches. Try another term or use Manual Entry.'
                    : 'Nothing logged yet — search or browse Common foods.'}
                </Text>
              </Animated.View>
            ) : (
              shown.map((food, i) => {
                const isStaged = staged.some((f) => f.id === food.id);
                return (
                  <Animated.View
                    key={`${food.id}_${i}`}
                    entering={enterUp(Math.min(i, 6) * 35)}
                    exiting={exit()}
                    layout={reflow()}>
                    <PressableScale
                      style={[styles.foodCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                      onPress={() => toggleStage(food)}>
                      <View style={[styles.thumb, { backgroundColor: colors.surfaceAlt }]}>
                        <Feather
                          name={foodIcon(food.name) as any}
                          size={19}
                          color={colors.textSecondary}
                        />
                      </View>
                      <View style={styles.foodInfo}>
                        <Text style={[styles.foodName, { color: colors.text }]} numberOfLines={1}>
                          {food.name}
                        </Text>
                        <Text style={[styles.foodServing, { color: colors.textSecondary }]} numberOfLines={1}>
                          {food.servingSize}
                        </Text>
                        <Text style={[styles.foodMacros, { color: colors.protein }]}>
                          P: {food.protein}g · C: {food.carbs}g · F: {food.fat}g
                        </Text>
                      </View>
                      <View style={styles.foodKcal}>
                        <Text style={[styles.kcalNum, { color: colors.text }]}>{food.calories}</Text>
                        <Text style={[styles.kcalUnit, { color: colors.textSecondary }]}>kcal</Text>
                      </View>
                      <View
                        style={[
                          styles.stageBtn,
                          { backgroundColor: isStaged ? colors.brand : colors.surfaceAlt },
                        ]}>
                        <Feather
                          name={isStaged ? 'check' : 'plus'}
                          size={17}
                          color={isStaged ? colors.onBrand : colors.textSecondary}
                        />
                      </View>
                    </PressableScale>
                  </Animated.View>
                );
              })
            )}

            {/* Quick calorie entry */}
            <View style={[styles.quickCard, { backgroundColor: colors.surfaceAlt }]}>
              <PressableScale
                style={styles.quickHead}
                scaleTo={0.99}
                onPress={() => setQuickOpen((v) => !v)}>
                <View style={[styles.quickIcon, { backgroundColor: colors.surface }]}>
                  <Feather name="zap" size={14} color={colors.brand} />
                </View>
                <Text style={[styles.quickTitle, { color: colors.text }]}>Quick Calorie Entry</Text>
                <Feather
                  name={quickOpen ? 'chevron-up' : 'chevron-down'}
                  size={19}
                  color={colors.textSecondary}
                />
              </PressableScale>

              {quickOpen && (
                <Animated.View entering={enter()} exiting={exit()}>
                  <View style={[styles.modRow, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.modLabel, { color: colors.textSecondary }]}>
                      Serving modifier
                    </Text>
                    {MODIFIERS.map((m) => (
                      <PressableScale
                        key={m}
                        style={[
                          styles.modBtn,
                          {
                            backgroundColor: modifier === m ? colors.brand : colors.surfaceAlt,
                          },
                        ]}
                        onPress={() => setModifier(m)}>
                        <Text
                          style={[
                            styles.modText,
                            { color: modifier === m ? colors.onBrand : colors.textSecondary },
                          ]}>
                          {m.toFixed(1)}x
                        </Text>
                      </PressableScale>
                    ))}
                  </View>

                  <View style={styles.quickEntryRow}>
                    <TextInput
                      style={[
                        styles.quickInput,
                        { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
                      ]}
                      placeholder="Calories only"
                      placeholderTextColor={colors.textTertiary}
                      keyboardType="numeric"
                      value={quickCals}
                      onChangeText={setQuickCals}
                    />
                    <PressableScale
                      style={[styles.quickAddBtn, { backgroundColor: colors.brand }]}
                      onPress={handleQuickAdd}>
                      <Text style={[styles.quickAddText, { color: colors.onBrand }]}>Add</Text>
                    </PressableScale>
                  </View>

                  <View style={styles.quickFoot}>
                    <Text style={[styles.quickHint, { color: colors.textSecondary }]}>
                      Instant entry saves without macro breakdown
                    </Text>
                    <Text style={[styles.quickTime, { color: colors.brand }]}>
                      {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </Animated.View>
              )}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* Staged bar */}
      {staged.length > 0 && (
        <Animated.View
          entering={enterUp(0, 16)}
          exiting={exit()}
          style={[styles.stagedBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.stagedInfo}>
            <View style={styles.stagedTitleRow}>
              <View style={[styles.stagedDot, { backgroundColor: colors.brand }]} />
              <Text style={[styles.stagedTitle, { color: colors.text }]}>
                {staged.length} {staged.length === 1 ? 'item' : 'items'} staged
              </Text>
            </View>
            <Text style={[styles.stagedMeta, { color: colors.textSecondary }]}>
              {Math.round(stagedKcal)} total kcal for {MEAL_LABELS[selectedMeal]}
            </Text>
          </View>
          <PressableScale
            style={[styles.logBtn, { backgroundColor: colors.brand }]}
            onPress={commitStaged}>
            <Text style={[styles.logBtnText, { color: colors.onBrand }]}>Log Items</Text>
            <Feather name="arrow-right" size={16} color={colors.onBrand} />
          </PressableScale>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

function MealTab({
  label, selected, onPress, colors,
}: {
  label: string; selected: boolean; onPress: () => void; colors: Palette;
}) {
  const active = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    active.value = withTiming(selected ? 1 : 0, { duration: Durations.fast, easing: Ease.out });
  }, [selected, active]);

  const pillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(active.value, [0, 1], ['transparent', colors.brand]),
  }));
  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(active.value, [0, 1], [colors.textSecondary, colors.onBrand]),
  }));

  return (
    <PressableScale style={[styles.mealTab, pillStyle]} onPress={onPress}>
      <Animated.Text style={[styles.mealTabText, textStyle]}>{label}</Animated.Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.screen, paddingTop: 14, paddingBottom: 120 },

  mealTabs: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  mealTab: { flex: 1, paddingVertical: 9, borderRadius: Radii.pill, alignItems: 'center' },
  mealTabText: { fontSize: 13.5, fontWeight: '600' },

  segment: { flexDirection: 'row', borderRadius: Radii.md, padding: 4, marginBottom: 16 },
  segThumb: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: Radii.sm },
  segBtn: { flex: 1, paddingVertical: 9, alignItems: 'center' },
  segText: { fontSize: 13.5, fontWeight: '600' },

  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  searchInput: { flex: 1, fontSize: 14.5, marginLeft: 9, padding: 0 },
  barcodeBtn: {
    width: 46,
    height: 46,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },

  chipRow: { gap: 8, paddingRight: 8, paddingBottom: 18 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginLeft: 6 },

  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 19, fontWeight: '700', letterSpacing: -0.3 },
  sectionMeta: { fontSize: 12 },

  foodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 11,
    marginBottom: 10,
  },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodInfo: { flex: 1, marginLeft: 11 },
  foodName: { fontSize: 14.5, fontWeight: '600' },
  foodServing: { fontSize: 11.5, marginTop: 2 },
  foodMacros: { fontSize: 11, marginTop: 3 },
  foodKcal: { alignItems: 'flex-end', marginHorizontal: 10 },
  kcalNum: { fontSize: 20, fontWeight: '700', letterSpacing: -0.5 },
  kcalUnit: { fontSize: 10 },
  stageBtn: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  empty: {
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19 },

  quickCard: { borderRadius: Radii.lg, padding: 14, marginTop: 14 },
  quickHead: { flexDirection: 'row', alignItems: 'center' },
  quickIcon: {
    width: 30,
    height: 30,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: { flex: 1, fontSize: 16, fontWeight: '700', marginLeft: 10 },
  modRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginTop: 13,
  },
  modLabel: { flex: 1, fontSize: 13.5 },
  modBtn: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: Radii.sm, marginLeft: 6 },
  modText: { fontSize: 12.5, fontWeight: '700' },
  quickEntryRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  quickInput: {
    flex: 1,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
  },
  quickAddBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Radii.md,
    marginLeft: 8,
  },
  quickAddText: { fontSize: 14, fontWeight: '700' },
  quickFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  quickHint: { fontSize: 11.5, flex: 1 },
  quickTime: { fontSize: 12, fontWeight: '600' },

  card: { borderRadius: Radii.lg, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.card },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14.5,
    marginBottom: 10,
  },
  macroInputRow: { flexDirection: 'row', gap: 8 },
  macroInput: { flex: 1, paddingHorizontal: 10, marginBottom: 14 },
  primaryBtn: { borderRadius: Radii.md, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { fontSize: 15, fontWeight: '700' },

  stagedBar: {
    position: 'absolute',
    left: Spacing.screen,
    right: Spacing.screen,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 12,
  },
  stagedInfo: { flex: 1 },
  stagedTitleRow: { flexDirection: 'row', alignItems: 'center' },
  stagedDot: { width: 7, height: 7, borderRadius: Radii.pill, marginRight: 7 },
  stagedTitle: { fontSize: 14.5, fontWeight: '700' },
  stagedMeta: { fontSize: 11.5, marginTop: 3 },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: Radii.md,
  },
  logBtnText: { fontSize: 14.5, fontWeight: '700', marginRight: 7 },
});
