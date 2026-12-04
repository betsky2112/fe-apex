/**
 * Item Response Theory (IRT) 3PL Engine
 * Estimates student latent ability (\theta) using Maximum A Posteriori (MAP)
 * with a standard normal prior \theta ~ N(0, 1) and scales to UTBK score [200, 900].
 */

export interface IrtItemParameter {
  id: string;
  discriminationA: number; // Parameter a (daya pembeda, typical: 0.5 - 2.5)
  difficultyIrtB: number;  // Parameter b (tingkat kesulitan, typical: -3.0 - +3.0)
  guessingC: number;        // Parameter c (pseudo-guessing, typical: 0.0 - 0.25)
}

export interface IrtItemResponse {
  item: IrtItemParameter;
  isCorrect: boolean;
}

export interface IrtEstimationResult {
  theta: number;              // Latent ability (-4.0 to +4.0)
  standardizedScore: number;  // UTBK Scaled Score (200 - 900)
  standardError: number;      // Standard Error of Estimation (SE)
  totalItems: number;
  correctItems: number;
}

const D = 1.7; // Standard IRT scaling factor

/**
 * Computes 3PL probability of a correct response:
 * P_i(\theta) = c_i + (1 - c_i) / (1 + exp(-D * a_i * (\theta - b_i)))
 */
export function calculateProbability3PL(theta: number, item: IrtItemParameter): number {
  const { discriminationA: a, difficultyIrtB: b, guessingC: c } = item;
  const z = -D * a * (theta - b);
  
  // Numerical stability clamp
  if (z > 35) return c;
  if (z < -35) return 1.0;

  const logistic = 1 / (1 + Math.exp(z));
  return c + (1 - c) * logistic;
}

/**
 * Computes the first derivative of the log-posterior with standard normal prior:
 * d/d\theta [ \ln L(\theta) - \theta^2 / 2 ]
 */
function logPosteriorDerivative(theta: number, responses: IrtItemResponse[]): number {
  let sum = -theta; // Derivative of prior -\theta^2 / 2

  for (const resp of responses) {
    const { item, isCorrect } = resp;
    const u = isCorrect ? 1.0 : 0.0;
    const P = calculateProbability3PL(theta, item);
    const c = item.guessingC;
    const a = item.discriminationA;

    // dP/d\theta = D * a * (P - c) * (1 - P) / (1 - c)
    // [u/P - (1-u)/(1-P)] * dP/d\theta = D * a * [(P - c) / (1 - c)] * [(u - P) / P]
    if (P > 0 && P < 1) {
      const term = D * a * ((P - c) / (1 - c)) * ((u - P) / P);
      sum += term;
    }
  }

  return sum;
}

/**
 * Computes Fisher Information to determine Standard Error:
 * I(\theta) = \sum \frac{(P'_i)^2}{P_i * (1 - P_i)} + 1 (prior information)
 * SE = 1 / \sqrt{I(\theta)}
 */
export function calculateStandardError(theta: number, items: IrtItemParameter[]): number {
  let information = 1.0; // 1 from prior variance \sigma^2 = 1

  for (const item of items) {
    const P = calculateProbability3PL(theta, item);
    const Q = 1 - P;
    const c = item.guessingC;
    const a = item.discriminationA;

    if (P > 0 && Q > 0) {
      const dP = D * a * ((P - c) / (1 - c)) * Q;
      information += (dP * dP) / (P * Q);
    }
  }

  return 1 / Math.sqrt(Math.max(information, 0.001));
}

/**
 * Converts latent ability \theta to UTBK standardized score [200, 900].
 * Mean is mapped to 550, with 1 std dev = 100 points.
 */
export function thetaToUtbkScore(theta: number): number {
  const rawScore = 550 + 100 * theta;
  return Math.round(Math.min(900, Math.max(200, rawScore)));
}

/**
 * Estimates latent ability \theta using Brent/Bisection root-finding on logPosteriorDerivative.
 * Guaranteed to converge within [-4.0, +4.0].
 */
export function estimateThetaMAP(
  responses: IrtItemResponse[],
  minTheta = -4.0,
  maxTheta = 4.0,
  tolerance = 1e-4,
  maxIterations = 50
): IrtEstimationResult {
  const totalItems = responses.length;
  const correctItems = responses.filter(r => r.isCorrect).length;

  if (totalItems === 0) {
    return {
      theta: 0.0,
      standardizedScore: 550,
      standardError: 1.0,
      totalItems: 0,
      correctItems: 0,
    };
  }

  let low = minTheta;
  let high = maxTheta;
  let fLow = logPosteriorDerivative(low, responses);
  let fHigh = logPosteriorDerivative(high, responses);

  // If bounds do not bracket root, clamp to boundary
  if (fLow * fHigh > 0) {
    const theta = Math.abs(fLow) < Math.abs(fHigh) ? low : high;
    const se = calculateStandardError(theta, responses.map(r => r.item));
    return {
      theta,
      standardizedScore: thetaToUtbkScore(theta),
      standardError: se,
      totalItems,
      correctItems,
    };
  }

  let mid = (low + high) / 2;
  for (let iter = 0; iter < maxIterations; iter++) {
    mid = (low + high) / 2;
    if (Math.abs(high - low) < tolerance) break;

    const fMid = logPosteriorDerivative(mid, responses);
    if (Math.abs(fMid) < tolerance) break;

    if (fLow * fMid < 0) {
      high = mid;
      fHigh = fMid;
    } else {
      low = mid;
      fLow = fMid;
    }
  }

  const theta = Math.round(mid * 10000) / 10000;
  const se = calculateStandardError(theta, responses.map(r => r.item));

  return {
    theta,
    standardizedScore: thetaToUtbkScore(theta),
    standardError: Math.round(se * 1000) / 1000,
    totalItems,
    correctItems,
  };
}
