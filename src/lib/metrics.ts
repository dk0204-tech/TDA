import type { ConfusionMatrix, MetricDefinition, ModelMetrics, RocPoint } from '../types/metrics';
import type { ModelId } from '../types/model';

export const METRIC_DEFINITIONS: MetricDefinition[] = [
  {
    key: 'accuracy',
    name: 'Accuracy',
    short: 'Acc',
    description: 'The overall proportion of predictions that are correct.',
    caution: 'A majority-class predictor can score well on accuracy while missing every positive case.',
  },
  {
    key: 'precision',
    name: 'Precision',
    short: 'Prec',
    description: 'Of all cases predicted positive, the proportion that are truly positive.',
    caution: 'High precision with low recall means many real positives are missed.',
  },
  {
    key: 'recall',
    name: 'Recall',
    short: 'Rec',
    description: 'Of all truly positive cases, the proportion the model successfully identifies.',
    caution: 'Recall can be raised by predicting positive more often, which usually lowers precision.',
  },
  {
    key: 'f1',
    name: 'F1-score',
    short: 'F1',
    description: 'The harmonic mean of precision and recall. It balances the two.',
    caution: 'F1 treats false positives and false negatives as equally costly.',
  },
  {
    key: 'rocAuc',
    name: 'ROC-AUC',
    short: 'AUC',
    description: 'The probability that a randomly chosen positive ranks above a randomly chosen negative across all thresholds.',
    caution: 'AUC summarises ranking quality and can look strong even when positive cases are rare.',
  },
  {
    key: 'trainingTime',
    name: 'Training time',
    short: 'Time',
    description: 'Wall-clock seconds needed to fit the model on the training split.',
    caution: 'Depends on hardware, implementation and hyperparameters, so compare within one run only.',
  },
];

export function metricsFromConfusion(
  matrix: ConfusionMatrix,
  rocAuc: number,
  trainingTime: number,
): Pick<ModelMetrics, 'accuracy' | 'precision' | 'recall' | 'f1' | 'rocAuc' | 'trainingTime'> {
  const { truePositive: tp, trueNegative: tn, falsePositive: fp, falseNegative: fn } = matrix;
  const total = tp + tn + fp + fn;
  const accuracy = total ? (tp + tn) / total : 0;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { accuracy, precision, recall, f1, rocAuc, trainingTime };
}

function rocCurve(points: Array<[number, number]>): RocPoint[] {
  return points.map(([fpr, tpr]) => ({ fpr, tpr }));
}

/**
 * Illustrative values for interface preview only. They are never loaded
 * unless the visitor explicitly asks for demo data in Model Comparison.
 */
export function buildDemoMetrics(): ModelMetrics[] {
  const rows: Array<{
    modelId: ModelId;
    cm: ConfusionMatrix;
    auc: number;
    time: number;
    roc: Array<[number, number]>;
    version: string;
  }> = [
    {
      modelId: 'decision_tree',
      cm: { trueNegative: 68, falsePositive: 4, falseNegative: 5, truePositive: 37 },
      auc: 0.941,
      time: 0.018,
      version: 'demo-1.0',
      roc: [[0, 0], [0.014, 0.5], [0.028, 0.714], [0.056, 0.81], [0.097, 0.881], [0.167, 0.929], [0.264, 0.952], [0.431, 0.976], [0.681, 0.99], [1, 1]],
    },
    {
      modelId: 'random_forest',
      cm: { trueNegative: 70, falsePositive: 2, falseNegative: 2, truePositive: 40 },
      auc: 0.993,
      time: 0.386,
      version: 'demo-1.0',
      roc: [[0, 0], [0.014, 0.81], [0.028, 0.929], [0.056, 0.976], [0.111, 0.988], [0.222, 0.995], [0.444, 0.998], [0.694, 1], [1, 1]],
    },
    {
      modelId: 'extra_trees',
      cm: { trueNegative: 70, falsePositive: 2, falseNegative: 3, truePositive: 39 },
      auc: 0.991,
      time: 0.312,
      version: 'demo-1.0',
      roc: [[0, 0], [0.014, 0.786], [0.028, 0.905], [0.069, 0.952], [0.125, 0.976], [0.25, 0.99], [0.458, 0.995], [0.722, 1], [1, 1]],
    },
    {
      modelId: 'adaboost',
      cm: { trueNegative: 68, falsePositive: 4, falseNegative: 3, truePositive: 39 },
      auc: 0.985,
      time: 0.274,
      version: 'demo-1.0',
      roc: [[0, 0], [0.014, 0.738], [0.042, 0.881], [0.083, 0.929], [0.139, 0.964], [0.264, 0.981], [0.486, 0.993], [0.75, 1], [1, 1]],
    },
    {
      modelId: 'gradient_boosting',
      cm: { trueNegative: 71, falsePositive: 1, falseNegative: 2, truePositive: 40 },
      auc: 0.996,
      time: 0.612,
      version: 'demo-1.0',
      roc: [[0, 0], [0.014, 0.857], [0.028, 0.952], [0.056, 0.981], [0.111, 0.993], [0.222, 0.998], [0.444, 1], [1, 1]],
    },
  ];

  return rows.map(({ modelId, cm, auc, time, roc, version }) => ({
    modelId,
    ...metricsFromConfusion(cm, auc, time),
    confusionMatrix: cm,
    rocCurve: rocCurve(roc),
    version,
    trainedAt: '2026-01-01T00:00:00Z',
  }));
}
