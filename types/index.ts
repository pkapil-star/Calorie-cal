export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;    // grams
  carbs: number;      // grams
  fat: number;        // grams
  servingSize: string;
  source: 'manual' | 'api';
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealEntry {
  id: string;
  food: FoodItem;
  mealType: MealType;
  quantity: number;
  timestamp: number;  // epoch ms
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  meals: MealEntry[];
}

export interface UserGoals {
  dailyCalories: number;
  dailyProtein: number;
  dailyCarbs: number;
  dailyFat: number;
  dailyWaterMl: number;
  dailyFiberG: number;
}

/** Per-day metrics that aren't derived from logged food. */
export interface DailyWellness {
  date: string; // YYYY-MM-DD
  waterMl: number;
  activeBurnKcal: number;
}

export interface DailyTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const DEFAULT_GOALS: UserGoals = {
  dailyCalories: 2100,
  dailyProtein: 140,
  dailyCarbs: 220,
  dailyFat: 65,
  dailyWaterMl: 2500,
  dailyFiberG: 32,
};

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
};

/** Feather icon names, one per meal. */
export const MEAL_ICONS: Record<MealType, string> = {
  breakfast: 'sunrise',
  lunch: 'sun',
  dinner: 'moon',
  snack: 'coffee',
};

export const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
