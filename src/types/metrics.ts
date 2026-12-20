export interface ConfusionMatrix {
  truePositive: number;
  trueNegative: number;
  falsePositive: number;
  falseNegative: number;
}

export interface RocPoint {
  fpr: number;
  tpr: number;
}

export interface ModelMetrics {
  modelId: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  rocAuc: number;
  trainingTime: number;
  confusionMatrix?: ConfusionMatrix;
  rocCurve?: RocPoint[];
  trainedAt?: string;
  version?: string;
  hyperparameters?: Record<string, unknown>;
}

export interface MetricsPayload {
  models: ModelMetrics[];
  selectedModel?: string;
  selectionJustification?: string;
  source: 'backend' | 'demo';
}

export interface MetricDefinition {
  key: string;
  name: string;
  short: string;
  description: string;
  caution: string;
}
