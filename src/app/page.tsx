'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar, NavTab } from '../components/Sidebar';
import { CbtExamView } from '../components/CbtExamView';
import { ErrorVaultView } from '../components/ErrorVaultView';
import { PtnCompassView } from '../components/PtnCompassView';
import { CognitiveRadarView } from '../components/CognitiveRadarView';
import { AdminPortalView } from '../components/AdminPortalView';
import { LandingPageView } from '../components/LandingPageView';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { AuthModal } from '../components/AuthModal';
import { UpgradeModal } from '../components/UpgradeModal';
import { ExitConfirmModal } from '../components/ExitConfirmModal';
import { StudyMotivationBar } from '../components/StudyMotivationBar';
import { apiClient } from '../lib/api';
import { Sparkles, Shield } from 'lucide-react';

function ApexApp() {
  const { user, isLoading, logout } = useAuth();
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard'>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      const search = window.location.search;
      if (hash === '#dashboard' || search.includes('view=dashboard')) {
        return 'dashboard';
      }
    }
    return 'landing';
  });
  const [selectedTab, setSelectedTab] = useState<NavTab>('cbt');
  const [pendingDrillSubtest, setPendingDrillSubtest] = useState<string | null>(null);
  const [serverOnline, setServerOnline] = useState<boolean>(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  const [exitModal, setExitModal] = useState<{
    isOpen: boolean;
    type: 'logout' | 'landing';
    title: string;
    description: string;
    confirmText: string;
    cancelText: string;
  }>({
    isOpen: false,
    type: 'logout',
    title: 'Konfirmasi Keluar Akun',
    description:
      'Apakah Anda yakin ingin keluar dari Dashboard ApexSNBT? Progres latihan dan catatan Buku Dosa Anda telah tersimpan otomatis.',
    confirmText: 'Iya, Keluar',
    cancelText: 'Tidak, Lanjutkan Belajar',
  });

  // Derive effective tab cleanly without setState-in-effect
  const activeTab: NavTab =
    !isLoading && user?.role === 'ADMIN'
      ? 'admin'
      : selectedTab === 'admin'
      ? 'cbt'
      : selectedTab;

  const handleEnterDashboard = useCallback(() => {
    setCurrentView('dashboard');
    if (typeof window !== 'undefined') {
      window.location.hash = '#dashboard';
    }
  }, []);

  const handleGoToLanding = useCallback(() => {
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      window.location.hash = '#landing';
    }
  }, []);

  const handleRequestLogout = () => {
    setExitModal({
      isOpen: true,
      type: 'logout',
      title: 'Konfirmasi Keluar Akun',
      description:
        'Apakah Anda yakin ingin keluar (logout) dari akun Anda? Sesi belajar Anda akan diakhiri dan diarahkan kembali ke Halaman Depan.',
      confirmText: 'Iya, Keluar',
      cancelText: 'Tidak, Lanjutkan Belajar',
    });
  };

  const handleRequestLanding = () => {
    setExitModal({
      isOpen: true,
      type: 'landing',
      title: 'Konfirmasi Kembali ke Halaman Depan',
      description:
        'Apakah Anda yakin ingin meninggalkan dashboard dan kembali ke Halaman Depan publik?',
      confirmText: 'Iya, Ke Halaman Depan',
      cancelText: 'Tidak, Tetap di Dashboard',
    });
  };

  const handleConfirmExit = async () => {
    if (exitModal.type === 'logout') {
      await logout();
      handleGoToLanding();
    } else {
      handleGoToLanding();
    }
    setExitModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Listen to hash changes (#dashboard vs #landing)
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#dashboard') {
        setCurrentView('dashboard');
      } else if (window.location.hash === '#landing' || !window.location.hash) {
        setCurrentView('landing');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await apiClient<{ status: string }>('/api/health');
        setServerOnline(res.status === 'ok');
      } catch {
        setServerOnline(false);
      }
    };

    void checkServer();
    const interval = setInterval(checkServer, 15000);

    const handleTabNav = (e: Event) => {
      const customEvent = e as CustomEvent<NavTab>;
      if (customEvent.detail) {
        setSelectedTab(customEvent.detail);
        handleEnterDashboard();
      }
    };
    const handleStartDrill = (e: Event) => {
      const customEvent = e as CustomEvent<{ subtest?: string }>;
      if (customEvent.detail?.subtest) {
        setPendingDrillSubtest(customEvent.detail.subtest);
        setSelectedTab('cbt');
        handleEnterDashboard();
      }
    };
    window.addEventListener('apex_navigate_tab', handleTabNav);
    window.addEventListener('apex_start_drill', handleStartDrill);

    return () => {
      clearInterval(interval);
      window.removeEventListener('apex_navigate_tab', handleTabNav);
      window.removeEventListener('apex_start_drill', handleStartDrill);
    };
  }, [handleEnterDashboard]);

  if (currentView === 'landing') {
    return (
      <>
        <LandingPageView onEnterDashboard={handleEnterDashboard} />
        <AuthModal />
        <UpgradeModal />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F7F7F7] text-[#393E46] selection:bg-[#393E46]/20 selection:text-[#393E46]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setSelectedTab}
        serverOnline={serverOnline}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onGoToLanding={handleRequestLanding}
        onRequestLogout={handleRequestLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          activeTab={activeTab}
          serverOnline={serverOnline}
          onOpenMobileSidebar={() => setIsMobileOpen(true)}
          onGoToLanding={handleRequestLanding}
          onRequestLogout={handleRequestLogout}
        />

        <StudyMotivationBar />

        <main className="flex-1">
          {user?.role === 'ADMIN' ? (
            <AdminPortalView />
          ) : (
            <>
              <div className={activeTab === 'cbt' ? 'block' : 'hidden'}>
                <CbtExamView
                  isVisible={activeTab === 'cbt'}
                  onNavigateToVault={() => setSelectedTab('vault')}
                  pendingDrillSubtest={pendingDrillSubtest}
                  onClearPendingDrill={() => setPendingDrillSubtest(null)}
                />
              </div>
              {activeTab === 'vault' && <ErrorVaultView />}
              {activeTab === 'ptn' && <PtnCompassView />}
              {activeTab === 'radar' && <CognitiveRadarView />}
              {activeTab === 'admin' && (
                <div className="max-w-xl mx-auto py-16 px-4 text-center">
                  <p className="text-sm text-[#929AAB]">
                    Akses Portal Admin khusus akun bertipe Administrator. Silakan pilih menu belajar lainnya.
                  </p>
                </div>
              )}
            </>
          )}
        </main>

        <AuthModal />
        <UpgradeModal />
        <ExitConfirmModal
          isOpen={exitModal.isOpen}
          onClose={() => setExitModal((prev) => ({ ...prev, isOpen: false }))}
          onConfirm={() => void handleConfirmExit()}
          type={exitModal.type}
          title={exitModal.title}
          description={exitModal.description}
          confirmText={exitModal.confirmText}
          cancelText={exitModal.cancelText}
        />

        <footer className="border-t border-[#929AAB]/20 bg-white/70 backdrop-blur-sm py-2.5 px-4 text-xs text-[#929AAB]">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#393E46]">ApexSNBT OS v2.0</span>
              <span className="text-[#929AAB]/40">•</span>
              <span className="hidden sm:inline">Autonomous Learning & Strategic Admissions Platform</span>
            </div>

            <div className="flex items-center gap-4 font-mono text-[10px] text-[#929AAB]">
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3 text-[#393E46]" /> IRT 3PL & FSRS v5
              </span>
              <span className="hidden md:flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#393E46]" /> Socratic Guardrail
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <ApexApp />
    </AuthProvider>
  );
}
