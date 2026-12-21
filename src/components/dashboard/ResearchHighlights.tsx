import { Sigma, TrendingDown } from 'lucide-react';

function curvePath(fn: (t: number) => number, mapY: (value: number) => number): string {
  const points: string[] = [];
  for (let index = 0; index <= 48; index += 1) {
    const t = index / 48;
    const x = 36 + t * 300;
    const y = mapY(fn(t));
    points.push(`${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}

export function BiasVarianceChart() {
  const mapY = (value: number) => 168 - value * 146;
  const bias2 = (t: number) => 0.84 * Math.exp(-3.1 * t) + 0.07;
  const variance = (t: number) => 0.9 * Math.pow(t, 2.2) + 0.035;
  const total = (t: number) => bias2(t) + variance(t) + 0.035;

  return (
    <figure>
      <svg viewBox="0 0 360 210" className="h-auto w-full" role="img" aria-labelledby="bias-variance-title bias-variance-desc">
        <title id="bias-variance-title">Conceptual bias-variance tradeoff</title>
        <desc id="bias-variance-desc">
          As model complexity increases, squared bias falls, variance rises, and the total error forms a U shape.
        </desc>
        {[0.25, 0.5, 0.75].map((fraction) => (
          <line
            key={fraction}
            x1="36"
            x2="336"
            y1={168 - fraction * 146}
            y2={168 - fraction * 146}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="2 5"
          />
        ))}
        <line x1="36" y1="18" x2="36" y2="168" stroke="rgba(255,255,255,0.16)" />
        <line x1="36" y1="168" x2="344" y2="168" stroke="rgba(255,255,255,0.16)" />

        <path d={curvePath(bias2, mapY)} fill="none" stroke="#67E8F9" strokeWidth="1.8" strokeLinecap="round" />
        <path d={curvePath(variance, mapY)} fill="none" stroke="#FB7185" strokeWidth="1.8" strokeLinecap="round" />
        <path d={curvePath(total, mapY)} fill="none" stroke="#A78BFA" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="184" cy={mapY(total(0.493))} r="4" fill="#A78BFA" />
        <circle cx="184" cy={mapY(total(0.493))} r="9" fill="none" stroke="#A78BFA" strokeOpacity="0.3" />

        <text x="184" y="29" fill="#C9BBFF" fontSize="9" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          best balance
        </text>
        <line x1="184" x2="184" y1="34" y2="70" stroke="rgba(167,139,250,0.35)" strokeDasharray="2 3" />

        <text x="38" y="194" fill="#626B7B" fontSize="9" fontFamily="JetBrains Mono, monospace">
          low complexity
        </text>
        <text x="342" y="194" fill="#626B7B" fontSize="9" fontFamily="JetBrains Mono, monospace" textAnchor="end">
          high complexity
        </text>
        <text x="16" y="26" fill="#626B7B" fontSize="9" fontFamily="JetBrains Mono, monospace" transform="rotate(-90 16 26)">
          error
        </text>
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[10px] text-copy-secondary">
        <span className="inline-flex items-center gap-2">
          <span className="h-[2px] w-4 rounded-full bg-accent-cyan" aria-hidden="true" /> Bias²
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-[2px] w-4 rounded-full bg-accent-error" aria-hidden="true" /> Variance
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-[2px] w-4 rounded-full bg-accent" aria-hidden="true" /> Total error
        </span>
        <span className="ml-auto normal-case tracking-normal text-copy-muted">Conceptual illustration</span>
      </figcaption>
    </figure>
  );
}

export function ResearchHighlights() {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <article className="relative overflow-hidden rounded-panel border border-white/[0.08] bg-surface p-6 sm:p-7 lg:col-span-7">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/[0.07] blur-3xl"
          aria-hidden="true"
        />
        <div className="eyebrow">
          <span className="h-px w-5 bg-accent/70" aria-hidden="true" />
          Why it matters
        </div>
        <h3 className="mt-4 max-w-xl text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] text-copy sm:text-[30px]">
          One tree can be right for the wrong reason. Many trees are harder to fool.
        </h3>
        <p className="mt-4 max-w-2xl text-sm leading-[1.75] text-copy-secondary">
          A single decision tree is easy to read, but a small change in the training sample can reshape its splits.
          Ensemble methods accept that each learner is imperfect and turn that weakness into an advantage: errors that
          are not shared cancel out when predictions are combined.
        </p>
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {[
            { value: '1', label: 'Tree', detail: 'High variance, clear rules' },
            { value: 'N', label: 'Learners', detail: 'Different views of the data' },
            { value: '1', label: 'Prediction', detail: 'Vote or additive score' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-white/[0.07] bg-ink/40 px-4 py-3.5">
              <p className="font-mono text-2xl font-medium tracking-[-0.04em] text-copy">{item.value}</p>
              <p className="mt-1 text-[12px] font-medium text-copy">{item.label}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-copy-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </article>

      <article className="rounded-panel border border-white/[0.08] bg-surface p-6 sm:p-7 lg:col-span-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow">
              <span className="h-px w-5 bg-accent-cyan/70" aria-hidden="true" />
              Bias–variance tradeoff
            </div>
            <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-copy">Where the error comes from</h3>
          </div>
          <Sigma className="mt-1 h-5 w-5 shrink-0 text-copy-muted" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <div className="mt-4">
          <BiasVarianceChart />
        </div>
      </article>

      <article className="rounded-panel border border-white/[0.08] bg-surface p-6 sm:p-7 lg:col-span-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow">
              <span className="h-px w-5 bg-accent-error/70" aria-hidden="true" />
              The single-tree problem
            </div>
            <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-copy">Why individual trees overfit</h3>
          </div>
          <TrendingDown className="mt-1 h-5 w-5 shrink-0 text-copy-muted" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <ul className="mt-5 space-y-3.5">
          {[
            'A deep tree keeps splitting until leaves are almost pure, so it can memorise noise.',
            'The split chosen at the root is greedy and unstable: a different sample can produce a different tree.',
            'Small leaves have high variance, so their predicted probabilities are unreliable.',
          ].map((line) => (
            <li key={line} className="flex gap-3 text-[13px] leading-relaxed text-copy-secondary">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent-error/80" aria-hidden="true" />
              {line}
            </li>
          ))}
        </ul>
      </article>

      <article className="relative overflow-hidden rounded-panel border border-white/[0.08] bg-surface p-6 sm:p-7 lg:col-span-7">
        <div className="eyebrow">
          <span className="h-px w-5 bg-accent-success/70" aria-hidden="true" />
          The ensemble answer
        </div>
        <h3 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-copy">
          Why combining learners improves generalisation
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-[1.75] text-copy-secondary">
          If learners make errors that are partly independent, averaging reduces the variance of the combined
          prediction without changing its expected value. Boosting goes further: it targets the mistakes that remain
          and reduces systematic bias.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-accent-cyan/15 bg-accent-cyan/[0.035] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-cyan">Bagging · parallel</p>
            <p className="mt-2 text-[13px] leading-relaxed text-copy-secondary">
              Bootstrap samples create diverse trees. Averaging them attacks <span className="text-copy">variance</span>.
            </p>
          </div>
          <div className="rounded-xl border border-accent-warning/15 bg-accent-warning/[0.035] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-warning">Boosting · sequential</p>
            <p className="mt-2 text-[13px] leading-relaxed text-copy-secondary">
              Each learner focuses on the residual errors. The additive model attacks <span className="text-copy">bias</span>.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
