import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Boxes, GitFork, Info, Layers, type LucideIcon } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { PageFooter } from '../components/layout/PageFooter';
import { SectionHeader } from '../components/common/SectionHeader';
import { Formula } from '../components/common/CodeBlock';
import { InfoNotice } from '../components/common/InfoNotice';
import { DecisionTreeVisualizer } from '../components/learning/DecisionTreeVisualizer';
import { BaggingVisualizer } from '../components/learning/BaggingVisualizer';
import { BoostingVisualizer } from '../components/learning/BoostingVisualizer';
import { LEARN_TOPICS } from '../lib/navigation';
import { cn } from '../lib/utils';

type Topic = (typeof LEARN_TOPICS)[number]['slug'];
const TOPIC_SLUGS = LEARN_TOPICS.map((item) => item.slug) as readonly string[];

function ModuleHeader({ index, icon: Icon, eyebrow, title, lead }: { index: string; icon: LucideIcon; eyebrow: string; title: string; lead: string }) {
  return (
    <header className="relative overflow-hidden rounded-panel border border-white/[0.08] bg-surface p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/[0.07] blur-3xl" aria-hidden="true" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-accent/20 bg-accent/10 text-accent">
              <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-copy-muted">{eyebrow}</span>
          </div>
          <h1 className="mt-5 text-balance text-3xl font-semibold tracking-[-0.04em] text-copy sm:text-[40px] sm:leading-[1.05]">{title}</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-copy-secondary">{lead}</p>
        </div>
        <span className="font-mono text-[11px] tracking-[0.18em] text-copy-muted">{index}</span>
      </div>
    </header>
  );
}

function ConceptCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel p-5">
      <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-copy">{title}</h3>
      <div className="mt-2.5 text-[13px] leading-[1.75] text-copy-secondary">{children}</div>
    </div>
  );
}

