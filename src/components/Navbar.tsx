'use client';

import React from 'react';
import {
  Menu,
  Sparkles,
  BookOpen,
  Target,
  BarChart3,
  ShieldCheck,
  Compass,
  Activity,
  UserCheck,
  Home,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NavTab } from './Sidebar';

export type { NavTab };

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab?: (tab: NavTab) => void;
  serverOnline: boolean;
  onOpenMobileSidebar?: () => void;
  onGoToLanding?: () => void;
  onRequestLogout?: () => void;
}

const TAB_META: Record<NavTab, { title: string; subtitle: string; icon: React.ReactNode; badge: string }> = {
  cbt: {
    title: 'Simulasi UTBK (CBT)',
    subtitle: 'Adaptive IRT 3PL & Socratic Anti-Spoiler Engine',
    icon: <BookOpen className="w-4 h-4 text-indigo-600" />,
    badge: '7 Subtes SNBT',
  },
  vault: {
    title: 'Buku Dosa (Error Vault)',
    subtitle: 'Optimal Spaced Repetition via Free Spaced Repetition Scheduler',
    icon: <Target className="w-4 h-4 text-rose-600" />,
    badge: 'FSRS v4 / v5',
  },
  ptn: {
    title: 'Kompas PTN',
    subtitle: 'Sigmoid Probability & University Admission Feasibility',
    icon: <Compass className="w-4 h-4 text-cyan-700" />,
    badge: 'Passing Grade Sigmoid',
  },
  radar: {
    title: 'Radar Kognitif & Metakognisi',
    subtitle: 'Visualisasi Peta Kelemahan, Overconfidence, & Kecepatan Pengerjaan',
    icon: <BarChart3 className="w-4 h-4 text-emerald-700" />,
    badge: 'Multidimensional IRT',
  },
  admin: {
    title: 'Portal Admin & Manajemen Soal',
    subtitle: 'Bank Soal UTBK, Distribusi Parameter IRT, & Analitik Siswa',
    icon: <ShieldCheck className="w-4 h-4 text-amber-700" />,
    badge: 'Mentor Workspace',
  },
};

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  serverOnline,
  onOpenMobileSidebar,
  onGoToLanding,
  onRequestLogout,
}) => {
  const { user, openAuthModal, openUpgradeModal } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const effectiveTab = isAdmin ? 'admin' : activeTab;
  const currentTab = TAB_META[effectiveTab] || TAB_META.cbt;

  return (
    <header className="sticky top-0 z-20 w-full border-b border-[#929AAB]/25 bg-[#F7F7F7]/95 backdrop-blur-md">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger & Active View Breadcrumbs */}
        {/* Left: Mobile hamburger & Clean Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile hamburger button */}
          <button
            onClick={onOpenMobileSidebar}
            aria-label="Buka Menu"
            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl text-[#393E46] hover:bg-[#EEEEEE] transition border border-[#929AAB]/30"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Clean Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 min-w-0">
            <span className="text-xs text-[#929AAB] font-medium hidden sm:inline">
              Workspace
            </span>
            <span className="text-xs text-[#929AAB] hidden sm:inline">/</span>
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-[#EEEEEE] border border-[#929AAB]/25 shrink-0 text-[#393E46]">
                {currentTab.icon}
              </div>
              <h1 className="text-sm sm:text-base font-bold text-[#393E46] tracking-tight truncate">
                {currentTab.title}
              </h1>
              <span className="hidden md:inline-flex px-2 py-0.5 text-[10px] font-semibold rounded-full bg-[#EEEEEE] text-[#393E46] border border-[#929AAB]/30 shrink-0">
                {currentTab.badge}
              </span>
            </div>
          </nav>
        </div>

        {/* Right: Pro status, Cloud Sync status & Mobile Profile trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Pro Status or Upgrade CTA */}
          {user && user.tier === 'PRO' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-black rounded-xl bg-amber-100 text-amber-900 border border-amber-300">
              👑 PRO
            </span>
          ) : user && user.tier !== 'PRO' && !isAdmin ? (
            <button
              onClick={openUpgradeModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-bold text-xs transition shadow-sm cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-950" />
              <span>Upgrade Pro</span>
            </button>
          ) : null}

          {/* Cloud Connectivity status pill */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border font-medium ${
              serverOnline
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
            title={serverOnline ? 'Sistem tersambung ke cloud database' : 'Mode offline aktif'}
          >
            <span className="relative flex h-2 w-2 shrink-0">
              {serverOnline && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  serverOnline ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              ></span>
            </span>
            <span className="hidden sm:inline">
              {serverOnline ? 'Cloud Sync' : 'Offline'}
            </span>
          </div>

          {/* User Quick Button for Mobile if not in sidebar */}
          <div className="lg:hidden">
            {user ? (
              <button
                type="button"
                onClick={onRequestLogout}
                title="Keluar Akun (Logout)"
                className="w-8 h-8 rounded-lg bg-[#393E46] border border-[#393E46] flex items-center justify-center font-bold text-xs text-[#F7F7F7] hover:bg-rose-700 transition cursor-pointer"
              >
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
              </button>
            ) : (
              <button
                onClick={openAuthModal}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#393E46] hover:bg-[#25292E] text-[#F7F7F7] text-xs font-medium transition shadow-sm"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Masuk</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

