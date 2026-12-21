import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { MODEL_BY_ID } from '../../data/models';
import { MODEL_ICONS } from '../../lib/navigation';
import { cn, formatDuration, formatMetric, formatPercent } from '../../lib/utils';
import type { ModelMetrics } from '../../types/metrics';
import type { ModelId } from '../../types/model';

export type SortKey = 'name' | 'category' | 'accuracy' | 'precision' | 'recall' | 'f1' | 'rocAuc' | 'trainingTime';
export type SortDirection = 'asc' | 'desc';

interface ComparisonTableProps {
  models: ModelMetrics[];
  selectedIds: Set<string>;
  onToggle: (id: ModelId) => void;
  onSelectAll: () => void;
  sortKey: SortKey;
  sortDirection: SortDirection;
  onSort: (key: SortKey) => void;
  focusId?: string | null;
}

const COLUMNS: Array<{ key: SortKey; label: string; align?: 'right'; numeric?: boolean }> = [
  { key: 'name', label: 'Algorithm' },
  { key: 'category', label: 'Category' },
  { key: 'accuracy', label: 'Accuracy', numeric: true, align: 'right' },
  { key: 'precision', label: 'Precision', numeric: true, align: 'right' },
  { key: 'recall', label: 'Recall', numeric: true, align: 'right' },
  { key: 'f1', label: 'F1-score', numeric: true, align: 'right' },
  { key: 'rocAuc', label: 'ROC-AUC', numeric: true, align: 'right' },
  { key: 'trainingTime', label: 'Training time', numeric: true, align: 'right' },
];

function sortValue(model: ModelMetrics, key: SortKey): string | number {
  if (key === 'name') return MODEL_BY_ID[model.modelId as ModelId]?.name ?? model.modelId;
  if (key === 'category') return MODEL_BY_ID[model.modelId as ModelId]?.category ?? '';
  return model[key];
}

export function ComparisonTable({
  models,
  selectedIds,
  onToggle,
  onSelectAll,
  sortKey,
  sortDirection,
  onSort,
  focusId,
}: ComparisonTableProps) {
  const sorted = [...models].sort((a, b) => {
    const av = sortValue(a, sortKey);
    const bv = sortValue(b, sortKey);
    const order = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return sortDirection === 'asc' ? order : -order;
  });
  const allSelected = models.length > 0 && models.every((model) => selectedIds.has(model.modelId));

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-col gap-2 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-copy">Classifier comparison</h3>
          <p className="mt-1 text-[12px] text-copy-secondary">Click a metric heading to sort. Ticks control which models appear in the charts.</p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">{models.length} evaluated models</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] text-left text-[13px]">
          <caption className="sr-only">Evaluation metrics for each classifier in the current preview</caption>
          <thead>
            <tr className="border-b border-white/[0.07] bg-white/[0.02]">
              <th scope="col" className="w-12 px-4 py-3">
                <input type="checkbox" checked={allSelected} onChange={onSelectAll} aria-label="Select all models for charts" className="h-4 w-4 cursor-pointer rounded border-white/20 bg-ink accent-[#A78BFA]" />
              </th>
              {COLUMNS.map((column) => {
                const active = sortKey === column.key;
                const Icon = active ? (sortDirection === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
                return (
                  <th key={column.key} scope="col" aria-sort={active ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'} className={cn('px-4 py-3', column.align === 'right' && 'text-right')}>
                    <button type="button" onClick={() => onSort(column.key)} className={cn('inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition hover:text-copy', active ? 'text-accent' : 'text-copy-muted', column.align === 'right' && 'flex-row-reverse')}>
                      {column.label}
                      <Icon className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.055]">
            {sorted.map((model) => {
              const definition = MODEL_BY_ID[model.modelId as ModelId];
              const Icon = definition ? MODEL_ICONS[definition.icon] : null;
              const selected = selectedIds.has(model.modelId);
              const focused = focusId === model.modelId;
              return (
                <tr key={model.modelId} className={cn('transition hover:bg-white/[0.025]', !selected && 'opacity-55', focused && 'bg-accent/[0.055]')}>
                  <td className="px-4 py-3.5">
                    <input type="checkbox" checked={selected} onChange={() => onToggle(model.modelId as ModelId)} aria-label={`Include ${definition?.name ?? model.modelId} in charts`} className="h-4 w-4 cursor-pointer rounded border-white/20 bg-ink accent-[#A78BFA]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      {Icon && definition && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border" style={{ borderColor: `${definition.accent}2E`, backgroundColor: `${definition.accent}10`, color: definition.accent }}><Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" /></span>}
                      <div>
                        <p className="font-medium text-copy">{definition?.name ?? model.modelId}</p>
                        {focused && <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-accent">selected in laboratory</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-copy-secondary">{definition?.category ?? '—'}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-copy">{formatPercent(model.accuracy)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-copy-secondary">{formatMetric(model.precision)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-copy-secondary">{formatMetric(model.recall)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-copy">{formatMetric(model.f1)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-copy-secondary">{formatMetric(model.rocAuc)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-copy-secondary">{formatDuration(model.trainingTime)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
