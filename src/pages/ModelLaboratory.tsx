import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Play,
  RotateCcw,
  Server,
  ServerOff,
  SlidersHorizontal,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { PageFooter } from '../components/layout/PageFooter';
import { SectionHeader } from '../components/common/SectionHeader';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { InfoNotice } from '../components/common/InfoNotice';
import { LoadingState } from '../components/common/LoadingState';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';
import { MODEL_BY_ID, MODEL_CATALOG, MODEL_IDS } from '../data/models';
import { MODEL_ICONS } from '../lib/navigation';
import { cn, formatMetric, formatParamLabel, formatPercent, formatTimestamp } from '../lib/utils';
import {
  API_BASE_URL,
  fetchModels,
  formatHyperparameterValue,
  getErrorMessage,
  trainModel,
} from '../services/api';
import type { ModelId, ParamValue, TrainingResponse } from '../types/model';

type ParamsByModel = Record<ModelId, Record<string, ParamValue>>;

function initialParams(): ParamsByModel {
  return MODEL_CATALOG.reduce((map, model) => {
    map[model.id] = { ...model.defaults };
    return map;
  }, {} as ParamsByModel);
}

export default function ModelLaboratory() {
  const health = useHealth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedModel = searchParams.get('model');
  const initialModel: ModelId = requestedModel && MODEL_IDS.includes(requestedModel as ModelId) ? (requestedModel as ModelId) : 'random_forest';

  const [selectedId, setSelectedId] = useState<ModelId>(initialModel);
  const [params, setParams] = useState<ParamsByModel>(initialParams);
  const [trainedIds, setTrainedIds] = useState<Set<ModelId>>(new Set());
  const [loadingModels, setLoadingModels] = useState(false);
  const [registryError, setRegistryError] = useState<string | null>(null);
  const [training, setTraining] = useState(false);
  const [result, setResult] = useState<TrainingResponse | null>(null);
  const [trainError, setTrainError] = useState<string | null>(null);

  const selected = MODEL_BY_ID[selectedId];
  const selectedParams = params[selectedId];

  useEffect(() => {
    if (requestedModel && MODEL_IDS.includes(requestedModel as ModelId) && requestedModel !== selectedId) {
      setSelectedId(requestedModel as ModelId);
      setResult(null);
      setTrainError(null);
    }
  }, [requestedModel, selectedId]);

  const loadRegistry = useCallback(async () => {
    setLoadingModels(true);
    setRegistryError(null);
    try {
      const models = await fetchModels();
      setTrainedIds(new Set(models.map((model) => model.modelId)));
    } catch (error) {
      setTrainedIds(new Set());
      setRegistryError(getErrorMessage(error));
    } finally {
      setLoadingModels(false);
    }
  }, []);

  useEffect(() => {
    if (health.status === 'online') {
      void loadRegistry();
    } else if (health.status === 'offline' || health.status === 'unconfigured') {
      setTrainedIds(new Set());
      setLoadingModels(false);
      setRegistryError(null);
    }
  }, [health.status, loadRegistry]);

  const selectModel = (id: ModelId) => {
    setSelectedId(id);
    setSearchParams({ model: id }, { replace: true });
    setResult(null);
    setTrainError(null);
  };

  const updateParam = (key: string, value: ParamValue) => {
    setParams((current) => ({ ...current, [selectedId]: { ...current[selectedId], [key]: value } }));
  };

  const resetParameters = () => {
    setParams((current) => ({ ...current, [selectedId]: { ...selected.defaults } }));
    notify(`${selected.name} parameters reset to the research defaults.`, 'info');
  };

  const handleTrain = async (event: FormEvent) => {
    event.preventDefault();
    if (health.status !== 'online') {
      notify('Model training is unavailable because no training API is connected.', 'error');
      return;
    }
    setTraining(true);
    setTrainError(null);
    try {
      const response = await trainModel({ modelId: selectedId, hyperparameters: selectedParams });
      setResult(response);
      setTrainedIds((current) => new Set(current).add(selectedId));
      notify(response.message || `${selected.name} trained successfully.`, 'success');
      void loadRegistry();
      void health.refresh();
    } catch (error) {
      setTrainError(getErrorMessage(error));
      notify(`Training failed: ${getErrorMessage(error)}`, 'error');
    } finally {
      setTraining(false);
    }
  };

  const payloadPreview = useMemo(
    () => JSON.stringify({ model_id: selectedId, hyperparameters: selectedParams }, null, 2),
    [selectedId, selectedParams],
  );

  return (
    <PageContainer>
      <SectionHeader
        as="h1"
        eyebrow="Experiments · Model Laboratory"
        title="Configure a classifier and inspect its parameters"
        description="Choose one of five tree-based models and adjust its supported hyperparameters. This frontend-only build does not train models in the browser."
        actions={
          health.status === 'unconfigured' ? (
            <span className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3"><StatusIndicator status={health.status} /></span>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2">
              <StatusIndicator status={health.status} />
              <button type="button" onClick={() => void health.refresh()} className="link-quiet text-[11px]">Re-check</button>
            </div>
          )
        }
      />

      {health.status === 'unconfigured' && (
        <InfoNotice className="mt-6" tone="accent" icon={<Info className="h-4 w-4 shrink-0" aria-hidden="true" />} title="Frontend-only demonstration build">
          This repository does not include a training backend. <strong className="font-semibold">Train Model</strong> stays disabled and no model is fitted in your browser. Adjust the parameters to explore the interface, then preview the comparison charts with clearly labelled <strong className="font-semibold">DEMO DATA</strong> in Model Comparison.
        </InfoNotice>
      )}

      {health.status === 'offline' && (
        <InfoNotice className="mt-6" tone="warning" icon={<ServerOff className="h-4 w-4 shrink-0" aria-hidden="true" />} title="The configured training API is unreachable">
          The endpoint at <code className="font-mono text-copy">{API_BASE_URL}</code> did not respond. You can inspect models and prepare a configuration, but Train Model stays disabled until the endpoint is reachable. Press Re-check to try again.
        </InfoNotice>
      )}

      <section className="mt-8" aria-labelledby="model-selector-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="model-selector-heading" className="tech-label">Select a model</h2>
          {health.status === 'online' && <span className="font-mono text-[10px] text-copy-muted">{loadingModels ? 'Reading registry…' : `${trainedIds.size} of 5 trained`}</span>}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {MODEL_CATALOG.map((model) => {
            const Icon = MODEL_ICONS[model.icon];
            const active = model.id === selectedId;
            const trained = trainedIds.has(model.id);
            return (
              <button key={model.id} type="button" onClick={() => selectModel(model.id)} aria-pressed={active}
                className={cn('group relative flex flex-col rounded-card border p-4 text-left transition duration-200', active ? 'border-accent/45 bg-accent/[0.075] shadow-[0_0_0_1px_rgba(167,139,250,0.12)]' : 'border-white/[0.08] bg-surface hover:border-white/[0.16] hover:bg-[#12151D]')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border" style={{ borderColor: `${model.accent}30`, backgroundColor: `${model.accent}12`, color: model.accent }}><Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" /></span>
                  <span className={cn('h-2 w-2 rounded-full', trained ? 'bg-accent-success' : 'bg-copy-muted/40')} title={health.status === 'unconfigured' ? 'Training is not available in this build' : trained ? 'Trained according to the configured API' : 'Not trained according to the configured API'} />
                </div>
                <p className="mt-3 text-[13.5px] font-semibold tracking-[-0.01em] text-copy">{model.name}</p>
                <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-copy-muted">{model.category}</p>
                <p className="mt-2.5 line-clamp-2 text-[12px] leading-relaxed text-copy-secondary">{model.description}</p>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[10px]">
                  <span className="font-mono uppercase tracking-[0.1em] text-copy-muted">Training</span>
                  <span className={cn('font-mono uppercase tracking-[0.1em]', trained ? 'text-accent-success' : 'text-copy-secondary')}>{health.status === 'checking' ? 'Checking' : health.status === 'unconfigured' ? 'Unavailable' : trained ? 'Trained' : 'Not trained'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid gap-5 xl:grid-cols-12">
        <form onSubmit={(event) => void handleTrain(event)} className="panel overflow-hidden xl:col-span-7" noValidate>
          <div className="flex flex-col gap-3 border-b border-white/[0.07] px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border" style={{ borderColor: `${selected.accent}30`, backgroundColor: `${selected.accent}12`, color: selected.accent }}>
                  {(() => { const Icon = MODEL_ICONS[selected.icon]; return <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} aria-hidden="true" />; })()}
                </span>
                <h2 className="text-lg font-semibold tracking-[-0.02em] text-copy">{selected.name}</h2>
                <span className="chip">{selected.category}</span>
              </div>
              <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-copy-secondary">{selected.mechanism}</p>
            </div>
          </div>

          <div className="space-y-6 px-5 py-6 sm:px-6">
            <div className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4 text-accent" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[13px] font-medium text-copy">Hyperparameters</h3></div>
            <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
              {selected.hyperparameters.map((spec) => {
                const value = selectedParams[spec.key];
                const inputId = `param-${selectedId}-${spec.key}`;
                if (spec.kind === 'select') {
                  const currentValue = value === null ? '__none__' : String(value);
                  return (
                    <div key={spec.key} className="min-w-0">
                      <label htmlFor={inputId} className="block font-mono text-[12px] font-medium text-copy">{spec.label}</label>
                      <select id={inputId} className="select-base mt-2" value={currentValue}
                        onChange={(event) => {
                          const raw = event.target.value;
                          if (raw === '__none__') updateParam(spec.key, null);
                          else {
                            const match = spec.options?.find((option) => String(option.value) === raw);
                            updateParam(spec.key, match ? match.value : raw);
                          }
                        }}>
                        {spec.options?.map((option) => <option key={String(option.value)} value={option.value === null ? '__none__' : String(option.value)}>{option.label}</option>)}
                      </select>
                      <p className="mt-2 text-[12px] leading-relaxed text-copy-muted">{spec.description}</p>
                    </div>
                  );
                }
                const numericValue = typeof value === 'number' ? value : Number(spec.min ?? 0);
                return (
                  <div key={spec.key} className="min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor={inputId} className="font-mono text-[12px] font-medium text-copy">{spec.label}</label>
                      <output htmlFor={inputId} className="rounded-md border border-white/[0.08] bg-ink/60 px-2 py-0.5 font-mono text-[11px] text-accent">{formatHyperparameterValue(spec, numericValue)}</output>
                    </div>
                    <input id={inputId} type="range" min={spec.min} max={spec.max} step={spec.step} value={numericValue}
                      onChange={(event) => updateParam(spec.key, Number(event.target.value))} className="mt-3 w-full" aria-valuetext={formatHyperparameterValue(spec, numericValue)} />
                    <div className="mt-1 flex justify-between font-mono text-[9.5px] text-copy-muted"><span>{spec.min}</span><span>{spec.max}</span></div>
                    <p className="mt-2 text-[12px] leading-relaxed text-copy-muted">{spec.description}</p>
                  </div>
                );
              })}
            </div>

            {trainError && <InfoNotice tone="error" title="Training request failed">{trainError}</InfoNotice>}

            <div className="flex flex-wrap items-center gap-2.5 border-t border-white/[0.07] pt-5">
              <button type="submit" className="btn-accent" disabled={health.status !== 'online' || training}>
                {training ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
                {training ? 'Training…' : 'Train Model'}
              </button>
              <button type="button" className="btn-secondary" onClick={resetParameters}><RotateCcw className="h-4 w-4" aria-hidden="true" />Reset Parameters</button>
              <button type="button" className="btn-ghost ml-auto" onClick={() => navigate(`/comparison?model=${selectedId}`)}>View Results<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></button>
            </div>
            {health.status === 'unconfigured' && <p className="text-[11.5px] leading-relaxed text-copy-muted">Train Model is disabled in this frontend-only build. Reset Parameters and View Results still work.</p>}
            {health.status === 'offline' && <p className="text-[11.5px] leading-relaxed text-copy-muted">Train Model is disabled because the configured API endpoint is unreachable. Reset Parameters and View Results still work.</p>}
          </div>
        </form>

        <aside className="space-y-5 xl:col-span-5">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-2"><Server className="h-4 w-4 text-copy-secondary" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[13px] font-medium text-copy">Training run panel</h3></div>
              <StatusIndicator status={health.status} showLabel={false} />
            </div>
            <div className="p-5">
              {health.status === 'checking' && <LoadingState variant="form" />}
              {health.status === 'unconfigured' && (
                <div className="rounded-xl border border-dashed border-white/[0.11] px-4 py-6 text-center">
                  <Info className="mx-auto h-6 w-6 text-accent" strokeWidth={1.6} aria-hidden="true" />
                  <p className="mt-3 text-[13.5px] font-medium text-copy">No training service in this build</p>
                  <p className="mx-auto mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-copy-secondary">The laboratory is a configuration preview. Training is not simulated in the browser, and no metrics are created from these controls. Use the labelled DEMO DATA preview to explore the comparison dashboard.</p>
                  <button type="button" className="btn-secondary btn-sm mt-4" onClick={() => navigate('/comparison')}>Preview in Model Comparison<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></button>
                </div>
              )}
              {health.status === 'offline' && (
                <div className="rounded-xl border border-dashed border-white/[0.11] px-4 py-6 text-center">
                  <ServerOff className="mx-auto h-6 w-6 text-copy-muted" strokeWidth={1.6} aria-hidden="true" />
                  <p className="mt-3 text-[13.5px] font-medium text-copy">Training API unreachable</p>
                  <p className="mx-auto mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-copy-secondary">EnsembleLab does not simulate training in the browser. While the configured endpoint is unreachable, no model is fitted and no metrics are created.</p>
                  <div className="mx-auto mt-4 max-w-sm rounded-lg border border-white/[0.07] bg-ink/50 px-3 py-2 text-left font-mono text-[10.5px] leading-relaxed text-copy-muted"><span className="text-copy-secondary">VITE_API_BASE_URL</span><br />{API_BASE_URL}</div>
                  <button type="button" className="btn-secondary btn-sm mt-4" onClick={() => void health.refresh()}>Retry connection</button>
                </div>
              )}
              {health.status === 'online' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-[12.5px] text-copy"><span className="h-1.5 w-1.5 rounded-full bg-accent-success" aria-hidden="true" />Training endpoint available</span>
                    <span className="font-mono text-[10px] text-copy-muted">POST /models/train</span>
                  </div>
                  {registryError && <InfoNotice tone="warning">Model registry unavailable: {registryError}</InfoNotice>}
                  <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-ink/50">
                    <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2.5"><span className="tech-label">Request preview</span><span className="font-mono text-[10px] text-copy-muted">JSON</span></div>
                    <pre className="overflow-x-auto px-3.5 py-3 font-mono text-[11px] leading-relaxed text-copy-secondary">{payloadPreview}</pre>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
                    <div><p className="tech-label">Training status</p><p className="mt-1 text-[12.5px] text-copy">{trainedIds.has(selectedId) ? 'Model is trained' : 'Not trained yet'}</p></div>
                    <div className="text-right"><p className="tech-label">Evaluation status</p><p className={cn('mt-1 font-mono text-[11px]', trainedIds.has(selectedId) ? 'text-accent-success' : 'text-copy-muted')}>{trainedIds.has(selectedId) ? 'Metrics available' : 'Pending training'}</p></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {result && (
            <div className="panel overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
                <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent-success" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[13px] font-medium text-copy">{result.status === 'accepted' ? 'Training accepted' : 'Latest training result'}</h3></div>
                {result.version && <span className="chip">v{result.version}</span>}
              </div>
              <div className="space-y-4 p-5">
                <p className="text-[13px] leading-relaxed text-copy-secondary">{result.message}</p>
                <div className="flex items-center gap-2 font-mono text-[10px] text-copy-muted"><Clock className="h-3 w-3" aria-hidden="true" />{formatTimestamp(result.trainedAt ?? new Date().toISOString())}</div>
                {result.status === 'accepted' && <InfoNotice tone="neutral">The configured API accepted the job. Metrics will appear in Model Comparison when the API reports them.</InfoNotice>}
                {result.metrics && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {[
                      ['Accuracy', formatPercent(result.metrics.accuracy)],
                      ['Precision', formatMetric(result.metrics.precision)],
                      ['Recall', formatMetric(result.metrics.recall)],
                      ['F1-score', formatMetric(result.metrics.f1)],
                      ['ROC-AUC', formatMetric(result.metrics.rocAuc)],
                      ['Train time', `${result.metrics.trainingTime.toFixed(3)} s`],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-lg border border-white/[0.07] bg-ink/45 px-3 py-2.5"><p className="tech-label">{label}</p><p className="mt-1 font-mono text-[14px] text-copy">{value}</p></div>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-secondary btn-sm" onClick={() => navigate(`/comparison?model=${selectedId}`)}>Open comparison<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></button>
                  {health.status === 'online' && <button type="button" className="btn-ghost btn-sm" onClick={() => void loadRegistry()}>Refresh registry</button>}
                </div>
                <p className="border-t border-white/[0.06] pt-3.5 font-mono text-[10px] leading-relaxed text-copy-muted">Selected configuration · {selected.hyperparameters.map((spec) => `${formatParamLabel(spec.label)}=${formatHyperparameterValue(spec, selectedParams[spec.key])}`).join('  ')}</p>
              </div>
            </div>
          )}

          <InfoNotice tone="neutral" title="What happens when you train?">
            Training is never simulated or invented in the browser. This repository is frontend-only and includes no backend, so <strong className="font-semibold text-copy-secondary">Train Model</strong> stays disabled unless an optional API endpoint is configured at build time. Use the labelled <strong className="font-semibold text-copy-secondary">DEMO DATA</strong> preview in Model Comparison to explore evaluation charts.
          </InfoNotice>
        </aside>
      </div>
      <PageFooter />
    </PageContainer>
  );
}
