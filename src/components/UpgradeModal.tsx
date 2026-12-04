'use client';

import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Info,
  MessageCircle,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const UpgradeModal: React.FC = () => {
  const { user, isUpgradeModalOpen, closeUpgradeModal } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<'MONTHLY' | 'SEASON'>('SEASON');

  if (!isUpgradeModalOpen) return null;

  const planLabel =
    selectedPlan === 'MONTHLY'
      ? 'Paket Bulanan (Rp 49.000/bulan)'
      : 'Musim Penuh UTBK 2027 (Rp 149.000/musim)';

  const waText = encodeURIComponent(
    `Halo Admin ApexSNBT, saya ingin mengaktifkan akun PRO (${planLabel}).${
      user?.email ? ` Email akun saya: ${user.email}` : ''
    }`
  );
  const mailSubject = encodeURIComponent(`Aktivasi ApexSNBT PRO - ${planLabel}`);
  const mailBody = encodeURIComponent(
    `Halo Tim ApexSNBT,\n\nSaya ingin mengajukan aktivasi ${planLabel}.${
      user?.email ? `\nEmail akun: ${user.email}` : ''
    }\n\nTerima kasih.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white border border-[#929AAB]/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-[#393E46] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500" />

        <button
          type="button"
          onClick={closeUpgradeModal}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#929AAB] hover:text-[#393E46] hover:bg-[#EEEEEE] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Informasi Paket ApexSNBT Pro Pejuang</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#393E46]">
            Upgrade Akun ke ApexSNBT Pro Pejuang
          </h2>
          <p className="text-xs text-[#7A8290] mt-1">
            Maksimalkan peluang lolos PTN Klaster 1 impian Anda dengan fitur otonom lengkap.
          </p>
        </div>

        {/* Plan Selector */}
        <div className="grid grid-cols-2 gap-3">
          <div
            onClick={() => setSelectedPlan('MONTHLY')}
            className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
              selectedPlan === 'MONTHLY'
                ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                : 'border-[#929AAB]/30 hover:border-[#929AAB]/60 bg-[#F7F7F7]'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold text-[#7A8290] uppercase tracking-wider block">
                Paket Bulanan
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-lg font-black text-[#393E46]">Rp 49.000</span>
                <span className="text-[10px] text-[#7A8290]">/bln</span>
              </div>
            </div>
            <p className="text-[11px] text-[#7A8290] mt-2">
              Fleksibel untuk persiapan intensif 30 hari.
            </p>
          </div>

          <div
            onClick={() => setSelectedPlan('SEASON')}
            className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between relative ${
              selectedPlan === 'SEASON'
                ? 'border-amber-500 bg-amber-50/60 shadow-sm'
                : 'border-[#929AAB]/30 hover:border-[#929AAB]/60 bg-[#F7F7F7]'
            }`}
          >
            <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-600 text-white uppercase tracking-wider shadow-sm">
              Paling Hemat
            </span>
            <div>
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">
                Musim Penuh UTBK 2027
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-lg font-black text-[#393E46]">Rp 149.000</span>
                <span className="text-[10px] text-[#7A8290]">/musim</span>
              </div>
            </div>
            <p className="text-[11px] text-[#7A8290] mt-2">
              Sekali bayar, aktif mendampingi belajar sampai hari H ujian.
            </p>
          </div>
        </div>

        {/* Feature Perks Checklist */}
        <div className="p-4 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/25 space-y-2 text-xs">
          <span className="font-bold text-[#393E46] block text-[11px] uppercase tracking-wider">
            Keuntungan yang Didapatkan:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#393E46]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Unlimited Simulasi Akbar 54 Soal</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Unlimited Buku Dosa (FSRS v4/v5)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Socratic AI Mentor (50 chat/hari)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Kompas PTN 4 Pilihan + RIASEC</span>
            </div>
          </div>
        </div>

        {/* Info Notice (No Fake Payment) */}
        <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-2 text-xs">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-[#393E46] block">
                Pembayaran Otomatis Online Segera Hadir
              </span>
              <p className="text-[#393E46]/80 leading-relaxed">
                Sistem checkout otomatis (QRIS/Virtual Account) sedang dalam tahap integrasi. Untuk mengaktifkan paket <strong>{planLabel}</strong> saat ini, silakan hubungi tim admin kami secara langsung:
              </p>
            </div>
          </div>
        </div>

        {/* Direct Contact Actions */}
        <div className="pt-1 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <a
            href={`mailto:roberthussebastians@gmail.com?subject=${mailSubject}&body=${mailBody}`}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] border border-[#929AAB]/40 text-[#393E46] text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Mail className="w-4 h-4 text-indigo-600" />
            <span>Email Admin</span>
          </a>

          <a
            href={`https://wa.me/6287775560518?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Admin (0877-7556-0518)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={closeUpgradeModal}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#929AAB]/30 text-xs font-semibold text-[#7A8290] hover:text-[#393E46] hover:bg-[#EEEEEE] transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
