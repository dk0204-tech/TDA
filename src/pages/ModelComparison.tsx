import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  FlaskConical,
  Info,
  RefreshCw,
  ServerOff,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { PageFooter } from '../components/layout/PageFooter';
import { SectionHeader } from '../components/common/SectionHeader';
import { EmptyState } from '../components/common/EmptyState';
import { InfoNotice } from '../components/common/InfoNotice';
import { LoadingState } from '../components/common/LoadingState';
import { MetricCard } from '../components/common/MetricCard';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { ComparisonTable, type SortDirection, type SortKey } from '../components/comparison/ComparisonTable';
import { AccuracyChart, F1Chart, PrecisionRecallChart, TrainingTimeChart } from '../components/comparison/MetricCharts';
import { ROCChart } from '../components/comparison/ROCChart';
import { RadarComparisonChart } from '../components/comparison/RadarComparisonChart';
import { ConfusionMatrix } from '../components/comparison/ConfusionMatrix';
import { ChartPanel } from '../components/comparison/chartTheme';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';
import { getModelName, MODEL_IDS } from '../data/models';
import { METRIC_DEFINITIONS } from '../lib/metrics';
import { formatDuration, formatMetric, formatPercent } from '../lib/utils';
import {
  DEMO_DATA_AVAILABLE,
  fetchMetrics,
  getDemoMetricsPayload,
  getErrorMessage,
} from '../services/api';
import type { MetricsPayload, ModelMetrics } from '../types/metrics';
import type { ModelId } from '../types/model';

