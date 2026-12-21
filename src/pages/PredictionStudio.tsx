import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Activity, AlertTriangle, ArrowUpRight, Crosshair, Info, Loader2, RefreshCw, ServerOff, ShieldAlert } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { PageFooter } from '../components/layout/PageFooter';
import { SectionHeader } from '../components/common/SectionHeader';
import { InfoNotice } from '../components/common/InfoNotice';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { PredictionForm, validateFeatureValue } from '../components/prediction/PredictionForm';
import { PredictionResult } from '../components/prediction/PredictionResult';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';
import { FEATURES, emptyFeatureForm, exampleFeatureForm } from '../data/features';
import { MODEL_IDS } from '../data/models';
import { getErrorMessage, isConnectionError, predict, fetchModels } from '../services/api';
import type { ModelId, TrainedModel } from '../types/model';
import type { FeatureFormValues, PredictionRecord } from '../types/prediction';
import { formatParamLabel } from '../lib/utils';

const initialModel = (value: string | null): ModelId =>
  value && MODEL_IDS.includes(value as ModelId) ? (value as ModelId) : 'random_forest';

export default function PredictionStudio() {
  const health = useHealth();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();

  const [values, setValues] = useState<FeatureFormValues>(() => emptyFeatureForm());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [modelId, setModelId] = useState<ModelId>(() => initialModel(searchParams.get('model')));
  const [trainedModels, setTrainedModels] = useState<TrainedModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [predictError, setPredictError] = useState<string | null>(null);
  const [record, setRecord] = useState<PredictionRecord | null>(null);

  const loadModels = useCallback(async () => {
    setLoadingModels(true);
    setModelsError(null);
    try {
      const models = await fetchModels();
      setTrainedModels(models);
    } catch (error) {
      setTrainedModels([]);
      setModelsError(getErrorMessage(error));
    } finally {
      setLoadingModels(false);
    }
  }, []);

  useEffect(() => {
    if (health.status === 'online') {
      void loadModels();
    } else if (health.status === 'offline' || health.status === 'unconfigured') {
      setTrainedModels([]);
      setLoadingModels(false);
      setModelsError(null);
    }
  }, [health.status, loadModels]);

  useEffect(() => {
    if (trainedModels.length > 0 && !trainedModels.some((model) => model.modelId === modelId)) {
      setModelId(trainedModels[0].modelId);
      setRecord(null);
    }
  }, [trainedModels, modelId]);

  const handleChange = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setRecord(null);
    setPredictError(null);
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      const message = validateFeatureValue(key, value);
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });
  };

  const handleBlur = (key: string) => {
    setTouched((current) => ({ ...current, [key]: true }));
    const message = validateFeatureValue(key, values[key] ?? '');
    setErrors((current) => {
      const next = { ...current };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });
  };

  const clearFormState = () => {
    setErrors({});
    setTouched({});
    setPredictError(null);
    setRecord(null);
  };

  const handleReset = () => {
    setValues(emptyFeatureForm());
    clearFormState();
    notify('All input fields cleared.', 'info');
  };

  const handleLoadExample = () => {
    setValues(exampleFeatureForm());
    clearFormState();
    notify('Example feature vector loaded. It is a dataset sample for demonstration, not a diagnosis.', 'info');
  };

  const handleModelChange = (id: ModelId) => {
    setModelId(id);
    setRecord(null);
    setPredictError(null);
  };

  const handleSubmit = async () => {
    if (health.status !== 'online') {
      setPredictError(
        health.status === 'unconfigured'
          ? 'Prediction is unavailable in this frontend-only build. No model is run in the browser.'
          : 'Prediction cannot be performed while the configured model API is offline.',
      );
      notify(health.status === 'unconfigured' ? 'Prediction is unavailable because no model API is connected.' : 'Prediction requires a connected model API.', 'error');
      return;
    }
    if (modelsError) {
      setPredictError(`The model registry could not be loaded: ${modelsError}`);
      return;
    }
    if (!trainedModels.some((model) => model.modelId === modelId)) {
      setPredictError('The selected classifier is not trained. Train it in the Model Laboratory first.');
      return;
    }

    const nextErrors: Record<string, string> = {};
    const parsed: Record<string, number> = {};
    for (const feature of FEATURES) {
      const raw = values[feature.key] ?? '';
      const message = validateFeatureValue(feature.key, raw);
      if (message) nextErrors[feature.key] = message;
      else parsed[feature.key] = Number(raw.trim());
    }

    if (Object.keys(nextErrors).length > 0) {
      setRecord(null);
      setErrors(nextErrors);
      const allTouched: Record<string, boolean> = {};
      for (const feature of FEATURES) allTouched[feature.key] = true;
      setTouched(allTouched);
      const firstKey = FEATURES.find((feature) => nextErrors[feature.key])?.key;
      if (firstKey) {
        const inputId = `feature-${firstKey.replace(/\s+/g, '-')}`;
        window.setTimeout(() => document.getElementById(inputId)?.focus(), 0);
      }
      notify(`${Object.keys(nextErrors).length} input field${Object.keys(nextErrors).length === 1 ? '' : 's'} must be corrected before prediction.`, 'error');
      return;
    }

    setPredicting(true);
    setPredictError(null);
    setRecord(null);
    try {
      const response = await predict({ modelId, features: parsed });
      const inputSummary = FEATURES.map((feature) => ({ key: feature.key, label: feature.label, value: parsed[feature.key] }));
      setRecord({ ...response, inputSummary });
      notify(`API returned a prediction: ${response.predictedClass}.`, 'success');
    } catch (error) {
      const message = getErrorMessage(error);
      setPredictError(message);
      notify(`Prediction failed: ${message}`, 'error');
      if (isConnectionError(error)) void health.refresh();
    } finally {
      setPredicting(false);
    }
  };

  return (
    <PageContainer>
      <SectionHeader
        as="h1"
        eyebrow="Experiments · Prediction Studio"
        title="Explore the prediction interface"
        description="Enter the 30 Breast Cancer Wisconsin Diagnostic features to explore the prediction form. Inputs are validated in the browser; this frontend-only build does not run models or generate predictions."
        actions={
          health.status === 'unconfigured' ? (
            <span className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3"><StatusIndicator status={health.status} /></span>
          ) : (
            <>
              <button type="button" className="btn-secondary btn-sm" onClick={() => { void health.refresh(); if (health.status === 'online') void loadModels(); }} disabled={loadingModels}>
                <RefreshCw className={`h-3.5 w-3.5 ${loadingModels ? 'animate-spin' : ''}`} aria-hidden="true" />Refresh models
              </button>
              <span className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3"><StatusIndicator status={health.status} /></span>
            </>
          )
        }
      />

      <InfoNotice className="mt-6" tone="warning" icon={<ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="Educational demonstration only">
        This application is an educational machine learning demonstration and is not intended for clinical diagnosis or medical decision-making.
      </InfoNotice>

      {health.status === 'unconfigured' && (
        <InfoNotice className="mt-4" tone="accent" icon={<Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="Frontend-only demonstration build">
          Prediction requires a trained model served by an external API, and this repository includes no backend. You can explore the form, load the example vector and check validation, but <strong className="font-semibold">Run Prediction</strong> stays disabled and no prediction is generated locally.
        </InfoNotice>
      )}

      {health.status === 'offline' && (
        <InfoNotice className="mt-4" icon={<ServerOff className="mt-0.5 h-4 w-4 shrink-0 text-copy-muted" aria-hidden="true" />} title="Prediction is unavailable while the configured API is offline">
          You can still explore the form, load the example vector and check validation. Run Prediction stays disabled and no prediction is generated locally. Check the configured endpoint, then press Refresh models or Re-check.
        </InfoNotice>
      )}

      {health.status === 'checking' && (
        <InfoNotice className="mt-4" icon={<Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-accent-warning" aria-hidden="true" />}>
          Checking the configured API and loading the trained model registry…
        </InfoNotice>
      )}

      <div className="mt-7 grid gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <PredictionForm
            values={values}
            errors={errors}
            touched={touched}
            onChange={handleChange}
            onBlur={handleBlur}
            modelId={modelId}
            onModelChange={handleModelChange}
            trainedModels={trainedModels}
            loadingModels={loadingModels}
            modelsError={modelsError}
            healthStatus={health.status}
            predicting={predicting}
            onSubmit={() => void handleSubmit()}
            onReset={handleReset}
            onLoadExample={handleLoadExample}
          />
        </div>

        <aside className="min-w-0 xl:col-span-4">
          <div className="space-y-4 xl:sticky xl:top-24">
            {record && <PredictionResult record={record} />}

            {!record && predictError && (
              <InfoNotice tone="error" icon={<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="Prediction failed">
                {predictError}
              </InfoNotice>
            )}

            {!record && predicting && (
              <div className="panel flex flex-col items-center px-6 py-12 text-center" role="status" aria-live="polite">
                <Loader2 className="h-6 w-6 animate-spin text-accent" aria-hidden="true" />
                <p className="mt-4 text-[14px] font-medium text-copy">Waiting for the configured API</p>
                <p className="mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-copy-secondary">The prediction request is in progress. The result will appear here only after the API responds.</p>
              </div>
            )}

            {!record && !predicting && !predictError && (
              <div className="panel overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
                  <div><p className="tech-label">Prediction output</p><h3 className="mt-1 text-[15px] font-semibold tracking-[-0.015em] text-copy">No prediction yet</h3></div>
                  <Crosshair className="h-4 w-4 text-copy-muted" strokeWidth={1.7} aria-hidden="true" />
                </div>
                <div className="p-5">
                  <div className="rounded-xl border border-dashed border-white/[0.11] px-4 py-7 text-center">
                    <Activity className="mx-auto h-6 w-6 text-copy-muted" strokeWidth={1.6} aria-hidden="true" />
                    <p className="mt-3 text-[13px] font-medium text-copy">Your result will appear here</p>
                    <p className="mx-auto mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-copy-secondary">
                      {health.status === 'unconfigured'
                        ? 'This frontend-only build does not run models, so no prediction can appear here. Explore the form and its validation, or read the methodology.'
                        : health.status === 'offline'
                          ? 'The configured API is offline. A real prediction cannot be produced until the endpoint is reachable.'
                          : 'Load the example vector or enter your own values, then press Run Prediction. The response will show the class, probability, model version and timestamp.'}
                    </p>
                  </div>
                  <div className="mt-4 space-y-2.5 text-[12px] leading-relaxed text-copy-secondary">
                    <p className="flex gap-2.5"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />Positive class for metrics: <span className="font-mono text-copy">Malignant</span>.</p>
                    <p className="flex gap-2.5"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />{formatParamLabel('All 30 inputs')} are required. Empty or out-of-range values stop the request in the browser.</p>
                    <p className="flex gap-2.5"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />Feature scaling, when supported, is handled by the configured API pipeline.</p>
                  </div>
                  {trainedModels.length > 0 && (
                    <div className="mt-4 border-t border-white/[0.06] pt-4">
                      <p className="tech-label">Registered via API</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {trainedModels.map((model) => <span key={model.modelId} className="chip">{model.name}{model.version ? ` · v${model.version}` : ''}</span>)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-white/[0.07] bg-white/[0.018] px-4 py-3.5 text-[11.5px] leading-relaxed text-copy-muted">
              Prediction requires a model API, which this frontend-only repository does not include. <Link to="/laboratory" className="text-copy-secondary underline decoration-white/20 underline-offset-2 hover:text-copy">Open the Model Laboratory</Link> to explore configurations, or <Link to="/methodology" className="inline-flex items-center gap-1 text-copy-secondary underline decoration-white/20 underline-offset-2 hover:text-copy">read the methodology<ArrowUpRight className="h-3 w-3" aria-hidden="true" /></Link>
            </div>
          </div>
        </aside>
      </div>

      <PageFooter />
    </PageContainer>
  );
}
