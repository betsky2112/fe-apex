'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Clock,
  HelpCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Send,
  AlertTriangle,
  CheckCircle2,
  CheckCircle,
  RotateCcw,
  Zap,
  Lock,
  Shield,
  UserCheck,
  BarChart3,
  Target,
  Flame,
  Award,
  BookOpen,
  Eye,
  Filter,
  Play,
  ArrowRight,
  Compass,
  Layers,
  FileText,
  Trash2,
} from 'lucide-react';
import { MathRenderer } from './MathRenderer';
import { SocraticModal } from './SocraticModal';
import { useAuth } from '../context/AuthContext';

export interface Question {
  id: string;
  subtest: string;
  topic: string;
  subtopic: string;
  questionType: string;
  promptHtml: string;
  options: { id: string; text: string }[];
  difficultyIrtB: number;
  discriminationA: number;
  guessingC: number;
}

export interface EvaluatedQuestion {
  id: string;
  subtest: string;
  topic: string;
  subtopic: string;
  questionType: string;
  promptHtml: string;
  options: { id: string; text: string }[];
  correctAnswer: string;
  explanationHtml: string;
  difficultyIrtB?: number;
  userResponse: string | null;
  isCorrect: boolean;
  timeSpentSec: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  isFatalBlindspot?: boolean;
  isLuckyGuess?: boolean;
}

interface ExamSummary {
  totalIrtScore: number;
  theta: number;
  standardError: number;
  totalItems: number;
  correctItems: number;
  accuracyPercentage: number;
  subtestBreakdown: Record<string, { score: number; correct: number; total: number; accuracy: number }>;
  vaultItemsEnqueued: number;
  metacognition?: {
    calibrationScore: number;
    calibrationLevel: 'EXCELLENT' | 'OVERCONFIDENT' | 'UNDERCONFIDENT' | 'DEVELOPING';
    fatalBlindspots: { questionId: string; subtest: string; topic: string }[];
    luckyGuesses: { questionId: string; subtest: string; topic: string }[];
    solidMasteryCount: number;
    recognizedGapsCount: number;
  };
  pacing?: {
    averageTimeSec: number;
    rushGuessesCount: number;
    freezeQuestionsCount: number;
    pacingScore: number;
  };
}

const ACTIVE_CBT_STORAGE_KEY = 'apex_active_cbt_session';

export interface CbtExamViewProps {
  onNavigateToVault?: () => void;
}

