/**
 * PTN Strategic Acceptance Probability & RIASEC Psychometric Engine
 */

export type RecommendationTier = 'SAFE' | 'TARGET' | 'AMBITIOUS';

export interface PTNProbabilityInput {
  userAverageIrtScore: number; // S_user (scale 200 - 900)
  estimatedCutoff: number;     // PG_target (scale 200 - 900)
  quota: number;               // Daya tampung
  applicantCount: number;      // Peminat tahun sebelumnya
  beta?: number;               // Scaling coefficient, default: 0.08
}

export interface PTNProbabilityOutput {
  passProbability: number;     // 0.00 to 1.00 (percentage formatted)
  tier: RecommendationTier;    // SAFE, TARGET, AMBITIOUS
  scoreDelta: number;          // S_user - PG_target
  competitionRatio: number;    // Applicants / Quota
  tierDescription: string;
}

export interface RiasecScores {
  realistic: number;
  investigative: number;
  artistic: number;
  social: number;
  enterprising: number;
  conventional: number;
}

export interface RiasecResult {
  scores: RiasecScores;
  primaryCode: string; // e.g. "IRE"
  topTraits: string[];
  suggestedMajors: string[];
}

export const SUBTEST_LABELS: Record<string, { short: string; name: string }> = {
  PENALARAN_UMUM: { short: 'KPU', name: 'Kemampuan Penalaran Umum' },
  PENGETAHUAN_KUANTITATIF: { short: 'PK', name: 'Pengetahuan Kuantitatif' },
  PENALARAN_MATEMATIKA: { short: 'PM', name: 'Penalaran Matematika' },
  PEMAHAMAN_BACAAN_MENULIS: { short: 'PBM', name: 'Pemahaman Bacaan & Menulis' },
  PENGETAHUAN_PEMAHAMAN_UMUM: { short: 'PPU', name: 'Pengetahuan & Pemahaman Umum' },
  LITERASI_INDONESIA: { short: 'L.Indo', name: 'Literasi Bahasa Indonesia' },
  LITERASI_INGGRIS: { short: 'L.Ing', name: 'Literasi Bahasa Inggris' },
};

export interface MajorStudyStrategy {
  clusterLabel: string;
  prioritySubtests: string[];
  targetMasteryPercent: number;
  focusNote: string;
}

export interface TargetEvaluation {
  universityName: string;
  facultyName: string;
  programName: string;
  category: string;
  estimatedCutoff: number;
  quota: number;
  applicantCount: number;
  isCatalogMatched: boolean;
  strategy: MajorStudyStrategy;
  readiness: PTNProbabilityOutput | null;
}

export interface TargetEvaluationInput {
  program?: {
    universityName: string;
    facultyName: string;
    programName: string;
    category: string;
    quota: number;
    applicantCount: number;
    estimatedCutoff: number;
  } | null;
  customUniversity?: string | null;
  customMajor?: string | null;
  latestIrtScore?: number | null;
}

/**
 * Derives priority SNBT subtests and dynamic mastery target tailored to the student's target major.
 */
