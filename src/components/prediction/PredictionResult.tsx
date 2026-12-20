import { Clock, Cpu, Database, ShieldAlert, ShieldCheck, TimerReset } from 'lucide-react';
import { getModelName } from '../../data/models';
import { cn, formatPercent, formatTimestamp } from '../../lib/utils';
import type { PredictionRecord } from '../../types/prediction';

interface PredictionResultProps {
  record: PredictionRecord;
}

export function PredictionResult({ record }: PredictionResultProps) {
  const malignant = record.predictedClass === 'Malignant';
  const color = malignant ? '#FB7185' : '#34D399';
  const Icon = malignant ? ShieldAlert : ShieldCheck;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  return (
    <article className="panel overflow-hidden" aria-live="polite">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
        <div>
          <p className="tech-label">Prediction result</p>
          <h3 className="mt-1 text-[15px] font-semibold tracking-[-0.015em] text-copy">{getModelName(record.modelId)}</h3>
        </div>
        <span className="chip border-accent-success/20 text-accent-success">Live response</span>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-5">
          <div className="relative h-[104px] w-[104px] shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label={`Probability ${formatPercent(record.probability)}`}>
              <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
              <circle cx="50" cy="50" r={radius} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${Math.max(0.01, record.probability) * circumference} ${circumference}`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-[21px] font-medium tracking-[-0.04em] text-copy">{formatPercent(record.probability, 1)}</span>
              <span className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-copy-muted">probability</span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="tech-label">Predicted class</p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-xl border px-3 py-2" style={{ borderColor: `${color}40`, backgroundColor: `${color}12`, color }}>
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              <span className="text-[19px] font-semibold tracking-[-0.025em]">{record.predictedClass}</span>
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-copy-secondary">Probability is the model’s confidence for the predicted class. It is not a clinical diagnosis.</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {[
            { icon: Cpu, label: 'Model', value: getModelName(record.modelId) },
            { icon: Database, label: 'Model version', value: record.modelVersion },
            { icon: Clock, label: 'Prediction timestamp', value: formatTimestamp(record.timestamp), wide: true },
          ].map((item) => {
            const ItemIcon = item.icon;
            return (
              <div key={item.label} className={cn('rounded-lg border border-white/[0.07] bg-ink/45 px-3 py-2.5', item.wide && 'col-span-2')}>
                <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-copy-muted"><ItemIcon className="h-3 w-3" aria-hidden="true" />{item.label}</p>
                <p className="mt-1 break-words font-mono text-[12px] text-copy">{item.value}</p>
              </div>
            );
          })}
        </div>

        <details className="group mt-4 rounded-xl border border-white/[0.07] bg-white/[0.018]" open>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 text-[12.5px] font-medium text-copy [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2"><TimerReset className="h-3.5 w-3.5 text-accent" aria-hidden="true" />Input summary · {record.inputSummary.length} features</span>
            <span className="font-mono text-[10px] text-copy-muted transition group-open:rotate-180" aria-hidden="true">▾</span>
          </summary>
          <dl className="grid max-h-[290px] grid-cols-1 gap-x-5 overflow-y-auto border-t border-white/[0.06] px-3.5 py-3 sm:grid-cols-2">
            {record.inputSummary.map((item) => (
              <div key={item.key} className="flex items-baseline justify-between gap-2 border-b border-white/[0.04] py-1.5 last:border-0">
                <dt className="truncate text-[11px] text-copy-muted" title={item.label}>{item.label}</dt>
                <dd className="shrink-0 font-mono text-[11px] text-copy-secondary">{item.value}</dd>
              </div>
            ))}
          </dl>
        </details>

        <p className="mt-4 border-t border-white/[0.06] pt-3.5 text-[11px] leading-relaxed text-copy-muted">
          Values shown above come directly from <code className="font-mono text-copy-secondary">POST /predict</code>. A timestamp supplied by the backend is used when present.
        </p>
      </div>
    </article>
  );
}
