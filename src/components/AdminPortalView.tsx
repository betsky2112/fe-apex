'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  UploadCloud,
  Users,
  Database,
  BarChart3,
  FileJson,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Award,
  BookOpen,
  BrainCircuit,
  GraduationCap,
  Eye,
  TrendingUp,
  Clock,
  Zap,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminStats {
  totalQuestions: number;
  totalPtnPrograms: number;
  totalUsers: number;
  totalActiveSessions: number;
  subtestBreakdown: Record<string, number>;
  databaseStatus: string;
}

interface SiblingMonitoringData {
  student: {
    id: string;
    fullName: string;
    email: string;
    targetUniversity: string;
    targetMajor: string;
  };
  monitoring: {
    totalSimulationsTaken: number;
    completedSessions: number;
    latestSession: {
      sessionId: string;
      startedAt: string;
      isCompleted: boolean;
      totalQuestions: number;
      result: {
        totalIrtScore: number;
        theta: number;
        accuracy: number;
        metacognition?: {
          calibrationScore: number;
          calibrationLevel: string;
          fatalBlindspots: any[];
          luckyGuesses: any[];
        };
        pacing?: {
          pacingScore: number;
          averageTimeSec: number;
        };
      } | null;
    } | null;
    errorVaultSummary: {
      totalCardsEnqueued: number;
      fatalBlindspotsCount: number;
      luckyGuessesCount: number;
      fatalBlindspotsList: {
        questionId: string;
        subtest: string;
        topic: string;
        errorCategory: string;
        stability: number;
        difficulty: number;
      }[];
      luckyGuessesList: {
        questionId: string;
        subtest: string;
        topic: string;
      }[];
    };
  };
}

