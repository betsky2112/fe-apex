/**
 * Free Spaced Repetition Scheduler (FSRS v4/v5) Engine
 * Models human memory retention based on Stability (S), Difficulty (D), and Retrievability (R).
 */

export enum Rating {
  Again = 1, // Gagal / Salah
  Hard = 2, // Berhasil dengan usaha keras
  Good = 3, // Berhasil dengan lancar
  Easy = 4, // Sangat mudah
}

export enum CardState {
  New = 0,
  Learning = 1,
  Review = 2,
  Relearning = 3,
}

export interface CardRecord {
  due: Date;
  stability: number; // S in days
  difficulty: number; // D in 1.0 - 10.0
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  state: CardState;
  lastReview?: Date;
}

export interface FsrsParameters {
  requestRetention: number; // default 0.90 (90% target recall)
  maximumInterval: number; // default 365 days
  w: number[]; // 17 default FSRS weights
}

export const DEFAULT_FSRS_WEIGHTS: number[] = [
  0.40255, 1.18385, 3.173, 15.69105, // Initial stabilities: Again, Hard, Good, Easy
  7.1949, 0.5345, 1.4604, 0.0046, // Initial & next difficulty parameters
  1.54575, 0.1192, 1.01925, // Next stability on recall
  1.9395, 0.11, 0.29605, 0.22695, // Next stability on lapse
  0.2315, 2.9898, // Hard & Easy modifiers
];

export class FsrsScheduler {
  private p: FsrsParameters;
  private decayFactor = -0.5;

  constructor(customParams?: Partial<FsrsParameters>) {
    this.p = {
      requestRetention: customParams?.requestRetention ?? 0.9,
      maximumInterval: customParams?.maximumInterval ?? 365,
      w: customParams?.w ?? DEFAULT_FSRS_WEIGHTS,
    };
  }

  public calculateRetrievability(elapsedDays: number, stability: number): number {
    if (stability <= 0) return 0.0;
    if (elapsedDays <= 0) return 1.0;
    const factor = Math.pow(0.9, 1 / this.decayFactor) - 1;
    return Math.pow(1 + (factor * elapsedDays) / stability, this.decayFactor);
  }

  public createCard(now = new Date()): CardRecord {
    return {
      due: now,
      stability: 0,
      difficulty: 0,
      elapsedDays: 0,
      scheduledDays: 0,
      reps: 0,
      lapses: 0,
      state: CardState.New,
    };
  }

  public review(
    card: CardRecord,
    rating: Rating,
    now = new Date(),
    options?: { isFatalBlindspot?: boolean }
  ): CardRecord {
    const elapsedDays = card.lastReview
      ? Math.max(0, (now.getTime() - card.lastReview.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    let nextStability: number;
    let nextDifficulty: number;
    let nextState: CardState;
    const nextReps = card.reps + 1;
    let nextLapses = card.lapses;

    if (card.state === CardState.New) {
      nextDifficulty = this.initialDifficulty(rating);
      nextStability = this.initialStability(rating);
      nextState = rating === Rating.Again ? CardState.Learning : CardState.Review;
      if (rating === Rating.Again) nextLapses++;
    } else {
      const retrievability = this.calculateRetrievability(elapsedDays, card.stability);
      nextDifficulty = this.nextDifficulty(card.difficulty, rating);

      if (rating === Rating.Again) {
        nextStability = this.nextForgetStability(card.difficulty, card.stability, retrievability);
        nextState = CardState.Relearning;
        nextLapses++;
      } else {
        nextStability = this.nextRecallStability(card.difficulty, card.stability, retrievability, rating);
        nextState = CardState.Review;
      }
    }

    if (options?.isFatalBlindspot) {
      // High-confidence wrong answer: clamp stability to 0.5 days, increase difficulty, force H+1 drill
      nextStability = 0.5;
      nextDifficulty = Math.min(10.0, nextDifficulty + 1.5);
    }

    nextDifficulty = Math.min(10.0, Math.max(1.0, nextDifficulty));
    nextStability = Math.max(0.1, nextStability);

    const interval = options?.isFatalBlindspot ? 1 : this.nextInterval(nextStability);
    const due = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

    return {
      due,
      stability: Math.round(nextStability * 100) / 100,
      difficulty: Math.round(nextDifficulty * 100) / 100,
      elapsedDays: Math.round(elapsedDays * 10) / 10,
      scheduledDays: interval,
      reps: nextReps,
      lapses: nextLapses,
      state: nextState,
      lastReview: now,
    };
  }

  private initialStability(rating: Rating): number {
    return Math.max(0.1, this.p.w[rating - 1]);
  }

  private initialDifficulty(rating: Rating): number {
    const d0 = this.p.w[4] - Math.exp(this.p.w[5] * (rating - 1)) + 1;
    return Math.min(10.0, Math.max(1.0, d0));
  }

  private nextDifficulty(currentD: number, rating: Rating): number {
    const deltaD = -this.p.w[6] * (rating - 3);
    const meanReversion =
      this.p.w[7] * this.initialDifficulty(Rating.Good) + (1 - this.p.w[7]) * (currentD + deltaD);
    return Math.min(10.0, Math.max(1.0, meanReversion));
  }

  private nextRecallStability(d: number, s: number, r: number, rating: Rating): number {
    const hardPenalty = rating === Rating.Hard ? this.p.w[15] : 1.0;
    const easyBonus = rating === Rating.Easy ? this.p.w[16] : 1.0;
    const multiplier =
      1 +
      Math.exp(this.p.w[8]) *
        (11 - d) *
        Math.pow(s, -this.p.w[9]) *
        (Math.exp((1 - r) * this.p.w[10]) - 1) *
        hardPenalty *
        easyBonus;

    return Math.min(this.p.maximumInterval, s * multiplier);
  }

  private nextForgetStability(d: number, s: number, r: number): number {
    const stability =
      this.p.w[11] *
      Math.pow(d, -this.p.w[12]) *
      (Math.pow(s + 1, this.p.w[13]) - 1) *
      Math.exp((1 - r) * this.p.w[14]);

    return Math.min(s, Math.max(0.1, stability));
  }

  private nextInterval(stability: number): number {
    const factor = Math.pow(this.p.requestRetention, 1 / this.decayFactor) - 1;
    const interval = (stability / (Math.pow(0.9, 1 / this.decayFactor) - 1)) * factor;
    return Math.min(this.p.maximumInterval, Math.max(1, Math.round(interval)));
  }
}
