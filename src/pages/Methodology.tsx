import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  CircleDashed,
  Clock,
  Database,
  FlaskConical,
  Info,
  ListChecks,
  ServerOff,
  ShieldAlert,
  Target,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { PageFooter } from '../components/layout/PageFooter';
import { SectionHeader } from '../components/common/SectionHeader';
import { InfoNotice } from '../components/common/InfoNotice';
import { LoadingState } from '../components/common/LoadingState';
import { useHealth } from '../context/HealthContext';
import { getModelName } from '../data/models';
import { METRIC_DEFINITIONS } from '../lib/metrics';
import { formatMetric, formatPercent } from '../lib/utils';
import { fetchMetrics, getErrorMessage } from '../services/api';
import type { MetricsPayload } from '../types/metrics';

const PREPROCESSING = [
  { index: '01', title: 'Missing value inspection', body: 'Check every column for missing or non-finite values before splitting. The WDBC dataset has no missing entries, so no imputation should be required; an evaluation pipeline should still validate this explicitly.' },
  { index: '02', title: 'Feature validation', body: 'Confirm the 30 expected numeric columns, their order and their ranges. The Prediction Studio mirrors the accepted ranges and blocks out-of-range values before sending a request.' },
  { index: '03', title: 'Train–test split', body: 'Hold out 20% of observations for final evaluation and keep it untouched during model fitting and hyperparameter search. With 569 rows this gives 455 training and 114 test observations.' },
  { index: '04', title: 'Stratification', body: 'Stratify the split on the target so both parts preserve the malignant/benign ratio (37.3% / 62.7%). This prevents an accidental class imbalance between training and test data.' },
  { index: '05', title: 'Scaling considerations', body: 'Tree splits depend on feature order, not distance, so scaling is not required for these five models. If a pipeline adds scaling, fit it on the training fold only. Record whether scaling was applied.' },
  { index: '06', title: 'Leakage prevention', body: 'Fit any preprocessing inside each cross-validation fold. Never use test statistics, test-driven feature selection or resampled test data. Out-of-bag scores, when reported, must come from training bootstrap samples only.' },
];

const SELECTION_CRITERIA = [
  { title: 'Generalisation performance', body: 'Prefer models that hold up on unseen data and across folds, not only on one split. Inspect the gap between training and validation scores.' },
  { title: 'Recall for malignant cases', body: 'A false negative is a missed malignant case. Recall on the malignant class carries real weight in this dataset, even though the application is only educational.' },
  { title: 'ROC-AUC', body: 'Summarises ranking quality across all thresholds. It is threshold-independent and useful when comparing models before choosing an operating point.' },
  { title: 'Precision–recall trade-off', body: 'Higher recall usually lowers precision. The acceptable balance depends on the relative cost of false positives and false negatives, not on a single leaderboard rank.' },
  { title: 'Stability', body: 'Check variation across cross-validation folds and across random seeds. A model that swings by several points is harder to trust than a slightly lower but steady one.' },
  { title: 'Computational efficiency', body: 'Training time, prediction latency and memory matter for deployment. A small gain in F1 may not justify a large increase in cost.' },
];

