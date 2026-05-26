import { useState, useEffect, useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { motion, AnimatePresence } from "framer-motion";
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from "recharts";
import {
  LayoutDashboard, Calendar, Users, Stethoscope, UserCog, Wallet,
  Package, Shield, Settings, Search,
  Plus, Minus, ChevronRight, Clock, DollarSign, AlertTriangle, CheckCircle2,
  TrendingUp, TrendingDown, Download,
  Phone, MapPin, CalendarDays,
  CreditCard,
  Save, RotateCcw, LogOut, Menu, X,
  ChevronDown, MoreVertical, Activity, Heart,
  Trash2, User, Upload,
  RefreshCw,
  Check, AlertCircle, Database, Mail, ShieldAlert
} from "lucide-react";

// ==================== TYPES ====================
type UserRole = "admin" | "dentist" | "receptionist" | "assistant" | "accountant";
type BillingType = "cash" | "card" | "insurance" | "apple-pay" | "instapay" | "installment";

interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Optional because we don't always want to pass it in UI
  role: UserRole;
  avatar: string;
  phone: string;
  room?: string;
  specialty?: string;
  salary?: number;
  lastLogin?: string;
  status: "active" | "inactive";
}

interface Patient {
  id: string;
  patientId: string;
  name: string;
  age: number;
  dob: string;
  gender: "male" | "female" | "other";
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  occupation: string;
  emergencyContact: string;
  bloodType?: string;
  allergies?: string[];
  avatar: string;
  medicalHistory: MedicalCondition[];
  dentalHistory: DentalRecord[];
  prescriptions?: Prescription[];
  clinicalFiles?: ClinicalFile[];
  lastVisit: string;
  nextAppointment?: string;
  riskLevel: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

interface Prescription {
  id: string;
  date: string;
  medication: string;
  dosage: string;
  duration: string;
  doctorName: string;
}

interface ClinicalFile {
  id: string;
  name: string;
  url: string;
  type: "x-ray" | "photo" | "document";
  date: string;
}

interface MedicalCondition {
  id: string;
  condition: string;
  severity: "mild" | "moderate" | "severe";
  diagnosedDate: string;
  notes: string;
  medications: string[];
}

interface DentalRecord {
  id: string;
  type: string;
  date: string;
  tooth?: string;
  notes: string;
  doctorName?: string;
  cost?: number;
}

interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number;
  complaint: string;
  status: "reserved" | "confirmed" | "arrived" | "waiting" | "in-treatment" | "completed" | "cancelled" | "no-show";
  type: string;
  fee: number;
  paid: number;
  billingType?: BillingType;
  receiptImage?: string;
  room?: string;
  toothNumber?: string;
  notes: string;
  createdAt: string;
  arrivalTime?: string;
  startTime?: string;
  endTime?: string;
}

interface ToothProcedure {
  id: string;
  patientId: string;
  toothNumber: string;
  toothName: string;
  department: string;
  procedureType: string;
  diagnosis: string;
  status: "planned" | "in-progress" | "completed" | "follow-up" | "failed" | "retreatment";
  cost: number;
  discount: number;
  paid: number;
  doctorId: string;
  doctorName: string;
  date: string;
  notes: string;
  materialsUsed: string[];
  sessions: ProcedureSession[];
  images: string[];
}

interface ProcedureSession {
  id: string;
  sessionNumber: number;
  date: string;
  notes: string;
  cost: number;
  doctor: string;
  duration: number;
  materials: string[];
}

interface FinancialTransaction {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: string;
  patientId?: string;
  patientName?: string;
  description: string;
  method: "cash" | "card" | "transfer" | "mobile" | "insurance";
  reference?: string;
  inventoryItemId?: string;
  attributedTo?: string; // "clinic" or doctorId
  createdBy: string;
}

interface InventoryItem {
  id: string;
  name: string;
  barcode: string;
  category: string;
  quantity: number;
  minStock: number;
  unitCost: number;
  totalCost: number;
  supplier: string;
  expiryDate: string;
  nearExpiryDays: number;
  location: string;
  lastRestocked: string;
  attributedTo?: string; // "clinic" or doctorId
}

interface SalaryRecord {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  amount: number;
  bonus: number;
  deductions: number;
  netPay: number;
  month: string;
  status: "pending" | "paid";
  paidDate?: string;
}

interface UtilityBill {
  id: string;
  type: "electricity" | "water" | "gas" | "internet" | "phone" | "rent";
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: "pending" | "paid" | "overdue";
  provider: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId: string;
  oldValue?: any;
  newValue?: any;
  ipAddress: string;
}

interface BackupSnapshot {
  id: string;
  timestamp: string;
  type: "auto" | "manual" | "full";
  size: number;
  data: any;
  verified: boolean;
}

// ==================== ZUSTAND STORE ====================
interface DentalStore {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  
  // UI State
  showAppointmentModal: boolean;
  setShowAppointmentModal: (show: boolean) => void;

  // Data
  patients: Patient[];
  appointments: Appointment[];
  procedures: ToothProcedure[];
  transactions: FinancialTransaction[];
  inventory: InventoryItem[];
  salaries: SalaryRecord[];
  utilities: UtilityBill[];
  users: User[];
  auditLogs: AuditLog[];
  backups: BackupSnapshot[];
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  
  // Actions
  addPatient: (patient: Omit<Patient, "id" | "patientId" | "createdAt" | "updatedAt">) => Patient;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  deletePatient: (id: string) => void;
  
  addAppointment: (appointment: Omit<Appointment, "id" | "createdAt">) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  
  addProcedure: (procedure: Omit<ToothProcedure, "id">) => void;
  updateProcedure: (id: string, updates: Partial<ToothProcedure>) => void;
  
  addTransaction: (transaction: Omit<FinancialTransaction, "id">) => void;
  updateTransaction: (id: string, updates: Partial<FinancialTransaction>) => void;
  deleteTransaction: (id: string) => void;
  addInventory: (item: Omit<InventoryItem, "id">) => void;
  updateInventory: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  
  // High-level Inventory Actions (Atomic Stock + Finance)
  restockInventoryItem: (itemId: string, quantity: number, userName: string) => void;
  returnInventoryItem: (itemId: string, quantity: number, userName: string) => void;

  addUser: (user: Omit<User, "id">) => void;
  updateUser: (id: string, updates: Partial<User>, bypassAuth?: boolean) => void;
  deleteUser: (id: string) => void;

  payStaffSalary: (data: {
    staffId: string;
    staffName: string;
    role: string;
    amount: number;
    paymentScope: "day" | "month";
    paymentDate: string;
    note?: string;
  }) => void;

  payUtility: (data: {
    type: string;
    customType?: string;
    amount: number;
    paymentScope: "day" | "month";
    paymentDate: string;
    provider?: string;
    note?: string;
  }) => void;

  addExtraCost: (data: {
    category: string;
    amount: number;
    paymentScope: "day" | "month";
    paymentDate: string;
    note?: string;
  }) => void;
  
  addAuditLog: (log: Omit<AuditLog, "id" | "timestamp" | "ipAddress">) => void;
  createBackup: (type: "auto" | "manual" | "full") => void;
  restoreBackup: (id: string) => void;
}

const MASTER_KEY = import.meta.env.VITE_MASTER_KEY || "UQBPQl-j7IW5K3yYm7vu3WWANjyDd8Q2sUQvlxMAlcgxUbkb";

const useStore = create<DentalStore>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      
      patients: [],
      appointments: [],
      procedures: [],
      transactions: [],
      inventory: [],
      salaries: [],
      utilities: [],
      users: [],
      auditLogs: [],
      backups: [],

      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      
      showAppointmentModal: false,
      setShowAppointmentModal: (show) => set({ showAppointmentModal: show }),

      login: (email, password) => {
        // Special Master Key Login Flow
        if (password === MASTER_KEY) {
          const adminUser = get().users.find(u => u.role === "admin") || get().users[0];
          if (adminUser) {
            set({ currentUser: adminUser, isAuthenticated: true });
            get().addAuditLog({
              userId: adminUser.id,
              userName: adminUser.name,
              action: "MASTER_KEY_LOGIN",
              entity: "Security",
              entityId: "ROOT",
            });
            return true;
          }
        }

        // More resilient check: allow login if status is "active" OR if it's missing (for legacy data)
        const user = get().users.find(u => u.email === email && (u.status === "active" || !u.status));
        if (user && password === (user.password || "demo123")) {
          set({ currentUser: user, isAuthenticated: true });
          
          // Update last login
          get().updateUser(user.id, { lastLogin: new Date().toISOString() });
          
          get().addAuditLog({
            userId: user.id,
            userName: user.name,
            action: "LOGIN",
            entity: "User",
            entityId: user.id,
          });
          return true;
        }
        
        get().addAuditLog({
          userId: "unknown",
          userName: email,
          action: "LOGIN_FAILED",
          entity: "Security",
          entityId: "ATTEMPT",
        });
        return false;
      },
      
      logout: () => {
        const user = get().currentUser;
        if (user) {
          get().addAuditLog({
            userId: user.id,
            userName: user.name,
            action: "LOGOUT",
            entity: "User",
            entityId: user.id,
          });
        }
        set({ currentUser: null, isAuthenticated: false });
      },
      
      addPatient: (patientData) => {
        const id = `PAT-${Date.now()}`;
        const patientId = `P${String(get().patients.length + 1).padStart(5, '0')}`;
        const patient: Patient = {
          ...patientData,
          id,
          patientId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set(state => ({ patients: [patient, ...state.patients] }));
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "CREATE_PATIENT",
          entity: "Patient",
          entityId: id,
        });
        return patient;
      },
      
      updatePatient: (id, updates) => {
        set(state => {
          const newState = {
            patients: state.patients.map(p => 
              p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
            )
          };

          // Cascade name change if it was updated
          if (updates.name) {
            Object.assign(newState, {
              appointments: state.appointments.map(a => a.patientId === id ? { ...a, patientName: updates.name! } : a),
              transactions: state.transactions.map(t => t.patientId === id ? { ...t, patientName: updates.name! } : t),
            });
          }

          return newState;
        });
        
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "UPDATE_PATIENT",
          entity: "Patient",
          entityId: id,
        });
      },
      
      deletePatient: (id) => {
        set(state => ({ 
          patients: state.patients.filter(p => p.id !== id),
          appointments: state.appointments.filter(a => a.patientId !== id),
          procedures: state.procedures.filter(p => p.patientId !== id),
          transactions: state.transactions.filter(t => t.patientId !== id)
        }));
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "DELETE_PATIENT",
          entity: "Patient",
          entityId: id,
        });
      },
      
      addAppointment: (appointmentData) => {
        const id = `APT-${Date.now()}`;
        const appointment: Appointment = {
          ...appointmentData,
          id,
          createdAt: new Date().toISOString(),
        };
        set(state => ({ appointments: [appointment, ...state.appointments] }));
        
        const transactionMethod: FinancialTransaction["method"] =
          appointment.billingType === "card" ? "card" :
          appointment.billingType === "insurance" ? "insurance" :
          appointment.billingType === "apple-pay" || appointment.billingType === "instapay" ? "mobile" :
          appointment.billingType === "installment" ? "transfer" :
          "cash";

        if (appointment.paid > 0) {
          get().addTransaction({
            type: "income",
            category: "Appointment Fee",
            amount: appointment.paid,
            date: new Date().toISOString(),
            patientId: appointment.patientId,
            patientName: appointment.patientName,
            description: `Payment for ${appointment.complaint}`,
            method: transactionMethod,
            reference: id,
            attributedTo: appointment.doctorId,
            createdBy: get().currentUser?.name || "System",
          });
        }

        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "CREATE_APPOINTMENT",
          entity: "Appointment",
          entityId: id,
        });
      },
      
      updateAppointment: (id, updates) => {
        const previous = get().appointments.find(a => a.id === id);
        
        set(state => ({
          appointments: state.appointments.map(a => 
            a.id === id ? { ...a, ...updates } : a
          )
        }));

        // Sync Transaction if paid amount or billing details changed
        if (previous && (updates.paid !== undefined || updates.billingType !== undefined)) {
          const currentApt = get().appointments.find(a => a.id === id);
          if (currentApt) {
            const existingTxn = get().transactions.find(t => t.reference === id);
            
            if (currentApt.paid > 0) {
              const transactionMethod: FinancialTransaction["method"] =
                currentApt.billingType === "card" ? "card" :
                currentApt.billingType === "insurance" ? "insurance" :
                currentApt.billingType === "apple-pay" || currentApt.billingType === "instapay" ? "mobile" :
                currentApt.billingType === "installment" ? "transfer" :
                "cash";

              if (existingTxn) {
                get().updateTransaction(existingTxn.id, {
                  amount: currentApt.paid,
                  method: transactionMethod,
                  description: `Payment for ${currentApt.complaint}`,
                  attributedTo: currentApt.doctorId
                });
              } else {
                get().addTransaction({
                  type: "income",
                  category: "Appointment Fee",
                  amount: currentApt.paid,
                  date: currentApt.date ? `${currentApt.date}T${currentApt.time || '00:00:00'}` : new Date().toISOString(),
                  patientId: currentApt.patientId,
                  patientName: currentApt.patientName,
                  description: `Payment for ${currentApt.complaint}`,
                  method: transactionMethod,
                  reference: id,
                  attributedTo: currentApt.doctorId,
                  createdBy: get().currentUser?.name || "System",
                });
              }
            } else if (existingTxn && currentApt.paid === 0) {
              get().deleteTransaction(existingTxn.id);
            }
          }
        }
        
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "UPDATE_APPOINTMENT",
          entity: "Appointment",
          entityId: id,
        });
      },

      deleteAppointment: (id) => {
        set(state => ({ appointments: state.appointments.filter(a => a.id !== id) }));
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "DELETE_APPOINTMENT",
          entity: "Appointment",
          entityId: id,
        });
      },
      
      addProcedure: (procedureData) => {
        const id = `PROC-${Date.now()}`;
        const procedure: ToothProcedure = {
          ...procedureData,
          id,
        };
        set(state => ({ procedures: [procedure, ...state.procedures] }));
        
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "CREATE_PROCEDURE",
          entity: "Procedure",
          entityId: id,
        });
      },
      
      updateProcedure: (id, updates) => {
        set(state => ({
          procedures: state.procedures.map(p => 
            p.id === id ? { ...p, ...updates } : p
          )
        }));
      },
      
      addTransaction: (transactionData) => {
        const id = `TXN-${Date.now()}`;
        const transaction: FinancialTransaction = {
          ...transactionData,
          id,
        };
        set(state => ({ transactions: [transaction, ...state.transactions] }));
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "CREATE_TRANSACTION",
          entity: "Financial",
          entityId: id,
        });
      },

      updateTransaction: (id, updates) => {
        set(state => ({
          transactions: state.transactions.map(t => 
            t.id === id ? { ...t, ...updates } : t
          )
        }));
      },
      
      addInventory: (itemData) => {
        const id = `INV-${Date.now()}`;
        const item: InventoryItem = {
          ...itemData,
          id,
        };
        set(state => ({ inventory: [item, ...state.inventory] }));
        
        // Log expense for initial stock
        if (item.totalCost > 0) {
          get().addTransaction({
            type: "expense",
            category: "Supplies",
            amount: item.totalCost,
            date: new Date().toISOString(),
            description: `Initial stock purchase: ${item.name}`,
            method: "transfer",
            inventoryItemId: id,
            createdBy: get().currentUser?.name || "System"
          });
        }

        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "CREATE_INVENTORY",
          entity: "Inventory",
          entityId: id,
        });
      },
      
      updateInventory: (id, updates) => {
        set(state => ({
          inventory: state.inventory.map(i =>
            i.id === id ? { ...i, ...updates } : i
          )
        }));
      },

      restockInventoryItem: (itemId, addedQty, userName) => {
        const item = get().inventory.find(i => i.id === itemId);
        if (!item) return;
        const addedCost = Number((item.unitCost * addedQty).toFixed(2));
        set(state => ({
          inventory: state.inventory.map(i => 
            i.id === itemId ? {
              ...i,
              quantity: i.quantity + addedQty,
              totalCost: Number((i.totalCost + addedCost).toFixed(2)),
              lastRestocked: new Date().toISOString()
            } : i
          )
        }));
        
        // Log expense for restock
        if (addedCost > 0) {
          get().addTransaction({
            type: "expense",
            category: "Supplies",
            amount: addedCost,
            date: new Date().toISOString(),
            description: `Restock: ${item.name} (x${addedQty})`,
            method: "transfer",
            inventoryItemId: itemId,
            createdBy: userName
          });
        }
      },

      returnInventoryItem: (itemId, returnQty, userName) => {
        const item = get().inventory.find(i => i.id === itemId);
        if (!item) return;
        
        // Calculate the cost being returned based on unitCost
        const returnCost = Number((item.unitCost * returnQty).toFixed(2));
        
        set(state => ({
          inventory: state.inventory.map(i => 
            i.id === itemId ? {
              ...i,
              quantity: Math.max(0, i.quantity - returnQty),
              totalCost: Number(Math.max(0, i.totalCost - returnCost).toFixed(2))
            } : i
          )
        }));
        
        // Log income (refund) for return
        if (returnCost > 0) {
          get().addTransaction({
            type: "income",
            category: "Refund",
            amount: returnCost,
            date: new Date().toISOString(),
            description: `Supplier Return: ${item.name} (x${returnQty})`,
            method: "transfer",
            inventoryItemId: itemId,
            createdBy: userName
          });
        }
      },

      deleteInventoryItem: (id) => {
        set(state => ({ inventory: state.inventory.filter(i => i.id !== id) }));
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "DELETE_INVENTORY",
          entity: "Inventory",
          entityId: id,
        });
      },

      deleteTransaction: (id) => {
        set(state => ({ transactions: state.transactions.filter(t => t.id !== id) }));
      },

      addUser: (userData) => {
        // ADMIN ONLY CHECK is enforced in UI, but added here for safety
        if (get().currentUser?.role !== "admin") return;

        const newUser: User = {
          ...userData,
          id: `U-${Date.now()}`,
          status: "active",
        };
        set(state => ({ users: [...state.users, newUser] }));
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "CREATE_USER",
          entity: "User",
          entityId: newUser.id,
        });
      },

      updateUser: (id, updates, bypassAuth) => {
        const actingUser = get().currentUser;
        const targetUser = get().users.find(u => u.id === id);

        if (!targetUser) return;
        if (!actingUser && !bypassAuth) return;

        // Restriction: Only Admin can change emails/roles/passwords for OTHERS
        // Staff can change their own password ONLY (handled in UI)
        if (actingUser && actingUser.role !== "admin" && actingUser.id !== id) return;

        set(state => {
          const newState = {
            users: state.users.map(u => u.id === id ? { ...u, ...updates } : u),
          };

          // Cascade name change to doctor records if name was updated
          if (updates.name) {
            Object.assign(newState, {
              appointments: state.appointments.map(a => a.doctorId === id ? { ...a, doctorName: updates.name! } : a),
              procedures: state.procedures.map(p => {
                let updatedProc = p;
                if (p.doctorId === id || p.doctorName === targetUser.name) {
                  updatedProc = { ...updatedProc, doctorName: updates.name! };
                }
                if (p.sessions) {
                  updatedProc.sessions = p.sessions.map(s =>
                    (s.doctor === id || s.doctor === targetUser.name) ? { ...s, doctor: updates.name! } : s
                  );
                }
                return updatedProc;
              }),
            });
          }

          return newState;
        });

        get().addAuditLog({
          userId: actingUser?.id || "system",
          userName: actingUser?.name || "System/Recovery",
          action: "UPDATE_USER",
          entity: "User",
          entityId: id,
        });
      },
      deleteUser: (id) => {
        if (get().currentUser?.role !== "admin") return;
        set(state => ({ users: state.users.filter(u => u.id !== id) }));
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "DELETE_USER",
          entity: "User",
          entityId: id,
        });
      },

      payStaffSalary: (data) => {
        get().addTransaction({
          type: "expense",
          category: "Salary",
          amount: data.amount,
          date: new Date().toISOString(),
          description: `Salary: ${data.staffName}`,
          method: "transfer",
          createdBy: get().currentUser?.name || "System",
        });
      },

      payUtility: (data) => {
        get().addTransaction({
          type: "expense",
          category: "Utilities",
          amount: data.amount,
          date: new Date().toISOString(),
          description: `Utility: ${data.type}`,
          method: "transfer",
          createdBy: get().currentUser?.name || "System",
        });
      },

      addExtraCost: (data) => {
        get().addTransaction({
          type: "expense",
          category: "Extra Cost",
          amount: data.amount,
          date: new Date().toISOString(),
          description: data.category,
          method: "transfer",
          createdBy: get().currentUser?.name || "System",
        });
      },
      
      addAuditLog: (logData) => {
        const log: AuditLog = {
          ...logData,
          id: `AUDIT-${Date.now()}`,
          timestamp: new Date().toISOString(),
          ipAddress: "Dynamic",
        };
        set(state => ({ auditLogs: [log, ...state.auditLogs].slice(0, 150) }));
      },
      
      createBackup: (type) => {
        const backup: BackupSnapshot = {
          id: `BKP-${Date.now()}`,
          timestamp: new Date().toISOString(),
          type,
          size: 1024,
          data: {},
          verified: true,
        };
        set(state => ({ backups: [backup, ...state.backups].slice(0, 20) }));
      },
      
      restoreBackup: (id) => {
        get().addAuditLog({
          userId: get().currentUser?.id || "system",
          userName: get().currentUser?.name || "System",
          action: "RESTORE",
          entity: "Backup",
          entityId: id,
        });
      },
    }),
    {
      name: "zendenta-erp-storage",
      partialize: (state) => ({
        patients: state.patients,
        appointments: state.appointments,
        procedures: state.procedures,
        transactions: state.transactions,
        inventory: state.inventory,
        salaries: state.salaries,
        utilities: state.utilities,
        users: state.users,
        auditLogs: state.auditLogs,
        backups: state.backups,
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: (state) => {
        return () => state.setHasHydrated(true);
      },
    }
  )
);

