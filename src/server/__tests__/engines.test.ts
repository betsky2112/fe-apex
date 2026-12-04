import { describe, it, expect } from 'vitest';
import {
  calculateProbability3PL,
  estimateThetaMAP,
  thetaToUtbkScore,
  IrtItemParameter,
  IrtItemResponse,
} from '../engines/irt';
import { FsrsScheduler, Rating, CardState } from '../engines/fsrs';
import { calculatePassProbability, evaluateRiasec } from '../engines/ptn';
import { SocraticEngine, SocraticTier, SocraticContext } from '../engines/socratic';
import { LlmService } from '../services/llm.service';

describe('IRT 3PL Scoring Engine', () => {
  const sampleItem: IrtItemParameter = {
    id: 'item-1',
    discriminationA: 1.2,
    difficultyIrtB: 0.5,
    guessingC: 0.2,
  };

  it('calculates 3PL probability within valid bounds', () => {
    const pLow = calculateProbability3PL(-3.0, sampleItem);
    const pMid = calculateProbability3PL(0.5, sampleItem);
    const pHigh = calculateProbability3PL(3.0, sampleItem);

    expect(pLow).toBeGreaterThanOrEqual(0.2);
    expect(pLow).toBeLessThan(0.3);
    expect(pMid).toBeCloseTo(0.6, 2);
    expect(pHigh).toBeGreaterThan(0.95);
    expect(pHigh).toBeLessThanOrEqual(1.0);
  });

  it('estimates theta via MAP without diverging on extreme responses', () => {
    const items: IrtItemParameter[] = [
      { id: '1', discriminationA: 1.0, difficultyIrtB: -1.0, guessingC: 0.2 },
      { id: '2', discriminationA: 1.2, difficultyIrtB: 0.0, guessingC: 0.2 },
      { id: '3', discriminationA: 1.4, difficultyIrtB: 1.0, guessingC: 0.2 },
    ];

    const allCorrect: IrtItemResponse[] = items.map((item) => ({ item, isCorrect: true }));
    const resultHigh = estimateThetaMAP(allCorrect);
    expect(resultHigh.theta).toBeGreaterThan(0.5);
    expect(resultHigh.standardizedScore).toBeGreaterThan(600);
    expect(resultHigh.standardizedScore).toBeLessThanOrEqual(900);

    const allWrong: IrtItemResponse[] = items.map((item) => ({ item, isCorrect: false }));
    const resultLow = estimateThetaMAP(allWrong);
    expect(resultLow.theta).toBeLessThan(-0.5);
    expect(resultLow.standardizedScore).toBeLessThan(500);
    expect(resultLow.standardizedScore).toBeGreaterThanOrEqual(200);
  });

  it('clamps UTBK scaled score between 200 and 900', () => {
    expect(thetaToUtbkScore(-10)).toBe(200);
    expect(thetaToUtbkScore(10)).toBe(900);
    expect(thetaToUtbkScore(0)).toBe(550);
  });
});

describe('FSRS v4/v5 Spaced Repetition Engine', () => {
  const scheduler = new FsrsScheduler();

  it('initializes a fresh card correctly', () => {
    const card = scheduler.createCard();
    expect(card.state).toBe(CardState.New);
    expect(card.reps).toBe(0);
    expect(card.lapses).toBe(0);
  });

  it('handles Fatal Blindspot by resetting stability to 0.5 and scheduling H+1 due date', () => {
    const now = new Date('2026-04-01T00:00:00.000Z');
    const card = scheduler.createCard(now);
    const reviewed = scheduler.review(card, Rating.Again, now, { isFatalBlindspot: true });

    expect(reviewed.stability).toBe(0.5);
    expect(reviewed.scheduledDays).toBe(1);
    expect(reviewed.due.toISOString()).toBe('2026-04-02T00:00:00.000Z');
    expect(reviewed.lapses).toBe(1);
  });

  it('retrievability decays as elapsed days increase', () => {
    const rDay1 = scheduler.calculateRetrievability(1, 5.0);
    const rDay10 = scheduler.calculateRetrievability(10, 5.0);

    expect(rDay1).toBeGreaterThan(rDay10);
    expect(rDay1).toBeLessThanOrEqual(1.0);
  });
});

describe('PTN Strategic Compass Engine', () => {
  it('correctly categorizes Safe, Target, and Ambitious tiers', () => {
    const safeResult = calculatePassProbability({
      userAverageIrtScore: 720,
      estimatedCutoff: 650,
      quota: 50,
      applicantCount: 500,
    });
    expect(safeResult.tier).toBe('SAFE');
    expect(safeResult.passProbability).toBeGreaterThanOrEqual(0.8);

    const targetResult = calculatePassProbability({
      userAverageIrtScore: 652,
      estimatedCutoff: 650,
      quota: 50,
      applicantCount: 500,
    });
    expect(targetResult.tier).toBe('TARGET');

    const ambitiousResult = calculatePassProbability({
      userAverageIrtScore: 560,
      estimatedCutoff: 680,
      quota: 30,
      applicantCount: 900,
    });
    expect(ambitiousResult.tier).toBe('AMBITIOUS');
    expect(ambitiousResult.passProbability).toBeLessThan(0.5);
  });

  it('computes RIASEC top traits and suggested majors', () => {
    const result = evaluateRiasec({
      realistic: 12,
      investigative: 28,
      artistic: 10,
      social: 15,
      enterprising: 22,
      conventional: 18,
    });

    expect(result.primaryCode).toBe('IEC');
    expect(result.topTraits).toContain('Investigative');
    expect(result.suggestedMajors.length).toBeGreaterThan(0);
  });
});

describe('Socratic AI Mentor & User Message Propagation', () => {
  it('detects spoiler patterns and sanitizes output on early tiers', () => {
    const rawLeakedOutput =
      'Berdasarkan langkah di atas, maka kunci jawaban adalah B. Pilihlah opsi B.';
    const check = SocraticEngine.sanitizeOutput(
      rawLeakedOutput,
      'B',
      SocraticTier.Tier2_FormulaAndDirection
    );

    expect(check.isCompliant).toBe(false);
    expect(check.violationsDetected.length).toBeGreaterThan(0);
    expect(check.sanitizedText).not.toContain('kunci jawaban adalah B');
  });

  it('propagates userMessage into Socratic guidance without leaking answer', async () => {
    const context: SocraticContext = {
      subtest: 'PENGETAHUAN_KUANTITATIF',
      topic: 'Aljabar',
      subtopic: 'Fungsi Kuadrat',
      promptHtml: 'Tentukan nilai a + b + c',
      options: [
        { id: 'A', text: '-18' },
        { id: 'B', text: '-14' },
      ],
      correctAnswer: 'A',
      explanationHtml: 'Penjelasan...',
      currentTier: SocraticTier.Tier1_ConceptualProbe,
      userMessage: 'Bagaimana cara mencari nilai a dari titik potong sumbu Y?',
      conversationHistory: [],
    };

    const result = await LlmService.generateSocraticGuidance(context);
    expect(result.isCompliant).toBe(true);
    expect(result.text).toContain('titik potong sumbu Y');
  });
});
