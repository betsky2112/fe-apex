'use client';

import React, { useState, useEffect } from 'react';
import {
  Compass,
  GraduationCap,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Award,
  Sparkles,
  Brain,
  Search,
  Filter,
  Check,
  RotateCcw,
} from 'lucide-react';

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

interface ProbabilityResult {
  passProbability: number;
  tier: 'SAFE' | 'TARGET' | 'AMBITIOUS';
  scoreDelta: number;
  competitionRatio: number;
  tierDescription: string;
}

// Situational RIASEC Question Definitions
const RIASEC_QUESTIONS = [
  {
    key: 'realistic',
    title: 'Realistic (Praktikal & Keteknikan)',
    scenario: 'Saya gemar merancang sistem kerja mesin, perangkat keras komputer, atau eksperimen laboratorium fisik.',
    defaultScore: 3,
  },
  {
    key: 'investigative',
    title: 'Investigative (Riset & Logika Sains)',
    scenario: 'Saya antusias memecahkan teka-teki logika matematika, pemodelan data, dan analisis hipotesis ilmiah.',
    defaultScore: 4,
  },
  {
    key: 'artistic',
    title: 'Artistic (Kreativitas & Desain)',
    scenario: 'Saya tertarik merancang arsitektur visual, menulis esai naratif kritis, fotografi, atau karya seni multimedia.',
    defaultScore: 2,
  },
  {
    key: 'social',
    title: 'Social (Pelayanan & Edukasi)',
    scenario: 'Saya menikmati mengajar materi belajar ke teman, konseling kesehatan/psikologi, dan berdiskusi sosial.',
    defaultScore: 3,
  },
  {
    key: 'enterprising',
    title: 'Enterprising (Kepemimpinan & Bisnis)',
    scenario: 'Saya suka memimpin inisiatif proyek, debat diplomasi, manajemen organisasi, dan strategi wirausaha.',
    defaultScore: 4,
  },
  {
    key: 'conventional',
    title: 'Conventional (Akurasi & Pengarsipan Data)',
    scenario: 'Saya teliti dan cermat dalam menyusun alur kerja terstruktur, kalkulasi akuntansi, dan rekam data kuantitatif.',
    defaultScore: 3,
  },
];

