import type { ModelMetrics } from './metrics';

export type ModelId =
  | 'decision_tree'
  | 'random_forest'
  | 'extra_trees'
  | 'adaboost'
  | 'gradient_boosting';

export type ModelCategory = 'Single tree' | 'Bagging ensemble' | 'Boosting ensemble';

export type ParamValue = string | number | null;

export interface HyperparameterSpec {
  key: string;
  label: string;
  kind: 'slider' | 'select';
  description: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: ParamValue }[];
  format?: (value: ParamValue) => string;
}

export interface ModelDefinition {
  id: ModelId;
  name: string;
  shortName: string;
  category: ModelCategory;
  description: string;
  advantage: string;
  mechanism: string;
  icon: 'tree' | 'trees' | 'shuffle' | 'layers' | 'trending';
  accent: string;
  defaults: Record<string, ParamValue>;
  hyperparameters: HyperparameterSpec[];
}

export interface TrainedModel {
  modelId: ModelId;
  name: string;
  trained: boolean;
  version?: string;
  trainedAt?: string;
  hyperparameters?: Record<string, unknown>;
}

export interface TrainingRequest {
  modelId: ModelId;
  hyperparameters: Record<string, ParamValue>;
}

export interface TrainingResponse {
  modelId: ModelId;
  status: 'trained' | 'accepted';
  message: string;
  version?: string;
  trainedAt?: string;
  metrics?: ModelMetrics;
}

export interface BackendHealth {
  online: boolean;
  latencyMs: number;
  service?: string;
  version?: string;
}

export type ConnectionStatus = 'checking' | 'online' | 'offline' | 'unconfigured';