export const CbtExamView: React.FC<CbtExamViewProps> = ({ onNavigateToVault }) => {
  const { user, openAuthModal, openUpgradeModal } = useAuth();
  const [examPhase, setExamPhase] = useState<'lobby' | 'in_progress' | 'submitted'>('lobby');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, {
    response: string;
    timeSpentSec: number;
    confidence?: 'HIGH' | 'MEDIUM' | 'LOW';
  }>>({});
  const [doubtList, setDoubtList] = useState<Record<string, boolean>>({});
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(195 * 60); // 195 minutes
  const [isSocraticOpen, setIsSocraticOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examResult, setExamResult] = useState<ExamSummary | null>(null);
  const [evaluatedQuestions, setEvaluatedQuestions] = useState<EvaluatedQuestion[]>([]);
  const [showPackageReview, setShowPackageReview] = useState(false);
  const [selectedReviewFilter, setSelectedReviewFilter] = useState<'ALL' | 'WRONG' | 'CORRECT'>('ALL');
  const [activeReviewQuestionForSocratic, setActiveReviewQuestionForSocratic] = useState<any | null>(null);
  const [antiCheatAlert, setAntiCheatAlert] = useState<string | null>(null);
  const [packageCode, setPackageCode] = useState<string>('PAKET-UTBK');
  const [examMode, setExamMode] = useState<'sprint' | 'full'>('sprint');

  // Guardrail Modals & Persistence State
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showExitToLobbyModal, setShowExitToLobbyModal] = useState<boolean>(false);
  const [pendingFormatChange, setPendingFormatChange] = useState<'sprint' | 'full' | null>(null);
  const [hasResumedSession, setHasResumedSession] = useState<boolean>(false);
  const [resumeNotification, setResumeNotification] = useState<string | null>(null);
  const [savedSessionInfo, setSavedSessionInfo] = useState<{
    packageCode: string;
    answeredCount: number;
    totalCount: number;
    remainingSec: number;
    examMode: 'sprint' | 'full';
  } | null>(null);

  // 1. Fetch fresh randomized questions and start session
  const startNewSimulation = useCallback(async (overrideMode?: 'sprint' | 'full') => {
    if (!user) return;
    const activeMode = overrideMode || examMode;
    setExamMode(activeMode);
    setExamResult(null);
    setEvaluatedQuestions([]);
    setShowPackageReview(false);
    setSelectedReviewFilter('ALL');
    setActiveReviewQuestionForSocratic(null);
    setAnswers({});
    setDoubtList({});
    setCurrentIndex(0);
    setSecondsRemaining(activeMode === 'sprint' ? 30 * 60 : 195 * 60);
    setHasResumedSession(false);
    setResumeNotification(null);
    setSavedSessionInfo(null);
    try {
      localStorage.removeItem(ACTIVE_CBT_STORAGE_KEY);
    } catch {}

    try {
      // Fetch fresh, randomized question set from database
      const url = activeMode === 'sprint'
        ? `http://localhost:4000/api/cbt/questions?perSubtest=2&shuffle=true&t=${Date.now()}`
        : `http://localhost:4000/api/cbt/questions?shuffle=true&t=${Date.now()}`;
      const qRes = await fetch(url);
      if (qRes.ok) {
        const qData = await qRes.json();
        const freshQuestions = qData.questions || [];
        setQuestions(freshQuestions);
        if (qData.packageCode) setPackageCode(qData.packageCode);

        // Start session with the exact questions given to this student
        const sRes = await fetch('http://localhost:4000/api/cbt/session/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            durationSeconds: activeMode === 'sprint' ? 30 * 60 : 195 * 60,
            questionIds: freshQuestions.map((q: any) => q.id),
          }),
        });
        if (sRes.ok) {
          const sData = await sRes.json();
          setSessionId(sData.sessionId);
        }
      }
      setExamPhase('in_progress');
    } catch (err) {
      console.warn('Backend unavailable, running in local resilience mode.');
      setExamPhase('in_progress');
    }
  }, [user, examMode]);

  // Initial load: Inspect if an active cached session exists (do NOT auto-start without student intent)
  useEffect(() => {
    if (!user) return;

    try {
      const rawSaved = localStorage.getItem(ACTIVE_CBT_STORAGE_KEY);
      if (rawSaved) {
        const saved = JSON.parse(rawSaved);
        if (saved.userId === user.id && saved.questions && saved.questions.length > 0) {
          const elapsedSec = Math.floor((Date.now() - (saved.savedAt || Date.now())) / 1000);
          const adjustedRemaining = Math.max(0, (saved.secondsRemaining || 0) - elapsedSec);

          if (adjustedRemaining > 10) {
            setSavedSessionInfo({
              packageCode: saved.packageCode || 'PAKET-UTBK',
              answeredCount: Object.keys(saved.answers || {}).length,
              totalCount: saved.questions.length,
              remainingSec: adjustedRemaining,
              examMode: saved.examMode || 'sprint',
            });
            return;
          } else {
            localStorage.removeItem(ACTIVE_CBT_STORAGE_KEY);
          }
        }
      }
    } catch (e) {
      console.warn('Gagal membaca cache sesi lokal', e);
    }
  }, [user]);

  // Restore previously saved session on student request
  const resumeSavedSession = () => {
    try {
      const rawSaved = localStorage.getItem(ACTIVE_CBT_STORAGE_KEY);
      if (rawSaved) {
        const saved = JSON.parse(rawSaved);
        const elapsedSec = Math.floor((Date.now() - (saved.savedAt || Date.now())) / 1000);
        const adjustedRemaining = Math.max(0, (saved.secondsRemaining || 0) - elapsedSec);

        setSessionId(saved.sessionId);
        setPackageCode(saved.packageCode || 'PAKET-UTBK');
        setExamMode(saved.examMode || 'sprint');
        setQuestions(saved.questions);
        setCurrentIndex(saved.currentIndex || 0);
        setAnswers(saved.answers || {});
        setDoubtList(saved.doubtList || {});
        setSecondsRemaining(adjustedRemaining);
        setHasResumedSession(true);
        setResumeNotification(`Sesi simulasi aktif berhasil dipulihkan (${saved.packageCode || 'Paket UTBK'} • ${Object.keys(saved.answers || {}).length} soal tersimpan).`);
        setExamPhase('in_progress');
      }
    } catch (e) {
      console.warn('Gagal melanjutkan sesi', e);
    }
  };

  const discardSavedSession = () => {
    try {
      localStorage.removeItem(ACTIVE_CBT_STORAGE_KEY);
    } catch {}
    setSavedSessionInfo(null);
  };

  // Real-time LocalStorage Auto-Save dengan Debouncing 5 Detik (Mencegah I/O thrashing)
  const flushStateToDisk = useCallback(() => {
    if (!user || !sessionId || questions.length === 0 || examResult || examPhase !== 'in_progress') return;

    try {
      const stateToCache = {
        userId: user.id,
        sessionId,
        packageCode,
        examMode,
        questions,
        currentIndex,
        answers,
        doubtList,
        secondsRemaining,
        savedAt: Date.now(),
      };
      localStorage.setItem(ACTIVE_CBT_STORAGE_KEY, JSON.stringify(stateToCache));
    } catch {
      // Kuota storage aman
    }
  }, [user, sessionId, packageCode, examMode, questions, currentIndex, answers, doubtList, secondsRemaining, examResult, examPhase]);

  // Debounce penulisan ke disk: Hanya tulis maksimal 1x per 5 detik saat siswa beraktivitas
  useEffect(() => {
    if (examResult || examPhase !== 'in_progress') return;

    const debounceTimer = setTimeout(() => {
      flushStateToDisk();
    }, 5000);

    return () => clearTimeout(debounceTimer);
  }, [answers, currentIndex, doubtList, flushStateToDisk, examResult, examPhase]);

  // Event Listener: Paksa penulisan instan sebelum tab ditutup atau disembunyikan
  useEffect(() => {
    const handleImmediateFlush = () => {
      flushStateToDisk();
    };

    window.addEventListener('beforeunload', handleImmediateFlush);
    document.addEventListener('visibilitychange', handleImmediateFlush);
    return () => {
      window.removeEventListener('beforeunload', handleImmediateFlush);
      document.removeEventListener('visibilitychange', handleImmediateFlush);
    };
  }, [flushStateToDisk]);

  // Window beforeunload protection: prevent accidental tab closing during exam
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (sessionId && !examResult && questions.length > 0 && examPhase === 'in_progress') {
        e.preventDefault();
        e.returnValue = 'Sesi ujian Anda sedang berjalan. Yakin ingin menutup halaman?';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [sessionId, examResult, questions.length, examPhase]);

  // 2. CBT Timer & Heartbeat (strictly active only when in_progress, berhenti mutlak di 0)
  useEffect(() => {
    if (examResult || examPhase !== 'in_progress') return;

    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examResult, examPhase]);

  // 3. Strict Auto-Submit Watcher: Ketika detik tepat mencapai 0, langsung kunci UI dan kirimkan jawaban
  useEffect(() => {
    if (
      secondsRemaining === 0 &&
      examPhase === 'in_progress' &&
      !examResult &&
      !isSubmitting &&
      sessionId
    ) {
      executeSubmitExam();
    }
  }, [secondsRemaining, examPhase, examResult, isSubmitting, sessionId]);

  // 3. Anti-Cheat Visibility Detection (PRD Section 4.1.C)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !examResult && examPhase === 'in_progress') {
        setAntiCheatAlert('Peringatan Integritas: Anda terdeteksi berpindah tab! Event dicatat di audit log ujian.');
        // Log telemetry to backend
        if (sessionId) {
          fetch('http://localhost:4000/api/cbt/session/heartbeat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionId,
              telemetryEvent: { eventType: 'TAB_SWITCH' },
            }),
          }).catch(() => {});
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [sessionId, examResult, examPhase]);

  const currentQ = questions[currentIndex];

  // Real-time per-question pacing tracking
  useEffect(() => {
    if (examResult || !currentQ || examPhase !== 'in_progress') return;
    const interval = setInterval(() => {
      setAnswers(prev => {
        const existing = prev[currentQ.id];
        return {
          ...prev,
          [currentQ.id]: {
            response: existing?.response || '',
            timeSpentSec: (existing?.timeSpentSec || 0) + 1,
            confidence: existing?.confidence || 'MEDIUM',
          },
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentQ?.id, examResult, examPhase]);

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: {
        response: optionId,
        timeSpentSec: prev[currentQ.id]?.timeSpentSec || 0,
        confidence: prev[currentQ.id]?.confidence || 'MEDIUM',
      },
    }));
  };

  // Unified Confidence and Doubt UX:
  // LOW confidence automatically marks doubt, HIGH/MEDIUM untoggles doubt
  const handleSetConfidence = (level: 'HIGH' | 'MEDIUM' | 'LOW') => {
    if (!currentQ) return;
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: {
        response: prev[currentQ.id]?.response || '',
        timeSpentSec: prev[currentQ.id]?.timeSpentSec || 0,
        confidence: level,
      },
    }));
    setDoubtList(prev => ({
      ...prev,
      [currentQ.id]: level === 'LOW',
    }));
  };

  const toggleDoubt = () => {
    if (!currentQ) return;
    const nextDoubt = !doubtList[currentQ.id];
    setDoubtList(prev => ({
      ...prev,
      [currentQ.id]: nextDoubt,
    }));
    setAnswers(prev => {
      const existing = prev[currentQ.id] || { response: '', timeSpentSec: 0 };
      return {
        ...prev,
        [currentQ.id]: {
          ...existing,
          confidence: nextDoubt ? 'LOW' : (existing.confidence === 'LOW' ? 'MEDIUM' : (existing.confidence || 'MEDIUM')),
        },
      };
    });
  };

  // Safe format switch request: prompt if student already started answering or check Pro tier
  const requestFormatChange = (newMode: 'sprint' | 'full') => {
    if (newMode === examMode) return;
    if (newMode === 'full' && user && user.tier === 'FREE') {
      openUpgradeModal();
      return;
    }
    const hasAnyAnswer = Object.values(answers).some(a => !!a.response);
    if (hasAnyAnswer && !examResult) {
      setPendingFormatChange(newMode);
    } else {
      setExamMode(newMode);
      startNewSimulation(newMode);
    }
  };

  // Irreversible Submission Executor
  const executeSubmitExam = async () => {
    if (!sessionId || isSubmitting) return;
    setIsSubmitting(true);
    setShowSubmitModal(false);

    try {
      const res = await fetch('http://localhost:4000/api/cbt/session/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          answers,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setExamResult(data.summary);
        if (data.evaluatedQuestions && data.evaluatedQuestions.length > 0) {
          setEvaluatedQuestions(data.evaluatedQuestions);
        }
        try {
          localStorage.removeItem(ACTIVE_CBT_STORAGE_KEY);
        } catch {}
        if (typeof window !== 'undefined') {
          localStorage.setItem('apex_last_exam_result', JSON.stringify(data.summary));
          if (data.evaluatedQuestions) {
            localStorage.setItem('apex_last_evaluated_questions', JSON.stringify(data.evaluatedQuestions));
          }
          window.dispatchEvent(new CustomEvent('apex_exam_completed', { detail: data.summary }));
        }
      }
    } catch (err) {
      alert('Gagal mengirim jawaban ke server backend.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format timer HH:MM:SS
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // If exam submitted, display Granular IRT Analytics Report with Full Package Review
  if (examResult) {
    const reviewQuestionsPool: EvaluatedQuestion[] = evaluatedQuestions.length > 0
      ? evaluatedQuestions
      : questions.map(q => {
          const ans = answers[q.id];
          const userResp = ans?.response || '';
          const isCorrect = (q as any).correctAnswer ? userResp.trim().toUpperCase() === (q as any).correctAnswer.trim().toUpperCase() : false;
          return {
            id: q.id,
            subtest: q.subtest,
            topic: q.topic,
            subtopic: q.subtopic,
            questionType: q.questionType,
            promptHtml: q.promptHtml,
            options: q.options,
            correctAnswer: (q as any).correctAnswer || 'A',
            explanationHtml: (q as any).explanationHtml || 'Pembahasan tersedia di server backend.',
            userResponse: userResp || null,
            isCorrect,
            timeSpentSec: ans?.timeSpentSec || 0,
            confidence: ans?.confidence || 'MEDIUM',
          };
        });

    const filteredReviewQuestions = reviewQuestionsPool.filter(q => {
      if (selectedReviewFilter === 'WRONG') return !q.isCorrect;
      if (selectedReviewFilter === 'CORRECT') return q.isCorrect;
      return true;
    });

    return (
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
        <div className="rounded-3xl p-6 sm:p-8 bg-[#EEEEEE] border border-[#929AAB]/30 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#929AAB]/30 pb-6">
            <div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Evaluasi Diagnostik Selesai • {packageCode}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mt-2">
                Hasil Kalkulasi Skor IRT 3PL
              </h2>
              <p className="text-sm text-[#929AAB]">
                Skor terstandarisasi UTBK berbasis Item Response Theory & Maximum A Posteriori (MAP)
              </p>
            </div>

            <div className="bg-white border border-[#929AAB]/40 rounded-2xl p-4 text-center min-w-[180px] shadow-sm">
              <span className="text-xs uppercase font-mono tracking-wider text-indigo-600 font-semibold">
                Skor Akhir UTBK
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 mt-1">
                {examResult.totalIrtScore}
              </div>
              <span className="text-[11px] text-[#929AAB]">
                Skala Resmi [200 - 900]
              </span>
            </div>
          </div>

          {/* Stats Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#929AAB]">Kemampuan Laten (θ)</span>
              <div className="text-xl font-bold text-[#393E46] mt-0.5">
                {examResult.theta > 0 ? `+${examResult.theta}` : examResult.theta}
              </div>
              <span className="text-[10px] text-[#929AAB]">SE: ±{examResult.standardError}</span>
            </div>
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#929AAB]">Akurasi Soal</span>
              <div className="text-xl font-bold text-emerald-600 mt-0.5">
                {examResult.accuracyPercentage}%
              </div>
              <span className="text-[10px] text-[#929AAB]">
                {examResult.correctItems} dari {examResult.totalItems} benar
              </span>
            </div>
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#929AAB]">Masuk "Buku Dosa"</span>
              <div className="text-xl font-bold text-amber-600 mt-0.5">
                {examResult.vaultItemsEnqueued} Soal
              </div>
              <span className="text-[10px] text-[#929AAB]">Dijadwalkan FSRS Day-1</span>
            </div>
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#929AAB]">Status Integritas</span>
              <div className="text-xl font-bold text-indigo-600 mt-0.5">Terverifikasi</div>
              <span className="text-[10px] text-[#929AAB]">Lockdown Sync Valid</span>
            </div>
          </div>

          {/* Breakdown per Subtes */}
          <h3 className="text-base font-semibold text-[#393E46] mb-3">
            Breakdown Penguasaan Kognitif per Subtes:
          </h3>
          <div className="space-y-3">
            {Object.entries(examResult.subtestBreakdown).map(([subtest, stat]) => (
              <div
                key={subtest}
                className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
              >
                <div>
                  <h4 className="font-medium text-sm text-[#393E46]">
                    {subtest.replace(/_/g, ' ')}
                  </h4>
                  <p className="text-xs text-[#929AAB]">
                    Benar {stat.correct}/{stat.total} butir • Akurasi {stat.accuracy}%
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-32 bg-[#EEEEEE] rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-blue-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(10, stat.accuracy))}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-sm text-indigo-700 min-w-[50px] text-right">
                    {stat.score}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Metacognitive & Pacing Deep Analytics */}
          <div className="mt-8 pt-6 border-t border-[#929AAB]/30 space-y-6">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-bold text-[#393E46]">
                Analisis Metakognisi & Manajemen Waktu (Calibration Engine)
              </h3>
            </div>

            {/* Metacognition Calibration Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#929AAB]">
                    Indeks Kalibrasi Diri (Metacognition)
                  </span>
                  {examResult.metacognition?.calibrationLevel === 'EXCELLENT' && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      🟢 Kalibrasi Prima
                    </span>
                  )}
                  {examResult.metacognition?.calibrationLevel === 'OVERCONFIDENT' && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
                      🔴 Overconfident
                    </span>
                  )}
                  {examResult.metacognition?.calibrationLevel === 'UNDERCONFIDENT' && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                      🟡 Underconfident
                    </span>
                  )}
                  {examResult.metacognition?.calibrationLevel === 'DEVELOPING' && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300">
                      🔵 Sedang Berkembang
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <span className="text-emerald-700 block mb-1">🟢 Solid Mastery</span>
                    <span className="text-lg font-bold text-emerald-800">
                      {examResult.metacognition?.solidMasteryCount || 0} Soal
                    </span>
                    <span className="text-[10px] text-emerald-600 block mt-0.5">Benar & Yakin</span>
                  </div>

                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl">
                    <span className="text-rose-700 block mb-1">🔴 Fatal Blindspot</span>
                    <span className="text-lg font-bold text-rose-800">
                      {examResult.metacognition?.fatalBlindspots.length || 0} Soal
                    </span>
                    <span className="text-[10px] text-rose-600 block mt-0.5">Salah padahal Yakin!</span>
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                    <span className="text-amber-700 block mb-1">🟡 Lucky Guess</span>
                    <span className="text-lg font-bold text-amber-800">
                      {examResult.metacognition?.luckyGuesses.length || 0} Soal
                    </span>
                    <span className="text-[10px] text-amber-600 block mt-0.5">Benar tapi Ragu</span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-slate-600 block mb-1">🔵 Recognized Gap</span>
                    <span className="text-lg font-bold text-slate-800">
                      {examResult.metacognition?.recognizedGapsCount || 0} Soal
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Salah & Sadar Ragu</span>
                  </div>
                </div>
              </div>

              {/* Pacing Heatmap Card */}
              <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#929AAB]">
                    Pacing & Ketahanan Mental
                  </span>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#EEEEEE] text-[#393E46] border border-[#929AAB]/30">
                    Skor Pacing: {examResult.pacing?.pacingScore || 80}/100
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center p-2.5 bg-[#F7F7F7] rounded-xl border border-[#929AAB]/20">
                    <span className="text-[#393E46]">Rata-rata Durasi / Butir:</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {examResult.pacing?.averageTimeSec || 0} detik
                      <span className="text-[10px] font-normal text-[#929AAB] ml-1.5">(Target: &lt; 67s)</span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-2.5 bg-[#F7F7F7] rounded-xl border border-[#929AAB]/20">
                    <span className="text-[#393E46]">Rush Guesses (&lt; 15 detik):</span>
                    <span className={`font-mono font-bold ${(examResult.pacing?.rushGuessesCount || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {examResult.pacing?.rushGuessesCount || 0} butir
                      <span className="text-[10px] font-normal text-[#929AAB] ml-1.5">
                        {(examResult.pacing?.rushGuessesCount || 0) > 0 ? '(Terburu-buru)' : '(Optimal)'}
                      </span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-2.5 bg-[#F7F7F7] rounded-xl border border-[#929AAB]/20">
                    <span className="text-[#393E46]">Freeze / Terjebak (&gt; 90 detik):</span>
                    <span className={`font-mono font-bold ${(examResult.pacing?.freezeQuestionsCount || 0) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {examResult.pacing?.freezeQuestionsCount || 0} butir
                      <span className="text-[10px] font-normal text-[#929AAB] ml-1.5">
                        {(examResult.pacing?.freezeQuestionsCount || 0) > 0 ? '(Sunk-cost)' : '(Disiplin)'}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fatal Blindspot Alert Box */}
            {examResult.metacognition && examResult.metacognition.fatalBlindspots.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-rose-800">
                      🚨 Peringatan Fatal Blindspot Terdeteksi ({examResult.metacognition.fatalBlindspots.length} butir)
                    </h4>
                    <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                      Siswa menjawab <strong>salah</strong> padahal menandai keyakinan <strong>100% Yakin</strong>. Butir-butir ini otomatis masuk ke <strong>Buku Dosa FSRS dengan jadwal drill darurat (H+1)</strong> agar tidak terjadi lagi saat hari H ujian.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {examResult.metacognition.fatalBlindspots.map((fb, idx) => (
                        <span
                          key={fb.questionId}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-mono font-semibold"
                        >
                          #{idx + 1} {fb.subtest} ({fb.topic})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Tinjau Pembahasan Lengkap Paket Ini */}
          <div className="mt-8 pt-6 border-t border-[#929AAB]/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-[#929AAB]/40 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#393E46] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <BookOpen className="w-5 h-5 text-indigo-200" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-[#393E46]">
                      Tinjau Pembahasan Lengkap Paket Ini
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                      {reviewQuestionsPool.length} Soal
                    </span>
                  </div>
                  <p className="text-xs text-[#929AAB] mt-0.5">
                    Kunci jawaban resmi, penalaran langkah demi langkah, dan rumus esensial untuk {packageCode}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowPackageReview(!showPackageReview)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow shrink-0"
              >
                {showPackageReview ? (
                  <>
                    <span>Tutup Pembahasan</span>
                    <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 text-emerald-400" />
                    <span>Buka Pembahasan Lengkap Paket Ini ({reviewQuestionsPool.length} Soal)</span>
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {showPackageReview && (
              <div className="mt-5 space-y-4">
                {/* Filter & Question Navigator Bar */}
                <div className="p-4 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Filter Tabs */}
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="font-semibold text-[#393E46] flex items-center gap-1">
                      <Filter className="w-3.5 h-3.5 text-[#929AAB]" /> Filter:
                    </span>
                    <button
                      onClick={() => setSelectedReviewFilter('ALL')}
                      className={`px-3 py-1.5 rounded-xl font-medium transition ${
                        selectedReviewFilter === 'ALL'
                          ? 'bg-[#393E46] text-white shadow-sm'
                          : 'bg-[#EEEEEE] text-[#393E46] hover:bg-[#E0E0E0]'
                      }`}
                    >
                      Semua ({reviewQuestionsPool.length})
                    </button>
                    <button
                      onClick={() => setSelectedReviewFilter('WRONG')}
                      className={`px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1 ${
                        selectedReviewFilter === 'WRONG'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                      }`}
                    >
                      Salah / Dilewati ({reviewQuestionsPool.filter(q => !q.isCorrect).length})
                    </button>
                    <button
                      onClick={() => setSelectedReviewFilter('CORRECT')}
                      className={`px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1 ${
                        selectedReviewFilter === 'CORRECT'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      Benar ({reviewQuestionsPool.filter(q => q.isCorrect).length})
                    </button>
                  </div>

                  {/* Number Navigator Bar */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs text-[#929AAB] font-medium mr-1">Nomor:</span>
                    {reviewQuestionsPool.map((q, idx) => {
                      const isMatch =
                        selectedReviewFilter === 'ALL' ||
                        (selectedReviewFilter === 'WRONG' && !q.isCorrect) ||
                        (selectedReviewFilter === 'CORRECT' && q.isCorrect);
                      if (!isMatch) return null;

                      return (
                        <a
                          key={q.id}
                          href={`#review-q-${q.id}`}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono transition ${
                            q.isCorrect
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 border border-rose-300 hover:bg-rose-200'
                          }`}
                          title={`Soal #${idx + 1}: ${q.isCorrect ? 'Benar' : 'Salah'}`}
                        >
                          {idx + 1}
                        </a>
                      );
                    })}
                  </div>
                </div>

                {/* Question Review Cards */}
                <div className="space-y-4">
                  {filteredReviewQuestions.map((q) => {
                    const originalIndex = reviewQuestionsPool.findIndex(orig => orig.id === q.id);
                    return (
                      <div
                        key={q.id}
                        id={`review-q-${q.id}`}
                        className="p-5 sm:p-6 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm scroll-mt-20"
                      >
                        {/* Question Metadata Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#929AAB]/20 mb-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-1 rounded-lg bg-[#393E46] text-white text-xs font-mono font-bold">
                              Soal #{originalIndex + 1}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-[#EEEEEE] text-[#393E46] text-xs font-semibold border border-[#929AAB]/30">
                              {q.subtest.replace(/_/g, ' ')}
                            </span>
                            <span className="text-xs text-[#929AAB]">
                              {q.topic} • {q.subtopic}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            {q.isCorrect ? (
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Benar (+IRT)
                              </span>
                            ) : (
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5" /> Salah / Dilewati
                              </span>
                            )}

                            {q.isFatalBlindspot && (
                              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-600 text-white animate-pulse">
                                🚨 Fatal Blindspot
                              </span>
                            )}

                            {q.isLuckyGuess && (
                              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 text-white">
                                🟡 Lucky Guess
                              </span>
                            )}

                            <span className="text-xs font-mono text-[#929AAB] bg-[#EEEEEE] px-2.5 py-1 rounded-lg border border-[#929AAB]/20">
                              ⏱ {q.timeSpentSec} detik
                            </span>
                          </div>
                        </div>

                        {/* Question Prompt */}
                        <div className="mb-5 text-sm text-[#393E46] leading-relaxed">
                          <MathRenderer content={q.promptHtml} />
                        </div>

                        {/* Options List */}
                        <div className="space-y-2 mb-5">
                          {q.options.map(opt => {
                            const isUserChoice = q.userResponse === opt.id;
                            const isCorrectChoice = q.correctAnswer === opt.id;

                            let optStyle = 'bg-[#F7F7F7] border-[#929AAB]/20 text-[#393E46]';
                            let badge = null;

                            if (isCorrectChoice && isUserChoice) {
                              optStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-400 font-semibold';
                              badge = (
                                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-200 text-emerald-800">
                                  ✓ Jawaban Anda Benar (Kunci)
                                </span>
                              );
                            } else if (isCorrectChoice && !isUserChoice) {
                              optStyle = 'bg-emerald-50/80 border-emerald-500 text-emerald-900 ring-2 ring-emerald-300 font-medium';
                              badge = (
                                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-200 text-emerald-800">
                                  Kunci Jawaban Resmi
                                </span>
                              );
                            } else if (isUserChoice && !isCorrectChoice) {
                              optStyle = 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-300';
                              badge = (
                                <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-rose-200 text-rose-800">
                                  ✗ Jawaban Anda (Salah)
                                </span>
                              );
                            }

                            return (
                              <div
                                key={opt.id}
                                className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 text-xs transition ${optStyle}`}
                              >
                                <div className="flex items-start gap-3">
                                  <span
                                    className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                                      isCorrectChoice
                                        ? 'bg-emerald-600 text-white'
                                        : isUserChoice
                                        ? 'bg-rose-600 text-white'
                                        : 'bg-[#EEEEEE] text-[#393E46]'
                                    }`}
                                  >
                                    {opt.id}
                                  </span>
                                  <div className="leading-relaxed mt-0.5">
                                    <MathRenderer content={opt.text} />
                                  </div>
                                </div>
                                {badge}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation Box */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/30">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-[#929AAB]/20">
                            <span className="text-xs font-bold text-[#393E46] flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-indigo-600" />
                              <span>Pembahasan Langkah & Konsep Kunci:</span>
                            </span>

                            <button
                              onClick={() => {
                                setActiveReviewQuestionForSocratic({
                                  id: q.id,
                                  promptHtml: q.promptHtml,
                                  topic: q.topic,
                                  subtopic: q.subtopic,
                                  subtest: q.subtest,
                                });
                                setIsSocraticOpen(true);
                              }}
                              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 hover:underline flex items-center gap-1 self-start sm:self-auto"
                            >
                              <HelpCircle className="w-3.5 h-3.5" />
                              <span>Tanya AI Socratic tentang soal ini</span>
                            </button>
                          </div>

                          <div className="text-xs text-[#393E46] leading-relaxed">
                            <MathRenderer content={q.explanationHtml} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => {
                  if (onNavigateToVault) {
                    onNavigateToVault();
                  } else if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'vault' }));
                  }
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs sm:text-sm transition shadow-sm cursor-pointer"
              >
                <BookOpen className="w-4 h-4" /> Review {examResult.vaultItemsEnqueued} Butir di Buku Dosa FSRS ➔
              </button>

              <button
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'radar' }));
                  }
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white font-semibold text-xs sm:text-sm transition shadow cursor-pointer"
              >
                <BarChart3 className="w-4 h-4" /> Radar Kognitif & PTN
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => {
                  setExamPhase('lobby');
                  setExamResult(null);
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#EEEEEE] text-[#393E46] font-semibold text-xs sm:text-sm transition border border-[#929AAB]/40 shadow-sm cursor-pointer"
              >
                Kembali ke Lobi Ujian
              </button>

              <button
                onClick={() => startNewSimulation(examMode)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm transition shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Ujian Baru
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTH GUARD: Require login before taking CBT Exam
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center border border-indigo-500/30 glow-primary">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600/30 to-purple-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-500/20">
            <Lock className="w-8 h-8" />
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 inline-flex items-center gap-1.5 mb-3">
            <Shield className="w-3.5 h-3.5" /> Akses Terbatas • Akun Pejuang Diperlukan
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mb-3">
            Daftar atau Masuk untuk Mengikuti Ujian CBT
          </h2>

          <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed mb-8">
            Platform memerlukan identitas pejuang terdaftar agar sistem dapat mengalibrasi kemampuan laten IRT 3PL (θ), menjadwalkan repetisi kesalahan ke <strong>Buku Dosa (FSRS)</strong>, dan memproyeksikan peluang kelulusan PTN Anda secara akurat.
          </p>

          <div className="flex justify-center">
            <button
              onClick={openAuthModal}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>Masuk / Buat Akun Baru</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LOBBY VIEW: Official CBT Exam Lobby (Sprint 14 Soal vs Simulasi Akbar 54 Soal)
  if (examPhase === 'lobby') {
    return (
      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">
        {/* Lobby Header */}
        <div className="bg-white border border-[#929AAB]/30 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>APEX CBT ENGINE • STANDAR IRT 3PL 2027</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#393E46] tracking-tight">
                Lobi Simulasi & Ujian Diagnostik CBT
              </h1>
              <p className="text-sm text-[#929AAB] max-w-2xl leading-relaxed">
                Pilih format simulasi sesuai target belajar Anda. Skor dihitung menggunakan pemodelan Item Response Theory (IRT 3PL) dan seluruh butir salah/ragu akan otomatis disinkronisasi ke Buku Dosa (FSRS).
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="p-3.5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/25 text-center min-w-[130px]">
                <span className="block text-[11px] text-[#929AAB] font-medium">Bank Soal HOTS</span>
                <span className="text-lg font-bold text-[#393E46]">54 Soal</span>
                <span className="block text-[10px] text-emerald-600 font-semibold">Terkalibrasi IRT</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/25 text-center min-w-[130px]">
                <span className="block text-[11px] text-[#929AAB] font-medium">Subtes SNBT</span>
                <span className="text-lg font-bold text-[#393E46]">7 Subtes</span>
                <span className="block text-[10px] text-indigo-600 font-semibold">Resmi BP3</span>
              </div>
            </div>
          </div>
        </div>

        {/* Resumable Session Card (if unfinished session exists in local cache) */}
        {savedSessionInfo && (
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-400/80 rounded-3xl p-6 shadow-md animate-in slide-in-from-top-4 duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>Sesi Simulasi Aktif Tersimpan di Perangkat</span>
                </div>
                <h3 className="text-lg font-bold text-[#393E46]">
                  Lanjutkan {savedSessionInfo.examMode === 'sprint' ? 'Sprint Diagnostik' : 'Simulasi Akbar'} ({savedSessionInfo.packageCode})
                </h3>
                <p className="text-xs text-[#393E46]/80 flex flex-wrap items-center gap-3">
                  <span><strong>{savedSessionInfo.answeredCount}</strong> dari {savedSessionInfo.totalCount} butir dijawab</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-mono text-emerald-800 font-bold">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    Sisa Waktu: {formatTime(savedSessionInfo.remainingSec)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={discardSavedSession}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-rose-200 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                  title="Hapus sesi ini dan mulai baru"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Cache</span>
                </button>

                <button
                  onClick={resumeSavedSession}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/25 transition cursor-pointer flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Lanjutkan Ujian ➔</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Exam Mode Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Sprint Diagnostik */}
          <div className="group bg-white border border-[#929AAB]/30 hover:border-amber-400 rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 shadow-sm hover:shadow-lg">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-13 h-13 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/20 group-hover:scale-105 transition">
                  <Zap className="w-7 h-7 text-amber-500" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 30 Menit
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Akses Bebas
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#393E46] group-hover:text-amber-600 transition">
                  Sprint Diagnostik 14 Soal
                </h3>
                <p className="text-xs text-[#929AAB] mt-1.5 leading-relaxed">
                  Evaluasi adaptif kilat 2 butir per subtes untuk mendiagnosis kelemahan konseptual dan mengkalibrasi indeks metakognisi tanpa memakan waktu lama.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#929AAB]/20 text-xs text-[#393E46]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>14 Butir Soal HOTS</strong> (2 butir x 7 subtes SNBT)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Kalkulasi Skor IRT 3PL & Theta (θ) Instan</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Deteksi Fatal Blindspot & Pacing Rush</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Auto-enrol ke Buku Dosa (FSRS v5)</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                onClick={() => startNewSimulation('sprint')}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#393E46] hover:bg-[#222831] text-white font-bold text-sm transition shadow flex items-center justify-center gap-2 cursor-pointer group-hover:bg-amber-600 group-hover:shadow-amber-600/25"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Mulai Sprint 14 Soal Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Simulasi Akbar 54 Soal */}
          <div className="group bg-white border border-[#929AAB]/30 hover:border-indigo-400 rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 shadow-sm hover:shadow-lg relative overflow-hidden">
            {/* Top Pro Banner */}
            <div className="absolute top-4 right-4">
              {user?.tier === 'PRO' || user?.role === 'ADMIN' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-indigo-600" /> Paket Pro Aktif
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow-sm flex items-center gap-1">
                  <Lock className="w-3 h-3" /> PRO TIER
                </span>
              )}
            </div>

            <div className="space-y-5">
              <div className="flex items-center">
                <div className="w-13 h-13 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center border border-indigo-500/20 group-hover:scale-105 transition">
                  <Flame className="w-7 h-7 text-indigo-600" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#393E46] group-hover:text-indigo-600 transition flex items-center gap-2">
                  <span>Simulasi Akbar UTBK 54 Soal</span>
                </h3>
                <p className="text-xs text-[#929AAB] mt-1.5 leading-relaxed">
                  Kondisi tryout riil sesuai regulasi standar BP3 Kemendikbudristek untuk menguji stamina mental, pembagian pacing waktu 195 menit, dan akurasi tryout sesungguhnya.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#929AAB]/20 text-xs text-[#393E46]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span><strong>54 Soal HOTS Lengkap</strong> (7 Subtes SNBT Penuh)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Durasi 195 Menit dengan Timer Regulasi UTBK</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Proyeksi Lolos Kompas PTN & Analisis Rasio Keketatan</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Akses AI Socratic Mentor Anti-Spoiler</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4">
              {user?.tier === 'PRO' || user?.role === 'ADMIN' ? (
                <button
                  onClick={() => startNewSimulation('full')}
                  className="w-full py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Mulai Simulasi Akbar 54 Soal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={openUpgradeModal}
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm transition shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Buka Akses Simulasi Akbar (Upgrade PRO)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Engine Specs & Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div className="bg-white border border-[#929AAB]/25 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#393E46] flex items-center justify-center">
              <Shield className="w-4 h-4 text-indigo-600" />
            </div>
            <h4 className="text-sm font-bold text-[#393E46]">Anti-Cheat & Lockdown</h4>
            <p className="text-xs text-[#929AAB] leading-relaxed">
              Mendeteksi pergantian tab dan jeda sesi pengerjaan dengan audit telemetry real-time demi integritas hasil latihan Anda.
            </p>
          </div>

          <div className="bg-white border border-[#929AAB]/25 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#393E46] flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
            </div>
            <h4 className="text-sm font-bold text-[#393E46]">Algoritma IRT 3-Parameter</h4>
            <p className="text-xs text-[#929AAB] leading-relaxed">
              Skor tidak mengandalkan jumlah butir benar mentah, melainkan kalibrasi daya beda (a), kesulitan butir (b), dan tebakan semu (c).
            </p>
          </div>

          <div className="bg-white border border-[#929AAB]/25 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#393E46] flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-amber-600" />
            </div>
            <h4 className="text-sm font-bold text-[#393E46]">Siklus Otonom FSRS v5</h4>
            <p className="text-xs text-[#929AAB] leading-relaxed">
              Soal salah langsung otomatis dijadwalkan ke Buku Dosa dengan interval spaced repetition adaptif hingga terbukti Anda kuasai.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400 text-sm">Menyiapkan Bank Soal UTBK & Engine IRT...</p>
        </div>
      </div>
    );
  }

  const isDoubt = doubtList[currentQ?.id] || false;
  const currentAnswer = answers[currentQ?.id]?.response || '';

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      {/* Anti-Cheat Notification Banner */}
      {antiCheatAlert && (
        <div className="mb-4 p-3 bg-amber-950/80 border border-amber-500/40 rounded-xl flex items-center justify-between text-amber-200 text-xs sm:text-sm animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{antiCheatAlert}</span>
          </div>
          <button
            onClick={() => setAntiCheatAlert(null)}
            className="text-amber-400 hover:text-white text-xs underline ml-2"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Mode Selector & Status Bar */}
      {/* Resume Notification Banner if restored from local cache */}
      {resumeNotification && (
        <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center justify-between text-emerald-900 text-xs sm:text-sm animate-in fade-in shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{resumeNotification}</span>
          </div>
          <button
            onClick={() => setResumeNotification(null)}
            className="text-emerald-700 hover:text-emerald-950 font-semibold text-xs ml-2 underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Mode Selector & Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Format Simulasi UTBK 2027:</span>
          <div className="inline-flex rounded-xl bg-slate-900/90 border border-slate-800 p-1">
            <button
              onClick={() => requestFormatChange('sprint')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                examMode === 'sprint'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Sprint Diagnostik (14 Soal • 2/Subtes)</span>
            </button>
            <button
              onClick={() => requestFormatChange('full')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                examMode === 'full'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Simulasi Akbar (54 Soal Lengkap)</span>
              {user?.tier !== 'PRO' && user?.role !== 'ADMIN' && (
                <span className="px-1.5 py-0.5 text-[9px] font-black bg-amber-400 text-slate-950 rounded uppercase shadow-sm">
                  PRO
                </span>
              )}
            </button>
          </div>
        </div>

        <span className="text-xs text-slate-400">
          Total Bank Soal: <strong className="text-cyan-400">54 Soal HOTS</strong> Terkalibrasi IRT 3PL
        </span>
      </div>

      {/* Top Exam Header Bar */}
      <div className="glass-panel rounded-2xl p-4 mb-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowExitToLobbyModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white text-xs font-semibold transition cursor-pointer shadow-sm"
            title="Kembali ke Lobi (Sesi otomatis tersimpan)"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />
            <span>Lobi Ujian</span>
          </button>
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-cyan-950/60 text-cyan-300 border border-cyan-500/30">
            {packageCode}
          </span>
          <span className="px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-indigo-600/20 text-indigo-300 border border-indigo-500/30">
            {currentQ?.subtest.replace(/_/g, ' ')}
          </span>
          <span className="text-xs text-slate-400 hidden sm:inline">
            Topik: <strong className="text-slate-200">{currentQ?.topic}</strong> ({currentQ?.subtopic})
          </span>
        </div>

        {/* Timer & Socratic Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSocraticOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600/30 to-purple-600/30 hover:from-indigo-600/50 hover:to-purple-600/50 border border-indigo-500/40 text-indigo-300 text-xs font-medium transition shadow-sm glow-primary"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Saya Buntu (AI Mentor)</span>
          </button>

          <div
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono text-sm font-semibold ${
              secondsRemaining < 300
                ? 'bg-red-950/40 border-red-500/40 text-red-400 animate-pulse'
                : 'bg-slate-900 border-slate-700/80 text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{formatTime(secondsRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Main CBT Layout: Question Area + Palette Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Question Area (3 Cols) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-slate-800/80 min-h-[420px] flex flex-col justify-between">
            <div>
              {/* Question Number & Type */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                <span className="text-sm font-semibold text-slate-300">
                  Soal No. {currentIndex + 1} dari {questions.length}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                  Pilihan Ganda Tunggal
                </span>
              </div>

              {/* Prompt Text with LaTeX */}
              <div className="text-base text-slate-100 leading-relaxed mb-6">
                <MathRenderer content={currentQ?.promptHtml || ''} />
              </div>

              {/* Options */}
              <div className="space-y-3">
                {currentQ?.options.map(opt => {
                  const isSelected = currentAnswer === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-center gap-3.5 transition duration-150 ${
                        isSelected
                          ? 'bg-[#393E46]/10 border-[#393E46] text-[#393E46] font-medium shadow-sm'
                          : 'bg-slate-900/60 border-slate-800/80 text-[#393E46] hover:bg-slate-800/60 hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected
                            ? 'bg-[#393E46] text-[#F7F7F7]'
                            : 'bg-slate-800 text-[#393E46] border border-slate-700'
                        }`}
                      >
                        {opt.id}
                      </div>
                      <div className="flex-1 text-sm">
                        <MathRenderer content={opt.text} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 3-Level Metacognitive Confidence Quick Toggle & Pacing Alert */}
              <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-semibold text-slate-300">
                      Tingkat Keyakinan Jawaban:
                    </span>
                  </div>
                  <div className="inline-flex rounded-xl bg-slate-950 border border-slate-800 p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => handleSetConfidence('HIGH')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                        answers[currentQ?.id]?.confidence === 'HIGH'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-emerald-400'
                      }`}
                    >
                      <span>🟢 Yakin (100%)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetConfidence('MEDIUM')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                        (answers[currentQ?.id]?.confidence || 'MEDIUM') === 'MEDIUM'
                          ? 'bg-amber-600 text-white shadow'
                          : 'text-slate-400 hover:text-amber-400'
                      }`}
                    >
                      <span>🟡 Netral (70%)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetConfidence('LOW')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                        answers[currentQ?.id]?.confidence === 'LOW'
                          ? 'bg-rose-600 text-white shadow'
                          : 'text-slate-400 hover:text-rose-400'
                      }`}
                    >
                      <span>🔴 Ragu (40%)</span>
                    </button>
                  </div>
                </div>

                {/* Pacing Info Alert if time spent > 90s (Calm, non-distracting) */}
                {(answers[currentQ?.id]?.timeSpentSec || 0) > 90 && (
                  <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-300 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-sm animate-in fade-in">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        💡 <strong>Pacing Info:</strong> Anda telah berada di soal ini selama{' '}
                        <strong>{answers[currentQ?.id]?.timeSpentSec} detik</strong>. Jika menemui kebuntuan konsep, tandai ragu dan prioritaskan soal berikutnya.
                      </span>
                    </div>
                    {!doubtList[currentQ?.id] && (
                      <button
                        type="button"
                        onClick={toggleDoubt}
                        className="px-2.5 py-1 rounded-lg bg-amber-200/90 hover:bg-amber-300 text-amber-950 font-bold text-[11px] shrink-0 self-start sm:self-auto transition cursor-pointer"
                      >
                        Tandai Ragu & Lanjut
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions: Previous, Doubt, Next */}
            <div className="pt-6 mt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-medium transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Soal Sebelumnya
              </button>

              <button
                onClick={toggleDoubt}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  isDoubt
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                <HelpCircle className="w-4 h-4" /> Ragu-Ragu
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow-md shadow-indigo-600/30 cursor-pointer"
                >
                  Soal Berikutnya <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setShowSubmitModal(true)}
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition shadow-lg shadow-emerald-600/30 cursor-pointer"
                >
                  <Send className="w-4 h-4" /> {isSubmitting ? 'Menghitung IRT...' : 'Kumpulkan Ujian'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Palette Sidebar (1 Col) */}
        <div className="lg:col-span-1">
          <div className="glass-panel rounded-2xl p-5 border border-slate-800 sticky top-24">
            <h3 className="font-semibold text-sm text-slate-200 mb-3">Navigasi Soal</h3>

            <div className="grid grid-cols-4 gap-2 mb-6">
              {questions.map((q, idx) => {
                const hasAnswered = !!answers[q.id]?.response;
                const isDoubtItem = !!doubtList[q.id];
                const isCurrent = idx === currentIndex;

                let btnClass = 'bg-slate-900 border-slate-800 text-slate-400';
                if (isDoubtItem) {
                  btnClass = 'bg-amber-500/20 border-amber-500/50 text-amber-300';
                } else if (hasAnswered) {
                  btnClass = 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 font-bold';
                }

                if (isCurrent) {
                  btnClass += ' ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-950 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg border text-xs flex items-center justify-center transition cursor-pointer ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="text-[11px] space-y-2 border-t border-slate-800 pt-3 text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-600/40 border border-emerald-500/60" />
                <span>Dijawab ({Object.values(answers).filter(a => !!a.response).length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-500/40 border border-amber-500/60" />
                <span>Ragu-ragu ({Object.values(doubtList).filter(Boolean).length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-900 border border-slate-800" />
                <span>Belum dijawab ({questions.length - Object.values(answers).filter(a => !!a.response).length})</span>
              </div>
            </div>

            {/* Quick Finish Button with Confirmation Modal Guard */}
            <button
              onClick={() => setShowSubmitModal(true)}
              disabled={isSubmitting}
              className="w-full mt-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              Selesaikan Sesi
            </button>
          </div>
        </div>
      </div>

      {/* 1. Modal Konfirmasi Pengumpulan Ujian (Submit Confirmation Guard) */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#EEEEEE] border border-[#929AAB]/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 text-[#393E46]">
            <div className="flex items-center justify-between pb-3 border-b border-[#929AAB]/25">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#393E46]">Konfirmasi Pengumpulan Ujian</h3>
                  <span className="text-[11px] text-[#929AAB]">{packageCode} • {examMode === 'sprint' ? 'Sprint Diagnostik 14 Soal' : 'Simulasi Akbar 54 Soal'}</span>
                </div>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-[#929AAB] hover:text-[#393E46] text-sm p-1 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Recap Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center shadow-sm">
                <span className="text-[10px] text-[#929AAB] uppercase font-bold block">Total Soal</span>
                <span className="text-lg font-bold text-[#393E46]">{questions.length}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center shadow-sm">
                <span className="text-[10px] text-emerald-700 uppercase font-bold block">Dijawab</span>
                <span className="text-lg font-bold text-emerald-600">
                  {questions.filter(q => !!answers[q.id]?.response).length}
                </span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center shadow-sm">
                <span className="text-[10px] text-rose-700 uppercase font-bold block">Kosong</span>
                <span className={`text-lg font-bold ${
                  questions.length - questions.filter(q => !!answers[q.id]?.response).length > 0 ? 'text-rose-600' : 'text-[#393E46]'
                }`}>
                  {questions.length - questions.filter(q => !!answers[q.id]?.response).length}
                </span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center shadow-sm">
                <span className="text-[10px] text-amber-700 uppercase font-bold block">Ragu-ragu</span>
                <span className="text-lg font-bold text-amber-600">
                  {Object.values(doubtList).filter(Boolean).length}
                </span>
              </div>
            </div>

            {/* Warning if any unanswered */}
            {questions.length - questions.filter(q => !!answers[q.id]?.response).length > 0 ? (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>Perhatian: Masih ada {questions.length - questions.filter(q => !!answers[q.id]?.response).length} butir soal yang belum dijawab!</span>
                </div>
                <p className="text-[11px] leading-relaxed text-rose-700">
                  Pada sistem penilaian IRT 3PL resmi BPPP/SNPMB, tidak ada penalti nilai minus untuk jawaban salah. Mengosongkan butir soal akan membuat estimasi kemampuan laten (θ) Anda menjadi lebih rendah.
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Luar biasa! Seluruh butir soal telah berhasil Anda isi. Sisa waktu pengerjaan Anda masih {formatTime(secondsRemaining)}.</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  const firstUnansweredIdx = questions.findIndex(q => !answers[q.id]?.response);
                  if (firstUnansweredIdx !== -1) {
                    setCurrentIndex(firstUnansweredIdx);
                  }
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7F7F7] border border-[#929AAB]/40 text-xs font-semibold text-[#393E46] transition cursor-pointer"
              >
                {questions.length - questions.filter(q => !!answers[q.id]?.response).length > 0 ? 'Periksa Soal Kosong' : 'Kembali ke Ujian'}
              </button>

              <button
                type="button"
                onClick={executeSubmitExam}
                disabled={isSubmitting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Mengkalkulasi IRT 3PL...' : 'Ya, Kumpulkan Ujian Sekarang'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Modal Konfirmasi Ganti Format Simulasi (Format Change Guard) */}
      {pendingFormatChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#EEEEEE] border border-[#929AAB]/40 rounded-3xl p-6 shadow-2xl space-y-4 text-[#393E46]">
            <div className="flex items-center gap-3 pb-3 border-b border-[#929AAB]/25">
              <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-[#393E46]">Ganti Format Simulasi?</h3>
                <p className="text-xs text-[#929AAB]">Sesi pengerjaan aktif akan direset</p>
              </div>
            </div>

            <p className="text-xs text-[#393E46] leading-relaxed">
              Anda sedang mengerjakan <strong>{examMode === 'sprint' ? 'Sprint Diagnostik' : 'Simulasi Akbar'}</strong> dan telah mengisi <strong>{Object.values(answers).filter(a => !!a.response).length} butir soal</strong>.
              Mengganti format ke <strong>{pendingFormatChange === 'sprint' ? 'Sprint Diagnostik' : 'Simulasi Akbar'}</strong> akan membatalkan sesi ini dan membuat paket soal baru.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingFormatChange(null)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#F7F7F7] border border-[#929AAB]/40 text-xs font-semibold text-[#393E46] transition cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingFormatChange;
                  setPendingFormatChange(null);
                  setExamMode(target);
                  startNewSimulation(target);
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-sm cursor-pointer"
              >
                Ya, Mulai Sesi Baru
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal Konfirmasi Kembali ke Lobi Ujian */}
      {showExitToLobbyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#EEEEEE] border border-[#929AAB]/40 rounded-3xl p-6 shadow-2xl space-y-4 text-[#393E46]">
            <div className="flex items-center gap-3 pb-3 border-b border-[#929AAB]/25">
              <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-[#393E46]">Kembali ke Lobi Ujian?</h3>
                <p className="text-xs text-[#929AAB]">Sesi ujian Anda akan tersimpan otomatis</p>
              </div>
            </div>

            <p className="text-xs text-[#393E46] leading-relaxed">
              Jawaban yang telah Anda pilih dan sisa waktu ujian (<strong>{formatTime(secondsRemaining)}</strong>) tersimpan aman di browser Anda. Anda dapat melanjutkan pengerjaan kapan saja melalui kartu Lobi Ujian.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitToLobbyModal(false)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#F7F7F7] border border-[#929AAB]/40 text-xs font-semibold text-[#393E46] transition cursor-pointer"
              >
                Lanjut Mengerjakan
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitToLobbyModal(false);
                  setExamPhase('lobby');
                  setSavedSessionInfo({
                    packageCode,
                    answeredCount: Object.keys(answers).length,
                    totalCount: questions.length,
                    remainingSec: secondsRemaining,
                    examMode,
                  });
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-sm cursor-pointer"
              >
                Simpan & Ke Lobi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Socratic AI Mentor Modal */}
      {(activeReviewQuestionForSocratic || currentQ) && (
        <SocraticModal
          isOpen={isSocraticOpen}
          onClose={() => {
            setIsSocraticOpen(false);
            setActiveReviewQuestionForSocratic(null);
          }}
          question={activeReviewQuestionForSocratic || currentQ}
        />
      )}
    </div>
  );
};
