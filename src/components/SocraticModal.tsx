'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Shield, Send, X, Bot, User, Lock } from 'lucide-react';
import { MathRenderer } from './MathRenderer';
import { apiClient, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface SocraticModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: {
    id: string;
    subtest: string;
    topic: string;
    subtopic: string;
    promptHtml: string;
  };
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  tier?: number;
}

function createInitialAssistantMessage(topic: string, subtopic: string): Message {
  return {
    role: 'assistant',
    tier: 1,
    content: `Halo! Saya **Apex Socratic AI Mentor**. 🧠\n\nSaya tidak akan langsung memberikan kunci jawaban akhir, melainkan memandu pemikiranmu langkah demi langkah agar pemahamanmu melekat kuat.\n\nPada soal **${topic} (${subtopic})** ini, konsep dasar atau rumus awal apa yang terlintas di pikiranmu saat pertama kali membaca soal?`,
  };
}

export const SocraticModal: React.FC<SocraticModalProps> = ({ isOpen, onClose, question }) => {
  const { user, openUpgradeModal } = useAuth();
  const [currentTier, setCurrentTier] = useState<number>(1);
  const [messages, setMessages] = useState<Message[]>(() => [
    createInitialAssistantMessage(question.topic, question.subtopic),
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [remainingQuota, setRemainingQuota] = useState<number | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  // Reset conversation and tier whenever student switches to another question
  useEffect(() => {
    const timer = setTimeout(() => {
      if (question?.id) {
        setCurrentTier(1);
        setMessages([createInitialAssistantMessage(question.topic, question.subtopic)]);
        setInputText('');
        setQuotaExceeded(false);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [question?.id, question?.topic, question?.subtopic]);

  if (!isOpen) return null;

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || inputText).trim();
    if (!textToSend || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: textToSend }];
    setMessages(newMessages);
    setInputText('');
    setIsLoading(true);

    try {
      const data = await apiClient<{
        success: boolean;
        response: string;
        tier: number;
        nextSuggestedTier?: number;
        remainingQuota?: number;
      }>('/api/socratic/chat', {
        method: 'POST',
        body: JSON.stringify({
          questionId: question.id,
          currentTier,
          userMessage: textToSend,
          history: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      setMessages([
        ...newMessages,
        { role: 'assistant', content: data.response, tier: data.tier },
      ]);
      if (data.nextSuggestedTier) {
        setCurrentTier(data.nextSuggestedTier);
      }
      if (typeof data.remainingQuota === 'number') {
        setRemainingQuota(data.remainingQuota);
      }
      setQuotaExceeded(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setQuotaExceeded(true);
        setRemainingQuota(0);
        setMessages([
          ...newMessages,
          { role: 'assistant', content: err.message },
        ]);
      } else {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Maaf, terjadi kendala saat menghubungi tutor. Silakan coba lagi.';
        setMessages([...newMessages, { role: 'assistant', content: msg }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-xl bg-[#181C22] border-l border-[#2E3542] h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300 text-[#F1F5F9]">
        {/* Header */}
        <div className="p-4 border-b border-[#2E3542] bg-[#111419] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600/25 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-white">Socratic AI Mentor</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-500/25 text-indigo-200 border border-indigo-400/40">
                  TIER {currentTier}/4
                </span>
                {remainingQuota !== null && (
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded-md bg-[#252B36] text-[#CBD5E1] border border-[#3B4454]">
                    Sisa Kuota: {remainingQuota}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#94A3B8] truncate max-w-[280px]">
                {question.subtest.replace(/_/g, ' ')} • {question.topic}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#252B36] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Anti-Spoiler Guardrail Banner */}
        <div className="px-4 py-2 bg-emerald-950/60 border-b border-emerald-800/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-medium text-[11px]">
              Anti-Spoiler Active (First-Principles Only)
            </span>
          </div>
          <span className="text-[10px] text-emerald-200/80 font-mono">Zero-Spoilers v2.0</span>
        </div>

        {/* Tier Progress Pills */}
        <div className="px-4 py-2.5 bg-[#14181E] border-b border-[#2E3542] grid grid-cols-4 gap-1.5 text-center">
          {[
            { tier: 1, label: 'Konsep' },
            { tier: 2, label: 'Petunjuk Rumus' },
            { tier: 3, label: 'Cek Langkah' },
            { tier: 4, label: 'Alur Tuntas' },
          ].map((t) => (
            <button
              key={t.tier}
              type="button"
              onClick={() => setCurrentTier(t.tier)}
              className={`py-1 px-1 rounded text-[11px] font-medium transition cursor-pointer ${
                currentTier === t.tier
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : currentTier > t.tier
                  ? 'bg-indigo-950/70 text-indigo-300 border border-indigo-700/50'
                  : 'bg-[#222730] text-[#94A3B8] hover:text-white'
              }`}
            >
              T{t.tier}: {t.label}
            </button>
          ))}
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, index) => {
            const isAI = msg.role === 'assistant';
            return (
              <div
                key={index}
                className={`flex items-start gap-3 ${isAI ? '' : 'flex-row-reverse'}`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isAI
                      ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-400/40'
                      : 'bg-cyan-600/30 text-cyan-200 border border-cyan-400/40'
                  }`}
                >
                  {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    isAI
                      ? 'bg-[#222832] text-[#E2E8F0] border border-[#333C4D] shadow-md'
                      : 'bg-indigo-600 text-white font-medium ml-auto'
                  }`}
                >
                  <MathRenderer
                    content={msg.content}
                    className={isAI ? '!text-[#E2E8F0]' : '!text-white'}
                  />
                </div>
              </div>
            );
          })}

          {quotaExceeded && user?.tier === 'FREE' && (
            <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-200">
                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Upgrade ke PRO untuk kuota Socratic AI 50 chat/hari.</span>
              </div>
              <button
                type="button"
                onClick={openUpgradeModal}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold shrink-0 cursor-pointer"
              >
                Upgrade PRO
              </button>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[#94A3B8] italic">
              <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              <span>Socratic AI sedang memformulasikan petunjuk pemikiran...</span>
            </div>
          )}
        </div>

        {/* Quick Question Starters */}
        <div className="px-4 py-2 border-t border-[#2E3542] bg-[#14181E] flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() =>
              void handleSendMessage('Saya masih bingung dengan definisi variabelnya.')
            }
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#222730] hover:bg-[#2E3542] text-[#E2E8F0] border border-[#333C4D] whitespace-nowrap transition cursor-pointer"
          >
            ❓ Bingung variabel
          </button>
          <button
            type="button"
            onClick={() =>
              void handleSendMessage('Bisakah berikan petunjuk rumus yang relevan?')
            }
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#222730] hover:bg-[#2E3542] text-[#E2E8F0] border border-[#333C4D] whitespace-nowrap transition cursor-pointer"
          >
            📐 Minta rumus (Tier 2)
          </button>
          <button
            type="button"
            onClick={() =>
              void handleSendMessage('Saya sudah coba hitung tapi hasilnya tidak cocok.')
            }
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#222730] hover:bg-[#2E3542] text-[#E2E8F0] border border-[#333C4D] whitespace-nowrap transition cursor-pointer"
          >
            🔍 Cek hitungan saya
          </button>
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-[#2E3542] bg-[#111419]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tanyakan konsep atau bagikan proses berpikirmu..."
              className="flex-1 bg-[#1E232B] border border-[#333C4D] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-[#94A3B8] focus:outline-none focus:border-indigo-400 transition"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
