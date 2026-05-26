// ==================== BASE REPOSITORY ====================
// Generic repository pattern for all entities

import { db } from '../db';
import { DBAuditLog } from '../schema';

export interface QueryOptions {
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterOptions {
  [key: string]: any;
}

export abstract class BaseRepository<T extends { id: string; isDeleted?: boolean; version?: number }> {
  protected table: any;
  protected entityName: string;

  constructor(table: any, entityName: string) {
    this.table = table;
    this.entityName = entityName;
  }

  // ==================== CRUD OPERATIONS ====================

  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<T> {
    const id = `${this.entityName.toUpperCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    
    const record = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
      version: 1,
    } as unknown as T;

    await this.table.add(record);
    
    await this.logAudit('CREATE', id, undefined, record);
    
    return record;
  }

  async findById(id: string): Promise<T | undefined> {
    return await this.table.get(id);
  }

  async findAll(options: QueryOptions = {}, filters: FilterOptions = {}): Promise<{ data: T[]; total: number }> {
    let collection = this.table.toCollection();

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        collection = collection.filter((item: T) => item[key as keyof T] === value);
      }
    });

    // Exclude soft deleted by default
    collection = collection.filter((item: T) => !item.isDeleted);

    const total = await collection.count();

    // Apply sorting
    if (options.sortBy) {
      collection = collection.sortBy(options.sortBy);
    }

    // Apply pagination
    if (options.offset) {
      collection = collection.offset(options.offset);
    }
    if (options.limit) {
      collection = collection.limit(options.limit);
    }

    const data = await collection.toArray();

    return { data, total };
  }

  async update(id: string, updates: Partial<T>, userId?: string, userName?: string): Promise<T | undefined> {
    const existing = await this.findById(id);
    if (!existing) return undefined;

    const oldValue = { ...existing };
    
    await this.table.update(id, {
      ...updates,
      updatedAt: new Date().toISOString(),
      version: (existing.version || 0) + 1,
    });

    const updated = await this.findById(id);
    
    await this.logAudit('UPDATE', id, oldValue, updated, userId, userName);
    
    return updated;
  }

  async delete(id: string, userId?: string, userName?: string): Promise<boolean> {
    const existing = await this.findById(id);
    if (!existing) return false;

    // Soft delete
    await this.table.update(id, {
      isDeleted: true,
      deletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await this.logAudit('DELETE', id, existing, undefined, userId, userName);
    
    return true;
  }

  async hardDelete(id: string): Promise<boolean> {
    await this.table.delete(id);
    return true;
  }

  async restore(id: string, userId?: string, userName?: string): Promise<T | undefined> {
    const existing = await this.table.get(id);
    if (!existing || !existing.isDeleted) return undefined;

    await this.table.update(id, {
      isDeleted: false,
      deletedAt: undefined,
      updatedAt: new Date().toISOString(),
    });

    const restored = await this.findById(id);
    
    await this.logAudit('RESTORE', id, undefined, restored, userId, userName);
    
    return restored;
  }

  // ==================== SEARCH & FILTER ====================

  async search(query: string, fields: (keyof T)[], options: QueryOptions = {}): Promise<{ data: T[]; total: number }> {
    const lowerQuery = query.toLowerCase();
    
    let collection = this.table.filter((item: T) => {
      if (item.isDeleted) return false;
      return fields.some(field => {
        const value = item[field];
        if (typeof value === 'string') {
          return value.toLowerCase().includes(lowerQuery);
        }
        return false;
      });
    });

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

  async findByDateRange(startDate: string, endDate: string, dateField: keyof T = 'createdAt' as keyof T): Promise<T[]> {
    return await this.table
      .filter((item: T) => {
        if (item.isDeleted) return false;
        const date = item[dateField] as unknown as string;
        return date >= startDate && date <= endDate;
      })
      .toArray();
  }

  // ==================== STATISTICS ====================

  async count(filters: FilterOptions = {}): Promise<number> {
    let collection = this.table.toCollection();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        collection = collection.filter((item: T) => item[key as keyof T] === value);
      }
    });

    return await collection.filter((item: T) => !item.isDeleted).count();
  }

  async sum(field: keyof T, filters: FilterOptions = {}): Promise<number> {
    const items = await this.findAll({}, filters);
    return items.data.reduce((sum, item) => {
      const value = item[field] as unknown as number;
      return sum + (value || 0);
    }, 0);
  }

  // ==================== AUDIT LOGGING ====================

  private async logAudit(
    action: DBAuditLog['action'],
    entityId: string,
    oldValue?: any,
    newValue?: any,
    userId?: string,
    userName?: string
  ): Promise<void> {
    const log: DBAuditLog = {
      id: `AUDIT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: userId || 'system',
      userName: userName || 'System',
      action,
      entity: this.entityName as DBAuditLog['entity'],
      entityId,
      oldValue,
      newValue,
      ipAddress: '127.0.0.1',
    };

    await db.auditLogs.add(log);
  }

  // ==================== EXPORT ====================

  async exportToJSON(filters: FilterOptions = {}): Promise<string> {
    const { data } = await this.findAll({}, filters);
    return JSON.stringify(data, null, 2);
  }
}
