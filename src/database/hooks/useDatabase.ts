// ==================== DATABASE HOOK ====================
// React hook for database operations with automatic UI updates

import { useState, useEffect, useCallback } from 'react';
import { databaseService, FinancialStats } from '../services/DatabaseService';
import { DBTransaction, DBSalary, DBUtility, DBBackup } from '../schema';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const success = await databaseService.initialize();
      setIsReady(success);
      if (!success) {
        setError('Failed to initialize database');
      }
    };
    init();
  }, []);

  return { isReady, error, service: databaseService };
}

export function useFinancialStats() {
  const [stats, setStats] = useState<FinancialStats | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await databaseService.getFinancialStats();
    setStats(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { stats, loading, refresh };
}

export function useTransactions(options: {
  limit?: number;
  type?: 'income' | 'expense';
  startDate?: string;
  endDate?: string;
} = {}) {
  const [transactions, setTransactions] = useState<DBTransaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await databaseService.getTransactions(options);
    setTransactions(result.data);
    setTotal(result.total);
    setLoading(false);
  }, [options.limit, options.type, options.startDate, options.endDate]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createTransaction = async (data: Omit<DBTransaction, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => {
    const result = await databaseService.createTransaction(data);
    await refresh();
    return result;
  };

  const deleteTransaction = async (id: string) => {
    await databaseService.deleteTransaction(id);
    await refresh();
  };

  return {
    transactions,
    total,
    loading,
    refresh,
    createTransaction,
    deleteTransaction,
  };
}

export function useSalaries(staffId?: string) {
  const [salaries, setSalaries] = useState<DBSalary[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await databaseService.getSalaries(staffId);
    setSalaries(data);
    setLoading(false);
  }, [staffId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createSalary = async (data: Omit<DBSalary, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => {
    const result = await databaseService.createSalary(data);
    await refresh();
    return result;
  };

  return {
    salaries,
    loading,
    refresh,
    createSalary,
  };
}

export function useUtilities() {
  const [utilities, setUtilities] = useState<DBUtility[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await databaseService.getUtilities();
    setUtilities(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createUtility = async (data: Omit<DBUtility, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => {
    const result = await databaseService.createUtility(data);
    await refresh();
    return result;
  };

  return {
    utilities,
    loading,
    refresh,
    createUtility,
  };
}

export function useBackups() {
  const [backups, setBackups] = useState<DBBackup[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await databaseService.getBackups();
    setBackups(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createBackup = async (type: 'auto' | 'manual' | 'critical') => {
    await databaseService.createBackup(type);
    await refresh();
  };

  const restoreBackup = async (backupId: string) => {
    return await databaseService.restoreBackup(backupId);
  };

  return {
    backups,
    loading,
    refresh,
    createBackup,
    restoreBackup,
  };
}
