'use client';

import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Zap,
  QrCode,
  CreditCard,
  Award,
  AlertCircle,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const UpgradeModal: React.FC = () => {
  const { isUpgradeModalOpen, closeUpgradeModal, upgradeToPro } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<'MONTHLY' | 'SEASON'>('SEASON');
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'VA'>('QRIS');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedVa, setCopiedVa] = useState(false);

  if (!isUpgradeModalOpen) return null;

  const handleCopyVa = async () => {
    try {
      await navigator.clipboard.writeText('8277081234567890');
      setCopiedVa(true);
      setTimeout(() => setCopiedVa(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSimulatePayment = async () => {
    setErrorMsg(null);
    setIsProcessing(true);
    const res = await upgradeToPro('PRO');
    setIsProcessing(false);

    if (!res.success) {
      setErrorMsg(
        res.message ||
          'Upgrade otomatis belum aktif di server. Hubungi administrator untuk aktivasi PRO.'
      );
      return;
    }

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      closeUpgradeModal();
    }, 1800);
  };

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

        {isSuccess ? (
          <div className="py-10 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 border border-emerald-300 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-[#393E46]">
              Selamat! Akun Anda Telah Menjadi Pro Pejuang
            </h3>
            <p className="text-xs text-[#7A8290] max-w-md mx-auto">
              Seluruh batasan kuota telah dibuka. Anda kini memiliki akses ke Simulasi Akbar 54 Soal, AI Socratic Mentor (50 chat/hari), dan Kompas PTN 4 pilihan.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold font-mono">
              <Award className="w-4 h-4" /> STATUS: APEX PRO AKTIF
            </div>
          </div>
        ) : (
          <>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pilihan Investasi Masa Depan PTN</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#393E46]">
                Upgrade Akun ke ApexSNBT Pro Pejuang
              </h2>
              <p className="text-xs text-[#7A8290] mt-1">
                Maksimalkan peluang lolos PTN Klaster 1 impian Anda dengan fitur otonom lengkap.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-start gap-2 font-medium">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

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

            <div className="p-4 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/25 space-y-2 text-xs">
              <span className="font-bold text-[#393E46] block text-[11px] uppercase tracking-wider">
                Keuntungan yang Langsung Terbuka:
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

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#393E46] block">
                Metode Pembayaran Instan:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('QRIS')}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                    paymentMethod === 'QRIS'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold'
                      : 'border-[#929AAB]/30 text-[#393E46] hover:bg-[#EEEEEE]'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-indigo-600" />
                  <span>QRIS (Gopay, OVO, Dana, BCA)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('VA')}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                    paymentMethod === 'VA'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold'
                      : 'border-[#929AAB]/30 text-[#393E46] hover:bg-[#EEEEEE]'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  <span>Virtual Account Bank</span>
                </button>
              </div>
            </div>

            {paymentMethod === 'QRIS' ? (
              <div className="p-3.5 rounded-2xl bg-white border border-[#929AAB]/30 flex items-center gap-3.5 text-xs">
                <div className="w-14 h-14 bg-[#25292E] rounded-lg flex items-center justify-center text-white shrink-0 font-mono text-[9px] text-center p-1 font-bold">
                  [QRIS DEMO]
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-[#393E46] block">
                    Scan Kode QRIS Standar Nasional
                  </span>
                  <p className="text-[11px] text-[#7A8290]">
                    Mode aktivasi sandbox/admin. Integrasi payment gateway otomatis aktif setelah verifikasi merchant.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-white border border-[#929AAB]/30 flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[10px] text-[#7A8290] uppercase font-bold block">
                    No. Virtual Account BCA
                  </span>
                  <span className="font-bold text-sm text-[#393E46]">8277 0812 3456 7890</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyVa()}
                  className="text-[11px] font-sans font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  {copiedVa ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <span>Salin VA</span>
                  )}
                </button>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeUpgradeModal}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#929AAB]/30 text-xs font-semibold text-[#7A8290] hover:text-[#393E46] hover:bg-[#EEEEEE] transition cursor-pointer"
              >
                Nanti Saja
              </button>

              <button
                type="button"
                onClick={() => void handleSimulatePayment()}
                disabled={isProcessing}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <span>Memproses Aktivasi...</span>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>
                      {selectedPlan === 'MONTHLY'
                        ? 'Bayar Rp 49.000 & Aktifkan'
                        : 'Bayar Rp 149.000 & Aktifkan'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
