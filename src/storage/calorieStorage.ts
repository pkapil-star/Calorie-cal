import AsyncStorage from "@react-native-async-storage/async-storage";
import { DayLog, FoodEntry } from "../types/index";
import { getTodayKey } from "../utils/dateUtils";

const STORAGE_PREFIX = "calorie_log_";

export const getLog = async (date: string): Promise<DayLog | null> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_PREFIX + date);
    if (!raw) return null;
    return JSON.parse(raw) as DayLog;
  } catch (error) {
    console.error("getLog error:", error);
    return null;
  }
};

export const saveEntry = async (entry: FoodEntry): Promise<boolean> => {
  try {
    const date = getTodayKey();
    const existing = await getLog(date);
    const updatedLog: DayLog = existing
      ? {
          ...existing,
          entries: [...existing.entries, entry],
          totalCalories: existing.totalCalories + entry.totalCalories,
        }
      : {
          date,
          entries: [entry],
          totalCalories: entry.totalCalories,
        };
    await AsyncStorage.setItem(
      STORAGE_PREFIX + date,
      JSON.stringify(updatedLog),
    );
    return true;
  } catch (error) {
    console.error("saveEntry error:", error);
    return false;
  }
};

export const deleteEntry = async (
  id: string,
  date: string,
): Promise<boolean> => {
  try {
    const existing = await getLog(date);
    if (!existing) return false;
    const updatedEntries = existing.entries.filter((e) => e.id !== id);
    const updatedTotal = updatedEntries.reduce(
      (sum, e) => sum + e.totalCalories,
      0,
    );
    const updatedLog: DayLog = {
      ...existing,
      entries: updatedEntries,
      totalCalories: updatedTotal,
    };
    await AsyncStorage.setItem(
      STORAGE_PREFIX + date,
      JSON.stringify(updatedLog),
    );
    return true;
  } catch (error) {
    console.error("deleteEntry error:", error);
    return false;
  }
};

export const getAllLogs = async (): Promise<DayLog[]> => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const logKeys = keys.filter((k) => k.startsWith(STORAGE_PREFIX));
    if (logKeys.length === 0) return [];
    const pairs = await AsyncStorage.multiGet(logKeys);
    const logs: DayLog[] = pairs
      .map(([_, value]) => {
        if (!value) return null;
        return JSON.parse(value) as DayLog;
      })
      .filter((log): log is DayLog => log !== null)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    return logs;
  } catch (error) {
    console.error("getAllLogs error:", error);
    return [];
  }
};
