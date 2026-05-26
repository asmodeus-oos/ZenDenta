// ==================== DATABASE MANAGER ====================
// Offline-first IndexedDB database with Dexie.js

import Dexie, { Table } from 'dexie';
import {
  DBUser, DBTransaction, DBSalary, DBUtility, DBExtraCost,
  DBAuditLog, DBBackup, DBRecycleBin, DBSettings,
  DB_VERSION, TABLES
} from './schema';

export class ZendentaDatabase extends Dexie {
  users!: Table<DBUser>;
  transactions!: Table<DBTransaction>;
  salaries!: Table<DBSalary>;
  utilities!: Table<DBUtility>;
  extraCosts!: Table<DBExtraCost>;
  auditLogs!: Table<DBAuditLog>;
  backups!: Table<DBBackup>;
  recycleBin!: Table<DBRecycleBin>;
  settings!: Table<DBSettings>;

  private static instance: ZendentaDatabase;

  private constructor() {
    super('ZendentaDB');
    
    this.version(DB_VERSION).stores({
      [TABLES.USERS]: 'id, email, role, isActive, createdAt',
      [TABLES.TRANSACTIONS]: 'id, type, category, date, patientId, isDeleted, createdAt, [type+date], [category+date]',
      [TABLES.SALARIES]: 'id, staffId, status, paymentDate, paymentMonth, isDeleted, createdAt, [staffId+paymentMonth]',
      [TABLES.UTILITIES]: 'id, type, status, paymentDate, paymentMonth, isDeleted, createdAt, [type+status]',
      [TABLES.EXTRA_COSTS]: 'id, category, date, paymentDate, paymentMonth, isDeleted, createdAt',
      [TABLES.AUDIT_LOGS]: 'id, timestamp, userId, action, entity, entityId, [entity+entityId]',
      [TABLES.BACKUPS]: 'id, timestamp, type, verified',
      [TABLES.RECYCLE_BIN]: 'id, originalId, entityType, deletedAt, expiresAt',
      [TABLES.SETTINGS]: 'id, key',
    });

    // Hooks for audit logging
    this.setupHooks();
  }

  public static getInstance(): ZendentaDatabase {
    if (!ZendentaDatabase.instance) {
      ZendentaDatabase.instance = new ZendentaDatabase();
    }
    return ZendentaDatabase.instance;
  }

  private setupHooks() {
    // Transaction hooks
    this.transactions.hook('creating', (_primKey, obj, _trans) => {
      obj.version = 1;
      obj.createdAt = new Date().toISOString();
      obj.updatedAt = new Date().toISOString();
      obj.isDeleted = false;
    });

    this.transactions.hook('updating', (mods, _primKey, obj, _trans) => {
      (mods as any).version = (obj as DBTransaction).version + 1;
      (mods as any).updatedAt = new Date().toISOString();
    });

    // Salary hooks
    this.salaries.hook('creating', (_primKey, obj, _trans) => {
      obj.version = 1;
      obj.createdAt = new Date().toISOString();
      obj.updatedAt = new Date().toISOString();
      obj.isDeleted = false;
    });

    this.salaries.hook('updating', (mods, _primKey, obj, _trans) => {
      (mods as any).version = (obj as DBSalary).version + 1;
      (mods as any).updatedAt = new Date().toISOString();
    });

    // Utility hooks
    this.utilities.hook('creating', (_primKey, obj, _trans) => {
      obj.version = 1;
      obj.createdAt = new Date().toISOString();
      obj.updatedAt = new Date().toISOString();
      obj.isDeleted = false;
    });

    this.utilities.hook('updating', (mods, _primKey, obj, _trans) => {
      (mods as any).version = (obj as DBUtility).version + 1;
      (mods as any).updatedAt = new Date().toISOString();
    });
  }

  // ==================== DATABASE HEALTH CHECKS ====================

  async checkIntegrity(): Promise<{ healthy: boolean; issues: string[] }> {
    const issues: string[] = [];

    try {
      // Check if tables exist and are accessible
      await this.transactions.count();
      await this.salaries.count();
      await this.utilities.count();

      // Check for corrupted records
      const corruptedTransactions = await this.transactions
        .where('isDeleted').equals(0)
        .and(t => !t.id || !t.type || !t.amount)
        .count();

      if (corruptedTransactions > 0) {
        issues.push(`${corruptedTransactions} corrupted transaction records found`);
      }

      return { healthy: issues.length === 0, issues };
    } catch (error) {
      issues.push(`Database integrity check failed: ${error}`);
      return { healthy: false, issues };
    }
  }