export default function ModelComparison() {
  const health = useHealth();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get('model');

  const [payload, setPayload] = useState<MetricsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>('accuracy');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const loadLive = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMetrics();
      setPayload(data);
      setSelectedIds((current) => {
        const available = new Set(data.models.map((model) => model.modelId));
        const kept = [...current].filter((id) => available.has(id));
        return kept.length ? new Set(kept) : available;
      });
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (health.status === 'online') {
      void loadLive();
    } else if (health.status === 'offline') {
      setLoading(false);
      setPayload((current) => (current?.source === 'demo' ? current : null));
    }
  }, [health.status, loadLive]);

  const enableDemo = () => {
    if (!DEMO_DATA_AVAILABLE) return;
    setPayload(getDemoMetricsPayload());
    setError(null);
    setSelectedIds(new Set(MODEL_IDS));
    notify('DEMO DATA preview enabled. Every value is illustrative, not experimental.', 'info');
  };

  const exitDemo = () => {
    setPayload(null);
    if (health.status === 'online') void loadLive();
  };

  const models = useMemo(() => payload?.models ?? [], [payload]);
  const selectedModels = useMemo(() => models.filter((model) => selectedIds.has(model.modelId)), [models, selectedIds]);
  const isDemo = payload?.source === 'demo';

  const toggleModel = (id: ModelId) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    setSelectedIds((current) => {
      const available = models.map((model) => model.modelId);
      const allSelected = available.length > 0 && available.every((id) => current.has(id));
      return allSelected ? new Set() : new Set(available);
    });
  };

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection(key === 'name' || key === 'category' ? 'asc' : 'desc');
    }
  };

  const highest = (key: 'rocAuc' | 'recall') =>
    models.length
      ? models.reduce((best, model) => (model[key] > best[key] ? model : best), models[0])
      : null;
  const fastest = models.length
    ? models.reduce((best, model) => (model.trainingTime < best.trainingTime ? model : best), models[0])
    : null;
  const bestAuc: ModelMetrics | null = highest('rocAuc');
  const bestRecall: ModelMetrics | null = highest('recall');

  const showEmpty = !loading && !isDemo && models.length === 0;
  const showData = models.length > 0;

  return (
    <PageContainer>
      <SectionHeader
        eyebrow="Experiments · Model Comparison"
        title="Evidence, not just leaderboard numbers"
        description="Compare five classifiers on the same held-out split. Sort the metrics, build your own comparison set, inspect ROC curves and read the confusion matrices behind each score."
        actions={
          <>
            {isDemo ? (
              <button type="button" className="btn-secondary btn-sm" onClick={exitDemo}><ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />Exit demo preview</button>
            ) : (
              <button type="button" className="btn-secondary btn-sm" onClick={() => (health.status === 'online' ? void loadLive() : void health.refresh())} disabled={loading}>
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />Refresh metrics
              </button>
            )}
            <span className="inline-flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3"><StatusIndicator status={health.status} /></span>
          </>
        }
      />

      {isDemo && (
        <InfoNotice className="mt-6" tone="warning" icon={<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="DEMO DATA — illustrative values only">
          Every metric, confusion matrix and ROC curve on this page is synthetic sample data generated in the browser for interface preview. These are <strong className="font-semibold">not experimental findings</strong> from this project. Connect the FastAPI backend and load live data before drawing any conclusion.
        </InfoNotice>
      )}

      {!isDemo && showData && (
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-[12px] text-copy-secondary">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-success"><span className="h-1.5 w-1.5 rounded-full bg-accent-success" aria-hidden="true" />Live backend data</span>
          <span className="font-mono text-[10px] text-copy-muted">GET /models/metrics</span>
          <span className="ml-auto">Source: connected FastAPI service · interface returned {models.length} evaluated model{models.length === 1 ? '' : 's'}</span>
        </div>
      )}

      {error && !isDemo && (
        <InfoNotice className="mt-6" tone="error" icon={<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="Could not load live metrics">
          {error}
        </InfoNotice>
      )}

      {loading && !showData && (
        <div className="mt-8 space-y-5">
          <LoadingState variant="cards" count={4} label="Loading evaluation metrics" />
          <LoadingState variant="table" label="Loading model comparison table" />
        </div>
      )}

      {showEmpty && (
        <EmptyState
          className="mt-8"
          tone={health.status === 'offline' ? 'warning' : 'default'}
          icon={health.status === 'offline' ? <ServerOff className="h-5 w-5" aria-hidden="true" /> : <BarChart3 className="h-5 w-5" aria-hidden="true" />}
          title={health.status === 'offline' ? 'The evaluation backend is not connected' : error ? 'Live evaluation metrics are unavailable' : 'No evaluated models yet'}
          description={
            health.status === 'offline'
              ? 'Model Comparison shows only real results returned by the FastAPI service. It does not invent scores when the backend is offline. Start the service, train models in the Model Laboratory, then reconnect.'
              : error
                ? 'The service is reachable, but the metrics request failed. Check the endpoint, then try again.'
                : 'The backend is online, but /models/metrics returned no evaluated models. Train at least one classifier in the Model Laboratory and return here.'
          }
          action={
            <>
              <button type="button" className="btn-secondary btn-sm" onClick={() => void health.refresh()}><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />Re-check backend</button>
              <Link to="/laboratory" className="btn-primary btn-sm"><FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />Open Model Laboratory</Link>
              {DEMO_DATA_AVAILABLE && health.status !== 'online' && (
                <button type="button" className="btn-secondary btn-sm" onClick={enableDemo}><Info className="h-3.5 w-3.5 text-accent-warning" aria-hidden="true" />Preview with DEMO DATA</button>
              )}
            </>
          }
        />
      )}

      {DEMO_DATA_AVAILABLE && !isDemo && !showData && !loading && health.status === 'online' && !error && (
        <div className="mt-4 flex justify-center"><button type="button" className="link-quiet text-xs" onClick={enableDemo}>Preview the interface with DEMO DATA instead</button></div>
      )}

      {showData && (
        <div className="mt-7 space-y-8">
          <section aria-label="Descriptive summary">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard compact label="Models evaluated" value={models.length} hint={isDemo ? 'DEMO DATA · illustrative count' : 'Reported by GET /models/metrics'} icon={<BarChart3 className="h-4 w-4" />} />
              <MetricCard compact label="Top ROC-AUC" value={bestAuc ? getModelName(bestAuc.modelId) : '—'} hint={bestAuc ? `${formatMetric(bestAuc.rocAuc)} · descriptive only` : undefined} accent="accent" />
              <MetricCard compact label="Highest recall" value={bestRecall ? getModelName(bestRecall.modelId) : '—'} hint={bestRecall ? `${formatPercent(bestRecall.recall)} · descriptive only` : undefined} accent="cyan" />
              <MetricCard compact label="Fastest training" value={fastest ? getModelName(fastest.modelId) : '—'} hint={fastest ? `${formatDuration(fastest.trainingTime)} · descriptive only` : undefined} accent="success" />
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-copy-muted">These tags describe single metrics. They are not an automatic model-selection rule; see <Link to="/methodology" className="text-copy-secondary underline decoration-white/20 underline-offset-2 hover:text-copy">Methodology</Link> for the multi-criteria decision process.</p>
          </section>

          <ComparisonTable
            models={models}
            selectedIds={selectedIds}
            onToggle={toggleModel}
            onSelectAll={selectAll}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            focusId={focusId}
          />

          <section aria-labelledby="charts-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="eyebrow"><span className="h-px w-5 bg-accent/70" aria-hidden="true" />Visual analysis</div>
                <h2 id="charts-heading" className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-copy">Metric by metric</h2>
              </div>
              <p className="text-[12px] text-copy-secondary">Showing <span className="font-mono text-copy">{selectedModels.length}</span> of {models.length} models in the charts. {isDemo && <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent-warning">· DEMO DATA</span>}</p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <ChartPanel title="Accuracy comparison" description="Overall proportion of correct predictions on the held-out test split." badge={isDemo ? 'DEMO' : undefined}><AccuracyChart models={selectedModels} /></ChartPanel>
              <ChartPanel title="Precision vs recall" description="Positive class: malignant. The trade-off matters more than either number alone." badge={isDemo ? 'DEMO' : undefined}><PrecisionRecallChart models={selectedModels} /></ChartPanel>
              <ChartPanel title="F1-score comparison" description="Harmonic mean of precision and recall, shown on a truncated 0.5–1.0 axis." badge={isDemo ? 'DEMO' : undefined}><F1Chart models={selectedModels} /></ChartPanel>
              <ChartPanel title="Training time" description="Wall-clock fit time reported for this run. Compare only within the same hardware and setup." badge={isDemo ? 'DEMO' : undefined}><TrainingTimeChart models={selectedModels} /></ChartPanel>
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-12">
              <ChartPanel className="xl:col-span-7" title="ROC curves" description="True positive rate against false positive rate across every decision threshold. The dashed diagonal is random guessing." badge={isDemo ? 'DEMO' : undefined}><ROCChart models={selectedModels} /></ChartPanel>
              <ChartPanel className="xl:col-span-5" title="Multi-metric profile" description="Selected classifiers across five metrics. Axes start at 0.5 to make differences visible." badge={isDemo ? 'DEMO' : undefined}><RadarComparisonChart models={selectedModels} /></ChartPanel>
            </div>
          </section>

          <section aria-labelledby="confusion-heading">
            <div className="mb-4">
              <div className="eyebrow"><span className="h-px w-5 bg-accent-error/70" aria-hidden="true" />Error anatomy</div>
              <h2 id="confusion-heading" className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-copy">Confusion matrices</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-copy-secondary">Each cell counts test samples. Rows are the actual diagnosis, columns are the model’s prediction. Positive class is malignant{isDemo ? ' — DEMO DATA' : ''}.</p>
            </div>
            <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {models.map((model) => <ConfusionMatrix key={model.modelId} metrics={model} />)}
            </div>
          </section>

          <section aria-labelledby="interpretation-heading">
            <div className="mb-4">
              <div className="eyebrow"><span className="h-px w-5 bg-accent-cyan/70" aria-hidden="true" />Reading the numbers</div>
              <h2 id="interpretation-heading" className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-copy">What each metric means</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {METRIC_DEFINITIONS.map((metric) => (
                <article key={metric.key} className="panel p-5">
                  <div className="flex items-center justify-between gap-2"><h3 className="text-[14px] font-semibold text-copy">{metric.name}</h3><span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">{metric.short}</span></div>
                  <p className="mt-2.5 text-[13px] leading-[1.7] text-copy-secondary">{metric.description}</p>
                  <p className="mt-3.5 border-t border-white/[0.06] pt-3 text-[12px] leading-relaxed text-copy-muted">{metric.caution}</p>
                </article>
              ))}
            </div>

            <div className="mt-4 grid gap-4 rounded-panel border border-accent-warning/20 bg-accent-warning/[0.035] p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-accent-warning" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[15px] font-semibold text-copy">Why accuracy alone can mislead</h3></div>
                <p className="mt-2.5 max-w-3xl text-[13px] leading-[1.75] text-copy-secondary">
                  In this dataset about 62.7% of samples are benign. A classifier that always predicts “benign” would score roughly 63% accuracy while identifying zero malignant tumours. Accuracy hides that failure. Recall exposes missed positives, precision exposes false alarms, and the confusion matrix shows both. In an imbalanced or cost-sensitive setting, a model with slightly lower accuracy but higher recall may be the better choice.
                </p>
              </div>
              <div className="lg:col-span-4">
                <div className="rounded-xl border border-white/[0.08] bg-ink/45 p-4 font-mono text-[12px] leading-relaxed text-copy-secondary">
                  <p><span className="text-copy">Recall</span> = TP / (TP + FN)</p>
                  <p className="mt-1.5"><span className="text-copy">Precision</span> = TP / (TP + FP)</p>
                  <p className="mt-1.5"><span className="text-copy">F1</span> = 2PR / (P + R)</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      <PageFooter />
    </PageContainer>
  );
}
