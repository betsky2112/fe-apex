'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Shield,
  ArrowRight,
  CheckCircle2,
  Zap,
  Brain,
  Compass,
  BookOpen,
  BarChart3,
  Award,
  Users,
  ChevronRight,
  Lock,
  Clock,
  Target,
  Star,
  Layers,
  Check,
  ExternalLink,
  Flame,
  HelpCircle,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LandingPageViewProps {
  onEnterDashboard: () => void;
}

const ROTATING_PHRASES = [
  { text: 'Sains Data IRT 3PL', gradient: 'from-indigo-600 via-blue-600 to-indigo-700' },
  { text: 'Buku Dosa Anti-Lupa FSRS', gradient: 'from-amber-600 via-orange-600 to-amber-700' },
  { text: 'AI Socratic Mentor Otonom', gradient: 'from-cyan-600 via-teal-600 to-cyan-700' },
  { text: 'Kompas Peluang Sigmoid', gradient: 'from-emerald-600 via-green-600 to-emerald-700' },
];

const SOCIAL_ACTIVITIES = [
  { user: 'Sarah M.', school: 'SMAN 8 Jakarta', action: 'Selesai Sprint KPU', delta: '+42 Poin IRT', time: '2 menit lalu', tagColor: 'bg-emerald-100 text-emerald-800' },
  { user: 'Nathan R.', school: 'Pejuang Mandiri', action: 'Review 3 kartu Buku Dosa FSRS', delta: 'Retensi 92%', time: 'Baru saja', tagColor: 'bg-amber-100 text-amber-800' },
  { user: 'Dimas A.', school: 'SMAN 3 Bandung', action: 'Aktivasi Paket Pro Pejuang', delta: '👑 Member Pro', time: '4 menit lalu', tagColor: 'bg-indigo-100 text-indigo-800' },
  { user: 'Clara T.', school: 'SMAN 1 Surabaya', action: 'Simulasi Akbar 54 Soal', delta: 'Skor 728', time: '6 menit lalu', tagColor: 'bg-purple-100 text-purple-800' },
  { user: 'Farhan K.', school: 'SMA Labschool', action: 'Cek Peluang STEI ITB', delta: 'Tier Realistis', time: '1 menit lalu', tagColor: 'bg-cyan-100 text-cyan-800' },
];

const NAV_ITEMS = [
  { id: 'demo', label: 'Coba Demo', isBadge: true },
  { id: 'fitur', label: 'Fitur Utama' },
  { id: 'kompas-ptn', label: 'Kompas PTN' },
  { id: 'paket-belajar', label: 'Paket Belajar', isPromo: true },
  { id: 'faq', label: 'FAQ' },
];

