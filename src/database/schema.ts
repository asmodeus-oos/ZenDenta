// ==================== DATABASE SCHEMA ====================
// Complete offline-first database schema for Zendenta ERP

export interface DBUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'dentist' | 'receptionist' | 'assistant' | 'accountant';
  avatar: string;
  phone: string;
  room?: string;
  specialty?: string;
  salary?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DBTransaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  date: string;
  patientId?: string;
  patientName?: string;
  description: string;
  method: 'cash' | 'card' | 'transfer' | 'mobile' | 'insurance';
  reference?: string;
  receiptImage?: string;
  createdBy: string;
  createdById: string;
  isDeleted: boolean;
  deletedAt?: string;
  deletedBy?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface DBSalary {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  amount: number;
  bonus: number;
  deductions: number;
  netPay: number;
  paymentType: 'day' | 'month';
  paymentDate: string;
  paymentMonth?: string;
  paymentDay?: string;
  status: 'pending' | 'paid';
  paidDate?: string;
  notes?: string;
  createdBy: string;
  isDeleted: boolean;
  deletedAt?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface DBUtility {
  id: string;
  type: 'electricity' | 'water' | 'gas' | 'internet' | 'phone' | 'rent' | 'other';
  customType?: string;
  amount: number;
  paymentType: 'day' | 'month';
  paymentDate: string;
  paymentMonth?: string;
  paymentDay?: string;
  dueDate?: string;
  paidDate?: string;
  status: 'pending' | 'paid' | 'overdue';
  provider: string;
  notes?: string;
  createdBy: string;
  isDeleted: boolean;
  deletedAt?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface DBExtraCost {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
  paymentType: 'day' | 'month';
  paymentDate: string;
  paymentMonth?: string;
  paymentDay?: string;
  notes?: string;
  createdBy: string;
  isDeleted: boolean;
  deletedAt?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface DBAuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE' | 'BACKUP' | 'RESTORE_BACKUP';
  entity: 'Transaction' | 'Salary' | 'Utility' | 'ExtraCost' | 'User' | 'Backup';
  entityId: string;
  oldValue?: any;
  newValue?: any;
  ipAddress: string;
}

export interface DBBackup {
  id: string;
  timestamp: string;
  type: 'auto' | 'manual' | 'critical';
  size: number;
  data: any;
  verified: boolean;
  compressed: boolean;
}

export interface DBRecycleBin {
  id: string;
  originalId: string;
  entityType: 'Transaction' | 'Salary' | 'Utility' | 'ExtraCost';
  data: any;
  deletedAt: string;
  deletedBy: string;
  expiresAt: string;
}

export interface DBSettings {
  id: string;
  key: string;
  value: any;
  updatedAt: string;
}

// Database Version for Migrations
export const DB_VERSION = 1;

// Table Names
export const TABLES = {
  USERS: 'users',
  TRANSACTIONS: 'transactions',
  SALARIES: 'salaries',
  UTILITIES: 'utilities',
  EXTRA_COSTS: 'extraCosts',
  AUDIT_LOGS: 'auditLogs',
  BACKUPS: 'backups',
  RECYCLE_BIN: 'recycleBin',
  SETTINGS: 'settings',
} as const;
