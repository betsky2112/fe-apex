'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../lib/api';
import { X, Lock, Mail, User, Sparkles, ArrowRight, ShieldCheck, Search, GraduationCap } from 'lucide-react';

interface CatalogPtnProgram {
  id: string;
  universityName: string;
  facultyName: string;
  programName: string;
  category: string;
  estimatedCutoff: number;
}

const CUSTOM_OPTION = '__CUSTOM__';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [catalogPrograms, setCatalogPrograms] = useState<CatalogPtnProgram[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
  const [ptnSearch, setPtnSearch] = useState('');
  const [selectedUniv, setSelectedUniv] = useState('Universitas Indonesia');
  const [customUniv, setCustomUniv] = useState('');
  const [selectedProgramId, setSelectedProgramId] = useState('ptn-001');
  const [customMajor, setCustomMajor] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthModalOpen || mode !== 'register' || catalogPrograms.length > 0) return;
    let active = true;

    const loadPrograms = async () => {
      setIsLoadingCatalog(true);
      try {
        const res = await apiClient<{ success: boolean; programs: CatalogPtnProgram[] }>(
          '/api/ptn/programs'
        );
        if (active && res.success && Array.isArray(res.programs)) {
          setCatalogPrograms(res.programs);
        }
      } catch {
        // Fallback smoothly to manual input if offline or DB unseeded
      } finally {
        if (active) {
          setIsLoadingCatalog(false);
        }
      }
    };

    void loadPrograms();
    return () => {
      active = false;
    };
  }, [isAuthModalOpen, mode, catalogPrograms.length]);

  const filteredCatalog = useMemo(() => {
    const query = ptnSearch.trim().toLowerCase();
    if (!query) return catalogPrograms;
    return catalogPrograms.filter(
      (p) =>
        p.universityName.toLowerCase().includes(query) ||
        p.programName.toLowerCase().includes(query) ||
        p.facultyName.toLowerCase().includes(query)
    );
  }, [catalogPrograms, ptnSearch]);

  const universityOptions = useMemo(() => {
    const source = filteredCatalog.length > 0 ? filteredCatalog : catalogPrograms;
    return Array.from(new Set(source.map((p) => p.universityName))).sort((a, b) =>
      a.localeCompare(b, 'id')
    );
  }, [filteredCatalog, catalogPrograms]);

  const isCustomUniv = selectedUniv === CUSTOM_OPTION || universityOptions.length === 0;
  const effectiveUniv = isCustomUniv
    ? CUSTOM_OPTION
    : universityOptions.includes(selectedUniv)
    ? selectedUniv
    : universityOptions[0] || CUSTOM_OPTION;

  const majorOptions = useMemo(() => {
    if (effectiveUniv === CUSTOM_OPTION) return [];
    const source = filteredCatalog.length > 0 ? filteredCatalog : catalogPrograms;
    return source
      .filter((p) => p.universityName === effectiveUniv)
      .sort((a, b) => a.programName.localeCompare(b.programName, 'id'));
  }, [effectiveUniv, filteredCatalog, catalogPrograms]);

  const isCustomMajor =
    effectiveUniv === CUSTOM_OPTION ||
    selectedProgramId === CUSTOM_OPTION ||
    majorOptions.length === 0;

  const effectiveProgram = useMemo(() => {
    if (isCustomMajor) return null;
    return majorOptions.find((p) => p.id === selectedProgramId) || majorOptions[0] || null;
  }, [isCustomMajor, majorOptions, selectedProgramId]);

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

        const resolvedUniversity =
          effectiveUniv === CUSTOM_OPTION ? customUniv.trim() : effectiveUniv;
        const resolvedMajor = effectiveProgram
          ? effectiveProgram.programName
          : customMajor.trim();

        if (!resolvedUniversity || !resolvedMajor) {
          setErrorMsg('Mohon lengkapi Target PTN dan Target Program Studi.');
          setIsLoading(false);
          return;
        }

        const res = await register(
          fullName,
          email,
          password,
          resolvedUniversity,
          resolvedMajor,
          effectiveProgram?.id
        );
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
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#EEEEEE] border border-[#929AAB]/35 rounded-3xl p-6 sm:p-8 shadow-2xl glow-primary relative">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-[#929AAB] hover:text-[#393E46] hover:bg-[#E0E0E0] transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center mb-5">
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
                  placeholder="Nama Lengkap Anda"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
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
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F7F7F7] border border-[#929AAB]/40 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46] transition"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="pt-1 space-y-2.5 bg-[#F7F7F7]/80 border border-[#929AAB]/25 rounded-2xl p-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#393E46] flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Target PTN &amp; Program Studi</span>
                </span>
                <span className="text-[10px] text-[#7A8290]">
                  {isLoadingCatalog
                    ? 'Memuat katalog...'
                    : `${universityOptions.length} PTN • ${catalogPrograms.length} Prodi`}
                </span>
              </div>

              {catalogPrograms.length > 0 && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#929AAB] absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Cari PTN atau prodi (mis. Kedokteran, UGM, Informatika)..."
                    value={ptnSearch}
                    onChange={(e) => setPtnSearch(e.target.value)}
                    className="w-full bg-white border border-[#929AAB]/35 rounded-xl pl-8 pr-2.5 py-1.5 text-[11px] text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-[#7A8290] mb-1">
                    Target PTN
                  </label>
                  <select
                    value={effectiveUniv}
                    onChange={(e) => {
                      const nextUniv = e.target.value;
                      setSelectedUniv(nextUniv);
                      if (nextUniv !== CUSTOM_OPTION) {
                        const firstProg = catalogPrograms.find(
                          (p) => p.universityName === nextUniv
                        );
                        setSelectedProgramId(firstProg ? firstProg.id : CUSTOM_OPTION);
                      } else {
                        setSelectedProgramId(CUSTOM_OPTION);
                      }
                    }}
                    className="w-full bg-white border border-[#929AAB]/40 rounded-xl px-2.5 py-2 text-[11px] text-[#393E46] focus:outline-none focus:border-[#393E46]"
                  >
                    {universityOptions.map((univ) => (
                      <option key={univ} value={univ}>
                        {univ}
                      </option>
                    ))}
                    <option value={CUSTOM_OPTION}>PTN Lainnya (Ketik Manual)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-[#7A8290] mb-1">
                    Target Program Studi
                  </label>
                  {effectiveUniv !== CUSTOM_OPTION && majorOptions.length > 0 ? (
                    <select
                      value={effectiveProgram ? effectiveProgram.id : CUSTOM_OPTION}
                      onChange={(e) => setSelectedProgramId(e.target.value)}
                      className="w-full bg-white border border-[#929AAB]/40 rounded-xl px-2.5 py-2 text-[11px] text-[#393E46] focus:outline-none focus:border-[#393E46]"
                    >
                      {majorOptions.map((prog) => (
                        <option key={prog.id} value={prog.id}>
                          {prog.programName} ({prog.category} • PG {prog.estimatedCutoff})
                        </option>
                      ))}
                      <option value={CUSTOM_OPTION}>Program Studi Lainnya (Ketik Manual)</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="Mis. Ilmu Komputer / Kedokteran"
                      value={customMajor}
                      onChange={(e) => setCustomMajor(e.target.value)}
                      className="w-full bg-white border border-[#929AAB]/40 rounded-xl px-2.5 py-2 text-[11px] text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46]"
                    />
                  )}
                </div>
              </div>

              {effectiveUniv === CUSTOM_OPTION && (
                <input
                  type="text"
                  placeholder="Ketik nama PTN impian Anda..."
                  value={customUniv}
                  onChange={(e) => setCustomUniv(e.target.value)}
                  className="w-full bg-white border border-[#929AAB]/40 rounded-xl px-2.5 py-2 text-[11px] text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46]"
                />
              )}

              {effectiveUniv !== CUSTOM_OPTION && selectedProgramId === CUSTOM_OPTION && (
                <input
                  type="text"
                  placeholder="Ketik nama Program Studi incaran Anda..."
                  value={customMajor}
                  onChange={(e) => setCustomMajor(e.target.value)}
                  className="w-full bg-white border border-[#929AAB]/40 rounded-xl px-2.5 py-2 text-[11px] text-[#393E46] placeholder-[#929AAB] focus:outline-none focus:border-[#393E46]"
                />
              )}

              {effectiveProgram && (
                <div className="px-2.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-[10px] text-indigo-800 flex flex-wrap items-center justify-between gap-1">
                  <span className="font-medium truncate">{effectiveProgram.facultyName}</span>
                  <span className="font-mono font-bold">
                    {effectiveProgram.category} • Est. PG {effectiveProgram.estimatedCutoff}
                  </span>
                </div>
              )}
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
