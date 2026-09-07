'use client';

import React, { useState, useEffect } from 'react';
import { Target, Flame, RotateCcw, Check, Sparkles, AlertCircle, Calendar, Brain, Clock } from 'lucide-react';
import { MathRenderer } from './MathRenderer';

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
  const [cards, setCards] = useState<FsrsCardItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [lastReviewFeedback, setLastReviewFeedback] = useState<string | null>(null);

  const fetchCards = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/vault/cards?userId=pejuang-utbk-01');
      if (res.ok) {
        const data = await res.json();
        setCards(data.cards || []);
      }
    } catch (err) {
      console.warn('Error fetching error vault cards.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const handleReview = async (rating: '1' | '2' | '3' | '4') => {
    const card = cards[currentIndex];
    if (!card) return;

    try {
      const res = await fetch('http://localhost:4000/api/vault/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'pejuang-utbk-01',
          questionId: card.questionId,
          rating,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const interval = data.nextScheduledIntervalDays;
        const labels: Record<string, string> = {
          '1': 'Again (Reset Stabilitas ke Day-1)',
          '2': `Hard (Dijadwalkan dalam ${interval} hari)`,
          '3': `Good (Stabilitas Naik! Jadwal review: ${interval} hari)`,
          '4': `Easy (Retensi Kuat! Jadwal review: ${interval} hari)`,
        };
        setLastReviewFeedback(labels[rating]);

        // Advance to next card
        setShowExplanation(false);
        if (currentIndex < cards.length - 1) {
          setCurrentIndex(prev => prev + 1);
        } else {
          // Re-fetch deck
          fetchCards();
          setCurrentIndex(0);
        }
      }
    } catch (err) {
      alert('Gagal merekam sesi review FSRS.');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">Sinkronisasi Memori FSRS dari Buku Dosa...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4">
        <div className="glass-panel rounded-2xl p-10 text-center border border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Buku Dosa Bersih!</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
            Hebat! Tidak ada butir soal kesalahan yang jatuh tempo hari ini.
            Kerjakan simulasi CBT untuk melatih kepekaan soal baru atau memetakan defisit baru.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono">
            <Brain className="w-4 h-4 text-indigo-400" />
            <span>FSRS v4/v5 Three-Component Memory Model Active</span>
          </div>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white">Buku Dosa (FSRS Error Vault)</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {cards.length} Butir Butuh Repetisi
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Penjadwalan retensi otomatis berbasis algoritma Free Spaced Repetition Scheduler
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-300 font-mono bg-slate-900/80 px-3.5 py-2 rounded-xl border border-slate-800">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>
            Kartu {currentIndex + 1} dari {cards.length}
          </span>
        </div>
      </div>

      {lastReviewFeedback && (
        <div className="mb-4 p-3 bg-indigo-950/60 border border-indigo-500/30 rounded-xl text-indigo-200 text-xs flex items-center justify-between animate-in fade-in">
          <span>{lastReviewFeedback}</span>
          <button
            onClick={() => setLastReviewFeedback(null)}
            className="text-indigo-400 hover:text-white text-xs ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Flashcard */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 min-h-[460px] flex flex-col justify-between glow-primary">
        <div>
          {/* Card Meta Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-indigo-600/20 text-indigo-300 border border-indigo-500/30">
                {currentCard.question.subtest.replace(/_/g, ' ')}
              </span>
              <span className="text-xs text-slate-400">
                {currentCard.question.topic} • {currentCard.question.subtopic}
              </span>
            </div>

            {/* FSRS Metrics: S, D, Reps */}
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-slate-400">
                Stabilitas: <strong className="text-emerald-400">{currentCard.stability}d</strong>
              </span>
              <span className="text-slate-400">
                Kesulitan: <strong className="text-amber-400">{currentCard.difficulty}/10</strong>
              </span>
              <span className="text-slate-400">
                Lapses: <strong className="text-red-400">{currentCard.lapses}x</strong>
              </span>
            </div>
          </div>

          {/* Question Prompt */}
          <div className="text-base text-slate-100 leading-relaxed mb-6">
            <MathRenderer content={currentCard.question.promptHtml} />
          </div>

          {/* Options Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
            {currentCard.question.options.map(opt => (
              <div
                key={opt.id}
                className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
                  showExplanation && opt.id === currentCard.question.correctAnswer
                    ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200 font-semibold'
                    : 'bg-slate-900/40 border-slate-800 text-slate-300'
                }`}
              >
                <span className="w-5 h-5 rounded flex items-center justify-center font-bold bg-slate-800 text-slate-400 text-[10px]">
                  {opt.id}
                </span>
                <MathRenderer content={opt.text} />
              </div>
            ))}
          </div>

          {/* Explanation Section */}
          {showExplanation ? (
            <div className="p-4 bg-slate-900/90 border border-emerald-500/30 rounded-xl space-y-2 animate-in fade-in">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <Check className="w-4 h-4" /> Kunci Jawaban: {currentCard.question.correctAnswer}
              </div>
              <div className="text-xs text-slate-300 leading-relaxed">
                <MathRenderer content={currentCard.question.explanationHtml} />
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowExplanation(true)}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-indigo-300 text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" /> Tampilkan Pembahasan & Kunci Jawaban
            </button>
          )}
        </div>

        {/* Rating Buttons (FSRS 4-Choice) */}
        {showExplanation && (
          <div className="pt-6 mt-6 border-t border-slate-800">
            <span className="block text-[11px] text-slate-400 text-center uppercase tracking-wider font-semibold mb-3">
              Nilai Daya Ingat & Usaha Pengerjaan (FSRS Rating):
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => handleReview('1')}
                className="py-2.5 px-3 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 text-red-300 text-xs font-medium transition text-center"
              >
                <div className="font-bold">1. Gagal (Again)</div>
                <div className="text-[10px] text-red-400/80 mt-0.5">&lt; 1 Hari (Reset)</div>
              </button>

              <button
                onClick={() => handleReview('2')}
                className="py-2.5 px-3 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 border border-amber-500/40 text-amber-300 text-xs font-medium transition text-center"
              >
                <div className="font-bold">2. Sulit (Hard)</div>
                <div className="text-[10px] text-amber-400/80 mt-0.5">~2 Hari</div>
              </button>

              <button
                onClick={() => handleReview('3')}
                className="py-2.5 px-3 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-500/40 text-indigo-300 text-xs font-medium transition text-center"
              >
                <div className="font-bold">3. Lancar (Good)</div>
                <div className="text-[10px] text-indigo-400/80 mt-0.5">~4 - 7 Hari</div>
              </button>

              <button
                onClick={() => handleReview('4')}
                className="py-2.5 px-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 text-xs font-medium transition text-center"
              >
                <div className="font-bold">4. Mudah (Easy)</div>
                <div className="text-[10px] text-emerald-400/80 mt-0.5">&gt; 14 Hari</div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
