'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Flame,
  Check,
  Sparkles,
  Calendar,
  Brain,
  Lock,
  Shield,
  UserCheck,
  Zap,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { MathRenderer } from './MathRenderer';
import { useAuth } from '../context/AuthContext';
import { apiClient, ApiError } from '../lib/api';

interface FsrsCardItem {
  id?: string;
  userId: string;
  questionId: string;
  stability: number;
  difficulty: number;
  state: number; // 0 New, 1 Learning, 2 Review, 3 Relearning
  reps: number;
  lapses: number;
  due: string;
  scheduledDays?: number;
  errorCategory?: string;
  isFatalBlindspot?: boolean;
  isLuckyGuess?: boolean;
  question: {
    id: string;
    subtest: string;
    topic: string;
    subtopic: string;
    promptHtml: string;
    options: { id: string; text: string }[];
    correctAnswer: string;
    explanationHtml: string;
  };
}

export const ErrorVaultView: React.FC = () => {
  const { user, openAuthModal } = useAuth();
  const [cards, setCards] = useState<FsrsCardItem[]>([]);
  const [filterMode, setFilterMode] = useState<'due' | 'all'>('due');
  const [dueCount, setDueCount] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedAttempt, setSelectedAttempt] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [isClearing, setIsClearing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const [lastReviewFeedback, setLastReviewFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCards = useCallback(
    async (mode: 'due' | 'all' = filterMode) => {
      if (!user) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await apiClient<{
          success: boolean;
          cards: FsrsCardItem[];
          dueCount: number;
          totalCount: number;
        }>('/api/vault/cards', {
          params: { filter: mode },
        });
        setCards(data.cards || []);
        setDueCount(data.dueCount ?? 0);
        setTotalCount(data.totalCount ?? 0);
        setCurrentIndex(0);
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat data Buku Dosa dari server.';
        setErrorMsg(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [user, filterMode]
  );

  const handleClearVault = async () => {
    if (!user || isClearing) return;
    setIsClearing(true);
    try {
      await apiClient('/api/vault/clear', { method: 'POST' });
      setCards([]);
      setDueCount(0);
      setTotalCount(0);
      setCurrentIndex(0);
      setSelectedAttempt(null);
      setShowExplanation(false);
      setShowResetModal(false);
      setLastReviewFeedback(
        'Buku Dosa telah berhasil dibersihkan menjadi 0 butir (Lembaran Bersih).'
      );
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Gagal mengosongkan Buku Dosa.';
      setErrorMsg(msg);
    } finally {
      setIsClearing(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) {
        void fetchCards(filterMode);
      } else {
        setIsLoading(false);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [user, filterMode, fetchCards]);

  const handleAttemptOption = (optionId: string) => {
    if (showExplanation) return;
    setSelectedAttempt(optionId);
    setShowExplanation(true);
  };

  const handleSurrender = () => {
    if (showExplanation) return;
    setSelectedAttempt('SURRENDER');
    setShowExplanation(true);
  };

  const handleReview = async (rating: '1' | '2' | '3' | '4') => {
    const card = cards[currentIndex];
    if (!card) return;

    try {
      const data = await apiClient<{
        success: boolean;
        nextScheduledIntervalDays: number;
      }>('/api/vault/review', {
        method: 'POST',
        body: JSON.stringify({
          questionId: card.questionId,
          rating,
        }),
      });

      const interval = data.nextScheduledIntervalDays;
      const labels: Record<string, string> = {
        '1': 'Again (Reset Stabilitas ke Day-1)',
        '2': `Hard (Dijadwalkan dalam ${interval} hari)`,
        '3': `Good (Stabilitas Naik! Jadwal review: ${interval} hari)`,
        '4': `Easy (Retensi Kuat! Jadwal review: ${interval} hari)`,
      };
      setLastReviewFeedback(labels[rating]);

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('apex_vault_reviewed'));
      }

      setShowExplanation(false);
      setSelectedAttempt(null);

      if (filterMode === 'due') {
        // Remove reviewed card from due deck immediately and re-sync counts
        const remaining = cards.filter((_, idx) => idx !== currentIndex);
        setCards(remaining);
        setDueCount(Math.max(0, remaining.length));
        if (currentIndex >= remaining.length) {
          setCurrentIndex(0);
        }
        if (remaining.length === 0) {
          void fetchCards('due');
        }
      } else if (currentIndex < cards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        void fetchCards('all');
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Gagal merekam sesi review FSRS.';
      setErrorMsg(msg);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center border border-amber-500/30 glow-primary">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center mx-auto mb-5 shadow-sm">
            <Lock className="w-8 h-8" />
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1.5 mb-3">
            <Shield className="w-3.5 h-3.5" /> Buku Dosa Terkunci
          </span>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mb-3">
            Masuk untuk Mengakses Buku Dosa (FSRS) Anda
          </h2>

          <p className="text-sm text-[#7A8290] max-w-lg mx-auto leading-relaxed mb-8">
            Buku Dosa menyimpan setiap butir kesalahan latihan Anda dan mengoptimalkan retensi jangka panjang melalui jadwal pengulangan otomatis berbasis model memori tiga komponen (Stabilitas, Kesulitan, dan Retrievability).
          </p>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={openAuthModal}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Masuk / Buat Akun Pejuang</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-[#7A8290] text-sm">Sinkronisasi Memori FSRS dari Buku Dosa...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4">
        <div className="rounded-3xl p-10 sm:p-12 text-center bg-[#EEEEEE] border border-[#929AAB]/30 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center mx-auto mb-5 shadow-sm">
            <Check className="w-8 h-8" />
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1.5 mb-3">
            {totalCount > 0
              ? `Semua Kartu Jatuh Tempo Selesai (${totalCount} tersimpan)`
              : 'Lembaran Bersih • 0 Butir Dosa'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mb-3">
            {totalCount > 0
              ? 'Target Review Hari Ini Tuntas!'
              : 'Buku Dosa Siap & Kosong (0 Butir)!'}
          </h2>
          <p className="text-[#7A8290] text-sm max-w-lg mx-auto mb-8 leading-relaxed">
            {totalCount > 0
              ? `Anda memiliki ${totalCount} kartu soal di Buku Dosa, dan seluruhnya masih berada dalam interval retensi aman (belum jatuh tempo hari ini).`
              : 'Belum ada butir soal kesalahan yang tercatat. Kerjakan simulasi CBT untuk memetakan kemampuan riil — setiap butir salah atau ragu akan otomatis masuk ke sini.'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {totalCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow cursor-pointer"
              >
                <Brain className="w-4 h-4" />
                <span>Latih Semua {totalCount} Kartu Sekarang</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('apex_navigate_tab', { detail: 'cbt' }));
                }
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow cursor-pointer"
            >
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Mulai Simulasi CBT Sekarang</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex] || cards[0];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-bold text-[#393E46]">Buku Dosa (FSRS Error Vault)</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 border border-amber-300 text-amber-800 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {dueCount} Jatuh Tempo / {totalCount} Total
            </span>
          </div>
          <p className="text-xs text-[#7A8290] mt-1">
            Penjadwalan retensi otomatis berbasis algoritma Free Spaced Repetition Scheduler
          </p>
        </div>

        {/* Filter Mode & Navigation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#EEEEEE] border border-[#929AAB]/30 p-1 text-xs">
            <button
              type="button"
              onClick={() => setFilterMode('due')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                filterMode === 'due'
                  ? 'bg-[#393E46] text-white'
                  : 'text-[#393E46] hover:bg-white/60'
              }`}
            >
              Jatuh Tempo ({dueCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-[#393E46] text-white'
                  : 'text-[#393E46] hover:bg-white/60'
              }`}
            >
              Semua ({totalCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (currentIndex > 0) {
                setCurrentIndex((prev) => prev - 1);
                setShowExplanation(false);
                setSelectedAttempt(null);
              }
            }}
            disabled={currentIndex === 0}
            className="p-2 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] disabled:opacity-30 border border-[#929AAB]/30 text-[#393E46] transition cursor-pointer"
            title="Kartu Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-xs text-[#393E46] font-mono bg-[#EEEEEE] px-3 py-2 rounded-xl border border-[#929AAB]/30">
            <Calendar className="w-4 h-4 text-[#393E46]" />
            <span>
              {currentIndex + 1} / {cards.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (currentIndex < cards.length - 1) {
                setCurrentIndex((prev) => prev + 1);
                setShowExplanation(false);
                setSelectedAttempt(null);
              }
            }}
            disabled={currentIndex === cards.length - 1}
            className="p-2 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] disabled:opacity-30 border border-[#929AAB]/30 text-[#393E46] transition cursor-pointer"
            title="Kartu Berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 transition cursor-pointer"
            title="Reset / Kosongkan Buku Dosa"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs flex items-center justify-between font-medium">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-700 hover:text-rose-950 font-bold ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {lastReviewFeedback && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs flex items-center justify-between animate-in fade-in font-medium">
          <span>✓ {lastReviewFeedback}</span>
          <button
            type="button"
            onClick={() => setLastReviewFeedback(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs ml-2 cursor-pointer font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Flashcard */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-[#929AAB]/30 min-h-[460px] flex flex-col justify-between glow-primary">
        <div>
          {/* Card Meta Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#929AAB]/25">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#393E46] text-[#F7F7F7]">
                {currentCard.question.subtest.replace(/_/g, ' ')}
              </span>
              {currentCard.isFatalBlindspot && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-600 text-white">
                  FATAL BLINDSPOT
                </span>
              )}
              {currentCard.isLuckyGuess && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-white">
                  LUCKY GUESS
                </span>
              )}
              <span className="text-xs text-[#7A8290]">
                {currentCard.question.topic} • {currentCard.question.subtopic}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px]">
                Daya Ingat:{' '}
                <strong>
                  {currentCard.stability >= 7
                    ? 'Kuat (7+ hari)'
                    : currentCard.stability >= 3
                    ? 'Sedang'
                    : 'Baru / Rentan Lupa'}
                </strong>{' '}
                ({currentCard.stability}d)
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 text-[11px]">
                Kesulitan: <strong>{currentCard.difficulty}/10</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 text-[11px]">
                Remediasi ke-<strong>{currentCard.lapses + 1}</strong>
              </span>
            </div>
          </div>

          <div className="text-base text-[#393E46] leading-relaxed mb-6">
            <MathRenderer content={currentCard.question.promptHtml} />
          </div>

          {!showExplanation && (
            <div className="mb-3 flex items-center justify-between text-xs text-[#7A8290]">
              <span className="font-semibold text-[#393E46] flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-indigo-600" />
                Uji Ingatan Anda (Active Recall):
              </span>
              <span>Pilih satu opsi yang Anda yakini benar</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
            {currentCard.question.options.map((opt) => {
              const isCorrectAnswer = opt.id === currentCard.question.correctAnswer;
              const isUserAttempt = selectedAttempt === opt.id;

              let style =
                'bg-[#F7F7F7] hover:bg-slate-100 border-[#929AAB]/30 text-[#393E46] cursor-pointer';
              let badge = null;

              if (showExplanation) {
                if (isCorrectAnswer) {
                  style =
                    'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold ring-2 ring-emerald-300';
                  badge = (
                    <span className="text-[10px] font-bold text-emerald-800 px-2 py-0.5 rounded bg-emerald-200">
                      ✓ Kunci Jawaban
                    </span>
                  );
                } else if (isUserAttempt && !isCorrectAnswer) {
                  style =
                    'bg-rose-50 border-rose-400 text-rose-900 font-semibold ring-2 ring-rose-200';
                  badge = (
                    <span className="text-[10px] font-bold text-rose-800 px-2 py-0.5 rounded bg-rose-200">
                      ✗ Pilihan Anda
                    </span>
                  );
                } else {
                  style = 'bg-[#F7F7F7] opacity-60 border-[#929AAB]/20 text-[#393E46]';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={showExplanation}
                  onClick={() => handleAttemptOption(opt.id)}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2.5 transition text-left ${style}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0 ${
                        showExplanation && isCorrectAnswer
                          ? 'bg-emerald-600 text-white'
                          : showExplanation && isUserAttempt
                          ? 'bg-rose-600 text-white'
                          : 'bg-[#EEEEEE] text-[#393E46] border border-[#929AAB]/40'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <MathRenderer content={opt.text} />
                  </div>
                  {badge}
                </button>
              );
            })}
          </div>

          {!showExplanation && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-indigo-50/60 border border-indigo-200 rounded-xl text-xs">
              <span className="text-indigo-900">
                Belum ingat arah rumusnya? Anda dapat membuka solusi untuk mempelajari langkahnya kembali:
              </span>
              <button
                type="button"
                onClick={handleSurrender}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition shrink-0 cursor-pointer shadow-sm"
              >
                Lihat Kunci & Pembahasan
              </button>
            </div>
          )}

          {showExplanation && (
            <div className="p-4 bg-emerald-50/80 border border-emerald-300 rounded-2xl space-y-3 animate-in fade-in">
              {selectedAttempt && selectedAttempt !== 'SURRENDER' ? (
                selectedAttempt === currentCard.question.correctAnswer ? (
                  <div className="p-3 bg-emerald-100 border border-emerald-400 rounded-xl text-emerald-900 text-xs flex items-center gap-2 font-bold">
                    <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      Hebat! Pilihan Anda tepat ({selectedAttempt}). Anda berhasil merecall konsep ini dengan benar.
                    </span>
                  </div>
                ) : (
                  <div className="p-3 bg-rose-100 border border-rose-300 rounded-xl text-rose-900 text-xs flex items-center gap-2 font-bold">
                    <span>
                      ✗ Percobaan Anda ({selectedAttempt}) belum tepat. Kunci jawaban adalah{' '}
                      <strong>{currentCard.question.correctAnswer}</strong>.
                    </span>
                  </div>
                )
              ) : null}

              <div className="flex items-center justify-between border-b border-emerald-200/80 pb-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Pembahasan Langkah & Konsep Kunci:</span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-800">
                  Kunci: {currentCard.question.correctAnswer}
                </span>
              </div>
              <div className="text-xs text-[#393E46] leading-relaxed pt-1">
                <MathRenderer content={currentCard.question.explanationHtml} />
              </div>
            </div>
          )}
        </div>

        {showExplanation && (
          <div className="pt-6 mt-6 border-t border-[#929AAB]/25">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] text-[#393E46] uppercase tracking-wider font-semibold">
                Nilai Kemudahan Mengingat (FSRS Memory Schedule):
              </span>
              <span className="text-[10px] text-[#7A8290]">
                Klik rating untuk menjadwalkan repetisi & lanjut kartu
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => void handleReview('1')}
                className="py-2.5 px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 text-xs font-medium transition text-center cursor-pointer"
              >
                <div className="font-bold">1. Lupa / Gagal</div>
                <div className="text-[10px] text-red-600 mt-0.5">Ulangi Besok Pagi</div>
              </button>

              <button
                type="button"
                onClick={() => void handleReview('2')}
                className="py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-xs font-medium transition text-center cursor-pointer"
              >
                <div className="font-bold">2. Butuh Usaha Keras</div>
                <div className="text-[10px] text-amber-600 mt-0.5">Review ~2 Hari Lagi</div>
              </button>

              <button
                type="button"
                onClick={() => void handleReview('3')}
                className="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-900 text-xs font-medium transition text-center cursor-pointer"
              >
                <div className="font-bold">3. Ingat Lancar</div>
                <div className="text-[10px] text-indigo-600 mt-0.5">Review ~4 - 7 Hari</div>
              </button>

              <button
                type="button"
                onClick={() => void handleReview('4')}
                className="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-medium transition text-center cursor-pointer"
              >
                <div className="font-bold">4. Sangat Mudah</div>
                <div className="text-[10px] text-emerald-600 mt-0.5">Kuat (&gt; 14 Hari)</div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#EEEEEE] border border-[#929AAB]/40 rounded-3xl p-6 shadow-2xl space-y-4 text-[#393E46]">
            <div className="flex items-center gap-3 pb-3 border-b border-[#929AAB]/25">
              <div className="w-10 h-10 rounded-xl bg-rose-100 border border-rose-300 text-rose-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-[#393E46]">Kosongkan Buku Dosa?</h3>
                <p className="text-xs text-[#7A8290]">Reset seluruh riwayat kesalahan FSRS</p>
              </div>
            </div>

            <p className="text-xs text-[#393E46] leading-relaxed">
              Apakah Anda yakin ingin mengosongkan{' '}
              <strong>{totalCount} butir kartu kesalahan</strong> di Buku Dosa? Seluruh jadwal
              repetisi FSRS akan direset menjadi lembaran bersih. Tindakan ini tidak dapat
              dibatalkan.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7F7F7] border border-[#929AAB]/40 text-xs font-semibold text-[#393E46] transition cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                disabled={isClearing}
                onClick={() => void handleClearVault()}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold transition shadow-sm cursor-pointer"
              >
                {isClearing ? 'Membersihkan...' : 'Ya, Bersihkan Buku Dosa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
