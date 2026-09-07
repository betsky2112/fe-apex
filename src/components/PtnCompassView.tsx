'use client';

import React, { useState, useEffect } from 'react';
import { Compass, GraduationCap, TrendingUp, AlertCircle, CheckCircle, Award, Sparkles, Brain } from 'lucide-react';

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

export const PtnCompassView: React.FC = () => {
  const [programs, setPrograms] = useState<PTNProgram[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>('ptn-001');
  const [userScore, setUserScore] = useState<number>(685);
  const [probResult, setProbResult] = useState<ProbabilityResult | null>(null);

  // RIASEC Assessment States
  const [riasec, setRiasec] = useState({
    realistic: 45,
    investigative: 85,
    artistic: 40,
    social: 60,
    enterprising: 75,
    conventional: 55,
  });
  const [riasecResult, setRiasecResult] = useState<{
    primaryCode: string;
    topTraits: string[];
    suggestedMajors: string[];
  } | null>(null);

  // 1. Fetch PTN Programs
  useEffect(() => {
    async function fetchPrograms() {
      try {
        const res = await fetch('http://localhost:4000/api/ptn/programs');
        if (res.ok) {
          const data = await res.json();
          setPrograms(data.programs || []);
        }
      } catch (err) {
        console.warn('Backend unavailable for PTN programs.');
      }
    }
    fetchPrograms();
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
      } catch (err) {
        console.warn('Backend unavailable for probability calculation.');
      }
    }
    calculate();
  }, [selectedProgramId, userScore]);

  // 3. Evaluate RIASEC Holland Assessment
  const handleEvaluateRiasec = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/ptn/riasec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(riasec),
      });
      if (res.ok) {
        const data = await res.json();
        setRiasecResult(data.result);
      }
    } catch (err) {
      alert('Gagal mengevaluasi psikometrik.');
    }
  };

  const selectedProgram = programs.find(p => p.id === selectedProgramId);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-white">Kompas Strategis PTN & Prediksi Penerimaan</h2>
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
            <h3 className="font-semibold text-base text-slate-200 mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" /> Kalibrasi Target Program Studi
            </h3>

            {/* University & Program Selector */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Pilih Program Studi PTN Impian:
                </label>
                <select
                  value={selectedProgramId}
                  onChange={e => setSelectedProgramId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {programs.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.universityName} — {p.programName} ({p.category}) [Cutoff: {p.estimatedCutoff}]
                    </option>
                  ))}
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

                    <h4 className="text-xl font-bold text-white mt-2">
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

        {/* Right Col: Holland RIASEC Psychometric Mini-Survey */}
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800">
            <h3 className="font-semibold text-base text-slate-200 mb-1 flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyan-400" /> Profil Minat Bakat RIASEC
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Uji preferensi karir untuk mendapatkan kesesuaian jurusan PTN
            </p>

            <div className="space-y-3.5 mb-6">
              {[
                { key: 'realistic', label: 'Realistic (Teknik, Praktikal)' },
                { key: 'investigative', label: 'Investigative (Sains, Riset, Logika)' },
                { key: 'artistic', label: 'Artistic (Kreatif, Desain, Bahasa)' },
                { key: 'social', label: 'Social (Pendidikan, Pelayanan, Medis)' },
                { key: 'enterprising', label: 'Enterprising (Bisnis, Manajemen)' },
                { key: 'conventional', label: 'Conventional (Data, Akuntansi)' },
              ].map(item => (
                <div key={item.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{item.label}</span>
                    <span className="font-mono text-indigo-400">
                      {(riasec as any)[item.key]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={(riasec as any)[item.key]}
                    onChange={e =>
                      setRiasec(prev => ({
                        ...prev,
                        [item.key]: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full accent-cyan-500 h-1.5"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={handleEvaluateRiasec}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition flex items-center justify-center gap-2 shadow-md shadow-cyan-600/30"
            >
              <Sparkles className="w-4 h-4" /> Analisis Kode Holland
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