export default function Methodology() {
  const health = useHealth();
  const [payload, setPayload] = useState<MetricsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMetrics();
      setPayload(data);
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (health.status === 'online') {
      void load();
    } else if (health.status === 'offline' || health.status === 'unconfigured') {
      setLoading(false);
      setError(null);
      setPayload((current) => (current?.source === 'demo' ? current : null));
    }
  }, [health.status, load]);

  const models = payload?.models ?? [];
  const selectedModel = payload?.selectedModel;
  const selectedMetrics = models.find((model) => model.modelId === selectedModel);
  const selectedName = selectedModel ? (selectedMetrics ? getModelName(selectedMetrics.modelId) : getModelName(selectedModel)) : null;

  return (
    <PageContainer>
      <SectionHeader
        as="h1"
        eyebrow="Research · Methodology"
        title="A reproducible path from data to a model choice"
        description="This page documents the scientific protocol EnsembleLab is built around: the dataset, the preprocessing rules, the evaluation design and the reasoning used to select a final classifier."
        size="lg"
      />

      <InfoNotice className="mt-6" tone="accent" icon={<Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="Who runs the experiment?">
        This repository is a frontend-only educational build and includes no backend. The pages describe a reproducible protocol, but the browser does not load the dataset, fit models or compute experimental metrics. Model Comparison shows evaluation charts only as clearly labelled DEMO DATA. If an optional API endpoint is configured at build time, values are read from it and marked as API-reported; nothing is estimated in the browser.
      </InfoNotice>

      <div className="mt-10 space-y-14">
        <section aria-labelledby="dataset-heading">
          <div className="eyebrow"><span className="h-px w-5 bg-accent/70" aria-hidden="true" />01 · Dataset</div>
          <h2 id="dataset-heading" className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-copy sm:text-[30px]">Breast Cancer Wisconsin Diagnostic</h2>
          <p className="mt-3 max-w-3xl text-sm leading-[1.8] text-copy-secondary">
            The dataset contains digitised images of fine-needle aspirates from breast masses. Thirty numeric features describe the cell nuclei, and each observation is labelled malignant or benign. It is distributed with Scikit-learn and is loaded with <code className="font-mono text-copy">sklearn.datasets.load_breast_cancer()</code>.
          </p>

          <div className="mt-6 grid gap-4 lg:grid-cols-12">
            <div className="panel overflow-hidden lg:col-span-7">
              <div className="flex items-center gap-2 border-b border-white/[0.07] px-5 py-3.5"><Database className="h-4 w-4 text-accent" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[13px] font-medium text-copy">Dataset specification</h3></div>
              <dl className="divide-y divide-white/[0.055]">
                {[
                  ['Observations', '569'],
                  ['Numerical features', '30 — 10 measurements × mean, standard error and worst value'],
                  ['Task', 'Binary classification'],
                  ['Target classes', 'Malignant (0) · Benign (1) in Scikit-learn'],
                  ['Positive class for metrics', 'Malignant'],
                  ['Source', 'Scikit-learn · Breast Cancer Wisconsin Diagnostic'],
                  ['Suggested citation', 'Street, Wolberg & Mangasarian (1993), UCI Machine Learning Repository'],
                ].map(([label, value]) => (
                  <div key={label} className="grid gap-1 px-5 py-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4"><dt className="tech-label pt-0.5">{label}</dt><dd className="text-[13px] leading-relaxed text-copy">{value}</dd></div>
                ))}
              </dl>
            </div>

            <div className="panel p-5 lg:col-span-5">
              <h3 className="text-[13px] font-medium text-copy">Class distribution</h3>
              <p className="mt-1 text-[12px] text-copy-secondary">Imbalance ratio ≈ 1 : 1.68 (malignant : benign).</p>
              <div className="mt-5 space-y-4">
                {[
                  { label: 'Benign', count: 357, pct: 62.7, color: '#34D399' },
                  { label: 'Malignant', count: 212, pct: 37.3, color: '#FB7185' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between gap-3 text-[12.5px]"><span className="flex items-center gap-2 text-copy"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />{item.label}</span><span className="font-mono text-copy-secondary">{item.count} · {item.pct}%</span></div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full" style={{ width: `${item.pct}%`, backgroundColor: item.color }} /></div>
                  </div>
                ))}
              </div>
              <p className="mt-5 border-t border-white/[0.07] pt-4 text-[12px] leading-relaxed text-copy-muted">A majority-class baseline that always predicts benign would reach about 62.7% accuracy. This is why accuracy is interpreted together with recall, precision, F1 and the confusion matrix.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="preprocessing-heading">
          <div className="eyebrow"><span className="h-px w-5 bg-accent-cyan/70" aria-hidden="true" />02 · Data preprocessing</div>
          <h2 id="preprocessing-heading" className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-copy sm:text-[30px]">Rules that protect the test set</h2>
          <p className="mt-3 max-w-3xl text-sm leading-[1.8] text-copy-secondary">Preprocessing is part of the model pipeline, not an afterthought. Each step is deterministic and recorded so the experiment can be repeated.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {PREPROCESSING.map((step) => (
              <article key={step.index} className="panel p-5">
                <span className="font-mono text-[10px] tracking-[0.16em] text-accent-cyan">{step.index}</span>
                <h3 className="mt-3 text-[14px] font-semibold tracking-[-0.01em] text-copy">{step.title}</h3>
                <p className="mt-2 text-[13px] leading-[1.7] text-copy-secondary">{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="setup-heading">
          <div className="eyebrow"><span className="h-px w-5 bg-accent-warning/70" aria-hidden="true" />03 · Experimental setup</div>
          <h2 id="setup-heading" className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-copy sm:text-[30px]">One split, shared by every classifier</h2>
          <p className="mt-3 max-w-3xl text-sm leading-[1.8] text-copy-secondary">All five algorithms are fitted and evaluated on the same partition, so differences in the comparison reflect the algorithms rather than different data.</p>
          <div className="mt-6 grid gap-4 lg:grid-cols-12">
            <div className="panel overflow-hidden lg:col-span-7">
              <div className="flex items-center gap-2 border-b border-white/[0.07] px-5 py-3.5"><FlaskConical className="h-4 w-4 text-accent-warning" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[13px] font-medium text-copy">Protocol parameters</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-[13px]">
                  <caption className="sr-only">Experimental setup values</caption>
                  <thead><tr className="border-b border-white/[0.07] bg-white/[0.02]"><th scope="col" className="px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Parameter</th><th scope="col" className="px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Value</th><th scope="col" className="px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Notes</th></tr></thead>
                  <tbody className="divide-y divide-white/[0.055]">
                    {[
                      ['Training set size', '455', '80% of 569, stratified'],
                      ['Test set size', '114', '20% held out, never used for fitting'],
                      ['Random seed', '42', 'Controls the split and stochastic estimators'],
                      ['Cross-validation', 'Stratified 5-fold', 'Run on the training partition only'],
                      ['Hyperparameter search', 'Grid / defined search space', 'Defined per model in the experiment protocol'],
                      ['Probability threshold', '0.50 by default', 'ROC curves additionally sweep all thresholds'],
                    ].map(([parameter, value, notes]) => <tr key={parameter}><th scope="row" className="px-5 py-3 text-left font-medium text-copy">{parameter}</th><td className="px-5 py-3 font-mono text-copy-secondary">{value}</td><td className="px-5 py-3 text-copy-secondary">{notes}</td></tr>)}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="space-y-4 lg:col-span-5">
              <div className="panel p-5">
                <h3 className="text-[13px] font-medium text-copy">Why these five models?</h3>
                <p className="mt-2.5 text-[13px] leading-[1.75] text-copy-secondary">The set is a controlled progression: one unmodified tree, two bagging ensembles that add randomness in different ways, and two boosting ensembles that add learners sequentially. Comparing them isolates the effect of the ensemble strategy rather than confounding it with unrelated model families.</p>
              </div>
              <div className="panel p-5">
                <h3 className="text-[13px] font-medium text-copy">Reproducibility checklist</h3>
                <ul className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-copy-secondary">
                  {['Fix the random seed and log it.', 'Record library versions and hyperparameters for each trained model.', 'Save the exact train/test indices or regenerate them from the same seed.', 'Report metrics on the held-out test set once, after model selection.'].map((item) => <li key={item} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-success" aria-hidden="true" />{item}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="evaluation-heading">
          <div className="eyebrow"><span className="h-px w-5 bg-accent-error/70" aria-hidden="true" />04 · Model evaluation</div>
          <h2 id="evaluation-heading" className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-copy sm:text-[30px]">Six views of the same test set</h2>
          <p className="mt-3 max-w-3xl text-sm leading-[1.8] text-copy-secondary">No single number describes a classifier. Each metric answers a different question, and the confusion matrix shows the errors behind the score.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {METRIC_DEFINITIONS.map((metric) => (
              <article key={metric.key} className="panel p-5">
                <div className="flex items-center justify-between gap-2"><h3 className="text-[14px] font-semibold text-copy">{metric.name}</h3><span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">{metric.short}</span></div>
                <p className="mt-2.5 text-[13px] leading-[1.7] text-copy-secondary">{metric.description}</p>
                <p className="mt-3.5 border-t border-white/[0.06] pt-3 text-[12px] leading-relaxed text-copy-muted">{metric.caution}</p>
              </article>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5 text-[12.5px] text-copy-secondary">
            <span>Metric formulas and interpretation are shown in the comparison dashboard.</span>
            <Link to="/comparison" className="link-quiet text-copy">Open Model Comparison<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
          </div>
        </section>

        <section aria-labelledby="selection-heading">
          <div className="eyebrow"><span className="h-px w-5 bg-accent-success/70" aria-hidden="true" />05 · Model selection</div>
          <h2 id="selection-heading" className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-copy sm:text-[30px]">Choose with judgement, not a single sort</h2>
          <p className="mt-3 max-w-3xl text-sm leading-[1.8] text-copy-secondary">The final classifier is chosen from several criteria. Accuracy is one input, not the decision rule. A model that scores slightly lower overall may be preferable if it misses fewer malignant cases or is far more stable.</p>

          <div className="mt-6 grid gap-4 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {SELECTION_CRITERIA.map((criterion) => (
                <article key={criterion.title} className="panel p-4.5 p-5">
                  <h3 className="text-[13.5px] font-semibold text-copy">{criterion.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-[1.7] text-copy-secondary">{criterion.body}</p>
                </article>
              ))}
            </div>

            <div className="lg:col-span-5">
              <div className="space-y-4 lg:sticky lg:top-24">
                <InfoNotice tone="warning" icon={<ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="Do not select by accuracy alone">
                  The highest-accuracy model is not automatically the best choice. Selection must weigh recall on the malignant class, ROC-AUC, the precision–recall balance, fold-to-fold stability and computational cost.
                </InfoNotice>

                <div className="panel overflow-hidden" aria-live="polite">
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5">
                    <div className="flex items-center gap-2"><Target className="h-4 w-4 text-accent-success" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[13px] font-medium text-copy">Selected model</h3></div>
                    <span className="chip">{health.status === 'unconfigured' ? 'not configured' : 'API-reported'}</span>
                  </div>
                  <div className="p-5">
                    {loading && <LoadingState variant="form" />}
                    {!loading && health.status === 'unconfigured' && (
                      <div className="rounded-xl border border-dashed border-white/[0.11] px-4 py-6 text-center">
                        <Info className="mx-auto h-6 w-6 text-accent" strokeWidth={1.6} aria-hidden="true" />
                        <p className="mt-3 text-[13.5px] font-medium text-copy">No experimental selection available</p>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-copy-secondary">This frontend-only build does not evaluate models or choose a final classifier. The criteria on this page describe the decision process; preview the comparison interface with clearly labelled DEMO DATA.</p>
                        <Link to="/comparison" className="btn-secondary btn-sm mt-4">Open comparison<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                      </div>
                    )}
                    {!loading && health.status === 'offline' && (
                      <div className="rounded-xl border border-dashed border-white/[0.11] px-4 py-6 text-center">
                        <ServerOff className="mx-auto h-6 w-6 text-copy-muted" strokeWidth={1.6} aria-hidden="true" />
                        <p className="mt-3 text-[13.5px] font-medium text-copy">No verified selection available</p>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-copy-secondary">The configured API is offline. The selected model and its justification will appear here once the evaluation API reports them. This page does not choose a winner on its own.</p>
                        <Link to="/comparison" className="btn-secondary btn-sm mt-4">Open comparison<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                      </div>
                    )}
                    {!loading && health.status === 'online' && error && <InfoNotice tone="error" title="Could not load the selection">{error}</InfoNotice>}
                    {!loading && health.status === 'online' && !error && !selectedName && (
                      <div className="rounded-xl border border-dashed border-white/[0.11] px-4 py-6 text-center">
                        <CircleDashed className="mx-auto h-6 w-6 text-copy-muted" strokeWidth={1.6} aria-hidden="true" />
                        <p className="mt-3 text-[13.5px] font-medium text-copy">No model has been selected yet</p>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-copy-secondary">The API returned {models.length ? `${models.length} evaluated model${models.length === 1 ? '' : 's'}` : 'no evaluated models'}, but did not report <code className="font-mono text-copy-secondary">selected_model</code> or a selection justification. Add the selection step to the evaluation API to populate this area.</p>
                        <Link to="/laboratory" className="btn-secondary btn-sm mt-4"><FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />Open Model Laboratory</Link>
                      </div>
                    )}
                    {!loading && health.status === 'online' && !error && selectedName && (
                      <div>
                        <p className="tech-label">Experimentally selected classifier</p>
                        <p className="mt-2 text-xl font-semibold tracking-[-0.025em] text-copy">{selectedName}</p>
                        {selectedMetrics && (
                          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
                            {[
                              ['Accuracy', formatPercent(selectedMetrics.accuracy)],
                              ['Recall', formatPercent(selectedMetrics.recall)],
                              ['ROC-AUC', formatMetric(selectedMetrics.rocAuc)],
                              ['Training time', `${selectedMetrics.trainingTime.toFixed(3)} s`],
                            ].map(([label, value]) => <div key={label} className="rounded-lg border border-white/[0.07] bg-ink/45 px-3 py-2"><p className="tech-label">{label}</p><p className="mt-1 font-mono text-[12.5px] text-copy">{value}</p></div>)}
                          </div>
                        )}
                        <div className="mt-4 rounded-xl border border-accent-success/20 bg-accent-success/[0.04] p-4">
                          <p className="tech-label text-accent-success">Verified justification</p>
                          <p className="mt-2 text-[13px] leading-[1.75] text-copy-secondary">
                            {payload?.selectionJustification
                              ? payload.selectionJustification
                              : 'The API reported this selected model without a written justification. Add selection_justification to GET /models/metrics to display the experimental reasoning here.'}
                          </p>
                        </div>
                        <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-copy-muted"><BarChart3 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />Values are read directly from GET /models/metrics. The frontend does not compute a ranking or replace the API selection.</p>
                        <Link to={`/comparison?model=${selectedModel}`} className="link-quiet mt-3 text-copy">Inspect the full comparison<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                      </div>
                    )}
                  </div>
                </div>

                <div className="panel p-5">
                  <div className="flex items-center gap-2"><ListChecks className="h-4 w-4 text-copy-secondary" strokeWidth={1.8} aria-hidden="true" /><h3 className="text-[13px] font-medium text-copy">Decision record fields</h3></div>
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-copy-secondary">For a complete record in API mode, the evaluation API should return <code className="font-mono text-copy">selected_model</code> and <code className="font-mono text-copy">selection_justification</code> with the metrics response, covering the criteria on the left.</p>
                  <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-copy-muted"><Clock className="h-3 w-3" aria-hidden="true" />Last health check: {health.lastChecked ? health.lastChecked.toLocaleTimeString() : 'pending'}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <PageFooter />
    </PageContainer>
  );
}