export function getMajorStudyStrategy(
  programName: string,
  category: string,
  estimatedCutoff: number
): MajorStudyStrategy {
  const normalized = programName.toLowerCase();
  const targetMasteryPercent = Math.min(
    85,
    Math.max(60, Math.round(((estimatedCutoff - 300) / 520) * 100))
  );

  if (/(kedokteran|dokter|farmasi|gizi|keperawatan|kesehatan|biologi)/.test(normalized)) {
    return {
      clusterLabel: 'Kesehatan & Sains Medis',
      prioritySubtests: [
        'PENALARAN_UMUM',
        'LITERASI_INGGRIS',
        'PENALARAN_MATEMATIKA',
        'PENGETAHUAN_KUANTITATIF',
      ],
      targetMasteryPercent,
      focusNote:
        'Fokus pada penalaran analitis ilmiah, pemahaman literatur medis berbahasa Inggris, serta perhitungan dosis & statistik kesehatan.',
    };
  }

  if (
    /(komputer|informatika|sistem informasi|data|statistika|matematika|aktuaria|teknik|arsitektur|fisika|kimia|otomasi|manufaktur|pertambangan)/.test(
      normalized
    )
  ) {
    return {
      clusterLabel: 'Teknik, Komputer & Sains Kuantitatif',
      prioritySubtests: ['PENALARAN_MATEMATIKA', 'PENGETAHUAN_KUANTITATIF', 'PENALARAN_UMUM'],
      targetMasteryPercent,
      focusNote:
        'Prioritaskan Penalaran Matematika dan Pengetahuan Kuantitatif (aljabar, optimasi, probabilitas) sebagai pendongkrak skor utama prodi ini.',
    };
  }

  if (
    /(ekonomi|manajemen|akuntansi|bisnis|keuangan|perbankan|administrasi|pariwisata|perhotelan)/.test(
      normalized
    )
  ) {
    return {
      clusterLabel: 'Ekonomi, Bisnis & Manajemen',
      prioritySubtests: [
        'PENALARAN_MATEMATIKA',
        'PENGETAHUAN_KUANTITATIF',
        'PENALARAN_UMUM',
        'LITERASI_INGGRIS',
      ],
      targetMasteryPercent,
      focusNote:
        'Asah pemodelan numerik ekonomi (PM & PK), penalaran logis bisnis (KPU), serta literasi bacaan global berbahasa Inggris.',
    };
  }

  if (
    /(hukum|psikologi|komunikasi|hubungan internasional|sastra|bahasa|pendidikan|politik|sosiologi|desain|dkv|pgsd)/.test(
      normalized
    )
  ) {
    return {
      clusterLabel: 'Sosial, Hukum, Humaniora & Edukasi',
      prioritySubtests: [
        'LITERASI_INDONESIA',
        'PEMAHAMAN_BACAAN_MENULIS',
        'PENGETAHUAN_PEMAHAMAN_UMUM',
        'LITERASI_INGGRIS',
      ],
      targetMasteryPercent,
      focusNote:
        'Kuatkan analisis argumen wacana panjang, sintaksis EYD V (PBM), semantik PPU, dan literasi kritis dwibahasa.',
    };
  }

  if (category.toLowerCase() === 'soshum') {
    return {
      clusterLabel: 'Soshum Umum',
      prioritySubtests: [
        'LITERASI_INDONESIA',
        'PEMAHAMAN_BACAAN_MENULIS',
        'PENGETAHUAN_PEMAHAMAN_UMUM',
      ],
      targetMasteryPercent,
      focusNote:
        'Fokuskan latihan pada ketepatan sintaksis, evaluasi argumen bacaan, dan literasi teks kompleks.',
    };
  }

  return {
    clusterLabel: 'Saintek Umum',
    prioritySubtests: ['PENALARAN_MATEMATIKA', 'PENGETAHUAN_KUANTITATIF', 'PENALARAN_UMUM'],
    targetMasteryPercent,
    focusNote:
      'Perkuat fondasi penalaran logis dan pemodelan kuantitatif untuk memenuhi ambang batas klaster Saintek.',
  };
}

/**
 * Evaluates a student's chosen PTN & major against their latest IRT score and returns a study strategy.
 */
export function buildTargetEvaluation(
  input: TargetEvaluationInput
): TargetEvaluation | null {
  const program = input.program;
  const universityName = program?.universityName || input.customUniversity?.trim() || '';
  const programName = program?.programName || input.customMajor?.trim() || '';

  if (!universityName || !programName) {
    return null;
  }

  const isCatalogMatched = Boolean(program);
  const facultyName = program?.facultyName || 'Program Studi Pilihan';
  const lowerMajor = programName.toLowerCase();
  const inferredCategory =
    program?.category ||
    (/(hukum|psikologi|manajemen|ekonomi|akuntansi|komunikasi|hubungan internasional|sastra|bahasa|pendidikan|politik|sosiologi|desain|pariwisata|bisnis|administrasi)/.test(
      lowerMajor
    )
      ? 'Soshum'
      : 'Saintek');
  const estimatedCutoff = program?.estimatedCutoff ?? 640;
  const quota = program?.quota ?? 80;
  const applicantCount = program?.applicantCount ?? 1500;

  const strategy = getMajorStudyStrategy(programName, inferredCategory, estimatedCutoff);
  const readiness =
    typeof input.latestIrtScore === 'number' && Number.isFinite(input.latestIrtScore)
      ? calculatePassProbability({
          userAverageIrtScore: input.latestIrtScore,
          estimatedCutoff,
          quota,
          applicantCount,
        })
      : null;

  return {
    universityName,
    facultyName,
    programName,
    category: inferredCategory,
    estimatedCutoff,
    quota,
    applicantCount,
    isCatalogMatched,
    strategy,
    readiness,
  };
}

