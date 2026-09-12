import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyLog, DailyWellness, MealEntry, UserGoals, DEFAULT_GOALS } from '@/types';

const GOALS_KEY = 'user_goals';
const LOG_PREFIX = 'daily_log_';
const WELLNESS_PREFIX = 'wellness_';

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function getGoals(): Promise<UserGoals> {
  try {
    const raw = await AsyncStorage.getItem(GOALS_KEY);
    // Goals saved before water/fiber existed need those fields filled in.
    return raw ? { ...DEFAULT_GOALS, ...JSON.parse(raw) } : DEFAULT_GOALS;
  } catch {
    return DEFAULT_GOALS;
  }
}

export async function saveGoals(goals: UserGoals): Promise<void> {
  await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export async function getDailyLog(date?: string): Promise<DailyLog> {
  const key = date || getTodayKey();
  try {
    const raw = await AsyncStorage.getItem(LOG_PREFIX + key);
    return raw ? JSON.parse(raw) : { date: key, meals: [] };
  } catch {
    return { date: key, meals: [] };
  }
}

export async function addMealEntry(entry: MealEntry, date?: string): Promise<DailyLog> {
  const log = await getDailyLog(date);
  log.meals.push(entry);
  await AsyncStorage.setItem(LOG_PREFIX + log.date, JSON.stringify(log));
  return log;
}

export async function removeMealEntry(entryId: string, date?: string): Promise<DailyLog> {
  const log = await getDailyLog(date);
  log.meals = log.meals.filter((m) => m.id !== entryId);
  await AsyncStorage.setItem(LOG_PREFIX + log.date, JSON.stringify(log));
  return log;
}

function emptyWellness(date: string): DailyWellness {
  return { date, waterMl: 0, activeBurnKcal: 0 };
}

export async function getWellness(date?: string): Promise<DailyWellness> {
  const key = date || getTodayKey();
  try {
    const raw = await AsyncStorage.getItem(WELLNESS_PREFIX + key);
    return raw ? { ...emptyWellness(key), ...JSON.parse(raw) } : emptyWellness(key);
  } catch {
    return emptyWellness(key);
  }
}

export async function saveWellness(wellness: DailyWellness): Promise<DailyWellness> {
  await AsyncStorage.setItem(WELLNESS_PREFIX + wellness.date, JSON.stringify(wellness));
  return wellness;
}

export async function getWeekLogs(): Promise<DailyLog[]> {
  const logs: DailyLog[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    logs.push(await getDailyLog(key));
  }
  return logs;
}
