import axios, { AxiosError } from 'axios';
import { MODEL_BY_ID, MODEL_IDS } from '../data/models';
import { buildDemoMetrics, metricsFromConfusion } from '../lib/metrics';
import type { ConfusionMatrix, MetricsPayload, ModelMetrics, RocPoint } from '../types/metrics';
import type {
  BackendHealth,
  HyperparameterSpec,
  ModelId,
  ParamValue,
  TrainedModel,
  TrainingRequest,
  TrainingResponse,
} from '../types/model';
import type { PredictedClass, PredictionRequest, PredictionResponse } from '../types/prediction';

const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
export const API_BASE_URL = (configuredBaseUrl || 'http://localhost:8000').replace(/\/+$/, '');
export const DEMO_DATA_AVAILABLE = import.meta.env.VITE_ALLOW_DEMO_DATA !== 'false';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

export class ApiError extends Error {
  status?: number;
  isConnectionError: boolean;

  constructor(message: string, options: { status?: number; isConnectionError?: boolean } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.isConnectionError = options.isConnectionError ?? false;
  }
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function firstDefined(...values: unknown[]): unknown {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function toNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function normalizeModelId(value: unknown): ModelId | undefined {
  if (typeof value !== 'string') return undefined;
  const key = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  const aliases: Record<string, ModelId> = {
    decision_tree: 'decision_tree',
    decisiontree: 'decision_tree',
    decision_tree_classifier: 'decision_tree',
    dt: 'decision_tree',
    random_forest: 'random_forest',
    randomforest: 'random_forest',
    random_forest_classifier: 'random_forest',
    rf: 'random_forest',
    extra_trees: 'extra_trees',
    extratrees: 'extra_trees',
    extra_trees_classifier: 'extra_trees',
    extra_trees_classifier_et: 'extra_trees',
    et: 'extra_trees',
    adaboost: 'adaboost',
    ada_boost: 'adaboost',
    adaboost_classifier: 'adaboost',
    ada: 'adaboost',
    gradient_boosting: 'gradient_boosting',
    gradientboosting: 'gradient_boosting',
    gradient_boosting_classifier: 'gradient_boosting',
    gb: 'gradient_boosting',
  };
  if (aliases[key]) return aliases[key];
  return MODEL_IDS.find((id) => key.includes(id)) ?? undefined;
}

function extractDetail(data: unknown, fallback: string): string {
  const record = asRecord(data);
  const detail = firstDefined(record.detail, record.message, record.error);
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((entry) => {
        if (typeof entry === 'string') return entry;
        const item = asRecord(entry);
        const loc = Array.isArray(item.loc) ? item.loc.join('.') : '';
        return [loc, typeof item.msg === 'string' ? item.msg : ''].filter(Boolean).join(': ');
      })
      .filter(Boolean);
    if (messages.length) return messages.join(' · ');
  }
  return fallback;
}

function normalizeError(error: unknown, fallback: string): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    if (axiosError.code === 'ECONNABORTED') {
      return new ApiError('The backend did not respond in time.', { isConnectionError: true });
    }
    if (!axiosError.response) {
      return new ApiError(
        `Cannot reach the backend at ${API_BASE_URL}. Check that the FastAPI service is running.`,
        { isConnectionError: true },
      );
    }
    return new ApiError(extractDetail(axiosError.response.data, fallback), {
      status: axiosError.response.status,
    });
  }
  return new ApiError(error instanceof Error ? error.message : fallback);
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred.';
}

export function isConnectionError(error: unknown): boolean {
  return error instanceof ApiError && error.isConnectionError;
}

export async function checkHealth(signal?: AbortSignal): Promise<BackendHealth> {
  const started = performance.now();
  try {
    const response = await client.get('/health', { timeout: 4_000, signal });
    const data = asRecord(response.data);
    const status = typeof data.status === 'string' ? data.status.toLowerCase() : 'ok';
    const online = !['error', 'down', 'unhealthy', 'offline'].includes(status);
    return {
      online,
      latencyMs: Math.round(performance.now() - started),
      service: typeof data.service === 'string' ? data.service : typeof data.name === 'string' ? data.name : undefined,
      version: typeof data.version === 'string' ? data.version : undefined,
    };
  } catch (error) {
    if (axios.isCancel(error)) throw error;
    throw normalizeError(error, 'Backend health check failed.');
  }
}

