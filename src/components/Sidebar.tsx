'use client';

import React from 'react';
import {
  BookOpen,
  Target,
  BarChart3,
  ShieldCheck,
  UserCheck,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Compass,
  GraduationCap,
  Home,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type NavTab = 'cbt' | 'vault' | 'ptn' | 'radar' | 'admin';

export interface NavItemConfig {
  id: NavTab;
  label: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
}

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  serverOnline: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onGoToLanding?: () => void;
  onRequestLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  serverOnline,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onGoToLanding,
  onRequestLogout,
}) => {
  const { user, openAuthModal, logout, openUpgradeModal } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const mainNavItems: NavItemConfig[] = [
    {
      id: 'cbt',
      label: 'Simulasi UTBK',
      description: 'CBT Real-time IRT 3PL',
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
      badge: '7 Subtes',
      badgeColor: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
    },
    {
      id: 'vault',
      label: 'Buku Dosa',
      description: 'FSRS Spaced Repetition',
      icon: <Target className="w-4 h-4 shrink-0" />,
      badge: 'Review',
      badgeColor: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
    },
    {
      id: 'ptn',
      label: 'Kompas PTN',
      description: 'Sigmoid Probability Model',
      icon: <Compass className="w-4 h-4 shrink-0" />,
      badge: 'Peluang',
      badgeColor: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
    },
    {
      id: 'radar',
      label: 'Radar Kognitif',
      description: 'Analisis Metakognisi & Mastery',
      icon: <BarChart3 className="w-4 h-4 shrink-0" />,
      badge: 'Analitik',
      badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    },
  ];

  const adminNavItems: NavItemConfig[] = [
    {
      id: 'admin',
      label: 'Portal Admin',
      description: 'Bank Soal & Pengawasan',
      icon: <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />,
      badge: 'Mentor',
      badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    },
  ];

  const handleItemClick = (id: NavTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const renderNavGroup = (title: string, items: NavItemConfig[]) => (
    <div className="space-y-1">
      {!isCollapsed && (
        <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#929AAB]">
          {title}
        </div>
      )}
      {items.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            id={`sidebar-nav-${item.id}`}
            onClick={() => handleItemClick(item.id)}
            title={isCollapsed ? item.label : undefined}
            className={`w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 relative ${
              isActive
                ? 'bg-[#393E46] text-[#F7F7F7] shadow-sm shadow-[#393E46]/15'
                : 'text-[#393E46]/80 hover:text-[#393E46] hover:bg-[#DCDCDC]/60 border border-transparent'
            }`}
          >
            {/* Active left indicator bar */}
            {isActive && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#393E46] rounded-r-full" />
            )}

            <span
              className={`p-1.5 rounded-lg transition-colors ${
                isActive
                  ? 'bg-[#25292E] text-[#F7F7F7]'
                  : 'bg-[#DCDCDC] text-[#393E46] group-hover:bg-[#CFCFCF]'
              }`}
            >
              {item.icon}
            </span>

            {!isCollapsed && (
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center justify-between gap-1.5">
                  <span className={`truncate font-medium ${isActive ? 'text-[#F7F7F7]' : 'text-[#393E46]'}`}>
                    {item.label}
                  </span>
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider rounded-md border shrink-0 ${
                        isActive
                          ? 'bg-[#25292E] text-[#F7F7F7] border-[#393E46]'
                          : 'bg-[#DCDCDC] text-[#393E46] border-[#929AAB]/40'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className={`text-[11px] truncate mt-0.5 ${isActive ? 'text-[#DCDCDC]' : 'text-[#7A8290]'}`}>
                  {item.description}
                </p>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-3 select-none">
      {/* Top Brand & Logo */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2 pt-1">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={onGoToLanding || (() => handleItemClick(isAdmin ? 'admin' : 'cbt'))}
            title="ApexSNBT • Kembali ke Halaman Depan"
          >
            <div className="w-9 h-9 rounded-xl bg-[#393E46] p-[1px] shadow-sm shadow-[#393E46]/20 shrink-0">
              <div className="w-full h-full bg-[#393E46] rounded-[11px] flex items-center justify-center">
                <span className="text-[#F7F7F7] font-extrabold text-base tracking-tight">
                  A
                </span>
              </div>
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm tracking-tight text-[#393E46]">ApexSNBT</span>
                  <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider rounded bg-[#DCDCDC] text-[#393E46] border border-[#929AAB]/40">
                    OS v1.0
                  </span>
                </div>
                <p className="text-[10px] text-[#929AAB] truncate">Autonomous Learning</p>
              </div>
            )}
          </div>

          {/* Desktop collapse toggle */}
          <button
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Perlebar Sidebar' : 'Ciutkan Sidebar'}
            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-[#393E46] hover:text-[#22262C] hover:bg-[#DCDCDC] transition border border-[#929AAB]/30"
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>

          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg text-[#393E46] hover:bg-[#DCDCDC] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Separator */}
        <div className="h-[1px] bg-[#929AAB]/20 mx-1" />

        {/* Navigation Lists: PURE Learning Modules */}
        <div className="space-y-4">
          {isAdmin ? (
            renderNavGroup('Portal Pengawasan & Mentor', adminNavItems)
          ) : (
            renderNavGroup('Menu Pembelajaran', mainNavItems)
          )}
        </div>
      </div>

      {/* Bottom Area: Exit Utility, Upgrade Banner & User Profile */}
      <div className="space-y-2.5 pt-3 border-t border-[#929AAB]/20">
        {/* Quick Link to Landing Page (Placed in utility area) */}
        {onGoToLanding && (
          <button
            type="button"
            onClick={onGoToLanding}
            className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-[#7A8290] hover:text-[#393E46] hover:bg-[#DCDCDC]/70 transition cursor-pointer ${
              isCollapsed ? 'justify-center px-1' : 'px-3'
            }`}
            title="Keluar ke Halaman Depan (Landing)"
          >
            <Home className="w-4 h-4 shrink-0 text-[#929AAB]" />
            {!isCollapsed && <span>Halaman Depan</span>}
          </button>
        )}

        {/* Upgrade Pro Banner for Free Users */}
        {!isCollapsed && user && user.tier !== 'PRO' && !isAdmin && (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-indigo-500/10 border border-amber-500/30 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-[11px] text-[#393E46] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Free Tier
              </span>
              <span className="text-[10px] text-amber-700 font-bold bg-amber-100 px-1.5 py-0.2 rounded">
                Hemat 60%
              </span>
            </div>
            <p className="text-[10px] text-[#7A8290] leading-snug mb-2">
              Buka Simulasi Akbar 54 Soal & AI Socratic tanpa batas.
            </p>
            <button
              onClick={openUpgradeModal}
              className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[11px] transition shadow-sm cursor-pointer flex items-center justify-center gap-1"
            >
              <span>Upgrade ke Pro (Rp 49rb)</span>
            </button>
          </div>
        )}

        {/* User Card */}
        {user ? (
          <div
            className={`flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F7F7F7] border border-[#929AAB]/30 ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#393E46] border border-[#393E46] flex items-center justify-center font-bold text-xs text-[#F7F7F7] shrink-0 relative">
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                {user.tier === 'PRO' && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full flex items-center justify-center text-[7px]" title="Pro Member">
                    👑
                  </span>
                )}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-[#393E46] truncate flex items-center gap-1.5">
                    <span className="truncate">{user.fullName}</span>
                    {user.tier === 'PRO' && (
                      <span className="px-1.5 py-0.2 text-[9px] font-black bg-amber-400 text-slate-950 rounded uppercase shrink-0">
                        PRO
                      </span>
                    )}
                  </div>
                  {isAdmin ? (
                    <div className="text-[10px] text-amber-700 font-semibold truncate flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 shrink-0 text-amber-600" />
                      <span>Administrator (Kakak)</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-[#7A8290] truncate flex items-center gap-1">
                      <GraduationCap className="w-3 h-3 shrink-0" />
                      <span>{user.targetUniversity || 'Pejuang PTN'}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {!isCollapsed ? (
              <button
                type="button"
                onClick={onRequestLogout || logout}
                title="Keluar (Logout)"
                className="p-1.5 rounded-lg text-[#7A8290] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onRequestLogout || logout}
                title="Keluar (Logout)"
                className="p-1 rounded-md text-[#7A8290] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <button
            onClick={openAuthModal}
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#393E46] hover:bg-[#25292E] text-[#F7F7F7] text-xs font-semibold transition shadow-sm shadow-[#393E46]/20 ${
              isCollapsed ? 'px-2' : ''
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Masuk / Daftar</span>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen border-r border-[#929AAB]/25 bg-[#EEEEEE] transition-all duration-300 z-30 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="lg:hidden fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <div
        className={`lg:hidden fixed inset-y-0 left-0 w-72 bg-[#EEEEEE] border-r border-[#929AAB]/25 z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
};
