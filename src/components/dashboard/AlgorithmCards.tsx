import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BarChart3 } from 'lucide-react';
import { MODEL_CATALOG, type LearnLink, learnLinkFor } from '../../data/modelLinks';
import { MODEL_ICONS } from '../../lib/navigation';

export function AlgorithmCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {MODEL_CATALOG.map((model, index) => {
        const Icon = MODEL_ICONS[model.icon];
        const link: LearnLink = learnLinkFor(model.id);
        return (
          <article
            key={model.id}
            className="group relative flex flex-col overflow-hidden rounded-card border border-white/[0.08] bg-surface p-5 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.16] hover:bg-[#12151D] sm:p-6"
          >
            <div
              className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full opacity-0 blur-3xl transition duration-500 group-hover:opacity-20"
              style={{ backgroundColor: model.accent }}
              aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-[11px] border"
                style={{
                  borderColor: `${model.accent}30`,
                  backgroundColor: `${model.accent}12`,
                  color: model.accent,
                }}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-copy-muted">0{index + 1}</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-copy">{model.name}</h3>
            </div>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-copy-muted">{model.category}</p>

            <p className="mt-4 flex-1 text-[13px] leading-relaxed text-copy-secondary">{model.description}</p>

            <div className="mt-5 rounded-lg border border-white/[0.06] bg-white/[0.022] px-3 py-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-copy-muted">Main advantage</p>
              <p className="mt-1 text-[12px] leading-relaxed text-copy">{model.advantage}</p>
            </div>

            <Link
              to={link.to}
              className="link-quiet mt-5 w-fit text-copy-secondary group-hover:text-copy"
              aria-label={`Read how ${model.name} works`}
            >
              {link.label}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </article>
        );
      })}

      <Link
        to="/comparison"
        className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-card border border-accent/20 bg-[linear-gradient(145deg,rgba(167,139,250,0.12),rgba(16,18,24,0.7)_55%)] p-6 transition duration-300 hover:border-accent/40"
      >
        <div
          className="pointer-events-none absolute -bottom-14 -right-10 h-48 w-48 rounded-full bg-accent/10 blur-3xl transition duration-500 group-hover:bg-accent/20"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="flex h-10 w-10 items-center justify-center rounded-[11px] border border-accent/25 bg-accent/10 text-accent">
            <BarChart3 className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent/80">Side by side</p>
          <h3 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-copy">
            Which model should you trust?
          </h3>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-copy-secondary">
            Compare accuracy, precision, recall, ROC-AUC and training cost. The best model is a reasoned choice, not
            simply the highest score.
          </p>
        </div>
        <span className="relative mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-copy">
          Open Model Comparison
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}
