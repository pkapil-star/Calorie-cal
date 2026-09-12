import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import {
  MealEntry, UserGoals, DailyLog, DailyTotals, DailyWellness, DEFAULT_GOALS, FoodItem, MealType,
} from '@/types';
import * as Storage from '@/services/storage';

interface CalorieContextValue {
  todayLog: DailyLog;
  goals: UserGoals;
  totals: DailyTotals;
  weekLogs: DailyLog[];
  wellness: DailyWellness;
  loading: boolean;
  addMeal: (food: FoodItem, mealType: MealType, quantity: number) => Promise<void>;
  addMeals: (items: { food: FoodItem; quantity: number }[], mealType: MealType) => Promise<void>;
  removeMeal: (entryId: string) => Promise<void>;
  updateGoals: (goals: UserGoals) => Promise<void>;
  addWater: (ml: number) => Promise<void>;
  addActiveBurn: (kcal: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const CalorieContext = createContext<CalorieContextValue | null>(null);

function computeTotals(meals: MealEntry[]): DailyTotals {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.food.calories * m.quantity,
      protein: acc.protein + m.food.protein * m.quantity,
      carbs: acc.carbs + m.food.carbs * m.quantity,
      fat: acc.fat + m.food.fat * m.quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function CalorieProvider({ children }: { children: ReactNode }) {
  const [todayLog, setTodayLog] = useState<DailyLog>({ date: Storage.getTodayKey(), meals: [] });
  const [goals, setGoals] = useState<UserGoals>(DEFAULT_GOALS);
  const [weekLogs, setWeekLogs] = useState<DailyLog[]>([]);
  const [wellness, setWellness] = useState<DailyWellness>({
    date: Storage.getTodayKey(),
    waterMl: 0,
    activeBurnKcal: 0,
  });
  const [loading, setLoading] = useState(true);

  const totals = computeTotals(todayLog.meals);

  const refresh = useCallback(async () => {
    const [log, g, week, w] = await Promise.all([
      Storage.getDailyLog(),
      Storage.getGoals(),
      Storage.getWeekLogs(),
      Storage.getWellness(),
    ]);
    setTodayLog(log);
    setGoals(g);
    setWeekLogs(week);
    setWellness(w);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const makeEntry = (food: FoodItem, mealType: MealType, quantity: number): MealEntry => ({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    food,
    mealType,
    quantity,
    timestamp: Date.now(),
  });

  const addMeal = async (food: FoodItem, mealType: MealType, quantity: number) => {
    const updated = await Storage.addMealEntry(makeEntry(food, mealType, quantity));
    setTodayLog(updated);
    setWeekLogs(await Storage.getWeekLogs());
  };

  const addMeals = async (items: { food: FoodItem; quantity: number }[], mealType: MealType) => {
    let updated = todayLog;
    for (const item of items) {
      updated = await Storage.addMealEntry(makeEntry(item.food, mealType, item.quantity));
    }
    setTodayLog(updated);
    setWeekLogs(await Storage.getWeekLogs());
  };

  const removeMeal = async (entryId: string) => {
    const updated = await Storage.removeMealEntry(entryId);
    setTodayLog(updated);
    setWeekLogs(await Storage.getWeekLogs());
  };

  const updateGoals = async (newGoals: UserGoals) => {
    await Storage.saveGoals(newGoals);
    setGoals(newGoals);
  };

  const addWater = async (ml: number) => {
    const next = { ...wellness, waterMl: Math.max(0, wellness.waterMl + ml) };
    setWellness(next);
    await Storage.saveWellness(next);
  };

  const addActiveBurn = async (kcal: number) => {
    const next = { ...wellness, activeBurnKcal: Math.max(0, wellness.activeBurnKcal + kcal) };
    setWellness(next);
    await Storage.saveWellness(next);
  };

  return (
    <CalorieContext.Provider
      value={{
        todayLog, goals, totals, weekLogs, wellness, loading,
        addMeal, addMeals, removeMeal, updateGoals, addWater, addActiveBurn, refresh,
      }}>
      {children}
    </CalorieContext.Provider>
  );
}

export function useCalories() {
  const ctx = useContext(CalorieContext);
  if (!ctx) throw new Error('useCalories must be used within CalorieProvider');
  return ctx;
}
