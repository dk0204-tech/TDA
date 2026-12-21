import { Link } from 'react-router-dom';
import { ArrowRight, Boxes, GitFork, Layers, Sparkles } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Single Decision Tree',
    caption: 'One interpretable partition of the feature space.',
    detail: 'Low bias, high variance',
    to: '/learn/decision-trees',
    icon: GitFork,
    accent: '#A78BFA',
  },
  {
    number: '02',
    title: 'Bagging',
    caption: 'Many deep trees, each on a bootstrap sample, trained in parallel.',
    detail: 'Variance ↓ · stable',
    to: '/learn/bagging',
    icon: Boxes,
    accent: '#67E8F9',
  },
  {
    number: '03',
    title: 'Boosting',
    caption: 'Shallow trees added in sequence, each correcting the last.',
    detail: 'Bias ↓ · sequential',
    to: '/learn/boosting',
    icon: Layers,
    accent: '#FBBF24',
  },
  {
    number: '04',
    title: 'Ensemble Prediction',
    caption: 'Aggregated votes or additive scores become one stronger decision.',
    detail: 'Generalisation ↑',
    to: '/comparison',
    icon: Sparkles,
    accent: '#34D399',
  },
];

export function LearningProgression() {
  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[44px] hidden h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.14)_12%,rgba(255,255,255,0.14)_88%,transparent)] xl:block"
        aria-hidden="true"
      />
      <ol className="relative grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <li key={step.number} className="h-full">
              <Link
                to={step.to}
                className="group flex h-full flex-col rounded-card border border-white/[0.08] bg-surface p-5 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.17] hover:bg-[#12151D]"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="relative z-10 flex h-11 w-11 items-center justify-center rounded-xl border bg-surface-elevated"
                    style={{ borderColor: `${step.accent}30`, color: step.accent }}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-copy-muted">{step.number}</span>
                </div>

                <h3 className="mt-5 text-[15px] font-semibold tracking-[-0.015em] text-copy">{step.title}</h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-copy-secondary">{step.caption}</p>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: step.accent }}>
                    {step.detail}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-copy-muted transition-transform group-hover:translate-x-0.5 group-hover:text-copy"
                    aria-hidden="true"
                  />
                </div>
                {index < steps.length - 1 && (
                  <span className="sr-only">Then</span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.018] px-4 py-3.5 text-[13px] leading-relaxed text-copy-secondary sm:flex-row sm:items-center sm:gap-5">
        <span className="tech-label shrink-0 text-accent/80">The shift</span>
        <p>
          A single tree asks <span className="text-copy">“what split reduces impurity most?”</span> An ensemble asks{' '}
          <span className="text-copy">“how can many imperfect trees compensate for one another?”</span>
        </p>
      </div>
    </div>
  );
}
