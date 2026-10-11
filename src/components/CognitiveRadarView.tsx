'use client';

import React, { useState, useEffect } from 'react';
import { apiClient } from '../lib/api';
import {
  BarChart3,
  TrendingUp,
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
  BookOpen,
  Zap,
} from 'lucide-react';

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
  correctItems: number;
  accuracyPercentage: number;
  subtestBreakdown: Record<string, SubtestStat>;
  vaultItemsEnqueued: number;
}

const SUBTEST_DEFINITIONS = [
  {
    key: 'PENALARAN_UMUM',
    name: 'Kemampuan Penalaran Umum (KPU)',
    subtopics: 'Silogisme Bersyarat, Spasial Meja Bundar, Deteksi Fallacy',
    defaultMastery: 78,
    defaultCount: '14/18 materi',
  },
  {
    key: 'PENGETAHUAN_KUANTITATIF',
    name: 'Pengetahuan Kuantitatif (PK)',
    subtopics: 'Kecukupan Data (1)&(2), Kuantitas P vs Q, Modulo, Nilai Mutlak',
    defaultMastery: 54,
    defaultCount: '9/20 materi',
  },
  {
    key: 'PENALARAN_MATEMATIKA',
    name: 'Penalaran Matematika (PM)',
    subtopics: 'Farmakokinetik, Optimasi Luas Wadah, Teorema Bayes, PLTS',
    defaultMastery: 62,
    defaultCount: '11/19 materi',
  },
  {
    key: 'PEMAHAMAN_BACAAN_MENULIS',
    name: 'Pemahaman Bacaan & Menulis (PBM)',
    subtopics: 'Sintaksis Tanpa Subjek, Ejaan EYD V, Partikel Pun, Kalimat Sumbang',
    defaultMastery: 85,
    defaultCount: '16/18 materi',
  },
  {
    key: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    name: 'Pengetahuan & Pemahaman Umum (PPU)',
    subtopics: 'Analogi Instrumen, Kata Serapan Inheren, Hubungan Konsesif',
    defaultMastery: 72,
    defaultCount: '13/18 materi',
  },
  {
    key: 'LITERASI_INDONESIA',
    name: 'Literasi dalam Bahasa Indonesia',
    subtopics: 'Asumsi Tersembunyi AGI, Melemahkan Argumen, Sintesis Wacana',
    defaultMastery: 88,
    defaultCount: '17/19 materi',
  },
  {
    key: 'LITERASI_INGGRIS',
    name: 'Literasi dalam Bahasa Inggris',
    subtopics: 'Author Admonitory Tone, Behavioral Nudge, ML Causal Ontology',
    defaultMastery: 66,
    defaultCount: '12/18 materi',
  },
];

