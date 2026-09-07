'use client';

import React from 'react';
import { BarChart3, TrendingUp, CheckCircle2, Clock, GitBranch, ArrowRight, ShieldCheck, Flame } from 'lucide-react';

export const CognitiveRadarView: React.FC = () => {
  const subtests = [
    { name: 'Kemampuan Penalaran Umum (KPU)', mastery: 78, status: 'Mastered', count: '14/18 topik' },
    { name: 'Pengetahuan Kuantitatif (PK)', mastery: 54, status: 'Weak', count: '9/20 topik' },
    { name: 'Penalaran Matematika (PM)', mastery: 62, status: 'Developing', count: '11/19 topik' },
    { name: 'Pemahaman Bacaan & Menulis (PBM)', mastery: 85, status: 'Mastered', count: '16/18 topik' },
    { name: 'Pengetahuan & Pemahaman Umum (PPU)', mastery: 72, status: 'Developing', count: '13/18 topik' },
    { name: 'Literasi dalam Bahasa Indonesia', mastery: 88, status: 'Mastered', count: '17/19 topik' },
    { name: 'Literasi dalam Bahasa Inggris', mastery: 66, status: 'Developing', count: '12/18 topik' },
  ];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-white">Radar Kognitif & Dynamic Knowledge Graph</h2>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          Pemetaan defisit penguasaan materi subtes secara granular berbasis pohon prasyarat kurikulum UTBK (DAG)
        </p>
      </div>

      {/* Daily Sprint Composition (PRD Section 4.2.C) */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 glow-primary">
        <h3 className="font-semibold text-base text-slate-200 mb-1 flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" /> Komposisi Belajar Mandiri Harian (Target: 90 Menit)
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Algoritma membagi porsi waktu secara dinamis untuk mengoptimalkan retensi jangka panjang
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> 30% Retensi Review
              </span>
              <span className="font-mono text-slate-400">27 Menit</span>
            </div>
            <p className="text-xs text-slate-300">
              Drill kesalahan di <strong>Buku Dosa (FSRS)</strong> untuk butir soal yang mendekati batas lupa.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-indigo-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-400 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" /> 50% Ekspansi Konsep
              </span>
              <span className="font-mono text-slate-400">45 Menit</span>
            </div>
            <p className="text-xs text-slate-300">
              Materi baru & latihan adaptif pada topik <strong>Pengetahuan Kuantitatif</strong> yang masih berstatus Weak.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> 20% Speed & Accuracy
              </span>
              <span className="font-mono text-slate-400">18 Menit</span>
            </div>
            <p className="text-xs text-slate-300">
              Simulasi mini 10 soal berbatas waktu ketat (&lt; 90 detik/soal) untuk mengasah mental ujian.
            </p>
          </div>
        </div>
      </div>

      {/* Subtests Mastery Heatmap Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="font-semibold text-base text-slate-200">
            Tingkat Penguasaan Kognitif 7 Subtes
          </h3>

          <div className="space-y-4">
            {subtests.map(sub => (
              <div key={sub.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{sub.name}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sub.status === 'Mastered'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                          : sub.status === 'Weak'
                          ? 'bg-red-950/60 text-red-400 border border-red-800/40'
                          : 'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                      }`}
                    >
                      {sub.status}
                    </span>
                    <span className="font-mono text-indigo-300 font-bold">{sub.mastery}%</span>
                  </div>
                </div>

                <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      sub.mastery >= 75
                        ? 'bg-gradient-to-r from-indigo-500 to-emerald-400'
                        : sub.mastery >= 60
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                        : 'bg-gradient-to-r from-red-500 to-amber-500'
                    }`}
                    style={{ width: `${sub.mastery}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-500">{sub.count} materi dikuasai</div>
              </div>
            ))}
          </div>
        </div>

        {/* Knowledge Graph (DAG Prerequisite Flow) */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-base text-slate-200 mb-2 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-indigo-400" /> Pohon Prasyarat Silabus (DAG Flow)
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Materi lanjutan otomatis terkunci sampai konsep dasar lulus evaluasi ambang batas IRT 3PL ($\theta \ge 0.0$).
            </p>

            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400 block">LEVEL 1: Aritmatika & Aljabar Dasar</span>
                  <p className="text-[11px] text-slate-400">Persamaan linear, pecahan, rasio, sifat eksponen</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">
                  Dikuasai (94%)
                </span>
              </div>

              <div className="flex justify-center text-slate-600">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-400 block">LEVEL 2: Fungsi & Persamaan Kuadrat</span>
                  <p className="text-[11px] text-slate-400">Diskriminan, titik puncak parabola, invers fungsi</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-bold">
                  Remediasi Aktif (58%)
                </span>
              </div>

              <div className="flex justify-center text-slate-600">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 opacity-60 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 block">LEVEL 3: Kalkulus & Pemodelan Lanjut</span>
                  <p className="text-[11px] text-slate-500">Turunan, integral tentu, optimasi luas maksimum</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 font-medium">
                  Terkunci
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Roadmap disesuaikan secara dinamis setiap selesai mengerjakan paket tryout mingguan.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
