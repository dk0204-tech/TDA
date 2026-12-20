import { useMemo, useState } from 'react';
import { Crosshair, GitFork, RotateCcw } from 'lucide-react';
import { DT_DATASET, LEARNING_BOUNDS } from '../../data/learning';
import {
  buildTree,
  collectNodes,
  collectSplits,
  entropyFromCounts,
  formatRule,
  layoutTree,
  leafRegion,
  predictTree,
} from '../../lib/tree';
import { cn } from '../../lib/utils';

const COLORS = ['#67E8F9', '#A78BFA'];
const NAMES = ['Class A', 'Class B'];
const PLOT = { w: 440, h: 312, l: 44, r: 18, t: 20, b: 36 };
const DEFAULT_QUERY: [number, number] = [6.2, 2.6];
const px = (v: number) => PLOT.l + ((v - LEARNING_BOUNDS.x0) / (LEARNING_BOUNDS.x1 - LEARNING_BOUNDS.x0)) * (PLOT.w - PLOT.l - PLOT.r);
const py = (v: number) => PLOT.t + (1 - (v - LEARNING_BOUNDS.y0) / (LEARNING_BOUNDS.y1 - LEARNING_BOUNDS.y0)) * (PLOT.h - PLOT.t - PLOT.b);

export function DecisionTreeVisualizer() {
  const [maxDepth, setMaxDepth] = useState(2);
  const [x1, setX1] = useState(DEFAULT_QUERY[0]);
  const [x2, setX2] = useState(DEFAULT_QUERY[1]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tree = useMemo(() => buildTree(DT_DATASET, { maxDepth, minSamplesLeaf: 1 }), [maxDepth]);
  const layout = useMemo(() => layoutTree(tree), [tree]);
  const splits = useMemo(() => collectSplits(tree, LEARNING_BOUNDS), [tree]);
  const allNodes = useMemo(() => collectNodes(tree), [tree]);
  const prediction = useMemo(() => predictTree(tree, [x1, x2]), [tree, x1, x2]);
  const region = useMemo(() => leafRegion(tree, [x1, x2], LEARNING_BOUNDS), [tree, x1, x2]);
  const pathIds = useMemo(() => new Set(prediction.path.map((node) => node.id)), [prediction]);
  const inspected = allNodes.find((node) => node.id === selectedId) ?? prediction.leaf;
  const resetSample = () => { setX1(DEFAULT_QUERY[0]); setX2(DEFAULT_QUERY[1]); setSelectedId(null); };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-surface-secondary p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="tech-label">Tree depth</span>
          <div className="inline-flex rounded-lg border border-white/[0.08] bg-ink/60 p-1" role="group" aria-label="Maximum tree depth">
            {[1, 2, 3].map((depth) => (
              <button key={depth} type="button" onClick={() => { setMaxDepth(depth); setSelectedId(null); }} aria-pressed={maxDepth === depth}
                className={cn('h-8 min-w-[42px] rounded-md px-3 font-mono text-xs transition', maxDepth === depth ? 'bg-copy text-ink' : 'text-copy-secondary hover:text-copy')}>
                {depth}
              </button>
            ))}
          </div>
          <span className="text-xs text-copy-muted">More depth fits the sample more closely.</span>
        </div>
        <button type="button" onClick={resetSample} className="btn-secondary btn-sm w-fit"><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset sample</button>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="panel overflow-hidden xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3.5 sm:px-5">
            <div><p className="text-[13px] font-medium text-copy">Feature space</p><p className="mt-0.5 text-[11px] text-copy-muted">Each split draws an axis-aligned boundary.</p></div>
            <div className="flex items-center gap-4 font-mono text-[10px] text-copy-secondary">
              {NAMES.map((name, i) => <span key={name} className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} aria-hidden="true" />{name}</span>)}
            </div>
          </div>
          <div className="p-2 sm:p-4">
            <svg viewBox={`0 0 ${PLOT.w} ${PLOT.h}`} className="h-auto w-full" role="img" aria-label="Scatter plot of two features with decision boundaries and a sample marker">
              <rect x={px(region.x0)} y={py(region.y1)} width={Math.max(1, px(region.x1) - px(region.x0))} height={Math.max(1, py(region.y0) - py(region.y1))} fill={COLORS[prediction.prediction]} fillOpacity="0.08" />
              {[0.25, 0.5, 0.75].map((f) => (
                <g key={f}>
                  <line x1={PLOT.l} x2={PLOT.w - PLOT.r} y1={PLOT.t + f * (PLOT.h - PLOT.t - PLOT.b)} y2={PLOT.t + f * (PLOT.h - PLOT.t - PLOT.b)} stroke="rgba(255,255,255,0.055)" strokeDasharray="2 5" />
                  <line x1={px(LEARNING_BOUNDS.x0 + f * (LEARNING_BOUNDS.x1 - LEARNING_BOUNDS.x0))} x2={px(LEARNING_BOUNDS.x0 + f * (LEARNING_BOUNDS.x1 - LEARNING_BOUNDS.x0))} y1={PLOT.t} y2={PLOT.h - PLOT.b} stroke="rgba(255,255,255,0.055)" strokeDasharray="2 5" />
                </g>
              ))}
              <line x1={PLOT.l} y1={PLOT.t} x2={PLOT.l} y2={PLOT.h - PLOT.b} stroke="rgba(255,255,255,0.16)" />
              <line x1={PLOT.l} y1={PLOT.h - PLOT.b} x2={PLOT.w - PLOT.r} y2={PLOT.h - PLOT.b} stroke="rgba(255,255,255,0.16)" />
              {splits.map((s) => {
                const onPath = pathIds.has(s.node.id);
                const stroke = s.feature === 0 ? '#67E8F9' : '#A78BFA';
                const common = { stroke, strokeOpacity: onPath ? 0.85 : s.node.depth === 0 ? 0.4 : 0.26, strokeWidth: onPath ? 1.8 : 1.2, strokeDasharray: s.node.depth === 0 ? undefined : '4 4' };
                return s.feature === 0
                  ? <line key={s.node.id} x1={px(s.threshold)} x2={px(s.threshold)} y1={py(s.bounds.y1)} y2={py(s.bounds.y0)} {...common} />
                  : <line key={s.node.id} x1={px(s.bounds.x0)} x2={px(s.bounds.x1)} y={undefined} y1={py(s.threshold)} y2={py(s.threshold)} {...common} />;
              })}
              {DT_DATASET.map((s) => <circle key={s.id} cx={px(s.x[0])} cy={py(s.x[1])} r="4.4" fill={COLORS[s.y]} fillOpacity="0.88" stroke="#0B0D12" strokeWidth="1.2" />)}
              <g aria-label="Sample being classified">
                <line x1={px(x1) - 13} x2={px(x1) + 13} y1={py(x2)} y2={py(x2)} stroke="#F3F4F6" strokeWidth="1" />
                <line x1={px(x1)} x2={px(x1)} y1={py(x2) - 13} y2={py(x2) + 13} stroke="#F3F4F6" strokeWidth="1" />
                <circle cx={px(x1)} cy={py(x2)} r="8" fill="none" stroke="#F3F4F6" strokeWidth="1.6" /><circle cx={px(x1)} cy={py(x2)} r="2.6" fill="#F3F4F6" />
              </g>
              <text x={(PLOT.l + PLOT.w - PLOT.r) / 2} y={PLOT.h - 8} textAnchor="middle" fill="#9299A7" fontSize="10" fontFamily="JetBrains Mono, monospace">x₁</text>
              <text x="13" y={(PLOT.t + PLOT.h - PLOT.b) / 2} textAnchor="middle" fill="#9299A7" fontSize="10" fontFamily="JetBrains Mono, monospace" transform={`rotate(-90 13 ${(PLOT.t + PLOT.h - PLOT.b) / 2})`}>x₂</text>
              {[2, 4, 6, 8].map((t) => <text key={t} x={px(t)} y={PLOT.h - PLOT.b + 16} textAnchor="middle" fill="#626B7B" fontSize="9" fontFamily="JetBrains Mono, monospace">{t}</text>)}
              {[1, 2, 3, 4, 5].map((t) => <text key={t} x={PLOT.l - 9} y={py(t) + 3} textAnchor="end" fill="#626B7B" fontSize="9" fontFamily="JetBrains Mono, monospace">{t}</text>)}
            </svg>
          </div>
        </div>

        <div className="panel flex min-w-0 flex-col overflow-hidden xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3.5 sm:px-5">
            <div><p className="text-[13px] font-medium text-copy">Learned tree</p><p className="mt-0.5 text-[11px] text-copy-muted">Select any node to inspect its statistics.</p></div>
            <span className="chip"><GitFork className="h-3 w-3" aria-hidden="true" />{layout.leafCount} leaves</span>
          </div>
          <div className="flex min-h-[312px] flex-1 items-center overflow-x-auto p-4">
            <svg viewBox={`0 0 ${layout.width} ${layout.height}`} style={{ minWidth: Math.min(layout.width, 720) }} className="h-auto w-full" role="group" aria-label="Interactive decision tree diagram">
              {layout.edges.map(({ from, to }) => {
                const active = pathIds.has(from.node.id) && pathIds.has(to.node.id);
                const midY = (from.y + to.y) / 2;
                return <path key={`${from.node.id}-${to.node.id}`} d={`M ${from.x} ${from.y + 24} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y - 24}`} fill="none" stroke={active ? 'rgba(103,232,249,0.65)' : 'rgba(255,255,255,0.13)'} strokeWidth={active ? 1.8 : 1.2} />;
              })}
              {layout.nodes.map(({ node, x, y }) => {
                const isSelected = inspected.id === node.id;
                const onPath = pathIds.has(node.id);
                const isLeaf = node.feature === null;
                return (
                  <g key={node.id} transform={`translate(${x - 52} ${y - 24})`} role="button" tabIndex={0} aria-pressed={isSelected}
                    aria-label={`${isLeaf ? `Leaf, predicts ${NAMES[node.prediction]}` : `Split on ${formatRule(node)}`}. ${node.total} samples, Gini ${node.impurity.toFixed(2)}.`}
                    className="cursor-pointer outline-none" onClick={() => setSelectedId(node.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedId(node.id); } }}>
                    <rect width="104" height="48" rx="11" fill={isSelected ? 'rgba(167,139,250,0.16)' : onPath ? 'rgba(103,232,249,0.075)' : '#151923'} stroke={isSelected ? '#A78BFA' : onPath ? 'rgba(103,232,249,0.45)' : 'rgba(255,255,255,0.11)'} strokeWidth={isSelected ? 1.6 : 1} />
                    <circle cx="13" cy="15" r="3" fill={COLORS[node.prediction]} />
                    <text x="22" y="18.5" fill="#F3F4F6" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">{isLeaf ? NAMES[node.prediction] : formatRule(node)}</text>
                    <text x="11" y="36" fill="#9299A7" fontSize="8.8" fontFamily="JetBrains Mono, monospace">gini {node.impurity.toFixed(2)} · n={node.total}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="border-t border-white/[0.07] bg-white/[0.018] px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="tech-label">{selectedId ? 'Inspecting node' : 'Inspecting leaf for sample'}</span><span className="font-mono text-[11px] text-copy">{formatRule(inspected)}</span></div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[['Samples', String(inspected.total)], ['Class A / B', `${inspected.counts[0]} / ${inspected.counts[1]}`], ['Gini', inspected.impurity.toFixed(3)], ['Entropy', entropyFromCounts(inspected.counts).toFixed(3)]].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-white/[0.07] bg-ink/45 px-3 py-2"><p className="tech-label">{label}</p><p className="mt-1 font-mono text-[13px] text-copy">{value}</p></div>
              ))}
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-copy-secondary">
              {inspected.feature === null ? 'This leaf stops splitting and returns the majority class of its samples.' : `This node tests ${formatRule(inspected)}. Weighted Gini after the split falls by ${inspected.gain.toFixed(3)}.`}
            </p>
          </div>
        </div>
      </div>

      <div className="panel p-4 sm:p-5">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2"><Crosshair className="h-4 w-4 text-accent" strokeWidth={1.8} aria-hidden="true" /><h4 className="text-[13px] font-medium text-copy">Follow a sample from root to leaf</h4></div>
              <button type="button" onClick={resetSample} className="link-quiet text-xs">Reset</button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="flex items-center justify-between font-mono text-[11px] text-copy-secondary"><span>x₁</span><span className="text-copy">{x1.toFixed(1)}</span></span>
                <input type="range" min={LEARNING_BOUNDS.x0} max={LEARNING_BOUNDS.x1} step={0.1} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="mt-2 w-full" aria-label="Sample feature x1" />
              </label>
              <label className="block">
                <span className="flex items-center justify-between font-mono text-[11px] text-copy-secondary"><span>x₂</span><span className="text-copy">{x2.toFixed(1)}</span></span>
                <input type="range" min={LEARNING_BOUNDS.y0} max={LEARNING_BOUNDS.y1} step={0.1} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="mt-2 w-full" aria-label="Sample feature x2" />
              </label>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-white/[0.08] bg-ink/50 p-4">
              <p className="tech-label">Decision path</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1.5 font-mono text-[11.5px] leading-relaxed text-copy-secondary">
                {prediction.path.map((node, i) => <span key={node.id} className="inline-flex items-center gap-1.5">{i > 0 && <span className="text-copy-muted">→</span>}<span className={node.feature === null ? 'text-copy' : ''}>{formatRule(node)}</span></span>)}
              </div>
              <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5">
                <span className="tech-label">Final prediction</span>
                <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold" style={{ color: COLORS[prediction.prediction], borderColor: `${COLORS[prediction.prediction]}40`, backgroundColor: `${COLORS[prediction.prediction]}12` }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: COLORS[prediction.prediction] }} aria-hidden="true" />{NAMES[prediction.prediction]}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
