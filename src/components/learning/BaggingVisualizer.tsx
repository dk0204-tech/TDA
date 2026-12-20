import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, RefreshCw, Shuffle, Vote } from 'lucide-react';
import { BAGGING_DATASET, LEARNING_BOUNDS } from '../../data/learning';
import { buildTree, formatRule, layoutMiniTree, predictTree } from '../../lib/tree';
import { seededRandom } from '../../lib/utils';

const COLORS = ['#67E8F9', '#A78BFA'];
const NAMES = ['Class A', 'Class B'];
const TREE_COUNT = 3;

export function BaggingVisualizer() {
  const [seed, setSeed] = useState(1);
  const [qx, setQx] = useState(4.4);
  const [qy, setQy] = useState(3.1);

  const bagged = useMemo(() => {
    return Array.from({ length: TREE_COUNT }, (_, treeIndex) => {
      const rng = seededRandom(seed * 101 + treeIndex * 37 + 5);
      const indices = Array.from({ length: BAGGING_DATASET.length }, () => Math.floor(rng() * BAGGING_DATASET.length));
      const samples = indices.map((sourceIndex, position) => ({
        ...BAGGING_DATASET[sourceIndex],
        id: `${treeIndex}-${position}`,
      }));
      const tree = buildTree(samples, { maxDepth: 2, minSamplesLeaf: 1 });
      const prediction = predictTree(tree, [qx, qy]);
      return { indices, tree, prediction, layout: layoutMiniTree(tree) };
    });
  }, [seed, qx, qy]);

  const votes = bagged.reduce<[number, number]>((counts, item) => {
    counts[item.prediction.prediction] += 1;
    return counts;
  }, [0, 0]);
  const tie = votes[0] === votes[1];
  const winner = votes[1] > votes[0] ? 1 : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-surface-secondary p-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
        <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:max-w-xl">
          <label className="block">
            <span className="flex items-center justify-between font-mono text-[11px] text-copy-secondary"><span>Query x₁</span><span className="text-copy">{qx.toFixed(1)}</span></span>
            <input type="range" min={LEARNING_BOUNDS.x0} max={LEARNING_BOUNDS.x1} step={0.1} value={qx} onChange={(event) => setQx(Number(event.target.value))} className="mt-2 w-full" aria-label="Query feature x1" />
          </label>
          <label className="block">
            <span className="flex items-center justify-between font-mono text-[11px] text-copy-secondary"><span>Query x₂</span><span className="text-copy">{qy.toFixed(1)}</span></span>
            <input type="range" min={LEARNING_BOUNDS.y0} max={LEARNING_BOUNDS.y1} step={0.1} value={qy} onChange={(event) => setQy(Number(event.target.value))} className="mt-2 w-full" aria-label="Query feature x2" />
          </label>
        </div>
        <button type="button" onClick={() => setSeed((value) => value + 1)} className="btn-secondary btn-sm w-fit shrink-0">
          <Shuffle className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
          Draw new bootstrap samples
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="panel p-4 sm:p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div><p className="tech-label">Step 01</p><h4 className="mt-1.5 text-[14px] font-medium text-copy">Original training set</h4></div>
            <span className="chip">n = {BAGGING_DATASET.length}</span>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-copy-secondary">Each bootstrap sample draws the same number of rows, independently and with replacement.</p>
          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {BAGGING_DATASET.map((sample, index) => (
              <div key={sample.id} title={`Row ${index + 1} · x = (${sample.x[0]}, ${sample.x[1]}) · ${NAMES[sample.y]}`} className="flex flex-col items-center gap-1 rounded-lg border border-white/[0.07] bg-ink/45 px-1 py-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[sample.y] }} aria-hidden="true" />
                <span className="font-mono text-[9px] text-copy-muted">{String(index + 1).padStart(2, '0')}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 font-mono text-[10px] text-copy-secondary">
            {NAMES.map((name, i) => <span key={name} className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} aria-hidden="true" />{name}</span>)}
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="grid gap-4 md:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {bagged.map((item, treeIndex) => {
                const prediction = item.prediction.prediction;
                return (
                  <motion.article key={`${seed}-${treeIndex}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: treeIndex * 0.05 }} className="panel flex flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="tech-label">Tree {String(treeIndex + 1).padStart(2, '0')}</p>
                      <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold" style={{ color: COLORS[prediction], borderColor: `${COLORS[prediction]}40`, backgroundColor: `${COLORS[prediction]}12` }}>
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: COLORS[prediction] }} aria-hidden="true" />{NAMES[prediction]}
                      </span>
                    </div>
                    <svg viewBox="0 0 190 104" className="mt-3 h-[104px] w-full" role="img" aria-label={`Decision tree ${treeIndex + 1} trained on bootstrap sample ${treeIndex + 1}`}>
                      {item.layout.edges.map(({ from, to }) => <line key={`${from.node.id}-${to.node.id}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />)}
                      {item.layout.nodes.map(({ node, x, y }) => (
                        <g key={node.id}>
                          {node.feature === null
                            ? <circle cx={x} cy={y} r="7" fill={COLORS[node.prediction]} stroke="#101218" strokeWidth="2" />
                            : <circle cx={x} cy={y} r="5" fill="#151923" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" />}
                        </g>
                      ))}
                    </svg>
                    <p className="mt-1 font-mono text-[10px] leading-relaxed text-copy-secondary">{item.prediction.path.map(formatRule).join(' → ')}</p>
                    <div className="mt-3 border-t border-white/[0.06] pt-3">
                      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-copy-muted">Rows drawn</p>
                      <div className="mt-2 grid grid-cols-10 gap-1">
                        {item.indices.map((sourceIndex, position) => {
                          const firstIndex = item.indices.indexOf(sourceIndex);
                          const duplicate = firstIndex !== position;
                          return <span key={position} title={`Row ${sourceIndex + 1}${duplicate ? ' (duplicate draw)' : ''}`} className="flex h-5 items-center justify-center rounded font-mono text-[8px]" style={{ color: COLORS[BAGGING_DATASET[sourceIndex].y], backgroundColor: `${COLORS[BAGGING_DATASET[sourceIndex].y]}${duplicate ? '24' : '10'}`, border: `1px solid ${COLORS[BAGGING_DATASET[sourceIndex].y]}${duplicate ? '55' : '18'}` }}>{String(sourceIndex + 1).padStart(2, '0')}</span>;
                        })}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="panel p-4 sm:p-5">
        <div className="grid items-center gap-5 md:grid-cols-[1fr_auto_1fr]">
          <div>
            <p className="tech-label">Step 02 · Individual predictions</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {bagged.map((item, i) => (
                <span key={i} className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 font-mono text-[11px] text-copy-secondary">
                  T{i + 1}<span style={{ color: COLORS[item.prediction.prediction] }}>{NAMES[item.prediction.prediction]}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="hidden flex-col items-center text-copy-muted md:flex" aria-hidden="true">
            <Vote className="h-5 w-5" strokeWidth={1.6} />
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em]">vote</span>
          </div>
          <div className="rounded-xl border p-4" style={{ borderColor: `${COLORS[winner]}35`, backgroundColor: `${COLORS[winner]}0D` }}>
            <div className="flex items-center justify-between gap-3">
              <p className="tech-label">Step 03 · Aggregated prediction</p>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-copy-secondary"><Check className="h-3 w-3 text-accent-success" aria-hidden="true" />majority vote</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xl font-semibold tracking-[-0.02em]" style={{ color: COLORS[winner] }}>{tie ? 'Tie — no majority' : NAMES[winner]}</p>
              <p className="font-mono text-[11px] text-copy-secondary">{votes[0]} A · {votes[1]} B</p>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-copy-secondary">{tie ? 'With an even number of trees, the forest averages class probabilities instead of taking a hard vote.' : `${Math.max(votes[0], votes[1])} of ${TREE_COUNT} trees agree. Disagreement is what the ensemble averages away.`}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <div className="flex items-center gap-2"><RefreshCw className="h-4 w-4 text-accent-cyan" strokeWidth={1.8} aria-hidden="true" /><h4 className="text-[14px] font-medium text-copy">Where Random Forest differs</h4></div>
          <p className="mt-3 text-[13px] leading-[1.75] text-copy-secondary">
            Standard bagging lets every tree search every feature at each split. Random Forest adds a second source of randomness: each split considers only a random subset of features, usually{' '}
            <code className="font-mono text-copy">√p</code> for classification. That decorrelates the trees. When trees make less correlated errors, averaging them removes more variance.
          </p>
          <div className="mt-4 overflow-x-auto rounded-lg border border-white/[0.07] bg-ink/55 px-4 py-3 font-mono text-[13px] text-copy">
            Var(mean) = ρσ² + (1 − ρ)σ² / B
          </div>
          <p className="mt-2.5 text-[12px] leading-relaxed text-copy-muted">ρ is the correlation between trees and B is their number. Lower correlation helps more than adding trees alone.</p>
        </div>
        <div className="panel p-5">
          <div className="flex items-center gap-2"><Shuffle className="h-4 w-4 text-accent" strokeWidth={1.8} aria-hidden="true" /><h4 className="text-[14px] font-medium text-copy">Out-of-bag evaluation</h4></div>
          <p className="mt-3 text-[13px] leading-[1.75] text-copy-secondary">
            Each bootstrap sample leaves out about <code className="font-mono text-copy">1/e ≈ 36.8%</code> of the rows. A tree never sees those rows during training, so they act as a built-in validation set for that tree. Aggregating out-of-bag predictions gives a near-free estimate of generalisation error.
          </p>
          <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-copy-secondary">
            <li className="flex gap-2.5"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-accent-cyan" aria-hidden="true" />Bagging lowers variance without materially raising bias.</li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-accent-cyan" aria-hidden="true" />Trees train independently, so the work is parallelisable.</li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-accent-cyan" aria-hidden="true" />More trees cannot cause overfitting in the same way; returns simply diminish.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
