'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert,
  UploadCloud,
  Users,
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  GraduationCap,
  TrendingUp,
} from 'lucide-react';
import { apiClient, ApiError } from '../lib/api';

interface AdminStats {
  totalQuestions: number;
  totalPtnPrograms: number;
  totalUsers: number;
  totalActiveSessions: number;
  subtestBreakdown: Record<string, number>;
  databaseStatus: string;
  databaseProvider?: string;
}

interface StudentListItem {
  id: string;
  fullName: string;
  email: string;
  tier: string;
  targetUniversity: string;
  targetMajor: string;
  sessionsCount: number;
  vaultCount: number;
}

interface SessionItem {
  sessionId: string;
  packageCode?: string;
  examMode?: string;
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
      fatalBlindspots: unknown[];
      luckyGuesses: unknown[];
    } | null;
    pacing?: {
      pacingScore: number;
      averageTimeSec: number;
    } | null;
  } | null;
}

interface StudentsMonitoringResponse {
  success: boolean;
  students: StudentListItem[];
  selectedStudent: {
    id: string;
    fullName: string;
    email: string;
    tier: string;
    targetUniversity: string;
    targetMajor: string;
  } | null;
  monitoring: {
    totalSimulationsTaken: number;
    completedSessions: number;
    recentSessions: SessionItem[];
    latestSession: SessionItem | null;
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
  const [activeTab, setActiveTab] = useState<'monitoring' | 'bank_soal' | 'ptn_quota' | 'stats'>(
    'monitoring'
  );

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [monitoringData, setMonitoringData] = useState<StudentsMonitoringResponse | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [jsonQuestionsInput, setJsonQuestionsInput] = useState<string>('');
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const [jsonPtnInput, setJsonPtnInput] = useState<string>('');
  const [ptnUploadStatus, setPtnUploadStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const fetchData = useCallback(async (studentIdOverride?: string) => {
    try {
      setLoading(true);
      setLoadError(null);
      const targetStudent = studentIdOverride ?? selectedStudentId;
      const [statsJson, monitoringJson] = await Promise.all([
        apiClient<{ success: boolean; stats: AdminStats }>('/api/admin/stats'),
        apiClient<StudentsMonitoringResponse>('/api/admin/students', {
          params: targetStudent ? { studentId: targetStudent } : undefined,
        }),
      ]);

      setStats(statsJson.stats);
      setMonitoringData(monitoringJson);
      if (monitoringJson.selectedStudent?.id && !targetStudent) {
        setSelectedStudentId(monitoringJson.selectedStudent.id);
      }
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data Portal Admin. Pastikan akun Anda berstatus ADMIN.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedStudentId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleRefresh = () => {
    setRefreshing(true);
    void fetchData();
  };

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    void fetchData(id);
  };

  const loadSampleQuestionsJson = () => {
    const template = [
      {
        subtest: 'PENALARAN_MATEMATIKA',
        topic: 'Aljabar & Kalkulus Lanjut',
        subtopic: 'Optimasi Fungsi Multivariabel',
        questionType: 'SINGLE_CHOICE',
        promptHtml:
          '<p>Sebuah tangki penampung air berkapasitas $V(t) = 3t^2 - 12t + 40$ liter diisi secara kontinu. Laju pengisian minimum tercapai pada detik ke...</p>',
        options: [
          { id: 'A', text: 't = 1 detik' },
          { id: 'B', text: 't = 2 detik' },
          { id: 'C', text: 't = 3 detik' },
          { id: 'D', text: 't = 4 detik' },
          { id: 'E', text: 't = 5 detik' },
        ],
        correctAnswer: 'B',
        difficultyIrtB: 1.25,
        discriminationA: 1.85,
        guessingC: 0.2,
        explanationHtml:
          "<p>Turunan pertama $V'(t) = 6t - 12 = 0$, diperoleh $t = 2$ detik dengan laju minimum.</p>",
      },
    ];
    setJsonQuestionsInput(JSON.stringify(template, null, 2));
  };

  const loadSamplePtnJson = () => {
    const template = [
      {
        universityName: 'Institut Teknologi Bandung',
        facultyName: 'STEI',
        programName: 'Teknik Informatika',
        category: 'Saintek',
        quota: 120,
        applicantCount: 3850,
        estimatedCutoff: 745,
      },
      {
        universityName: 'Universitas Indonesia',
        facultyName: 'Fakultas Kedokteran',
        programName: 'Pendidikan Dokter',
        category: 'Saintek',
        quota: 90,
        applicantCount: 4200,
        estimatedCutoff: 760,
      },
    ];
    setJsonPtnInput(JSON.stringify(template, null, 2));
  };

  const handleQuestionsImport = async () => {
    try {
      setUploadStatus({
        type: 'loading',
        message: 'Memvalidasi skema IRT dan menginjeksi ke Bank Soal...',
      });
      const parsed: unknown = JSON.parse(jsonQuestionsInput);
      const questionsList = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && 'questions' in parsed && Array.isArray((parsed as { questions: unknown[] }).questions)
        ? (parsed as { questions: unknown[] }).questions
        : null;

      if (!questionsList || questionsList.length === 0) {
        throw new Error(
          'Payload harus berupa Array JSON atau objek { questions: [...] } dari butir soal.'
        );
      }

      const data = await apiClient<{
        success: boolean;
        importedCount: number;
        totalBankSize: number;
      }>('/api/admin/questions/bulk-import', {
        method: 'POST',
        body: JSON.stringify({ questions: questionsList }),
      });

      setUploadStatus({
        type: 'success',
        message: `Berhasil mengimpor ${data.importedCount} butir soal ke Supabase! Total bank soal kini: ${data.totalBankSize} butir.`,
      });
      void fetchData();
    } catch (err) {
      setUploadStatus({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Format JSON tidak valid atau gagal mengimpor soal.',
      });
    }
  };

  const handlePtnImport = async () => {
    try {
      setPtnUploadStatus({
        type: 'loading',
        message: 'Memvalidasi data kuota & menginjeksi ke Supabase...',
      });
      const parsed: unknown = JSON.parse(jsonPtnInput);

      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('Payload harus berupa Array JSON prodi PTN.');
      }

      const data = await apiClient<{
        success: boolean;
        importedCount: number;
        totalPtnCount: number;
      }>('/api/admin/ptn/bulk-import', {
        method: 'POST',
        body: JSON.stringify({ programs: parsed }),
      });

      setPtnUploadStatus({
        type: 'success',
        message: `Berhasil mengimpor ${data.importedCount} prodi PTN ke Supabase! Total prodi: ${data.totalPtnCount}.`,
      });
      void fetchData();
    } catch (err) {
      setPtnUploadStatus({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Format JSON tidak valid atau gagal mengimpor data PTN.',
      });
    }
  };

  const latestCompleted = monitoringData?.monitoring.recentSessions.find((s) => s.isCompleted) || null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#EEEEEE] border border-[#929AAB]/35 p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-700" /> Portal Admin, Kurator &amp; Mentor Pembimbing
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#393E46] tracking-tight">
              Apex Command Center: UTBK 2027 Pipeline
            </h1>
            <p className="text-[#393E46]/80 text-sm mt-1 max-w-2xl leading-relaxed">
              Pusat kendali ingestion bank soal IRT 3-Parameter, pemantauan kurva belajar seluruh siswa secara real-time, dan mitigasi <strong>Fatal Blindspots</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#393E46] hover:bg-[#25292E] text-white text-sm font-medium transition shadow-sm cursor-pointer self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#929AAB]/30 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('monitoring')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
              activeTab === 'monitoring'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-[#393E46] hover:bg-white/70'
            }`}
          >
            <Users className="w-4 h-4" /> Monitoring Siswa
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bank_soal')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
              activeTab === 'bank_soal'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-[#393E46] hover:bg-white/70'
            }`}
          >
            <UploadCloud className="w-4 h-4" /> Ingesti Massal Bank Soal
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ptn_quota')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
              activeTab === 'ptn_quota'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-[#393E46] hover:bg-white/70'
            }`}
          >
            <GraduationCap className="w-4 h-4" /> Data Kuota &amp; Cutoff PTN
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-[#393E46] hover:bg-white/70'
            }`}
          >
            <Database className="w-4 h-4" /> Status Server &amp; Database
          </button>
        </div>
      </div>

      {loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {loading && !stats ? (
        <div className="py-12 text-center text-sm text-[#7A8290]">
          Memuat data Portal Admin dari Supabase...
        </div>
      ) : null}

      {/* TAB 1: STUDENT MONITORING */}
      {activeTab === 'monitoring' && monitoringData && (
        <div className="space-y-6">
          {/* Student Selector */}
          <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="text-xs font-semibold text-[#393E46]">
              Pilih Siswa Terdaftar ({monitoringData.students.length} akun):
            </div>
            <select
              value={selectedStudentId}
              onChange={(e) => handleSelectStudent(e.target.value)}
              className="bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#393E46] min-w-[260px]"
            >
              {monitoringData.students.length > 0 ? (
                monitoringData.students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.fullName} ({st.email}) — {st.sessionsCount} sesi
                  </option>
                ))
              ) : (
                <option value="">Belum ada siswa terdaftar</option>
              )}
            </select>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">Siswa Terpantau</span>
              <div className="text-lg font-bold text-[#393E46] mt-1 truncate">
                {monitoringData.selectedStudent?.fullName || '—'}
              </div>
              <span className="text-[11px] text-[#7A8290] truncate block">
                {monitoringData.selectedStudent?.email || 'Tidak ada akun siswa'}
              </span>
            </div>

            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">Simulasi Selesai</span>
              <div className="text-2xl font-extrabold text-indigo-700 mt-0.5">
                {monitoringData.monitoring.completedSessions} Sesi
              </div>
              <span className="text-[11px] text-emerald-700 font-medium">
                Total Dibuat: {monitoringData.monitoring.totalSimulationsTaken}
              </span>
            </div>

            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">Skor IRT Terakhir</span>
              <div className="text-2xl font-extrabold text-indigo-700 mt-0.5">
                {latestCompleted?.result?.totalIrtScore ?? '—'}
              </div>
              <span className="text-[11px] text-[#7A8290]">
                Akurasi:{' '}
                {latestCompleted?.result?.accuracy !== undefined
                  ? `${latestCompleted.result.accuracy}%`
                  : 'Belum ada tes selesai'}
              </span>
            </div>

            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">
                Fatal Blindspot Terdeteksi
              </span>
              <div className="text-2xl font-extrabold text-rose-600 mt-0.5">
                {monitoringData.monitoring.errorVaultSummary.fatalBlindspotsCount} Soal
              </div>
              <span className="text-[11px] text-rose-700">Salah padahal 100% Yakin</span>
            </div>
          </div>

          {/* Fatal Blindspot Alert Box */}
          <div className="bg-white border border-rose-300 rounded-3xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-100 text-rose-700 rounded-2xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#393E46]">
                    Radar Fatal Blindspot (Ilusi Penguasaan Konsep)
                  </h3>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-mono">
                    Intervensi Mentor Prioritas Tinggi
                  </span>
                </div>
                <p className="text-sm text-[#7A8290] mt-1 leading-relaxed">
                  Daftar butir soal di mana siswa menjawab <strong>salah</strong> namun memilih tingkat keyakinan <strong>100% Yakin</strong>.
                </p>

                {monitoringData.monitoring.errorVaultSummary.fatalBlindspotsList.length > 0 ? (
                  <div className="mt-4 space-y-2.5">
                    {monitoringData.monitoring.errorVaultSummary.fatalBlindspotsList.map(
                      (fb, idx) => (
                        <div
                          key={`${fb.questionId}-${idx}`}
                          className="bg-[#F7F7F7] border border-rose-200 rounded-xl p-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-mono text-xs flex items-center justify-center font-bold">
                              {idx + 1}
                            </span>
                            <div>
                              <div className="font-semibold text-sm text-[#393E46]">
                                {fb.subtest.replace(/_/g, ' ')}
                              </div>
                              <div className="text-xs text-[#7A8290]">
                                Topik: <span className="text-indigo-700">{fb.topic}</span> • Kategori:{' '}
                                {fb.errorCategory}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-rose-700 block">
                              FSRS Drill H+1
                            </span>
                            <span className="text-[10px] text-[#7A8290]">
                              Stabilitas: {fb.stability}d
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Belum terdeteksi Fatal Blindspot pada kartu Buku Dosa siswa ini.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Student Recent Sessions History */}
          <div className="bg-white border border-[#929AAB]/30 rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#393E46] mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" /> Riwayat Sesi CBT Siswa
            </h3>

            {monitoringData.monitoring.recentSessions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-[#393E46]">
                  <thead className="bg-[#EEEEEE] text-xs uppercase text-[#7A8290] font-mono border-b border-[#929AAB]/30">
                    <tr>
                      <th className="py-3 px-4">Paket</th>
                      <th className="py-3 px-4">Waktu Mulai</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Skor IRT</th>
                      <th className="py-3 px-4">Akurasi</th>
                      <th className="py-3 px-4">θ</th>
                      <th className="py-3 px-4">Metakognisi</th>
                      <th className="py-3 px-4">Pacing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#929AAB]/20">
                    {monitoringData.monitoring.recentSessions.map((sess) => (
                      <tr key={sess.sessionId} className="hover:bg-[#F7F7F7] transition">
                        <td className="py-3 px-4 text-xs font-mono text-[#393E46]">
                          {sess.packageCode || sess.sessionId.substring(0, 14)}
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-[#7A8290]">
                          {new Date(sess.startedAt).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              sess.isCompleted
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {sess.isCompleted ? 'Selesai' : 'Berjalan'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-extrabold text-indigo-700 font-mono">
                          {sess.result?.totalIrtScore ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-emerald-700 font-bold font-mono">
                          {sess.result ? `${sess.result.accuracy}%` : '—'}
                        </td>
                        <td className="py-3 px-4 font-mono text-cyan-700">
                          {sess.result?.theta !== undefined
                            ? sess.result.theta > 0
                              ? `+${sess.result.theta}`
                              : sess.result.theta
                            : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#EEEEEE] border border-[#929AAB]/30 text-[#393E46] font-mono">
                            {sess.result?.metacognition?.calibrationLevel ?? '—'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-indigo-700">
                          {sess.result?.pacing?.pacingScore !== undefined
                            ? `${sess.result.pacing.pacingScore}/100`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-[#7A8290] py-4 text-center">
                Belum ada riwayat sesi simulasi CBT untuk siswa ini.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BULK QUESTIONS INGESTION */}
      {activeTab === 'bank_soal' && (
        <div className="bg-white border border-[#929AAB]/30 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#393E46] flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-indigo-600" /> Upload Bank Soal ke Supabase PostgreSQL
              </h3>
              <p className="text-xs text-[#7A8290] mt-0.5">
                Format JSON massal dengan parameter IRT 3PL (a, b, c), formula LaTeX, dan pembahasan.
              </p>
            </div>

            <button
              type="button"
              onClick={loadSampleQuestionsJson}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] text-indigo-700 border border-[#929AAB]/30 transition cursor-pointer"
            >
              Muat Contoh Format Soal
            </button>
          </div>

          <textarea
            value={jsonQuestionsInput}
            onChange={(e) => setJsonQuestionsInput(e.target.value)}
            placeholder="Paste array JSON bank soal di sini..."
            rows={12}
            className="w-full rounded-2xl bg-[#F7F7F7] border border-[#929AAB]/40 p-4 text-xs font-mono text-[#393E46] focus:outline-none focus:border-indigo-500 transition resize-y"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs text-[#7A8290]">
              Didukung validasi Zod Schema &amp; Prisma Transaction Atomic Upsert.
            </span>

            <button
              type="button"
              onClick={() => void handleQuestionsImport()}
              disabled={!jsonQuestionsInput.trim() || uploadStatus.type === 'loading'}
              className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {uploadStatus.type === 'loading' ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <UploadCloud className="w-4 h-4" />
              )}
              <span>Injeksi ke Supabase</span>
            </button>
          </div>

          {uploadStatus.type !== 'idle' && (
            <div
              className={`p-4 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                uploadStatus.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                  : uploadStatus.type === 'error'
                  ? 'bg-rose-50 border border-rose-300 text-rose-800'
                  : 'bg-indigo-50 border border-indigo-300 text-indigo-800'
              }`}
            >
              <span>{uploadStatus.message}</span>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PTN QUOTA & CUTOFF */}
      {activeTab === 'ptn_quota' && (
        <div className="bg-white border border-[#929AAB]/30 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#393E46] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600" /> Ingesti Data Kuota &amp; Keketatan PTN
              </h3>
              <p className="text-xs text-[#7A8290] mt-0.5">
                Basis data kuota daya tampung SNBT, passing grade IRT historis, dan rasio keketatan.
              </p>
            </div>

            <button
              type="button"
              onClick={loadSamplePtnJson}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] text-indigo-700 border border-[#929AAB]/30 transition cursor-pointer"
            >
              Muat Contoh Format PTN
            </button>
          </div>

          <textarea
            value={jsonPtnInput}
            onChange={(e) => setJsonPtnInput(e.target.value)}
            placeholder="Paste array JSON prodi PTN di sini..."
            rows={12}
            className="w-full rounded-2xl bg-[#F7F7F7] border border-[#929AAB]/40 p-4 text-xs font-mono text-[#393E46] focus:outline-none focus:border-cyan-600 transition resize-y"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs text-[#7A8290]">
              Data dipakai langsung oleh Kompas PTN &amp; Probabilitas Sigmoid.
            </span>

            <button
              type="button"
              onClick={() => void handlePtnImport()}
              disabled={!jsonPtnInput.trim() || ptnUploadStatus.type === 'loading'}
              className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-semibold text-sm transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {ptnUploadStatus.type === 'loading' ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <UploadCloud className="w-4 h-4" />
              )}
              <span>Simpan Data Kuota PTN</span>
            </button>
          </div>

          {ptnUploadStatus.type !== 'idle' && (
            <div
              className={`p-4 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                ptnUploadStatus.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                  : ptnUploadStatus.type === 'error'
                  ? 'bg-rose-50 border border-rose-300 text-rose-800'
                  : 'bg-cyan-50 border border-cyan-300 text-cyan-800'
              }`}
            >
              <span>{ptnUploadStatus.message}</span>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: DATABASE & SERVER HEALTH */}
      {activeTab === 'stats' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">Status Database</span>
              <div className="text-lg font-bold text-emerald-700 mt-1 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{stats.databaseStatus}</span>
              </div>
              <span className="text-[11px] text-[#7A8290]">
                {stats.databaseProvider || 'Supabase PostgreSQL'}
              </span>
            </div>

            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">Total Soal Aktif</span>
              <div className="text-2xl font-extrabold text-indigo-700 mt-0.5">
                {stats.totalQuestions} Butir
              </div>
              <span className="text-[11px] text-[#7A8290]">7 Subtes Resmi UTBK</span>
            </div>

            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">Total Akun Terdaftar</span>
              <div className="text-2xl font-extrabold text-cyan-700 mt-0.5">
                {stats.totalUsers} User
              </div>
              <span className="text-[11px] text-[#7A8290]">Siswa &amp; Mentor</span>
            </div>

            <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-[#7A8290] block font-medium">Total Sesi Ujian</span>
              <div className="text-2xl font-extrabold text-amber-700 mt-0.5">
                {stats.totalActiveSessions} Sesi
              </div>
              <span className="text-[11px] text-[#7A8290]">
                {stats.totalPtnPrograms} Prodi PTN Terdaftar
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#929AAB]/30 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#393E46] mb-4">
              Sebaran Butir Bank Soal per 7 Subtes UTBK:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(stats.subtestBreakdown).map(([subtest, count]) => (
                <div
                  key={subtest}
                  className="p-3.5 bg-[#F7F7F7] border border-[#929AAB]/25 rounded-xl flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold text-[#393E46] block">
                      {subtest.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] text-[#7A8290]">Parameter IRT 3PL Terkalibrasi</span>
                  </div>
                  <span className="font-mono font-bold text-sm text-indigo-700 px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200">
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
