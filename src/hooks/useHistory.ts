import { useState, useEffect, useCallback } from 'react';
import { getAllLogs } from '../storage/calorieStorage';
import { DayLog } from '../types/index';
import { getTodayKey } from '../utils/dateUtils';

interface UseHistoryReturn {
  logs: DayLog[];
  loading: boolean;
  refresh: () => Promise<void>;
}

export const useHistory = (): UseHistoryReturn => {
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    const today = getTodayKey();
    const allLogs = await getAllLogs();
    const pastLogs = allLogs.filter((log) => log.date !== today);
    setLogs(pastLogs);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    logs,
    loading,
    refresh: loadHistory,
  };
};