export async function fetchModels(signal?: AbortSignal): Promise<TrainedModel[]> {
  try {
    const response = await client.get('/models', { signal });
    const data = response.data;
    const record = asRecord(data);
    const list = Array.isArray(data)
      ? data
      : Array.isArray(record.models)
        ? record.models
        : Array.isArray(record.available_models)
          ? record.available_models
          : Array.isArray(record.trained_models)
            ? record.trained_models
            : [];

    const models: TrainedModel[] = [];
    for (const entry of list) {
      if (typeof entry === 'string') {
        const id = normalizeModelId(entry);
        if (id) {
          models.push({ modelId: id, name: MODEL_BY_ID[id].name, trained: true });
        }
        continue;
      }
      const item = asRecord(entry);
      const id = normalizeModelId(firstDefined(item.model_id, item.id, item.model, item.name, item.algorithm));
      if (!id) continue;
      const trained = Boolean(firstDefined(item.trained, item.is_trained, item.available, item.ready, true));
      if (!trained) continue;
      if (models.some((model) => model.modelId === id)) continue;
      models.push({
        modelId: id,
        name: MODEL_BY_ID[id].name,
        trained,
        version: typeof item.version === 'string' ? item.version : undefined,
        trainedAt:
          typeof firstDefined(item.trained_at, item.trainedAt) === 'string'
            ? String(firstDefined(item.trained_at, item.trainedAt))
            : undefined,
        hyperparameters: asRecord(firstDefined(item.hyperparameters, item.params)),
      });
    }
    return models;
  } catch (error) {
    throw normalizeError(error, 'Could not load the model registry.');
  }
}

function normalizeConfusionMatrix(value: unknown): ConfusionMatrix | undefined {
  if (!value) return undefined;
  if (Array.isArray(value)) {
    if (value.length === 2 && Array.isArray(value[0]) && Array.isArray(value[1])) {
      const [[tn, fp], [fn, tp]] = value as number[][];
      if ([tn, fp, fn, tp].every((entry) => typeof entry === 'number')) {
        return { trueNegative: tn, falsePositive: fp, falseNegative: fn, truePositive: tp };
      }
    }
    if (value.length === 4 && value.every((entry) => typeof entry === 'number')) {
      const [tn, fp, fn, tp] = value as number[];
      return { trueNegative: tn, falsePositive: fp, falseNegative: fn, truePositive: tp };
    }
    return undefined;
  }
  const record = asRecord(value);
  const tp = toNumber(firstDefined(record.truePositive, record.true_positive, record.tp, record.TP));
  const tn = toNumber(firstDefined(record.trueNegative, record.true_negative, record.tn, record.TN));
  const fp = toNumber(firstDefined(record.falsePositive, record.false_positive, record.fp, record.FP));
  const fn = toNumber(firstDefined(record.falseNegative, record.false_negative, record.fn, record.FN));
  if ([tp, tn, fp, fn].some((entry) => entry === undefined)) return undefined;
  return {
    truePositive: tp as number,
    trueNegative: tn as number,
    falsePositive: fp as number,
    falseNegative: fn as number,
  };
}

function normalizeRocCurve(value: unknown): RocPoint[] | undefined {
  if (!value) return undefined;
  let points: RocPoint[] = [];
  if (Array.isArray(value)) {
    points = value
      .map((entry) => {
        if (Array.isArray(entry)) {
          const [fpr, tpr] = entry.map(toNumber);
          return fpr !== undefined && tpr !== undefined ? { fpr, tpr } : null;
        }
        const record = asRecord(entry);
        const fpr = toNumber(firstDefined(record.fpr, record.x, record.false_positive_rate));
        const tpr = toNumber(firstDefined(record.tpr, record.y, record.true_positive_rate));
        return fpr !== undefined && tpr !== undefined ? { fpr, tpr } : null;
      })
      .filter((point): point is RocPoint => point !== null);
  } else {
    const record = asRecord(value);
    const fprs = record.fpr ?? record.x;
    const tprs = record.tpr ?? record.y;
    if (Array.isArray(fprs) && Array.isArray(tprs)) {
      points = fprs
        .map((entry, index) => {
          const fpr = toNumber(entry);
          const tpr = toNumber(tprs[index]);
          return fpr !== undefined && tpr !== undefined ? { fpr, tpr } : null;
        })
        .filter((point): point is RocPoint => point !== null);
    }
  }
  if (points.length < 2) return undefined;
  return points.sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
}