/**
 * Calculates PTN Acceptance Probability using calibrated logistic sigmoid function:
 * P_pass = 1 / (1 + exp(-beta * (S_user - PG_target) * (1 / ln(K + 1))))
 */
export function calculatePassProbability(input: PTNProbabilityInput): PTNProbabilityOutput {
  const { userAverageIrtScore, estimatedCutoff, quota, applicantCount, beta = 0.08 } = input;

  const scoreDelta = userAverageIrtScore - estimatedCutoff;
  const safeQuota = Math.max(1, quota);
  const competitionRatio = Math.max(1, applicantCount) / safeQuota; // K

  // K factor dampens advantage when competition is extremely high
  const kFactor = 1 / Math.log(competitionRatio + 1);
  const exponent = -beta * scoreDelta * kFactor;

  // Clamped logistic calculation
  let prob: number;
  if (exponent > 40) {
    prob = 0.0001;
  } else if (exponent < -40) {
    prob = 0.9999;
  } else {
    prob = 1 / (1 + Math.exp(exponent));
  }

  const passProbability = Math.round(prob * 1000) / 1000;

  let tier: RecommendationTier;
  let tierDescription: string;

  if (passProbability >= 0.8) {
    tier = 'SAFE';
    tierDescription = 'Pilihan Aman (Safe Choice): Skor stabil di atas passing grade dengan safety margin yang solid.';
  } else if (passProbability >= 0.5) {
    tier = 'TARGET';
    tierDescription = 'Pilihan Realistis (Target): Berada dalam rentang passing grade; fokus pada optimasi 1-2 subtes.';
  } else {
    tier = 'AMBITIOUS';
    tierDescription = 'Pilihan Ambisius (Reach): Spekulatif dengan persaingan ketat; butuh lompatan skor signifikan.';
  }

  return {
    passProbability,
    tier,
    scoreDelta,
    competitionRatio: Math.round(competitionRatio * 10) / 10,
    tierDescription,
  };
}

/**
 * Evaluates 6-trait RIASEC scores and extracts top 3 Holland code with curated major mappings.
 */
export function evaluateRiasec(scores: RiasecScores): RiasecResult {
  const entries: { code: string; label: string; score: number }[] = [
    { code: 'R', label: 'Realistic', score: scores.realistic },
    { code: 'I', label: 'Investigative', score: scores.investigative },
    { code: 'A', label: 'Artistic', score: scores.artistic },
    { code: 'S', label: 'Social', score: scores.social },
    { code: 'E', label: 'Enterprising', score: scores.enterprising },
    { code: 'C', label: 'Conventional', score: scores.conventional },
  ];

  entries.sort((a, b) => b.score - a.score);

  const primaryCode = entries.slice(0, 3).map(e => e.code).join('');
  const topTraits = entries.slice(0, 3).map(e => e.label);

  // Majors mapping by primary code dominant letters
  const majorCatalog: Record<string, string[]> = {
    R: ['Teknik Mesin', 'Teknik Sipil', 'Teknik Elektro', 'Ilmu Pertanian', 'Arsitektur'],
    I: ['Ilmu Komputer', 'Kedokteran', 'Matematika', 'Fisika', 'Bioteknologi', 'Farmasi'],
    A: ['Desain Komunikasi Visual', 'Sastra & Bahasa', 'Seni Rupa', 'Ilmu Komunikasi', 'Film & Animasi'],
    S: ['Psikologi', 'Pendidikan Dokter', 'Kesehatan Masyarakat', 'Ilmu Keperawatan', 'Bimbingan Konseling'],
    E: ['Manajemen Bisnis', 'Ilmu Hukum', 'Hubungan Internasional', 'Ilmu Ekonomi', 'Kewirausahaan'],
    C: ['Akuntansi', 'Aktuaria', 'Statistika', 'Sistem Informasi', 'Administrasi Fiskal'],
  };

  const dominant1 = entries[0].code;
  const dominant2 = entries[1].code;
  const suggestedMajors = Array.from(
    new Set([...(majorCatalog[dominant1] ?? []), ...(majorCatalog[dominant2] ?? [])])
  ).slice(0, 8);

  return {
    scores,
    primaryCode,
    topTraits,
    suggestedMajors,
  };
}
