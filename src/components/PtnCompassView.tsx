'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Compass,
  GraduationCap,
  CheckCircle,
  Sparkles,
  Brain,
  Search,
  BookmarkCheck,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { apiClient, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface PTNProgram {
  id: string;
  universityName: string;
  facultyName: string;
  programName: string;
  category: string;
  quota: number;
  applicantCount: number;
  estimatedCutoff: number;
}

interface SavedPTNTarget {
  id: string;
  ptnProgramId: string;
  preference: number;
  ptnProgram: PTNProgram;
}

interface ProbabilityResult {
  passProbability: number;
  tier: 'SAFE' | 'TARGET' | 'AMBITIOUS';
  scoreDelta: number;
  competitionRatio: number;
  tierDescription: string;
}

const RIASEC_QUESTIONS = [
  {
    key: 'realistic',
    title: 'Realistic (Praktikal & Keteknikan)',
    scenario:
      'Saya gemar merancang sistem kerja mesin, perangkat keras komputer, atau eksperimen laboratorium fisik.',
  },
  {
    key: 'investigative',
    title: 'Investigative (Riset & Logika Sains)',
    scenario:
      'Saya antusias memecahkan teka-teki logika matematika, pemodelan data, dan analisis hipotesis ilmiah.',
  },
  {
    key: 'artistic',
    title: 'Artistic (Kreativitas & Desain)',
    scenario:
      'Saya tertarik merancang arsitektur visual, menulis esai naratif kritis, fotografi, atau karya seni multimedia.',
  },
  {
    key: 'social',
    title: 'Social (Pelayanan & Edukasi)',
    scenario:
      'Saya menikmati mengajar materi belajar ke teman, konseling kesehatan/psikologi, dan berdiskusi sosial.',
  },
  {
    key: 'enterprising',
    title: 'Enterprising (Kepemimpinan & Bisnis)',
    scenario:
      'Saya suka memimpin inisiatif proyek, debat diplomasi, manajemen organisasi, dan strategi wirausaha.',
  },
  {
    key: 'conventional',
    title: 'Conventional (Akurasi & Pengarsipan Data)',
    scenario:
      'Saya teliti dan cermat dalam menyusun alur kerja terstruktur, kalkulasi akuntansi, dan rekam data kuantitatif.',
  },
];

export const PtnCompassView: React.FC = () => {
  const { user, openAuthModal, openUpgradeModal, refreshSession } = useAuth();
  const hasManualSelectionRef = useRef(false);
  const [programs, setPrograms] = useState<PTNProgram[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>('');
  const [userScore, setUserScore] = useState<number>(685);
  const [cachedExamScore, setCachedExamScore] = useState<number | null>(null);
  const [probResult, setProbResult] = useState<ProbabilityResult | null>(null);

  const [savedTargets, setSavedTargets] = useState<SavedPTNTarget[]>([]);
  const [selectedPref, setSelectedPref] = useState<number>(1);
  const [targetFeedback, setTargetFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isSavingTarget, setIsSavingTarget] = useState(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [universityFilter, setUniversityFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'SAINTEK' | 'SOSHUM'>('ALL');

  const [riasecRatings, setRiasecRatings] = useState<Record<string, number>>({
    realistic: 3,
    investigative: 4,
    artistic: 2,
    social: 3,
    enterprising: 4,
    conventional: 3,
  });
  const [riasecResult, setRiasecResult] = useState<{
    primaryCode: string;
    topTraits: string[];
    suggestedMajors: string[];
  } | null>(null);
  const [riasecError, setRiasecError] = useState<string | null>(null);

  const fetchSavedTargets = useCallback(async () => {
    if (!user) return;
    try {
      const data = await apiClient<{ success: boolean; targets: SavedPTNTarget[] }>(
        '/api/ptn/target'
      );
      const targets = data.targets || [];
      setSavedTargets(targets);
      if (targets.length > 0 && !hasManualSelectionRef.current) {
        setSelectedProgramId(targets[0].ptnProgramId);
      }
    } catch {
      // Ignore if unauthenticated or offline
    }
  }, [user]);

  const fetchSavedRiasec = useCallback(async () => {
    if (!user) return;
    try {
      const data = await apiClient<{
        success: boolean;
        result: {
          scores: Record<string, number>;
          primaryCode: string;
          topTraits: string[];
          suggestedMajors: string[];
        } | null;
      }>('/api/ptn/riasec');
      if (data.result) {
        setRiasecResult({
          primaryCode: data.result.primaryCode,
          topTraits: data.result.topTraits,
          suggestedMajors: data.result.suggestedMajors,
        });
        if (data.result.scores) {
          setRiasecRatings({
            realistic: Math.max(1, Math.min(5, Math.round((data.result.scores.realistic ?? 60) / 20))),
            investigative: Math.max(1, Math.min(5, Math.round((data.result.scores.investigative ?? 60) / 20))),
            artistic: Math.max(1, Math.min(5, Math.round((data.result.scores.artistic ?? 60) / 20))),
            social: Math.max(1, Math.min(5, Math.round((data.result.scores.social ?? 60) / 20))),
            enterprising: Math.max(1, Math.min(5, Math.round((data.result.scores.enterprising ?? 60) / 20))),
            conventional: Math.max(1, Math.min(5, Math.round((data.result.scores.conventional ?? 60) / 20))),
          });
        }
      }
    } catch {
      // Ignore
    }
  }, [user]);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const stored = localStorage.getItem('apex_last_exam_result');
        if (stored) {
          const parsed = JSON.parse(stored) as { totalIrtScore?: number };
          if (parsed.totalIrtScore && typeof parsed.totalIrtScore === 'number') {
            setUserScore(parsed.totalIrtScore);
            setCachedExamScore(parsed.totalIrtScore);
          }
        }
      } catch {
        // Ignore parse error
      }

      try {
        const data = await apiClient<{ success: boolean; programs: PTNProgram[] }>(
          '/api/ptn/programs'
        );
        if (active && data.programs) {
          setPrograms(data.programs);
          if (data.programs.length > 0) {
            setSelectedProgramId((prev) => prev || data.programs[0].id);
          }
        }
      } catch {
        // Ignore
      }
    };

    void loadInitial();

    const handleExamCompleted = (e: Event) => {
      const customEvent = e as CustomEvent<{ totalIrtScore?: number }>;
      if (customEvent.detail?.totalIrtScore) {
        setUserScore(customEvent.detail.totalIrtScore);
        setCachedExamScore(customEvent.detail.totalIrtScore);
      }
    };
    window.addEventListener('apex_exam_completed', handleExamCompleted);

    return () => {
      active = false;
      window.removeEventListener('apex_exam_completed', handleExamCompleted);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) {
        void fetchSavedTargets();
        void fetchSavedRiasec();
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [user, fetchSavedTargets, fetchSavedRiasec]);

  useEffect(() => {
    let active = true;
    async function calculate() {
      if (!selectedProgramId) return;
      try {
        const data = await apiClient<ProbabilityResult & { success: boolean }>(
          '/api/ptn/calculate-probability',
          {
            method: 'POST',
            body: JSON.stringify({
              userAverageIrtScore: userScore,
              ptnProgramId: selectedProgramId,
            }),
          }
        );
        if (active) {
          setProbResult({
            passProbability: data.passProbability,
            tier: data.tier,
            scoreDelta: data.scoreDelta,
            competitionRatio: data.competitionRatio,
            tierDescription: data.tierDescription,
          });
        }
      } catch {
        // Ignore transient calculation failure
      }
    }
    void calculate();
    return () => {
      active = false;
    };
  }, [selectedProgramId, userScore]);

  const handleSaveTarget = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (!selectedProgramId) return;
    setIsSavingTarget(true);
    setTargetFeedback(null);
    try {
      await apiClient('/api/ptn/target', {
        method: 'POST',
        body: JSON.stringify({
          ptnProgramId: selectedProgramId,
          preference: selectedPref,
        }),
      });
      await fetchSavedTargets();
      await refreshSession();
      window.dispatchEvent(new Event('apex_target_updated'));
      setTargetFeedback({
        type: 'success',
        message: `Berhasil menyimpan Pilihan ${selectedPref}!`,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && user.tier === 'FREE') {
        openUpgradeModal();
      }
      setTargetFeedback({
        type: 'error',
        message: err instanceof ApiError ? err.message : 'Gagal menyimpan target prodi.',
      });
    } finally {
      setIsSavingTarget(false);
    }
  };

  const handleDeleteTarget = async (ptnProgramId: string) => {
    try {
      await apiClient('/api/ptn/target', {
        method: 'DELETE',
        params: { ptnProgramId },
      });
      await fetchSavedTargets();
      await refreshSession();
      window.dispatchEvent(new Event('apex_target_updated'));
    } catch {
      // Ignore
    }
  };

  const handleEvaluateRiasec = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    setRiasecError(null);
    try {
      const riasecPercentages = Object.fromEntries(
        Object.entries(riasecRatings).map(([k, v]) => [k, Math.round((v / 5) * 100)])
      );

      const data = await apiClient<{
        success: boolean;
        result: {
          primaryCode: string;
          topTraits: string[];
          suggestedMajors: string[];
        };
      }>('/api/ptn/riasec', {
        method: 'POST',
        body: JSON.stringify(riasecPercentages),
      });
      setRiasecResult(data.result);
    } catch (err) {
      setRiasecError(
        err instanceof ApiError ? err.message : 'Gagal mengevaluasi psikometrik.'
      );
    }
  };

  const universities = Array.from(new Set(programs.map((p) => p.universityName))).sort();

  const filteredPrograms = programs.filter((p) => {
    const matchesSearch =
      p.universityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.programName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.facultyName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUniversity =
      universityFilter === 'ALL' || p.universityName === universityFilter;
    const matchesCategory =
      categoryFilter === 'ALL' || p.category.toUpperCase() === categoryFilter;
    return matchesSearch && matchesUniversity && matchesCategory;
  });

  const selectedProgram =
    programs.find((p) => p.id === selectedProgramId) || filteredPrograms[0];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-[#393E46]">
            Kompas Strategis PTN &amp; Prediksi Penerimaan
          </h2>
        </div>
        <p className="text-sm text-[#7A8290] mt-1">
          Model probabilitas sigmoid terkalibrasi skor IRT aktual, daya tampung, rasio peminat, dan profil minat bakat Holland (RIASEC)
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Acceptance Probability Simulator */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#929AAB]/30 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 className="font-semibold text-base text-[#393E46] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600" /> Kalibrasi Target Program Studi
              </h3>

              {cachedExamScore && (
                <button
                  type="button"
                  onClick={() => setUserScore(cachedExamScore)}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Sync Skor Tryout: {cachedExamScore} Poin</span>
                </button>
              )}
            </div>

            <div className="space-y-4 mb-6">
              {/* Search, University & Category Filter Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <div className="sm:col-span-2 relative">
                  <Search className="w-4 h-4 text-[#929AAB] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari jurusan atau PTN (misal: Informatika, Kedokteran, UI)..."
                    className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <select
                  value={universityFilter}
                  onChange={(e) => setUniversityFilter(e.target.value)}
                  className="bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl px-3 py-2 text-xs font-medium text-[#393E46] focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="ALL">Semua PTN ({universities.length})</option>
                  {universities.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>

                <div className="inline-flex rounded-xl bg-[#EEEEEE] border border-[#929AAB]/30 p-1">
                  {(['ALL', 'SAINTEK', 'SOSHUM'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`flex-1 py-1.5 text-[11px] font-semibold rounded-lg transition cursor-pointer ${
                        categoryFilter === cat
                          ? 'bg-[#393E46] text-white shadow-sm'
                          : 'text-[#7A8290] hover:text-[#393E46]'
                      }`}
                    >
                      {cat === 'ALL' ? 'Semua' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selector */}
              <div>
                <label className="block text-xs font-medium text-[#7A8290] mb-1.5">
                  Pilih Program Studi PTN Impian ({filteredPrograms.length} jurusan ditemukan):
                </label>
                <select
                  value={selectedProgram?.id || selectedProgramId}
                  onChange={(e) => {
                    hasManualSelectionRef.current = true;
                    setSelectedProgramId(e.target.value);
                  }}
                  className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl px-4 py-3 text-sm text-[#393E46] focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {filteredPrograms.length > 0 ? (
                    filteredPrograms.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.universityName} — {p.programName} ({p.category}) [Cutoff: {p.estimatedCutoff}]
                      </option>
                    ))
                  ) : (
                    <option value="">Tidak ada program studi yang cocok dengan pencarian.</option>
                  )}
                </select>
              </div>

              {/* Program Meta Chips */}
              {selectedProgram && (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-3 bg-[#EEEEEE] p-3.5 rounded-xl border border-[#929AAB]/25 text-xs">
                    <div>
                      <span className="text-[#7A8290] block">Daya Tampung</span>
                      <strong className="text-[#393E46]">{selectedProgram.quota} Kursi</strong>
                    </div>
                    <div>
                      <span className="text-[#7A8290] block">Peminat</span>
                      <strong className="text-[#393E46]">{selectedProgram.applicantCount} Siswa</strong>
                    </div>
                    <div>
                      <span className="text-[#7A8290] block">Estimasi Cutoff</span>
                      <strong className="text-indigo-700">{selectedProgram.estimatedCutoff} Poin</strong>
                    </div>
                  </div>
                  <p className="text-[10px] text-[#7A8290] px-1">
                    Estimasi cutoff dikalibrasi dari rasio keketatan daya tampung &amp; peminat resmi SNPMB.
                  </p>
                </div>
              )}

              {/* Save to PTN Target Choices */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200">
                <div className="flex items-center gap-2 text-xs">
                  <BookmarkCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="font-semibold text-[#393E46]">Simpan sebagai:</span>
                  <select
                    value={selectedPref}
                    onChange={(e) => setSelectedPref(parseInt(e.target.value, 10))}
                    className="bg-white border border-indigo-200 rounded-lg px-2 py-1 text-xs font-semibold text-[#393E46]"
                  >
                    <option value={1}>Pilihan 1</option>
                    <option value={2}>Pilihan 2</option>
                    <option value={3}>Pilihan 3</option>
                    <option value={4}>Pilihan 4</option>
                  </select>
                </div>
                <button
                  type="button"
                  disabled={isSavingTarget || !selectedProgram}
                  onClick={() => void handleSaveTarget()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer shadow-sm"
                >
                  {isSavingTarget ? 'Menyimpan...' : 'Simpan Target Prodi'}
                </button>
              </div>

              {targetFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                    targetFeedback.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border border-rose-300 text-rose-800'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{targetFeedback.message}</span>
                </div>
              )}

              {/* Score Slider */}
              <div className="pt-4 border-t border-[#929AAB]/25">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-[#7A8290]">
                    Rata-rata Skor IRT Simulasi Anda:
                  </label>
                  <span className="text-xl font-bold font-mono text-indigo-700">
                    {userScore} Poin
                  </span>
                </div>
                <input
                  type="range"
                  min="400"
                  max="850"
                  step="5"
                  value={userScore}
                  onChange={(e) => setUserScore(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#7A8290] font-mono mt-1">
                  <span>400 (Baseline)</span>
                  <span>550 (Rata-rata Nasional)</span>
                  <span>700 (Klaster 1)</span>
                  <span>850 (Puncak)</span>
                </div>
              </div>
            </div>

            {/* Probability Output Card */}
            {probResult && (
              <div
                className={`p-6 rounded-2xl border transition-all ${
                  probResult.tier === 'SAFE'
                    ? 'bg-emerald-50 border-emerald-300'
                    : probResult.tier === 'TARGET'
                    ? 'bg-indigo-50 border-indigo-300'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        probResult.tier === 'SAFE'
                          ? 'bg-emerald-200/80 text-emerald-900 border border-emerald-400'
                          : probResult.tier === 'TARGET'
                          ? 'bg-indigo-200/80 text-indigo-900 border border-indigo-400'
                          : 'bg-amber-200/80 text-amber-900 border border-amber-400'
                      }`}
                    >
                      {probResult.tier === 'SAFE' && <CheckCircle className="w-3.5 h-3.5" />}
                      Tier: {probResult.tier} CHOICE
                    </span>

                    <h4 className="text-xl font-bold text-[#393E46] mt-2">
                      Peluang Lolos: {(probResult.passProbability * 100).toFixed(1)}%
                    </h4>
                    <p className="text-xs text-[#393E46]/80 mt-1 max-w-md">
                      {probResult.tierDescription}
                    </p>
                  </div>

                  <div className="text-right sm:border-l sm:border-[#929AAB]/30 sm:pl-6 space-y-1 font-mono text-xs">
                    <div className="text-[#393E46]">
                      Safety Delta:{' '}
                      <strong
                        className={probResult.scoreDelta >= 0 ? 'text-emerald-700' : 'text-rose-700'}
                      >
                        {probResult.scoreDelta >= 0
                          ? `+${probResult.scoreDelta}`
                          : probResult.scoreDelta}{' '}
                        Poin
                      </strong>
                    </div>
                    <div className="text-[#393E46]">
                      Rasio Keketatan: <strong>1 : {probResult.competitionRatio}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Saved Targets Card */}
          {user && (
            <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm">
              <h3 className="font-semibold text-sm text-[#393E46] mb-3 flex items-center gap-2">
                <BookmarkCheck className="w-4 h-4 text-indigo-600" /> Formasi Target PTN Tersimpan (
                {savedTargets.length}/{user.tier === 'FREE' && user.role !== 'ADMIN' ? 1 : 4})
              </h3>
              {savedTargets.length > 0 ? (
                <div className="space-y-2.5">
                  {savedTargets.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl bg-[#F7F7F7] border border-[#929AAB]/25 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[10px] mr-2">
                          Pilihan {t.preference}
                        </span>
                        <strong className="text-[#393E46]">{t.ptnProgram.universityName}</strong>
                        <span className="text-[#7A8290]"> — {t.ptnProgram.programName}</span>
                        <span className="text-[11px] font-mono text-indigo-700 ml-2">
                          (Cutoff: {t.ptnProgram.estimatedCutoff})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTarget(t.ptnProgramId)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Hapus target"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#7A8290]">
                  Belum ada target prodi PTN yang disimpan. Pilih prodi di atas lalu klik Simpan Target Prodi.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Col: Holland RIASEC Psychometric Situational Questionnaire */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm">
            <h3 className="font-semibold text-base text-[#393E46] mb-1 flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyan-700" /> Kuesioner Minat Bakat RIASEC
            </h3>
            <p className="text-xs text-[#7A8290] mb-4">
              Jawab 6 situasi aktivitas berikut (1 = Sangat Tidak Suka → 5 = Sangat Tertarik)
            </p>

            <div className="space-y-4 mb-6">
              {RIASEC_QUESTIONS.map((q) => {
                const currentRating = riasecRatings[q.key] || 3;
                return (
                  <div
                    key={q.key}
                    className="p-3 bg-[#F7F7F7] rounded-xl border border-[#929AAB]/25 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#393E46]">{q.title}</span>
                      <span className="font-mono text-xs text-cyan-700 font-bold">
                        {currentRating}/5
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7A8290] leading-relaxed">{q.scenario}</p>

                    <div className="grid grid-cols-5 gap-1 pt-1">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() =>
                            setRiasecRatings((prev) => ({ ...prev, [q.key]: val }))
                          }
                          className={`py-1 text-center rounded-lg text-[10px] font-bold transition cursor-pointer ${
                            currentRating === val
                              ? 'bg-cyan-700 text-white shadow-sm'
                              : 'bg-[#EEEEEE] text-[#393E46] hover:bg-[#E0E0E0]'
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {riasecError && (
              <div className="mb-3 p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs">
                {riasecError}
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleEvaluateRiasec()}
              className="w-full py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Analisis Kode Holland &amp; Rekomendasi Jurusan
            </button>

            {riasecResult && (
              <div className="mt-5 p-4 bg-cyan-50 border border-cyan-300 rounded-xl animate-in fade-in space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#393E46] font-medium">
                    Kode Holland Dominan:
                  </span>
                  <span className="font-mono text-base font-extrabold text-cyan-800">
                    {riasecResult.primaryCode}
                  </span>
                </div>
                <div className="text-[11px] text-[#393E46]">
                  Karakter: {riasecResult.topTraits.join(', ')}
                </div>
                <div className="pt-2 border-t border-cyan-200">
                  <span className="text-[11px] font-semibold text-[#393E46] block mb-1.5">
                    Rekomendasi Jurusan PTN:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {riasecResult.suggestedMajors.map((major) => (
                      <span
                        key={major}
                        className="px-2 py-0.5 rounded-md bg-white border border-cyan-300 text-cyan-900 text-[10px] font-semibold"
                      >
                        {major}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