function normalizeMetricEntry(entry: unknown, fallbackId?: ModelId): ModelMetrics | undefined {
  const outer = asRecord(entry);
  const inner = asRecord(firstDefined(outer.metrics, outer.evaluation, outer.scores));
  const item = { ...outer, ...inner };
  const id = normalizeModelId(firstDefined(item.model_id, item.id, item.model, item.algorithm, fallbackId));
  if (!id) return undefined;

  const rawAccuracy = toNumber(firstDefined(item.accuracy, item.acc, item.test_accuracy));
  const rawPrecision = toNumber(firstDefined(item.precision, item.precision_score, item.positive_precision));
  const rawRecall = toNumber(firstDefined(item.recall, item.recall_score, item.sensitivity, item.true_positive_rate));
  const rawF1 = toNumber(firstDefined(item.f1, item.f1_score, item.f1score, item.f_measure));
  const rawRocAuc = toNumber(firstDefined(item.roc_auc, item.rocAuc, item.auc, item.roc_auc_score));
  const rawTime = toNumber(
    firstDefined(item.training_time, item.trainingTime, item.train_time, item.fit_time, item.training_time_seconds),
  );
  const confusionMatrix = normalizeConfusionMatrix(
    firstDefined(item.confusion_matrix, item.confusionMatrix, item.cm, outer.confusion_matrix),
  );

  let accuracy = rawAccuracy;
  let precision = rawPrecision;
  let recall = rawRecall;
  let f1 = rawF1;

  if (
    confusionMatrix &&
    (accuracy === undefined || precision === undefined || recall === undefined || f1 === undefined)
  ) {
    const derived = metricsFromConfusion(confusionMatrix, rawRocAuc ?? 0, rawTime ?? 0);
    accuracy ??= derived.accuracy;
    precision ??= derived.precision;
    recall ??= derived.recall;
    f1 ??= derived.f1;
  }

  if (
    accuracy === undefined ||
    precision === undefined ||
    recall === undefined ||
    f1 === undefined ||
    rawRocAuc === undefined ||
    rawTime === undefined
  ) {
    return undefined;
  }

  const rocCurve = normalizeRocCurve(
    firstDefined(item.roc_curve, item.rocCurve, item.roc, item.roc_points, outer.roc_curve),
  );
  const trainedAtRaw = firstDefined(item.trained_at, item.trainedAt, outer.trained_at);
  const versionRaw = firstDefined(item.model_version, item.version, outer.version);

  return {
    modelId: id,
    accuracy,
    precision,
    recall,
    f1,
    rocAuc: rawRocAuc,
    trainingTime: rawTime,
    confusionMatrix,
    rocCurve,
    trainedAt: typeof trainedAtRaw === 'string' ? trainedAtRaw : undefined,
    version: typeof versionRaw === 'string' || typeof versionRaw === 'number' ? String(versionRaw) : undefined,
    hyperparameters: asRecord(firstDefined(item.hyperparameters, item.params, outer.hyperparameters)),
  };
}

export async function fetchMetrics(signal?: AbortSignal): Promise<MetricsPayload> {
  try {
    const response = await client.get('/models/metrics', { signal });
    const data = response.data;
    const record = asRecord(data);
    let source: unknown = firstDefined(record.models, record.metrics, record.results, data);
    if (!Array.isArray(source) && source !== null && typeof source === 'object') {
      const entries = Object.entries(asRecord(source)).filter(([key]) => normalizeModelId(key));
      if (entries.length) {
        source = entries.map(([key, value]) => ({ model_id: key, ...asRecord(value) }));
      }
    }
    const list = Array.isArray(source) ? source : [];
    const models: ModelMetrics[] = [];
    for (const entry of list) {
      const normalized = normalizeMetricEntry(entry);
      if (normalized && !models.some((model) => model.modelId === normalized.modelId)) {
        models.push(normalized);
      }
    }
    const selectedRecord = asRecord(record.selected_model);
    const selectedRaw = firstDefined(
      record.selected_model,
      record.selectedModel,
      selectedRecord.model_id,
      selectedRecord.id,
    );
    const justificationRaw = firstDefined(
      record.selection_justification,
      record.selectionJustification,
      record.justification,
      selectedRecord.justification,
      selectedRecord.reason,
    );
    return {
      models,
      selectedModel: typeof selectedRaw === 'string' ? (normalizeModelId(selectedRaw) ?? selectedRaw) : undefined,
      selectionJustification: typeof justificationRaw === 'string' ? justificationRaw : undefined,
      source: 'backend',
    };
  } catch (error) {
    throw normalizeError(error, 'Could not load evaluation metrics.');
  }
}

