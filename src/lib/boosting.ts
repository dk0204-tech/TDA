import type { Label } from './tree';

export interface BoostSample {
  id: number;
  x: number;
  y: Label;
}

export interface Stump {
  threshold: number;
  leftLabel: Label;
  rightLabel: Label;
  error: number;
  alpha: number;
}

export interface BoostRound {
  round: number;
  stump: Stump;
  weightsBefore: number[];
  weightsAfter: number[];
  predictions: Label[];
  misclassified: boolean[];
  ensembleScores: number[];
  ensemblePredictions: Label[];
  ensembleAccuracy: number;
  ensembleErrors: boolean[];
}

export const BOOST_SAMPLES: BoostSample[] = [
  { id: 1, x: 1, y: 0 },
  { id: 2, x: 2, y: 0 },
  { id: 3, x: 3, y: 0 },
  { id: 4, x: 4, y: 1 },
  { id: 5, x: 5, y: 0 },
  { id: 6, x: 6, y: 1 },
  { id: 7, x: 7, y: 1 },
  { id: 8, x: 8, y: 1 },
  { id: 9, x: 9, y: 0 },
  { id: 10, x: 10, y: 1 },
  { id: 11, x: 11, y: 1 },
  { id: 12, x: 12, y: 1 },
];

function stumpPredict(stump: Pick<Stump, 'threshold' | 'leftLabel' | 'rightLabel'>, x: number): Label {
  return x <= stump.threshold ? stump.leftLabel : stump.rightLabel;
}

function bestStump(samples: BoostSample[], weights: number[]): Stump {
  const values = samples.map((sample) => sample.x).sort((a, b) => a - b);
  const thresholds: number[] = [];
  for (let index = 0; index < values.length - 1; index += 1) {
    if (values[index] !== values[index + 1]) thresholds.push((values[index] + values[index + 1]) / 2);
  }

  let best: Stump | null = null;
  for (const threshold of thresholds) {
    for (const [leftLabel, rightLabel] of [
      [0, 1],
      [1, 0],
    ] as Array<[Label, Label]>) {
      let error = 0;
      for (let index = 0; index < samples.length; index += 1) {
        const prediction = samples[index].x <= threshold ? leftLabel : rightLabel;
        if (prediction !== samples[index].y) error += weights[index];
      }
      if (!best || error < best.error - 1e-12) {
        best = { threshold, leftLabel, rightLabel, error, alpha: 0 };
      }
    }
  }

  if (!best) {
    return { threshold: 0, leftLabel: 0, rightLabel: 1, error: 0.5, alpha: 0 };
  }
  const clippedError = Math.min(Math.max(best.error, 1e-9), 1 - 1e-9);
  const alpha = Math.min(3, 0.5 * Math.log((1 - clippedError) / clippedError));
  return { ...best, alpha };
}

export function runAdaBoost(samples: BoostSample[], rounds = 5): BoostRound[] {
  const n = samples.length;
  let weights = new Array<number>(n).fill(1 / n);
  const scores = new Array<number>(n).fill(0);
  const result: BoostRound[] = [];

  for (let round = 1; round <= rounds; round += 1) {
    const weightsBefore = [...weights];
    const stump = bestStump(samples, weightsBefore);
    const predictions = samples.map((sample) => stumpPredict(stump, sample.x));
    const misclassified = samples.map((sample, index) => predictions[index] !== sample.y);

    const nextWeights = weightsBefore.map((weight, index) => {
      const signed = samples[index].y === 1 ? 1 : -1;
      const predictedSigned = predictions[index] === 1 ? 1 : -1;
      return weight * Math.exp(-stump.alpha * signed * predictedSigned);
    });
    const total = nextWeights.reduce((sum, value) => sum + value, 0);
    weights = nextWeights.map((value) => value / total);

    for (let index = 0; index < n; index += 1) {
      scores[index] += stump.alpha * (predictions[index] === 1 ? 1 : -1);
    }
    const ensembleScores = [...scores];
    const ensemblePredictions: Label[] = ensembleScores.map((score) => (score >= 0 ? 1 : 0));
    const ensembleErrors = samples.map((sample, index) => ensemblePredictions[index] !== sample.y);
    const ensembleAccuracy = 1 - ensembleErrors.filter(Boolean).length / n;

    result.push({
      round,
      stump,
      weightsBefore,
      weightsAfter: [...weights],
      predictions,
      misclassified,
      ensembleScores,
      ensemblePredictions,
      ensembleAccuracy,
      ensembleErrors,
    });
  }

  return result;
}

export function stumpRule(stump: Stump): string {
  const left = stump.leftLabel === 0 ? 'A' : 'B';
  const right = stump.rightLabel === 0 ? 'A' : 'B';
  return `x ≤ ${stump.threshold.toFixed(1)} → ${left}  ·  x > ${stump.threshold.toFixed(1)} → ${right}`;
}
