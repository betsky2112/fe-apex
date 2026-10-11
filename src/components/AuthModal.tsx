'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, Mail, User, GraduationCap, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetUniv, setTargetUniv] = useState('Universitas Indonesia');
  const [targetMajor, setTargetMajor] = useState('Ilmu Komputer');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (!res.success) {
          setErrorMsg(res.message || 'Login gagal. Cek kembali email & password.');
        }
      } else {
        if (!fullName.trim()) {
          setErrorMsg('Nama lengkap wajib diisi.');
          setIsLoading(false);
          return;
        }
        const res = await register(fullName, email, password, targetUniv, targetMajor);
        if (!res.success) {
          setErrorMsg(res.message || 'Registrasi gagal.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#393E46]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#EEEEEE] border border-[#929AAB]/35 rounded-3xl p-6 sm:p-8 shadow-2xl glow-primary relative">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-[#929AAB] hover:text-[#393E46] hover:bg-[#E0E0E0] transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#393E46] p-[1px] mx-auto mb-3 shadow-md shadow-[#393E46]/20">
            <div className="w-full h-full bg-[#393E46] rounded-[15px] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-[#F7F7F7]" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-[#393E46]">
            {mode === 'login' ? 'Masuk ke ApexSNBT' : 'Daftar Akun Pejuang PTN'}
          </h3>
          <p className="text-xs text-[#929AAB] mt-1">
            {mode === 'login'
              ? 'Lanjutkan kurikulum adaptif & riwayat retensi Buku Dosa'
              : 'Kalibrasi kemampuan laten IRT & amankan kursi PTN impian'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-1 bg-[#F7F7F7] rounded-xl border border-[#929AAB]/30 mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg transition ${
              mode === 'login'
                ? 'bg-[#393E46] text-[#F7F7F7] shadow-sm'
                : 'text-[#929AAB] hover:text-[#393E46]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg transition ${
              mode === 'register'
                ? 'bg-[#393E46] text-[#F7F7F7] shadow-sm'
                : 'text-[#929AAB] hover:text-[#393E46]'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-[11px] font-medium text-[#393E46] mb-1">
                Nama Lengkap Siswa
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#929AAB] absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Nathan Pejuang PTN"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46] transition"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-medium text-[#393E46] mb-1">
              Email Siswa
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#929AAB] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                placeholder="nathan@gmail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#393E46] mb-1">
              Kata Sandi (Password)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#929AAB] absolute left-3.5 top-3" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46] transition"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] font-medium text-[#929AAB] mb-1">
                  Target PTN
                </label>
                <select
                  value={targetUniv}
                  onChange={e => setTargetUniv(e.target.value)}
                  className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl px-2.5 py-2 text-[11px] text-[#393E46] focus:outline-none focus:border-[#393E46]"
                >
                  <option>Universitas Indonesia</option>
                  <option>Institut Teknologi Bandung</option>
                  <option>Universitas Gadjah Mada</option>
                  <option>ITS Surabaya</option>
                  <option>Universitas Padjadjaran</option>
                  <option>Universitas Diponegoro</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#929AAB] mb-1">
                  Target Program Studi
                </label>
                <input
                  type="text"
                  placeholder="Ilmu Komputer"
                  value={targetMajor}
                  onChange={e => setTargetMajor(e.target.value)}
                  className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl px-2.5 py-2 text-[11px] text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3 rounded-xl bg-[#393E46] hover:bg-[#25292E] disabled:opacity-50 text-[#F7F7F7] font-semibold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-[#393E46]/20"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{mode === 'login' ? 'Masuk ke Dashboard' : 'Mulai Perjalanan Belajar'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-[#929AAB]/25 text-center text-[10px] text-[#929AAB] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sesi aman terenkripsi JWT • Data retensi tersinkron otomatis</span>
        </div>
      </div>
    </div>
  );
};
