'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role?: 'STUDENT' | 'ADMIN' | 'MENTOR';
  tier?: 'FREE' | 'PRO' | 'B2B';
  targetUniversity?: string;
  targetMajor?: string;
  token?: string;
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
  upgradeToPro: (plan?: 'PRO' | 'B2B') => Promise<void>;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (
    fullName: string,
    email: string,
    password: string,
    targetUniversity?: string,
    targetMajor?: string
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  // Load saved session on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('apex_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.tier) {
          parsed.tier = parsed.role === 'ADMIN' ? 'B2B' : 'FREE';
        }
        setUser(parsed);
      }
    } catch {
      // Ignore parse error
    } finally {
      setIsLoading(false);
    }
  }, []);

  const upgradeToPro = async (plan: 'PRO' | 'B2B' = 'PRO') => {
    if (!user) return;
    const updatedUser: UserProfile = {
      ...user,
      tier: plan,
    };
    setUser(updatedUser);
    localStorage.setItem('apex_user', JSON.stringify(updatedUser));
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const userWithTier = {
          ...data.user,
          tier: data.user.tier || (data.user.role === 'ADMIN' ? 'B2B' : 'FREE'),
          token: data.token,
        };
        setUser(userWithTier);
        localStorage.setItem('apex_user', JSON.stringify(userWithTier));
        setIsAuthModalOpen(false);
        return { success: true };
      }
      return { success: false, message: data.message || 'Login gagal' };
    } catch (err) {
      return { success: false, message: 'Koneksi ke backend gagal. Silakan periksa jaringan.' };
    }
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    targetUniversity?: string,
    targetMajor?: string
  ) => {
    try {
      const res = await fetch('http://localhost:4000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, targetUniversity, targetMajor }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const userWithTier = {
          ...data.user,
          tier: 'FREE' as const,
          token: data.token,
        };
        setUser(userWithTier);
        localStorage.setItem('apex_user', JSON.stringify(userWithTier));
        setIsAuthModalOpen(false);
        return { success: true };
      }
      return { success: false, message: data.message || 'Registrasi gagal' };
    } catch (err) {
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        email,
        fullName,
        role: 'STUDENT',
        tier: 'FREE',
        targetUniversity: targetUniversity || 'Institut Teknologi Bandung',
        targetMajor: targetMajor || 'Teknik Informatika',
      };
      setUser(newUser);
      localStorage.setItem('apex_user', JSON.stringify(newUser));
      setIsAuthModalOpen(false);
      return { success: true };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('apex_user');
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