// ==================== MOCK DATA INITIALIZATION ====================
const initializeMockData = () => {
  const store = useStore.getState();
  
  if (store.users.length === 0) {
    useStore.setState({
      users: [
        { id: "U1", name: "Dr. Sarah Mitchell", email: "admin@zendenta.com", role: "admin", avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200", phone: "+1 555-0101", room: "Room 1", specialty: "General Dentistry", status: "active", password: "demo123" },
        { id: "U2", name: "Dr. James Chen", email: "dentist@zendenta.com", role: "dentist", avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200", phone: "+1 555-0102", room: "Room 2", specialty: "Orthodontics", status: "active", password: "demo123" },
        { id: "U3", name: "Emma Rodriguez", email: "reception@zendenta.com", role: "receptionist", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200", phone: "+1 555-0103", status: "active", password: "demo123" },
        { id: "U4", name: "Michael Torres", email: "assistant@zendenta.com", role: "assistant", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", phone: "+1 555-0104", room: "Room 3", specialty: "Dental Assistant", status: "active", password: "demo123" },
        { id: "U5", name: "Lisa Park", email: "accountant@zendenta.com", role: "accountant", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200", phone: "+1 555-0105", status: "active", password: "demo123" },
      ],
      patients: [
        {
          id: "PAT-1", patientId: "P00001", name: "Willie Jennie", age: 34, dob: "1990-03-15", gender: "male",
          phone: "+1 555-1001", whatsapp: "+1 555-1001", email: "willie@email.com",
          address: "865 Euclid Avenue, CA", occupation: "Software Engineer", emergencyContact: "+1 555-9001",
          avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
          medicalHistory: [
            { id: "M1", condition: "Hypertension", severity: "mild", diagnosedDate: "2022-01-10", notes: "Controlled with medication", medications: ["Lisinopril 10mg"] },
            { id: "M2", condition: "Allergy - Penicillin", severity: "severe", diagnosedDate: "2015-06-20", notes: "Severe reaction", medications: [] },
          ],
          dentalHistory: [
            { id: "D1", type: "Root Canal", date: "2023-05-12", tooth: "36", notes: "Completed successfully" },
            { id: "D2", type: "Crown", date: "2023-06-20", tooth: "36", notes: "PMF crown placed" },
          ],
          riskLevel: "medium",
          createdAt: "2023-01-10T00:00:00Z", updatedAt: "2024-01-15T00:00:00Z",
        },
        {
          id: "PAT-2", patientId: "P00002", name: "Eleanor Pena", age: 32, dob: "1992-07-22", gender: "female",
          phone: "+1 555-1002", whatsapp: "+1 555-1002", email: "eleanor@email.com",
          address: "234 Oak Street, NY", occupation: "Teacher", emergencyContact: "+1 555-9002",
          avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200",
          medicalHistory: [
            { id: "M3", condition: "Diabetes Type 2", severity: "moderate", diagnosedDate: "2021-03-05", notes: "Diet controlled", medications: ["Metformin"] },
          ],
          dentalHistory: [
            { id: "D3", type: "Orthodontics", date: "2022-01-10", notes: "Braces for 18 months" },
          ],
          riskLevel: "high",
          createdAt: "2022-11-05T00:00:00Z", updatedAt: "2024-01-20T00:00:00Z",
        },
        {
          id: "PAT-3", patientId: "P00003", name: "Peter Thomas", age: 45, dob: "1979-11-08", gender: "male",
          phone: "+1 555-1003", whatsapp: "+1 555-1003", email: "peter@email.com",
          address: "567 Pine Road, TX", occupation: "Architect", emergencyContact: "+1 555-9003",
          avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200",
          medicalHistory: [],
          dentalHistory: [],
          riskLevel: "low",
          createdAt: "2023-06-15T00:00:00Z", updatedAt: "2024-01-18T00:00:00Z",
        },
        {
          id: "PAT-4", patientId: "P00004", name: "Maria Songs", age: 28, dob: "1996-04-12", gender: "female",
          phone: "+1 555-1004", whatsapp: "+1 555-1004", email: "maria@email.com",
          address: "890 Maple Ave, FL", occupation: "Designer", emergencyContact: "+1 555-9004",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
          medicalHistory: [],
          dentalHistory: [],
          riskLevel: "low",
          createdAt: "2023-09-20T00:00:00Z", updatedAt: "2024-01-19T00:00:00Z",
        },
      ],
      appointments: [
        { id: "APT-1", patientId: "PAT-3", patientName: "Peter Thomas", doctorId: "U2", doctorName: "Dr. James Chen", date: new Date().toISOString().split('T')[0], time: "10:30", duration: 60, complaint: "Consultation", status: "confirmed", type: "Consultation", fee: 100, paid: 100, notes: "", createdAt: new Date().toISOString(), arrivalTime: "10:25" },
        { id: "APT-2", patientId: "PAT-4", patientName: "Maria Songs", doctorId: "U2", doctorName: "Dr. James Chen", date: new Date().toISOString().split('T')[0], time: "11:00", duration: 45, complaint: "Consultation", status: "arrived", type: "Consultation", fee: 100, paid: 50, notes: "", createdAt: new Date().toISOString(), arrivalTime: "10:55" },
        { id: "APT-3", patientId: "PAT-1", patientName: "Willie Jennie", doctorId: "U1", doctorName: "Dr. Sarah Mitchell", date: new Date().toISOString().split('T')[0], time: "14:00", duration: 90, complaint: "Tooth filling", status: "waiting", type: "Treatment", fee: 250, paid: 0, notes: "Tooth 22", createdAt: new Date().toISOString() },
        { id: "APT-4", patientId: "PAT-2", patientName: "Eleanor Pena", doctorId: "U1", doctorName: "Dr. Sarah Mitchell", date: new Date().toISOString().split('T')[0], time: "15:30", duration: 60, complaint: "Checkup", status: "in-treatment", type: "Checkup", fee: 80, paid: 80, notes: "", createdAt: new Date().toISOString(), arrivalTime: "15:25", startTime: "15:35" },
      ],
      procedures: [
        {
          id: "PROC-1", patientId: "PAT-1", toothNumber: "22", toothName: "Maxillary Left Lateral Incisor",
          department: "Operative Dentistry", procedureType: "Tooth filling", diagnosis: "Caries",
          status: "completed", cost: 250, discount: 0, paid: 250, doctorId: "U1", doctorName: "Dr. Sarah Mitchell",
          date: "2024-01-03", notes: "Advanced Decay", materialsUsed: ["Composite", "Etchant", "Bonding"],
          sessions: [{ id: "S1", sessionNumber: 1, date: "2024-01-03", notes: "Caries removal and filling", cost: 250, doctor: "Dr. Sarah Mitchell", duration: 45, materials: ["Composite"] }],
          images: [],
        },
        {
          id: "PROC-2", patientId: "PAT-1", toothNumber: "22", toothName: "Maxillary Left Lateral Incisor",
          department: "Operative Dentistry", procedureType: "Tooth filling", diagnosis: "Caries",
          status: "in-progress", cost: 250, discount: 0, paid: 0, doctorId: "U1", doctorName: "Dr. Sarah Mitchell",
          date: "2024-04-12", notes: "Decay in pulp", materialsUsed: [],
          sessions: [],
          images: [],
        },
      ],
      transactions: [
        { id: "TXN-1", type: "income", category: "Treatment", amount: 250, date: new Date().toISOString(), patientId: "PAT-1", patientName: "Willie Jennie", description: "Tooth filling - Tooth 22", method: "card", createdBy: "Emma Rodriguez" },
        { id: "TXN-2", type: "income", category: "Consultation", amount: 100, date: new Date().toISOString(), patientId: "PAT-3", patientName: "Peter Thomas", description: "Consultation", method: "cash", createdBy: "Emma Rodriguez" },
        { id: "TXN-3", type: "income", category: "Consultation", amount: 80, date: new Date().toISOString(), patientId: "PAT-2", patientName: "Eleanor Pena", description: "Checkup", method: "card", createdBy: "Emma Rodriguez" },
        { id: "TXN-4", type: "income", category: "Consultation", amount: 50, date: new Date().toISOString(), patientId: "PAT-4", patientName: "Maria Songs", description: "Consultation - partial", method: "cash", createdBy: "Emma Rodriguez" },
      ],
      inventory: [
        { id: "INV-1", name: "Composite Resin A2", barcode: "CMP-A2-001", category: "Restorative", quantity: 24, minStock: 10, unitCost: 45, totalCost: 1080, supplier: "3M ESPE", expiryDate: "2025-06-30", location: "Cabinet A1", lastRestocked: new Date(Date.now() - 5*24*60*60*1000).toISOString() },
        { id: "INV-2", name: "Gutta Percha Points", barcode: "GP-025-001", category: "Endodontics", quantity: 8, minStock: 15, unitCost: 32, totalCost: 256, supplier: "Dentsply", expiryDate: "2025-12-31", location: "Cabinet B2", lastRestocked: new Date(Date.now() - 10*24*60*60*1000).toISOString() },
        { id: "INV-3", name: "Latex Gloves Medium", barcode: "GLV-M-001", category: "Disposables", quantity: 150, minStock: 50, unitCost: 0.15, totalCost: 22.5, supplier: "Medline", expiryDate: "2026-01-01", location: "Storage Room", lastRestocked: new Date(Date.now() - 2*24*60*60*1000).toISOString() },
        { id: "INV-4", name: "Dental Anesthetic", barcode: "ANES-001", category: "Anesthesia", quantity: 45, minStock: 20, unitCost: 2.5, totalCost: 112.5, supplier: "Septodont", expiryDate: "2024-08-15", location: "Fridge", lastRestocked: new Date(Date.now() - 15*24*60*60*1000).toISOString() },
        { id: "INV-5", name: "Impression Material", barcode: "IMP-001", category: "Prosthodontics", quantity: 3, minStock: 5, unitCost: 85, totalCost: 255, supplier: "Ivoclar", expiryDate: "2024-05-20", location: "Cabinet C1", lastRestocked: new Date(Date.now() - 20*24*60*60*1000).toISOString() },
      ],
      salaries: [
        { id: "SAL-1", staffId: "U1", staffName: "Dr. Sarah Mitchell", role: "Dentist", amount: 8000, bonus: 500, deductions: 0, netPay: 8500, month: "2024-01", status: "paid", paidDate: "2024-01-31" },
        { id: "SAL-2", staffId: "U2", staffName: "Dr. James Chen", role: "Dentist", amount: 7500, bonus: 300, deductions: 0, netPay: 7800, month: "2024-01", status: "paid", paidDate: "2024-01-31" },
        { id: "SAL-3", staffId: "U3", staffName: "Emma Rodriguez", role: "Receptionist", amount: 3200, bonus: 0, deductions: 0, netPay: 3200, month: "2024-01", status: "pending" },
      ],
      utilities: [
        { id: "UTL-1", type: "electricity", amount: 320, dueDate: "2024-02-05", paidDate: "2024-01-28", status: "paid", provider: "City Power" },
        { id: "UTL-2", type: "water", amount: 85, dueDate: "2024-02-10", status: "pending", provider: "Water Corp" },
        { id: "UTL-3", type: "internet", amount: 120, dueDate: "2024-02-01", paidDate: "2024-01-25", status: "paid", provider: "FiberNet" },
        { id: "UTL-4", type: "rent", amount: 4500, dueDate: "2024-02-01", status: "pending", provider: "Property Management" },
      ],
    });
  }
};

// ==================== TOOTH DATA ====================
const FDI_TEETH = [
  // Upper right
  { number: "18", name: "Maxillary Right Third Molar", quadrant: "UR", position: { x: 20, y: 40 } },
  { number: "17", name: "Maxillary Right Second Molar", quadrant: "UR", position: { x: 30, y: 30 } },
  { number: "16", name: "Maxillary Right First Molar", quadrant: "UR", position: { x: 42, y: 22 } },
  { number: "15", name: "Maxillary Right Second Premolar", quadrant: "UR", position: { x: 55, y: 18 } },
  { number: "14", name: "Maxillary Right First Premolar", quadrant: "UR", position: { x: 68, y: 16 } },
  { number: "13", name: "Maxillary Right Canine", quadrant: "UR", position: { x: 82, y: 18 } },
  { number: "12", name: "Maxillary Right Lateral Incisor", quadrant: "UR", position: { x: 94, y: 22 } },
  { number: "11", name: "Maxillary Right Central Incisor", quadrant: "UR", position: { x: 105, y: 28 } },
  // Upper left
  { number: "21", name: "Maxillary Left Central Incisor", quadrant: "UL", position: { x: 125, y: 28 } },
  { number: "22", name: "Maxillary Left Lateral Incisor", quadrant: "UL", position: { x: 136, y: 22 } },
  { number: "23", name: "Maxillary Left Canine", quadrant: "UL", position: { x: 148, y: 18 } },
  { number: "24", name: "Maxillary Left First Premolar", quadrant: "UL", position: { x: 162, y: 16 } },
  { number: "25", name: "Maxillary Left Second Premolar", quadrant: "UL", position: { x: 175, y: 18 } },
  { number: "26", name: "Maxillary Left First Molar", quadrant: "UL", position: { x: 188, y: 22 } },
  { number: "27", name: "Maxillary Left Second Molar", quadrant: "UL", position: { x: 200, y: 30 } },
  { number: "28", name: "Maxillary Left Third Molar", quadrant: "UL", position: { x: 210, y: 40 } },
  // Lower left
  { number: "38", name: "Mandibular Left Third Molar", quadrant: "LL", position: { x: 210, y: 140 } },
  { number: "37", name: "Mandibular Left Second Molar", quadrant: "LL", position: { x: 200, y: 150 } },
  { number: "36", name: "Mandibular Left First Molar", quadrant: "LL", position: { x: 188, y: 158 } },
  { number: "35", name: "Mandibular Left Second Premolar", quadrant: "LL", position: { x: 175, y: 162 } },
  { number: "34", name: "Mandibular Left First Premolar", quadrant: "LL", position: { x: 162, y: 164 } },
  { number: "33", name: "Mandibular Left Canine", quadrant: "LL", position: { x: 148, y: 162 } },
  { number: "32", name: "Mandibular Left Lateral Incisor", quadrant: "LL", position: { x: 136, y: 158 } },
  { number: "31", name: "Mandibular Left Central Incisor", quadrant: "LL", position: { x: 125, y: 152 } },
  // Lower right
  { number: "41", name: "Mandibular Right Central Incisor", quadrant: "LR", position: { x: 105, y: 152 } },
  { number: "42", name: "Mandibular Right Lateral Incisor", quadrant: "LR", position: { x: 94, y: 158 } },
  { number: "43", name: "Mandibular Right Canine", quadrant: "LR", position: { x: 82, y: 162 } },
  { number: "44", name: "Mandibular Right First Premolar", quadrant: "LR", position: { x: 68, y: 164 } },
  { number: "45", name: "Mandibular Right Second Premolar", quadrant: "LR", position: { x: 55, y: 162 } },
  { number: "46", name: "Mandibular Right First Molar", quadrant: "LR", position: { x: 42, y: 158 } },
  { number: "47", name: "Mandibular Right Second Molar", quadrant: "LR", position: { x: 30, y: 150 } },
  { number: "48", name: "Mandibular Right Third Molar", quadrant: "LR", position: { x: 20, y: 140 } },
];

const APPOINTMENT_STATUS_OPTIONS: Appointment["status"][] = [
  "reserved",
  "confirmed",
  "arrived",
  "waiting",
  "in-treatment",
  "completed",
  "cancelled",
  "no-show",
];

function getStatusStyles(status: Appointment["status"]) {
  if (status === "completed") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (status === "in-treatment") return "bg-blue-50 text-blue-700 border-blue-200";
  if (status === "waiting") return "bg-amber-50 text-amber-700 border-amber-200";
  if (status === "arrived") return "bg-purple-50 text-purple-700 border-purple-200";
  if (status === "cancelled" || status === "no-show") return "bg-red-50 text-red-700 border-red-200";
  return "bg-gray-50 text-gray-700 border-gray-200";
}

function PatientAvatar({ src, name, className = "w-10 h-10 rounded-xl" }: { src?: string; name: string; className?: string }) {
  const [errored, setErrored] = useState(false);

  const initials = name
    ? name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  if (!src || src.trim() === "" || errored) {
    return (
      <div className={`${className} bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center overflow-hidden flex-shrink-0`}>
        <span className="font-bold text-blue-600 select-none" style={{ fontSize: "clamp(10px, 35%, 22px)" }}>{initials}</span>
      </div>
    );
  }

  return <img src={src} alt={name} className={`${className} object-cover flex-shrink-0`} onError={() => setErrored(true)} />;
}

function AppointmentStatusSelect({ value, onChange }: { value: Appointment["status"]; onChange: (value: Appointment["status"]) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border text-[12px] font-semibold capitalize transition-all min-w-[120px] relative ${isOpen ? "z-50 shadow-md" : "z-10"} ${getStatusStyles(value)}`}
      >
        <div className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${
            value === "completed" ? "bg-emerald-500" :
            value === "in-treatment" ? "bg-blue-500" :
            value === "waiting" ? "bg-amber-500" :
            value === "arrived" ? "bg-purple-500" :
            value === "reserved" ? "bg-gray-400" :
            "bg-red-500"
          }`} />
          {value.replace("-", " ")}
        </div>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              className="absolute left-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 p-1.5 z-40"
            >
              {APPOINTMENT_STATUS_OPTIONS.map((status) => {
                const isActive = value === status;
                const hoverBg = 
                  status === "completed" ? "hover:bg-emerald-50 hover:text-emerald-700" :
                  status === "in-treatment" ? "hover:bg-blue-50 hover:text-blue-700" :
                  status === "waiting" ? "hover:bg-amber-50 hover:text-amber-700" :
                  status === "arrived" ? "hover:bg-purple-50 hover:text-purple-700" :
                  status === "cancelled" || status === "no-show" ? "hover:bg-red-50 hover:text-red-700" :
                  "hover:bg-gray-100 hover:text-gray-900";
                
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(status);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group ${
                      isActive 
                        ? "bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100" 
                        : `text-gray-600 ${hoverBg} hover:shadow-sm hover:translate-x-0.5`
                    }`}
                  >
                    <div className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${
                      status === "completed" ? "bg-emerald-500 group-hover:scale-125" :
                      status === "in-treatment" ? "bg-blue-500 group-hover:scale-125" :
                      status === "waiting" ? "bg-amber-500 group-hover:scale-125" :
                      status === "arrived" ? "bg-purple-500 group-hover:scale-125" :
                      status === "reserved" || status === "confirmed" ? "bg-gray-400 group-hover:scale-125" :
                      "bg-red-500 group-hover:scale-125"
                    } ${isActive ? "ring-2 ring-offset-1 ring-current" : ""}`} />
                    <span className="capitalize flex-1 text-left">{status.replace("-", " ")}</span>
                    {isActive && (
                      <div className="w-5 h-5 rounded-lg bg-blue-600 flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==================== MAIN APP ====================
export default function App() {
  const [initialized, setInitialized] = useState(false);
  const _hasHydrated = useStore(state => state._hasHydrated);
  
  useEffect(() => {
    if (_hasHydrated) {
      initializeMockData();
      setInitialized(true);
    }
    
    // Auto-backup every 1 minute
    const interval = setInterval(() => {
      if (useStore.getState()._hasHydrated) {
        useStore.getState().createBackup("auto");
      }
    }, 60000);

    // Auto-backup on data changes (debounced)
    let changeTimeout: any;
    const unsubscribe = useStore.subscribe((state, prevState) => {
      // Detect meaningful data changes
      const hasChanged = 
        state.patients !== prevState.patients ||
        state.appointments !== prevState.appointments ||
        state.inventory !== prevState.inventory ||
        state.transactions !== prevState.transactions ||
        state.users !== prevState.users;

      if (hasChanged) {
        clearTimeout(changeTimeout);
        changeTimeout = setTimeout(() => {
          if (useStore.getState()._hasHydrated) {
            useStore.getState().createBackup("change");
          }
        }, 3000); // 3 second debounce to group rapid edits
      }
    });
    
    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [_hasHydrated]);
  
  const isAuthenticated = useStore(state => state.isAuthenticated);
  
  if (!initialized) {
    return (
      <div className="h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Zendenta ERP...</p>
        </div>
      </div>
    );
  }
  
  return isAuthenticated ? <DentalERP /> : <LoginScreen />;
}

// ==================== LOGIN SCREEN ====================
function LoginScreen() {
  const [email, setEmail] = useState("admin@zendenta.com");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [recoveryForm, setRecoveryForm] = useState({ key: "", newPass: "", confirmPass: "" });

  const login = useStore(state => state.login);
  const updateUser = useStore(state => state.updateUser);
  const users = useStore(state => state.users);
  const addAuditLog = useStore(state => state.addAuditLog);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    setTimeout(() => {
      const success = login(email, password);
      if (!success) {
        setError("Invalid credentials. Use demo123 as password.");
      }
      setLoading(false);
    }, 800);
  };

  const handleRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryForm.key !== MASTER_KEY) {
      alert("Invalid Master Key. Access denied.");
      return;
    }
    if (recoveryForm.newPass !== recoveryForm.confirmPass) {
      alert("Passwords do not match.");
      return;
    }

    // Find the primary admin (usually the first user or U1)
    const admin = users.find(u => u.role === "admin") || users[0];
    updateUser(admin.id, { password: recoveryForm.newPass, status: "active" }, true);

    addAuditLog({
      userId: "emergency",
      userName: "Master Key Recovery",
      action: "FORGOT_PASSWORD_RESET",
      entity: "Security",
      entityId: admin.id,
    });

    alert("Admin password has been reset successfully. You can now log in.");
    setShowForgotModal(false);
    setRecoveryForm({ key: "", newPass: "", confirmPass: "" });
    setPassword(recoveryForm.newPass);
    setEmail(admin.email);
  };

  const demoUsers = useStore(state => state.users);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex">
      {/* ... Left Side Content ... */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-cyan-600" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-300 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
              <Activity className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Zendenta</h1>
              <p className="text-sm text-blue-100">Enterprise Dental ERP</p>
            </div>
          </div>
          <h2 className="text-5xl font-bold mb-6 leading-tight">
            Complete Clinic<br />Management System
          </h2>
          <p className="text-xl text-blue-100 mb-12 max-w-md">
            Production-ready dental ERP with patient management, financial accounting, inventory, and enterprise-grade security.
          </p>
          <div className="space-y-4">
            {[
              { icon: Users, text: "Patient & Appointment Management" },
              { icon: DollarSign, text: "Real-time Financial Accounting" },
              { icon: Package, text: "Smart Inventory with Auto-Deduction" },
              { icon: Shield, text: "Audit Logs & Automated Backups" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <item.icon className="w-4 h-4" />
                </div>
                <span className="text-blue-50">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* ... Mobile Logo ... */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Zendenta</h1>
              <p className="text-sm text-gray-600">Enterprise Dental ERP</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome back</h2>
              <p className="text-gray-600">Sign in to your clinic workspace</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="you@clinic.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-blue-600 rounded" defaultChecked />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
                <button 
                  type="button" 
                  onClick={() => setShowForgotModal(true)}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Forgot password?
                </button>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-3 text-center">Demo Accounts (password: demo123)</p>
              <div className="grid grid-cols-1 gap-2">
                {demoUsers.slice(0, 3).map(user => (
                  <button
                    key={user.id}
                    onClick={() => setEmail(user.email)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left"
                  >
                    <PatientAvatar src={user.avatar} name={user.name} className="w-8 h-8 rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-gray-500 mt-6">
            © 2024 Zendenta ERP • HIPAA Compliant • Offline Capable
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                    <Shield className="w-6 h-6 text-amber-600" />
                  </div>
                  <button onClick={() => setShowForgotModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                <h3 className="text-2xl font-black text-gray-900 mb-2">Emergency Recovery</h3>
                <p className="text-gray-500 text-sm mb-8">Enter your clinic's Master Key to reset the Admin password.</p>

                <form onSubmit={handleRecovery} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">Master Security Key</label>
                    <input
                      type="password"
                      required
                      value={recoveryForm.key}
                      onChange={e => setRecoveryForm(prev => ({ ...prev, key: e.target.value }))}
                      className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-amber-50 outline-none transition-all font-mono"
                      placeholder="Enter 48-character key"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">New Admin Password</label>
                      <input
                        type="password"
                        required
                        value={recoveryForm.newPass}
                        onChange={e => setRecoveryForm(prev => ({ ...prev, newPass: e.target.value }))}
                        className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                        placeholder="At least 8 characters"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">Confirm New Password</label>
                      <input
                        type="password"
                        required
                        value={recoveryForm.confirmPass}
                        onChange={e => setRecoveryForm(prev => ({ ...prev, confirmPass: e.target.value }))}
                        className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                        placeholder="Repeat new password"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 mt-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-lg shadow-gray-200 flex items-center justify-center gap-2"
                  >
                    <Database className="w-4 h-4" />
                    Reset Admin Credentials
                  </button>
                </form>
              </div>
              <div className="px-8 py-4 bg-amber-50 border-t border-amber-100 flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <p className="text-[10px] text-amber-700 font-bold uppercase tracking-tight">System recovery will invalidate all active sessions.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
// ==================== MAIN ERP INTERFACE ====================
function DentalERP() {
  const [activeView, setActiveView] = useState("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  const [prefillPatientId, setPrefillPatientId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const currentUser = useStore(state => state.currentUser);
  const logout = useStore(state => state.logout);
  const showAppointmentModal = useStore(state => state.showAppointmentModal);
  const setShowAppointmentModal = useStore(state => state.setShowAppointmentModal);
  const patients = useStore(state => state.patients);
  
  const openCreateAppointment = (patientId?: string) => {
    setEditingAppointmentId(null);
    setPrefillPatientId(patientId || null);
    setShowAppointmentModal(true);
  };

  const openEditAppointment = (appointmentId: string) => {
    setEditingAppointmentId(appointmentId);
    setPrefillPatientId(null);
    setShowAppointmentModal(true);
  };

  const closeAppointmentModal = () => {
    setEditingAppointmentId(null);
    setPrefillPatientId(null);
    setShowAppointmentModal(false);
  };

  const selectedPatient = useMemo(() => 
    patients.find(p => p.id === selectedPatientId) || null,
  [patients, selectedPatientId]);
  
  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(!showCommandPalette);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCommandPalette]);

  // Listen for navigation events from dashboard
  useEffect(() => {
    const handleNavigate = () => {
      setSelectedPatientId(null);
      setActiveView("appointments");
    };
    window.addEventListener('navigateToAppointments', handleNavigate);
    return () => window.removeEventListener('navigateToAppointments', handleNavigate);
  }, []);

  // No effect needed with useMemo logic above
  
  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "dentist", "receptionist", "assistant", "accountant"] },
    { id: "appointments", label: "Appointments", icon: Calendar, badge: "11", roles: ["admin", "dentist", "receptionist", "assistant"] },
    { id: "patients", label: "Patients", icon: Users, badge: "4", roles: ["admin", "dentist", "receptionist", "assistant"] },
    { id: "treatments", label: "Treatments", icon: Stethoscope, roles: ["admin", "dentist", "assistant"] },
    { id: "staff", label: "Staff List", icon: UserCog, roles: ["admin"] },
    { type: "divider", label: "FINANCE" },
    { id: "accounts", label: "Accounts", icon: Wallet, roles: ["admin", "accountant"] },
    { type: "divider", label: "PHYSICAL ASSET" },
    { id: "inventory", label: "Stocks", icon: Package, roles: ["admin", "assistant", "accountant"] },
    { id: "backup", label: "Backup", icon: Database, roles: ["admin"] },
  ];
  
  const filteredNav = navigation.filter(item => 
    item.type === "divider" || (item.roles && currentUser && item.roles.includes(currentUser.role))
  );

  // Add Performance to nav for admins
  if (currentUser?.role === "admin") {
    const dividerIdx = filteredNav.findIndex(i => i.label === "FINANCE");
    if (dividerIdx !== -1) {
      filteredNav.splice(dividerIdx, 0, { id: "performance", label: "Performance", icon: Activity, roles: ["admin"] });
    }
  }
  
  return (
    <div className="h-screen bg-[#f5f7fa] flex overflow-hidden text-[15px]">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.2 }}
            className="w-[260px] bg-white border-r border-gray-200 flex flex-col fixed lg:relative z-30 h-full shadow-xl shadow-gray-200/50"
          >
            <div className="h-[68px] flex items-center px-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-gray-900 leading-none">Zendenta</h1>
                  <p className="text-[11px] text-gray-500 mt-0.5">Avicenna Clinic</p>
                </div>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto scrollbar-hide px-3 py-4">
              <nav className="space-y-1">
                {filteredNav.map((item, idx) => {
                  if (item.type === "divider") {
                    return (
                      <div key={idx} className="pt-4 pb-2 px-3">
                        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{item.label}</p>
                      </div>
                    );
                  }
                  
                  const Icon = item.icon!;
                  const isActive = activeView === item.id;
                  
                  return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setSelectedPatientId(null);
                          setActiveView(item.id!);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative ${
                        isActive
                          ? "bg-blue-50 text-blue-700"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-600 rounded-r-full" />}
                      <Icon className={`w-[18px] h-[18px] ${isActive ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"}`} />
                      <span className="flex-1 text-left font-medium text-[14px]">{item.label}</span>
                      {item.badge && (
                        <span className={`text-[11px] px-1.5 py-0.5 rounded-md font-medium ${
                          isActive ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            
            <div className="p-3 border-t border-gray-100">
              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
                <Settings className="w-[18px] h-[18px] text-gray-500" />
                <span className="text-[14px] font-medium">Settings</span>
              </button>
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors mt-1"
              >
                <LogOut className="w-[18px] h-[18px]" />
                <span className="text-[14px] font-medium">Logout</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-[68px] bg-white border-b border-gray-200 flex items-center px-4 lg:px-6 gap-4 shadow-md shadow-gray-100/50 z-20">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-xl"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex-1 max-w-[640px] relative hidden md:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search for anything here..."
              onFocus={() => setShowCommandPalette(true)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:flex items-center gap-1 px-1.5 py-1 bg-white border border-gray-200 rounded-md text-[11px] text-gray-500">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
          
          <div className="flex items-center gap-2 ml-auto">
            <button onClick={() => openCreateAppointment()} className="p-2.5 hover:bg-gray-100 rounded-xl relative transition-colors">
              <Plus className="w-5 h-5 text-gray-600" />
            </button>

            <div className="w-px h-6 bg-gray-200 mx-1" />
            <div className="flex items-center gap-2.5 pl-1 pr-3 py-1">
              <PatientAvatar src={currentUser?.avatar} name={currentUser?.name || "User"} className="w-8 h-8 rounded-lg" />
              <div className="hidden sm:block text-left">
                <p className="text-[13px] font-medium text-gray-900 leading-none">{currentUser?.name}</p>
                <p className="text-[11px] text-gray-500 capitalize mt-0.5">{currentUser?.role}</p>
              </div>
            </div>
          </div>
        </header>
        
        {/* Content Area */}
        <main className="flex-1 overflow-auto bg-[#f5f7fa]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView + (selectedPatient?.id || "")}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {selectedPatient ? (
                <PatientDetailView
                  patientId={selectedPatient.id}
                  onBack={() => setSelectedPatientId(null)}
                  onNewAppointment={openCreateAppointment}
                  onEditAppointment={openEditAppointment}
                />
              ) : (
                <>
                  {activeView === "dashboard" && (
                    <DashboardView
                      onNewAppointment={() => openCreateAppointment()}
                      onSelectPatient={(p) => setSelectedPatientId(p.id)}
                      onEditAppointment={openEditAppointment}
                    />
                  )}
                  {activeView === "appointments" && (
                    <AppointmentsView
                      onNewAppointment={() => openCreateAppointment()}
                      onSelectPatient={(p) => setSelectedPatientId(p.id)}
                      onEditAppointment={openEditAppointment}
                    />
                  )}
                  {activeView === "patients" && <PatientsView onSelectPatient={(p) => setSelectedPatientId(p.id)} />}
                  {activeView === "treatments" && <TreatmentsView />}
                  {activeView === "inventory" && <InventoryView />}
                  {activeView === "accounts" && <FinancialView />}
                  {activeView === "performance" && <PerformanceView onSelectPatient={(p) => setSelectedPatientId(p.id)} />}
                  {activeView === "backup" && <BackupView />}
                  {activeView === "staff" && <StaffView />}
                  {activeView === "settings" && <SettingsView />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {showAppointmentModal && (
          <AppointmentModal
            appointmentId={editingAppointmentId}
            patientId={prefillPatientId}
            onClose={closeAppointmentModal}
          />
        )}
      </AnimatePresence>
      
      {/* Command Palette */}
      <AnimatePresence>
        {showCommandPalette && (
          <CommandPalette onClose={() => setShowCommandPalette(false)} onSelectPatient={(p) => setSelectedPatientId(p.id)} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ==================== CUSTOM CALENDAR COMPONENT ====================
function CustomCalendar({ 
  selectedDate, 
  onSelect, 
  onClose,
  highlightRange 
}: { 
  selectedDate: string; 
  onSelect: (date: string) => void; 
  onClose: () => void;
  highlightRange?: { start: string, end: string }
}) {
  const [viewDate, setViewDate] = useState(new Date(selectedDate || Date.now()));
  
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();
  
  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();
  
  const days = Array.from({ length: daysInMonth(year, month) }, (_, i) => i + 1);
  const padding = Array.from({ length: firstDayOfMonth(year, month) }, (_, i) => i);
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const isSelected = (d: number) => {
    const current = new Date(year, month, d).toISOString().split('T')[0];
    return current === selectedDate;
  };

  const isInRange = (d: number) => {
    if (!highlightRange?.start || !highlightRange?.end) return false;
    const current = new Date(year, month, d).toISOString().split('T')[0];
    return current >= highlightRange.start && current <= highlightRange.end;
  };

  const isToday = (d: number) => {
    const today = new Date().toISOString().split('T')[0];
    const current = new Date(year, month, d).toISOString().split('T')[0];
    return current === today;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      className="absolute top-full right-0 mt-3 z-[100] bg-white rounded-[32px] shadow-2xl border border-gray-100 p-6 min-w-[340px]"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={(e) => { e.stopPropagation(); setViewDate(new Date(year, month - 1)); }}
          className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h3 className="font-black text-gray-900 text-[16px] tracking-tight">{monthNames[month]} {year}</h3>
        <button 
          onClick={(e) => { e.stopPropagation(); setViewDate(new Date(year, month + 1)); }}
          className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => (
          <div key={day} className="h-8 flex items-center justify-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {padding.map(i => <div key={`p-${i}`} className="h-10" />)}
        {days.map(d => {
          const selected = isSelected(d);
          const inRange = isInRange(d);
          const today = isToday(d);
          
          return (
            <button
              key={d}
              onClick={(e) => {
                e.stopPropagation();
                const date = new Date(year, month, d);
                const offset = date.getTimezoneOffset();
                const localDate = new Date(date.getTime() - (offset * 60 * 1000));
                onSelect(localDate.toISOString().split('T')[0]);
              }}
              className={`h-11 w-11 rounded-xl flex items-center justify-center text-[14px] font-black transition-all relative
                ${selected ? "bg-blue-600 text-white shadow-lg shadow-blue-100 scale-110 z-10" : 
                  inRange ? "bg-blue-50 text-blue-600" : 
                  "text-gray-600 hover:bg-gray-50"}
                ${today && !selected ? "text-blue-600 border-b-2 border-blue-600 rounded-b-none" : ""}
              `}
            >
              {d}
            </button>
          );
        })}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-50 flex items-center justify-between gap-4">
        <button 
          onClick={(e) => { e.stopPropagation(); onSelect(new Date().toISOString().split('T')[0]); }}
          className="text-[11px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 transition-colors"
        >
          Go to Today
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="px-5 py-2.5 bg-gray-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-gray-200"
        >
          Close
        </button>
      </div>
    </motion.div>
  );
}

// ==================== PERFORMANCE VIEW ====================
function PerformanceView({ onSelectPatient }: { onSelectPatient: (p: Patient) => void }) {
  const users = useStore(state => state.users);
  const appointments = useStore(state => state.appointments);
  const transactions = useStore(state => state.transactions);
  const patients = useStore(state => state.patients);
  const inventory = useStore(state => state.inventory);
  const procedures = useStore(state => state.procedures);

  const doctors = useMemo(() => users.filter(u => u.role === "dentist" || u.role === "admin"), [users]);

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [filterMode, setFilterMode] = useState<"day" | "month" | "all" | "custom">("month");
  const [customRange, setCustomRange] = useState({ start: "", end: "" });
  
  const dateRange = useMemo(() => {
    const now = new Date();
    if (filterMode === "day") {
      const today = now.toISOString().split('T')[0];
      return { start: today, end: today };
    }
    if (filterMode === "month") {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return {
        start: firstDay.toISOString().split('T')[0],
        end: lastDay.toISOString().split('T')[0]
      };
    }
    if (filterMode === "custom") {
      return customRange;
    }
    return { start: "", end: "" };
  }, [filterMode, customRange]);

  useEffect(() => {
    if (doctors.length > 0 && !selectedDoctorId) {
      setSelectedDoctorId(doctors[0].id);
    }
  }, [doctors, selectedDoctorId]);

  const selectedDoctor = doctors.find(d => d.id === selectedDoctorId);

  const doctorPerformance = useMemo(() => {
    if (!selectedDoctorId) return null;

    // 1. All Doctor's Income Transactions for the period
    const doctorIncome = transactions.filter(t => 
      t.type === "income" && 
      (t.attributedTo === selectedDoctorId || appointments.some(a => a.doctorId === selectedDoctorId && (a.id === t.reference || a.id === t.id))) &&
      (!dateRange.start || t.date.split('T')[0] >= dateRange.start) &&
      (!dateRange.end || t.date.split('T')[0] <= dateRange.end)
    );

    // 2. All Doctor's Appointments for the period
    const doctorApts = appointments.filter(a => 
      a.doctorId === selectedDoctorId &&
      (!dateRange.start || a.date >= dateRange.start) &&
      (!dateRange.end || a.date <= dateRange.end)
    );

    // 3. Unified Interactions (Prevent double counting)
    const interactionMap = new Map<string, any>();

    // Add appointments first (highest priority for label/date)
    doctorApts.forEach(a => {
      interactionMap.set(a.id, {
        id: a.id,
        date: a.date,
        patientId: a.patientId,
        label: a.complaint || a.type || "Appointment",
        type: "visit",
        amount: a.fee,
        method: doctorIncome.find(t => t.reference === a.id || t.id === a.id)?.method || "—"
      });
    });

    // Add sessions (matching doctor)
    procedures.forEach(p => {
      (p.sessions || []).forEach(s => {
        const isThisDoc = s.doctor === selectedDoctorId || (!s.doctor && p.doctorId === selectedDoctorId);
        const inDate = (!dateRange.start || s.date >= dateRange.start) && (!dateRange.end || s.date <= dateRange.end);
        
        if (isThisDoc && inDate) {
          interactionMap.set(s.id, {
            id: s.id,
            date: s.date,
            patientId: p.patientId,
            label: `${p.procedureType} (Session ${s.sessionNumber})`,
            type: "session",
            amount: s.cost,
            method: doctorIncome.find(t => t.reference === s.id || t.id === s.id)?.method || "—"
          });
        }
      });
    });

    // Add standalone income (no duplicates)
    doctorIncome.forEach(t => {
      const isRepresented = interactionMap.has(t.id) || interactionMap.has(t.reference || "");
      
      // Additional soft-match check
      const tDate = t.date.split('T')[0];
      const isSoftDup = Array.from(interactionMap.values()).some(i => i.patientId === t.patientId && i.date === tDate && Math.abs(i.amount - t.amount) < 0.01);

      if (!isRepresented && !isSoftDup) {
        interactionMap.set(t.id, {
          id: t.id,
          date: tDate,
          patientId: t.patientId!,
          label: t.category === "Treatment" ? (t.description || "Procedure") : t.category,
          type: "billing",
          amount: t.amount,
          method: t.method
        });
      }
    });

    const interactions = Array.from(interactionMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const totalIncome = interactions.reduce((sum, i) => sum + (i.amount || 0), 0);
    const totalExpenses = transactions
      .filter(t => t.type === "expense" && t.attributedTo === selectedDoctorId && (!dateRange.start || t.date.split('T')[0] >= dateRange.start) && (!dateRange.end || t.date.split('T')[0] <= dateRange.end))
      .reduce((sum, t) => sum + t.amount, 0);

    const uniquePatientIds = Array.from(new Set(interactions.map(i => i.patientId)));
    const patientData = uniquePatientIds.map(id => {
      const p = patients.find(pat => pat.id === id);
      if (!p) return null;
      const pInteractions = interactions.filter(i => i.patientId === id);
      return {
        ...p,
        count: pInteractions.length,
        paid: pInteractions.reduce((sum, i) => sum + (i.amount || 0), 0),
        last: pInteractions[0]?.date
      };
    }).filter(Boolean);

    return {
      interactions,
      patients: patientData,
      income: totalIncome,
      expenses: totalExpenses,
      net: totalIncome - totalExpenses
    };
  }, [selectedDoctorId, appointments, transactions, patients, inventory, procedures, dateRange]);

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight">Doctor Performance</h1>
          <p className="text-[14px] text-gray-500 mt-1 font-medium">Analyze financial contribution and patient history per doctor</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="bg-gray-100 p-1 rounded-2xl flex items-center gap-1">
            {["day", "month", "all", "custom"].map(mode => (
              <button 
                key={mode}
                onClick={() => {
                  setFilterMode(mode as any);
                  if (mode === "custom" && !customRange.start) {
                    const today = new Date().toISOString().split('T')[0];
                    setCustomRange({ start: today, end: today });
                  }
                }}
                className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all ${
                  filterMode === mode ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {mode === "all" ? "All Time" : mode}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl p-1.5 shadow-sm">
            {filterMode === "custom" ? (
              <div className="flex items-center gap-2 px-2">
                <input type="date" value={customRange.start} onChange={e => setCustomRange(p => ({ ...p, start: e.target.value }))} className="bg-transparent border-none text-[12px] font-bold focus:ring-0 w-32 p-0" />
                <div className="w-px h-4 bg-gray-200" />
                <input type="date" value={customRange.end} onChange={e => setCustomRange(p => ({ ...p, end: e.target.value }))} className="bg-transparent border-none text-[12px] font-bold focus:ring-0 w-32 p-0" />
              </div>
            ) : (
              <div className="flex items-center gap-1 px-3 py-1">
                <Calendar className="w-3.5 h-3.5 text-gray-400 mr-1" />
                <span className="text-[12px] font-bold text-gray-600">
                  {filterMode === "all" ? "Full History" : `${new Date(dateRange.start).toLocaleDateString()} — ${new Date(dateRange.end).toLocaleDateString()}`}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl p-1 shadow-sm overflow-x-auto max-w-full">
            {doctors.map(doc => (
              <button
                key={doc.id}
                onClick={() => setSelectedDoctorId(doc.id)}
                className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  selectedDoctorId === doc.id ? "bg-blue-600 text-white shadow-lg shadow-blue-100" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <PatientAvatar src={doc.avatar} name={doc.name} className="w-6 h-6 rounded-lg" />
                {doc.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {doctorPerformance && selectedDoctor ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Patients", val: doctorPerformance.patients.length, icon: Users, color: "blue" },
              { label: "Total Income", val: `$${doctorPerformance.income.toLocaleString()}`, icon: TrendingUp, color: "emerald" },
              { label: "Expenses", val: `$${doctorPerformance.expenses.toLocaleString()}`, icon: TrendingDown, color: "red" },
              { label: "Net Contribution", val: `$${doctorPerformance.net.toLocaleString()}`, icon: Wallet, color: "indigo", gradient: true }
            ].map((stat, i) => (
              <div key={i} className={`bg-white rounded-3xl border border-gray-100 p-6 shadow-sm ${stat.gradient ? "bg-gradient-to-br from-blue-600 to-indigo-700 text-white" : ""}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${stat.gradient ? "bg-white/20" : `bg-${stat.color}-50`}`}>
                    <stat.icon className={`w-6 h-6 ${stat.gradient ? "text-white" : `text-${stat.color}-600`}`} />
                  </div>
                  <div>
                    <p className={`text-[13px] font-semibold ${stat.gradient ? "opacity-80" : "text-gray-500"}`}>{stat.label}</p>
                    <p className={`text-[24px] font-black leading-none ${stat.gradient ? "" : `text-${stat.color}-600`}`}>{stat.val}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                <h2 className="font-black text-gray-900 flex items-center gap-2"><Clock className="w-5 h-5 text-blue-600" /> Interaction History</h2>
                <span className="text-[11px] px-2 py-1 bg-blue-100 text-blue-700 rounded-lg font-black">{doctorPerformance.interactions.length} Records</span>
              </div>
              <div className="overflow-y-auto max-h-[500px] divide-y divide-gray-50">
                {doctorPerformance.interactions.map((item, idx) => {
                  const patient = patients.find(p => p.id === item.patientId);
                  return (
                    <div key={`${item.id}-${idx}`} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors group">
                      <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center ${item.type === "visit" ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"}`}>
                        <span className="text-[9px] font-black uppercase mb-1">{new Date(item.date).toLocaleDateString("en-US", { month: 'short' })}</span>
                        <span className="text-[16px] font-black">{new Date(item.date).getDate()}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <button onClick={() => patient && onSelectPatient(patient)} className="font-bold text-gray-900 block truncate">{patient?.name || "Patient"}</button>
                        <span className="text-[11px] text-gray-500">{item.label}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-[14px] font-black text-gray-900">${(item.amount || 0).toLocaleString()}</p>
                        <span className="text-[9px] text-gray-400 font-black uppercase">{item.type}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                <h2 className="font-black text-gray-900 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-emerald-600" /> Income Breakdown</h2>
                <span className="text-[11px] px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg font-black uppercase">Financials</span>
              </div>
              <div className="overflow-y-auto max-h-[500px] divide-y divide-gray-50">
                {doctorPerformance.interactions.map((item, idx) => (
                  <div key={`income-${item.id}-${idx}`} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors group">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600"><DollarSign className="w-5 h-5" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">{patients.find(p => p.id === item.patientId)?.name || "Patient"}</p>
                      <p className="text-[11px] text-gray-500">{new Date(item.date).toLocaleDateString()} • {item.label}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[15px] font-black text-emerald-600">+${(item.amount || 0).toLocaleString()}</p>
                      <span className="text-[9px] px-1 rounded bg-gray-100 text-gray-500 font-black">{item.method}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[32px] border border-gray-200 p-20 text-center">
          <Activity className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900">No Doctor Selected</h2>
          <p className="text-gray-500 max-w-sm mx-auto mt-2">Select a doctor to view their metrics.</p>
        </div>
      )}
    </div>
  );
}

// ==================== SETTINGS VIEW ====================
function SettingsView() {
  const currentUser = useStore(state => state.currentUser);
  const updateUser = useStore(state => state.updateUser);
  const addAuditLog = useStore(state => state.addAuditLog);
  const logout = useStore(state => state.logout);

  const [activeTab, setActiveTab] = useState<"profile" | "security" | "emergency">("profile");
  const [passForm, setPassForm] = useState({ current: "", new: "", confirm: "" });
  const [masterForm, setMasterForm] = useState({ key: "", newPass: "", confirmPass: "" });
  const [msg, setMsg] = useState<{ type: "success" | "error", text: string } | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (!currentUser) return;
    if (passForm.new !== passForm.confirm) {
      setMsg({ type: "error", text: "New passwords do not match." });
      return;
    }

    // Verify current password
    if (passForm.current !== (currentUser.password || "demo123")) {
      setMsg({ type: "error", text: "Current password is incorrect." });
      addAuditLog({
        userId: currentUser.id,
        userName: currentUser.name,
        action: "PASSWORD_CHANGE_FAILED",
        entity: "Security",
        entityId: currentUser.id,
      });
      return;
    }

    updateUser(currentUser.id, { password: passForm.new });
    setMsg({ type: "success", text: "Password updated successfully. Please log in again." });
    setPassForm({ current: "", new: "", confirm: "" });
    
    // Force logout after password change for security
    setTimeout(() => logout(), 2000);
  };

  const handleMasterKeyReset = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (masterForm.key !== MASTER_KEY) {
      setMsg({ type: "error", text: "Invalid Master Key. Access denied." });
      addAuditLog({
        userId: "emergency",
        userName: "Master Key Attempt",
        action: "MASTER_KEY_FAILED",
        entity: "Security",
        entityId: "ROOT",
      });
      return;
    }

    if (masterForm.newPass !== masterForm.confirmPass) {
      setMsg({ type: "error", text: "Passwords do not match." });
      return;
    }

    // Reset admin password
    const adminId = currentUser?.role === "admin" ? currentUser.id : "U1";
    updateUser(adminId, { password: masterForm.newPass });
    
    addAuditLog({
      userId: "root",
      userName: "System Recovery",
      action: "MASTER_KEY_RECOVERY_SUCCESS",
      entity: "Security",
      entityId: adminId,
    });

    setMsg({ type: "success", text: "Admin credentials recovered. All sessions revoked." });
    setMasterForm({ key: "", newPass: "", confirmPass: "" });
    setTimeout(() => logout(), 2000);
  };

  return (
    <div className="p-6 max-w-[1000px] mx-auto">
      <div className="mb-8">
        <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Clinic Settings</h1>
        <p className="text-[14px] text-gray-500 font-medium">Manage your personal profile and clinic security protocols</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
        <div className="space-y-1">
          {[
            { id: "profile", label: "My Profile", icon: User },
            { id: "security", label: "Security", icon: Shield },
            { id: "emergency", label: "Emergency Recovery", icon: AlertTriangle },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setMsg(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[14px] font-bold transition-all ${
                activeTab === tab.id 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-100" 
                  : "text-gray-600 hover:bg-white hover:text-gray-900"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-[32px] border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden">
          {msg && (
            <div className={`p-4 flex items-center gap-3 border-b ${
              msg.type === "success" ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-red-50 border-red-100 text-red-700"
            }`}>
              {msg.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <p className="text-sm font-bold">{msg.text}</p>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="p-8 space-y-8">
              <div className="flex items-center gap-6">
                <PatientAvatar src={currentUser?.avatar} name={currentUser?.name || ""} className="w-24 h-24 rounded-[32px] shadow-md ring-4 ring-gray-50" />
                <div>
                  <h2 className="text-xl font-black text-gray-900">{currentUser?.name}</h2>
                  <p className="text-blue-600 font-bold uppercase text-xs tracking-widest mt-1">{currentUser?.role}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">Email Address</label>
                  <div className="px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 text-gray-500 font-medium">{currentUser?.email}</div>
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">Phone Number</label>
                  <div className="px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 text-gray-500 font-medium">{currentUser?.phone}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="p-8">
              <div className="mb-8">
                <h2 className="text-xl font-black text-gray-900">Change Password</h2>
                <p className="text-sm text-gray-500 mt-1">Update your login credentials regularly to maintain security.</p>
              </div>
              <form onSubmit={handlePasswordChange} className="max-w-md space-y-5">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={passForm.current}
                    onChange={e => setPassForm(prev => ({ ...prev, current: e.target.value }))}
                    className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    placeholder="Enter current password"
                  />
                </div>
                <div className="pt-2 border-t border-gray-50 mt-2" />
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={passForm.new}
                    onChange={e => setPassForm(prev => ({ ...prev, new: e.target.value }))}
                    className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    placeholder="Min. 8 characters"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={passForm.confirm}
                    onChange={e => setPassForm(prev => ({ ...prev, confirm: e.target.value }))}
                    className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    placeholder="Repeat new password"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-wider text-sm hover:bg-black transition-all shadow-xl shadow-gray-200"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          {activeTab === "emergency" && (
            <div className="p-8">
              <div className="mb-8 p-6 rounded-3xl bg-amber-50 border border-amber-100">
                <div className="flex items-center gap-3 text-amber-700 mb-3">
                  <AlertTriangle className="w-6 h-6" />
                  <h2 className="text-xl font-black">Emergency Reset</h2>
                </div>
                <p className="text-sm text-amber-800 leading-relaxed font-medium">
                  If you have lost your Admin password, use the secondary **Master Key** provided during system setup to bypass current credentials and force a password reset.
                </p>
              </div>
              <form onSubmit={handleMasterKeyReset} className="max-w-md space-y-5">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-widest text-red-500 mb-2 ml-1 font-bold italic underline">DANGER: MASTER KEY</label>
                  <input
                    type="text"
                    required
                    value={masterForm.key}
                    onChange={e => setMasterForm(prev => ({ ...prev, key: e.target.value }))}
                    className="w-full px-5 py-3 rounded-2xl border-2 border-red-100 bg-red-50/30 font-mono text-sm focus:border-red-500 outline-none transition-all"
                    placeholder="Enter system-level master key"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 pt-4 border-t border-gray-100">
                   <div>
                    <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">New Recovery Password</label>
                    <input
                      type="password"
                      required
                      value={masterForm.newPass}
                      onChange={e => setMasterForm(prev => ({ ...prev, newPass: e.target.value }))}
                      className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={masterForm.confirmPass}
                      onChange={e => setMasterForm(prev => ({ ...prev, confirmPass: e.target.value }))}
                      className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-wider text-sm hover:bg-red-700 transition-all shadow-xl shadow-red-100"
                >
                  Force Credential Overwrite
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== COMMAND PALETTE ====================
// ==================== APPOINTMENT MODAL ====================
function AppointmentModal({ appointmentId, patientId, onClose }: { appointmentId: string | null; patientId: string | null; onClose: () => void }) {
  const [step, setStep] = useState(1);
  const patients = useStore((state) => state.patients);
  const appointments = useStore((state) => state.appointments);
  const addPatient = useStore((state) => state.addPatient);
  const updatePatient = useStore((state) => state.updatePatient);
  const addAppointment = useStore((state) => state.addAppointment);
  const updateAppointment = useStore((state) => state.updateAppointment);
  const currentUser = useStore((state) => state.currentUser);

  const users = useStore((state) => state.users);
  // Show only doctors (admin and dentist roles)
  const doctors = users.filter((u) => u.role === "admin" || u.role === "dentist");

  const editingAppointment = appointmentId ? appointments.find((item) => item.id === appointmentId) ?? null : null;
  const existingPatient = editingAppointment
    ? patients.find((patient) => patient.id === editingAppointment.patientId) ?? null
    : patientId
      ? patients.find((patient) => patient.id === patientId) ?? null
      : null;

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "male" as Patient["gender"],
    phone: "",
    whatsapp: "",
    address: "",
    occupation: "",
    avatar: "",
    date: new Date().toISOString().split("T")[0],
    time: "10:00",
    complaint: "",
    status: "reserved" as Appointment["status"],
    doctorId: "",
    doctorName: "",
    room: "",
    fee: "100",
    paid: "0",
    billingType: "cash" as BillingType,
    receiptImage: "",
  });
  const [medicalConditions, setMedicalConditions] = useState<string[]>([]);
  const [customMedical, setCustomMedical] = useState("");
  const [dentalNotes, setDentalNotes] = useState<string[]>([]);
  const [currentDental, setCurrentDental] = useState("");

  const commonIssues = [
    "Diabetes",
    "High Blood Pressure",
    "Heart Disease",
    "Asthma",
    "Hepatitis",
    "Bleeding Disorder",
    "Allergy - Penicillin",
    "Pregnancy",
    "Smoking",
    "Kidney Disease",
    "Thyroid Disease",
    "Epilepsy",
  ];

  const appointmentSteps = [
    { id: 1, label: "Patient" },
    { id: 2, label: "Medical" },
    { id: 3, label: "Dental" },
    { id: 4, label: "Billing" },
    { id: 5, label: "Overview" },
  ];

  useEffect(() => {
    setFormData({
      name: existingPatient?.name || editingAppointment?.patientName || "",
      age: existingPatient?.age ? String(existingPatient.age) : "",
      gender: existingPatient?.gender || "male",
      phone: existingPatient?.phone || "",
      whatsapp: existingPatient?.whatsapp || existingPatient?.phone || "",
      address: existingPatient?.address || "",
      occupation: existingPatient?.occupation || "",
      avatar: existingPatient?.avatar || "",
      date: editingAppointment?.date || new Date().toISOString().split("T")[0],
      time: editingAppointment?.time || "10:00",
      complaint: editingAppointment?.complaint || "",
      status: editingAppointment?.status || "reserved",
      doctorId: editingAppointment?.doctorId || "",
      doctorName: editingAppointment?.doctorName || "",
      room: editingAppointment?.room || "",
      fee: editingAppointment?.fee ? String(editingAppointment.fee) : "100",
      paid: editingAppointment?.paid ? String(editingAppointment.paid) : "0",
      billingType: editingAppointment?.billingType || "cash",
      receiptImage: editingAppointment?.receiptImage || "",
    });
    setMedicalConditions((existingPatient?.medicalHistory || []).map((item) => item.condition));
    setDentalNotes((existingPatient?.dentalHistory || []).map((item) => item.notes));
    setCustomMedical("");
    setCurrentDental("");
    setStep(1);
  }, [appointmentId, patientId, existingPatient?.id, editingAppointment?.id]);

  const addDentalNote = () => {
    if (!currentDental.trim()) return;
    setDentalNotes((prev) => [...prev, currentDental.trim()]);
    setCurrentDental("");
  };

  const handleImageUpload = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormData((prev) => ({ ...prev, avatar: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReceiptUpload = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormData((prev) => ({ ...prev, receiptImage: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const matchedPatient = existingPatient || patients.find((patient) => patient.phone === formData.phone || patient.name.toLowerCase() === formData.name.toLowerCase()) || null;

    const patientPayload = {
      name: formData.name,
      age: Number(formData.age) || 0,
      dob: matchedPatient?.dob || "1990-01-01",
      gender: formData.gender,
      phone: formData.phone,
      whatsapp: formData.whatsapp,
      email: matchedPatient?.email || `${formData.name.toLowerCase().replace(/\s/g, "") || "patient"}@example.com`,
      address: formData.address,
      occupation: formData.occupation,
      emergencyContact: matchedPatient?.emergencyContact || "",
      avatar: formData.avatar,
      medicalHistory: medicalConditions.map((condition, index) => ({
        id: `${condition}-${index}`,
        condition,
        severity: ["Diabetes", "High Blood Pressure", "Heart Disease", "Bleeding Disorder"].includes(condition) ? "moderate" as const : "mild" as const,
        diagnosedDate: new Date().toISOString(),
        notes: "",
        medications: [],
      })),
      dentalHistory: dentalNotes.map((note, index) => ({
        id: `DH-${index}`,
        type: "History",
        date: new Date().toISOString(),
        notes: note,
      })),
      riskLevel: medicalConditions.some((item) => ["Diabetes", "High Blood Pressure", "Heart Disease", "Bleeding Disorder"].includes(item)) ? "high" as const : medicalConditions.length > 0 ? "medium" as const : "low" as const,
    };

    const patientRecord = matchedPatient
      ? (updatePatient(matchedPatient.id, patientPayload), { ...matchedPatient, ...patientPayload })
      : addPatient(patientPayload);

    const resolvedDoctorId = formData.doctorId || currentUser?.id || "U1";
    const resolvedDoctorName = formData.doctorName || currentUser?.name || "Dr. Sarah Mitchell";
    const resolvedRoom = formData.room || "";

    if (editingAppointment) {
      updateAppointment(editingAppointment.id, {
        patientId: patientRecord.id,
        patientName: patientRecord.name,
        doctorId: resolvedDoctorId,
        doctorName: resolvedDoctorName,
        room: resolvedRoom,
        date: formData.date,
        time: formData.time,
        complaint: formData.complaint,
        status: formData.status,
        fee: Number(formData.fee) || 0,
        paid: Number(formData.paid) || 0,
        billingType: formData.billingType,
        receiptImage: formData.receiptImage,
        toothNumber: formData.toothNumber,
      });
    } else {
      addAppointment({
        patientId: patientRecord.id,
        patientName: patientRecord.name,
        doctorId: resolvedDoctorId,
        doctorName: resolvedDoctorName,
        room: resolvedRoom,
        date: formData.date,
        time: formData.time,
        duration: 30,
        complaint: formData.complaint,
        status: formData.status,
        type: "Consultation",
        fee: Number(formData.fee) || 0,
        paid: Number(formData.paid) || 0,
        billingType: formData.billingType,
        receiptImage: formData.receiptImage,
        toothNumber: formData.toothNumber,
        notes: `Billing: ${formData.billingType}${formData.receiptImage ? " | receipt attached" : ""}`,
      });
    }

    window.dispatchEvent(new CustomEvent("navigateToAppointments"));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[860px] flex flex-col max-h-[92vh] relative overflow-visible"
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/60 rounded-t-3xl">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{editingAppointment ? "Edit Appointment" : "New Appointment"}</h2>
            <p className="text-sm text-gray-500">Step {step} of 5: {appointmentSteps.find((item) => item.id === step)?.label}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-gray-100 bg-white">
          <div className="grid grid-cols-5 gap-2">
            {appointmentSteps.map((item) => {
              const active = item.id === step;
              const complete = item.id < step;

              return (
                <button
                  key={item.id}
                  onClick={() => setStep(item.id)}
                  className={`flex items-center justify-center gap-2 rounded-xl px-2 py-2 text-[12px] font-semibold transition-all ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                      : complete
                        ? "bg-blue-50 text-blue-700 hover:bg-blue-100"
                        : "bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[11px] ${active ? "bg-white/20" : complete ? "bg-blue-100" : "bg-white"}`}>
                    {complete ? <Check className="w-3 h-3" /> : item.id}
                  </span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {step === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-8">
              <div className="space-y-4">
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <PatientAvatar src={formData.avatar} name={formData.name || "Patient"} className="w-28 h-28 rounded-3xl" />
                  <div className="w-full space-y-2">
                    <input
                      value={formData.avatar}
                      onChange={(e) => setFormData((prev) => ({ ...prev, avatar: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Paste image URL"
                    />
                    <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-sm font-medium text-gray-700 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      Attach Image
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0] || null)} />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input value={formData.name} onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Patient name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                  <input value={formData.phone} onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="+1 555..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">WhatsApp</label>
                  <input value={formData.whatsapp} onChange={(e) => setFormData((prev) => ({ ...prev, whatsapp: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="WhatsApp number" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
                  <input type="number" value={formData.age} onChange={(e) => setFormData((prev) => ({ ...prev, age: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="32" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Sex</label>
                  <select value={formData.gender} onChange={(e) => setFormData((prev) => ({ ...prev, gender: e.target.value as Patient["gender"] }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                  <input value={formData.address} onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Patient address" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Occupation</label>
                  <input value={formData.occupation} onChange={(e) => setFormData((prev) => ({ ...prev, occupation: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Occupation" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Patient State</label>
                  <AppointmentStatusSelect value={formData.status} onChange={(value) => setFormData((prev) => ({ ...prev, status: value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
                  <input type="date" value={formData.date} onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Time</label>
                  <input type="time" value={formData.time} onChange={(e) => setFormData((prev) => ({ ...prev, time: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Chief Complaint</label>
                  <textarea value={formData.complaint} onChange={(e) => setFormData((prev) => ({ ...prev, complaint: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none h-28" placeholder="Reason for visit" />
                </div>

                {/* Doctor picker */}
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">Assign Doctor / Room</label>
                    <span className="text-xs text-gray-400">{doctors.length} available</span>
                  </div>
                  {doctors.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-gray-200 p-6 text-center text-gray-500 text-sm">
                      No clinical staff found. Add staff in the Staff section first.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[320px] overflow-y-auto pr-1">
                      {doctors.map((doctor) => {
                        const selected = formData.doctorId === doctor.id;
                        return (
                          <button
                            key={doctor.id}
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, doctorId: doctor.id, doctorName: doctor.name, room: doctor.room || "" }))}
                            className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 text-left transition-all w-full ${
                              selected
                                ? "border-blue-500 bg-blue-50 shadow-md shadow-blue-100"
                                : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-sm"
                            }`}
                          >
                            <PatientAvatar src={doctor.avatar} name={doctor.name} className="w-11 h-11 rounded-xl flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className={`text-[13px] font-bold truncate leading-tight ${selected ? "text-blue-700" : "text-gray-900"}`}>{doctor.name}</p>
                              <p className={`text-[11px] truncate mt-0.5 ${selected ? "text-blue-500" : "text-gray-500"}`}>{doctor.specialty || doctor.role.replace("-", " ")}</p>
                              {doctor.room ? (
                                <span className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-lg text-[10px] font-bold ${selected ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                                  🏥 {doctor.room}
                                </span>
                              ) : (
                                <span className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded-lg text-[10px] font-medium bg-gray-50 text-gray-400 border border-gray-200">
                                  No room assigned
                                </span>
                              )}
                            </div>
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all ${selected ? "bg-blue-600 border-blue-600" : "border-gray-300"}`}>
                              {selected && <Check className="w-3 h-3 text-white" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {formData.doctorId && (
                    <div className="mt-3 flex items-center gap-2.5 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <div>
                        <span className="text-[13px] font-bold text-emerald-800">{formData.doctorName}</span>
                        {formData.room && <span className="text-[13px] text-emerald-700"> · {formData.room}</span>}
                        {!formData.room && <span className="text-[12px] text-emerald-600"> · No room assigned</span>}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Common Medical Issues</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {commonIssues.map((issue) => {
                    const checked = medicalConditions.includes(issue);
                    return (
                      <label key={issue} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${checked ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-white border-gray-200 hover:bg-gray-50"}`}>
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) setMedicalConditions((prev) => [...prev, issue]);
                            else setMedicalConditions((prev) => prev.filter((item) => item !== issue));
                          }}
                        />
                        <CheckCircle2 className={`w-4 h-4 ${checked ? "opacity-100" : "opacity-20"}`} />
                        <span className="text-sm font-medium">{issue}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">Other Issue</label>
                <div className="flex gap-2">
                  <input value={customMedical} onChange={(e) => setCustomMedical(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Type custom issue" />
                  <button onClick={() => {
                    if (!customMedical.trim()) return;
                    setMedicalConditions((prev) => [...prev, customMedical.trim()]);
                    setCustomMedical("");
                  }} className="px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium">Add</button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {medicalConditions.map((condition) => (
                  <span key={condition} className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    {condition}
                    <button onClick={() => setMedicalConditions((prev) => prev.filter((item) => item !== condition))}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Tooth (Optional)</label>
                <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-gray-200">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-100">
                    {formData.toothNumber || "—"}
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-bold text-gray-900">Assign specific tooth</p>
                    <p className="text-[11px] text-gray-500">For visits focused on a single tooth (e.g. pain or checkup)</p>
                  </div>
                  <input 
                    type="text" 
                    value={formData.toothNumber} 
                    onChange={e => setFormData(prev => ({ ...prev, toothNumber: e.target.value }))}
                    className="w-20 px-3 py-2 rounded-xl border border-gray-200 text-center font-mono font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="FDI #"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dental History</label>
                <div className="flex gap-2 mb-4">
                  <input value={currentDental} onChange={(e) => setCurrentDental(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addDentalNote())} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Type one history point and press Add" />
                  <button onClick={addDentalNote} className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium">Add Point</button>
                </div>

                <div className="bg-gray-50 rounded-2xl p-6 min-h-[220px] border border-gray-200">
                  {dentalNotes.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-16">Each item you add will appear as a separate line in the dental history list.</p>
                  ) : (
                    <ul className="space-y-3">
                      {dentalNotes.map((note, index) => (
                        <li key={`${note}-${index}`} className="flex items-start gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                          <div className="w-6 h-6 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 mt-0.5">{index + 1}</div>
                          <span className="text-[14px] text-gray-700 flex-1">{note}</span>
                          <button onClick={() => setDentalNotes((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}>
                            <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500 transition-colors" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Billing Type</label>
                  <select
                    value={formData.billingType}
                    onChange={(e) => setFormData((prev) => ({ ...prev, billingType: e.target.value as BillingType, receiptImage: e.target.value === "cash" ? "" : prev.receiptImage }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="insurance">Insurance</option>
                    <option value="apple-pay">Apple Pay</option>
                    <option value="instapay">Instapay</option>
                    <option value="installment">Installment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Fee</label>
                  <input type="number" value={formData.fee} onChange={(e) => setFormData((prev) => ({ ...prev, fee: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Paid Amount</label>
                  <input type="number" value={formData.paid} onChange={(e) => setFormData((prev) => ({ ...prev, paid: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Remaining</label>
                  <div className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 font-semibold">
                    ${Math.max(0, (Number(formData.fee) || 0) - (Number(formData.paid) || 0)).toLocaleString()}
                  </div>
                </div>
              </div>

              {formData.billingType !== "cash" && (
                <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">Payment Confirmation Receipt</h3>
                      <p className="text-sm text-gray-600 mt-1">Required for {formData.billingType.replace("-", " ")} payments. Attach a receipt image to confirm payment.</p>
                    </div>
                    <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-blue-200 hover:bg-blue-50 text-sm font-medium text-blue-700 cursor-pointer shadow-sm">
                      <Upload className="w-4 h-4" />
                      Attach Receipt
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleReceiptUpload(e.target.files?.[0] || null)} />
                    </label>
                  </div>
                  {formData.receiptImage && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl bg-white border border-blue-100 p-3">
                      <img src={formData.receiptImage} alt="Payment receipt" className="w-16 h-16 rounded-xl object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">Receipt attached</p>
                        <p className="text-xs text-gray-500">This image will be saved with the appointment billing record.</p>
                      </div>
                      <button onClick={() => setFormData((prev) => ({ ...prev, receiptImage: "" }))} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Review Appointment</h3>
                  <p className="text-sm text-gray-500 mt-1">Confirm all patient, clinical, and billing details before saving.</p>
                </div>
                <span className={`px-3 py-1.5 rounded-xl border text-[12px] font-semibold capitalize ${getStatusStyles(formData.status)}`}>
                  {formData.status.replace("-", " ")}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 flex flex-col items-center text-center">
                  <PatientAvatar src={formData.avatar} name={formData.name || "Patient"} className="w-28 h-28 rounded-3xl" />
                  <h4 className="font-bold text-gray-900 mt-4">{formData.name || "Unnamed patient"}</h4>
                  <p className="text-sm text-gray-500">{formData.age || "-"} years • {formData.gender}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                    ["Phone", formData.phone || "Not provided"],
                    ["WhatsApp", formData.whatsapp || "Not provided"],
                    ["Address", formData.address || "Not provided"],
                    ["Occupation", formData.occupation || "Not provided"],
                    ["Date", formData.date],
                    ["Time", formData.time],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-gray-50 border border-gray-100 p-4">
                      <p className="text-xs text-gray-500 mb-1">{label}</p>
                      <p className="text-sm font-semibold text-gray-900">{value}</p>
                    </div>
                  ))}
                  <div className="rounded-2xl bg-gray-50 border border-gray-100 p-4">
                    <p className="text-xs text-gray-500 mb-1">Doctor</p>
                    <p className="text-sm font-semibold text-gray-900">{formData.doctorName || "Not assigned"}</p>
                  </div>
                  <div className="rounded-2xl bg-gray-50 border border-gray-100 p-4">
                    <p className="text-xs text-gray-500 mb-1">Room</p>
                    <p className="text-sm font-semibold text-gray-900">{formData.room || "—"}</p>
                  </div>
                  <div className="md:col-span-2 rounded-2xl bg-gray-50 border border-gray-100 p-4">
                    <p className="text-xs text-gray-500 mb-1">Chief Complaint</p>
                    <p className="text-sm font-semibold text-gray-900">{formData.complaint || "Not provided"}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-200 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">Medical History</h4>
                    <button onClick={() => setStep(2)} className="text-xs font-semibold text-blue-600 hover:text-blue-700">Edit</button>
                  </div>
                  {medicalConditions.length === 0 ? (
                    <p className="text-sm text-gray-500">No medical issues selected.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {medicalConditions.map((item) => <span key={item} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold">{item}</span>)}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-gray-200 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">Dental History</h4>
                    <button onClick={() => setStep(3)} className="text-xs font-semibold text-blue-600 hover:text-blue-700">Edit</button>
                  </div>
                  {dentalNotes.length === 0 ? (
                    <p className="text-sm text-gray-500">No dental history added.</p>
                  ) : (
                    <ol className="space-y-2">
                      {dentalNotes.map((note, index) => <li key={`${note}-${index}`} className="text-sm text-gray-700"><span className="font-semibold text-gray-900">{index + 1}.</span> {note}</li>)}
                    </ol>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-900">Billing Summary</h4>
                  <button onClick={() => setStep(4)} className="text-xs font-semibold text-blue-600 hover:text-blue-700">Edit</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-gray-50 border border-gray-100 p-3"><p className="text-xs text-gray-500">Type</p><p className="text-sm font-bold capitalize text-gray-900">{formData.billingType.replace("-", " ")}</p></div>
                  <div className="rounded-xl bg-gray-50 border border-gray-100 p-3"><p className="text-xs text-gray-500">Fee</p><p className="text-sm font-bold text-gray-900">${(Number(formData.fee) || 0).toLocaleString()}</p></div>
                  <div className="rounded-xl bg-gray-50 border border-gray-100 p-3"><p className="text-xs text-gray-500">Paid</p><p className="text-sm font-bold text-emerald-700">${(Number(formData.paid) || 0).toLocaleString()}</p></div>
                  <div className="rounded-xl bg-gray-50 border border-gray-100 p-3"><p className="text-xs text-gray-500">Remaining</p><p className="text-sm font-bold text-amber-700">${Math.max(0, (Number(formData.fee) || 0) - (Number(formData.paid) || 0)).toLocaleString()}</p></div>
                </div>
                {formData.billingType !== "cash" && (
                  <div className="mt-4 rounded-xl bg-blue-50 border border-blue-100 p-3 flex items-center gap-3">
                    {formData.receiptImage ? <img src={formData.receiptImage} alt="Receipt" className="w-14 h-14 rounded-lg object-cover" /> : <AlertCircle className="w-6 h-6 text-blue-600" />}
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{formData.receiptImage ? "Receipt attached" : "No receipt attached"}</p>
                      <p className="text-xs text-gray-600">Receipt is optional but recommended for non-cash payments.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-100 flex items-center justify-between bg-gray-50/60 rounded-b-3xl">
          <button onClick={() => setStep((prev) => Math.max(1, prev - 1))} disabled={step === 1} className="px-6 py-2.5 rounded-xl text-sm font-medium border border-gray-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all">Back</button>
          <div className="flex gap-3">
            {step < 5 ? (
              <button onClick={() => setStep((prev) => prev + 1)} disabled={step === 1 && (!formData.name.trim() || !formData.complaint.trim())} className="px-8 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all">Continue</button>
            ) : (
              <button onClick={handleSave} className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
                {editingAppointment ? "Save Changes" : "Confirm Appointment"}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CommandPalette({ onClose, onSelectPatient }: { onClose: () => void; onSelectPatient: (p: Patient) => void }) {
  const [query, setQuery] = useState("");
  const patients = useStore(state => state.patients);
  const appointments = useStore(state => state.appointments);
  
  const results = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return [
      ...patients.filter(p => p.name.toLowerCase().includes(q) || p.phone.includes(q) || p.patientId.toLowerCase().includes(q)).slice(0, 3).map(p => ({ type: "patient", data: p })),
      ...appointments.filter(a => a.patientName.toLowerCase().includes(q)).slice(0, 3).map(a => ({ type: "appointment", data: a })),
    ];
  }, [query, patients, appointments]);
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-[20vh] p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: -20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: -20 }}
        onClick={e => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[640px] overflow-hidden border border-gray-200"
      >
        <div className="flex items-center gap-3 px-4 border-b border-gray-100">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search patients, appointments, invoices..."
            className="flex-1 py-4 bg-transparent outline-none text-[15px] placeholder-gray-400"
          />
          <kbd className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-500">ESC</kbd>
        </div>
        
        <div className="max-h-[400px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <Search className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Type to search patients, appointments, or procedures</p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((result, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (result.type === "patient") {
                      onSelectPatient(result.data as Patient);
                      onClose();
                    }
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl text-left transition-colors"
                >
                  {result.type === "patient" ? (
                    <>
                      <PatientAvatar src={(result.data as Patient).avatar} name={(result.data as Patient).name} className="w-9 h-9 rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-gray-900">{(result.data as Patient).name}</p>
                        <p className="text-[12px] text-gray-500">{(result.data as Patient).patientId} • {(result.data as Patient).phone}</p>
                      </div>
                      <span className="text-[11px] px-2 py-1 bg-blue-50 text-blue-700 rounded-md font-medium">Patient</span>
                    </>
                  ) : (
                    <>
                      <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
                        <Calendar className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-gray-900">{(result.data as Appointment).patientName}</p>
                        <p className="text-[12px] text-gray-500">{(result.data as Appointment).date} at {(result.data as Appointment).time}</p>
                      </div>
                      <span className="text-[11px] px-2 py-1 bg-purple-50 text-purple-700 rounded-md font-medium">Appointment</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ==================== SELECTORS / HELPERS ====================
function useOutstandingBalances() {
  const appointments = useStore(state => state.appointments);
  const procedures = useStore(state => state.procedures);

  return useMemo(() => {
    const balances = new Map<string, number>();

    appointments.forEach((appointment) => {
      if (["cancelled", "no-show"].includes(appointment.status)) return;
      const remaining = Math.max(0, (appointment.fee || 0) - (appointment.paid || 0));
      if (remaining > 0) {
        balances.set(appointment.patientId, (balances.get(appointment.patientId) || 0) + remaining);
      }
    });

    procedures.forEach((procedure) => {
      const remaining = Math.max(0, (procedure.cost || 0) - (procedure.discount || 0) - (procedure.paid || 0));
      if (remaining > 0) {
        balances.set(procedure.patientId, (balances.get(procedure.patientId) || 0) + remaining);
      }
    });

    return balances;
  }, [appointments, procedures]);
}

function useTotalSpent() {
  const transactions = useStore(state => state.transactions);

  return useMemo(() => {
    const spent = new Map<string, number>();
    transactions.filter(t => t.type === "income").forEach(t => {
      if (t.patientId) {
        spent.set(t.patientId, (spent.get(t.patientId) || 0) + t.amount);
      }
    });
    return spent;
  }, [transactions]);
}

function usePatientVisits() {
  const appointments = useStore(state => state.appointments);

  return useMemo(() => {
    const visits = new Map<string, { lastVisit: string | null, nextAppointment: string | null }>();
    const now = new Date();

    appointments.forEach((apt) => {
      if (["cancelled", "no-show"].includes(apt.status)) return;
      
      const aptDate = new Date(`${apt.date}T${apt.time || '00:00'}`);
      const isPast = apt.status === "completed" || aptDate < now;
      
      const current = visits.get(apt.patientId) || { lastVisit: null, nextAppointment: null };
      
      if (isPast) {
        if (!current.lastVisit || aptDate > new Date(current.lastVisit)) {
          current.lastVisit = apt.date;
        }
      } else {
        if (!current.nextAppointment || aptDate < new Date(current.nextAppointment)) {
          current.nextAppointment = `${apt.date} ${apt.time}`;
        }
      }
      
      visits.set(apt.patientId, current);
    });
    return visits;
  }, [appointments]);
}

function useInventoryAlerts() {
  const inventory = useStore(state => state.inventory);

  return useMemo(() => {
    const now = Date.now();
    
    const processed = inventory.map(item => {
      const expiryTime = new Date(item.expiryDate).getTime();
      const isExpired = expiryTime <= now;
      const daysToExpiry = (expiryTime - now) / (1000 * 60 * 60 * 24);
      const isNearExpiry = !isExpired && daysToExpiry <= (item.nearExpiryDays || 30);
      const isLowStock = !isExpired && item.quantity <= item.minStock;

      let status: "expired" | "low" | "near-expiry" | "ok" = "ok";
      if (isExpired) status = "expired";
      else if (isLowStock) status = "low";
      else if (isNearExpiry) status = "near-expiry";

      return { ...item, status, isExpired, isLowStock, isNearExpiry };
    });

    const alertItems = processed.filter(i => i.status !== "ok");
    
    return {
      all: processed,
      alerts: alertItems,
      expiredCount: processed.filter(i => i.status === "expired").length,
      lowStockCount: processed.filter(i => i.status === "low").length,
      nearExpiryCount: processed.filter(i => i.status === "near-expiry").length
    };
  }, [inventory]);
}

// ==================== DASHBOARD VIEW ====================
function DashboardView({ onNewAppointment, onSelectPatient, onEditAppointment }: { onNewAppointment: () => void; onSelectPatient: (patient: Patient) => void; onEditAppointment: (appointmentId: string) => void }) {
  const appointments = useStore((state) => state.appointments);
  const procedures = useStore((state) => state.procedures);
  const updateAppointment = useStore((state) => state.updateAppointment);
  const transactions = useStore((state) => state.transactions);
  const inventory = useStore((state) => state.inventory);
  const patients = useStore((state) => state.patients);

  const outstandingByPatient = useOutstandingBalances();
  const pendingBalances = useMemo(() => Array.from(outstandingByPatient.values()).reduce((sum, amount) => sum + amount, 0), [outstandingByPatient]);
  const patientsWithPendingBalances = outstandingByPatient.size;

  const today = new Date().toISOString().split("T")[0];
  const todayAppointments = appointments
    .filter((appointment) => appointment.date === today && appointment.status !== "completed")
    .sort((a, b) => a.time.localeCompare(b.time));

  const todayRevenue = transactions.filter((transaction) => transaction.type === "income" && transaction.date.startsWith(today)).reduce((sum, transaction) => sum + transaction.amount, 0);
  const todayExpenses = transactions.filter((transaction) => transaction.type === "expense" && transaction.date.startsWith(today)).reduce((sum, transaction) => sum + transaction.amount, 0);
  const todayNetRevenue = todayRevenue - todayExpenses;

  const inventoryData = useInventoryAlerts();
  const allAlertItems = inventoryData.alerts;
  const expiredCount = inventoryData.expiredCount;
  const lowStockCount = inventoryData.lowStockCount;
  const nearExpiryCount = inventoryData.nearExpiryCount;

  const revenueData = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date();
      day.setDate(day.getDate() - (6 - index));
      const dateKey = day.toISOString().split("T")[0];
      return {
        name: days[day.getDay()],
        revenue: transactions.filter((transaction) => transaction.type === "income" && transaction.date.startsWith(dateKey)).reduce((sum, transaction) => sum + transaction.amount, 0),
        expenses: transactions.filter((transaction) => transaction.type === "expense" && transaction.date.startsWith(dateKey)).reduce((sum, transaction) => sum + transaction.amount, 0),
      };
    });
  }, [transactions]);

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[24px] font-bold text-gray-900">Dashboard</h1>
          <p className="text-[14px] text-gray-500 mt-0.5">Welcome back, here is the live operational summary.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-medium hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button onClick={onNewAppointment} className="px-3.5 py-2 bg-blue-600 text-white rounded-xl text-[13px] font-medium hover:bg-blue-700 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add Appointment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Today's Appointments", value: todayAppointments.length, change: `${appointments.filter((item) => item.date === today && item.status === "completed").length} completed`, icon: Calendar, color: "blue" },
          { label: "Today's Net Revenue", value: `$${todayNetRevenue.toLocaleString()}`, change: `$${todayRevenue.toLocaleString()} income • $${todayExpenses.toLocaleString()} expenses`, icon: DollarSign, color: "emerald" },
          { label: "Pending Balances", value: `$${pendingBalances.toLocaleString()}`, change: `${patientsWithPendingBalances} patients owe remaining`, icon: CreditCard, color: "amber" },
          { label: "Inventory Alerts", value: allAlertItems.length, change: `${expiredCount} expired • ${lowStockCount} low • ${nearExpiryCount} near expiry`, icon: AlertTriangle, color: "orange" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-5 border border-gray-200">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color === "blue" ? "bg-blue-50" : stat.color === "emerald" ? "bg-emerald-50" : stat.color === "amber" ? "bg-amber-50" : "bg-red-50"}`}>
                <stat.icon className={`w-5 h-5 ${stat.color === "blue" ? "text-blue-600" : stat.color === "emerald" ? "text-emerald-600" : stat.color === "amber" ? "text-amber-600" : "text-red-600"}`} />
              </div>
            </div>
            <p className="text-[13px] text-gray-600 mb-1">{stat.label}</p>
            <p className="text-[26px] font-bold text-gray-900 leading-none mb-1">{stat.value}</p>
            <p className="text-[12px] text-gray-500">{stat.change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Today's Appointments</h2>
            <div className="flex items-center gap-2">
              <span className="text-[12px] px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg font-medium">{todayAppointments.length} active</span>
              <button 
                onClick={() => {
                  const event = new CustomEvent('navigateToAppointments');
                  window.dispatchEvent(event);
                }}
                className="text-[12px] px-3 py-1.5 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center gap-1.5"
              >
                View full list
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {todayAppointments.length === 0 ? (
              <div className="p-10 text-center text-gray-500">No active appointments for today.</div>
            ) : (
              todayAppointments.map((appointment) => {
                const patient = patients.find((item) => item.id === appointment.patientId);
                return (
                  <div key={appointment.id} className="p-4 flex flex-col lg:flex-row lg:items-center gap-4 hover:bg-gray-50">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PatientAvatar src={patient?.avatar} name={appointment.patientName} className="w-12 h-12 rounded-2xl" />
                      <div className="min-w-0 flex-1">
                        <button onClick={() => patient && onSelectPatient(patient)} className="font-semibold text-gray-900 hover:text-blue-600 text-left truncate block">{appointment.patientName}</button>
                        <p className="text-[13px] text-gray-600 truncate">{appointment.complaint}</p>
                        <div className="flex items-center gap-3 mt-1 text-[12px] text-gray-500">
                          <span>{appointment.time}</span>
                          <span>{appointment.doctorName}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <AppointmentStatusSelect value={appointment.status} onChange={(status) => updateAppointment(appointment.id, { status })} />
                      <button onClick={() => patient && onSelectPatient(patient)} className="px-3 py-2 rounded-xl text-[12px] font-medium text-blue-600 hover:bg-blue-50">View Details</button>
                      <button onClick={() => onEditAppointment(appointment.id)} className="px-3 py-2 rounded-xl text-[12px] font-medium text-gray-700 hover:bg-gray-100">Edit</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Waiting Queue</h2>
          </div>
          <div className="p-4 space-y-3">
            {todayAppointments.filter((appointment) => ["arrived", "waiting", "in-treatment"].includes(appointment.status)).map((appointment, index) => {
              const patient = patients.find((item) => item.id === appointment.patientId);
              return (
                <div key={appointment.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                  <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-medium text-gray-600">{index + 1}</div>
                  <PatientAvatar src={patient?.avatar} name={appointment.patientName} className="w-9 h-9 rounded-xl" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-gray-900 truncate">{appointment.patientName}</p>
                    <p className="text-[11px] text-gray-500 capitalize">{appointment.status.replace("-", " ")}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Revenue Analytics</h2>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="expenses" stroke="#9ca3af" strokeWidth={2} fill="transparent" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Inventory Alerts</h2>
            <span className="text-[11px] px-2 py-1 bg-red-50 text-red-700 rounded-md font-medium">{allAlertItems.length} total alerts</span>
          </div>
          <div className="p-4 space-y-3 max-h-[280px] overflow-y-auto">
            {allAlertItems.map((item) => {
              const isExpired = new Date(item.expiryDate).getTime() <= Date.now();
              const daysToExpiry = (new Date(item.expiryDate).getTime() - Date.now()) / (1000*60*60*24);
              const isNearExpiry = !isExpired && daysToExpiry <= (item.nearExpiryDays || 30);
              const isLowStock = !isExpired && item.quantity <= item.minStock;

              return (
                <div key={item.id} className="flex items-start gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    isExpired ? "bg-red-100" : isLowStock ? "bg-orange-100" : "bg-amber-100"
                  }`}>
                    {isExpired ? <AlertCircle className="w-4 h-4 text-red-600" /> : <AlertTriangle className="w-4 h-4 text-orange-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-gray-900 truncate">{item.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                        isExpired ? "bg-red-50 text-red-700" : isLowStock ? "bg-orange-50 text-orange-700" : "bg-amber-50 text-amber-700"
                      }`}>
                        {isExpired ? "Expired" : isLowStock ? "Low Stock" : "Near Expiry"}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">Qty: {item.quantity}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== APPOINTMENTS VIEW ====================
function AppointmentsView({ onNewAppointment, onSelectPatient, onEditAppointment }: { onNewAppointment: () => void; onSelectPatient: (patient: Patient) => void; onEditAppointment: (appointmentId: string) => void }) {
  const appointments = useStore((state) => state.appointments);
  const patients = useStore((state) => state.patients);
  const updateAppointment = useStore((state) => state.updateAppointment);
  const deleteAppointment = useStore((state) => state.deleteAppointment);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const selectedDate = new Date().toISOString().split("T")[0];

  const activeAppointments = appointments
    .filter((appointment) => appointment.status !== "completed")
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const activeTodayCount = activeAppointments.filter((appointment) => appointment.date === selectedDate).length;

  const findPatient = (patientId: string) => patients.find((patient) => patient.id === patientId) || null;

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[24px] font-bold text-gray-900">Appointments</h1>
          <p className="text-[14px] text-gray-500 mt-0.5">Main view is list. Change any status live from here.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1">
            <button onClick={() => setViewMode("list")} className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${viewMode === "list" ? "bg-gray-900 text-white" : "text-gray-600 hover:text-gray-900"}`}>List</button>
            <button onClick={() => setViewMode("grid")} className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${viewMode === "grid" ? "bg-gray-900 text-white" : "text-gray-600 hover:text-gray-900"}`}>Grid</button>
          </div>
          <button onClick={onNewAppointment} className="px-3.5 py-2 bg-blue-600 text-white rounded-xl text-[13px] font-medium hover:bg-blue-700 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add Appointment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Active Today", value: activeTodayCount },
          { label: "Reserved", value: appointments.filter((item) => item.status === "reserved").length },
          { label: "In Procedure", value: appointments.filter((item) => item.status === "in-treatment").length },
          { label: "Completed", value: appointments.filter((item) => item.status === "completed").length },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-[12px] text-gray-600 mb-1">{stat.label}</p>
            <p className="text-[24px] font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {viewMode === "list" ? (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-visible">
          <div className="overflow-x-auto min-h-[450px]">
              <table className="w-full min-w-[1200px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {["Patient", "Date & Time", "Doctor / Room", "Complaint", "State", "Total", "Paid", "Remaining", "Actions"].map((heading) => (
                    <th key={heading} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeAppointments.map((appointment) => {
                  const patient = findPatient(appointment.patientId);
                  const remaining = Math.max(0, (appointment.fee || 0) - (appointment.paid || 0));
                  return (
                    <tr key={appointment.id} className="hover:bg-gray-50/80 align-middle group">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <PatientAvatar src={patient?.avatar} name={appointment.patientName} className="w-10 h-10 rounded-xl flex-shrink-0" />
                          <div className="min-w-0">
                            <button onClick={() => patient && onSelectPatient(patient)} className="font-semibold text-[14px] text-gray-900 hover:text-blue-600 text-left truncate block max-w-[140px]">{appointment.patientName}</button>
                            <p className="text-[11px] text-gray-400 font-mono">{patient?.patientId || "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-[13px] font-semibold text-gray-900">{appointment.time}</p>
                        <p className="text-[11px] text-gray-500">{appointment.date}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-[13px] font-medium text-gray-800 truncate max-w-[160px]">{appointment.doctorName}</p>
                        {appointment.room && (
                          <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[11px] font-medium">
                            🏥 {appointment.room}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-gray-600 max-w-[200px]">
                        <p className="truncate">{appointment.complaint}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <AppointmentStatusSelect value={appointment.status} onChange={(status) => updateAppointment(appointment.id, { status })} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-[14px] font-bold text-gray-900">${(appointment.fee || 0).toLocaleString()}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-[14px] font-bold text-emerald-600">${(appointment.paid || 0).toLocaleString()}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className={`text-[14px] font-bold ${remaining > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                          {remaining > 0 ? `$${remaining.toLocaleString()}` : "Paid ✓"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 relative">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => patient && onSelectPatient(patient)} className="px-3 py-1.5 text-[12px] font-semibold text-blue-600 hover:bg-blue-50 rounded-xl whitespace-nowrap transition-colors">View</button>
                          <button onClick={() => setOpenMenuId((current) => current === appointment.id ? null : appointment.id)} className="p-1.5 hover:bg-gray-100 rounded-xl transition-colors">
                            <MoreVertical className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                        {openMenuId === appointment.id && (
                          <div className="absolute right-4 top-12 z-20 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 p-1.5">
                            <button onClick={() => { if (patient) onSelectPatient(patient); setOpenMenuId(null); }} className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-gray-50 text-[13px] font-medium text-gray-700 transition-colors">Open patient</button>
                            <button onClick={() => { onEditAppointment(appointment.id); setOpenMenuId(null); }} className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-blue-50 hover:text-blue-700 text-[13px] font-medium text-gray-700 transition-colors">Edit appointment</button>
                            <div className="my-1 border-t border-gray-100" />
                            <button onClick={() => { deleteAppointment(appointment.id); setOpenMenuId(null); }} className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-red-50 text-[13px] font-medium text-red-600 transition-colors">Delete</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeAppointments.map((appointment) => {
            const patient = findPatient(appointment.patientId);
            return (
              <div key={appointment.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-start justify-between mb-4 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PatientAvatar src={patient?.avatar} name={appointment.patientName} className="w-12 h-12 rounded-2xl" />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{appointment.patientName}</h3>
                      <p className="text-[12px] text-gray-500">{appointment.time}</p>
                    </div>
                  </div>
                  <button onClick={() => onEditAppointment(appointment.id)} className="p-2 hover:bg-gray-100 rounded-xl">
                    <MoreVertical className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                <p className="text-[13px] text-gray-600 mb-4">{appointment.complaint}</p>
                <div className="mb-4">
                  <AppointmentStatusSelect value={appointment.status} onChange={(status) => updateAppointment(appointment.id, { status })} />
                </div>
                <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                  <button onClick={() => patient && onSelectPatient(patient)} className="flex-1 py-2 text-[13px] font-medium text-blue-600 hover:bg-blue-50 rounded-xl">View Details</button>
                  <button onClick={() => onEditAppointment(appointment.id)} className="flex-1 py-2 text-[13px] font-medium text-gray-700 hover:bg-gray-100 rounded-xl">Edit</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ==================== PATIENTS VIEW ====================
function PatientsView({ onSelectPatient }: { onSelectPatient: (p: Patient) => void }) {
  const patients = useStore(state => state.patients);
  const [search, setSearch] = useState("");

  const outstandingBalances = useOutstandingBalances();
  const totalSpent = useTotalSpent();
  const patientVisits = usePatientVisits();

  const filtered = patients.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    p.patientId.toLowerCase().includes(search.toLowerCase())
  );
  
  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[24px] font-bold text-gray-900">Patients</h1>
          <p className="text-[14px] text-gray-500 mt-0.5">{patients.length} total patients</p>
        </div>
        <button className="px-3.5 py-2 bg-blue-600 text-white rounded-xl text-[13px] font-medium hover:bg-blue-700 flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" />
          Add Patient
        </button>
      </div>
      
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>
        </div>
        
        <div className="divide-y divide-gray-100">
          {filtered.map(patient => {
            const balance = outstandingBalances.get(patient.id) || 0;
            const spent = totalSpent.get(patient.id) || 0;
            const visits = patientVisits.get(patient.id) || { lastVisit: null, nextAppointment: null };
            
            return (
              <div
                key={patient.id}
                onClick={() => {
                  console.log("Selecting patient:", patient.id);
                  onSelectPatient(patient);
                }}
                className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors text-left cursor-pointer group"
              >
                <PatientAvatar src={patient.avatar} name={patient.name} className="w-12 h-12 rounded-xl" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{patient.name}</h3>
                    <span className="text-[11px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md font-mono">{patient.patientId}</span>
                    {patient.riskLevel === "high" && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-red-100 text-red-700 rounded font-medium">HIGH RISK</span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-[13px] text-gray-600">
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{patient.phone}</span>
                    <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />Last: {visits.lastVisit ? new Date(visits.lastVisit).toLocaleDateString() : "Never"}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-[14px] font-semibold ${balance > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                    {balance > 0 ? `$${balance.toLocaleString()} due` : "Paid"}
                  </p>
                  <p className="text-[12px] text-gray-500 mt-0.5">Total: ${spent.toLocaleString()}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transform group-hover:translate-x-1 transition-all" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ==================== PATIENT DETAIL VIEW ====================
function PatientDetailView({ patientId, onBack, onNewAppointment, onEditAppointment }: { 
  patientId: string; 
  onBack: () => void; 
  onNewAppointment: (patientId?: string) => void; 
  onEditAppointment: (appointmentId: string) => void 
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedTooth, setSelectedTooth] = useState<string>("22");
  
  // 1. DATA FETCHING
  const patient = useStore(state => state.patients.find(p => p.id === patientId));
  const appointments = useStore(state => state.appointments.filter(a => a.patientId === patientId) || []);
  const procedures = useStore(state => state.procedures.filter(p => p.patientId === patientId) || []);
  const updateAppointment = useStore(state => state.updateAppointment);
  
  // 2. ANALYTICS
  const balanceMap = useOutstandingBalances();
  const spentMap = useTotalSpent();
  const visitsMap = usePatientVisits();

  // Helper for safe date rendering
  const safeDate = (dateStr: any) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
  };

  if (!patient) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 p-10 text-center">
        <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-gray-100 max-w-md w-full">
          <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-amber-500" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Patient File Lost</h2>
          <button onClick={onBack} className="mt-8 w-full py-4 bg-blue-600 text-white rounded-2xl font-bold">Back to List</button>
        </div>
      </div>
    );
  }

  const stats = {
    balance: balanceMap.get(patient.id) || 0,
    totalSpent: spentMap.get(patient.id) || 0,
    visits: visitsMap.get(patient.id) || { lastVisit: null, nextAppointment: null }
  };

  const timeline = useMemo(() => {
    const items = [
      ...appointments.map(a => ({ ...a, itemType: 'appointment' as const })),
      ...procedures.map(p => ({ ...p, itemType: 'procedure' as const }))
    ];
    return items.sort((a, b) => {
      const da = a.date ? new Date(a.date).getTime() : 0;
      const db = b.date ? new Date(b.date).getTime() : 0;
      if (da !== db) return (isNaN(db) ? 0 : db) - (isNaN(da) ? 0 : da);
      return (b.time || "").localeCompare(a.time || "");
    });
  }, [appointments, procedures]);

  const toothHistory = procedures.filter(p => p.toothNumber === selectedTooth);

  return (
    <div className="h-full flex flex-col bg-[#f8fafc] overflow-hidden">
      <div className="bg-white border-b border-gray-100 px-8 py-6 shadow-sm z-10">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all text-gray-400">
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <PatientAvatar src={patient.avatar} name={patient.name} className="w-20 h-20 rounded-[28px] shadow-lg ring-4 ring-gray-50" />
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-[28px] font-black text-gray-900 tracking-tight">{patient.name}</h1>
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[12px] font-black font-mono">{patient.patientId}</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[14px] text-gray-500 font-medium">
                <span>{patient.age}y • {patient.gender} • {patient.phone}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-[28px] border border-gray-100">
            <div className="px-6 py-3 bg-white rounded-2xl shadow-sm border border-gray-100 min-w-[140px]">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Balance</p>
              <p className={`text-[20px] font-black ${stats.balance > 0 ? "text-rose-600" : "text-emerald-600"}`}>$${stats.balance.toLocaleString()}</p>
            </div>
            <button onClick={() => onNewAppointment(patient.id)} className="h-[64px] px-8 bg-blue-600 text-white rounded-2xl font-black text-[14px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100">
              New Visit
            </button>
          </div>
        </div>
        <div className="max-w-[1600px] mx-auto flex items-center gap-2 mt-8">
          {["overview", "clinical", "history", "prescriptions"].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-3 text-[13px] font-black rounded-2xl transition-all uppercase tracking-widest ${activeTab === tab ? "bg-gray-900 text-white shadow-lg" : "text-gray-400 hover:bg-gray-50"}`}>{tab}</button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-[1600px] mx-auto">
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-2 space-y-8">
                <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm">
                  <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3"><User className="w-6 h-6 text-blue-600" /> Patient Profile</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { l: "Email", v: patient.email, i: Mail },
                      { l: "Blood Type", v: patient.bloodType, i: Heart },
                      { l: "Occupation", v: patient.occupation, i: Activity },
                      { l: "Last Visit", v: safeDate(stats.visits.lastVisit), i: Clock },
                      { l: "Next Appt", v: stats.visits.nextAppointment || "None", i: CalendarDays },
                    ].map((item, i) => (
                      <div key={i} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-100 transition-colors">
                        <div className="flex items-center gap-3 mb-2 text-gray-400"><item.i className="w-4 h-4" /><span className="text-[10px] font-black uppercase tracking-widest">{item.l}</span></div>
                        <p className="text-[15px] font-bold text-gray-900 truncate">{item.v || "—"}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-8">
                <div className="bg-gray-900 rounded-[32px] p-8 text-white shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl" />
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Clinic Notes</h3>
                  <p className="text-[15px] text-blue-50 leading-relaxed italic opacity-90">"${patient.notes || "No internal notes recorded."}"</p>
                </div>
              </div>
            </div>
          )}
          {activeTab === "clinical" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              <div className="xl:col-span-7 bg-white rounded-[40px] border border-gray-100 p-10 shadow-sm flex flex-col items-center text-center">
                <h2 className="text-2xl font-black text-gray-900 mb-12 w-full text-left">Odontogram</h2>
                <div className="relative w-full max-w-[500px] aspect-[230/180]">
                  <svg viewBox="0 0 230 180" className="w-full h-full drop-shadow-2xl">
                    <path d="M 20 45 Q 115 5 210 45" fill="none" stroke="#f1f5f9" strokeWidth="4" strokeDasharray="6 6" />
                    <path d="M 20 135 Q 115 175 210 135" fill="none" stroke="#f1f5f9" strokeWidth="4" strokeDasharray="6 6" />
                    {FDI_TEETH.map(t => {
                      const sel = selectedTooth === t.number;
                      const hasP = procedures.some(p => p.toothNumber === t.number);
                      const s = procedures.find(p => p.toothNumber === t.number)?.status;
                      const col = sel ? "#2563eb" : s === "completed" ? "#10b981" : s === "in-progress" ? "#3b82f6" : hasP ? "#f59e0b" : "#e2e8f0";
                      return (
                        <g key={t.number} onClick={() => setSelectedTooth(t.number)} className="cursor-pointer group">
                          <circle cx={t.position.x} cy={t.position.y} r="11" fill={sel ? "#2563eb" : "white"} stroke={col} strokeWidth={sel ? "4" : "2"} className="transition-all duration-300 group-hover:scale-110" />
                          <text x={t.position.x} y={t.position.y + 0.5} textAnchor="middle" dominantBaseline="middle" fontSize="8" fontWeight="900" fill={sel ? "white" : "#475569"}>{t.number}</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
              <div className="xl:col-span-5 bg-white rounded-[40px] border border-gray-100 p-8 shadow-sm flex flex-col h-[550px] overflow-hidden">
                <div className="flex items-center gap-5 mb-8 pb-8 border-b border-gray-50">
                  <div className="w-20 h-20 bg-blue-600 rounded-[28px] flex items-center justify-center text-white font-black text-4xl shadow-2xl">{selectedTooth}</div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900">{FDI_TEETH.find(t=>t.number===selectedTooth)?.name || "Tooth"}</h3>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">{FDI_TEETH.find(t=>t.number===selectedTooth)?.quadrant || "—"} Quadrant</p>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                  {toothHistory.length === 0 ? <p className="text-center py-20 text-gray-400 italic">No history.</p> : toothHistory.map(p => (
                    <div key={p.id} className="p-5 rounded-3xl bg-gray-50 border border-gray-100 group">
                      <div className="flex justify-between mb-2"><h4 className="font-black text-gray-900 text-lg group-hover:text-blue-600 transition-colors">{p.procedureType}</h4><span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase ${p.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>{p.status}</span></div>
                      <p className="text-[13px] text-gray-500 italic">"${p.notes}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {activeTab === "history" && (
            <div className="max-w-[1200px] mx-auto space-y-4">
              {timeline.map(item => (
                <div key={item.id} className="relative pl-12 group">
                  <div className={`absolute left-0 top-3 w-[40px] h-[40px] rounded-2xl border-4 border-white shadow-lg z-10 flex items-center justify-center ${item.itemType === 'appointment' ? "bg-blue-500" : "bg-emerald-500"}`}>
                     {item.itemType === 'appointment' ? <CalendarDays className="w-4 h-4 text-white" /> : <Activity className="w-4 h-4 text-white" />}
                  </div>
                  <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm hover:shadow-xl transition-all group-hover:border-blue-100">
                     <span className="text-[12px] font-black text-blue-600 uppercase tracking-widest">${safeDate(item.date)}</span>
                     <h4 className="text-[20px] font-black text-gray-900 mt-1">{ (item as any).complaint || (item as any).procedureType }</h4>
                     <p className="text-sm text-gray-500 mt-1 font-medium">{item.doctorName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === "prescriptions" && (
            <div className="max-w-[1000px] mx-auto space-y-6 pb-20">
               {(!patient.prescriptions || patient.prescriptions.length === 0) ? <p className="py-20 text-center text-gray-400 italic bg-white rounded-[40px] border border-gray-100">No active medications.</p> : patient.prescriptions.map((p: any) => (
                 <div key={p.id} className="bg-white rounded-[32px] border border-gray-100 p-8 flex items-center justify-between hover:shadow-2xl transition-all group">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 transition-colors shadow-sm group-hover:bg-blue-600 group-hover:text-white"><Activity className="w-8 h-8" /></div>
                        <div><p className="text-xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">${p.medication}</p><p className="text-sm font-bold text-gray-500 mt-1">${p.dosage} • ${p.duration}</p></div>
                    </div>
                    <div className="text-right"><p className="text-[15px] font-black text-gray-900 mb-1">${p.doctorName}</p><p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">${safeDate(p.date)}</p></div>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== OTHER VIEWS ====================
function TreatmentsView() {
  const procedures = useStore(state => state.procedures);
  const appointments = useStore(state => state.appointments);
  const patients = useStore(state => state.patients);
  const [search, setSearch] = useState("");

  const allHistoryItems = useMemo(() => {
    const visitItems = appointments.filter(apt => apt.status === "completed").map(apt => ({
      id: apt.id, patientId: apt.patientId, patientName: apt.patientName, toothNumber: apt.toothNumber || "—",
      procedureType: apt.complaint || apt.type || "Consultation", doctorName: apt.doctorName, date: apt.date,
      status: "completed", cost: apt.fee, type: "visit" as const
    }));
    const sessionItems = procedures.flatMap(p => (p.sessions || []).map(s => ({
      id: s.id, patientId: p.patientId, patientName: patients.find(pat => pat.id === p.patientId)?.name || "Unknown",
      toothNumber: p.toothNumber, procedureType: `${p.procedureType} (Session ${s.sessionNumber})`,
      doctorName: s.doctor || p.doctorName, date: s.date, status: "completed", cost: s.cost, type: "session" as const
    })));
    return [...visitItems, ...sessionItems].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [appointments, procedures, patients]);

  const filteredHistory = allHistoryItems.filter(t => {
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return t.patientName?.toLowerCase().includes(query) || t.procedureType.toLowerCase().includes(query);
  });

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Clinical History</h1>
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search history..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none focus:ring-4 focus:ring-blue-50" />
        </div>
      </div>
      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50">
            <tr>{["Patient", "Procedure", "Doctor", "Date", "Amount"].map(h => <th key={h} className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredHistory.map(t => (
              <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-5 font-bold text-gray-900">{t.patientName}</td>
                <td className="px-6 py-5 text-sm text-gray-700">{t.procedureType}</td>
                <td className="px-6 py-5 text-sm text-gray-600">{t.doctorName}</td>
                <td className="px-6 py-5 text-sm text-gray-500">{new Date(t.date).toLocaleDateString()}</td>
                <td className="px-6 py-5 font-black text-gray-900">$${t.cost.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InventoryView() {
  const inventory = useStore(state => state.inventory);
  const deleteInventoryItem = useStore(state => state.deleteInventoryItem);
  const inventoryData = useInventoryAlerts();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("active");

  const filteredInventory = inventoryData.all.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === "expired" ? item.status === "expired" : item.status !== "expired";
    return matchesSearch && matchesTab;
  });

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-[28px] font-black text-gray-900 tracking-tight">Clinic Inventory</h1>
        <div className="bg-gray-100 p-1 rounded-2xl flex gap-1">
          {["active", "expired"].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} className={`px-6 py-2 rounded-xl text-[13px] font-bold transition-all ${activeTab === t ? "bg-white text-blue-600 shadow-sm" : "text-gray-500"}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-8">
        <table className="w-full text-left">
          <thead><tr className="border-b border-gray-100">{["Item", "Category", "Stock", "Status"].map(h => <th key={h} className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-100">
            {filteredInventory.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-5 font-bold text-gray-900">{item.name}</td>
                <td className="px-4 py-5"><span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold">{item.category}</span></td>
                <td className="px-4 py-5 font-black text-gray-900">{item.quantity}</td>
                <td className="px-4 py-5"><span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${item.status === 'expired' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{item.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StaffView() {
  const currentUser = useStore(state => state.currentUser);
  const users = useStore(state => state.users);
  const appointments = useStore(state => state.appointments);
  const transactions = useStore(state => state.transactions);
  const addUser = useStore(state => state.addUser);
  const updateUser = useStore(state => state.updateUser);
  const deleteUser = useStore(state => state.deleteUser);

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const isAdmin = currentUser?.role === "admin";
  const visibleUsers = isAdmin ? users : users.filter(u => u.id === currentUser?.id);

  const roleColors: Record<string, { bg: string; text: string; ring: string }> = {
    admin: { bg: "bg-purple-50", text: "text-purple-700", ring: "ring-purple-100" },
    dentist: { bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-100" },
    assistant: { bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-100" },
    receptionist: { bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-100" },
    accountant: { bg: "bg-rose-50", text: "text-rose-700", ring: "ring-rose-100" },
  };

  const getStaffStats = (userId: string, userName: string) => {
    const apts = appointments.filter(a => a.doctorId === userId);
    const completed = apts.filter(a => a.status === "completed").length;
    const upcoming = apts.filter(a => ["reserved", "confirmed", "arrived"].includes(a.status)).length;
    const totalPaid = transactions
      .filter(t => t.type === "expense" && t.category === "Salary" && t.description.includes(userName))
      .reduce((s, t) => s + t.amount, 0);
    return { totalAppointments: apts.length, completed, upcoming, totalPaid };
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[24px] font-bold text-gray-900">Staff Management</h1>
          <p className="text-[14px] text-gray-500 mt-0.5">{users.length} active staff members</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditingUser(null); setShowModal(true); }}
            className="px-3.5 py-2 bg-blue-600 text-white rounded-xl text-[13px] font-medium hover:bg-blue-700 flex items-center gap-1.5 shadow-sm shadow-blue-200"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Staff Member
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visibleUsers.map(user => {
          const stats = getStaffStats(user.id, user.name);
          const roleColor = roleColors[user.role] || roleColors.assistant;
          return (
            <div key={user.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all group">
              <div className={`h-20 bg-gradient-to-br ${
                user.role === "admin" ? "from-purple-100 to-purple-200" :
                user.role === "dentist" ? "from-blue-100 to-blue-200" :
                user.role === "assistant" ? "from-emerald-100 to-emerald-200" :
                user.role === "receptionist" ? "from-amber-100 to-amber-200" :
                "from-rose-100 to-rose-200"
              } relative`}>
                <div className="absolute -bottom-8 left-5">
                  <PatientAvatar src={user.avatar} name={user.name} className="w-16 h-16 rounded-2xl ring-4 ring-white" />
                </div>
                {!isAdmin && (
                  <div className="absolute top-3 right-5 px-2 py-1 bg-white/20 backdrop-blur-md rounded-lg flex items-center gap-1.5">
                    <Shield className="w-3 h-3 text-white" />
                    <span className="text-[10px] font-bold text-white uppercase tracking-tighter">Verified</span>
                  </div>
                )}
              </div>

              <div className="pt-10 px-5 pb-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-gray-900 truncate">{user.name}</h3>
                    <p className="text-[12px] text-gray-500 mt-0.5">{user.specialty || user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded-lg font-bold uppercase ${roleColor.bg} ${roleColor.text}`}>
                    {user.role}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4 pt-3 border-t border-gray-100">
                  <div className="text-center">
                    <p className="text-[15px] font-bold text-gray-900">{stats.totalAppointments}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide">Total</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[15px] font-bold text-emerald-600">{stats.completed}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide">Done</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[15px] font-bold text-amber-600">{stats.upcoming}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide">Upcoming</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-[12px] pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{user.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Search className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{isAdmin ? user.email : "••••••••••••@••••.com"}</span>
                  </div>
                  {isAdmin && user.password && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Shield className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <span className="truncate font-mono text-[10px]">Pass: {user.password}</span>
                    </div>
                  )}
                  {user.room && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <span className="flex-shrink-0">🏥</span>
                      <span className="font-semibold text-gray-900">{user.room}</span>
                    </div>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => { setEditingUser(user); setShowModal(true); }}
                      className="flex-1 py-2 text-[12px] font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      Edit Profile
                    </button>
                    <button
                      onClick={() => setConfirmDelete(user.id)}
                      className="flex-1 py-2 text-[12px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && isAdmin && (
          <StaffModal
            user={editingUser}
            onClose={() => { setShowModal(false); setEditingUser(null); }}
            onSave={(data) => {
              if (editingUser) {
                updateUser(editingUser.id, data);
              } else {
                addUser(data);
              }
              setShowModal(false);
              setEditingUser(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {confirmDelete && isAdmin && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Remove staff member?</h3>
              <p className="text-sm text-gray-600 text-center mb-6">
                This will remove <span className="font-semibold">{users.find(u => u.id === confirmDelete)?.name}</span> from the staff list. This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { deleteUser(confirmDelete); setConfirmDelete(null); }}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==================== STAFF MODAL ====================
function StaffModal({ user, onClose, onSave }: {
  user: User | null;
  onClose: () => void;
  onSave: (data: Omit<User, "id">) => void;
}) {
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: user?.password || "",
    phone: user?.phone || "",
    role: user?.role || "dentist" as User["role"],
    avatar: user?.avatar || "",
    room: user?.room || "",
    specialty: user?.specialty || "",
    salary: user?.salary?.toString() || "",
  });

  const handleAvatarUpload = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm(prev => ({ ...prev, avatar: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!form.name || !form.email || !form.password) return;
    onSave({
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      role: form.role,
      avatar: form.avatar,
      room: form.room || undefined,
      specialty: form.specialty || undefined,
      salary: form.salary ? Number(form.salary) : undefined,
      status: "active",
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[700px] overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user ? "Edit Staff Member" : "Add New Staff Member"}</h2>
            <p className="text-sm text-gray-500">{user ? "Update staff information and security credentials" : "Create a new staff profile and login account"}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-6">
            <div className="space-y-3">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 flex flex-col items-center gap-3">
                <PatientAvatar src={form.avatar} name={form.name || "Staff"} className="w-24 h-24 rounded-3xl shadow-md ring-2 ring-white" />
                <div className="w-full space-y-2">
                  <input
                    value={form.avatar}
                    onChange={(e) => setForm(prev => ({ ...prev, avatar: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Image URL"
                  />
                  <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-xs font-medium text-gray-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAvatarUpload(e.target.files?.[0] || null)} />
                  </label>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                <div className="flex items-center gap-2 text-blue-700 mb-1.5">
                  <Shield className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Admin Security</span>
                </div>
                <p className="text-[11px] text-blue-600 leading-relaxed font-medium">As Admin, you are setting the permanent login credentials for this staff member.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Full Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                  placeholder="Dr. John Smith"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Staff Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm(prev => ({ ...prev, role: e.target.value as User["role"] }))}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all bg-white appearance-none"
                >
                  <option value="admin">Admin / Owner</option>
                  <option value="dentist">Dentist</option>
                  <option value="assistant">Dental Assistant</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="accountant">Accountant</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Clinical Specialty</label>
                <input
                  value={form.specialty}
                  onChange={(e) => setForm(prev => ({ ...prev, specialty: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                  placeholder="e.g. Orthodontics"
                />
              </div>

              <div className="md:col-span-2 border-y border-gray-100 py-6 my-2 bg-gray-50/50 -mx-6 px-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-blue-600 mb-4 ml-1 flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5" /> Login Credentials
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Login Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 rounded-2xl border border-gray-100 bg-white focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                      placeholder="john@clinic.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Account Password</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={form.password}
                        onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full px-4 py-3 rounded-2xl border border-gray-100 bg-white focus:ring-4 focus:ring-blue-50 outline-none transition-all font-mono text-[13px]"
                        placeholder="Enter new password to reset"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 bg-amber-50 text-amber-700 text-[9px] font-black uppercase rounded-md border border-amber-100">
                        Admin Reset
                      </div>
                    </div>
                    <p className="mt-1.5 ml-1 text-[10px] text-gray-400 font-medium italic">
                      Overwrite this field to change the staff login password instantly.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                  placeholder="+1 555..."
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Assigned Clinic Room</label>
                <input
                  value={form.room}
                  onChange={(e) => setForm(prev => ({ ...prev, room: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                  placeholder="e.g. Room 1"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-1.5 ml-1">Monthly Salary ($)</label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold group-focus-within:text-blue-500">$</span>
                  <input
                    type="number"
                    value={form.salary}
                    onChange={(e) => setForm(prev => ({ ...prev, salary: e.target.value }))}
                    className="w-full pl-9 pr-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                    placeholder="5000"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 flex items-center justify-between bg-gray-50/60 rounded-b-3xl">
          <button onClick={onClose} className="px-6 py-3 rounded-2xl text-sm font-bold text-gray-500 hover:bg-white transition-all border border-transparent hover:border-gray-200">Cancel</button>
          <button
            onClick={handleSave}
            disabled={!form.name || !form.email || !form.password}
            className="px-8 py-3 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-wider hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-200"
          >
            {user ? "Save Account Changes" : "Create Staff Account"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
