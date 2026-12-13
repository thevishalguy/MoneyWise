import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BudgetSettings,
  FinanceData,
  PlanPromise,
  SavingsGoal,
  SavingsTarget,
  Transaction,
  TransactionDraft,
  UserAccount,
} from '../types';
import { buildDemoFinanceData } from '../data/demo';
import { createId } from '../utils/id';
import { financeDataExists, loadFinanceData, saveFinanceData } from '../utils/storage';

export interface UseFinanceData {
  transactions: Transaction[];
  goal: SavingsGoal | null;
  budget: BudgetSettings | null;
  addTransaction: (draft: TransactionDraft) => void;
  updateTransaction: (id: string, draft: TransactionDraft) => void;
  deleteTransaction: (id: string) => void;
  restoreTransaction: (transaction: Transaction) => void;
  setGoal: (goal: SavingsGoal) => void;
  setBudget: (budget: BudgetSettings) => void;
  target: SavingsTarget | null;
  setTarget: (target: SavingsTarget) => void;
  clearTarget: () => void;
  promises: PlanPromise[];
  savePromise: (date: string, limit: number) => void;
  deletePromise: (id: string) => void;
  resetDemo: () => void;
}

function draftToTransaction(draft: TransactionDraft, base?: Transaction): Transaction {
  return {
    id: base?.id ?? createId('txn'),
    date: draft.date,
    type: draft.type,
    category: draft.category,
    amount: Number(draft.amount),
    note: draft.note.trim() ? draft.note.trim() : undefined,
    createdAt: base?.createdAt ?? Date.now(),
  };
}

function initialData(user: UserAccount): FinanceData {
  if (user.isDemo && !financeDataExists(user.id)) {
    const seeded = buildDemoFinanceData();
    saveFinanceData(user.id, seeded);
    return seeded;
  }
  return loadFinanceData(user.id);
}

/** Owns all persisted finance state for one user. Must be mounted per-user. */
export function useFinanceData(user: UserAccount): UseFinanceData {
  const [data, setData] = useState<FinanceData>(() => initialData(user));
  const userIdRef = useRef(user.id);

  // Persist on every change.
  useEffect(() => {
    saveFinanceData(user.id, data);
  }, [user.id, data]);

  const addTransaction = useCallback((draft: TransactionDraft) => {
    setData((prev) => ({
      ...prev,
      transactions: [draftToTransaction(draft), ...prev.transactions],
    }));
  }, []);

  const updateTransaction = useCallback((id: string, draft: TransactionDraft) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === id ? draftToTransaction(draft, t) : t,
      ),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  }, []);

  const restoreTransaction = useCallback((transaction: Transaction) => {
    setData((prev) =>
      prev.transactions.some((t) => t.id === transaction.id)
        ? prev
        : { ...prev, transactions: [transaction, ...prev.transactions] },
    );
  }, []);

  const setGoal = useCallback((goal: SavingsGoal) => {
    setData((prev) => ({ ...prev, goal }));
  }, []);

  const setBudget = useCallback((budget: BudgetSettings) => {
    setData((prev) => ({ ...prev, budget }));
  }, []);

  const setTarget = useCallback((target: SavingsTarget) => {
    setData((prev) => ({ ...prev, target }));
  }, []);

  const clearTarget = useCallback(() => {
    setData((prev) => ({ ...prev, target: null }));
  }, []);

  // Upsert a keep-up promise by date (one promise per day).
  const savePromise = useCallback((date: string, limit: number) => {
    setData((prev) => {
      const existing = prev.promises.find((p) => p.date === date);
      const promises = existing
        ? prev.promises.map((p) => (p.date === date ? { ...p, limit } : p))
        : [...prev.promises, { id: createId('promise'), date, limit, createdAt: Date.now() }];
      return { ...prev, promises };
    });
  }, []);

  const deletePromise = useCallback((id: string) => {
    setData((prev) => ({ ...prev, promises: prev.promises.filter((p) => p.id !== id) }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = buildDemoFinanceData();
    saveFinanceData(userIdRef.current, fresh);
    setData(fresh);
  }, []);

  return {
    transactions: data.transactions,
    goal: data.goal,
    budget: data.budget,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    restoreTransaction,
    setGoal,
    setBudget,
    target: data.target,
    setTarget,
    clearTarget,
    promises: data.promises,
    savePromise,
    deletePromise,
    resetDemo,
  };
}
