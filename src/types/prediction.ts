import type { ModelId } from './model';

export type FeatureGroupId = 'mean' | 'standard_error' | 'worst';

export interface FeatureDefinition {
  key: string;
  label: string;
  shortLabel: string;
  group: FeatureGroupId;
  min: number;
  max: number;
  step: number;
  placeholder: string;
  example: number;
  unit?: string;
}

export interface FeatureGroupDefinition {
  id: FeatureGroupId;
  title: string;
  index: string;
  description: string;
}

export type FeatureFormValues = Record<string, string>;

export interface PredictionRequest {
  modelId: ModelId;
  features: Record<string, number>;
}

export type PredictedClass = 'Malignant' | 'Benign';

export interface PredictionResponse {
  modelId: ModelId;
  predictedClass: PredictedClass;
  probability: number;
  timestamp: string;
  modelVersion: string;
  rawLabel?: string;
}

export interface PredictionRecord extends PredictionResponse {
  inputSummary: { key: string; label: string; value: number }[];
}
