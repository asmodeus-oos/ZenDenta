// ==================== DATABASE MODULE ====================
// Complete offline-first database system for Zendenta ERP

export { db, ZendentaDatabase } from './db';
export * from './schema';
export { databaseService } from './services/DatabaseService';
export type { FinancialStats } from './services/DatabaseService';
export {
  useDatabase,
  useFinancialStats,
  useTransactions,
  useSalaries,
  useUtilities,
  useBackups,
} from './hooks/useDatabase';