export const PtnCompassView: React.FC = () => {
  const [programs, setPrograms] = useState<PTNProgram[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>('ptn-001');
  const [userScore, setUserScore] = useState<number>(685);
  const [cachedExamScore, setCachedExamScore] = useState<number | null>(null);
  const [probResult, setProbResult] = useState<ProbabilityResult | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'SAINTEK' | 'SOSHUM'>('ALL');

  // RIASEC Assessment States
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

  // 1. Fetch PTN Programs & Sync Score with Latest CBT Exam
  useEffect(() => {
    try {
      const stored = localStorage.getItem('apex_last_exam_result');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.totalIrtScore && typeof parsed.totalIrtScore === 'number') {
          setUserScore(parsed.totalIrtScore);
          setCachedExamScore(parsed.totalIrtScore);
        }
      }
    } catch {
      // Ignore parse error
    }

    const handleExamCompleted = (e: any) => {
      if (e.detail?.totalIrtScore) {
        setUserScore(e.detail.totalIrtScore);
        setCachedExamScore(e.detail.totalIrtScore);
      }
    };
    window.addEventListener('apex_exam_completed', handleExamCompleted);

    async function fetchPrograms() {
      try {
        const res = await fetch('http://localhost:4000/api/ptn/programs');
        if (res.ok) {
          const data = await res.json();
          setPrograms(data.programs || []);
        }
      } catch {
        console.warn('Backend unavailable for PTN programs.');
      }
    }
    fetchPrograms();

    return () => {
      window.removeEventListener('apex_exam_completed', handleExamCompleted);
    };
  }, []);

  // 2. Compute Probability when score or program changes
  useEffect(() => {
    async function calculate() {
      if (!selectedProgramId) return;
      try {
        const res = await fetch('http://localhost:4000/api/ptn/calculate-probability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userAverageIrtScore: userScore,
            ptnProgramId: selectedProgramId,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setProbResult({
            passProbability: data.passProbability,
            tier: data.tier,
            scoreDelta: data.scoreDelta,
            competitionRatio: data.competitionRatio,
            tierDescription: data.tierDescription,
          });
        }
      } catch {
        console.warn('Backend unavailable for probability calculation.');
      }
    }
    calculate();
  }, [selectedProgramId, userScore]);

  // 3. Evaluate RIASEC Holland Assessment
  const handleEvaluateRiasec = async () => {
    try {
      // Convert Likert scale (1-5) to 0-100 percentage
      const riasecPercentages = Object.fromEntries(
        Object.entries(riasecRatings).map(([k, v]) => [k, Math.round((v / 5) * 100)])
      );

      const res = await fetch('http://localhost:4000/api/ptn/riasec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(riasecPercentages),
      });
      if (res.ok) {
        const data = await res.json();
        setRiasecResult(data.result);
      }
    } catch {
      alert('Gagal mengevaluasi psikometrik.');
    }
  };

  // Filter programs based on search and category
  const filteredPrograms = programs.filter(p => {
    const matchesSearch =
      p.universityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.programName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.facultyName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === 'ALL' || p.category.toUpperCase() === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const selectedProgram = programs.find(p => p.id === selectedProgramId) || filteredPrograms[0];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-[#393E46]">Kompas Strategis PTN & Prediksi Penerimaan</h2>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          Model probabilitas sigmoid terkalibrasi skor IRT aktual, daya tampung, rasio peminat, dan profil minat bakat Holland (RIASEC)
        </p>
      </div>

      {/* Main Grid: Probability Simulator (Left 2 cols) + RIASEC Profiler (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Acceptance Probability Simulator */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 glow-primary">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 className="font-semibold text-base text-slate-200 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-400" /> Kalibrasi Target Program Studi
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

            {/* University & Program Explorer with Search & Category Filter */}
            <div className="space-y-4 mb-6">
              {/* Search & Filter Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Cari universitas atau jurusan (misal: UI, Informatika, Kedokteran)..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1">
                  {(['ALL', 'SAINTEK', 'SOSHUM'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`flex-1 py-1.5 text-[11px] font-semibold rounded-lg transition cursor-pointer ${
                        categoryFilter === cat
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat === 'ALL' ? 'Semua' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Pilih Program Studi PTN Impian ({filteredPrograms.length} jurusan ditemukan):
                </label>
                <select
                  value={selectedProgram?.id || selectedProgramId}
                  onChange={e => setSelectedProgramId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {filteredPrograms.length > 0 ? (
                    filteredPrograms.map(p => (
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
                <div className="grid grid-cols-3 gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 block">Daya Tampung</span>
                    <strong className="text-slate-200">{selectedProgram.quota} Kursi</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Peminat</span>
                    <strong className="text-slate-200">{selectedProgram.applicantCount} Siswa</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Passing Cutoff</span>
                    <strong className="text-indigo-400">{selectedProgram.estimatedCutoff} Poin</strong>
                  </div>
                </div>
              )}

              {/* Score Slider */}
              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-slate-400">
                    Rata-rata Skor IRT Simulasi Anda:
                  </label>
                  <span className="text-xl font-bold font-mono text-cyan-300">
                    {userScore} Poin
                  </span>
                </div>
                <input
                  type="range"
                  min="400"
                  max="850"
                  step="5"
                  value={userScore}
                  onChange={e => setUserScore(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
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
                    ? 'bg-emerald-950/30 border-emerald-500/50 glow-success'
                    : probResult.tier === 'TARGET'
                    ? 'bg-indigo-950/30 border-indigo-500/50 glow-primary'
                    : 'bg-amber-950/30 border-amber-500/50'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        probResult.tier === 'SAFE'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : probResult.tier === 'TARGET'
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {probResult.tier === 'SAFE' && <CheckCircle className="w-3.5 h-3.5" />}
                      Tier: {probResult.tier} CHOICE
                    </span>

                    <h4 className="text-xl font-bold text-[#393E46] mt-2">
                      Peluang Lolos: {(probResult.passProbability * 100).toFixed(1)}%
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 max-w-md">
                      {probResult.tierDescription}
                    </p>
                  </div>

                  <div className="text-right sm:border-l sm:border-slate-800 sm:pl-6 space-y-1 font-mono text-xs">
                    <div className="text-slate-400">
                      Safety Delta:{' '}
                      <strong
                        className={probResult.scoreDelta >= 0 ? 'text-emerald-400' : 'text-red-400'}
                      >
                        {probResult.scoreDelta >= 0 ? `+${probResult.scoreDelta}` : probResult.scoreDelta} Poin
                      </strong>
                    </div>
                    <div className="text-slate-400">
                      Rasio Keketatan: <strong>1 : {probResult.competitionRatio}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Holland RIASEC Psychometric Situational Questionnaire */}
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800">
            <h3 className="font-semibold text-base text-slate-200 mb-1 flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyan-400" /> Kuesioner Minat Bakat RIASEC
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Jawab 6 situasi aktivitas berikut (1 = Sangat Tidak Suka $\rightarrow$ 5 = Sangat Tertarik)
            </p>

            <div className="space-y-4 mb-6">
              {RIASEC_QUESTIONS.map(q => {
                const currentRating = riasecRatings[q.key] || 3;
                return (
                  <div key={q.key} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{q.title}</span>
                      <span className="font-mono text-xs text-cyan-400 font-bold">{currentRating}/5</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{q.scenario}</p>

                    {/* 5-Level Likert Pills */}
                    <div className="grid grid-cols-5 gap-1 pt-1">
                      {[1, 2, 3, 4, 5].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setRiasecRatings(prev => ({ ...prev, [q.key]: val }))}
                          className={`py-1 text-center rounded-lg text-[10px] font-bold transition cursor-pointer ${
                            currentRating === val
                              ? 'bg-cyan-600 text-white shadow-sm ring-1 ring-cyan-400'
                              : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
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

            <button
              onClick={handleEvaluateRiasec}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition flex items-center justify-center gap-2 shadow-md shadow-cyan-600/30 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Analisis Kode Holland & Rekomendasi Jurusan
            </button>

            {/* Results */}
            {riasecResult && (
              <div className="mt-5 p-4 bg-slate-900/90 border border-cyan-500/30 rounded-xl animate-in fade-in space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Kode Holland Dominan:</span>
                  <span className="font-mono text-base font-extrabold text-cyan-300">
                    {riasecResult.primaryCode}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Karakter: {riasecResult.topTraits.join(', ')}
                </div>
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-300 block mb-1.5">
                    Rekomendasi Jurusan PTN:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {riasecResult.suggestedMajors.map(major => (
                      <span
                        key={major}
                        className="px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 text-[10px]"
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
