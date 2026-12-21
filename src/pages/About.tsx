import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Github,
  Info,
  Layers,
  RotateCcw,
  Save,
  ShieldAlert,
  User,
} from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { PageFooter } from '../components/layout/PageFooter';
import { SectionHeader } from '../components/common/SectionHeader';
import { InfoNotice } from '../components/common/InfoNotice';
import { useToast } from '../context/ToastContext';
import { APP_VERSION, GITHUB_PROFILE_URL, GITHUB_URL, PROJECT } from '../data/project';

interface AuthorDetails {
  author: string;
  institution: string;
  course: string;
  contact: string;
}

const STORAGE_KEY = 'ensemblelab-author-details-v2';
const DEFAULTS: AuthorDetails = {
  author: PROJECT.developer,
  institution: PROJECT.organization,
  course: '[Course or supervisor]',
  contact: '[Email or website]',
};

function loadDetails(): AuthorDetails {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULTS;
    const record = parsed as Record<string, unknown>;
    return {
      author: typeof record.author === 'string' ? record.author : DEFAULTS.author,
      institution: typeof record.institution === 'string' ? record.institution : DEFAULTS.institution,
      course: typeof record.course === 'string' ? record.course : DEFAULTS.course,
      contact: typeof record.contact === 'string' ? record.contact : DEFAULTS.contact,
    };
  } catch {
    return DEFAULTS;
  }
}

const TECHNOLOGY = [
  { name: 'React', role: 'Component-based educational interface' },
  { name: 'TypeScript', role: 'Strict typing for models, metrics and payloads' },
  { name: 'Vite', role: 'Development server and production build' },
  { name: 'Tailwind CSS', role: 'Design tokens and responsive layout system' },
  { name: 'Framer Motion', role: 'Page transitions and restrained interface motion' },
  { name: 'Recharts', role: 'Interactive evaluation charts' },
  { name: 'React Router', role: 'Client-side routing with Vercel SPA fallback' },
  { name: 'Lucide React', role: 'Consistent interface iconography' },
  { name: 'Native Fetch API', role: 'Optional client for explicitly configured API endpoints' },
  { name: 'Vercel', role: 'Static hosting and deployment platform' },
];

