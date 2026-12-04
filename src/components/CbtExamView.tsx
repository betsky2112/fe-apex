'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Trash2,
  Compass,
} from 'lucide-react';
import { MathRenderer } from './MathRenderer';
import { SocraticModal } from './SocraticModal';
import { useAuth } from '../context/AuthContext';
import { apiClient, ApiError } from '../lib/api';
import { SUBTEST_LABELS, type TargetEvaluation } from '../server/engines/ptn';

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
  subtestBreakdown: Record<
    string,
    { score: number; correct: number; total: number; accuracy: number }
  >;
  vaultItemsEnqueued: number;
  telemetryViolations?: number;
  isLateSubmission?: boolean;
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
  targetEvaluation?: TargetEvaluation | null;
}

interface SocraticQuestionPayload {
  id: string;
  subtest: string;
  topic: string;
  subtopic: string;
  promptHtml: string;
}

type AnswerMap = Record<
  string,
  {
    response: string;
    timeSpentSec: number;
    confidence?: 'HIGH' | 'MEDIUM' | 'LOW';
  }
>;

interface SavedSessionCache {
  userId: string;
  sessionId: string;
  packageCode: string;
  examMode: 'drill' | 'sprint' | 'full';
  questions: Question[];
  currentIndex: number;
  answers: AnswerMap;
  doubtList: Record<string, boolean>;
  secondsRemaining: number;
  savedAt: number;
}

const ACTIVE_CBT_STORAGE_KEY = 'apex_active_cbt_session';

const DRILL_SUBTEST_OPTIONS = [
  { key: 'PENALARAN_UMUM', label: 'Penalaran Umum (KPU)' },
  { key: 'PENGETAHUAN_KUANTITATIF', label: 'Pengetahuan Kuantitatif (PK)' },
  { key: 'PENALARAN_MATEMATIKA', label: 'Penalaran Matematika (PM)' },
  { key: 'PEMAHAMAN_BACAAN_MENULIS', label: 'Pemahaman Bacaan & Menulis (PBM)' },
  { key: 'PENGETAHUAN_PEMAHAMAN_UMUM', label: 'Pengetahuan & Pemahaman Umum (PPU)' },
  { key: 'LITERASI_INDONESIA', label: 'Literasi Bahasa Indonesia' },
  { key: 'LITERASI_INGGRIS', label: 'Literasi Bahasa Inggris' },
] as const;

export interface CbtExamViewProps {
  onNavigateToVault?: () => void;
  isVisible?: boolean;
  pendingDrillSubtest?: string | null;
  onClearPendingDrill?: () => void;
}

function countAnswered(answerMap: AnswerMap): number {
  return Object.values(answerMap).filter((a) => Boolean(a?.response && a.response.trim() !== ''))
    .length;
}

