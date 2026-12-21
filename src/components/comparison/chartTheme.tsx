import type { ReactNode } from 'react';
import type { ModelId } from '../../types/model';

export const MODEL_CHART_COLORS: Record<ModelId, string> = {
  decision_tree: '#A78BFA',
  random_forest: '#67E8F9',
  extra_trees: '#34D399',
  adaboost: '#FBBF24',
  gradient_boosting: '#FB7185',
};

export const CHART_GRID = 'rgba(255,255,255,0.065)';
export const CHART_AXIS = 'rgba(255,255,255,0.14)';
export const AXIS_TICK = { fill: '#9299A7', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' };

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

interface LabTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  formatter?: (value: number, name: string) => string;
  labelFormatter?: (label: string | number) => string;
}

export function LabTooltip({ active, payload, label, formatter, labelFormatter }: LabTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="min-w-[150px] rounded-[10px] border border-white/[0.12] bg-[#151923]/95 px-3.5 py-3 shadow-panel backdrop-blur">
      {label !== undefined && <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">{labelFormatter ? labelFormatter(label) : label}</p>}
      <div className="space-y-1.5">
        {payload.map((entry, index) => {
          const raw = typeof entry.value === 'number' ? entry.value : Number(entry.value);
          const name = entry.name ?? entry.dataKey ?? '';
          return (
            <div key={`${name}-${index}`} className="flex items-center justify-between gap-4 text-[12px]">
              <span className="flex items-center gap-2 text-copy-secondary">
                <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: entry.color ?? '#A78BFA' }} aria-hidden="true" />
                {name}
              </span>
              <span className="font-mono text-copy">{formatter && Number.isFinite(raw) ? formatter(raw, name) : entry.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ChartPanelProps {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
  badge?: string;
}

export function ChartPanel({ title, description, children, className = '', badge }: ChartPanelProps) {
  return (
    <section className={`panel flex min-w-0 flex-col p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-copy">{title}</h3>
          <p className="mt-1 text-[12px] leading-relaxed text-copy-secondary">{description}</p>
        </div>
        {badge && <span className="chip shrink-0">{badge}</span>}
      </div>
      <div className="mt-5 min-w-0 flex-1">{children}</div>
    </section>
  );
}
