'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Flame, Calendar, Award, Edit3, Check, Compass } from 'lucide-react';
import { apiClient } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface PrimaryTargetSummary {
  universityName: string;
  programName: string;
  estimatedCutoff: number;
  readiness: {
    passProbability: number;
    tier: 'SAFE' | 'TARGET' | 'AMBITIOUS';
    scoreDelta: number;
  } | null;
}

interface ProgressBarData {
  streak: {
    currentStreak: number;
    longestStreak: number;
    activeToday: boolean;
    last7Days: { dateKey: string; label: string; isActive: boolean }[];
  };
  levelInfo: {
    level: number;
    title: string;
    totalXp: number;
    currentLevelXp: number;
    nextLevelXp: number;
    progressPercent: number;
  };
  primaryTarget?: PrimaryTargetSummary | null;
}

const DEFAULT_UTBK_DATE = '2027-04-21';
const UTBK_TARGET_DATE_KEY = 'apex_utbk_target_date';

function computeDaysRemaining(targetDateStr: string): number {
  const target = new Date(`${targetDateStr}T00:00:00+07:00`);
  if (Number.isNaN(target.getTime())) return 0;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export const StudyMotivationBar: React.FC = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressBarData | null>(null);
  const [targetDate, setTargetDate] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem(UTBK_TARGET_DATE_KEY) || DEFAULT_UTBK_DATE;
      } catch {
        return DEFAULT_UTBK_DATE;
      }
    }
    return DEFAULT_UTBK_DATE;
  });
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [draftDate, setDraftDate] = useState(targetDate);

  const fetchProgress = useCallback(async () => {
    if (!user || user.role === 'ADMIN') return;
    try {
      const res = await apiClient<ProgressBarData & { success: boolean }>('/api/cbt/progress');
      if (res.success) {
        setProgress({
          streak: res.streak,
          levelInfo: res.levelInfo,
          primaryTarget: res.primaryTarget ?? null,
        });
      }
    } catch {
      // Ignore transient offline error
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProgress();
    }, 0);

    const handleRefresh = () => {
      void fetchProgress();
    };
    window.addEventListener('apex_exam_completed', handleRefresh);
    window.addEventListener('apex_vault_reviewed', handleRefresh);
    window.addEventListener('apex_target_updated', handleRefresh);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('apex_exam_completed', handleRefresh);
      window.removeEventListener('apex_vault_reviewed', handleRefresh);
      window.removeEventListener('apex_target_updated', handleRefresh);
    };
  }, [fetchProgress]);

  if (!user || user.role === 'ADMIN') return null;

  const daysLeft = computeDaysRemaining(targetDate);

  const handleSaveDate = () => {
    if (draftDate) {
      setTargetDate(draftDate);
      try {
        localStorage.setItem(UTBK_TARGET_DATE_KEY, draftDate);
      } catch {
        // Ignore
      }
    }
    setIsEditingDate(false);
  };

  return (
    <div className="border-b border-[#929AAB]/20 bg-white/85 backdrop-blur-sm px-4 sm:px-6 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* 1. Daily Study Streak & 7-Day Activity Strip */}
        <div className="flex items-center gap-3 flex-wrap">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${
              progress?.streak.activeToday
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-[#F7F7F7] border-[#929AAB]/30 text-[#393E46]'
            }`}
          >
            <Flame
              className={`w-4 h-4 ${
                progress?.streak.activeToday ? 'text-amber-500 fill-amber-400' : 'text-[#929AAB]'
              }`}
            />
            <span>{progress ? `${progress.streak.currentStreak} Hari Streak` : 'Streak Belajar'}</span>
            {progress && (
              <span className="text-[10px] font-medium text-[#7A8290]">
                {progress.streak.activeToday ? '• Aktif hari ini' : '• Ayo belajar hari ini!'}
              </span>
            )}
          </div>

          {progress?.streak.last7Days && (
            <div
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F7F7F7] border border-[#929AAB]/25"
              title="Aktivitas 7 hari terakhir (WIB)"
            >
              {progress.streak.last7Days.map((day) => (
                <div key={day.dateKey} className="flex flex-col items-center gap-0.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      day.isActive ? 'bg-emerald-500' : 'bg-[#CBD5E1]'
                    }`}
                  />
                  <span className="text-[9px] font-mono text-[#7A8290]">{day.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Target PTN Badge + Level / XP + Countdown UTBK */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {progress?.primaryTarget && (
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'ptn' }))
              }
              title="Klik untuk membuka atau mengubah Target PTN & Prodi di Kompas PTN"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-50/80 hover:bg-cyan-100 border border-cyan-200 text-xs text-cyan-900 transition cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-700 shrink-0" />
              <span className="font-semibold truncate max-w-[230px]">
                Target: {progress.primaryTarget.universityName} • {progress.primaryTarget.programName}
              </span>
              <span className="font-mono text-[11px] font-bold text-cyan-800 shrink-0">
                (PG {progress.primaryTarget.estimatedCutoff})
              </span>
            </button>
          )}
          {progress && (
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs">
              <Award className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#393E46]">
                    Lv.{progress.levelInfo.level} {progress.levelInfo.title}
                  </span>
                  <span className="font-mono text-[11px] text-indigo-700 font-bold">
                    {progress.levelInfo.totalXp} XP
                  </span>
                </div>
                <div className="w-28 h-1 bg-indigo-200/70 rounded-full overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(8, progress.levelInfo.progressPercent)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Countdown UTBK */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EEEEEE] border border-[#929AAB]/30 text-xs">
            <Calendar className="w-3.5 h-3.5 text-[#393E46] shrink-0" />
            {isEditingDate ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="bg-white border border-[#929AAB]/40 rounded px-1.5 py-0.5 text-[11px] text-[#393E46]"
                />
                <button
                  type="button"
                  onClick={handleSaveDate}
                  className="p-1 rounded bg-emerald-600 text-white cursor-pointer"
                  title="Simpan tanggal UTBK"
                >
                  <Check className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <>
                <span className="font-semibold text-[#393E46]">
                  UTBK <strong className="font-mono text-indigo-700">H-{daysLeft}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraftDate(targetDate);
                    setIsEditingDate(true);
                  }}
                  className="p-0.5 text-[#7A8290] hover:text-[#393E46] cursor-pointer"
                  title="Ubah tanggal target UTBK"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