export const CbtExamView: React.FC<CbtExamViewProps> = ({
  onNavigateToVault,
  isVisible = true,
  pendingDrillSubtest = null,
  onClearPendingDrill,
}) => {
  const { user, openAuthModal, openUpgradeModal } = useAuth();
  const [examPhase, setExamPhase] = useState<'lobby' | 'in_progress' | 'submitted'>('lobby');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [doubtList, setDoubtList] = useState<Record<string, boolean>>({});
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(30 * 60);
  const [isSocraticOpen, setIsSocraticOpen] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [examResult, setExamResult] = useState<ExamSummary | null>(null);
  const [evaluatedQuestions, setEvaluatedQuestions] = useState<EvaluatedQuestion[]>([]);
  const [showPackageReview, setShowPackageReview] = useState(false);
  const [selectedReviewFilter, setSelectedReviewFilter] = useState<'ALL' | 'WRONG' | 'CORRECT'>(
    'ALL'
  );
  const [activeReviewQuestionForSocratic, setActiveReviewQuestionForSocratic] =
    useState<SocraticQuestionPayload | null>(null);
  const [antiCheatAlert, setAntiCheatAlert] = useState<string | null>(null);
  const [packageCode, setPackageCode] = useState<string>('PAKET-UTBK');
  const [examMode, setExamMode] = useState<'drill' | 'sprint' | 'full'>('sprint');
  const [selectedDrillSubtest, setSelectedDrillSubtest] = useState<string>(
    'PENGETAHUAN_KUANTITATIF'
  );

  // Guardrail Modals & Persistence State
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showExitToLobbyModal, setShowExitToLobbyModal] = useState<boolean>(false);
  const [pendingFormatChange, setPendingFormatChange] = useState<
    'drill' | 'sprint' | 'full' | null
  >(null);
  const [resumeNotification, setResumeNotification] = useState<string | null>(null);
  const [savedSessionInfo, setSavedSessionInfo] = useState<{
    packageCode: string;
    answeredCount: number;
    totalCount: number;
    remainingSec: number;
    examMode: 'drill' | 'sprint' | 'full';
  } | null>(null);

  const autoSubmitAttemptedRef = useRef(false);
  const answersRef = useRef<AnswerMap>({});
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // 1. Fetch fresh randomized questions and start session
  const startNewSimulation = useCallback(
    async (overrideMode?: 'drill' | 'sprint' | 'full', drillSubtestOverride?: string) => {
      if (!user || isStarting) return;
      const activeMode = overrideMode || examMode;
      const drillSubtest = drillSubtestOverride || selectedDrillSubtest;
      if (drillSubtestOverride) {
        setSelectedDrillSubtest(drillSubtestOverride);
      }
      setStartError(null);
      setSubmitError(null);
      setIsStarting(true);

      try {
        const params: Record<string, string | number | boolean> = {
          shuffle: true,
          t: Date.now(),
        };
        if (activeMode === 'drill') {
          params.subtest = drillSubtest;
          params.limit = 5;
        } else if (activeMode === 'sprint') {
          params.perSubtest = 2;
        }

        const qData = await apiClient<{
          success: boolean;
          questions: Question[];
          packageCode?: string;
        }>('/api/cbt/questions', { params });

        const freshQuestions = qData.questions || [];
        if (freshQuestions.length === 0) {
          throw new Error('Bank soal belum tersedia di database.');
        }

        const durationSeconds =
          activeMode === 'drill' ? 10 * 60 : activeMode === 'sprint' ? 30 * 60 : 195 * 60;
        const resolvedPackageCode =
          activeMode === 'drill'
            ? `DRILL-${drillSubtest.slice(0, 4)}`
            : qData.packageCode || 'PAKET-UTBK';

        const sData = await apiClient<{
          success: boolean;
          sessionId: string;
          packageCode?: string;
        }>('/api/cbt/session/start', {
          method: 'POST',
          body: JSON.stringify({
            durationSeconds,
            examMode: activeMode,
            packageCode: resolvedPackageCode,
            questionIds: freshQuestions.map((q) => q.id),
          }),
        });

        try {
          localStorage.removeItem(ACTIVE_CBT_STORAGE_KEY);
        } catch {
          // Ignore storage error
        }

        autoSubmitAttemptedRef.current = false;
        setExamMode(activeMode);
        setExamResult(null);
        setEvaluatedQuestions([]);
        setShowPackageReview(false);
        setSelectedReviewFilter('ALL');
        setActiveReviewQuestionForSocratic(null);
        setAnswers({});
        setDoubtList({});
        setCurrentIndex(0);
        setSecondsRemaining(durationSeconds);
        setResumeNotification(null);
        setSavedSessionInfo(null);
        setQuestions(freshQuestions);
        setPackageCode(sData.packageCode || resolvedPackageCode);
        setSessionId(sData.sessionId);
        setExamPhase('in_progress');
      } catch (err) {
        if (err instanceof ApiError && err.status === 403 && user.tier === 'FREE') {
          openUpgradeModal();
        }
        setStartError(
          err instanceof ApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : 'Gagal memulai sesi simulasi CBT. Periksa koneksi Anda.'
        );
        setExamPhase('lobby');
      } finally {
        setIsStarting(false);
      }
    },
    [user, examMode, selectedDrillSubtest, isStarting, openUpgradeModal]
  );

  // Auto-launch 5-question drill when triggered from Cognitive Radar
  useEffect(() => {
    if (!pendingDrillSubtest || !user || isStarting) return;
    const timer = setTimeout(() => {
      onClearPendingDrill?.();
      void startNewSimulation('drill', pendingDrillSubtest);
    }, 0);
    return () => clearTimeout(timer);
  }, [pendingDrillSubtest, user, isStarting, onClearPendingDrill, startNewSimulation]);

  // Inspect cached session on mount/user change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!user) {
        setSavedSessionInfo(null);
        return;
      }

      try {
        const rawSaved = localStorage.getItem(ACTIVE_CBT_STORAGE_KEY);
        if (rawSaved) {
          const saved = JSON.parse(rawSaved) as SavedSessionCache;
          if (saved.userId === user.id && saved.questions && saved.questions.length > 0) {
            const elapsedSec = Math.floor((Date.now() - (saved.savedAt || Date.now())) / 1000);
            const adjustedRemaining = Math.max(0, (saved.secondsRemaining || 0) - elapsedSec);

            if (adjustedRemaining > 10) {
              setSavedSessionInfo({
                packageCode: saved.packageCode || 'PAKET-UTBK',
                answeredCount: countAnswered(saved.answers || {}),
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
        setSavedSessionInfo(null);
      } catch {
        setSavedSessionInfo(null);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [user]);

  const resumeSavedSession = () => {
    try {
      const rawSaved = localStorage.getItem(ACTIVE_CBT_STORAGE_KEY);
      if (rawSaved) {
        const saved = JSON.parse(rawSaved) as SavedSessionCache;
        const elapsedSec = Math.floor((Date.now() - (saved.savedAt || Date.now())) / 1000);
        const adjustedRemaining = Math.max(0, (saved.secondsRemaining || 0) - elapsedSec);
        const restoredAnswers = saved.answers || {};

        autoSubmitAttemptedRef.current = false;
        setSubmitError(null);
        setSessionId(saved.sessionId);
        setPackageCode(saved.packageCode || 'PAKET-UTBK');
        setExamMode(saved.examMode || 'sprint');
        setQuestions(saved.questions);
        setCurrentIndex(saved.currentIndex || 0);
        setAnswers(restoredAnswers);
        setDoubtList(saved.doubtList || {});
        setSecondsRemaining(adjustedRemaining);
        setResumeNotification(
          `Sesi simulasi aktif berhasil dipulihkan (${saved.packageCode || 'Paket UTBK'} • ${countAnswered(restoredAnswers)} soal terjawab).`
        );
        setExamPhase('in_progress');
      }
    } catch {
      setStartError('Gagal memulihkan sesi lokal.');
    }
  };

  const discardSavedSession = () => {
    try {
      localStorage.removeItem(ACTIVE_CBT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSavedSessionInfo(null);
  };

  const flushStateToDisk = useCallback(() => {
    if (!user || !sessionId || questions.length === 0 || examResult || examPhase !== 'in_progress') {
      return;
    }

    try {
      const stateToCache: SavedSessionCache = {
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
      // Ignore storage quota errors
    }
  }, [
    user,
    sessionId,
    packageCode,
    examMode,
    questions,
    currentIndex,
    answers,
    doubtList,
    secondsRemaining,
    examResult,
    examPhase,
  ]);

  // Debounced auto-save every 3s
  useEffect(() => {
    if (examResult || examPhase !== 'in_progress') return;
    const debounceTimer = setTimeout(() => {
      flushStateToDisk();
    }, 3000);
    return () => clearTimeout(debounceTimer);
  }, [answers, currentIndex, doubtList, flushStateToDisk, examResult, examPhase]);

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

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (sessionId && !examResult && questions.length > 0 && examPhase === 'in_progress') {
        e.preventDefault();
        e.returnValue = 'Sesi ujian Anda sedang berjalan. Yakin ingin menutup halaman?';
        return e.returnValue;
      }
      return undefined;
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [sessionId, examResult, questions.length, examPhase]);

  // 2. Irreversible Submission Executor (declared BEFORE auto-submit effect)
  const executeSubmitExam = useCallback(async () => {
    if (!sessionId || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    setShowSubmitModal(false);

    try {
      const data = await apiClient<{
        success: boolean;
        summary: ExamSummary;
        evaluatedQuestions?: EvaluatedQuestion[];
      }>('/api/cbt/session/submit', {
        method: 'POST',
        body: JSON.stringify({
          sessionId,
          answers: answersRef.current,
        }),
      });

      setExamResult(data.summary);
      if (data.evaluatedQuestions && data.evaluatedQuestions.length > 0) {
        setEvaluatedQuestions(data.evaluatedQuestions);
      }
      setExamPhase('submitted');

      try {
        localStorage.removeItem(ACTIVE_CBT_STORAGE_KEY);
      } catch {
        // Ignore
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('apex_last_exam_result', JSON.stringify(data.summary));
        if (data.evaluatedQuestions) {
          localStorage.setItem(
            'apex_last_evaluated_questions',
            JSON.stringify(data.evaluatedQuestions)
          );
        }
        window.dispatchEvent(new CustomEvent('apex_exam_completed', { detail: data.summary }));
      }
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Gagal mengirim jawaban ke server. Klik "Coba Kumpulkan Ulang".'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [sessionId, isSubmitting]);

  // 3. CBT Countdown Timer (paused when tab hidden to another dashboard view)
  useEffect(() => {
    if (examResult || examPhase !== 'in_progress' || !isVisible) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examResult, examPhase, isVisible]);

  // 4. Periodic 15-second Server Heartbeat Sync
  useEffect(() => {
    if (examResult || examPhase !== 'in_progress' || !sessionId || !isVisible) return;

    const heartbeat = setInterval(() => {
      void apiClient('/api/cbt/session/heartbeat', {
        method: 'POST',
        body: JSON.stringify({
          sessionId,
          answers: answersRef.current,
          telemetryEvent: { eventType: 'HEARTBEAT_SYNC' },
        }),
      }).catch(() => {});
    }, 15000);

    return () => clearInterval(heartbeat);
  }, [examResult, examPhase, sessionId, isVisible]);

  // 5. Strict Auto-Submit Watcher (Single-shot guard prevents infinite retry loop)
  useEffect(() => {
    if (
      secondsRemaining === 0 &&
      examPhase === 'in_progress' &&
      !examResult &&
      !isSubmitting &&
      sessionId &&
      !autoSubmitAttemptedRef.current
    ) {
      autoSubmitAttemptedRef.current = true;
      const timer = setTimeout(() => {
        void executeSubmitExam();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [secondsRemaining, examPhase, examResult, isSubmitting, sessionId, executeSubmitExam]);

  // 6. Anti-Cheat Visibility Detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !examResult && examPhase === 'in_progress' && isVisible) {
        setAntiCheatAlert(
          'Peringatan Integritas: Anda terdeteksi berpindah tab! Event dicatat di audit log ujian.'
        );
        if (sessionId) {
          void apiClient('/api/cbt/session/heartbeat', {
            method: 'POST',
            body: JSON.stringify({
              sessionId,
              answers: answersRef.current,
              telemetryEvent: { eventType: 'TAB_SWITCH' },
            }),
          }).catch(() => {});
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [sessionId, examResult, examPhase, isVisible]);

  const currentQ = questions[currentIndex];

  // Real-time per-question pacing tracking
  useEffect(() => {
    if (examResult || !currentQ || examPhase !== 'in_progress' || !isVisible) return;
    const interval = setInterval(() => {
      setAnswers((prev) => {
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
  }, [currentQ, examResult, examPhase, isVisible]);

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        response: optionId,
        timeSpentSec: prev[currentQ.id]?.timeSpentSec || 0,
        confidence: prev[currentQ.id]?.confidence || 'MEDIUM',
      },
    }));
  };

  const handleSetConfidence = (level: 'HIGH' | 'MEDIUM' | 'LOW') => {
    if (!currentQ) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        response: prev[currentQ.id]?.response || '',
        timeSpentSec: prev[currentQ.id]?.timeSpentSec || 0,
        confidence: level,
      },
    }));
    setDoubtList((prev) => ({
      ...prev,
      [currentQ.id]: level === 'LOW',
    }));
  };

  const toggleDoubt = () => {
    if (!currentQ) return;
    const nextDoubt = !doubtList[currentQ.id];
    setDoubtList((prev) => ({
      ...prev,
      [currentQ.id]: nextDoubt,
    }));
    setAnswers((prev) => {
      const existing = prev[currentQ.id] || { response: '', timeSpentSec: 0 };
      return {
        ...prev,
        [currentQ.id]: {
          ...existing,
          confidence: nextDoubt
            ? 'LOW'
            : existing.confidence === 'LOW'
            ? 'MEDIUM'
            : existing.confidence || 'MEDIUM',
        },
      };
    });
  };

  const requestFormatChange = (newMode: 'drill' | 'sprint' | 'full') => {
    if (newMode === examMode) return;
    if (newMode === 'full' && user && user.tier === 'FREE' && user.role !== 'ADMIN') {
      openUpgradeModal();
      return;
    }
    const hasAnyAnswer = Object.values(answers).some((a) => !!a.response);
    if (hasAnyAnswer && !examResult) {
      setPendingFormatChange(newMode);
    } else {
      setExamMode(newMode);
      void startNewSimulation(newMode);
    }
  };

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s
      .toString()
      .padStart(2, '0')}`;
  };

  const socraticTargetQuestion: SocraticQuestionPayload | null =
    activeReviewQuestionForSocratic ||
    (currentQ
      ? {
          id: currentQ.id,
          subtest: currentQ.subtest,
          topic: currentQ.topic,
          subtopic: currentQ.subtopic,
          promptHtml: currentQ.promptHtml,
        }
      : null);

  // SUBMITTED VIEW
  if (examResult) {
    const reviewQuestionsPool: EvaluatedQuestion[] = evaluatedQuestions;
    const filteredReviewQuestions = reviewQuestionsPool.filter((q) => {
      if (selectedReviewFilter === 'WRONG') return !q.isCorrect;
      if (selectedReviewFilter === 'CORRECT') return q.isCorrect;
      return true;
    });
    const violationsCount = examResult.telemetryViolations ?? 0;
    const targetEval = examResult.targetEvaluation ?? null;
    const targetReadiness = targetEval?.readiness ?? null;
    const targetPriorityKeys = targetEval?.strategy.prioritySubtests ?? [];
    const weakestPriority =
      targetPriorityKeys.length > 0
        ? [...targetPriorityKeys].sort((a, b) => {
            const accA = examResult.subtestBreakdown[a]?.accuracy ?? 100;
            const accB = examResult.subtestBreakdown[b]?.accuracy ?? 100;
            return accA - accB;
          })[0]
        : 'PENGETAHUAN_KUANTITATIF';
    const weakestPriorityLabel = SUBTEST_LABELS[weakestPriority]?.short || weakestPriority;
    const targetTierBadge =
      targetReadiness?.tier === 'SAFE'
        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
        : targetReadiness?.tier === 'TARGET'
        ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
        : 'bg-amber-100 text-amber-900 border-amber-300';
    const targetTierLabel =
      targetReadiness?.tier === 'SAFE'
        ? 'Pilihan Aman (SAFE)'
        : targetReadiness?.tier === 'TARGET'
        ? 'Realistis (TARGET)'
        : 'Perlu Lompatan Skor (AMBITIOUS)';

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
              <p className="text-sm text-[#7A8290]">
                Skor terstandarisasi UTBK berbasis Item Response Theory &amp; Maximum A Posteriori (MAP)
              </p>
            </div>

            <div className="bg-white border border-[#929AAB]/40 rounded-2xl p-4 text-center min-w-[180px] shadow-sm">
              <span className="text-xs uppercase font-mono tracking-wider text-indigo-600 font-semibold">
                Skor Akhir UTBK
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 mt-1">
                {examResult.totalIrtScore}
              </div>
              <span className="text-[11px] text-[#7A8290]">Skala Resmi [200 - 900]</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#7A8290]">Kemampuan Laten (θ)</span>
              <div className="text-xl font-bold text-[#393E46] mt-0.5">
                {examResult.theta > 0 ? `+${examResult.theta}` : examResult.theta}
              </div>
              <span className="text-[10px] text-[#7A8290]">SE: ±{examResult.standardError}</span>
            </div>
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#7A8290]">Akurasi Soal</span>
              <div className="text-xl font-bold text-emerald-600 mt-0.5">
                {examResult.accuracyPercentage}%
              </div>
              <span className="text-[10px] text-[#7A8290]">
                {examResult.correctItems} dari {examResult.totalItems} benar
              </span>
            </div>
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#7A8290]">Masuk &quot;Buku Dosa&quot;</span>
              <div className="text-xl font-bold text-amber-600 mt-0.5">
                {examResult.vaultItemsEnqueued} Soal
              </div>
              <span className="text-[10px] text-[#7A8290]">Dijadwalkan FSRS Day-1</span>
            </div>
            <div className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 shadow-sm">
              <span className="text-xs text-[#7A8290]">Status Integritas</span>
              <div
                className={`text-xl font-bold mt-0.5 ${
                  violationsCount > 0 || examResult.isLateSubmission
                    ? 'text-amber-600'
                    : 'text-indigo-600'
                }`}
              >
                {violationsCount > 0
                  ? `${violationsCount} Peringatan`
                  : examResult.isLateSubmission
                  ? 'Terlambat'
                  : 'Terverifikasi'}
              </div>
              <span className="text-[10px] text-[#7A8290]">
                {violationsCount > 0
                  ? 'Perpindahan tab tercatat'
                  : 'Lockdown Sync Valid'}
              </span>
            </div>
          </div>

          <h3 className="text-base font-semibold text-[#393E46] mb-3">
            Breakdown Penguasaan Kognitif per Subtes:
          </h3>
          {targetEval && (
            <div className="mb-6 p-5 rounded-2xl bg-gradient-to-br from-white to-indigo-50/40 border border-indigo-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                    Evaluasi Kesiapan Target PTN &amp; Program Studi
                  </span>
                  <h4 className="text-base font-bold text-[#393E46] mt-0.5">
                    {targetEval.universityName} — {targetEval.programName}
                  </h4>
                  <p className="text-xs text-[#7A8290]">
                    {targetEval.facultyName} • {targetEval.category} • Klaster:{' '}
                    <strong className="text-[#393E46]">{targetEval.strategy.clusterLabel}</strong>
                  </p>
                </div>
                {targetReadiness && (
                  <div className="flex items-center gap-3 bg-white px-3.5 py-2 rounded-xl border border-indigo-200 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] text-[#7A8290] block">Peluang Lolos</span>
                      <span className="font-mono text-lg font-extrabold text-indigo-700">
                        {Math.round(targetReadiness.passProbability * 100)}%
                      </span>
                    </div>
                    <div className="h-7 w-px bg-[#929AAB]/30" />
                    <div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${targetTierBadge}`}>
                        {targetTierLabel}
                      </span>
                      <div className="text-[11px] font-mono text-[#393E46] mt-1">
                        Skor {examResult.totalIrtScore} vs PG {targetEval.estimatedCutoff} (
                        <strong
                          className={
                            targetReadiness.scoreDelta >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }
                        >
                          {targetReadiness.scoreDelta >= 0
                            ? `+${targetReadiness.scoreDelta}`
                            : targetReadiness.scoreDelta}
                        </strong>
                        )
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#393E46]">
                  Subtes Prioritas Jurusan (Target penguasaan ≥ {targetEval.strategy.targetMasteryPercent}%):
                </div>
                <div className="flex flex-wrap gap-2">
                  {targetPriorityKeys.map((key) => {
                    const stat = examResult.subtestBreakdown[key];
                    const label = SUBTEST_LABELS[key]?.short || key;
                    const metTarget = stat
                      ? stat.accuracy >= targetEval.strategy.targetMasteryPercent
                      : false;
                    return (
                      <span
                        key={key}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                          !stat
                            ? 'bg-white text-[#7A8290] border-[#929AAB]/30'
                            : metTarget
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-rose-50 text-rose-800 border-rose-300'
                        }`}
                      >
                        {label}: {stat ? `${stat.accuracy}%` : 'Belum diuji di sesi ini'}
                      </span>
                    );
                  })}
                </div>
                <p className="text-xs text-[#393E46]/85 leading-relaxed">
                  {targetEval.strategy.focusNote}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => void startNewSimulation('drill', weakestPriority)}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Drill Kilat 5 Soal {weakestPriorityLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'ptn' }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#EEEEEE] border border-[#929AAB]/40 text-[#393E46] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-cyan-700" />
                  <span>Lihat / Ubah di Kompas PTN</span>
                </button>
              </div>
            </div>
          )}
          <div className="space-y-3">
            {Object.entries(examResult.subtestBreakdown).map(([subtest, stat]) => {
              const isPriorityForTarget =
                examResult.targetEvaluation?.strategy.prioritySubtests.includes(subtest) ?? false;
              return (
                <div
                  key={subtest}
                  className="bg-white border border-[#929AAB]/30 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-medium text-sm text-[#393E46]">
                        {subtest.replace(/_/g, ' ')}
                      </h4>
                      {isPriorityForTarget && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Prioritas Prodi
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#7A8290]">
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
              );
            })}
          </div>

          {/* Metacognition & Pacing */}
          <div className="mt-8 pt-6 border-t border-[#929AAB]/30 space-y-6">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-bold text-[#393E46]">
                Analisis Metakognisi &amp; Manajemen Waktu (Calibration Engine)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8290]">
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
                    <span className="text-[10px] text-emerald-600 block mt-0.5">Benar &amp; Yakin</span>
                  </div>

                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl">
                    <span className="text-rose-700 block mb-1">🔴 Fatal Blindspot</span>
                    <span className="text-lg font-bold text-rose-800">
                      {examResult.metacognition?.fatalBlindspots.length || 0} Soal
                    </span>
                    <span className="text-[10px] text-rose-600 block mt-0.5">
                      Salah padahal Yakin!
                    </span>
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
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Salah &amp; Sadar Ragu
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#929AAB]/30 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8290]">
                    Pacing &amp; Ketahanan Mental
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
                      <span className="text-[10px] font-normal text-[#7A8290] ml-1.5">
                        (Target: &lt; 67s)
                      </span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-2.5 bg-[#F7F7F7] rounded-xl border border-[#929AAB]/20">
                    <span className="text-[#393E46]">Rush Guesses (&lt; 15 detik):</span>
                    <span
                      className={`font-mono font-bold ${
                        (examResult.pacing?.rushGuessesCount || 0) > 0
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {examResult.pacing?.rushGuessesCount || 0} butir
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-2.5 bg-[#F7F7F7] rounded-xl border border-[#929AAB]/20">
                    <span className="text-[#393E46]">Freeze / Terjebak (&gt; 90 detik):</span>
                    <span
                      className={`font-mono font-bold ${
                        (examResult.pacing?.freezeQuestionsCount || 0) > 0
                          ? 'text-rose-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {examResult.pacing?.freezeQuestionsCount || 0} butir
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {examResult.metacognition && examResult.metacognition.fatalBlindspots.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-rose-800">
                      🚨 Peringatan Fatal Blindspot Terdeteksi (
                      {examResult.metacognition.fatalBlindspots.length} butir)
                    </h4>
                    <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                      Siswa menjawab <strong>salah</strong> padahal menandai keyakinan{' '}
                      <strong>100% Yakin</strong>. Butir-butir ini otomatis masuk ke{' '}
                      <strong>Buku Dosa FSRS dengan jadwal drill darurat (H+1)</strong>.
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

          {/* Tinjau Pembahasan Lengkap */}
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
                  <p className="text-xs text-[#7A8290] mt-0.5">
                    Kunci jawaban resmi, penalaran langkah demi langkah, dan diskusi AI Socratic
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPackageReview(!showPackageReview)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow shrink-0 cursor-pointer"
              >
                {showPackageReview ? (
                  <>
                    <span>Tutup Pembahasan</span>
                    <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 text-emerald-400" />
                    <span>Buka Pembahasan Lengkap ({reviewQuestionsPool.length} Soal)</span>
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {showPackageReview && (
              <div className="mt-5 space-y-4">
                <div className="p-4 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="font-semibold text-[#393E46] flex items-center gap-1">
                      <Filter className="w-3.5 h-3.5 text-[#7A8290]" /> Filter:
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedReviewFilter('ALL')}
                      className={`px-3 py-1.5 rounded-xl font-medium transition cursor-pointer ${
                        selectedReviewFilter === 'ALL'
                          ? 'bg-[#393E46] text-white shadow-sm'
                          : 'bg-[#EEEEEE] text-[#393E46] hover:bg-[#E0E0E0]'
                      }`}
                    >
                      Semua ({reviewQuestionsPool.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedReviewFilter('WRONG')}
                      className={`px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1 cursor-pointer ${
                        selectedReviewFilter === 'WRONG'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                      }`}
                    >
                      Salah / Dilewati ({reviewQuestionsPool.filter((q) => !q.isCorrect).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedReviewFilter('CORRECT')}
                      className={`px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1 cursor-pointer ${
                        selectedReviewFilter === 'CORRECT'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      Benar ({reviewQuestionsPool.filter((q) => q.isCorrect).length})
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs text-[#7A8290] font-medium mr-1">Nomor:</span>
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
                        >
                          {idx + 1}
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredReviewQuestions.map((q) => {
                    const originalIndex = reviewQuestionsPool.findIndex((orig) => orig.id === q.id);
                    return (
                      <div
                        key={q.id}
                        id={`review-q-${q.id}`}
                        className="p-5 sm:p-6 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm scroll-mt-20"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#929AAB]/20 mb-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-1 rounded-lg bg-[#393E46] text-white text-xs font-mono font-bold">
                              Soal #{originalIndex + 1}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-[#EEEEEE] text-[#393E46] text-xs font-semibold border border-[#929AAB]/30">
                              {q.subtest.replace(/_/g, ' ')}
                            </span>
                            <span className="text-xs text-[#7A8290]">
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
                              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-600 text-white">
                                🚨 Fatal Blindspot
                              </span>
                            )}
                            {q.isLuckyGuess && (
                              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 text-white">
                                🟡 Lucky Guess
                              </span>
                            )}
                            <span className="text-xs font-mono text-[#7A8290] bg-[#EEEEEE] px-2.5 py-1 rounded-lg border border-[#929AAB]/20">
                              ⏱ {q.timeSpentSec} detik
                            </span>
                          </div>
                        </div>

                        <div className="mb-5 text-sm text-[#393E46] leading-relaxed">
                          <MathRenderer content={q.promptHtml} />
                        </div>

                        {q.questionType === 'NUMERIC_INPUT' ? (
                          <div className="mb-5 p-3.5 rounded-xl bg-[#F7F7F7] border border-[#929AAB]/30 text-xs space-y-1">
                            <div>
                              Jawaban Anda:{' '}
                              <strong className={q.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                                {q.userResponse || '(Kosong)'}
                              </strong>
                            </div>
                            <div>
                              Kunci Jawaban:{' '}
                              <strong className="text-emerald-700">{q.correctAnswer}</strong>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2 mb-5">
                            {q.options.map((opt) => {
                              const isUserChoice = q.userResponse === opt.id;
                              const isCorrectChoice = q.correctAnswer === opt.id;

                              let optStyle = 'bg-[#F7F7F7] border-[#929AAB]/20 text-[#393E46]';
                              let badge = null;

                              if (isCorrectChoice && isUserChoice) {
                                optStyle =
                                  'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-400 font-semibold';
                                badge = (
                                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-200 text-emerald-800">
                                    ✓ Jawaban Anda Benar (Kunci)
                                  </span>
                                );
                              } else if (isCorrectChoice) {
                                optStyle =
                                  'bg-emerald-50/80 border-emerald-500 text-emerald-900 ring-2 ring-emerald-300 font-medium';
                                badge = (
                                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-200 text-emerald-800">
                                    Kunci Jawaban Resmi
                                  </span>
                                );
                              } else if (isUserChoice) {
                                optStyle =
                                  'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-300';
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
                        )}

                        <div className="p-4 sm:p-5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/30">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-[#929AAB]/20">
                            <span className="text-xs font-bold text-[#393E46] flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-indigo-600" />
                              <span>Pembahasan Langkah &amp; Konsep Kunci:</span>
                            </span>

                            <button
                              type="button"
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
                              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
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
                type="button"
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
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'radar' }));
                  }
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white font-semibold text-xs sm:text-sm transition shadow cursor-pointer"
              >
                <BarChart3 className="w-4 h-4" /> Radar Kognitif &amp; PTN
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <button
                type="button"
                onClick={() => {
                  setExamPhase('lobby');
                  setExamResult(null);
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#EEEEEE] text-[#393E46] font-semibold text-xs sm:text-sm transition border border-[#929AAB]/40 shadow-sm cursor-pointer"
              >
                Kembali ke Lobi Ujian
              </button>

              <button
                type="button"
                onClick={() => void startNewSimulation(examMode)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm transition shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Ujian Baru
              </button>
            </div>
          </div>
        </div>

        {/* Socratic Modal mounted inside Result Review view */}
        {socraticTargetQuestion && (
          <SocraticModal
            isOpen={isSocraticOpen}
            onClose={() => {
              setIsSocraticOpen(false);
              setActiveReviewQuestionForSocratic(null);
            }}
            question={socraticTargetQuestion}
          />
        )}
      </div>
    );
  }

  // AUTH GUARD
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center border border-indigo-500/30 glow-primary">
          <div className="w-16 h-16 rounded-2xl bg-indigo-100 border border-indigo-300 text-indigo-700 flex items-center justify-center mx-auto mb-5 shadow-sm">
            <Lock className="w-8 h-8" />
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 inline-flex items-center gap-1.5 mb-3">
            <Shield className="w-3.5 h-3.5" /> Akses Terbatas • Akun Pejuang Diperlukan
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mb-3">
            Daftar atau Masuk untuk Mengikuti Ujian CBT
          </h2>

          <p className="text-sm text-[#7A8290] max-w-lg mx-auto leading-relaxed mb-8">
            Platform memerlukan identitas pejuang terdaftar agar sistem dapat mengalibrasi kemampuan laten IRT 3PL (θ), menjadwalkan repetisi kesalahan ke <strong>Buku Dosa (FSRS)</strong>, dan memproyeksikan peluang kelulusan PTN Anda secara akurat.
          </p>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={openAuthModal}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Masuk / Buat Akun Baru</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LOBBY VIEW
  if (examPhase === 'lobby') {
    return (
      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">
        <div className="bg-white border border-[#929AAB]/30 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>APEX CBT ENGINE • STANDAR IRT 3PL 2027</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#393E46] tracking-tight">
                Lobi Simulasi &amp; Ujian Diagnostik CBT
              </h1>
              <p className="text-sm text-[#7A8290] max-w-2xl leading-relaxed">
                Pilih format simulasi sesuai target belajar Anda. Skor dihitung menggunakan pemodelan Item Response Theory (IRT 3PL) dan seluruh butir salah/ragu akan otomatis disinkronisasi ke Buku Dosa (FSRS).
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="p-3.5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/25 text-center min-w-[130px]">
                <span className="block text-[11px] text-[#7A8290] font-medium">Bank Soal HOTS</span>
                <span className="text-lg font-bold text-[#393E46]">54 Soal</span>
                <span className="block text-[10px] text-emerald-600 font-semibold">
                  Terkalibrasi IRT
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/25 text-center min-w-[130px]">
                <span className="block text-[11px] text-[#7A8290] font-medium">Subtes SNBT</span>
                <span className="text-lg font-bold text-[#393E46]">7 Subtes</span>
                <span className="block text-[10px] text-indigo-600 font-semibold">Resmi BP3</span>
              </div>
            </div>
          </div>
        </div>

        {startError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{startError}</span>
            </div>
            <button
              type="button"
              onClick={() => setStartError(null)}
              className="font-bold text-rose-700 hover:text-rose-950 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {savedSessionInfo && (
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-400/80 rounded-3xl p-6 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>Sesi Simulasi Aktif Tersimpan di Perangkat</span>
                </div>
                <h3 className="text-lg font-bold text-[#393E46]">
                  Lanjutkan{' '}
                  {savedSessionInfo.examMode === 'drill'
                    ? 'Drill Kilat 5 Soal'
                    : savedSessionInfo.examMode === 'sprint'
                    ? 'Sprint Diagnostik'
                    : 'Simulasi Akbar'}{' '}
                  ({savedSessionInfo.packageCode})
                </h3>
                <p className="text-xs text-[#393E46]/80 flex flex-wrap items-center gap-3">
                  <span>
                    <strong>{savedSessionInfo.answeredCount}</strong> dari{' '}
                    {savedSessionInfo.totalCount} butir dijawab
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-mono text-emerald-800 font-bold">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    Sisa Waktu: {formatTime(savedSessionInfo.remainingSec)}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={discardSavedSession}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-rose-200 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Cache</span>
                </button>

                <button
                  type="button"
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Drill Kilat Card */}
          <div className="group bg-white border border-[#929AAB]/30 hover:border-cyan-500 rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 shadow-sm hover:shadow-lg">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-700 flex items-center justify-center border border-cyan-500/20">
                  <Target className="w-6 h-6 text-cyan-700" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-200 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 10 Menit
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Fokus
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#393E46] group-hover:text-cyan-700 transition">
                  Drill Kilat 5 Soal / Subtes
                </h3>
                <p className="text-xs text-[#7A8290] mt-1.5 leading-relaxed">
                  Latihan singkat anti-jenuh untuk langsung menambal subtes terlemah Anda dalam 10 menit.
                </p>
              </div>

              <div className="pt-2 border-t border-[#929AAB]/20 space-y-2">
                <label className="block text-[11px] font-semibold text-[#393E46]">
                  Pilih Subtes Target:
                </label>
                <select
                  value={selectedDrillSubtest}
                  onChange={(e) => setSelectedDrillSubtest(e.target.value)}
                  className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl px-3 py-2 text-xs font-medium text-[#393E46] focus:outline-none focus:border-cyan-600 cursor-pointer"
                >
                  {DRILL_SUBTEST_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 pt-3">
              <button
                type="button"
                disabled={isStarting}
                onClick={() => void startNewSimulation('drill', selectedDrillSubtest)}
                className="w-full py-3.5 px-4 rounded-2xl bg-cyan-700 hover:bg-cyan-800 disabled:opacity-50 text-white font-bold text-xs sm:text-sm transition shadow flex items-center justify-center gap-2 cursor-pointer"
              >
                <Target className="w-4 h-4" />
                <span>{isStarting ? 'Menyiapkan...' : 'Mulai Drill 5 Soal'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sprint Card */}
          <div className="group bg-white border border-[#929AAB]/30 hover:border-amber-400 rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 shadow-sm hover:shadow-lg">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="w-13 h-13 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/20">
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
                <p className="text-xs text-[#7A8290] mt-1.5 leading-relaxed">
                  Evaluasi adaptif kilat 2 butir per subtes untuk mendiagnosis kelemahan konseptual dan mengkalibrasi indeks metakognisi tanpa memakan waktu lama.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#929AAB]/20 text-xs text-[#393E46]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>14 Butir Soal HOTS</strong> (2 butir x 7 subtes SNBT)
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Kalkulasi Skor IRT 3PL &amp; Theta (θ) Instan</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Deteksi Fatal Blindspot &amp; Pacing Rush</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Auto-enrol ke Buku Dosa (FSRS v5)</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                type="button"
                disabled={isStarting}
                onClick={() => void startNewSimulation('sprint')}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#393E46] hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-sm transition shadow flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>{isStarting ? 'Menyiapkan Soal...' : 'Mulai Sprint 14 Soal Sekarang'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Full Exam Card */}
          <div className="group bg-white border border-[#929AAB]/30 hover:border-indigo-400 rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 shadow-sm hover:shadow-lg relative overflow-hidden">
            <div className="absolute top-4 right-4">
              {user.tier === 'PRO' || user.role === 'ADMIN' ? (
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
                <div className="w-13 h-13 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center border border-indigo-500/20">
                  <Flame className="w-7 h-7 text-indigo-600" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#393E46] group-hover:text-indigo-600 transition">
                  Simulasi Akbar UTBK 54 Soal
                </h3>
                <p className="text-xs text-[#7A8290] mt-1.5 leading-relaxed">
                  Kondisi tryout riil sesuai regulasi standar BP3 Kemendikbudristek untuk menguji stamina mental dan akurasi tryout sesungguhnya.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#929AAB]/20 text-xs text-[#393E46]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>
                    <strong>54 Soal HOTS Lengkap</strong> (7 Subtes SNBT Penuh)
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Durasi 195 Menit dengan Timer Regulasi UTBK</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Proyeksi Lolos Kompas PTN &amp; Analisis Rasio Keketatan</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Akses AI Socratic Mentor Anti-Spoiler</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4">
              {user.tier === 'PRO' || user.role === 'ADMIN' ? (
                <button
                  type="button"
                  disabled={isStarting}
                  onClick={() => void startNewSimulation('full')}
                  className="w-full py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-sm transition shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>
                    {isStarting ? 'Menyiapkan Soal...' : 'Mulai Simulasi Akbar 54 Soal'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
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
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <p className="text-[#7A8290] text-sm">Belum ada soal dimuat untuk sesi ini.</p>
        <button
          type="button"
          onClick={() => setExamPhase('lobby')}
          className="px-4 py-2 rounded-xl bg-[#393E46] text-white text-xs font-semibold cursor-pointer"
        >
          Kembali ke Lobi Ujian
        </button>
      </div>
    );
  }

  const isDoubt = doubtList[currentQ?.id] || false;
  const currentAnswer = answers[currentQ?.id]?.response || '';
  const totalAnsweredCount = countAnswered(answers);

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      {antiCheatAlert && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-400 rounded-xl flex items-center justify-between text-amber-900 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{antiCheatAlert}</span>
          </div>
          <button
            type="button"
            onClick={() => setAntiCheatAlert(null)}
            className="text-amber-700 hover:text-amber-950 text-xs underline ml-2 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {submitError && (
        <div className="mb-4 p-3.5 bg-rose-50 border border-rose-400 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-rose-900 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{submitError}</span>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void executeSubmitExam()}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer shrink-0"
          >
            Coba Kumpulkan Ulang
          </button>
        </div>
      )}

      {resumeNotification && (
        <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center justify-between text-emerald-900 text-xs sm:text-sm shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{resumeNotification}</span>
          </div>
          <button
            type="button"
            onClick={() => setResumeNotification(null)}
            className="text-emerald-700 hover:text-emerald-950 font-semibold text-xs ml-2 underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Mode Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[#7A8290] font-medium">Format Simulasi UTBK 2027:</span>
          <div className="inline-flex rounded-xl bg-[#EEEEEE] border border-[#929AAB]/30 p-1">
            <button
              type="button"
              onClick={() => requestFormatChange('drill')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                examMode === 'drill'
                  ? 'bg-[#393E46] text-white shadow'
                  : 'text-[#393E46] hover:bg-white/60'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-cyan-500" />
              <span>Drill Kilat (5 Soal)</span>
            </button>
            <button
              type="button"
              onClick={() => requestFormatChange('sprint')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                examMode === 'sprint'
                  ? 'bg-[#393E46] text-white shadow'
                  : 'text-[#393E46] hover:bg-white/60'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Sprint Diagnostik (14 Soal)</span>
            </button>
            <button
              type="button"
              onClick={() => requestFormatChange('full')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                examMode === 'full'
                  ? 'bg-[#393E46] text-white shadow'
                  : 'text-[#393E46] hover:bg-white/60'
              }`}
            >
              <span>Simulasi Akbar (54 Soal)</span>
              {user.tier !== 'PRO' && user.role !== 'ADMIN' && (
                <span className="px-1.5 py-0.5 text-[9px] font-black bg-amber-400 text-slate-950 rounded uppercase">
                  PRO
                </span>
              )}
            </button>
          </div>
        </div>

        <span className="text-xs text-[#7A8290]">
          Total Bank Soal: <strong className="text-indigo-700">54 Soal HOTS</strong> Terkalibrasi IRT 3PL
        </span>
      </div>

      {/* Top Exam Header Bar */}
      <div className="bg-white rounded-2xl p-4 mb-6 border border-[#929AAB]/30 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowExitToLobbyModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] border border-[#929AAB]/30 text-[#393E46] text-xs font-semibold transition cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Lobi Ujian</span>
          </button>
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
            {packageCode}
          </span>
          <span className="px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
            {currentQ?.subtest.replace(/_/g, ' ')}
          </span>
          <span className="text-xs text-[#7A8290] hidden sm:inline">
            Topik: <strong className="text-[#393E46]">{currentQ?.topic}</strong> ({currentQ?.subtopic})
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsSocraticOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-800 text-xs font-semibold transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Saya Buntu (AI Mentor)</span>
          </button>

          <div
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono text-sm font-semibold ${
              secondsRemaining < 300
                ? 'bg-rose-50 border-rose-400 text-rose-700 animate-pulse'
                : 'bg-[#EEEEEE] border-[#929AAB]/30 text-[#393E46]'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTime(secondsRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Main CBT Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#929AAB]/30 shadow-sm min-h-[420px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#929AAB]/20">
                <span className="text-sm font-semibold text-[#393E46]">
                  Soal No. {currentIndex + 1} dari {questions.length}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#EEEEEE] text-[#393E46] border border-[#929AAB]/30">
                  {currentQ?.questionType === 'NUMERIC_INPUT'
                    ? 'Isian Singkat Numerik'
                    : currentQ?.questionType === 'COMPLEX_CHOICE'
                    ? 'Pilihan Ganda Kompleks'
                    : 'Pilihan Ganda Tunggal'}
                </span>
              </div>

              <div className="text-base text-[#393E46] leading-relaxed mb-6">
                <MathRenderer content={currentQ?.promptHtml || ''} />
              </div>

              {currentQ?.questionType === 'NUMERIC_INPUT' ? (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#393E46]">
                    Masukkan Jawaban Numerik Anda:
                  </label>
                  <input
                    type="text"
                    value={currentAnswer}
                    onChange={(e) => handleSelectOption(e.target.value)}
                    placeholder="Contoh: 42 atau 3.5"
                    className="w-full sm:max-w-xs bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl px-4 py-3 text-sm font-mono text-[#393E46] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  {currentQ?.options.map((opt) => {
                    const isSelected = currentAnswer === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(opt.id)}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-center gap-3.5 transition duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-600 text-[#393E46] font-medium shadow-sm'
                            : 'bg-[#F7F7F7] border-[#929AAB]/30 text-[#393E46] hover:bg-[#EEEEEE]'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                            isSelected
                              ? 'bg-[#393E46] text-[#F7F7F7]'
                              : 'bg-white text-[#393E46] border border-[#929AAB]/40'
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
              )}

              {/* Confidence Selector & Pacing Alert */}
              <div className="mt-6 pt-4 border-t border-[#929AAB]/20 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F7F7F7] p-3 rounded-xl border border-[#929AAB]/25">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-semibold text-[#393E46]">
                      Tingkat Keyakinan Jawaban:
                    </span>
                  </div>
                  <div className="inline-flex rounded-xl bg-[#EEEEEE] border border-[#929AAB]/30 p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => handleSetConfidence('HIGH')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        answers[currentQ?.id]?.confidence === 'HIGH'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-[#393E46] hover:bg-white'
                      }`}
                    >
                      🟢 Yakin (100%)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetConfidence('MEDIUM')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        (answers[currentQ?.id]?.confidence || 'MEDIUM') === 'MEDIUM'
                          ? 'bg-amber-600 text-white shadow'
                          : 'text-[#393E46] hover:bg-white'
                      }`}
                    >
                      🟡 Netral (70%)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetConfidence('LOW')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        answers[currentQ?.id]?.confidence === 'LOW'
                          ? 'bg-rose-600 text-white shadow'
                          : 'text-[#393E46] hover:bg-white'
                      }`}
                    >
                      🔴 Ragu (40%)
                    </button>
                  </div>
                </div>

                {(answers[currentQ?.id]?.timeSpentSec || 0) > 90 && (
                  <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-300 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        💡 <strong>Pacing Info:</strong> Anda telah berada di soal ini selama{' '}
                        <strong>{answers[currentQ?.id]?.timeSpentSec} detik</strong>.
                      </span>
                    </div>
                    {!doubtList[currentQ?.id] && (
                      <button
                        type="button"
                        onClick={toggleDoubt}
                        className="px-2.5 py-1 rounded-lg bg-amber-200/90 hover:bg-amber-300 text-amber-950 font-bold text-[11px] shrink-0 self-start sm:self-auto transition cursor-pointer"
                      >
                        Tandai Ragu &amp; Lanjut
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 mt-6 border-t border-[#929AAB]/20 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] disabled:opacity-40 text-[#393E46] text-xs font-medium transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Soal Sebelumnya
              </button>

              <button
                type="button"
                onClick={toggleDoubt}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  isDoubt
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-[#F7F7F7] border-[#929AAB]/40 text-[#393E46] hover:bg-[#EEEEEE]'
                }`}
              >
                <HelpCircle className="w-4 h-4" /> Ragu-Ragu
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))
                  }
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow-md cursor-pointer"
                >
                  Soal Berikutnya <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition shadow-lg cursor-pointer"
                >
                  <Send className="w-4 h-4" />{' '}
                  {isSubmitting ? 'Menghitung IRT...' : 'Kumpulkan Ujian'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-5 border border-[#929AAB]/30 shadow-sm sticky top-24">
            <h3 className="font-semibold text-sm text-[#393E46] mb-3">Navigasi Soal</h3>

            <div className="grid grid-cols-4 gap-2 mb-6">
              {questions.map((q, idx) => {
                const hasAnswered = Boolean(answers[q.id]?.response?.trim());
                const isDoubtItem = !!doubtList[q.id];
                const isCurrent = idx === currentIndex;

                let btnClass = 'bg-[#F7F7F7] border-[#929AAB]/30 text-[#393E46]';
                if (isDoubtItem) {
                  btnClass = 'bg-amber-100 border-amber-400 text-amber-900 font-bold';
                } else if (hasAnswered) {
                  btnClass = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                }

                if (isCurrent) {
                  btnClass += ' ring-2 ring-indigo-600 ring-offset-2 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg border text-xs flex items-center justify-center transition cursor-pointer ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] space-y-2 border-t border-[#929AAB]/25 pt-3 text-[#7A8290]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-500" />
                <span>Dijawab ({totalAnsweredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-200 border border-amber-500" />
                <span>Ragu-ragu ({Object.values(doubtList).filter(Boolean).length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#F7F7F7] border border-[#929AAB]/40" />
                <span>Belum dijawab ({questions.length - totalAnsweredCount})</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              disabled={isSubmitting}
              className="w-full mt-5 py-2.5 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold transition cursor-pointer"
            >
              Selesaikan Sesi
            </button>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#EEEEEE] border border-[#929AAB]/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 text-[#393E46]">
            <div className="flex items-center justify-between pb-3 border-b border-[#929AAB]/25">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#393E46]">
                    Konfirmasi Pengumpulan Ujian
                  </h3>
                  <span className="text-[11px] text-[#7A8290]">
                    {packageCode} •{' '}
                    {examMode === 'drill'
                      ? 'Drill Kilat 5 Soal'
                      : examMode === 'sprint'
                      ? 'Sprint Diagnostik 14 Soal'
                      : 'Simulasi Akbar 54 Soal'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="text-[#7A8290] hover:text-[#393E46] text-sm p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center">
                <span className="text-[10px] text-[#7A8290] uppercase font-bold block">
                  Total Soal
                </span>
                <span className="text-lg font-bold text-[#393E46]">{questions.length}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center">
                <span className="text-[10px] text-emerald-700 uppercase font-bold block">
                  Dijawab
                </span>
                <span className="text-lg font-bold text-emerald-600">{totalAnsweredCount}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center">
                <span className="text-[10px] text-rose-700 uppercase font-bold block">Kosong</span>
                <span className="text-lg font-bold text-rose-600">
                  {questions.length - totalAnsweredCount}
                </span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#929AAB]/30 text-center">
                <span className="text-[10px] text-amber-700 uppercase font-bold block">
                  Ragu-ragu
                </span>
                <span className="text-lg font-bold text-amber-600">
                  {Object.values(doubtList).filter(Boolean).length}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  const firstUnansweredIdx = questions.findIndex(
                    (q) => !answers[q.id]?.response?.trim()
                  );
                  if (firstUnansweredIdx !== -1) {
                    setCurrentIndex(firstUnansweredIdx);
                  }
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7F7F7] border border-[#929AAB]/40 text-xs font-semibold text-[#393E46] transition cursor-pointer"
              >
                {questions.length - totalAnsweredCount > 0
                  ? 'Periksa Soal Kosong'
                  : 'Kembali ke Ujian'}
              </button>

              <button
                type="button"
                onClick={() => void executeSubmitExam()}
                disabled={isSubmitting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Mengkalkulasi IRT 3PL...' : 'Ya, Kumpulkan Sekarang'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Format Change Guard Modal */}
      {pendingFormatChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#EEEEEE] border border-[#929AAB]/40 rounded-3xl p-6 shadow-2xl space-y-4 text-[#393E46]">
            <h3 className="font-bold text-base">Ganti Format Simulasi?</h3>
            <p className="text-xs leading-relaxed">
              Anda telah mengisi <strong>{totalAnsweredCount} butir soal</strong>. Mengganti format akan memulai paket soal baru.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingFormatChange(null)}
                className="px-4 py-2 rounded-xl bg-white border border-[#929AAB]/40 text-xs font-semibold cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingFormatChange;
                  setPendingFormatChange(null);
                  setExamMode(target);
                  void startNewSimulation(target);
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Mulai Sesi Baru
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit To Lobby Guard Modal */}
      {showExitToLobbyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#EEEEEE] border border-[#929AAB]/40 rounded-3xl p-6 shadow-2xl space-y-4 text-[#393E46]">
            <h3 className="font-bold text-base">Kembali ke Lobi Ujian?</h3>
            <p className="text-xs leading-relaxed">
              Jawaban yang telah Anda pilih ({totalAnsweredCount} butir) dan sisa waktu (
              <strong>{formatTime(secondsRemaining)}</strong>) akan langsung disimpan ke perangkat.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitToLobbyModal(false)}
                className="px-4 py-2 rounded-xl bg-white border border-[#929AAB]/40 text-xs font-semibold cursor-pointer"
              >
                Lanjut Mengerjakan
              </button>
              <button
                type="button"
                onClick={() => {
                  flushStateToDisk();
                  setShowExitToLobbyModal(false);
                  setExamPhase('lobby');
                  setSavedSessionInfo({
                    packageCode,
                    answeredCount: totalAnsweredCount,
                    totalCount: questions.length,
                    remainingSec: secondsRemaining,
                    examMode,
                  });
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
              >
                Simpan &amp; Ke Lobi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Socratic AI Mentor Modal */}
      {socraticTargetQuestion && (
        <SocraticModal
          isOpen={isSocraticOpen}
          onClose={() => {
            setIsSocraticOpen(false);
            setActiveReviewQuestionForSocratic(null);
          }}
          question={socraticTargetQuestion}
        />
      )}
    </div>
  );
};
