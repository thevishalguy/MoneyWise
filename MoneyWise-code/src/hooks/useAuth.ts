import { useCallback, useEffect, useMemo, useState } from 'react';
import type { UserAccount } from '../types';
import { DEMO_USER_ID, DEMO_USER_ID_2 } from '../data/demo';
import { loadSession, loadUsers, saveSession, saveUsers } from '../utils/storage';

export interface UseAuth {
  currentUser: UserAccount | null;
  ready: boolean;
  /** Select the primary pre-seeded demo account. */
  demoLogin: () => void;
  /** Select the second pre-seeded demo account. */
  demoLoginAlt: () => void;
  /** Select the no-account local profile (the default landing identity). */
  useLocalProfile: () => void;
  signOut: () => void;
}

const DEMO_ACCOUNT: UserAccount = {
  id: DEMO_USER_ID,
  name: 'Demo Student',
  email: 'demo@moneywise.app',
  isDemo: true,
};

const DEMO_ACCOUNT_2: UserAccount = {
  id: DEMO_USER_ID_2,
  name: 'Demo Student 2',
  email: 'demo2@moneywise.app',
  isDemo: true,
};

/** The anonymous, no-sign-in profile the app opens into by default. */
export const LOCAL_USER_ID = 'local-user';

const LOCAL_ACCOUNT: UserAccount = {
  id: LOCAL_USER_ID,
  name: 'You',
  email: '',
  isDemo: false,
};

const SEED_ACCOUNTS: UserAccount[] = [DEMO_ACCOUNT, DEMO_ACCOUNT_2, LOCAL_ACCOUNT];

export function useAuth(): UseAuth {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Hydrate from localStorage once on mount. Ensures the demo and anonymous
  // local profiles always exist. On first open there is no stored session, so
  // currentUserId stays null and the app shows the "Choose a profile" screen;
  // once a profile is picked the choice is saved, so returning visits go
  // straight to that profile.
  useEffect(() => {
    const stored = loadUsers();
    const seeded = [...stored];
    let changed = false;
    for (const account of SEED_ACCOUNTS) {
      if (!seeded.some((u) => u.id === account.id)) {
        seeded.push(account);
        changed = true;
      }
    }
    if (changed) saveUsers(seeded);
    setUsers(seeded);

    setCurrentUserId(loadSession());
    setReady(true);
  }, []);

  const setSession = useCallback((id: string | null) => {
    setCurrentUserId(id);
    saveSession(id);
  }, []);

  const demoLogin = useCallback(() => {
    setSession(DEMO_USER_ID);
  }, [setSession]);

  const demoLoginAlt = useCallback(() => {
    setSession(DEMO_USER_ID_2);
  }, [setSession]);

  const useLocalProfile = useCallback(() => {
    setSession(LOCAL_USER_ID);
  }, [setSession]);

  // Returning to the app without an account means selecting the local profile,
  // never a null (gated) state.
  const signOut = useCallback(() => {
    setSession(LOCAL_USER_ID);
  }, [setSession]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId],
  );

  return { currentUser, ready, demoLogin, demoLoginAlt, useLocalProfile, signOut };
}
