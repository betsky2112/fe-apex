'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Shield, Send, X, Bot, User, ChevronRight, AlertCircle } from 'lucide-react';
import { MathRenderer } from './MathRenderer';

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

export const SocraticModal: React.FC<SocraticModalProps> = ({ isOpen, onClose, question }) => {
  const [currentTier, setCurrentTier] = useState<number>(1);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      tier: 1,
      content: `Halo! Saya **Apex Socratic AI Mentor**. 🧠\n\nSaya tidak akan langsung memberikan kunci jawaban akhir, melainkan memandu pemikiranmu langkah demi langkah agar pemahamanmu melekat kuat.\n\nPada soal **${question.topic} (${question.subtopic})** ini, konsep dasar atau rumus awal apa yang terlintas di pikiranmu saat pertama kali membaca soal?`,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Reset conversation and tier whenever student switches to another question
  useEffect(() => {
    if (question?.id) {
      setCurrentTier(1);
      setMessages([
        {
          role: 'assistant',
          tier: 1,
          content: `Halo! Saya **Apex Socratic AI Mentor**. 🧠\n\nSaya tidak akan langsung memberikan kunci jawaban akhir, melainkan memandu pemikiranmu langkah demi langkah agar pemahamanmu melekat kuat.\n\nPada soal **${question.topic} (${question.subtopic})** ini, konsep dasar atau rumus awal apa yang terlintas di pikiranmu saat pertama kali membaca soal?`,
        },
      ]);
      setInputText('');
    }
  }, [question?.id]);

  if (!isOpen) return null;

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputText;
    if (!textToSend.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: textToSend }];
    setMessages(newMessages);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:4000/api/socratic/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: question.id,
          currentTier,
          userMessage: textToSend,
          history: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages([
          ...newMessages,
          { role: 'assistant', content: data.response, tier: data.tier },
        ]);
        if (data.nextSuggestedTier) {
          setCurrentTier(data.nextSuggestedTier);
        }
      } else {
        setMessages([
          ...newMessages,
          {
            role: 'assistant',
            content: 'Maaf, terjadi kendala saat menghubungi tutor. Coba tanyakan kembali.',
          },
        ]);
      }
    } catch (err) {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: 'Koneksi ke backend server terputus. Pastikan server Fastify di port 4000 aktif.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-slate-100">Socratic AI Mentor</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  TIER {currentTier}/4
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate max-w-[280px]">
                {question.subtest} • {question.topic}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Anti-Spoiler Guardrail Banner */}
        <div className="px-4 py-2 bg-emerald-950/40 border-b border-emerald-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-medium text-[11px]">Anti-Spoiler Active (First-Principles Only)</span>
          </div>
          <span className="text-[10px] text-emerald-300/80 font-mono">Zero-Spoilers v1.0</span>
        </div>

        {/* Tier Progress Pills */}
        <div className="px-4 py-2.5 bg-slate-950/40 border-b border-slate-800/60 grid grid-cols-4 gap-1.5 text-center">
          {[
            { tier: 1, label: 'Konsep' },
            { tier: 2, label: 'Petunjuk Rumus' },
            { tier: 3, label: 'Cek Langkah' },
            { tier: 4, label: 'Alur Tuntas' },
          ].map(t => (
            <button
              key={t.tier}
              onClick={() => setCurrentTier(t.tier)}
              className={`py-1 px-1 rounded text-[11px] font-medium transition ${
                currentTier === t.tier
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : currentTier > t.tier
                  ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/40'
                  : 'bg-slate-800/40 text-slate-500 hover:text-slate-300'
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
                      ? 'bg-indigo-600/30 text-indigo-400 border border-indigo-500/40'
                      : 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40'
                  }`}
                >
                  {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    isAI
                      ? 'bg-slate-800/90 text-slate-200 border border-slate-700/60 shadow-md'
                      : 'bg-indigo-600 text-white font-medium ml-auto'
                  }`}
                >
                  <MathRenderer content={msg.content} />
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-400 italic">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>Socratic AI sedang memformulasikan petunjuk pemikiran...</span>
            </div>
          )}
        </div>

        {/* Quick Question Starters */}
        <div className="px-4 py-2 border-t border-slate-800 bg-slate-950/60 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => handleSendMessage('Saya masih bingung dengan definisi variabelnya.')}
            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition"
          >
            ❓ Bingung variabel
          </button>
          <button
            onClick={() => handleSendMessage('Bisakah berikan petunjuk rumus yang relevan?')}
            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition"
          >
            📐 Minta rumus (Tier 2)
          </button>
          <button
            onClick={() => handleSendMessage('Saya sudah coba hitung tapi hasilnya tidak cocok.')}
            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition"
          >
            🔍 Cek hitungan saya
          </button>
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Tanyakan konsep atau bagikan proses berpikirmu..."
              className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition shadow-md shadow-indigo-600/30"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