export default function About() {
  const { notify } = useToast();
  const [details, setDetails] = useState<AuthorDetails>(loadDetails);
  const [saved, setSaved] = useState(false);

  const update = (key: keyof AuthorDetails, value: string) => {
    setDetails((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(details));
      setSaved(true);
      notify('Project details saved in this browser.', 'success');
    } catch {
      notify('This browser blocked local storage. The details could not be saved.', 'error');
    }
  };

  const reset = () => {
    setDetails(DEFAULTS);
    setSaved(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be unavailable in privacy modes; resetting the form still works.
    }
    notify('Project details reset to the project defaults.', 'info');
  };

  return (
    <PageContainer>
      <SectionHeader
        as="h1"
        eyebrow="Research · About"
        title="About EnsembleLab"
        description="An educational machine learning platform from TDA, developed by Puneeth Ram, built to explore decision trees, bagging and boosting."
        size="lg"
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-12">
        <section className="panel relative overflow-hidden p-6 sm:p-8 lg:col-span-7">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/[0.08] blur-3xl" aria-hidden="true" />
          <div className="relative">
            <div className="eyebrow"><span className="h-px w-5 bg-accent/70" aria-hidden="true" />Project objective</div>
            <h2 className="mt-4 max-w-xl text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] text-copy sm:text-[32px]">
              To understand and experimentally compare individual decision trees and ensemble learning techniques.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-[1.8] text-copy-secondary">
              EnsembleLab treats the subject as a research question rather than a leaderboard. It asks how a single tree represents a decision boundary, what changes when many trees are combined, and how the evidence should be read when choosing a model.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                ['Understand', 'Derive and explain the mechanics of trees, bagging and boosting.'],
                ['Evaluate', 'Compare five classifiers on one stratified held-out split.'],
                ['Justify', 'Select a model with explicit criteria, not a single score.'],
              ].map(([title, body]) => (
                <div key={title} className="rounded-xl border border-white/[0.07] bg-ink/40 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">{title}</p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-copy-secondary">{body}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={GITHUB_URL} target="_blank" rel="noreferrer noopener" className="btn-secondary btn-sm"><Github className="h-3.5 w-3.5" aria-hidden="true" />GitHub repository<ArrowUpRight className="h-3 w-3 text-copy-muted" aria-hidden="true" /></a>
              <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer noopener" className="btn-ghost btn-sm"><Github className="h-3.5 w-3.5" aria-hidden="true" />dk0204-tech<ArrowUpRight className="h-3 w-3 text-copy-muted" aria-hidden="true" /></a>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Interface version {APP_VERSION}</span>
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-copy-muted">Developed by {PROJECT.developer} under {PROJECT.organization}. Source code, issues and updates are hosted on GitHub.</p>
          </div>
        </section>

        <section className="panel p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="eyebrow"><span className="h-px w-5 bg-accent-cyan/70" aria-hidden="true" />Project details</div>
              <h2 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-copy">Author information</h2>
            </div>
            <User className="mt-1 h-5 w-5 shrink-0 text-copy-muted" strokeWidth={1.6} aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-[12.5px] leading-relaxed text-copy-secondary">These editable project details are pre-filled for EnsembleLab. Changes are saved only in this browser and are not sent anywhere.</p>
          <form className="mt-5 space-y-3.5" onSubmit={save}>
            {([
              ['author', 'Author'],
              ['institution', 'Institution or programme'],
              ['course', 'Course or supervisor'],
              ['contact', 'Contact (optional, public)'],
            ] as Array<[keyof AuthorDetails, string]>).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`about-${key}`} className="block font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">{label}</label>
                <input id={`about-${key}`} type="text" value={details[key]} onChange={(event) => update(key, event.target.value)} className="input-base mt-1.5 font-sans text-[13px]" autoComplete="off" maxLength={140} />
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button type="submit" className="btn-accent btn-sm"><Save className="h-3.5 w-3.5" aria-hidden="true" />Save details</button>
              <button type="button" className="btn-ghost btn-sm" onClick={reset}><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset details</button>
              {saved && <span className="font-mono text-[10px] text-accent-success">Saved locally</span>}
            </div>
          </form>
        </section>
      </div>

      <section className="mt-10" aria-labelledby="technology-heading">
        <div className="eyebrow"><span className="h-px w-5 bg-accent/70" aria-hidden="true" />Technology</div>
        <h2 id="technology-heading" className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-copy">A focused, modern frontend stack</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TECHNOLOGY.map((item) => (
            <div key={item.name} className="panel p-4">
              <div className="flex items-center gap-2"><Layers className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} aria-hidden="true" /><p className="font-mono text-[12px] font-medium text-copy">{item.name}</p></div>
              <p className="mt-2 text-[12px] leading-relaxed text-copy-secondary">{item.role}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-5 lg:grid-cols-12">
        <section className="panel p-6 lg:col-span-6">
          <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-accent" strokeWidth={1.8} aria-hidden="true" /><h2 className="text-lg font-semibold tracking-[-0.025em] text-copy">Learning objectives</h2></div>
          <ul className="mt-4 space-y-3">
            {[
              'Explain how recursive binary splitting grows a decision tree using Gini impurity, entropy and information gain.',
              'Describe bootstrap sampling, aggregation and out-of-bag evaluation, and explain how Random Forest differs from plain bagging.',
              'Explain sequential error correction in AdaBoost and gradient descent in function space for Gradient Boosting.',
              'Implement an evaluation pipeline using a stratified train–test split, cross-validation and multiple classification metrics.',
              'Compare tree-based models on accuracy, precision, recall, F1, ROC-AUC, confusion matrices and training cost.',
              'Justify a final model from evidence, including trade-offs, stability and limitations.',
            ].map((item) => <li key={item} className="flex gap-3 text-[13px] leading-[1.7] text-copy-secondary"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-success" aria-hidden="true" />{item}</li>)}
          </ul>
        </section>

        <section className="panel p-6 lg:col-span-6">
          <div className="flex items-center gap-2"><Info className="h-4 w-4 text-accent-cyan" strokeWidth={1.8} aria-hidden="true" /><h2 className="text-lg font-semibold tracking-[-0.025em] text-copy">Project scope</h2></div>
          <p className="mt-3 text-[13px] leading-[1.8] text-copy-secondary">
            The project presents five supervised classifiers on one binary tabular dataset: the mathematics of tree growth and ensemble aggregation, a documented experimental protocol, comparison charts and a prediction interface. This public build is frontend-only: it does not train models or compute experimental metrics. Evaluation charts appear as clearly labelled DEMO DATA. Deep learning, unstructured data and unsupervised learning are outside the scope.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[['5', 'algorithms'], ['1', 'benchmark dataset'], ['30', 'input features'], ['7', 'interface sections']].map(([value, label]) => <div key={label} className="rounded-xl border border-white/[0.07] bg-ink/40 px-4 py-3"><p className="font-mono text-2xl font-medium tracking-[-0.04em] text-copy">{value}</p><p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-copy-muted">{label}</p></div>)}
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <section className="panel p-6 lg:col-span-6">
          <div className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-accent-warning" strokeWidth={1.8} aria-hidden="true" /><h2 className="text-lg font-semibold tracking-[-0.025em] text-copy">Limitations</h2></div>
          <ul className="mt-4 space-y-3 text-[13px] leading-[1.7] text-copy-secondary">
            {[
              'This public website is a frontend-only educational demo. It does not run model training, evaluation or prediction; any chart not marked DEMO DATA requires an externally configured API.',
              'The project studies one small tabular dataset. Conclusions do not automatically transfer to other domains or data types.',
              'WDBC is a clean, curated benchmark. Real clinical data include missing values, distribution shift and measurement noise not represented here.',
              'Accuracy, precision, recall and F1 depend on a single held-out split; cross-validation and repeated seeds give a more complete picture.',
              'Training times depend on hardware, library versions and hyperparameters, so they are only comparable within one controlled run.',
              'This application is an educational demonstration. It is not a medical device and must not be used for clinical decisions.',
            ].map((item) => <li key={item} className="flex gap-3"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-accent-warning" aria-hidden="true" />{item}</li>)}
          </ul>
        </section>

        <section className="panel p-6 lg:col-span-6">
          <div className="flex items-center gap-2"><ArrowUpRight className="h-4 w-4 text-accent-success" strokeWidth={1.8} aria-hidden="true" /><h2 className="text-lg font-semibold tracking-[-0.025em] text-copy">Future improvements</h2></div>
          <ul className="mt-4 space-y-3 text-[13px] leading-[1.7] text-copy-secondary">
            {[
              'Repeated stratified k-fold cross-validation with confidence intervals for every metric.',
              'Calibration curves and probability reliability checks for the predicted confidence.',
              'Permutation importance and SHAP explanations to open the ensemble “black box”.',
              'Learning curves and validation curves to make bias and variance visible for each model.',
              'Additional benchmark datasets and a saved experiment registry with model version history.',
              'Exportable experiment reports for reproducible coursework submission and peer review.',
            ].map((item) => <li key={item} className="flex gap-3"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-accent-success" aria-hidden="true" />{item}</li>)}
          </ul>
        </section>
      </div>

      <InfoNotice className="mt-5" tone="neutral" icon={<Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />} title="Honest scope and attribution">
        EnsembleLab is developed by {PROJECT.developer} under {PROJECT.organization}. The fields above are editable and saved only in your browser. This repository is frontend-only: it includes no backend and does not claim that model training or experimental evaluation runs here. Evaluation charts appear only as clearly labelled DEMO DATA, or from an optional API endpoint configured at build time. Read the <Link to="/methodology" className="text-copy underline decoration-white/20 underline-offset-2">methodology</Link> for the protocol.
      </InfoNotice>

      <PageFooter />
    </PageContainer>
  );
}
