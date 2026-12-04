/**
 * Socratic AI Mentor Engine & Anti-Spoiler Guardrail Filter
 * Implements 4-tier guidance with strict zero-spoiler compliance.
 */

export enum SocraticTier {
  Tier1_ConceptualProbe = 1,
  Tier2_FormulaAndDirection = 2,
  Tier3_IntermediateStepCheck = 3,
  Tier4_StepByStepBreakdown = 4,
}

export interface SocraticContext {
  subtest: string;
  topic: string;
  subtopic: string;
  promptHtml: string;
  options: { id: string; text: string }[];
  correctAnswer: string;
  explanationHtml: string;
  currentTier: SocraticTier;
  userMessage: string;
  conversationHistory: { role: 'user' | 'assistant'; content: string }[];
}

export interface GuardrailCheckResult {
  isCompliant: boolean;
  sanitizedText: string;
  violationsDetected: string[];
}

export class SocraticEngine {
  /**
   * Builds system prompt strictly enforcing the Socratic method & anti-spoiler rules.
   */
  public static buildSystemPrompt(context: SocraticContext): string {
    const { subtest, topic, subtopic, currentTier, correctAnswer, promptHtml, options } = context;
    const optionsText = options.map((o) => `${o.id}. ${o.text}`).join('\n');

    return `Anda adalah Apex Socratic AI Mentor untuk UTBK-SNBT Indonesia.
Mata Uji: ${subtest} | Topik: ${topic} (${subtopic})
Tingkat Bimbingan Saat Ini: TIER ${currentTier}

KONTEKS SOAL:
${promptHtml}
Pilihan Jawaban:
${optionsText}

ATURAN UTAMA (ANTI-SPOILER GUARDRAILS):
1. DILARANG KERAS menyebutkan huruf opsi jawaban yang benar (${correctAnswer}) atau frasa "jawaban yang benar adalah X", "kunci: X", atau "pilihlah X" pada Tier 1, 2, maupun 3.
2. DILARANG memberikan hasil numerik final sebelum siswa menyelesaikannya sendiri (kecuali di Tier 4).
3. Gunakan notasi LaTeX yang valid untuk rumus matematika: inline $...$ atau block $$...$$.
4. Gaya komunikasi: Hangat, empatik, berbasis first-principles thinking, memancing siswa berpikir aktif (growth mindset).
5. Selalu tanggapi langsung pertanyaan atau langkah pengerjaan terakhir dari siswa.

PANDUAN TIER:
- Tier 1 (Conceptual Probe): Berikan 1-2 pertanyaan pemantik mengenai definisi konsep atau hubungan variabel dasar. Jangan sebut rumus rumit.
- Tier 2 (Formula & Direction): Berikan petunjuk rumus umum atau strategi pemodelan matematika tanpa memasukkan angka soal.
- Tier 3 (Intermediate Step): Evaluasi langkah pengerjaan siswa. Tunjukkan di mana letak ketidaktelitian perhitungan tanpa memberi hasil akhir.
- Tier 4 (Step-by-Step Breakdown): Jelaskan alur berpikir lengkap dari prinsip awal hingga akhir. Berikan 1 tantangan soal konsep kembar (isomorphic question) agar siswa mencoba ulang.
`;
  }

