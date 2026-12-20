import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, Target } from 'lucide-react';
import { BOOST_SAMPLES, runAdaBoost, stumpRule } from '../../lib/boosting';
import { cn } from '../../lib/utils';

const COLORS = ['#67E8F9', '#A78BFA'];
const NAMES = ['Class A', 'Class B'];
const MAX_ROUNDS = 5;
const X0 = 40;
const X1 = 700;
const sx = (x: number) => X0 + ((x - 0.5) / 12) * (X1 - X0);

export function BoostingVisualizer() {
  const rounds = useMemo(() => runAdaBoost(BOOST_SAMPLES, MAX_ROUNDS), []);
  const [roundNumber, setRoundNumber] = useState(1);
  const current = rounds[roundNumber - 1];
  const maxWeight = Math.max(...current.weightsBefore, ...current.weightsAfter);
  const thresholdX = sx(current.stump.threshold);
  const misclassifiedIds = BOOST_SAMPLES.filter((_, index) => current.misclassified[index]).map((sample) => sample.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-surface-secondary p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="tech-label">Boosting round</span>
          <div className="flex items-center gap-1.5" role="group" aria-label="Select boosting round">
            {rounds.map((round) => (
              <button key={round.round} type="button" onClick={() => setRoundNumber(round.round)} aria-pressed={roundNumber === round.round}
                className={cn('h-8 w-8 rounded-lg border font-mono text-xs transition', roundNumber === round.round ? 'border-accent bg-accent text-ink' : 'border-white/[0.08] bg-ink/50 text-copy-secondary hover:border-white/20 hover:text-copy')}>
                {round.round}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary btn-sm" onClick={() => setRoundNumber((value) => Math.max(1, value - 1))} disabled={roundNumber === 1}>
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />Previous
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setRoundNumber((value) => Math.min(MAX_ROUNDS, value + 1))} disabled={roundNumber === MAX_ROUNDS}>
            Next learner<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button type="button" className="btn-ghost btn-sm px-2.5" onClick={() => setRoundNumber(1)} aria-label="Reset to round one" title="Reset to round one">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="panel overflow-hidden xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3.5 sm:px-5">
            <div>
              <p className="text-[13px] font-medium text-copy">Weighted samples and current weak learner</p>
              <p className="mt-0.5 text-[11px] text-copy-muted">Point size shows sample weight. A ring marks an error by this stump.</p>
            </div>
            <div className="flex items-center gap-4 font-mono text-[10px] text-copy-secondary">
              {NAMES.map((name, i) => <span key={name} className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} aria-hidden="true" />{name}</span>)}
            </div>
          </div>

          <div className="overflow-x-auto p-3 sm:p-5">
            <svg viewBox="0 0 740 292" className="h-auto w-full" style={{ minWidth: 560 }} role="img" aria-label={`Round ${roundNumber}: ${stumpRule(current.stump)}. Weighted error ${current.stump.error.toFixed(3)}.`}>
              <rect x={X0} y="34" width={Math.max(0, thresholdX - X0)} height="150" fill="#67E8F9" fillOpacity="0.045" />
              <rect x={thresholdX} y="34" width={Math.max(0, X1 - thresholdX)} height="150" fill="#A78BFA" fillOpacity="0.045" />
              <line x1={thresholdX} x2={thresholdX} y1="28" y2="190" stroke="#F3F4F6" strokeOpacity="0.45" strokeDasharray="4 4" />
              <text x={thresholdX + 6} y="26" fill="#9299A7" fontSize="9" fontFamily="JetBrains Mono, monospace">split {current.stump.threshold.toFixed(1)}</text>
              <text x={X0 + 8} y="48" fill="#67E8F9" fillOpacity="0.75" fontSize="9" fontFamily="JetBrains Mono, monospace">predicts {NAMES[current.stump.leftLabel]}</text>
              <text x={X1 - 8} y="48" textAnchor="end" fill="#A78BFA" fillOpacity="0.85" fontSize="9" fontFamily="JetBrains Mono, monospace">predicts {NAMES[current.stump.rightLabel]}</text>

              <line x1={X0} x2={X1} y1="190" y2="190" stroke="rgba(255,255,255,0.12)" />
              {BOOST_SAMPLES.map((sample, index) => {
                const y = sample.y === 0 ? 82 : 148;
                const weight = current.weightsBefore[index];
                const radius = 5 + Math.sqrt(weight) * 17;
                const wrong = current.misclassified[index];
                return (
                  <g key={sample.id}>
                    {wrong && <circle cx={sx(sample.x)} cy={y} r={radius + 5} fill="none" stroke="#FB7185" strokeWidth="1.6" strokeDasharray="3 3" />}
                    <circle cx={sx(sample.x)} cy={y} r={radius} fill={COLORS[sample.y]} fillOpacity="0.82" stroke="#0B0D12" strokeWidth="1.5" />
                    <text x={sx(sample.x)} y={y + 3.5} textAnchor="middle" fill="#08090C" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono, monospace">{sample.id}</text>
                    <text x={sx(sample.x)} y="214" textAnchor="middle" fill="#626B7B" fontSize="9" fontFamily="JetBrains Mono, monospace">{sample.x}</text>
                  </g>
                );
              })}

              <text x={X0} y="242" fill="#9299A7" fontSize="9" fontFamily="JetBrains Mono, monospace">ENSEMBLE PREDICTION AFTER ROUND {roundNumber}</text>
              {BOOST_SAMPLES.map((sample, index) => {
                const prediction = current.ensemblePredictions[index];
                const wrong = current.ensembleErrors[index];
                return (
                  <g key={`ens-${sample.id}`}>
                    <rect x={sx(sample.x) - 13} y="252" width="26" height="20" rx="5" fill={COLORS[prediction]} fillOpacity={wrong ? 0.14 : 0.28} stroke={wrong ? '#FB7185' : COLORS[prediction]} strokeOpacity={wrong ? 0.8 : 0.4} />
                    <text x={sx(sample.x)} y="266" textAnchor="middle" fill={wrong ? '#FB7185' : COLORS[prediction]} fontSize="9" fontWeight="600" fontFamily="JetBrains Mono, monospace">{wrong ? '×' : '✓'}</text>
                  </g>
                );
              })}
              <text x={X0} y="286" fill="#626B7B" fontSize="9" fontFamily="JetBrains Mono, monospace">x</text>
            </svg>
          </div>

          <div className="border-t border-white/[0.07] px-4 py-4 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <p className="tech-label">Sample weights before round {roundNumber}</p>
              <span className="font-mono text-[10px] text-copy-muted">Σ wᵢ = 1</span>
            </div>
            <div className="mt-3 flex h-20 items-end gap-2 sm:gap-3" aria-hidden="true">
              {BOOST_SAMPLES.map((sample, index) => {
                const weight = current.weightsBefore[index];
                const height = Math.max(4, (weight / maxWeight) * 100);
                return (
                  <div key={sample.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`Sample ${sample.id}: weight ${weight.toFixed(3)}`}>
                    <div className="w-full max-w-[26px] rounded-t-[4px] transition-all duration-500" style={{ height: `${height}%`, backgroundColor: COLORS[sample.y], opacity: 0.35 + (weight / maxWeight) * 0.6 }} />
                    <span className="font-mono text-[8px] text-copy-muted">{sample.id}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4 xl:col-span-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={roundNumber} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }} className="panel p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="tech-label">Round {String(roundNumber).padStart(2, '0')} of {MAX_ROUNDS}</span>
                <span className="chip"><Target className="h-3 w-3" aria-hidden="true" />stump</span>
              </div>
              <p className="mt-3 font-mono text-[13px] leading-relaxed text-copy">{stumpRule(current.stump)}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Weighted error ε', value: current.stump.error.toFixed(3) },
                  { label: 'Learner weight α', value: current.stump.alpha.toFixed(3) },
                  { label: 'Ensemble accuracy', value: `${(current.ensembleAccuracy * 100).toFixed(1)}%` },
                  { label: 'Stump errors', value: `${misclassifiedIds.length} / ${BOOST_SAMPLES.length}` },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-white/[0.07] bg-ink/45 px-3 py-2.5">
                    <p className="tech-label normal-case tracking-[0.06em]">{item.label}</p>
                    <p className="mt-1 font-mono text-[15px] text-copy">{item.value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[12px] leading-relaxed text-copy-secondary">
                {misclassifiedIds.length
                  ? `Samples ${misclassifiedIds.map((id) => `#${id}`).join(', ')} are misclassified by this learner. Their weights increase before the next round.`
                  : 'This learner classifies every weighted sample correctly. Its vote is large and the next round has little error left to target.'}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="panel p-5">
            <p className="tech-label">Additive decision rule</p>
            <div className="mt-3 overflow-x-auto rounded-lg border border-white/[0.07] bg-ink/55 px-4 py-3 font-mono text-[12.5px] leading-relaxed text-copy">
              F(x) = sign( Σ αₘ · hₘ(x) )
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-copy-secondary">
              Each stump hₘ contributes a vote scaled by αₘ. Later learners are trained on the samples earlier learners found hard, so the ensemble moves its boundary toward the remaining errors.
            </p>
            <div className="mt-4 rounded-lg border border-accent-warning/20 bg-accent-warning/[0.045] px-3.5 py-3 text-[12px] leading-relaxed text-[#f5d58b]">
              Boosting reduces bias, but noisy labels can receive ever-larger weights. More rounds are not always better.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