export const LandingPageView: React.FC<LandingPageViewProps> = ({ onEnterDashboard }) => {
  const { user, openAuthModal, openUpgradeModal } = useAuth();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Tab Navigation & Arrival Highlight States
  const [activeNav, setActiveNav] = useState<string>('fitur');
  const [highlightedTarget, setHighlightedTarget] = useState<string | null>(null);

  // Smooth scroll with target arrival pulse animation
  const handleNavClick = (e: React.MouseEvent, targetId: string) => {
    e.preventDefault();
    setActiveNav(targetId);
    setHighlightedTarget(targetId);

    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      const navOffset = 95; // Account for sticky header height + breathing room
      const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - navOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }

    // Reset arrival glow/pulse animation after 1.6s
    setTimeout(() => {
      setHighlightedTarget((prev) => (prev === targetId ? null : prev));
    }, 1600);
  };

  // ScrollSpy listener to update active tab indicator dynamically
  useEffect(() => {
    const handleScrollSpy = () => {
      const targetIds = ['demo', 'fitur', 'kompas-ptn', 'paket-belajar', 'faq'];
      const scrollPosition = window.scrollY + 200;

      for (const id of targetIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveNav(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, []);

  // Animation & Interactive Hook States
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [activityIdx, setActivityIdx] = useState(0);
  const [isActivityDismissed, setIsActivityDismissed] = useState(false);
  const [demoSelected, setDemoSelected] = useState<string | null>(null);
  const [demoRevealed, setDemoRevealed] = useState<boolean>(false);
  const [demoScore, setDemoScore] = useState(0);

  // 1. Rotating headline phrase timer (3.2 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIndex(prev => (prev + 1) % ROTATING_PHRASES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  // 2. Rotating social proof activity ticker (5.2 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setActivityIdx(prev => (prev + 1) % SOCIAL_ACTIVITIES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  // 3. Score Counter Animation on picking demo option
  const handlePickDemoOption = (optId: string) => {
    setDemoSelected(optId);
    setDemoRevealed(true);
    if (optId === 'B') {
      let start = 0;
      const target = 710;
      const duration = 750;
      const startTime = performance.now();
      const updateCounter = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentScore = Math.round(start + (target - start) * easeOut);
        setDemoScore(currentScore);
        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      };
      requestAnimationFrame(updateCounter);
    }
  };


  const faqs = [
    {
      q: 'Apa perbedaan penilaian skor IRT 3PL di ApexSNBT dengan tryout bimbel biasa?',
      a: 'Bimbel konvensional umumnya menggunakan skor persentase mentah (raw score), di mana semua soal bernilai sama. ApexSNBT menggunakan algoritma Item Response Theory 3 Parameter Logistic (IRT 3PL) persis seperti standar resmi BPPP Kemendikbud: bobot setiap soal dihitung dinamis berdasarkan daya pembeda (a), tingkat kesulitan (b), dan tebakan semu (c) dari seluruh populasi pejuang.',
    },
    {
      q: 'Bagaimana cara kerja "Buku Dosa" (FSRS Error Vault)?',
      a: 'Setiap butir soal yang dijawab salah atau Anda tandai ragu-ragu akan otomatis masuk ke Buku Dosa. Dengan algoritma Free Spaced Repetition Scheduler (FSRS v4/v5), sistem memodelkan stabilitas daya ingat Anda dan menjadwalkan kartu soal tersebut untuk diulang pada hari ke-1, hari ke-3, hari ke-7, dst., hingga konsep tersebut benar-benar melekat di memori jangka panjang.',
    },
    {
      q: 'Apakah AI Socratic Mentor akan langsung memberi tahu kunci jawaban?',
      a: 'Tidak! Kami menerapkan Socratic Anti-Spoiler Guardrail. AI Mentor dirancang seperti tutor privat profesional yang tidak membocorkan jawaban secara instan, melainkan menuntun cara berpikir Anda langkah demi langkah melalui pertanyaan reflektif agar Anda menemukan konsep intinya sendiri.',
    },
    {
      q: 'Apa perbedaan akun Gratis (Free Tier) dan Pro Pejuang?',
      a: 'Akun Gratis mendapatkan akses 1x Sprint Diagnostik (14 Soal), 5 butir Buku Dosa, dan 1 target prodi di Kompas PTN. Akun Pro Pejuang membuka akses tanpa batas ke Simulasi Akbar 54 Soal, AI Socratic Mentor tanpa kuota, ribuan kartu Buku Dosa, serta analisis 4 pilihan prodi PTN.',
    },
    {
      q: 'Apakah saya bisa mencoba platform ini secara gratis?',
      a: 'Ya, 100% gratis! Anda bisa langsung mendaftarkan akun pejuang baru dan mencoba simulasi diagnostik kilat 14 butir (Sprint Diagnostik) tanpa dipungut biaya apa pun.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#393E46] flex flex-col font-sans selection:bg-[#393E46]/20 selection:text-[#393E46]">
      {/* 0. PERSISTENT GREETING BANNER FOR LOGGED-IN USERS */}
      {user && (
        <div className="bg-gradient-to-r from-[#25292E] via-[#393E46] to-[#25292E] text-white px-4 py-2.5 text-xs border-b border-[#929AAB]/30 shadow-inner">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${user.tier === 'PRO' ? 'bg-amber-400 text-amber-950' : 'bg-indigo-600 text-white'
                }`}>
                {user.tier === 'PRO' ? '👑 PRO PEJUANG' : 'FREE TIER'}
              </span>
              <span className="text-white/90">
                Halo, <strong>{user.fullName}</strong>! Sesi Anda aktif ({user.targetUniversity || 'Target PTN'}).
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {user.tier !== 'PRO' && user.role !== 'ADMIN' && (
                <button
                  onClick={openUpgradeModal}
                  className="px-3 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-black text-xs transition shadow-sm cursor-pointer"
                >
                  ⚡ Upgrade Pro (Rp 49rb)
                </button>
              )}
              <button
                onClick={onEnterDashboard}
                className="px-3.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>Masuk ke Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. TOP HEADER / NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#F7F7F7]/90 backdrop-blur-md border-b border-[#929AAB]/20 transition">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#393E46] text-white flex items-center justify-center font-bold text-xl shadow-md shadow-[#393E46]/20">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#393E46]">
                  ApexSNBT
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEEEEE] text-[#393E46] border border-[#929AAB]/30 uppercase tracking-wider">
                  OS v1.0
                </span>
              </div>
              <p className="text-[11px] text-[#929AAB] hidden sm:block">
                Autonomous Learning & Admissions Platform
              </p>
            </div>
          </div>

          {/* Quick Nav Anchor Tabs with Dynamic Active Pill & Click Animation */}
          <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-2xl bg-[#EEEEEE]/85 border border-[#929AAB]/25 text-xs font-semibold shadow-inner">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`px-3.5 py-1.5 rounded-xl transition-all duration-300 cursor-pointer flex items-center gap-1.5 select-none relative ${isActive
                    ? 'bg-white text-[#393E46] shadow-sm font-bold scale-[1.02]'
                    : 'text-[#929AAB] hover:text-[#393E46] hover:bg-white/60'
                    } ${item.isBadge && !isActive ? 'text-indigo-600 font-bold' : ''} ${item.isPromo && !isActive ? 'text-amber-700 font-bold' : ''
                    }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <button
                onClick={onEnterDashboard}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold flex items-center gap-2 transition shadow-md shadow-[#393E46]/20 cursor-pointer"
              >
                <span>Buka Dashboard ({user.fullName.split(' ')[0]})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={openAuthModal}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                <span>Masuk / Daftar</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Horizontal Scrollable Tab Bar */}
        <div className="md:hidden flex items-center gap-2 overflow-x-auto py-2 px-4 border-t border-[#929AAB]/15 bg-[#F7F7F7]/95 backdrop-blur-md">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => handleNavClick(e, item.id)}
                className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${isActive
                  ? 'bg-[#393E46] text-white font-bold shadow-xs scale-105'
                  : 'bg-[#EEEEEE] text-[#929AAB] hover:text-[#393E46]'
                  }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Subtle Background Glows with Ambient Drift */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-200/40 to-cyan-200/30 blur-3xl -z-10 rounded-full pointer-events-none animate-ambient-drift" />

        {/* Ambient Floating Mathematical & Cognitive Symbols */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 select-none">
          <div className="absolute top-1/4 left-[6%] text-3xl sm:text-4xl font-mono text-indigo-400/25 animate-float-1 font-bold">
            &theta;
          </div>
          <div className="absolute top-1/3 right-[8%] text-2xl sm:text-3xl font-mono text-emerald-500/20 animate-float-2 font-bold">
            &int; f(x)dx
          </div>
          <div className="absolute bottom-1/4 left-[10%] text-xl sm:text-2xl font-mono text-amber-500/25 animate-float-3 font-bold">
            R = e<sup>-t/S</sup>
          </div>
          <div className="absolute top-1/2 right-[12%] text-xl sm:text-2xl font-mono text-cyan-500/20 animate-float-1 font-bold">
            P(&theta;) = 3PL
          </div>
          <div className="absolute bottom-1/3 right-[5%] text-3xl sm:text-4xl font-mono text-purple-500/20 animate-float-2 font-bold">
            &Sigma;
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEEEEE] border border-[#929AAB]/30 text-xs font-semibold text-[#393E46] mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
            <span>Platform Diagnostik & Repetisi UTBK SNBT 2027</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </div>

          {/* Main Headline with Dynamic 60fps Text Rotator */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#393E46] tracking-tight max-w-4xl mx-auto leading-[1.15] mb-6 min-h-[140px] sm:min-h-[160px] flex flex-col items-center justify-center">
            <span>Tembus PTN Impian dengan</span>
            <span
              key={phraseIndex}
              className={`inline-block animate-text-rotate text-transparent bg-clip-text bg-gradient-to-r ${ROTATING_PHRASES[phraseIndex].gradient} py-1`}
            >
              {ROTATING_PHRASES[phraseIndex].text}
            </span>
            <span>, Bukan Sekadar Hafalan.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-sm sm:text-base lg:text-lg text-[#929AAB] max-w-2xl mx-auto leading-relaxed mb-10">
            Platform belajar mandiri pertama di Indonesia yang memadukan penilaian <strong>Item Response Theory (IRT 3PL)</strong> resmi BPPP, penjadwalan memori <strong>Buku Dosa (FSRS v4/v5)</strong>, proyeksi probabilistik <strong>Kompas PTN</strong>, dan bimbingan <strong>AI Socratic Tutor</strong> tanpa bocoran.
          </p>

          {/* Action CTAs */}
          <div className="flex justify-center mb-14">
            <button
              onClick={() => {
                if (user) {
                  onEnterDashboard();
                } else {
                  openAuthModal();
                }
              }}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#393E46] hover:bg-[#222831] text-white text-sm font-bold flex items-center justify-center gap-2.5 transition shadow-lg shadow-[#393E46]/25 group"
            >
              <span>Mulai Simulasi Diagnostik Gratis</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Trust Metric Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-2xl bg-[#EEEEEE]/80 border border-[#929AAB]/30 text-center">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#393E46] block">
                54+ HOTS
              </span>
              <span className="text-xs text-[#929AAB]">Butir Soal Standar UTBK</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#EEEEEE]/80 border border-[#929AAB]/30 text-center">
              <span className="text-2xl sm:text-3xl font-extrabold text-indigo-700 block">
                7 Subtes
              </span>
              <span className="text-xs text-[#929AAB]">TPS & Literasi Lengkap</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#EEEEEE]/80 border border-[#929AAB]/30 text-center">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700 block">
                IRT 3PL
              </span>
              <span className="text-xs text-[#929AAB]">Estimasi Kemampuan θ</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#EEEEEE]/80 border border-[#929AAB]/30 text-center">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#393E46] block">
                FSRS v5
              </span>
              <span className="text-xs text-[#929AAB]">Buku Dosa Anti-Lupa</span>
            </div>
          </div>

          {/* Interactive Live Demo Widget (The Hook for Visitors) */}
          <div
            id="demo"
            className={`scroll-mt-28 mt-14 max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border-2 shadow-xl text-left transition-all duration-500 ${highlightedTarget === 'demo'
              ? 'border-indigo-500 ring-4 ring-indigo-500/35 animate-target-arrival'
              : 'border-indigo-500/30'
              }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#929AAB]/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                  <Zap className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#393E46]">
                    Interactive Live Demo: Coba 1 Butir HOTS Penalaran Matematika
                  </h3>
                  <span className="text-[11px] text-[#929AAB]">Rasakan langsung kalibrasi instan skor IRT & mekanisme Buku Dosa</span>
                </div>
              </div>
              <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Live Interactive Hook
              </span>
            </div>

            {/* Question prompt */}
            <div className="text-xs sm:text-sm text-[#393E46] leading-relaxed mb-5 bg-[#F7F7F7]/80 p-4 rounded-2xl border border-[#929AAB]/20">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="font-semibold text-indigo-700 font-mono text-[11px] bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-md">
                  Subtes: Penalaran Matematika
                </span>
                <span className="text-[11px] text-[#929AAB]">•</span>
                <span className="text-[11px] text-[#929AAB] font-medium">
                  Kalkulus &amp; Laju Perubahan
                </span>
              </div>
              <p className="text-[#393E46] leading-relaxed">
                Sebuah tangki air berbentuk silinder tegak sedang dikosongkan dengan debit pengeluaran air mengikuti fungsi laju{' '}
                <span className="inline-flex items-center font-mono font-bold text-xs sm:text-sm text-indigo-950 bg-indigo-100/70 border border-indigo-300/70 px-2.5 py-0.5 rounded-md mx-1 shadow-2xs">
                  Q(t) = 12 − 2t
                </span>{' '}
                liter/menit (dengan <em className="font-serif italic font-bold text-[#393E46]">t</em> dalam menit). Berapakah total volume air yang keluar antara menit ke-1{' '}
                (<span className="font-mono font-semibold text-xs text-indigo-950 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">t = 1</span>) dan menit ke-4{' '}
                (<span className="font-mono font-semibold text-xs text-indigo-950 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">t = 4</span>)?
              </p>
            </div>

            {/* Options grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
              {[
                { id: 'A', text: '18 Liter', isCorrect: false },
                { id: 'B', text: '21 Liter', isCorrect: true },
                { id: 'C', text: '24 Liter', isCorrect: false },
                { id: 'D', text: '27 Liter', isCorrect: false },
              ].map(opt => {
                const isSelected = demoSelected === opt.id;
                let btnStyle = 'bg-white border-[#929AAB]/30 text-[#393E46] hover:bg-indigo-50/50 hover:border-indigo-400 hover:text-indigo-950 hover:shadow-xs';
                let badgeStyle = 'bg-[#EEEEEE] text-[#393E46] border-[#929AAB]/30';

                if (demoRevealed) {
                  if (opt.isCorrect) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-2 ring-emerald-400/40 shadow-sm';
                    badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (isSelected && !opt.isCorrect) {
                    btnStyle = 'bg-rose-50 border-rose-400 text-rose-950 font-bold ring-2 ring-rose-400/40 animate-soft-shake';
                    badgeStyle = 'bg-rose-600 text-white border-rose-600';
                  } else {
                    btnStyle = 'bg-[#F7F7F7] opacity-45 border-[#929AAB]/20 text-[#929AAB]';
                    badgeStyle = 'bg-[#EEEEEE] text-[#929AAB] border-[#929AAB]/20';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickDemoOption(opt.id)}
                    className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 transition text-left cursor-pointer active:scale-95 group ${btnStyle}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-6 h-6 rounded-lg border font-bold text-[11px] flex items-center justify-center shrink-0 transition ${badgeStyle}`}>
                        {opt.id}
                      </span>
                      <span className="font-semibold">{opt.text}</span>
                    </div>
                    {demoRevealed && opt.isCorrect && (
                      <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full shrink-0">
                        ✓ Kunci Jawaban
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Demo Feedback Result with Dynamic IRT Counter */}
            {demoRevealed && (
              <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 text-xs space-y-3 animate-in fade-in">
                {demoSelected === 'B' ? (
                  <div className="flex items-start gap-3 bg-emerald-100/70 p-3.5 rounded-xl border border-emerald-300 text-emerald-900 font-medium">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-sm">
                      ✓
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs uppercase font-bold text-emerald-950">Estimasi Kemampuan IRT:</span>
                        <span className="text-xl font-black font-mono text-emerald-700 animate-pulse">
                          {demoScore} Poin
                        </span>
                        <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-200 px-2 py-0.5 rounded-full">
                          &theta; +0.65 (Klaster 1 PTN)
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-800 leading-relaxed">
                        Luar biasa! Integral tentu &int;<sub>1</sub><sup>4</sup> (12 - 2t) dt = [12t - t&sup2;]<sub>1</sub><sup>4</sup> = 21 Liter terjawab akurat dalam 1 kali percobaan. Logika kalkulus Anda sangat siap untuk UTBK HOTS!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 bg-rose-100/70 p-3.5 rounded-xl border border-rose-300 text-rose-900 font-medium">
                    <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Flame className="w-5 h-5 text-amber-300 animate-bounce" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <strong className="text-rose-950 text-xs">Jawaban Kurang Tepat (Kunci: B • 21 Liter).</strong>
                        <span className="text-[10px] font-extrabold text-rose-800 bg-rose-200 px-2 py-0.5 rounded-full">
                          Auto-Saved ke Buku Dosa
                        </span>
                      </div>
                      <p className="text-[11px] text-rose-800 leading-relaxed">
                        Jangan cemas! Algoritma FSRS v4/v5 secara otomatis menjadwalkan soal ini ke <strong>Buku Dosa</strong> Anda untuk diulang pada hari ke-1, ke-3, dan ke-7 hingga teruji stabil di memori jangka panjang.
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-indigo-200/80 mt-2">
                  <span className="text-[11px] text-indigo-900">
                    Ingin mencoba simulasi diagnostik 14 butir lengkap 7 subtes?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (user) onEnterDashboard();
                      else openAuthModal();
                    }}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition shadow-md shadow-indigo-600/25 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Lanjut ke Simulasi CBT Lengkap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE DASHBOARD PREVIEW MOCKUP */}
      <section className="py-12 bg-[#EEEEEE] border-y border-[#929AAB]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#929AAB]">
              Live Ecosystem Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mt-1.5">
              Antarmuka Evaluasi Berstandar UTBK Asli
            </h2>
            <p className="text-xs sm:text-sm text-[#929AAB] mt-2">
              Bukan sekadar lembar soal PDF, melainkan instrumen psikometri dengan lockdown integritas dan audit telemetry waktu nyata.
            </p>
          </div>

          {/* Interactive Card Mockup */}
          <div className="rounded-3xl bg-white border border-[#929AAB]/40 p-5 sm:p-8 shadow-xl shadow-slate-200/50">
            {/* Window bar */}
            <div className="flex items-center justify-between border-b border-[#929AAB]/20 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="text-xs font-mono text-[#929AAB] ml-2">
                  ApexSNBT • CBT Engine & IRT Evaluator
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                <Shield className="w-3 h-3" /> Anti-Cheat Lockdown Active
              </span>
            </div>

            {/* Mock Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Sample IRT Result */}
              <div className="p-5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/30 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
                    Hasil Diagnostik IRT 3PL
                  </span>
                  <div className="text-4xl font-extrabold text-[#393E46] mt-2">
                    742 <span className="text-xs font-normal text-[#929AAB]">/ 900</span>
                  </div>
                  <p className="text-xs text-[#929AAB] mt-1">
                    Kemampuan laten θ = +1.48 (Top 4.2% Nasional)
                  </p>

                  <div className="space-y-2 mt-4 text-xs">
                    <div className="flex justify-between text-[#393E46]">
                      <span>Penalaran Matematika:</span>
                      <strong className="font-mono text-indigo-700">785</strong>
                    </div>
                    <div className="flex justify-between text-[#393E46]">
                      <span>Literasi Bahasa Inggris:</span>
                      <strong className="font-mono text-indigo-700">720</strong>
                    </div>
                    <div className="flex justify-between text-[#393E46]">
                      <span>Penalaran Umum:</span>
                      <strong className="font-mono text-indigo-700">760</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#929AAB]/20 text-[11px] text-emerald-800 bg-emerald-100/70 p-2.5 rounded-xl">
                  ✓ Peluang STEI ITB: <strong>89.2% (Target Aman)</strong>
                </div>
              </div>

              {/* Middle Column: Sample Buku Dosa Item */}
              <div className="p-5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/30">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-rose-500" /> Buku Dosa (FSRS)
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200">
                    Jadwal: Hari ke-3
                  </span>
                </div>

                <div className="text-xs font-semibold text-[#393E46] mb-2">
                  Pengetahuan Kuantitatif • Teorema Sisa Polinomial
                </div>
                <p className="text-xs text-[#929AAB] leading-relaxed mb-3">
                  Kesalahan terdeteksi: Lupa menerapkan Teorema Faktor saat pembagi berderajat 2.
                </p>

                <div className="p-3 rounded-xl bg-white border border-[#929AAB]/20 text-[11px] text-[#393E46] mb-3">
                  <strong>Kunci Rumus:</strong> P(x) = H(x) · B(x) + S(x) dengan derajat sisa &lt; pembagi.
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-indigo-700 font-medium">
                  <Brain className="w-3.5 h-3.5" /> Retensi memori diproyeksikan 92% hingga Hari H.
                </div>
              </div>

              {/* Right Column: AI Socratic Dialog Preview */}
              <div className="p-5 rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#393E46] uppercase tracking-wider mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Apex Socratic AI Mentor</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white border border-[#929AAB]/20 text-[#393E46]">
                      <span className="text-[10px] font-bold text-indigo-600 block mb-0.5">Socratic AI:</span>
                      "Pada soal nomor 12 ini, apa yang terjadi pada nilai rata-rata jika data terkecil dibuang?"
                    </div>
                    <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 ml-4">
                      <span className="text-[10px] font-bold text-indigo-700 block mb-0.5">Siswa:</span>
                      "Nilai rata-rata barunya pasti bertambah besar!"
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (user) onEnterDashboard();
                    else openAuthModal();
                  }}
                  className="w-full mt-4 py-2.5 rounded-xl bg-[#393E46] hover:bg-[#222831] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <span>Coba Langsung di Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FOUR CORE PILLARS DEEP-DIVE */}
      <section
        id="fitur"
        className={`scroll-mt-24 py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-500 rounded-3xl ${highlightedTarget === 'fitur' ? 'animate-target-arrival ring-4 ring-indigo-500/25 bg-white/40' : ''
          }`}
      >
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#929AAB]">
            The 4 Autonomous Pillars
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#393E46] mt-2">
            4 Pilar Ilmiah yang Membedakan Kami dari Bimbel Biasa
          </h2>
          <p className="text-sm text-[#929AAB] mt-3 leading-relaxed">
            Setiap fitur dirancang berdasarkan riset ilmu kognitif (*cognitive science*) dan psikometri resmi UTBK untuk memastikan efisiensi belajar maksimal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Pillar 1: CBT IRT 3PL */}
          <div id="irt" className="p-8 rounded-3xl bg-[#EEEEEE] border border-[#929AAB]/30 shadow-sm hover:border-[#929AAB]/60 transition">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center mb-6">
              <BarChart3 className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold font-mono text-indigo-700 uppercase tracking-wider">
              Pilar 01 • Psikometri Modern
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#393E46] mt-1 mb-3">
              CBT Diagnostik Adaptif (IRT 3PL Engine)
            </h3>
            <p className="text-xs sm:text-sm text-[#929AAB] leading-relaxed mb-4">
              Menghitung skor kemampuan sejati (θ) Anda melalui estimasi <strong>Maximum A Posteriori (MAP)</strong>. Soal sulit bernilai tinggi jika Anda jawab benar, dan tidak ada pinalti minus untuk tebakan acak. Dilengkapi audit waktu (*pacing tracker*) untuk mengantisipasi sindrom kehabisan waktu di hari ujian.
            </p>
            <ul className="space-y-2 text-xs text-[#393E46]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Format Sprint 14 Soal (Diagnostik Cepat) & Paket 54 Soal Akbar</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Analisis Pacing: Deteksi Rush Guesses (&lt;15s) vs Freeze Questions (&gt;90s)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Tinjau Pembahasan Instan per butir soal setelah sesi submit</span>
              </li>
            </ul>
          </div>

          {/* Pillar 2: Buku Dosa (FSRS Error Vault) */}
          <div id="buku-dosa" className="p-8 rounded-3xl bg-[#EEEEEE] border border-[#929AAB]/30 shadow-sm hover:border-[#929AAB]/60 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 border border-amber-200 flex items-center justify-center mb-6">
              <Flame className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold font-mono text-amber-700 uppercase tracking-wider">
              Pilar 02 • Long-Term Retention
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#393E46] mt-1 mb-3">
              Buku Dosa (FSRS v4/v5 Spaced Repetition)
            </h3>
            <p className="text-xs sm:text-sm text-[#929AAB] leading-relaxed mb-4">
              Buku Dosa tidak membiarkan kesalahan latihan menguap sia-sia. Setiap butir salah dan tebakan untung (*lucky guess*) dicatat ke model memori 3-komponen (Stabilitas, Kesulitan, Retrievability) dan dijadwalkan ulang tepat saat memori Anda mulai pudar.
            </p>
            <ul className="space-y-2 text-xs text-[#393E46]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Mulai dari lembaran bersih (0 butir) dan murni merekam kesalahan riil</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Pilihan rating memori adaptif: Again, Hard, Good, Easy</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Navigasi bebas kartu untuk membaca pembahasan & rumus kunci kapan saja</span>
              </li>
            </ul>
          </div>

          {/* Pillar 3: Kompas PTN */}
          <div
            id="kompas-ptn"
            className={`scroll-mt-28 p-8 rounded-3xl bg-[#EEEEEE] border shadow-sm transition-all duration-500 ${highlightedTarget === 'kompas-ptn'
              ? 'border-emerald-500 ring-4 ring-emerald-500/40 animate-target-arrival'
              : 'border-[#929AAB]/30 hover:border-[#929AAB]/60'
              }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center mb-6">
              <Compass className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold font-mono text-emerald-700 uppercase tracking-wider">
              Pilar 03 • Strategic Admissions
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#393E46] mt-1 mb-3">
              Kompas PTN & Peluang Kelulusan Sigmoid
            </h3>
            <p className="text-xs sm:text-sm text-[#929AAB] leading-relaxed mb-4">
              Jangan berjudi dengan masa depan kuliah Anda. Kompas PTN memetakan skor IRT Anda ke basis data daya tampung & keketatan resmi PTN (UI, ITB, UGM, Unair, dll) menggunakan kurva logistik sigmoid untuk memprediksi probabilitas kelulusan Pilihan 1 hingga Pilihan 4.
            </p>
            <ul className="space-y-2 text-xs text-[#393E46]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Klasifikasi Tier Cerdas: Target Aman (Safe), Realistis, dan Ambisius</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Integrasi Minat Bakat RIASEC Holland 6-Dimensi</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Sinkronisasi skor otomatis setelah menyelesaikan tes CBT</span>
              </li>
            </ul>
          </div>

          {/* Pillar 4: AI Socratic Mentor */}
          <div className="p-8 rounded-3xl bg-[#EEEEEE] border border-[#929AAB]/30 shadow-sm hover:border-[#929AAB]/60 transition">
            <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-700 border border-cyan-200 flex items-center justify-center mb-6">
              <Brain className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold font-mono text-cyan-700 uppercase tracking-wider">
              Pilar 04 • Metacognitive Mentorship
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#393E46] mt-1 mb-3">
              AI Socratic Mentor (Anti-Spoiler Guardrail)
            </h3>
            <p className="text-xs sm:text-sm text-[#929AAB] leading-relaxed mb-4">
              Melihat kunci jawaban instan hanya menciptakan ilusi kepahaman (*illusion of competence*). AI Socratic kami memandu penalaran Anda secara bertahap melalui dialog bertingkat (Tier 1 Konsep Awal → Tier 2 Petunjuk Rumus → Tier 3 Kesimpulan Mandiri).
            </p>
            <ul className="space-y-2 text-xs text-[#393E46]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Anti-bocoran kunci: Menolak menjawab langsung jika ditanya solusi akhir</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Deteksi Fatal Blindspot (siswa merasa 100% yakin padahal salah)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Tersedia langsung di layar simulasi CBT maupun saat meninjau pembahasan</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. STEP-BY-STEP LEARNING JOURNEY */}
      <section className="py-16 bg-[#EEEEEE] border-t border-[#929AAB]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#929AAB]">
              Autonomous Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mt-1">
              Alur Belajar Siswa di ApexSNBT
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm relative">
              <span className="w-8 h-8 rounded-full bg-[#393E46] text-white text-xs font-bold flex items-center justify-center mb-4">
                1
              </span>
              <h4 className="text-sm font-bold text-[#393E46] mb-1">
                Diagnostik Kilat
              </h4>
              <p className="text-xs text-[#929AAB] leading-relaxed">
                Kerjakan Sprint 14 Soal (2 soal per subtes) dalam 30 menit untuk memetakan level awal kemampuan IRT (θ).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm relative">
              <span className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center mb-4">
                2
              </span>
              <h4 className="text-sm font-bold text-[#393E46] mb-1">
                Analisis Metakognisi
              </h4>
              <p className="text-xs text-[#929AAB] leading-relaxed">
                Sistem membedakan mana kelemahan konsep riil, tebakan beruntung (*lucky guess*), dan *fatal blindspot*.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm relative">
              <span className="w-8 h-8 rounded-full bg-amber-600 text-white text-xs font-bold flex items-center justify-center mb-4">
                3
              </span>
              <h4 className="text-sm font-bold text-[#393E46] mb-1">
                Repetisi Buku Dosa
              </h4>
              <p className="text-xs text-[#929AAB] leading-relaxed">
                Setiap butir salah otomatis dijadwalkan ulang oleh FSRS sampai daya retensi Anda teruji stabil.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#929AAB]/30 shadow-sm relative">
              <span className="w-8 h-8 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center mb-4">
                4
              </span>
              <h4 className="text-sm font-bold text-[#393E46] mb-1">
                Strategi Lolos PTN
              </h4>
              <p className="text-xs text-[#929AAB] leading-relaxed">
                Pantau skor IRT rata-rata di Kompas PTN dan susun formasi 4 pilihan prodi dengan probabilitas tertinggi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5.5 COMMERCIAL PRICING & SUBSCRIPTION PACKAGES */}
      <section
        id="paket-belajar"
        className={`scroll-mt-24 py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-500 rounded-3xl ${highlightedTarget === 'paket-belajar' ? 'animate-target-arrival ring-4 ring-amber-500/25 bg-white/40' : ''
          }`}
      >
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>Pilihan Paket Investasi Belajar 2027</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#393E46] tracking-tight">
            Harga Terjangkau, Kualitas Setara Bimbel Jutaan Rupiah
          </h2>
          <p className="text-sm text-[#929AAB] mt-3 leading-relaxed">
            Pilih paket yang paling pas untuk strategi persiapan Anda menuju kursi PTN impian.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Tier 1: Free Tier */}
          <div className="rounded-3xl bg-white border border-[#929AAB]/30 p-8 flex flex-col justify-between shadow-sm hover:border-[#929AAB]/60 transition">
            <div>
              <span className="text-xs font-bold text-[#929AAB] uppercase tracking-wider block">
                Free Pejuang (Coba Dulu)
              </span>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-[#393E46]">Rp 0</span>
                <span className="text-xs text-[#929AAB]">/selamanya</span>
              </div>
              <p className="text-xs text-[#929AAB] mt-3 leading-relaxed">
                Cocok untuk pejuang yang ingin mencicipi simulasi diagnostik kilat dan mengetahui titik awal kemampuan.
              </p>

              <div className="mt-6 pt-6 border-t border-[#929AAB]/20 space-y-3 text-xs text-[#393E46]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>1x Paket Sprint Diagnostik (14 Soal)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Maksimal 5 Butir di Buku Dosa FSRS</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>1 Pilihan Prodi di Kompas PTN</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#929AAB]">
                  <X className="w-4 h-4 shrink-0 opacity-40" />
                  <span>Simulasi Akbar 54 Soal Terkunci</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#929AAB]">
                  <X className="w-4 h-4 shrink-0 opacity-40" />
                  <span>Socratic AI Mentor Terbatas (3 chat/hari)</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (user) onEnterDashboard();
                else openAuthModal();
              }}
              className="mt-8 w-full py-3.5 rounded-xl bg-[#EEEEEE] hover:bg-[#E0E0E0] border border-[#929AAB]/40 text-[#393E46] text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Mulai Uji Coba Gratis</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Tier 2: Pro Pejuang (BEST VALUE - Animated Shimmer Border) */}
          <div className="p-[2.5px] rounded-[26px] bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 animate-shimmer-border shadow-2xl hover:-translate-y-2 transition-all duration-300">
            <div className="rounded-3xl bg-white p-8 flex flex-col justify-between h-full relative overflow-hidden">
              <span className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-amber-600 text-white font-extrabold text-[10px] uppercase tracking-wider py-1.5 px-4 rounded-bl-xl shadow-sm">
                👑 Paling Populer & Hemat
              </span>

              <div>
                <span className="text-xs font-bold text-amber-700 uppercase tracking-wider block">
                  Pro Pejuang SNBT 2027
                </span>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-black text-[#393E46]">Rp 49.000</span>
                  <span className="text-xs text-[#929AAB]">/bulan</span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1">
                  Atau Rp 149.000 / Musim Penuh (Hemat 60%)
                </span>
                <p className="text-xs text-[#929AAB] mt-3 leading-relaxed">
                  Persiapan penuh tanpa batasan untuk siswa yang berkomitmen lolos pilihan 1 di PTN Klaster 1.
                </p>

                <div className="mt-6 pt-6 border-t border-[#929AAB]/20 space-y-3 text-xs text-[#393E46]">
                  <div className="flex items-center gap-2.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Unlimited Simulasi Akbar 54 Soal</span>
                  </div>
                  <div className="flex items-center gap-2.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Unlimited Butir Soal di Buku Dosa FSRS</span>
                  </div>
                  <div className="flex items-center gap-2.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Socratic AI Mentor Tanpa Kuota</span>
                  </div>
                  <div className="flex items-center gap-2.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Kompas PTN 4 Pilihan + Tes RIASEC</span>
                  </div>
                  <div className="flex items-center gap-2.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Analisis Pacing Kecepatan & Margin Error</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={openUpgradeModal}
                className="mt-8 w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-700 text-amber-950 font-black text-xs transition shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer group"
              >
                <Zap className="w-4 h-4 text-amber-950 group-hover:scale-110 transition-transform" />
                <span>Pilih Paket Pro Pejuang Sekarang</span>
              </button>
            </div>
          </div>

          {/* Tier 3: School & Bimbel Partner (B2B) */}
          <div className="rounded-3xl bg-white border border-[#929AAB]/30 p-8 flex flex-col justify-between shadow-sm hover:border-[#929AAB]/60 transition">
            <div>
              <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider block">
                Mitra Sekolah & Bimbel (B2B)
              </span>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-black text-[#393E46]">Custom</span>
                <span className="text-xs text-[#929AAB]">/kelas /angkatan</span>
              </div>
              <p className="text-xs text-[#929AAB] mt-3 leading-relaxed">
                Solusi institusi untuk guru pembimbing & pemilik bimbel yang ingin memantau perkembangan kognitif siswa secara kolektif.
              </p>

              <div className="mt-6 pt-6 border-t border-[#929AAB]/20 space-y-3 text-xs text-[#393E46]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Akses Multi-Akun Siswa Pejuang</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Portal Admin & Pengawasan Guru Terpusat</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Distribusi Paket Soal Kustom Sekolah</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Laporan Diagnostik Kolektif Kelas (PDF/Excel)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Dukungan Teknis & Onboarding Khusus</span>
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/6281234567890?text=Halo%20ApexSNBT,%20saya%20tertarik%20dengan%20kemitraan%20sekolah/bimbel"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 w-full py-3.5 rounded-xl bg-[#393E46] hover:bg-[#25292E] text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>Hubungi Kemitraan Sekolah</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 6. FAQ SECTION */}
      <section
        id="faq"
        className={`scroll-mt-24 py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-500 rounded-3xl ${highlightedTarget === 'faq' ? 'animate-target-arrival ring-4 ring-indigo-500/25 bg-white/40' : ''
          }`}
      >
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#929AAB]">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#393E46] mt-1.5">
            Pertanyaan yang Sering Diajukan
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#EEEEEE] border border-[#929AAB]/30 overflow-hidden transition"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#393E46]"
                >
                  <span>{faq.q}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-[#929AAB] shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''
                      }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#929AAB] leading-relaxed border-t border-[#929AAB]/10">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. FINAL CTA BANNER */}
      <section className="py-16 bg-[#EEEEEE] border-t border-[#929AAB]/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-[#393E46] via-[#2D3139] to-[#222831] text-white text-center shadow-xl">
            <h2 className="text-2xl sm:text-4xl font-black mb-4 tracking-tight text-white">
              Siap Mengukur Kemampuan Riilmu Hari Ini?
            </h2>
            <p className="text-xs sm:text-base text-[#EEEEEE]/90 max-w-xl mx-auto leading-relaxed mb-8 font-normal">
              Bergabunglah dengan para pejuang UTBK cerdas yang belajar berbasis data. Tidak perlu kartu kredit, langsung coba simulasi diagnostik pertama Anda sekarang.
            </p>

            <div className="flex justify-center">
              <button
                onClick={() => {
                  if (user) onEnterDashboard();
                  else openAuthModal();
                }}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-[#EEEEEE] text-[#393E46] font-bold text-xs sm:text-sm transition shadow-md"
              >
                {user ? 'Buka Dashboard Saya' : 'Masuk / Daftar Akun Pejuang Baru'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="bg-[#EEEEEE] border-t border-[#929AAB]/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#929AAB]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#393E46] text-white text-[10px] font-bold flex items-center justify-center">
              A
            </div>
            <span className="font-bold text-[#393E46]">ApexSNBT OS v1.0.0</span>
            <span>•</span>
            <span>Platform Belajar Otonom UTBK SNBT</span>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px] text-[#929AAB]">
            <span>IRT 3PL & FSRS v4/v5 Validated</span>
            <span>•</span>
            <span>© 2026 ApexSNBT. All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* 9. FLOATING SOCIAL PROOF TOAST (LIVE ACTIVITY TICKER) */}
      {!isActivityDismissed && (
        <aside
          key={activityIdx}
          aria-live="polite"
          className="fixed bottom-5 left-5 z-40 max-w-xs sm:max-w-sm bg-white/95 backdrop-blur-md border border-[#929AAB]/35 rounded-2xl p-3.5 shadow-2xl animate-toast-slide-up flex items-center justify-between gap-3 text-xs select-none pointer-events-auto"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-[#393E46] truncate">
                  {SOCIAL_ACTIVITIES[activityIdx].user}
                </span>
                <span className="text-[10px] text-[#929AAB] truncate">
                  ({SOCIAL_ACTIVITIES[activityIdx].school})
                </span>
              </div>
              <div className="text-[11px] text-[#393E46]/80 flex items-center gap-1.5 mt-0.5">
                <span className="truncate">{SOCIAL_ACTIVITIES[activityIdx].action}</span>
                <span className={`px-1.5 py-0.5 rounded font-semibold text-[10px] shrink-0 ${SOCIAL_ACTIVITIES[activityIdx].tagColor}`}>
                  {SOCIAL_ACTIVITIES[activityIdx].delta}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] text-[#929AAB] whitespace-nowrap">
              {SOCIAL_ACTIVITIES[activityIdx].time}
            </span>
            <button
              type="button"
              onClick={() => setIsActivityDismissed(true)}
              className="p-1 text-[#929AAB] hover:text-[#393E46] rounded-md transition"
              title="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}
    </div>
  );
};
