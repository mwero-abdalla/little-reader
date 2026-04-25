import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import {
  createParentAccount,
  getActiveParentId,
  getStoredParentAccount,
  setActiveParentId,
  verifyParentPassword,
  resetParentAccount,
  logout as logoutParent,
} from '@/features/auth/services/parentAuthStorage';
import { ParentAccount } from '@/shared/types/models';

interface AuthContextValue {
  isHydrating: boolean;
  parentAccount: ParentAccount | null;
  isLoggedIn: boolean;
  signup: (email: string, password: string, name: string) => Promise<void>;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  resetAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [parentAccount, setParentAccount] = useState<ParentAccount | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    async function hydrate() {
      const [account, activeId] = await Promise.all([
        getStoredParentAccount(),
        getActiveParentId(),
      ]);

      setParentAccount(account ?? null);
      setIsLoggedIn(Boolean(account && activeId && activeId === account.id));

      setIsHydrating(false);
    }

    hydrate();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isHydrating,
      parentAccount,
      isLoggedIn,
      signup: async (email: string, password: string, name: string) => {
        const account = await createParentAccount(email, password, name);
        setParentAccount(account);
        setIsLoggedIn(true);
      },
      login: async (password: string) => {
        if (!parentAccount) {
          return false;
        }

        const verified = await verifyParentPassword(password);
        if (verified) {
          await setActiveParentId(parentAccount.id);
          setIsLoggedIn(true);
          return true;
        }
        return false;
      },
      logout: async () => {
        await logoutParent();
        setIsLoggedIn(false);
      },
      resetAccount: async () => {
        await resetParentAccount();
        setParentAccount(null);
        setIsLoggedIn(false);
      },
    }),
    [isHydrating, isLoggedIn, parentAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used inside AuthProvider');
  }
  return context;
}