export const AdminPortalView: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'monitoring' | 'bank_soal' | 'ptn_quota' | 'stats'>('monitoring');

  // Stats & Monitoring State
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [siblingData, setSiblingData] = useState<SiblingMonitoringData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Bulk Questions Ingestion State
  const [jsonQuestionsInput, setJsonQuestionsInput] = useState<string>('');
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
    insertedCount?: number;
  }>({ type: 'idle', message: '' });

  // PTN Ingestion State
  const [jsonPtnInput, setJsonPtnInput] = useState<string>('');
  const [ptnUploadStatus, setPtnUploadStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
    insertedCount?: number;
  }>({ type: 'idle', message: '' });

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, monitoringRes] = await Promise.all([
        fetch('http://localhost:4000/api/admin/stats').catch(() => null),
        fetch('http://localhost:4000/api/admin/sibling-monitoring').catch(() => null),
      ]);

      if (statsRes && statsRes.ok) {
        const statsJson = await statsRes.json();
        setStats(statsJson.stats);
      }

      if (monitoringRes && monitoringRes.ok) {
        const monitoringJson = await monitoringRes.json();
        setSiblingData(monitoringJson);
      }
    } catch (err) {
      console.error('Failed to load admin portal data', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Sample Template Loader for Questions
  const loadSampleQuestionsJson = () => {
    const template = [
      {
        subtest: "PENALARAN_MATEMATIKA",
        topic: "Aljabar & Kalkulus Lanjut",
        subtopic: "Optimasi Fungsi Multivariabel",
        questionType: "SINGLE_CHOICE",
        promptHtml: "<p>Sebuah tangki penampung air berkapasitas $V(t) = 3t^2 - 12t + 40$ liter diisi secara kontinu. Laju pengisian minimum tercapai pada detik ke...</p>",
        options: [
          { id: "A", text: "t = 1 detik" },
          { id: "B", text: "t = 2 detik" },
          { id: "C", text: "t = 3 detik" },
          { id: "D", text: "t = 4 detik" },
          { id: "E", text: "t = 5 detik" }
        ],
        correctAnswer: "B",
        difficultyIrtB: 1.25,
        discriminationA: 1.85,
        guessingC: 0.20,
        explanationHtml: "<p>Turunan pertama $V'(t) = 6t - 12 = 0$, diperoleh $t = 2$ detik dengan laju minimum.</p>"
      },
      {
        subtest: "PENALARAN_UMUM",
        topic: "Penalaran Induktif",
        subtopic: "Pola Bilangan Majemuk",
        questionType: "SINGLE_CHOICE",
        promptHtml: "<p>Diberikan barisan bilangan berulang: 4, 9, 19, 39, 79, ... Angka berikutnya adalah...</p>",
        options: [
          { id: "A", text: "149" },
          { id: "B", text: "159" },
          { id: "C", text: "169" },
          { id: "D", text: "179" },
          { id: "E", text: "189" }
        ],
        correctAnswer: "B",
        difficultyIrtB: 0.75,
        discriminationA: 1.45,
        guessingC: 0.20,
        explanationHtml: "<p>Pola barisan: $x_n = 2 x_{n-1} + 1$. Maka $2 \\times 79 + 1 = 159$.</p>"
      }
    ];
    setJsonQuestionsInput(JSON.stringify(template, null, 2));
  };

  // Sample Template Loader for PTN
  const loadSamplePtnJson = () => {
    const template = [
      {
        universityName: "Institut Teknologi Bandung",
        facultyName: "STEI",
        programName: "Teknik Informatika",
        category: "Saintek",
        quota: 120,
        applicantCount: 3850,
        estimatedCutoff: 745
      },
      {
        universityName: "Universitas Indonesia",
        facultyName: "Fakultas Kedokteran",
        programName: "Pendidikan Dokter",
        category: "Saintek",
        quota: 90,
        applicantCount: 4200,
        estimatedCutoff: 760
      },
      {
        universityName: "Universitas Gadjah Mada",
        facultyName: "FISIPOL",
        programName: "Ilmu Komunikasi",
        category: "Soshum",
        quota: 80,
        applicantCount: 2900,
        estimatedCutoff: 685
      }
    ];
    setJsonPtnInput(JSON.stringify(template, null, 2));
  };

  // Submit Questions Bulk Import
  const handleQuestionsImport = async () => {
    try {
      setUploadStatus({ type: 'loading', message: 'Memvalidasi skema IRT dan menginjeksi ke Bank Soal...' });
      const parsed = JSON.parse(jsonQuestionsInput);

      // Support raw array of questions or wrapper object { questions: [...] }
      const questionsList = Array.isArray(parsed)
        ? parsed
        : (parsed && Array.isArray(parsed.questions) ? parsed.questions : null);

      if (!questionsList || questionsList.length === 0) {
        throw new Error('Payload harus berupa Array JSON atau objek { questions: [...] } dari butir soal.');
      }

      const res = await fetch('http://localhost:4000/api/admin/questions/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: questionsList }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal melakukan impor soal');
      }

      const count = data.importedCount ?? questionsList.length;
      const total = data.totalBankSize ?? 'terbarui';

      setUploadStatus({
        type: 'success',
        message: `Berhasil mengimpor ${count} butir soal ke Bank Soal! Total bank soal kini: ${total} butir.`,
        insertedCount: count,
      });

      fetchData();
    } catch (err: any) {
      setUploadStatus({
        type: 'error',
        message: err.message || 'Format JSON tidak valid atau koneksi backend terputus.',
      });
    }
  };

  // Submit PTN Bulk Import
  const handlePtnImport = async () => {
    try {
      setPtnUploadStatus({ type: 'loading', message: 'Memvalidasi data kuota & menginjeksi ke database...' });
      const parsed = JSON.parse(jsonPtnInput);

      if (!Array.isArray(parsed)) {
        throw new Error('Payload harus berupa Array JSON prodi PTN.');
      }

      const res = await fetch('http://localhost:4000/api/admin/ptn/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ programs: parsed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal melakukan impor data PTN');
      }

      setPtnUploadStatus({
        type: 'success',
        message: `Berhasil mengimpor ${data.importedCount} prodi PTN ke database fisik!`,
        insertedCount: data.importedCount,
      });
    } catch (err: any) {
      setPtnUploadStatus({
        type: 'error',
        message: err.message || 'Format JSON tidak valid atau koneksi backend terputus.',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#EEEEEE] border border-[#929AAB]/35 p-6 sm:p-8 shadow-sm mb-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-700" /> Portal Admin, Kurator & Mentor Pembimbing
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#393E46] tracking-tight">
              Apex Command Center: UTBK 2027 Pipeline
            </h1>
            <p className="text-[#393E46]/80 text-sm mt-1 max-w-2xl leading-relaxed">
              Pusat kendali ingestion bank soal berstandar IRT 3-Parameter, pemantauan kurva belajar adik secara real-time, dan mitigasi <strong>Fatal Blindspots</strong> melalui FSRS Cognitive Vault.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
              Refresh Data
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
          <button
            onClick={() => setActiveTab('monitoring')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
              activeTab === 'monitoring'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Users className="w-4 h-4" /> Monitoring Hasil Belajar Adik
          </button>
          <button
            onClick={() => setActiveTab('bank_soal')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
              activeTab === 'bank_soal'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <UploadCloud className="w-4 h-4" /> Ingesti Massal Bank Soal (Ribuan Soal)
          </button>
          <button
            onClick={() => setActiveTab('ptn_quota')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
              activeTab === 'ptn_quota'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <GraduationCap className="w-4 h-4" /> Data Kuota & Passing Grade PTN
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
              activeTab === 'stats'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Database className="w-4 h-4" /> Status Server & Database
          </button>
        </div>
      </div>

      {/* TAB 1: SIBLING MONITORING (Hasil Belajar Adik Nathan) */}
      {activeTab === 'monitoring' && (
        <div className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Siswa Terpantau</span>
              <div className="text-xl font-bold text-slate-100 mt-1 truncate">
                {siblingData?.student.fullName || 'Adik Nathan (Pejuang PTN)'}
              </div>
              <span className="text-[11px] text-slate-400">{siblingData?.student.email || 'pejuang@apexsnbt.id'}</span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Simulasi Selesai</span>
              <div className="text-2xl font-extrabold text-indigo-400 mt-0.5">
                {siblingData?.monitoring.completedSessions || 0} Sesi
              </div>
              <span className="text-[11px] text-emerald-400 font-medium">
                Total Dikerjakan: {siblingData?.monitoring.totalSimulationsTaken || 0}
              </span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Skor IRT Sesi Terakhir</span>
              <div className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400 mt-0.5">
                {siblingData?.monitoring.latestSession?.result?.totalIrtScore || 685}
              </div>
              <span className="text-[11px] text-slate-400">
                Akurasi: {siblingData?.monitoring.latestSession?.result?.accuracy || 75}%
              </span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Fatal Blindspot Terdeteksi</span>
              <div className="text-2xl font-extrabold text-rose-400 mt-0.5">
                {siblingData?.monitoring.errorVaultSummary.fatalBlindspotsCount || 0} Soal
              </div>
              <span className="text-[11px] text-rose-400/80">Salah padahal 100% Yakin</span>
            </div>
          </div>

          {/* Fatal Blindspot Alert Box (Prioritas Intervensi Kakak) */}
          <div className="bg-slate-900/80 border border-rose-500/30 rounded-3xl p-6 relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-500/20 text-rose-400 rounded-2xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-100">
                    Radar Fatal Blindspot (Ilusi Penguasaan Konsep Adik)
                  </h3>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 font-mono">
                    Intervensi Kakak Prioritas Tinggi
                  </span>
                </div>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                  Daftar butir soal di mana adik Nathan menjawab <strong>salah</strong> namun memilih tingkat keyakinan <strong>100% Yakin</strong>. Di UTBK nyata, fenomena ini mengakibatkan kehilangan skor IRT drastis. Butir ini otomatis dialihkan ke FSRS Buku Dosa dengan prioritas drill H+1.
                </p>

                {siblingData?.monitoring.errorVaultSummary.fatalBlindspotsList && siblingData.monitoring.errorVaultSummary.fatalBlindspotsList.length > 0 ? (
                  <div className="mt-4 space-y-2.5">
                    {siblingData.monitoring.errorVaultSummary.fatalBlindspotsList.map((fb, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-950/60 border border-rose-500/20 rounded-xl p-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-mono text-xs flex items-center justify-center font-bold">
                            {idx + 1}
                          </span>
                          <div>
                            <div className="font-semibold text-sm text-slate-200">
                              {fb.subtest ? fb.subtest.replace(/_/g, ' ') : 'Subtes UTBK'}
                            </div>
                            <div className="text-xs text-slate-400">
                              Topik: <span className="text-indigo-300">{fb.topic || 'General'}</span> • Kategori Kesalahan: {fb.errorCategory}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-rose-400 block">
                            FSRS Drill H+1 Enqueued
                          </span>
                          <span className="text-[10px] text-slate-400">Stabilitas: {fb.stability}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    Bagus sekali! Belum terdeteksi adanya Fatal Blindspot pada sesi pengerjaan terkini.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sibling Recent Sessions History */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" /> Sesi CBT Terkini Adik Nathan
            </h3>

            {siblingData?.monitoring.latestSession ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Session ID</th>
                      <th className="py-3 px-4">Waktu Mulai</th>
                      <th className="py-3 px-4">Skor IRT</th>
                      <th className="py-3 px-4">Akurasi</th>
                      <th className="py-3 px-4">Kemampuan (θ)</th>
                      <th className="py-3 px-4">Metakognisi</th>
                      <th className="py-3 px-4">Pacing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    <tr className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4 text-xs font-mono text-slate-400">
                        {siblingData.monitoring.latestSession.sessionId.substring(0, 16)}...
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-slate-400">
                        {new Date(siblingData.monitoring.latestSession.startedAt).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-indigo-400 font-mono">
                        {siblingData.monitoring.latestSession.result?.totalIrtScore || '-'}
                      </td>
                      <td className="py-3 px-4 text-emerald-400 font-bold font-mono">
                        {siblingData.monitoring.latestSession.result?.accuracy || 0}%
                      </td>
                      <td className="py-3 px-4 font-mono text-cyan-300">
                        {siblingData.monitoring.latestSession.result?.theta !== undefined
                          ? (siblingData.monitoring.latestSession.result.theta > 0
                            ? `+${siblingData.monitoring.latestSession.result.theta}`
                            : siblingData.monitoring.latestSession.result.theta)
                          : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                          {siblingData.monitoring.latestSession.result?.metacognition?.calibrationLevel || 'CALIBRATED'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-indigo-300">
                        {siblingData.monitoring.latestSession.result?.pacing?.pacingScore || 85}/100
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-400 py-4 text-center">
                Belum ada data sesi simulasi CBT yang tercatat untuk akun adik. Silakan minta adik menjalankan simulasi di tab CBT Exam.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BULK QUESTIONS INGESTION */}
      {activeTab === 'bank_soal' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <UploadCloud className="w-5 h-5 text-indigo-400" /> Upload Ribuan Bank Soal ke PostgreSQL
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Format JSON massal dengan kalkulasi parameter IRT 3PL ($a, b, c$), formula LaTeX, dan pembahasan.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={loadSampleQuestionsJson}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition"
                >
                  Muat Contoh Format Soal
                </button>
              </div>
            </div>

            {/* Ingestion Textarea */}
            <div className="space-y-3">
              <textarea
                value={jsonQuestionsInput}
                onChange={(e) => setJsonQuestionsInput(e.target.value)}
                placeholder="Paste array JSON bank soal di sini... (contoh: [{ subtest: 'PENALARAN_MATEMATIKA', ... }])"
                rows={12}
                className="w-full rounded-2xl bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-indigo-200 focus:outline-none focus:border-indigo-500 transition resize-y"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-400">
                  Didukung oleh Zod Schema & PostgreSQL Transaction Rollback (Atomic Safe Ingestion).
                </div>

                <button
                  onClick={handleQuestionsImport}
                  disabled={!jsonQuestionsInput.trim() || uploadStatus.type === 'loading'}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                >
                  {uploadStatus.type === 'loading' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                  Injeksi ke PostgreSQL Fisik
                </button>
              </div>

              {/* Status Message */}
              {uploadStatus.type !== 'idle' && (
                <div
                  className={`p-4 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                    uploadStatus.type === 'success'
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                      : uploadStatus.type === 'error'
                      ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                      : 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-300'
                  }`}
                >
                  {uploadStatus.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  {uploadStatus.type === 'error' && <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                  {uploadStatus.type === 'loading' && <RefreshCw className="w-4 h-4 shrink-0 mt-0.5 animate-spin" />}
                  <span>{uploadStatus.message}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PTN QUOTA & PASSING GRADE */}
      {activeTab === 'ptn_quota' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-400" /> Ingesti Data Kuota & Keketatan PTN Resmi
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Basis data kuota daya tampung SNBT, passing grade IRT historis, dan rasio keketatan persaingan.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={loadSamplePtnJson}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition"
                >
                  Muat Contoh Format PTN
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <textarea
                value={jsonPtnInput}
                onChange={(e) => setJsonPtnInput(e.target.value)}
                placeholder="Paste array JSON prodi PTN di sini..."
                rows={12}
                className="w-full rounded-2xl bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500 transition resize-y"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-400">
                  Data ini dipakai oleh engine Rekomendasi PTN & Radar Penerimaan Otomatis.
                </div>

                <button
                  onClick={handlePtnImport}
                  disabled={!jsonPtnInput.trim() || ptnUploadStatus.type === 'loading'}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-sm transition shadow-lg shadow-cyan-600/30 disabled:opacity-50"
                >
                  {ptnUploadStatus.type === 'loading' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                  Simpan Data Kuota PTN
                </button>
              </div>

              {ptnUploadStatus.type !== 'idle' && (
                <div
                  className={`p-4 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                    ptnUploadStatus.type === 'success'
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                      : ptnUploadStatus.type === 'error'
                      ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                      : 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-300'
                  }`}
                >
                  {ptnUploadStatus.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  {ptnUploadStatus.type === 'error' && <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                  {ptnUploadStatus.type === 'loading' && <RefreshCw className="w-4 h-4 shrink-0 mt-0.5 animate-spin" />}
                  <span>{ptnUploadStatus.message}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DATABASE & SERVER HEALTH */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Status Database</span>
              <div className="text-lg font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                {stats?.databaseStatus === 'CONNECTED' ? 'PostgreSQL 14.5 (Fisik)' : 'Prisma Connected'}
              </div>
              <span className="text-[11px] text-slate-400">Laragon Localhost:5432</span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Total Soal Aktif</span>
              <div className="text-2xl font-extrabold text-indigo-400 mt-0.5">
                {stats?.totalQuestions || 0} Butir
              </div>
              <span className="text-[11px] text-slate-400">7 Subtes Resmi UTBK</span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Total Akun Terdaftar</span>
              <div className="text-2xl font-extrabold text-cyan-400 mt-0.5">
                {stats?.totalUsers || 0} User
              </div>
              <span className="text-[11px] text-slate-400">Adik & Kakak (Admin)</span>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
              <span className="text-xs text-slate-400 block font-medium">Sesi Ujian Selesai / Aktif</span>
              <div className="text-2xl font-extrabold text-amber-400 mt-0.5">
                {stats?.totalActiveSessions || 0} Sesi
              </div>
              <span className="text-[11px] text-slate-400">Session Log Engine</span>
            </div>
          </div>

          {/* Subtests Distribution */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-base font-bold text-slate-200 mb-4">
              Sebaran Butir Bank Soal per 7 Subtes UTBK:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stats?.subtestBreakdown &&
                Object.entries(stats.subtestBreakdown).map(([subtest, count]) => (
                  <div
                    key={subtest}
                    className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <span className="text-xs font-semibold text-slate-300 block">
                        {subtest.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400">Parameter IRT 3PL Terkalibrasi</span>
                    </div>
                    <span className="font-mono font-bold text-sm text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                      {count} Soal
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