function TreeModule() {
  return (
    <div className="space-y-8">
      <ModuleHeader index="Module 01" icon={GitFork} eyebrow="Learning module · Single estimator" title="Decision Trees"
        lead="A decision tree partitions the feature space by asking a sequence of yes/no questions. Each question is chosen to make the resulting groups as pure as possible. The same greedy logic underlies every tree in a forest." />

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="panel p-6 lg:col-span-7">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-copy">Anatomy of a tree</h2>
          <p className="mt-3 text-sm leading-[1.75] text-copy-secondary">
            A binary decision tree is built top-down. It starts with every training sample in one set and repeatedly splits that set into two children.
          </p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ['Root node', 'The first split. It sees the entire training sample.'],
              ['Internal node', 'A later split. It sees only the samples that reached it.'],
              ['Branch', 'The outcome of a test: true goes left, false goes right.'],
              ['Leaf node', 'A terminal region. It returns the majority class or class probability.'],
            ].map(([term, detail]) => (
              <div key={term} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <dt className="font-mono text-[11px] font-medium text-accent">{term}</dt>
                <dd className="mt-1.5 text-[12.5px] leading-relaxed text-copy-secondary">{detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 rounded-xl border border-white/[0.07] bg-ink/45 p-4">
            <p className="tech-label">Recursive binary splitting · CART</p>
            <ol className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-copy-secondary">
              {[
                'For every feature and every midpoint between sorted values, test a candidate split.',
                'Score each candidate by the weighted impurity of its two children.',
                'Keep the split with the largest impurity reduction (information gain).',
                'Recurse on each child until a stopping rule is met: purity, depth, or minimum leaf size.',
              ].map((step, index) => (
                <li key={step} className="flex gap-3"><span className="font-mono text-[11px] text-accent">{String(index + 1).padStart(2, '0')}</span><span>{step}</span></li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Formula label="Gini impurity" note="Probability that two randomly drawn samples from the node have different labels. Lower is purer. pe is the proportion of class c in set S.">
            Gini(S) = 1 − Σ<sub>c</sub> p<sub>c</sub>²
          </Formula>
          <Formula label="Entropy" note="Average information needed to identify the class of a sample drawn from S. The logarithm is base 2, so entropy is measured in bits.">
            H(S) = − Σ<sub>c</sub> p<sub>c</sub> log₂(p<sub>c</sub>)
          </Formula>
          <Formula label="Information gain" note="Reduction in impurity after splitting parent S into children S_left and S_right, weighted by their sizes.">
            IG = H(S) − (|S_L|/|S|) H(S_L) − (|S_R|/|S|) H(S_R)
          </Formula>
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="Interactive demonstration" title="Grow a tree and follow one sample"
          description="This browser simulation fits a CART tree to a small two-feature teaching dataset. Click any node, change the tree depth, or move the query point and watch the decision path update." />
        <div className="mt-6"><DecisionTreeVisualizer /></div>
        <InfoNotice className="mt-4" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
          The 36 points and their labels are an illustrative teaching set. They are separate from the Breast Cancer Wisconsin Diagnostic data used in the laboratory.
        </InfoNotice>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <ConceptCard title="Tree depth">
          Depth limits how many questions a tree can ask. A shallow tree underfits because it cannot represent enough interactions. An unbounded tree keeps splitting until leaves are pure and can memorise noise.
        </ConceptCard>
        <ConceptCard title="Overfitting and underfitting">
          Underfitting is high bias: the tree is too simple, so training and test error are both high. Overfitting is high variance: training error is low but test error rises. Validation curves and pruning are the usual controls.
        </ConceptCard>
        <ConceptCard title="Pruning">
          Pre-pruning stops growth early using <code className="font-mono text-copy">max_depth</code>, <code className="font-mono text-copy">min_samples_split</code> and <code className="font-mono text-copy">min_samples_leaf</code>. Post-pruning grows the full tree, then removes branches that add little accuracy on held-out data (cost-complexity pruning, controlled by <code className="font-mono text-copy">ccp_alpha</code>).
        </ConceptCard>
      </section>
    </div>
  );
}

function BaggingModule() {
  return (
    <div className="space-y-8">
      <ModuleHeader index="Module 02" icon={Boxes} eyebrow="Learning module · Parallel ensemble" title="Bagging"
        lead="Bagging, or bootstrap aggregating, trains many high-variance learners on different resamples of the training data and averages their predictions. It attacks variance without making any single tree more complex." />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { step: '01', title: 'Bootstrap sampling', body: 'Draw B samples of size n from the training set, independently and with replacement. One row can appear several times or not at all.' },
          { step: '02', title: 'Independent training', body: 'Fit a separate deep decision tree on each bootstrap sample. The trees never see each other, so training runs in parallel.' },
          { step: '03', title: 'Aggregation', body: 'Collect one prediction per tree. For classification, take the majority vote or average the predicted class probabilities.' },
          { step: '04', title: 'Variance reduction', body: 'Diverse trees make partly independent errors. Averaging cancels part of that variance while leaving the bias of each tree largely unchanged.' },
        ].map((item) => (
          <div key={item.step} className="panel p-5">
            <span className="font-mono text-[10px] tracking-[0.16em] text-accent-cyan">{item.step}</span>
            <h3 className="mt-3 text-[14px] font-semibold tracking-[-0.01em] text-copy">{item.title}</h3>
            <p className="mt-2 text-[13px] leading-[1.7] text-copy-secondary">{item.body}</p>
          </div>
        ))}
      </section>

      <section>
        <SectionHeader eyebrow="Interactive demonstration" title="Resample, train three trees, then vote"
          description="The dataset has 20 rows and two features. Press “Draw new bootstrap samples” to see how the training rows and the individual tree predictions change. Then move the query point to a region where the trees disagree." />
        <div className="mt-6"><BaggingVisualizer /></div>
        <InfoNotice className="mt-4" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
          A teaching simulation on a small two-feature dataset. It is not the Random Forest run on the WDBC benchmark.
        </InfoNotice>
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="panel p-6 lg:col-span-7">
          <div className="eyebrow"><span className="h-px w-5 bg-accent-cyan/70" aria-hidden="true" />Random Forest</div>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-copy">Bagging plus feature randomness</h2>
          <p className="mt-3 text-sm leading-[1.8] text-copy-secondary">
            A standard bagged tree chooses the best split from all 30 features at every node. A Random Forest restricts each node to a random subset of features. For classification, <code className="font-mono text-copy">max_features='sqrt'</code> means roughly <code className="font-mono text-copy">√30 ≈ 5</code> features per split.
          </p>
          <p className="mt-3 text-sm leading-[1.8] text-copy-secondary">
            This extra randomness is the key difference. If one feature is very strong, plain bagging makes every tree look similar at the top. Random Forest forces trees to explore weaker features as well, which lowers the correlation ρ between their errors. The variance of the averaged prediction is{' '}
            <code className="font-mono text-copy">ρσ² + (1 − ρ)σ²/B</code>, so lower correlation gives a real gain that adding more trees alone cannot provide.
          </p>
        </div>
        <div className="panel p-6 lg:col-span-5">
          <h3 className="text-[14px] font-semibold text-copy">Extra Trees in one sentence</h3>
          <p className="mt-3 text-[13px] leading-[1.8] text-copy-secondary">
            Extremely Randomised Trees go one step further: instead of searching thresholds, each candidate split uses a random threshold. This makes training faster and the trees even less correlated, at the cost of needing slightly deeper trees.
          </p>
          <div className="mt-5 space-y-3 border-t border-white/[0.07] pt-4 text-[12.5px] leading-relaxed text-copy-secondary">
            <p><span className="font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Out-of-bag score</span><br />Each tree validates on the rows missing from its bootstrap sample, about 36.8% of the data.</p>
            <p><span className="font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Main risk</span><br />Bagging can hide interpretability. Strong single-feature effects are diluted across many trees.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function BoostingModule() {
  return (
    <div className="space-y-8">
      <ModuleHeader index="Module 03" icon={Layers} eyebrow="Learning module · Sequential ensemble" title="Boosting"
        lead="Boosting builds a strong classifier from weak ones in sequence. Each new learner is trained to correct the mistakes of the ensemble so far. The result is an additive model that mainly reduces bias." />

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="panel p-6 lg:col-span-7">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-copy">How weak learners become a strong model</h2>
          <p className="mt-3 text-sm leading-[1.8] text-copy-secondary">
            A weak learner is only slightly better than chance: for example, a depth-1 decision tree called a decision stump. Boosting adds learners one at a time rather than averaging independent ones.
          </p>
          <ol className="mt-5 space-y-3 text-[13px] leading-relaxed text-copy-secondary">
            {[
              ['Initial learner', 'Fit a weak model to the training data with uniform sample weights.'],
              ['Error correction', 'Measure which samples the current model gets wrong.'],
              ['Updated weights', 'Increase the influence of hard samples, then fit the next weak learner.'],
              ['Add the learner', 'Add it to the ensemble with a weight controlled by its accuracy and the learning rate.'],
              ['Final prediction', 'Combine all learners into one additive decision function.'],
            ].map(([title, body], index) => (
              <li key={title} className="flex gap-3.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-accent-warning/25 bg-accent-warning/[0.08] font-mono text-[10px] text-accent-warning">{index + 1}</span>
                <span><span className="font-medium text-copy">{title}.</span> {body}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-4 lg:col-span-5">
          <ConceptCard title="Learning rate">
            The learning rate ν shrinks each learner’s contribution. A smaller ν needs more estimators but often generalises better. In Gradient Boosting, each update is scaled by ν, so no single tree can dominate the ensemble.
          </ConceptCard>
          <ConceptCard title="Why boosting can overfit">
            Boosting keeps focusing on errors. If the data contain label noise, those noisy points receive larger weights or larger residuals, and later learners start fitting them. Number of rounds, learning rate, tree depth and subsampling are the main controls.
          </ConceptCard>
          <div className="rounded-xl border border-white/[0.08] bg-surface p-5">
            <p className="tech-label">Bias or variance?</p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
              <div className="rounded-lg border border-accent-cyan/15 bg-accent-cyan/[0.04] px-3 py-2.5"><p className="font-mono text-accent-cyan">Bagging</p><p className="mt-1 text-copy-secondary">Variance ↓</p></div>
              <div className="rounded-lg border border-accent-warning/15 bg-accent-warning/[0.04] px-3 py-2.5"><p className="font-mono text-accent-warning">Boosting</p><p className="mt-1 text-copy-secondary">Bias ↓</p></div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="Interactive demonstration" title="Watch the ensemble correct one-dimensional errors"
          description="Five AdaBoost rounds are precomputed on twelve weighted samples. Step through the rounds to see the chosen stump, the sample weights, the learner weight α, and how the ensemble prediction changes." />
        <div className="mt-6"><BoostingVisualizer /></div>
        <InfoNotice className="mt-4" icon={<Info className="h-4 w-4" aria-hidden="true" />}>
          A one-dimensional AdaBoost teaching simulation. It is separate from the laboratory experiments.
        </InfoNotice>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-6">
          <div className="eyebrow"><span className="h-px w-5 bg-accent-warning/70" aria-hidden="true" />AdaBoost</div>
          <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-copy">Adaptive Boosting</h3>
          <p className="mt-3 text-sm leading-[1.8] text-copy-secondary">
            AdaBoost keeps an explicit weight wᵢ for every training sample. After each round, misclassified samples are up-weighted exponentially, and the learner receives a vote αₘ based on its weighted error εₘ.
          </p>
          <div className="mt-4 space-y-3">
            <Formula label="Learner weight">
              αₘ = ½ · ln((1 − εₘ) / εₘ)
            </Formula>
            <Formula label="Weight update">
              wᵢ ← wᵢ · exp(−αₘ · yᵢ · hₘ(xᵢ)) / Zₘ
            </Formula>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-copy-muted">yᵢ ∈ {'{−1, +1}'} is the true label, hₘ(xᵢ) ∈ {'{−1, +1}'} is the stump prediction, and Zₘ renormalises the weights to sum to 1. The default Scikit-learn base learner is a depth-1 tree.</p>
        </div>
        <div className="panel p-6">
          <div className="eyebrow"><span className="h-px w-5 bg-accent-warning/70" aria-hidden="true" />Gradient Boosting</div>
          <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-copy">Gradient Boosting</h3>
          <p className="mt-3 text-sm leading-[1.8] text-copy-secondary">
            Gradient Boosting does not reweight samples explicitly. It treats the ensemble as a function F and fits each new regression tree to the negative gradient of the loss. For log loss, those pseudo-residuals are simply yᵢ − pᵢ.
          </p>
          <div className="mt-4 space-y-3">
            <Formula label="Functional gradient step">
              Fₘ(x) = Fₘ₋₁(x) + ν · hₘ(x)
            </Formula>
            <Formula label="Stochastic variant">
              hₘ ≈ argmin<sub>h</sub> Σᵢ L(yᵢ, Fₘ₋₁(xᵢ) + h(xᵢ))
            </Formula>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-copy-muted">Here hₘ is a shallow regression tree fit to negative gradients, ν is the learning rate, and subsample &lt; 1.0 fits each tree on a random part of the training rows.</p>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-white/[0.07] px-5 py-4">
          <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-copy">Bagging versus boosting</h3>
          <p className="mt-1 text-[12px] text-copy-secondary">A comparison structured by the design choices, not just the final score.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                <th scope="col" className="px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-copy-muted">Dimension</th>
                <th scope="col" className="px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-accent-cyan">Bagging</th>
                <th scope="col" className="px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-accent-warning">Boosting</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.055]">
              {[
                ['Training order', 'Parallel and independent', 'Sequential and dependent'],
                ['Base learner', 'Deep, low-bias trees', 'Shallow, high-bias weak learners'],
                ['Sample focus', 'Bootstrap resamples', 'Reweighted errors or residuals'],
                ['Aggregation', 'Majority vote or probability average', 'Weighted additive sum'],
                ['Main error reduced', 'Variance', 'Bias (and some variance)'],
                ['Weakness', 'Less interpretable; correlated trees limit gains', 'Sensitive to noise, learning rate and number of rounds'],
                ['Typical examples', 'Random Forest, Extra Trees', 'AdaBoost, Gradient Boosting'],
              ].map(([dimension, bagging, boosting]) => (
                <tr key={dimension} className="transition hover:bg-white/[0.018]">
                  <th scope="row" className="px-5 py-3.5 text-left font-medium text-copy">{dimension}</th>
                  <td className="px-5 py-3.5 text-copy-secondary">{bagging}</td>
                  <td className="px-5 py-3.5 text-copy-secondary">{boosting}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function AlgorithmsOverview() {
  const modules = [
    { to: '/learn/decision-trees', icon: GitFork, index: '01', title: 'Decision Trees', accent: 'text-accent', detail: 'Impurity, information gain, recursive splitting, depth and pruning. Includes an interactive tree you can grow and query.', concepts: ['Gini impurity', 'Entropy', 'Information gain', 'Overfitting'] },
    { to: '/learn/bagging', icon: Boxes, index: '02', title: 'Bagging', accent: 'text-accent-cyan', detail: 'Bootstrap samples, parallel trees, aggregation and out-of-bag evaluation. See why Random Forest adds feature randomness.', concepts: ['Bootstrap sampling', 'Majority voting', 'Variance reduction', 'Out-of-bag score'] },
    { to: '/learn/boosting', icon: Layers, index: '03', title: 'Boosting', accent: 'text-accent-warning', detail: 'Sequential weak learners, error correction, learning rate and regularisation. Includes a round-by-round AdaBoost simulation.', concepts: ['Weak learners', 'Sample weights', 'Gradient descent in function space', 'Overfitting risk'] },
  ];
  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-panel border border-white/[0.08] bg-surface p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-accent/[0.08] blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <div className="flex items-center gap-2.5"><BookOpen className="h-[17px] w-[17px] text-accent" strokeWidth={1.8} aria-hidden="true" /><span className="font-mono text-[10px] uppercase tracking-[0.18em] text-copy-muted">Algorithm explorer</span></div>
          <h1 className="mt-5 text-balance text-3xl font-semibold tracking-[-0.04em] text-copy sm:text-[40px] sm:leading-[1.05]">How trees learn, and how ensembles improve them.</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.75] text-copy-secondary">
            Three modules explain the mechanics behind the five models in the laboratory. Each module combines precise definitions and formulas with an interactive demonstration that runs entirely in your browser.
          </p>
          <div className="mt-6 flex flex-wrap gap-2"><span className="chip">3 modules</span><span className="chip">3 interactive simulations</span><span className="chip">No backend required</span></div>
        </div>
      </header>

      <section>
        <SectionHeader eyebrow="Choose a module" title="Start with one tree. Then scale the idea." description="The modules build on each other, but each one is self-contained." />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {modules.map((module) => {
            const Icon = module.icon;
            return (
              <Link key={module.to} to={module.to} className="group flex flex-col rounded-panel border border-white/[0.08] bg-surface p-6 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.17] hover:bg-[#12151D]">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]"><Icon className={cn('h-5 w-5', module.accent)} strokeWidth={1.7} aria-hidden="true" /></span>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-copy-muted">{module.index}</span>
                </div>
                <h2 className="mt-5 text-xl font-semibold tracking-[-0.03em] text-copy">{module.title}</h2>
                <p className="mt-2.5 flex-1 text-[13px] leading-[1.75] text-copy-secondary">{module.detail}</p>
                <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {module.concepts.map((concept) => <li key={concept} className="flex items-center gap-2 text-[11.5px] text-copy-muted"><span className="h-1 w-1 rounded-full bg-copy-muted" aria-hidden="true" />{concept}</li>)}
                </ul>
                <span className="mt-6 inline-flex items-center gap-2 border-t border-white/[0.06] pt-4 text-[13px] font-medium text-copy">Open module<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-white/[0.07] px-5 py-4"><h2 className="text-[15px] font-semibold tracking-[-0.015em] text-copy">The three families at a glance</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead><tr className="border-b border-white/[0.07] bg-white/[0.02]">
              {['Family', 'Training', 'Primary effect', 'Models in EnsembleLab', 'Bias', 'Variance', 'Parallel'].map((heading) => <th key={heading} scope="col" className="px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-copy-muted">{heading}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-white/[0.055]">
              {[
                ['Single tree', 'One model', 'Interpretable partitions', 'Decision Tree', 'Low', 'High', '—'],
                ['Bagging', 'Parallel', 'Variance reduction', 'Random Forest · Extra Trees', 'Low–medium', 'Low', 'Yes'],
                ['Boosting', 'Sequential', 'Bias reduction', 'AdaBoost · Gradient Boosting', 'Low', 'Medium', 'No'],
              ].map((row) => <tr key={row[0]} className="transition hover:bg-white/[0.018]">{row.map((cell, i) => <td key={i} className={cn('px-5 py-3.5', i === 0 ? 'font-medium text-copy' : 'text-copy-secondary')}>{cell}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      </section>

      <InfoNotice tone="accent" icon={<Info className="h-4 w-4" aria-hidden="true" />} title="About the simulations">
        The interactive examples use small synthetic teaching sets so the mechanics stay visible. They do not report experimental results. Real WDBC metrics appear only in Model Comparison after the FastAPI backend evaluates the models.
      </InfoNotice>
    </div>
  );
}

export default function Learn() {
  const params = useParams<{ topic?: string }>();
  const topic: Topic = params.topic && TOPIC_SLUGS.includes(params.topic) ? (params.topic as Topic) : 'algorithms';

  return (
    <PageContainer>
      <nav className="mb-6 flex gap-1.5 overflow-x-auto rounded-xl border border-white/[0.08] bg-surface p-1.5" aria-label="Learning modules">
        {LEARN_TOPICS.map((item) => {
          const Icon = item.icon;
          const active = topic === item.slug;
          return (
            <Link key={item.slug} to={`/learn/${item.slug}`} aria-current={active ? 'page' : undefined}
              className={cn('inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-[12.5px] font-medium transition', active ? 'bg-white/[0.08] text-copy' : 'text-copy-secondary hover:bg-white/[0.035] hover:text-copy')}>
              <Icon className={cn('h-3.5 w-3.5', active ? 'text-accent' : 'text-copy-muted')} strokeWidth={1.8} aria-hidden="true" />{item.label}
            </Link>
          );
        })}
      </nav>

      <div key={topic}>
        {topic === 'algorithms' && <AlgorithmsOverview />}
        {topic === 'decision-trees' && <TreeModule />}
        {topic === 'bagging' && <BaggingModule />}
        {topic === 'boosting' && <BoostingModule />}
      </div>
      <PageFooter />
    </PageContainer>
  );
}
