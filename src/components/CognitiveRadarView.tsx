'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  GitBranch,
  ArrowRight,
  ShieldCheck,
  Flame,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Target,
  Award,
  Zap,
  TrendingUp,
  Compass,
} from 'lucide-react';
import { SUBTEST_LABELS, type TargetEvaluation } from '../server/engines/ptn';

interface SubtestStat {
  score: number;
  correct: number;
  total: number;
  accuracy: number;
}

interface StoredExamResult {
  totalIrtScore: number;
  theta: number;
  standardError: number;
  totalItems: number;
  correctItems?: number;
  accuracyPercentage: number;
  subtestBreakdown: Record<string, SubtestStat>;
  vaultItemsEnqueued: number;
}

interface RadarApiResponse {
  success: boolean;
  completedSessionsCount: number;
  radar: Record<string, { masteryPercentage: number | null; assessedCount: number }>;
  latestSession: StoredExamResult | null;
}

interface SessionHistoryItem {
  sessionId: string;
  packageCode: string;
  examMode: string;
  totalIrtScore: number;
  theta: number;
  accuracyPercentage: number;
  totalQuestions: number;
  completedAt: string;
}

interface ProgressApiResponse {
  success: boolean;
  sessionHistory: SessionHistoryItem[];
  primaryTarget: TargetEvaluation | null;
}

const SUBTEST_DEFINITIONS = [
  {
    key: 'PENALARAN_UMUM',
    name: 'Kemampuan Penalaran Umum (KPU)',
    subtopics: 'Silogisme Bersyarat, Spasial Meja Bundar, Deteksi Fallacy',
  },
  {
    key: 'PENGETAHUAN_KUANTITATIF',
    name: 'Pengetahuan Kuantitatif (PK)',
    subtopics: 'Kecukupan Data (1)&(2), Kuantitas P vs Q, Modulo, Nilai Mutlak',
  },
  {
    key: 'PENALARAN_MATEMATIKA',
    name: 'Penalaran Matematika (PM)',
    subtopics: 'Farmakokinetik, Optimasi Luas Wadah, Teorema Bayes, PLTS',
  },
  {
    key: 'PEMAHAMAN_BACAAN_MENULIS',
    name: 'Pemahaman Bacaan & Menulis (PBM)',
    subtopics: 'Sintaksis Tanpa Subjek, Ejaan EYD V, Partikel Pun, Kalimat Sumbang',
  },
  {
    key: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    name: 'Pengetahuan & Pemahaman Umum (PPU)',
    subtopics: 'Analogi Instrumen, Kata Serapan Inheren, Hubungan Konsesif',
  },
  {
    key: 'LITERASI_INDONESIA',
    name: 'Literasi dalam Bahasa Indonesia',
    subtopics: 'Asumsi Tersembunyi AGI, Melemahkan Argumen, Sintesis Wacana',
  },
  {
    key: 'LITERASI_INGGRIS',
    name: 'Literasi dalam Bahasa Inggris',
    subtopics: 'Author Admonitory Tone, Behavioral Nudge, ML Causal Ontology',
  },
];

