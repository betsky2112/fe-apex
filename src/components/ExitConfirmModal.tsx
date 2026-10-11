'use client';

import React, { useEffect } from 'react';
import { LogOut, Home, X, CheckCircle2, AlertTriangle } from 'lucide-react';

export interface ExitConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  type?: 'logout' | 'landing';
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  type = 'logout',
  title = 'Konfirmasi Keluar',
  description = 'Apakah Anda yakin ingin keluar dari Dashboard ApexSNBT? Seluruh progres pengerjaan dan data belajar Anda telah tersimpan otomatis.',
  confirmText = 'Iya, Keluar',
  cancelText = 'Tidak, Tetap di Dashboard',
}) => {
  // Close modal when pressing Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isLogout = type === 'logout';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-modal-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-[#929AAB]/25 max-w-md w-full relative overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close (X) button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-[#929AAB] hover:text-[#393E46] hover:bg-[#EEEEEE] transition cursor-pointer"
          title="Tutup dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon Header */}
        <div className="flex items-center gap-3.5 mb-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
              isLogout
                ? 'bg-rose-50 text-rose-600 border border-rose-200/80'
                : 'bg-indigo-50 text-indigo-600 border border-indigo-200/80'
            }`}
          >
            {isLogout ? (
              <LogOut className="w-6 h-6" />
            ) : (
              <Home className="w-6 h-6" />
            )}
          </div>
          <div>
            <h3
              id="exit-modal-title"
              className="text-base sm:text-lg font-bold text-[#393E46] leading-tight"
            >
              {title}
            </h3>
            <span className="text-[11px] font-medium text-[#929AAB] block mt-0.5">
              {isLogout ? 'Sesi Akun Pejuang UTBK' : 'Navigasi Antar Halaman'}
            </span>
          </div>
        </div>

        {/* Description Body */}
        <p className="text-xs sm:text-sm text-[#393E46]/80 leading-relaxed">
          {description}
        </p>

        {/* Safe Storage Notice */}
        <div className="mt-4 p-3 rounded-2xl bg-[#F7F7F7] border border-[#929AAB]/25 flex items-center gap-2.5 text-xs text-[#393E46]">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="text-[11px] leading-relaxed">
            Data IRT 3PL &amp; Buku Dosa Anda telah tersinkronisasi otomatis ke penyimpanan sistem.
          </span>
        </div>

        {/* Choice Action Buttons: 'Tidak' vs 'Iya' */}
        <div className="mt-6 flex flex-col-reverse sm:flex-row items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-1/2 py-3 px-4 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] border border-[#929AAB]/30 text-[#393E46] font-bold text-xs sm:text-sm transition cursor-pointer text-center"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`w-full sm:w-1/2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer text-center ${
              isLogout
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/25'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/25'
            }`}
          >
            {isLogout ? <LogOut className="w-4 h-4" /> : <Home className="w-4 h-4" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
