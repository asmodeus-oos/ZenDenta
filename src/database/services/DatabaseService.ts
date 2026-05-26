// ==================== DATABASE SERVICE ====================
// Main service layer for database operations

import { db } from '../db';
import {
  DBTransaction, DBSalary, DBUtility,
  DBAuditLog, DBBackup
} from '../schema';

export interface FinancialStats {
  daily: {
    income: number;
    expenses: number;
    net: number;
  };
  monthly: {
    income: number;
    expenses: number;
    net: number;
  };
  allTime: {
    income: number;
    expenses: number;
    net: number;
  };
}

export class DatabaseService {
  private static instance: DatabaseService;
  private autoBackupInterval: NodeJS.Timeout | null = null;

  private constructor() {}

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  // ==================== INITIALIZATION ====================

  async initialize(): Promise<boolean> {
    try {
      // Check database health
      const { healthy, issues } = await db.checkIntegrity();
      if (!healthy) {
        console.warn('Database integrity issues:', issues);
        await db.repair();
      }

      // Start auto-backup
      this.startAutoBackup();

      return true;
    } catch (error) {
      console.error('Database initialization failed:', error);
      return false;
    }
  }

  // ==================== AUTO BACKUP ====================

  startAutoBackup(intervalMinutes = 1): void {
    if (this.autoBackupInterval) {
      clearInterval(this.autoBackupInterval);
    }

    this.autoBackupInterval = setInterval(async () => {
      await this.createBackup('auto');
    }, intervalMinutes * 60 * 1000);
  }

  stopAutoBackup(): void {
    if (this.autoBackupInterval) {
      clearInterval(this.autoBackupInterval);
      this.autoBackupInterval = null;
    }
  }

  async createBackup(type: 'auto' | 'manual' | 'critical'): Promise<DBBackup> {
    return await db.createBackup(type);
  }

  async restoreBackup(backupId: string): Promise<boolean> {
    return await db.restoreBackup(backupId);
  }

  async getBackups(): Promise<DBBackup[]> {
    return await db.backups.orderBy('timestamp').reverse().toArray();
  }

  // ==================== TRANSACTIONS ====================

  async createTransaction(data: Omit<DBTransaction, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<DBTransaction> {
    const id = `TXN-${Date.now()}`;
    const now = new Date().toISOString();
    
    const transaction: DBTransaction = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
      version: 1,
      isDeleted: false,
    };

    await db.transactions.add(transaction);
    
    // Trigger immediate backup for critical financial data
    if (data.category === 'Salary' || data.category === 'Inventory Purchase') {
      await this.createBackup('critical');
    }

    return transaction;
  }

  async getTransactions(options: {
    limit?: number;
    offset?: number;
    type?: 'income' | 'expense';
    startDate?: string;
    endDate?: string;
  } = {}): Promise<{ data: DBTransaction[]; total: number }> {
    let collection = db.transactions.orderBy('date').reverse();

    // Apply filters
    if (options.type) {
      collection = collection.filter(t => t.type === options.type && !t.isDeleted);
    } else {
      collection = collection.filter(t => !t.isDeleted);
    }

    if (options.startDate && options.endDate) {
      collection = collection.filter(t => t.date >= options.startDate! && t.date <= options.endDate!);
    }

    const total = await collection.count();

    if (options.offset) {
      collection = collection.offset(options.offset);
    }
    if (options.limit) {
      collection = collection.limit(options.limit);
    }

    const data = await collection.toArray();

    return { data, total };
  }

  async searchTransactions(query: string): Promise<DBTransaction[]> {
    const lowerQuery = query.toLowerCase();
    const all = await db.transactions.toArray();
    return all.filter(t => !t.isDeleted && (
      t.description.toLowerCase().includes(lowerQuery) ||
      t.category.toLowerCase().includes(lowerQuery) ||
      (t.patientName && t.patientName.toLowerCase().includes(lowerQuery))
    ));
  }

  async deleteTransaction(id: string, _userId?: string): Promise<boolean> {
    const tx = await db.transactions.get(id);
    if (!tx) return false;

    await db.transactions.update(id, {
      isDeleted: true,
      deletedAt: new Date().toISOString(),
    });

    return true;
  }

  // ==================== FINANCIAL STATS ====================

  async getFinancialStats(): Promise<FinancialStats> {
    const today = new Date().toISOString().split('T')[0];
    const currentMonth = today.substring(0, 7);

    // Daily stats
    const dailyTransactions = await db.transactions
      .filter(t => !t.isDeleted && t.date.startsWith(today))
      .toArray();

    const dailyIncome = dailyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const dailyExpenses = dailyTransactions
      .filter(t => t.type === 'expense' && t.category !== 'Salary')
      .reduce((sum, t) => sum + t.amount, 0);

    // Monthly stats
    const monthlyTransactions = await db.transactions
      .filter(t => !t.isDeleted && t.date.startsWith(currentMonth))
      .toArray();

    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const monthlyExpenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // All time stats
    const allTransactions = await db.transactions
      .filter(t => !t.isDeleted)
      .toArray();

    const allTimeIncome = allTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const allTimeExpenses = allTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      daily: {
        income: dailyIncome,
        expenses: dailyExpenses,
        net: dailyIncome - dailyExpenses,
      },
      monthly: {
        income: monthlyIncome,
        expenses: monthlyExpenses,
        net: monthlyIncome - monthlyExpenses,
      },
      allTime: {
        income: allTimeIncome,
        expenses: allTimeExpenses,
        net: allTimeIncome - allTimeExpenses,
      },
    };
  }

  // ==================== SALARIES ====================

  async createSalary(data: Omit<DBSalary, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<DBSalary> {
    const id = `SAL-${Date.now()}`;
    const now = new Date().toISOString();
    
    const salary: DBSalary = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
      version: 1,
      isDeleted: false,
    };

    await db.salaries.add(salary);
    await this.createBackup('critical');

    return salary;
  }

  async getSalaries(staffId?: string): Promise<DBSalary[]> {
    let collection = db.salaries.orderBy('paymentDate').reverse();
    
    if (staffId) {
      collection = collection.filter(s => s.staffId === staffId && !s.isDeleted);
    } else {
      collection = collection.filter(s => !s.isDeleted);
    }

    return await collection.toArray();
  }

  // ==================== UTILITIES ====================

  async createUtility(data: Omit<DBUtility, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<DBUtility> {
    const id = `UTL-${Date.now()}`;
    const now = new Date().toISOString();
    
    const utility: DBUtility = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
      version: 1,
      isDeleted: false,
    };

    await db.utilities.add(utility);

    return utility;
  }

  async getUtilities(): Promise<DBUtility[]> {
    return await db.utilities
      .orderBy('paymentDate')
      .reverse()
      .filter(u => !u.isDeleted)
      .toArray();
  }

  // ==================== EXPORT/IMPORT ====================

  async exportToJSON(): Promise<string> {
    return await db.exportToJSON();
  }

  async importFromJSON(json: string): Promise<boolean> {
    return await db.importFromJSON(json);
  }

  // ==================== AUDIT LOGS ====================

  async getAuditLogs(entity?: string, limit = 100): Promise<DBAuditLog[]> {
    let collection = db.auditLogs.orderBy('timestamp').reverse();
    
    if (entity) {
      collection = collection.filter(log => log.entity === entity);
    }

    return await collection.limit(limit).toArray();
  }
}

export const databaseService = DatabaseService.getInstance();