export const CognitiveRadarView: React.FC = () => {
  const { user, openAuthModal } = useAuth();
  const [examResult, setExamResult] = useState<StoredExamResult | null>(null);
  const [liveRadar, setLiveRadar] = useState<
    Record<string, { masteryPercentage: number | null; assessedCount: number }> | null
  >(null);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryItem[]>([]);
  const [primaryTarget, setPrimaryTarget] = useState<TargetEvaluation | null>(null);

  const fetchLiveRadar = useCallback(async () => {
    if (!user) return;
    try {
      const [res, progressRes] = await Promise.all([
        apiClient<RadarApiResponse>('/api/cbt/radar'),
        apiClient<ProgressApiResponse>('/api/cbt/progress').catch(() => null),
      ]);
      if (res.success && res.radar) {
        setLiveRadar(res.radar);
        setCompletedCount(res.completedSessionsCount ?? 0);
        if (res.latestSession) {
          setExamResult(res.latestSession);
        }
      }
      if (progressRes?.success) {
        setSessionHistory(progressRes.sessionHistory || []);
        setPrimaryTarget(progressRes.primaryTarget || null);
      }
    } catch {
      // Fallback to localStorage if offline
      try {
        const stored = localStorage.getItem('apex_last_exam_result');
        if (stored) {
          setExamResult(JSON.parse(stored) as StoredExamResult);
        }
      } catch {
        // Ignore
      }
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) {
        void fetchLiveRadar();
      }
    }, 0);

    const handleExamCompleted = (e: Event) => {
      const customEvent = e as CustomEvent<StoredExamResult>;
      if (customEvent.detail) {
        setExamResult(customEvent.detail);
      }
      void fetchLiveRadar();
    };

    const handleTargetUpdated = () => {
      void fetchLiveRadar();
    };

    window.addEventListener('apex_exam_completed', handleExamCompleted);
    window.addEventListener('apex_target_updated', handleTargetUpdated);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('apex_exam_completed', handleExamCompleted);
      window.removeEventListener('apex_target_updated', handleTargetUpdated);
    };
  }, [user, fetchLiveRadar]);

  const targetThreshold = primaryTarget?.strategy?.targetMasteryPercent ?? 75;
  const prioritySubtestsSet = new Set(primaryTarget?.strategy?.prioritySubtests ?? []);

  const evaluatedSubtests = SUBTEST_DEFINITIONS.map((def) => {
    const stat = examResult?.subtestBreakdown?.[def.key];
    const liveInfo = liveRadar?.[def.key];
    const mastery =
      liveInfo && liveInfo.masteryPercentage !== null
        ? liveInfo.masteryPercentage
        : stat
        ? Math.round(stat.accuracy)
        : null;

    let status: 'Mastered' | 'Developing' | 'Weak' | 'Unassessed' = 'Unassessed';
    if (mastery !== null) {
      if (mastery >= targetThreshold) status = 'Mastered';
      else if (mastery < 50) status = 'Weak';
      else status = 'Developing';
    }

    return {
      ...def,
      mastery,
      score: stat ? stat.score : null,
      status,
      isPriority: prioritySubtestsSet.has(def.key),
    };
  });

  const assessedSubtests = evaluatedSubtests.filter((s) => s.mastery !== null);
  const hasCalibratedData = assessedSubtests.length > 0;
  const sortedByMastery = [...assessedSubtests].sort(
    (a, b) => (a.mastery ?? 0) - (b.mastery ?? 0)
  );
  const weakestSubtest = sortedByMastery[0] || evaluatedSubtests[0];
  const secondWeakest = sortedByMastery[1] || evaluatedSubtests[1];
  const strongestSubtest =
    sortedByMastery[sortedByMastery.length - 1] || evaluatedSubtests[0];

  const navigateToCbt = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'cbt' }));
    }
  };

  const navigateToVault = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'vault' }));
    }
  };

  const navigateToPtn = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'ptn' }));
    }
  };

  const startFocusedDrill = (subtestKey: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('apex_start_drill', { detail: { subtest: subtestKey } })
      );
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 shadow-sm">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold text-[#393E46]">
              Radar Kognitif &amp; Dynamic Knowledge Graph
            </h2>
          </div>
          <p className="text-sm text-[#7A8290] mt-1">
            Analisis diagnostik granular kompetensi kognitif 7 subtes UTBK 2027 berbasis kalibrasi Item Response Theory (3PL IRT)
          </p>
        </div>

        {examResult ? (
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-white border border-indigo-200 flex items-center gap-3 shadow-sm">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#7A8290] block">
                  Skor IRT Terkini
                </span>
                <span className="font-mono text-xl font-extrabold text-indigo-700">
                  {examResult.totalIrtScore}
                </span>
              </div>
              <div className="h-8 w-px bg-[#929AAB]/30" />
              <div>
                <span className="text-[10px] uppercase font-bold text-[#7A8290] block">
                  Akurasi ({completedCount} Sesi)
                </span>
                <span className="font-mono text-xl font-extrabold text-emerald-700">
                  {examResult.accuracyPercentage}%
                </span>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={user ? navigateToCbt : openAuthModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {user
                ? 'Mulai Simulasi untuk Kalibrasi Data Riil'
                : 'Masuk untuk Kalibrasi Data Riil'}
            </span>
          </button>
        )}
      </div>

      {/* Empty Uncalibrated Notice */}
      {!hasCalibratedData && (
        <div className="p-6 rounded-2xl bg-white border border-indigo-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#393E46]">
                Radar Kognitif Belum Terkalibrasi
              </h3>
              <p className="text-xs text-[#7A8290] mt-1">
                Anda belum memiliki riwayat simulasi CBT yang selesai. Kerjakan minimal 1 sesi Sprint Diagnostik (14 soal) untuk memetakan kekuatan &amp; kelemahan riil Anda.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={user ? navigateToCbt : openAuthModal}
            className="px-4 py-2.5 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            {user ? 'Mulai Sprint Diagnostik' : 'Masuk Sekarang'}
          </button>
        </div>
      )}

      {/* Real Diagnostic Badge Banner */}
      {examResult && (
        <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#393E46]">
                Status Kalibrasi Kognitif: Terverifikasi Simulasi CBT
              </h4>
              <p className="text-xs text-[#393E46]/80 mt-0.5">
                Evaluasi dihitung dari riwayat simulasi ({examResult.totalItems} butir soal). Terdapat{' '}
                <strong>{examResult.vaultItemsEnqueued} butir soal</strong> di Buku Dosa untuk drill remediasi.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={navigateToVault}
              className="px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-700" />
              <span>Buka Buku Dosa ({examResult.vaultItemsEnqueued})</span>
            </button>
            <button
              type="button"
              onClick={navigateToCbt}
              className="px-3.5 py-1.5 rounded-xl bg-[#393E46] hover:bg-[#25292E] text-[#F7F7F7] text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tes Ulang</span>
            </button>
          </div>
        </div>
      )}

      {/* Panel Kesiapan Target PTN & Program Studi */}
      {primaryTarget && (() => {
        const readiness = primaryTarget.readiness;
        const priorityKeys = primaryTarget.strategy.prioritySubtests;
        const weakestPriority = [...priorityKeys].sort((a, b) => {
          const mA = evaluatedSubtests.find((s) => s.key === a)?.mastery ?? -1;
          const mB = evaluatedSubtests.find((s) => s.key === b)?.mastery ?? -1;
          return mA - mB;
        })[0];
        const weakestShort = SUBTEST_LABELS[weakestPriority]?.short || weakestPriority;
        const tierBadge =
          readiness?.tier === 'SAFE'
            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
            : readiness?.tier === 'TARGET'
            ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
            : 'bg-amber-100 text-amber-900 border-amber-300';

        return (
          <div className="bg-white rounded-2xl p-6 border border-cyan-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700 block">
                  Kesiapan Belajar terhadap Target PTN &amp; Program Studi
                </span>
                <h3 className="text-lg font-bold text-[#393E46] mt-0.5 flex items-center gap-2 flex-wrap">
                  <Compass className="w-5 h-5 text-cyan-700 shrink-0" />
                  <span>
                    {primaryTarget.universityName} — {primaryTarget.programName}
                  </span>
                </h3>
                <p className="text-xs text-[#7A8290] mt-0.5">
                  {primaryTarget.facultyName} • {primaryTarget.category} • Strategi Klaster:{' '}
                  <strong className="text-[#393E46]">{primaryTarget.strategy.clusterLabel}</strong>
                </p>
              </div>

              {readiness ? (
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-cyan-200 shrink-0">
                  <div>
                    <span className="text-[10px] text-[#7A8290] block">Peluang Lolos</span>
                    <span className="font-mono text-xl font-extrabold text-cyan-800">
                      {Math.round(readiness.passProbability * 100)}%
                    </span>
                  </div>
                  <div className="h-8 w-px bg-[#929AAB]/30" />
                  <div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${tierBadge}`}>
                      {readiness.tier}
                    </span>
                    <div className="text-[11px] font-mono text-[#393E46] mt-1">
                      Est. PG: <strong>{primaryTarget.estimatedCutoff}</strong> (
                      <strong
                        className={readiness.scoreDelta >= 0 ? 'text-emerald-700' : 'text-rose-700'}
                      >
                        {readiness.scoreDelta >= 0 ? `+${readiness.scoreDelta}` : readiness.scoreDelta}
                      </strong>
                      )
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-3.5 py-2 rounded-xl bg-[#F7F7F7] border border-[#929AAB]/30 text-xs font-mono text-[#393E46] shrink-0">
                  Est. PG: <strong>{primaryTarget.estimatedCutoff} Poin</strong>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#393E46]">
                Subtes Kunci Prodi Ini (Ambang Target: ≥ {targetThreshold}%):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {priorityKeys.map((key) => {
                  const sub = evaluatedSubtests.find((s) => s.key === key);
                  const label = SUBTEST_LABELS[key]?.short || key;
                  const mastery = sub?.mastery ?? null;
                  const met = mastery !== null && mastery >= targetThreshold;
                  return (
                    <div
                      key={key}
                      className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                        mastery === null
                          ? 'bg-[#F7F7F7] border-[#929AAB]/30 text-[#7A8290]'
                          : met
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      <span className="font-bold">{label}</span>
                      <span className="font-mono font-bold">
                        {mastery !== null ? `${mastery}%` : 'Belum Diuji'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-[#7A8290]">{primaryTarget.strategy.focusNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startFocusedDrill(weakestPriority)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Drill Kilat 5 Soal {weakestShort} (Prioritas Prodi)</span>
              </button>
              <button
                type="button"
                onClick={navigateToPtn}
                className="px-3.5 py-2 rounded-xl bg-[#F7F7F7] hover:bg-[#EEEEEE] border border-[#929AAB]/40 text-[#393E46] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-cyan-700" />
                <span>Ubah Target di Kompas PTN</span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* Grafik Progres Skor IRT (Riwayat Supabase) */}
      <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-[#393E46] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <span>Grafik Perkembangan Skor IRT</span>
            </h3>
            <p className="text-xs text-[#7A8290]">
              Jejak skor aktual dari seluruh sesi Drill, Sprint, dan Simulasi Akbar Anda di Supabase
            </p>
          </div>
          {sessionHistory.length >= 2 && (() => {
            const firstScore = sessionHistory[0].totalIrtScore;
            const latestScore = sessionHistory[sessionHistory.length - 1].totalIrtScore;
            const delta = latestScore - firstScore;
            return (
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold font-mono border self-start sm:self-auto ${
                  delta >= 0
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-rose-50 text-rose-800 border-rose-300'
                }`}
              >
                {delta >= 0 ? `+${delta}` : delta} Poin sejak sesi pertama
              </span>
            );
          })()}
        </div>

        {sessionHistory.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#F7F7F7] border border-[#929AAB]/25 text-center text-xs text-[#7A8290]">
            Belum ada riwayat sesi selesai. Selesaikan 1 Drill atau Sprint untuk melihat grafik progres skor IRT Anda.
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#F7F7F7] border border-[#929AAB]/25 overflow-x-auto">
            {(() => {
              const chartW = 640;
              const chartH = 210;
              const padL = 44;
              const padR = 24;
              const padT = 22;
              const padB = 34;
              const plotW = chartW - padL - padR;
              const plotH = chartH - padT - padB;

              const scores = sessionHistory.map((s) => s.totalIrtScore);
              if (primaryTarget) scores.push(primaryTarget.estimatedCutoff);
              const minVal = Math.max(200, Math.floor((Math.min(...scores) - 40) / 50) * 50);
              const maxVal = Math.min(900, Math.ceil((Math.max(...scores) + 40) / 50) * 50);
              const span = Math.max(100, maxVal - minVal);

              const getX = (idx: number) =>
                sessionHistory.length === 1
                  ? padL + plotW / 2
                  : padL + (idx / (sessionHistory.length - 1)) * plotW;
              const getY = (val: number) =>
                padT + plotH - ((val - minVal) / span) * plotH;

              const polylinePoints = sessionHistory
                .map((s, idx) => `${getX(idx).toFixed(1)},${getY(s.totalIrtScore).toFixed(1)}`)
                .join(' ');
              const areaPoints =
                sessionHistory.length >= 2
                  ? `${getX(0).toFixed(1)},${(padT + plotH).toFixed(1)} ${polylinePoints} ${getX(
                      sessionHistory.length - 1
                    ).toFixed(1)},${(padT + plotH).toFixed(1)}`
                  : '';

              return (
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[440px] h-52">
                  <defs>
                    <linearGradient id="irtProgressFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {[0, 0.5, 1].map((frac) => {
                    const y = padT + frac * plotH;
                    const labelVal = Math.round(maxVal - frac * span);
                    return (
                      <g key={frac}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartW - padR}
                          y2={y}
                          stroke="#CBD5E1"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 8}
                          y={y + 3}
                          textAnchor="end"
                          fontSize="10"
                          fill="#64748B"
                        >
                          {labelVal}
                        </text>
                      </g>
                    );
                  })}

                  {primaryTarget && (
                    <g>
                      <line
                        x1={padL}
                        y1={getY(primaryTarget.estimatedCutoff)}
                        x2={chartW - padR}
                        y2={getY(primaryTarget.estimatedCutoff)}
                        stroke="#10B981"
                        strokeDasharray="5 4"
                        strokeWidth="1.5"
                      />
                      <text
                        x={chartW - padR}
                        y={getY(primaryTarget.estimatedCutoff) - 5}
                        textAnchor="end"
                        fontSize="10"
                        fontWeight="bold"
                        fill="#059669"
                      >
                        Target: {primaryTarget.programName} ({primaryTarget.estimatedCutoff})
                      </text>
                    </g>
                  )}

                  {areaPoints && <polygon points={areaPoints} fill="url(#irtProgressFill)" />}
                  {sessionHistory.length >= 2 && (
                    <polyline
                      fill="none"
                      stroke="#4F46E5"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylinePoints}
                    />
                  )}

                  {sessionHistory.map((item, idx) => {
                    const cx = getX(idx);
                    const cy = getY(item.totalIrtScore);
                    const dateLabel = new Date(item.completedAt).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                    });
                    return (
                      <g key={item.sessionId}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r="4.5"
                          fill="#4F46E5"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={cx}
                          y={cy - 9}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="bold"
                          fill="#393E46"
                        >
                          {item.totalIrtScore}
                        </text>
                        <text
                          x={cx}
                          y={padT + plotH + 16}
                          textAnchor="middle"
                          fontSize="9.5"
                          fill="#64748B"
                        >
                          #{idx + 1} ({dateLabel})
                        </text>
                      </g>
                    );
                  })}
                </svg>
              );
            })()}
          </div>
        )}
      </div>

      {/* Strategic Cognitive Remediation Blueprint */}
      {hasCalibratedData && (
        <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#929AAB]/25">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-rose-500" />
              <h3 className="font-bold text-base text-[#393E46]">
                Rekomendasi Strategis Diagnostik Kognitif
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
              Fokus Remediasi Terarah
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider block">
                  1. Defisit Utama: {weakestSubtest.name}
                </span>
                <p className="text-xs text-[#393E46] leading-relaxed mt-1">
                  Penguasaan saat ini berada di level{' '}
                  <strong>
                    {weakestSubtest.mastery}% ({weakestSubtest.status})
                  </strong>
                  . Perkuat konsep prasyarat pada subtopik: <em>{weakestSubtest.subtopics}</em>.
                </p>
                <div className="pt-2 text-[11px] text-rose-700 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Rekomendasi: Drill soal subtes ini secara fokus.
                </div>
              </div>
              <button
                type="button"
                onClick={() => startFocusedDrill(weakestSubtest.key)}
                className="mt-3 w-full py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Drill Kilat 5 Soal Subtes Ini</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">
                  2. Area Transisi: {secondWeakest.name}
                </span>
                <p className="text-xs text-[#393E46] leading-relaxed mt-1">
                  Penguasaan saat ini{' '}
                  <strong>
                    {secondWeakest.mastery}% ({secondWeakest.status})
                  </strong>
                  . Fokuskan pendalaman pada subtopik: <em>{secondWeakest.subtopics}</em>.
                </p>
                <div className="pt-2 text-[11px] text-amber-800 flex items-center gap-1 font-medium">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" /> Rekomendasi: Drill repetisi terjadwal di Buku Dosa.
                </div>
              </div>
              <button
                type="button"
                onClick={navigateToVault}
                className="mt-3 w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <Flame className="w-3.5 h-3.5 text-amber-100" />
                <span>Buka Kartu Soal di Buku Dosa</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
                  3. Modal Keunggulan: {strongestSubtest.name}
                </span>
                <p className="text-xs text-[#393E46] leading-relaxed mt-1">
                  Tingkat penguasaan tertinggi:{' '}
                  <strong>
                    {strongestSubtest.mastery}% ({strongestSubtest.status})
                  </strong>
                  . Pertahankan konsistensi eksekusi pada subtopik: <em>{strongestSubtest.subtopics}</em>.
                </p>
                <div className="pt-2 text-[11px] text-emerald-800 flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Rekomendasi: Review berkala 1x seminggu.
                </div>
              </div>
              <button
                type="button"
                onClick={navigateToCbt}
                className="mt-3 w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <Target className="w-3.5 h-3.5" />
                <span>Simulasi Ujian Lengkap</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Daily Sprint Composition */}
      <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm">
        <h3 className="font-semibold text-base text-[#393E46] mb-1 flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-700" /> Komposisi Belajar Mandiri Harian (Target: 90 Menit)
        </h3>
        <p className="text-xs text-[#7A8290] mb-4">
          Algoritma FSRS dan IRT membagi porsi waktu secara dinamis untuk mengoptimalkan retensi jangka panjang
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#F7F7F7] border border-amber-300 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-800 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> 30% Retensi Review
              </span>
              <span className="font-mono text-[#7A8290]">27 Menit</span>
            </div>
            <p className="text-xs text-[#393E46]">
              Drill kesalahan di <strong>Buku Dosa (FSRS)</strong> untuk butir soal yang mendekati batas lupa retensi.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F7F7] border border-indigo-300 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-800 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" /> 50% Ekspansi Konsep
              </span>
              <span className="font-mono text-[#7A8290]">45 Menit</span>
            </div>
            <p className="text-xs text-[#393E46]">
              Latihan adaptif pada subtes prioritas <strong>{weakestSubtest.name}</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F7F7] border border-emerald-300 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> 20% Speed &amp; Accuracy
              </span>
              <span className="font-mono text-[#7A8290]">18 Menit</span>
            </div>
            <p className="text-xs text-[#393E46]">
              Simulasi mini paket sprint (14 soal) berbatas waktu ketat (&lt; 90 detik/soal) untuk mengasah mental ujian.
            </p>
          </div>
        </div>
      </div>

      {/* Subtests Mastery Spider Chart & Knowledge Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-base text-[#393E46]">
                Radar Jaring Kognitif 7 Subtes (Spider Chart)
              </h3>
              <p className="text-[11px] text-[#7A8290]">
                {primaryTarget
                  ? `Evaluasi multidimensional IRT vs Target ${primaryTarget.programName} (${targetThreshold}%)`
                  : 'Evaluasi multidimensional IRT vs Ambang Batas Target PTN Klaster 1'}
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold">
              Target: ≥ {targetThreshold}%
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-3 bg-[#F7F7F7] rounded-2xl border border-[#929AAB]/25">
            <svg
              viewBox="0 0 320 320"
              className="w-full max-w-[290px] h-auto overflow-visible select-none"
            >
              <defs>
                <linearGradient id="radarUserGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0891B2" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, targetThreshold / 100, 1.0].map((level, lvlIdx) => {
                const isTargetRing = lvlIdx === 2;
                const ringPoints = evaluatedSubtests
                  .map((_, i) => {
                    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                    const x = 160 + level * 110 * Math.cos(angle);
                    const y = 160 + level * 110 * Math.sin(angle);
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <polygon
                    key={lvlIdx}
                    points={ringPoints}
                    fill="none"
                    stroke={isTargetRing ? '#10B981' : '#94A3B8'}
                    strokeWidth={isTargetRing ? '1.5' : '1'}
                    strokeDasharray={isTargetRing ? '3 3' : undefined}
                    opacity={isTargetRing ? '0.9' : '0.45'}
                  />
                );
              })}

              {evaluatedSubtests.map((sub, i) => {
                const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                const endX = 160 + 110 * Math.cos(angle);
                const endY = 160 + 110 * Math.sin(angle);
                const labelX = 160 + 132 * Math.cos(angle);
                const labelY = 160 + 132 * Math.sin(angle);

                const acronymMap: Record<string, string> = {
                  PENALARAN_UMUM: 'KPU',
                  PENGETAHUAN_KUANTITATIF: 'PK',
                  PENALARAN_MATEMATIKA: 'PM',
                  PEMAHAMAN_BACAAN_MENULIS: 'PBM',
                  PENGETAHUAN_PEMAHAMAN_UMUM: 'PPU',
                  LITERASI_INDONESIA: 'L.Indo',
                  LITERASI_INGGRIS: 'L.Ing',
                };
                const label = acronymMap[sub.key] || sub.key.slice(0, 3);

                return (
                  <g key={sub.key}>
                    <line
                      x1="160"
                      y1="160"
                      x2={endX}
                      y2={endY}
                      stroke="#94A3B8"
                      strokeWidth="1"
                      opacity="0.5"
                    />
                    <text
                      x={labelX}
                      y={labelY + 4}
                      textAnchor="middle"
                      fill="#393E46"
                      fontSize="10"
                      fontWeight="bold"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              {hasCalibratedData &&
                (() => {
                  const userPolyPoints = evaluatedSubtests
                    .map((sub, i) => {
                      const val = sub.mastery ?? 0;
                      const ratio = Math.max(0.08, Math.min(1.0, val / 100));
                      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                      const x = 160 + ratio * 110 * Math.cos(angle);
                      const y = 160 + ratio * 110 * Math.sin(angle);
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ');

                  return (
                    <>
                      <polygon
                        points={userPolyPoints}
                        fill="url(#radarUserGradient)"
                        stroke="#4F46E5"
                        strokeWidth="2.5"
                      />
                      {evaluatedSubtests.map((sub, i) => {
                        const val = sub.mastery ?? 0;
                        const ratio = Math.max(0.08, Math.min(1.0, val / 100));
                        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                        const x = 160 + ratio * 110 * Math.cos(angle);
                        const y = 160 + ratio * 110 * Math.sin(angle);
                        return (
                          <circle
                            key={sub.key}
                            cx={x}
                            cy={y}
                            r="4"
                            fill="#0EA5E9"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                        );
                      })}
                    </>
                  );
                })()}
            </svg>

            <div className="flex items-center gap-5 text-[11px] font-medium pt-3 border-t border-[#929AAB]/25 text-[#393E46]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-indigo-600" />
                <span>Penguasaan Anda</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t border-dashed border-emerald-600" />
                <span className="text-emerald-700">
                  {primaryTarget
                    ? `Target ${primaryTarget.programName} (${targetThreshold}%)`
                    : 'Target PTN Klaster 1 (75%)'}
                </span>
              </div>
            </div>
          </div>

          {/* Subtest Bars */}
          <div className="space-y-3 pt-2">
            {evaluatedSubtests.map((sub) => (
              <div key={sub.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <span className="font-medium text-[#393E46]">{sub.name}</span>
                    {sub.isPriority && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                        Prioritas Prodi
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        sub.status === 'Mastered'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : sub.status === 'Weak'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : sub.status === 'Developing'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-[#EEEEEE] text-[#7A8290] border border-[#929AAB]/30'
                      }`}
                    >
                      {sub.status === 'Unassessed' ? 'Belum Diuji' : sub.status}
                    </span>
                    <span className="font-mono text-indigo-700 font-bold">
                      {sub.mastery !== null ? `${sub.mastery}%` : '—'}
                    </span>
                  </div>
                </div>

                <div className="w-full bg-[#EEEEEE] rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      sub.mastery === null
                        ? 'bg-[#CBD5E1]'
                        : sub.mastery >= targetThreshold
                        ? 'bg-gradient-to-r from-indigo-500 to-emerald-500'
                        : sub.mastery >= 50
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-500'
                        : 'bg-gradient-to-r from-rose-500 to-amber-500'
                    }`}
                    style={{ width: `${sub.mastery !== null ? Math.max(6, sub.mastery) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Knowledge Graph (DAG Prerequisite Flow) */}
        <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-base text-[#393E46] mb-2 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-indigo-600" /> Pohon Prasyarat Silabus (DAG Flow)
            </h3>
            <p className="text-xs text-[#7A8290] mb-6">
              Materi lanjutan otomatis terbuka seiring progres penguasaan subtes pada evaluasi IRT 3PL.
            </p>

            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-800 block">
                    LEVEL 1: Pondasi Penalaran &amp; Aritmatika Dasar
                  </span>
                  <p className="text-[11px] text-[#393E46]/80">
                    Logika deduktif, aljabar linear, pemahaman bacaan dasar
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-200 text-emerald-900 font-bold">
                  {hasCalibratedData ? 'Aktif' : 'Siap Diuji'}
                </span>
              </div>

              <div className="flex justify-center text-[#929AAB]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-800 block">
                    LEVEL 2: Fokus Remediasi — {weakestSubtest.name}
                  </span>
                  <p className="text-[11px] text-[#393E46]/80">{weakestSubtest.subtopics}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-amber-200 text-amber-900 font-bold shrink-0">
                  {weakestSubtest.mastery !== null ? `${weakestSubtest.mastery}%` : 'Menunggu Tes'}
                </span>
              </div>

              <div className="flex justify-center text-[#929AAB]">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>

              <div
                className={`p-3.5 rounded-xl border flex items-center justify-between ${
                  hasCalibratedData && (weakestSubtest.mastery ?? 0) >= targetThreshold
                    ? 'bg-indigo-50 border-indigo-300'
                    : 'bg-[#F7F7F7] border-[#929AAB]/30 opacity-75'
                }`}
              >
                <div>
                  <span className="text-xs font-bold text-[#393E46] block">
                    LEVEL 3: Pemodelan HOTS &amp; Optimasi Lanjut
                  </span>
                  <p className="text-[11px] text-[#7A8290]">
                    Terbuka otomatis saat seluruh subtes mencapai ≥ {targetThreshold}%
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-[#EEEEEE] text-[#393E46] font-semibold shrink-0">
                  {hasCalibratedData && (weakestSubtest.mastery ?? 0) >= targetThreshold
                    ? 'Terbuka'
                    : 'Terkunci'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#929AAB]/25 text-[11px] text-[#7A8290] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              Pohon silabus beradaptasi secara otomatis seiring bertambahnya sesi simulasi dan drill kesalahan.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
