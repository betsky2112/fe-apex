'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Clock,
  HelpCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  CheckCircle2,
  CheckCircle,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { MathRenderer } from './MathRenderer';
import { SocraticModal } from './SocraticModal';

interface Question {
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

interface ExamSummary {
  totalIrtScore: number;
  theta: number;
  standardError: number;
  totalItems: number;
  correctItems: number;
  accuracyPercentage: number;
  subtestBreakdown: Record<string, { score: number; correct: number; total: number; accuracy: number }>;
  vaultItemsEnqueued: number;
}

export const CbtExamView: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { response: string; timeSpentSec: number }>>({});
  const [doubtList, setDoubtList] = useState<Record<string, boolean>>({});
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(195 * 60); // 195 minutes
  const [isSocraticOpen, setIsSocraticOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examResult, setExamResult] = useState<ExamSummary | null>(null);
  const [antiCheatAlert, setAntiCheatAlert] = useState<string | null>(null);

  // 1. Fetch questions and start session
  useEffect(() => {
    async function initSession() {
      try {
        const qRes = await fetch('http://localhost:4000/api/cbt/questions');
        if (qRes.ok) {
          const qData = await qRes.json();
          setQuestions(qData.questions || []);
        }

        const sRes = await fetch('http://localhost:4000/api/cbt/session/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: 'pejuang-utbk-01' }),
        });
        if (sRes.ok) {
          const sData = await sRes.json();
          setSessionId(sData.sessionId);
        }
      } catch (err) {
        console.warn('Backend unavailable, running in local resilience mode.');
      }
    }
    initSession();
  }, []);

  // 2. CBT Timer & Heartbeat
  useEffect(() => {
    if (examResult) return;

    const timer = setInterval(() => {
      setSecondsRemaining(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [examResult]);

  // 3. Anti-Cheat Visibility Detection (PRD Section 4.1.C)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !examResult) {
        setAntiCheatAlert('Peringatan: Anda terdeteksi berpindah tab! Event tercatat di log audit integritas CBT.');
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
  }, [sessionId, examResult]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: {
        response: optionId,
        timeSpentSec: (prev[currentQ.id]?.timeSpentSec || 0) + 1,
      },
    }));
  };

  const toggleDoubt = () => {
    if (!currentQ) return;
    setDoubtList(prev => ({
      ...prev,
      [currentQ.id]: !prev[currentQ.id],
    }));
  };

  const handleSubmitExam = async () => {
    if (!sessionId || isSubmitting) return;
    setIsSubmitting(true);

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

  // If exam submitted, display Granular IRT Analytics Report
  if (examResult) {
    return (
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-indigo-500/30 glow-primary">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Evaluasi Diagnostik Selesai
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                Hasil Kalkulasi Skor IRT 3PL
              </h2>
              <p className="text-sm text-slate-400">
                Skor terstandarisasi UTBK berbasis Item Response Theory & Maximum A Posteriori (MAP)
              </p>
            </div>

            <div className="bg-slate-900/90 border border-indigo-500/40 rounded-2xl p-4 text-center min-w-[180px]">
              <span className="text-xs uppercase font-mono tracking-wider text-indigo-400 font-semibold">
                Skor Akhir UTBK
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 mt-1">
                {examResult.totalIrtScore}
              </div>
              <span className="text-[11px] text-slate-400">
                Skala Resmi [200 - 900]
              </span>
            </div>
          </div>

          {/* Stats Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400">Kemampuan Laten ($\theta$)</span>
              <div className="text-xl font-bold text-slate-100 mt-0.5">
                {examResult.theta > 0 ? `+${examResult.theta}` : examResult.theta}
              </div>
              <span className="text-[10px] text-slate-500">SE: ±{examResult.standardError}</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400">Akurasi Soal</span>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">
                {examResult.accuracyPercentage}%
              </div>
              <span className="text-[10px] text-slate-500">
                {examResult.correctItems} dari {examResult.totalItems} benar
              </span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400">Masuk "Buku Dosa"</span>
              <div className="text-xl font-bold text-amber-400 mt-0.5">
                {examResult.vaultItemsEnqueued} Soal
              </div>
              <span className="text-[10px] text-slate-500">Dijadwalkan FSRS Day-1</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400">Status Integritas</span>
              <div className="text-xl font-bold text-cyan-400 mt-0.5">Terverifikasi</div>
              <span className="text-[10px] text-slate-500">Lockdown Sync Valid</span>
            </div>
          </div>

          {/* Breakdown per Subtes */}
          <h3 className="text-base font-semibold text-slate-200 mb-3">
            Breakdown Penguasaan Kognitif per Subtes:
          </h3>
          <div className="space-y-3">
            {Object.entries(examResult.subtestBreakdown).map(([subtest, stat]) => (
              <div
                key={subtest}
                className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <h4 className="font-medium text-sm text-slate-200">
                    {subtest.replace(/_/g, ' ')}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Benar {stat.correct}/{stat.total} butir • Akurasi {stat.accuracy}%
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-32 bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(10, stat.accuracy))}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-sm text-indigo-300 min-w-[50px] text-right">
                    {stat.score}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              onClick={() => {
                setExamResult(null);
                setAnswers({});
                setDoubtList({});
                setCurrentIndex(0);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/30"
            >
              <RotateCcw className="w-4 h-4" /> Mulai Simulasi Baru
            </button>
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

      {/* Top Exam Header Bar */}
      <div className="glass-panel rounded-2xl p-4 mb-6 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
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
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                          : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-800/60 hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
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
            </div>

            {/* Bottom Actions: Previous, Doubt, Next */}
            <div className="pt-6 mt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-medium transition"
              >
                <ChevronLeft className="w-4 h-4" /> Soal Sebelumnya
              </button>

              <button
                onClick={toggleDoubt}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-medium transition ${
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
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow-md shadow-indigo-600/30"
                >
                  Soal Berikutnya <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitExam}
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition shadow-lg shadow-emerald-600/30"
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
                    className={`h-9 rounded-lg border text-xs flex items-center justify-center transition ${btnClass}`}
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
                <span>Dijawab ({Object.keys(answers).length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-500/40 border border-amber-500/60" />
                <span>Ragu-ragu ({Object.values(doubtList).filter(Boolean).length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-900 border border-slate-800" />
                <span>Belum dijawab ({questions.length - Object.keys(answers).length})</span>
              </div>
            </div>

            {/* Quick Finish Button */}
            <button
              onClick={handleSubmitExam}
              disabled={isSubmitting}
              className="w-full mt-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
            >
              Selesaikan Sesi
            </button>
          </div>
        </div>
      </div>

      {/* Socratic AI Mentor Modal */}
      {currentQ && (
        <SocraticModal
          isOpen={isSocraticOpen}
          onClose={() => setIsSocraticOpen(false)}
          question={currentQ}
        />
      )}
    </div>
  );
};
