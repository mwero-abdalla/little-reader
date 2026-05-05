import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import {
  changePassword,
  createAccount,
  getActiveParentId,
  getStoredAccount,
  logout as logoutAccount,
  resetAccount as resetAccountStorage,
  setActiveParentId,
  updateAccountDetails,
  verifyPassword,
} from '@/features/auth/services/authStorage';
import { Account, AccountType } from '@/shared/types/models';

interface AuthContextValue {
  isHydrating: boolean;
  account: Account | null;
  /** @deprecated Use `account` instead */
  parentAccount: Account | null;
  accountType: AccountType | null;
  isLoggedIn: boolean;
  signup: (
    type: AccountType,
    name: string,
    password: string,
    countryCode: string,
    email?: string,
    phone?: string,
  ) => Promise<void>;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  resetAccount: () => Promise<void>;
  updateAccount: (name: string, countryCode?: string, email?: string, phone?: string) => Promise<void>;
  updatePassword: (currentPassword: string, nextPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [account, setAccount] = useState<Account | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    async function hydrate() {
      const [storedAccount, activeId] = await Promise.all([
        getStoredAccount(),
        getActiveParentId(),
      ]);

      setAccount(storedAccount ?? null);
      setIsLoggedIn(Boolean(storedAccount && activeId && activeId === storedAccount.id));
      setIsHydrating(false);
    }

    hydrate();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isHydrating,
      account,
      parentAccount: account, // backward-compat alias
      accountType: account?.type ?? null,
      isLoggedIn,

      signup: async (type, name, password, countryCode, email, phone) => {
        const created = await createAccount(type, name, password, countryCode, email, phone);
        setAccount(created);
        setIsLoggedIn(true);
      },

      login: async (password: string) => {
        if (!account) return false;
        const verified = await verifyPassword(password);
        if (verified) {
          await setActiveParentId(account.id);
          setIsLoggedIn(true);
          return true;
        }
        return false;
      },

      logout: async () => {
        await logoutAccount();
        setIsLoggedIn(false);
      },

      resetAccount: async () => {
        await resetAccountStorage();
        setAccount(null);
        setIsLoggedIn(false);
      },

      updateAccount: async (name, countryCode, email, phone) => {
        const updated = await updateAccountDetails(name, countryCode, email, phone);
        setAccount(updated);
      },

      updatePassword: async (currentPassword, nextPassword) => {
        return changePassword(currentPassword, nextPassword);
      },
    }),
    [isHydrating, isLoggedIn, account],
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
