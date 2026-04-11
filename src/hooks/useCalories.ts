import { useState, useEffect, useCallback } from 'react';
import { FoodEntry, DayLog } from '../types/index';
import { getLog, saveEntry, deleteEntry } from '../storage/calorieStorage';
import { getTodayKey } from '../utils/dateUtils';

interface UseCaloriesReturn {
  entries: FoodEntry[];
  totalCalories: number;
  loading: boolean;
  addEntry: (name: string, calories: number, quantity: number) => Promise<boolean>;
  removeEntry: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export const useCalories = (): UseCaloriesReturn => {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [totalCalories, setTotalCalories] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadToday = useCallback(async () => {
    setLoading(true);
    const today = getTodayKey();
    const log: DayLog | null = await getLog(today);
    if (log) {
      setEntries(log.entries);
      setTotalCalories(log.totalCalories);
    } else {
      setEntries([]);
      setTotalCalories(0);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadToday();
  }, [loadToday]);

  const addEntry = async (
    name: string,
    calories: number,
    quantity: number
  ): Promise<boolean> => {
    const newEntry: FoodEntry = {
      id: Date.now().toString(),
      name: name.trim(),
      calories,
      quantity,
      totalCalories: calories * quantity,
      timestamp: Date.now(),
    };
    const success = await saveEntry(newEntry);
    if (success) {
      setEntries(prev => [...prev, newEntry]);
      setTotalCalories(prev => prev + newEntry.totalCalories);
    }
    return success;
  };

  const removeEntry = async (id: string): Promise<void> => {
    const today = getTodayKey();
    const success = await deleteEntry(id, today);
    if (success) {
      const removed = entries.find(e => e.id === id);
      setEntries(prev => prev.filter(e => e.id !== id));
      if (removed) {
        setTotalCalories(prev => prev - removed.totalCalories);
      }
    }
  };

  return {
    entries,
    totalCalories,
    loading,
    addEntry,
    removeEntry,
    refresh: loadToday,
  };
};