  /**
   * Anti-Spoiler Guardrail:
   * Scans LLM response for leaked options or direct solutions before sending to client.
   */
  public static sanitizeOutput(
    rawText: string,
    correctAnswer: string,
    currentTier: SocraticTier
  ): GuardrailCheckResult {
    const violations: string[] = [];
    let sanitizedText = rawText;

    if (currentTier < SocraticTier.Tier4_StepByStepBreakdown) {
      const spoilerPatterns = [
        new RegExp(`jawaban(?:nya)?\\s+(?:yang\\s+benar\\s+)?(?:adalah|=)?\\s*([A-E])\\b`, 'gi'),
        new RegExp(`kunci\\s+(?:jawaban)?\\s*(?:adalah|:)?\\s*([A-E])\\b`, 'gi'),
        new RegExp(`pilih(?:lah)?\\s+opsi\\s+([A-E])\\b`, 'gi'),
        new RegExp(`maka\\s+opsi\\s+([A-E])\\s+benar`, 'gi'),
        new RegExp(`opsi\\s+([A-E])\\s+adalah\\s+jawaban`, 'gi'),
      ];

      for (const pattern of spoilerPatterns) {
        if (pattern.test(sanitizedText)) {
          violations.push(`Direct answer option detected via pattern: ${pattern.source}`);
          sanitizedText = sanitizedText.replace(
            pattern,
            '*(petunjuk: coba perhatikan kembali logika langkah ini tanpa langsung menyimpulkan opsi)*'
          );
        }
      }

      if (correctAnswer.trim()) {
        const escapedAnswer = correctAnswer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const explicitAnswerRegex = new RegExp(`\\b(?:opsi|pilihan)\\s+${escapedAnswer}\\b`, 'gi');
        if (explicitAnswerRegex.test(sanitizedText)) {
          violations.push(`Explicit mention of correct answer option ${correctAnswer}`);
          sanitizedText = sanitizedText.replace(explicitAnswerRegex, 'opsi yang sedang kamu uji');
        }
      }
    }

    return {
      isCompliant: violations.length === 0,
      sanitizedText,
      violationsDetected: violations,
    };
  }

  /**
   * Smart mock generator when LLM API keys are not configured, echoing user context safely.
   */
  public static generateMockSocraticResponse(context: SocraticContext): string {
    const { topic, subtopic, currentTier, userMessage } = context;
    const trimmedMsg = userMessage.trim();
    const userSnippet = trimmedMsg ? `Menanggapi pesanmu (*"${trimmedMsg.slice(0, 120)}"*):\n\n` : '';

    switch (currentTier) {
      case SocraticTier.Tier1_ConceptualProbe:
        return `${userSnippet}Halo! Jangan panik, mari kita urai perlahan. 🤔\n\nPada topik **${topic} (${subtopic})** ini, apa yang sebenarnya diminta oleh soal? \nSebelum masuk ke angka, konsep atau hubungan dasar apa yang menghubungkan besaran-besaran yang diketahui? Coba ceritakan apa yang kamu pahami terlebih dahulu!`;

      case SocraticTier.Tier2_FormulaAndDirection:
        return `${userSnippet}Bagus! Kamu sudah mulai melihat polanya. 💡\n\nPetunjuk selanjutnya untuk **${topic}**: pecahkan dulu variabel yang diketahui dari soal ke dalam bentuk persamaan atau relasi paling sederhana. Strategi apa yang paling efisien untuk mengeliminasi atau menyubstitusi salah satu besaran di sini? Coba lakukan langkah pertamanya!`;

      case SocraticTier.Tier3_IntermediateStepCheck:
        return `${userSnippet}Hampir tepat! 👍\n\nLangkah pemisalanmu sudah di jalur yang benar. Namun, coba cek ulang tanda operasi (positif/negatif), syarat batas domain, atau satuan pada langkah perhitungan tengahmu. Apa hasil yang kamu peroleh setelah memeriksa bagian tersebut?`;

      case SocraticTier.Tier4_StepByStepBreakdown:
      default:
        return `${userSnippet}Mari kita bedah alur berpikirnya secara tuntas dari prinsip awal! 🎯\n\n1. **Identifikasi Premis:** Catat seluruh syarat dan data dari soal **${topic} (${subtopic})**.\n2. **Pembahasan Konsep:**\n${context.explanationHtml}\n\nUntuk memastikan kamu menguasai konsep ini secara otonom, coba selesaikan **soal variasi kembar (isomorphic)** berikut:\n> Jika diketahui relasi linear $2x + 3 = 11$, tentukan nilai dari $4x - 1$.`;
    }
  }
}
