import type { FinanceData, UserAccount } from '../types';

const USERS_KEY = 'moneywise.users';
const SESSION_KEY = 'moneywise.session';
const DATA_PREFIX = 'moneywise.data.';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — fail quietly; UI still works in-memory.
  }
}

export function loadUsers(): UserAccount[] {
  const users = read<UserAccount[]>(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

export function saveUsers(users: UserAccount[]): void {
  write(USERS_KEY, users);
}

export function loadSession(): string | null {
  return read<string | null>(SESSION_KEY, null);
}

export function saveSession(userId: string | null): void {
  if (userId === null) {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  write(SESSION_KEY, userId);
}

const EMPTY_DATA: FinanceData = {
  transactions: [],
  goal: null,
  budget: null,
  promises: [],
  target: null,
};

export function loadFinanceData(userId: string): FinanceData {
  const data = read<FinanceData>(`${DATA_PREFIX}${userId}`, EMPTY_DATA);
  return {
    transactions: Array.isArray(data.transactions) ? data.transactions : [],
    goal: data.goal ?? null,
    budget: data.budget ?? null,
    promises: Array.isArray(data.promises) ? data.promises : [],
    target: data.target ?? null,
  };
}

export function saveFinanceData(userId: string, data: FinanceData): void {
  write(`${DATA_PREFIX}${userId}`, data);
}

export function clearFinanceData(userId: string): void {
  try {
    localStorage.removeItem(`${DATA_PREFIX}${userId}`);
  } catch {
    /* ignore */
  }
}

export function financeDataExists(userId: string): boolean {
  try {
    return localStorage.getItem(`${DATA_PREFIX}${userId}`) !== null;
  } catch {
    return false;
  }
}