export const CognitiveRadarView: React.FC = () => {
  const [examResult, setExamResult] = useState<StoredExamResult | null>(null);
  const [liveRadar, setLiveRadar] = useState<Record<string, { masteryPercentage: number }> | null>(null);

  // Load latest diagnostic result from localStorage
  const loadStoredResult = () => {
    try {
      const stored = localStorage.getItem('apex_last_exam_result');
      if (stored) {
        setExamResult(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadStoredResult();

    // Fetch longitudinal radar dari server
    async function fetchLiveRadar() {
      try {
        const res = await apiClient<{ success: boolean; radar: Record<string, { masteryPercentage: number }> }>('/api/cbt/radar');
        if (res.success && res.radar) {
          setLiveRadar(res.radar);
        }
      } catch {
        // Fallback ke local storage
      }
    }
    fetchLiveRadar();

    const handleExamCompleted = (e: any) => {
      if (e.detail) {
        setExamResult(e.detail);
      } else {
        loadStoredResult();
      }
      fetchLiveRadar();
    };

    window.addEventListener('apex_exam_completed', handleExamCompleted);
    return () => window.removeEventListener('apex_exam_completed', handleExamCompleted);
  }, []);

  // Compute live subtests status based on real exam data or baseline
  const evaluatedSubtests = SUBTEST_DEFINITIONS.map(def => {
    const stat = examResult?.subtestBreakdown?.[def.key];
    const livePercent = liveRadar?.[def.key]?.masteryPercentage;
    const mastery = livePercent !== undefined ? livePercent : stat ? Math.round(stat.accuracy) : def.defaultMastery;
    const count = stat ? `${stat.correct}/${stat.total} soal benar` : def.defaultCount;
    const score = stat ? stat.score : Math.round(mastery * 7.2);

    let status: 'Mastered' | 'Developing' | 'Weak' = 'Developing';
    if (mastery >= 75) status = 'Mastered';
    else if (mastery < 50) status = 'Weak';

    return {
      ...def,
      mastery,
      count,
      score,
      status,
    };
  });

  // Identify weakest and strongest subtests for personalized diagnostics
  const sortedByMastery = [...evaluatedSubtests].sort((a, b) => a.mastery - b.mastery);
  const weakestSubtest = sortedByMastery[0];
  const secondWeakest = sortedByMastery[1];
  const strongestSubtest = sortedByMastery[sortedByMastery.length - 1];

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

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-sm">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold text-[#393E46]">
              Radar Kognitif & Dynamic Knowledge Graph
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Analisis diagnostik granular kompetensi kognitif 7 subtes UTBK 2027 berbasis kalibrasi Item Response Theory (3PL IRT)
          </p>
        </div>

        {examResult ? (
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-indigo-500/30 flex items-center gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Skor IRT Terkini</span>
                <span className="font-mono text-xl font-extrabold text-cyan-300">
                  {examResult.totalIrtScore}
                </span>
              </div>
              <div className="h-8 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Akurasi Rata-rata</span>
                <span className="font-mono text-xl font-extrabold text-emerald-400">
                  {examResult.accuracyPercentage}%
                </span>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={navigateToCbt}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 text-xs font-semibold transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Mulai Simulasi untuk Kalibrasi Data Riil</span>
          </button>
        )}
      </div>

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
                Evaluasi dihitung dari hasil simulasi pengerjaan terakhir ({examResult.totalItems} butir soal UTBK 2027).
                Terdapat <strong>{examResult.vaultItemsEnqueued} butir soal</strong> yang dijadwalkan ke Buku Dosa untuk drill remediasi.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={navigateToVault}
              className="px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5 text-amber-700" />
              <span>Buka Buku Dosa ({examResult.vaultItemsEnqueued})</span>
            </button>
            <button
              onClick={navigateToCbt}
              className="px-3.5 py-1.5 rounded-xl bg-[#393E46] hover:bg-[#25292E] text-[#F7F7F7] text-xs font-semibold transition flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tes Ulang</span>
            </button>
          </div>
        </div>
      )}

      {/* Strategic Cognitive Remediation Blueprint for PTN 2027 */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 glow-primary">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-500" />
            <h3 className="font-bold text-base text-[#393E46]">
              Rekomendasi Strategis Diagnostik Kognitif (Persiapan UTBK 2027 Masuk PTN)
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-950/60 text-rose-400 border border-rose-800/40">
            Fokus Remediasi Terarah
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/90 border border-red-500/30 space-y-2 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-red-400 uppercase tracking-wider block">
                1. Defisit Utama: {weakestSubtest.name}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Penguasaan saat ini berada di level <strong>{weakestSubtest.mastery}% ({weakestSubtest.status})</strong>.
                Siswa disarankan memperkuat konsep prasyarat pada subtopik: <em>{weakestSubtest.subtopics}</em>.
              </p>
              <div className="pt-2 text-[11px] text-red-300 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Rekomendasi: Drill 5 soal subtes ini secara fokus.
              </div>
            </div>
            <button
              type="button"
              onClick={navigateToCbt}
              className="mt-3 w-full py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>Latihan Drill Subtes Ini Sekarang</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 space-y-2 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                2. Area Transisi: {secondWeakest.name}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Penguasaan saat ini <strong>{secondWeakest.mastery}% ({secondWeakest.status})</strong>.
                Fokuskan pada pemodelan matematika nyata dan penerapan Teorema Bayes serta fungsi laju perubahan.
              </p>
              <div className="pt-2 text-[11px] text-amber-300 flex items-center gap-1 font-medium">
                <Sparkles className="w-3.5 h-3.5 shrink-0" /> Rekomendasi: Drill repetisi terjadwal di Buku Dosa.
              </div>
            </div>
            <button
              type="button"
              onClick={navigateToVault}
              className="mt-3 w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
            >
              <Flame className="w-3.5 h-3.5 text-amber-200" />
              <span>Buka Kartu Soal di Buku Dosa</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/30 space-y-2 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                3. Modal Keunggulan: {strongestSubtest.name}
              </span>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Tingkat penguasaan sangat tinggi: <strong>{strongestSubtest.mastery}% ({strongestSubtest.status})</strong>.
                Pertahankan konsistensi kecepatan baca kritis untuk mendongkrak skor persentil nasional di atas 700+.
              </p>
              <div className="pt-2 text-[11px] text-emerald-300 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Rekomendasi: Cukup review berkala 1x seminggu.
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

      {/* Daily Sprint Composition (PRD Section 4.2.C) */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="font-semibold text-base text-slate-200 mb-1 flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" /> Komposisi Belajar Mandiri Harian (Target: 90 Menit)
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Algoritma FSRS dan IRT membagi porsi waktu secara dinamis untuk mengoptimalkan retensi jangka panjang
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> 30% Retensi Review
              </span>
              <span className="font-mono text-slate-400">27 Menit</span>
            </div>
            <p className="text-xs text-slate-300">
              Drill kesalahan di <strong>Buku Dosa (FSRS)</strong> untuk butir soal yang mendekati batas lupa retensi.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-indigo-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-400 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" /> 50% Ekspansi Konsep
              </span>
              <span className="font-mono text-slate-400">45 Menit</span>
            </div>
            <p className="text-xs text-slate-300">
              Materi baru & latihan adaptif pada topik <strong>{weakestSubtest.name}</strong> yang masih berstatus Weak.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> 20% Speed & Accuracy
              </span>
              <span className="font-mono text-slate-400">18 Menit</span>
            </div>
            <p className="text-xs text-slate-300">
              Simulasi mini paket sprint (14 soal) berbatas waktu ketat (&lt; 90 detik/soal) untuk mengasah mental ujian.
            </p>
          </div>
        </div>
      </div>

      {/* Subtests Mastery Heatmap Breakdown & Knowledge Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-base text-slate-200">
                Radar Jaring Kognitif 7 Subtes (Spider Chart)
              </h3>
              <p className="text-[11px] text-slate-400">
                Evaluasi multidimensional IRT vs Ambang Batas Target PTN Klaster 1
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold">
              Target: &ge; 75%
            </span>
          </div>

          {/* Interactive SVG Radar Spider Chart */}
          <div className="flex flex-col items-center justify-center p-3 bg-slate-900/70 rounded-2xl border border-slate-800">
            <svg
              viewBox="0 0 320 320"
              className="w-full max-w-[290px] h-auto overflow-visible select-none"
            >
              <defs>
                <linearGradient id="radarUserGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.3" />
                </linearGradient>
              </defs>

              {/* Concentric Web Rings: 25%, 50%, 75%, 100% */}
              {[0.25, 0.5, 0.75, 1.0].map((level, lvlIdx) => {
                const ringPoints = evaluatedSubtests.map((_, i) => {
                  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                  const x = 160 + level * 110 * Math.cos(angle);
                  const y = 160 + level * 110 * Math.sin(angle);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ');
                return (
                  <polygon
                    key={lvlIdx}
                    points={ringPoints}
                    fill="none"
                    stroke={level === 0.75 ? '#10B981' : '#475569'}
                    strokeWidth={level === 0.75 ? '1.5' : '1'}
                    strokeDasharray={level === 0.75 ? '3 3' : undefined}
                    opacity={level === 0.75 ? '0.8' : '0.4'}
                  />
                );
              })}

              {/* Axis Spoke Lines */}
              {evaluatedSubtests.map((sub, i) => {
                const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                const endX = 160 + 110 * Math.cos(angle);
                const endY = 160 + 110 * Math.sin(angle);
                const labelX = 160 + 132 * Math.cos(angle);
                const labelY = 160 + 132 * Math.sin(angle);

                // Short acronym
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
                      stroke="#475569"
                      strokeWidth="1"
                      opacity="0.5"
                    />
                    <text
                      x={labelX}
                      y={labelY + 4}
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="10"
                      fontWeight="bold"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              {/* User Mastery Polygon */}
              {(() => {
                const userPolyPoints = evaluatedSubtests.map((sub, i) => {
                  const ratio = Math.max(0.12, Math.min(1.0, sub.mastery / 100));
                  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                  const x = 160 + ratio * 110 * Math.cos(angle);
                  const y = 160 + ratio * 110 * Math.sin(angle);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ');

                return (
                  <>
                    <polygon
                      points={userPolyPoints}
                      fill="url(#radarUserGradient)"
                      stroke="#6366F1"
                      strokeWidth="2.5"
                    />
                    {evaluatedSubtests.map((sub, i) => {
                      const ratio = Math.max(0.12, Math.min(1.0, sub.mastery / 100));
                      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
                      const x = 160 + ratio * 110 * Math.cos(angle);
                      const y = 160 + ratio * 110 * Math.sin(angle);
                      return (
                        <circle
                          key={sub.key}
                          cx={x}
                          cy={y}
                          r="4"
                          fill="#38BDF8"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      );
                    })}
                  </>
                );
              })()}
            </svg>

            {/* Radar Legend */}
            <div className="flex items-center gap-5 text-[11px] font-medium pt-3 border-t border-slate-800/80 text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-indigo-500 border border-indigo-400" />
                <span>Penguasaan Anda</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t border-dashed border-emerald-400" />
                <span className="text-emerald-400">Target PTN Klaster 1 (75%)</span>
              </div>
            </div>
          </div>

          {/* Compact Subtest Bars */}
          <div className="space-y-3 pt-2">
            {evaluatedSubtests.map(sub => (
              <div key={sub.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{sub.name}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        sub.status === 'Mastered'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                          : sub.status === 'Weak'
                          ? 'bg-red-950/60 text-red-400 border border-red-800/40'
                          : 'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                      }`}
                    >
                      {sub.status}
                    </span>
                    <span className="font-mono text-indigo-300 font-bold">{sub.mastery}%</span>
                  </div>
                </div>

                <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      sub.mastery >= 75
                        ? 'bg-gradient-to-r from-indigo-500 to-emerald-400'
                        : sub.mastery >= 50
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                        : 'bg-gradient-to-r from-red-500 to-amber-500'
                    }`}
                    style={{ width: `${Math.max(8, sub.mastery)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Knowledge Graph (DAG Prerequisite Flow) */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-base text-slate-200 mb-2 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-indigo-400" /> Pohon Prasyarat Silabus (DAG Flow)
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Materi lanjutan otomatis terkunci sampai konsep dasar lulus evaluasi ambang batas IRT 3PL (Skor Kemampuan θ ≥ 0.0 / Rata-rata).
            </p>

            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400 block">LEVEL 1: Aritmatika & Aljabar Dasar</span>
                  <p className="text-[11px] text-slate-400">Persamaan linear, pecahan, rasio, sifat eksponen</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">
                  Dikuasai (94%)
                </span>
              </div>

              <div className="flex justify-center text-slate-600">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-400 block">LEVEL 2: Fungsi, Polinomial & Kecukupan Data</span>
                  <p className="text-[11px] text-slate-400">Diskriminan, pertidaksamaan mutlak, kecukupan data (1)&(2)</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-bold">
                  Remediasi Aktif ({weakestSubtest.mastery}%)
                </span>
              </div>

              <div className="flex justify-center text-slate-600">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 opacity-60 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 block">LEVEL 3: Kalkulus Terapan & Pemodelan Lanjut</span>
                  <p className="text-[11px] text-slate-500">Turunan optimasi tangki, Teorema Bayes, farmakokinetik</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 font-medium">
                  {weakestSubtest.mastery >= 75 ? 'Terbuka' : 'Terkunci'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Pohon silabus beradaptasi secara otomatis seiring bertambahnya sesi simulasi dan drill kesalahan.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
