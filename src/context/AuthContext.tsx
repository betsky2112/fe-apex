'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient, ApiError } from '../lib/api';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role?: 'STUDENT' | 'ADMIN' | 'MENTOR';
  tier?: 'FREE' | 'PRO' | 'B2B';
  targetUniversity?: string | null;
  targetMajor?: string | null;
}

interface ActionResult {
  success: boolean;
  message?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  isUpgradeModalOpen: boolean;
  openUpgradeModal: () => void;
  closeUpgradeModal: () => void;
  upgradeToPro: (plan?: 'PRO' | 'B2B') => Promise<ActionResult>;
  login: (email: string, password: string) => Promise<ActionResult>;
  register: (
    fullName: string,
    email: string,
    password: string,
    targetUniversity?: string,
    targetMajor?: string,
    targetProgramId?: string
  ) => Promise<ActionResult>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const USER_LOCAL_STORAGE_KEYS = [
  'apex_user',
  'apex_last_exam_result',
  'apex_last_evaluated_questions',
  'apex_active_cbt_session',
];

function clearUserStorage(): void {
  if (typeof window === 'undefined') return;
  for (const key of USER_LOCAL_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const refreshSession = useCallback(async () => {
    try {
      const res = await apiClient<{ success: boolean; user: UserProfile }>('/api/auth/me');
      if (res.success && res.user) {
        setUser(res.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initSession() {
      try {
        const res = await apiClient<{ success: boolean; user: UserProfile }>('/api/auth/me');
        if (active && res.success && res.user) {
          setUser(res.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    initSession();

    const handleExpired = () => {
      setUser(null);
    };
    window.addEventListener('apex_auth_expired', handleExpired);

    return () => {
      active = false;
      window.removeEventListener('apex_auth_expired', handleExpired);
    };
  }, []);

  const upgradeToPro = async (plan: 'PRO' | 'B2B' = 'PRO'): Promise<ActionResult> => {
    if (!user) {
      return { success: false, message: 'Silakan masuk terlebih dahulu.' };
    }
    try {
      const res = await apiClient<{ success: boolean; message?: string; user?: UserProfile }>(
        '/api/auth/upgrade',
        {
          method: 'POST',
          body: JSON.stringify({ tier: plan }),
        }
      );
      if (res.success && res.user) {
        setUser(res.user);
        return { success: true, message: res.message };
      }
      return { success: false, message: res.message || 'Upgrade akun gagal.' };
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Gagal menghubungi server untuk memperbarui paket akun.';
      return { success: false, message };
    }
  };

  const login = async (email: string, password: string): Promise<ActionResult> => {
    try {
      const data = await apiClient<{ success: boolean; user: UserProfile; message?: string }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );

      if (data.success && data.user) {
        clearUserStorage();
        setUser(data.user);
        setIsAuthModalOpen(false);
        return { success: true };
      }
      return { success: false, message: data.message || 'Login gagal.' };
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Koneksi ke server gagal. Silakan periksa jaringan Anda.';
      return { success: false, message };
    }
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    targetUniversity?: string,
    targetMajor?: string,
    targetProgramId?: string
  ): Promise<ActionResult> => {
    try {
      const data = await apiClient<{ success: boolean; user: UserProfile; message?: string }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName,
            email,
            password,
            targetUniversity,
            targetMajor,
            targetProgramId,
          }),
        }
      );

      if (data.success && data.user) {
        clearUserStorage();
        setUser(data.user);
        setIsAuthModalOpen(false);
        return { success: true };
      }
      return { success: false, message: data.message || 'Registrasi gagal.' };
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Koneksi ke server gagal. Registrasi tidak dapat diproses.';
      return { success: false, message };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await apiClient('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local state regardless of network status
    } finally {
      clearUserStorage();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthModalOpen,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
        isUpgradeModalOpen,
        openUpgradeModal: () => setIsUpgradeModalOpen(true),
        closeUpgradeModal: () => setIsUpgradeModalOpen(false),
        upgradeToPro,
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