export async function trainModel(request: TrainingRequest): Promise<TrainingResponse> {
  try {
    const response = await client.post('/models/train', {
      model_id: request.modelId,
      hyperparameters: request.hyperparameters,
    });
    const data = asRecord(response.data);
    const metricsRaw = firstDefined(data.metrics, data.evaluation);
    const normalizedMetrics = metricsRaw
      ? normalizeMetricEntry({ model_id: request.modelId, ...asRecord(metricsRaw) })
      : undefined;
    const versionRaw = firstDefined(data.version, data.model_version);
    const trainedAtRaw = firstDefined(data.trained_at, data.trainedAt);
    const statusRaw = typeof data.status === 'string' ? data.status.toLowerCase() : 'trained';
    return {
      modelId: request.modelId,
      status: ['queued', 'accepted', 'pending'].includes(statusRaw) ? 'accepted' : 'trained',
      message:
        typeof data.message === 'string' && data.message
          ? data.message
          : `${MODEL_BY_ID[request.modelId].name} training request completed.`,
      version: typeof versionRaw === 'string' || typeof versionRaw === 'number' ? String(versionRaw) : undefined,
      trainedAt: typeof trainedAtRaw === 'string' ? trainedAtRaw : undefined,
      metrics: normalizedMetrics,
    };
  } catch (error) {
    throw normalizeError(error, 'Model training failed.');
  }
}

function normalizePredictedClass(value: unknown): { predictedClass: PredictedClass; rawLabel: string } {
  if (typeof value === 'number') {
    if (value === 0) return { predictedClass: 'Malignant', rawLabel: '0' };
    if (value === 1) return { predictedClass: 'Benign', rawLabel: '1' };
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['malignant', 'm', '0', 'class 0', 'positive'].includes(normalized)) {
      return { predictedClass: 'Malignant', rawLabel: value };
    }
    if (['benign', 'b', '1', 'class 1', 'negative'].includes(normalized)) {
      return { predictedClass: 'Benign', rawLabel: value };
    }
  }
  throw new ApiError('The backend returned an unrecognised predicted class.', { status: 502 });
}

function normalizeProbability(data: UnknownRecord, predictedClass: PredictedClass): number {
  let value = toNumber(
    firstDefined(
      data.probability,
      data.confidence,
      data.prediction_probability,
      data.probability_score,
      data.prob,
    ),
  );

  if (value === undefined) {
    const probabilities = data.probabilities ?? data.class_probabilities ?? data.proba;
    if (Array.isArray(probabilities)) {
      const index = predictedClass === 'Malignant' ? 0 : 1;
      value = toNumber(probabilities[index]);
    } else if (probabilities && typeof probabilities === 'object') {
      const record = asRecord(probabilities);
      const entry = Object.entries(record).find(([key]) => {
        const lower = key.toLowerCase();
        return predictedClass === 'Malignant'
          ? ['malignant', 'm', '0', 'class_0', 'negative'].includes(lower)
          : ['benign', 'b', '1', 'class_1', 'positive'].includes(lower);
      });
      if (entry) value = toNumber(entry[1]);
    }
  }

  if (value === undefined) {
    const direct = toNumber(
      predictedClass === 'Malignant'
        ? firstDefined(data.probability_malignant, data.malignant_probability)
        : firstDefined(data.probability_benign, data.benign_probability),
    );
    value = direct;
  }

  if (value === undefined || value < 0) {
    throw new ApiError('The backend response did not include a valid probability.', { status: 502 });
  }
  if (value > 1 && value <= 100) value /= 100;
  if (value > 1) {
    throw new ApiError('The backend returned a probability outside the expected range.', { status: 502 });
  }
  return value;
}

export async function predict(request: PredictionRequest): Promise<PredictionResponse> {
  try {
    const response = await client.post('/predict', {
      model_id: request.modelId,
      features: request.features,
    });
    const data = asRecord(response.data);
    const { predictedClass, rawLabel } = normalizePredictedClass(
      firstDefined(data.predicted_class, data.prediction, data.class, data.label, data.predictedClass),
    );
    const probability = normalizeProbability(data, predictedClass);
    const timestampRaw = firstDefined(data.timestamp, data.predicted_at, data.created_at, data.predictedAt);
    const versionRaw = firstDefined(data.model_version, data.version, data.modelVersion);
    return {
      modelId: request.modelId,
      predictedClass,
      probability,
      timestamp: typeof timestampRaw === 'string' ? timestampRaw : new Date().toISOString(),
      modelVersion:
        typeof versionRaw === 'string' || typeof versionRaw === 'number' ? String(versionRaw) : 'not reported',
      rawLabel,
    };
  } catch (error) {
    throw normalizeError(error, 'Prediction failed.');
  }
}

export function getDemoMetricsPayload(): MetricsPayload {
  return {
    models: buildDemoMetrics(),
    source: 'demo',
  };
}

export function formatHyperparameterValue(spec: HyperparameterSpec, value: ParamValue): string {
  if (value === null) return 'None';
  if (typeof value === 'number') {
    if (spec.step !== undefined && spec.step < 1) {
      return Number.isInteger(value) ? value.toFixed(spec.step < 0.1 ? 2 : 1) : String(value);
    }
    return String(value);
  }
  return String(value);
}
