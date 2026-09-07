'use client';

import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from '../components/Navbar';
import { CbtExamView } from '../components/CbtExamView';
import { ErrorVaultView } from '../components/ErrorVaultView';
import { PtnCompassView } from '../components/PtnCompassView';
import { CognitiveRadarView } from '../components/CognitiveRadarView';
import { Sparkles, Activity, Shield, Award } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>('cbt');
  const [serverOnline, setServerOnline] = useState<boolean>(false);

  useEffect(() => {
    // Check backend server health periodically
    const checkServer = async () => {
      try {
        const res = await fetch('http://localhost:4000/health');
        if (res.ok) {
          setServerOnline(true);
        } else {
          setServerOnline(false);
        }
      } catch {
        setServerOnline(false);
      }
    };

    checkServer();
    const interval = setInterval(checkServer, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#090D16] text-slate-100">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        serverOnline={serverOnline}
      />

      {/* Main Content View Container */}
      <main className="flex-1">
        {activeTab === 'cbt' && <CbtExamView />}
        {activeTab === 'vault' && <ErrorVaultView />}
        {activeTab === 'ptn' && <PtnCompassView />}
        {activeTab === 'radar' && <CognitiveRadarView />}
      </main>

      {/* Platform Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/80 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400">ApexSNBT OS v1.0.0</span>
            <span>•</span>
            <span>Autonomous Learning & Strategic Admissions Platform</span>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span className="flex items-center gap-1 text-slate-400">
              <Shield className="w-3.5 h-3.5 text-indigo-400" /> IRT 3PL & FSRS v4/v5 Engines
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Socratic Anti-Spoiler Guardrail
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
