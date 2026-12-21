import { Link } from 'react-router-dom';
import { FlaskConical, Loader2, Play, RotateCcw, Sparkles } from 'lucide-react';
import { FEATURES, FEATURE_GROUPS } from '../../data/features';
import { MODEL_CATALOG } from '../../data/models';
import type { ConnectionStatus, ModelId, TrainedModel } from '../../types/model';
import type { FeatureFormValues } from '../../types/prediction';
import { FeatureInputGroup } from './FeatureInputGroup';
import { InfoNotice } from '../common/InfoNotice';

interface PredictionFormProps {
  values: FeatureFormValues;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onChange: (key: string, value: string) => void;
  onBlur: (key: string) => void;
  modelId: ModelId;
  onModelChange: (id: ModelId) => void;
  trainedModels: TrainedModel[];
  loadingModels: boolean;
  modelsError: string | null;
  healthStatus: ConnectionStatus;
  predicting: boolean;
  onSubmit: () => void;
  onReset: () => void;
  onLoadExample: () => void;
}

export function PredictionForm({
  values,
  errors,
  touched,
  onChange,
  onBlur,
  modelId,
  onModelChange,
  trainedModels,
  loadingModels,
  modelsError,
  healthStatus,
  predicting,
  onSubmit,
  onReset,
  onLoadExample,
}: PredictionFormProps) {
  const selectedTrained = trainedModels.find((model) => model.modelId === modelId);
  const online = healthStatus === 'online';
  const canPredict = online && Boolean(selectedTrained) && !predicting && !modelsError;
  const filled = FEATURES.filter((feature) => (values[feature.key] ?? '').trim() !== '').length;
  const invalidCount = Object.keys(errors).length;

  const reason = healthStatus === 'unconfigured'
    ? 'Model API not configured. This frontend-only build does not run models.'
    : !online
      ? 'Prediction requires the configured model API. It is currently offline or unreachable.'
      : modelsError
        ? 'The trained-model registry could not be loaded.'
        : !selectedTrained
          ? 'Select a trained model first.'
          : undefined;

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="panel overflow-hidden">
        <div className="grid gap-5 p-5 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-7">
            <label htmlFor="prediction-model" className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-copy-secondary">Classifier</label>
            <select
              id="prediction-model"
              className="select-base mt-2"
              value={modelId}
              disabled={!online || loadingModels || predicting}
              onChange={(event) => onModelChange(event.target.value as ModelId)}
              aria-describedby="prediction-model-help"
            >
              {MODEL_CATALOG.map((model) => {
                const registered = trainedModels.some((item) => item.modelId === model.id);
                return (
                  <option key={model.id} value={model.id} disabled={online && !loadingModels && !registered}>
                    {model.name}{online && !loadingModels && !registered ? ' — not trained' : ''}
                  </option>
                );
              })}
            </select>
            <p id="prediction-model-help" className="mt-2 text-[12px] leading-relaxed text-copy-muted">
              {healthStatus === 'unconfigured' && 'Model selection is unavailable: this frontend-only build does not connect to a model API.'}
              {healthStatus === 'offline' && 'Model registry unavailable: the configured API is offline.'}
              {healthStatus === 'checking' && 'Checking the configured API and model registry…'}
              {online && loadingModels && 'Reading trained models from GET /models…'}
              {online && !loadingModels && modelsError && `Could not load trained models: ${modelsError}`}
              {online && !loadingModels && !modelsError && selectedTrained && (
                <>Ready · {selectedTrained.name}{selectedTrained.version ? ` · version ${selectedTrained.version}` : ''}. Inputs are sent to the configured API; no prediction is fabricated in the browser.</>
              )}
              {online && !loadingModels && !modelsError && !selectedTrained && 'No trained model is available for prediction.'}
            </p>
          </div>
          <div className="sm:col-span-5">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="tech-label">Input completion</span>
                <span className="font-mono text-copy-secondary">{filled} / {FEATURES.length}</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${(filled / FEATURES.length) * 100}%` }} />
              </div>
              <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-copy-muted">All 30 features are required</p>
            </div>
          </div>
        </div>

        {online && !loadingModels && !modelsError && trainedModels.length === 0 && (
          <div className="px-5 pb-5">
            <InfoNotice tone="warning" icon={<FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />} title="No trained models are registered">
              GET /models returned no trained classifiers. Train one in the <Link to="/laboratory" className="text-copy underline decoration-white/25 underline-offset-2">Model Laboratory</Link>, then reload this page.
            </InfoNotice>
          </div>
        )}
        {online && modelsError && (
          <div className="px-5 pb-5">
            <InfoNotice tone="error" title="Model registry error">{modelsError}</InfoNotice>
          </div>
        )}
      </div>

      {FEATURE_GROUPS.map((group) => (
        <FeatureInputGroup
          key={group.id}
          group={group}
          features={FEATURES.filter((feature) => feature.group === group.id)}
          values={values}
          errors={errors}
          touched={touched}
          onChange={onChange}
          onBlur={onBlur}
        />
      ))}

      <div className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <p className="text-[12.5px] text-copy-secondary">
            {invalidCount > 0 ? <span className="text-accent-error">{invalidCount} field{invalidCount === 1 ? ' needs' : 's need'} attention.</span> : reason ? reason : 'Form is validated locally. Run Prediction sends the feature vector to POST /predict.'}
          </p>
          <p className="mt-1 font-mono text-[10px] text-copy-muted">Output classes: Malignant · Benign</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-ghost btn-sm" onClick={onReset} disabled={predicting}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={onLoadExample} disabled={predicting}>
            <Sparkles className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />Load Example
          </button>
          <button type="submit" className="btn-accent" disabled={!canPredict} title={reason}>
            {predicting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
            {predicting ? 'Running prediction…' : 'Run Prediction'}
          </button>
        </div>
      </div>
    </form>
  );
}

export function validateFeatureValue(key: string, raw: string): string | undefined {
  const feature = FEATURES.find((item) => item.key === key);
  if (!feature) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return 'Required';
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return 'Enter a number';
  if (value < feature.min || value > feature.max) return `Range ${feature.min} – ${feature.max}`;
  return undefined;
}

