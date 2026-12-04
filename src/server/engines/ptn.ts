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