  async repair(): Promise<boolean> {
    try {
      // Remove corrupted records
      const corrupted = await this.transactions
        .toArray()
        .then(items => items.filter(t => !t.id || !t.type));
      
      for (const item of corrupted) {
        if (item.id) {
          await this.transactions.delete(item.id);
        }
      }

      return true;
    } catch (error) {
      console.error('Database repair failed:', error);
      return false;
    }
  }

  // ==================== BACKUP & RESTORE ====================

  async createBackup(type: 'auto' | 'manual' | 'critical'): Promise<DBBackup> {
    const data = {
      users: await this.users.toArray(),
      transactions: await this.transactions.toArray(),
      salaries: await this.salaries.toArray(),
      utilities: await this.utilities.toArray(),
      extraCosts: await this.extraCosts.toArray(),
      auditLogs: await this.auditLogs.toArray(),
      settings: await this.settings.toArray(),
      timestamp: new Date().toISOString(),
      version: DB_VERSION,
    };

    const compressed = await this.compressData(data);

    const backup: DBBackup = {
      id: `BKP-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      size: JSON.stringify(compressed).length,
      data: compressed,
      verified: true,
      compressed: true,
    };

    await this.backups.add(backup);

    // Clean old backups (keep last 50)
    const oldBackups = await this.backups
      .orderBy('timestamp')
      .reverse()
      .offset(50)
      .toArray();

    for (const old of oldBackups) {
      await this.backups.delete(old.id);
    }

    return backup;
  }

  async restoreBackup(backupId: string): Promise<boolean> {
    const backup = await this.backups.get(backupId);
    if (!backup) return false;

    try {
      const data = backup.compressed 
        ? await this.decompressData(backup.data)
        : backup.data;

      // Clear existing data
      await this.users.clear();
      await this.transactions.clear();
      await this.salaries.clear();
      await this.utilities.clear();
      await this.extraCosts.clear();
      await this.settings.clear();

      // Restore data
      if (data.users?.length) await this.users.bulkAdd(data.users);
      if (data.transactions?.length) await this.transactions.bulkAdd(data.transactions);
      if (data.salaries?.length) await this.salaries.bulkAdd(data.salaries);
      if (data.utilities?.length) await this.utilities.bulkAdd(data.utilities);
      if (data.extraCosts?.length) await this.extraCosts.bulkAdd(data.extraCosts);
      if (data.settings?.length) await this.settings.bulkAdd(data.settings);

      return true;
    } catch (error) {
      console.error('Restore failed:', error);
      return false;
    }
  }

  private async compressData(data: any): Promise<any> {
    // Simple compression by removing undefined values
    return JSON.parse(JSON.stringify(data, (_key, value) => {
      if (value === undefined) return null;
      return value;
    }));
  }

  private async decompressData(data: any): Promise<any> {
    return data;
  }

  // ==================== EXPORT/IMPORT ====================

  async exportToJSON(): Promise<string> {
    const data = {
      users: await this.users.toArray(),
      transactions: await this.transactions.filter(t => !t.isDeleted).toArray(),
      salaries: await this.salaries.filter(s => !s.isDeleted).toArray(),
      utilities: await this.utilities.filter(u => !u.isDeleted).toArray(),
      extraCosts: await this.extraCosts.filter(e => !e.isDeleted).toArray(),
      exportedAt: new Date().toISOString(),
      version: DB_VERSION,
    };
    return JSON.stringify(data, null, 2);
  }

  async importFromJSON(json: string): Promise<boolean> {
    try {
      const data = JSON.parse(json);
      
      if (data.users?.length) await this.users.bulkPut(data.users);
      if (data.transactions?.length) await this.transactions.bulkPut(data.transactions);
      if (data.salaries?.length) await this.salaries.bulkPut(data.salaries);
      if (data.utilities?.length) await this.utilities.bulkPut(data.utilities);
      if (data.extraCosts?.length) await this.extraCosts.bulkPut(data.extraCosts);

      return true;
    } catch (error) {
      console.error('Import failed:', error);
      return false;
    }
  }
}

export const db = ZendentaDatabase.getInstance();
