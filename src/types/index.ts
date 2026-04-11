export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  quantity: number;
  totalCalories: number; // calories × quantity
  timestamp: number; // Date.now()
}

export interface DayLog {
  date: string; // "YYYY-MM-DD"
  entries: FoodEntry[];
  totalCalories: number;
}
