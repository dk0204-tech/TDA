import { MODEL_BY_ID } from '../../data/models';
import { formatPercent } from '../../lib/utils';
import type { ConfusionMatrix as ConfusionMatrixType, ModelMetrics } from '../../types/metrics';
import type { ModelId } from '../../types/model';

interface ConfusionMatrixProps {
  metrics: ModelMetrics;
}

interface Cell {
  code: string;
  label: string;
  count: number;
  correct: boolean;
}

function ratio(count: number, max: number): number {
  if (!max) return 0;
  return Math.max(0, Math.min(1, count / max));
}

function MatrixCell({ cell, max }: { cell: Cell; max: number }) {
  const strength = ratio(cell.count, max);
  const rgb = cell.correct ? '52,211,153' : '251,113,133';
  return (
    <td className="p-1">
      <div
        className="flex min-h-[92px] flex-col justify-between rounded-xl border p-3"
        style={{
          backgroundColor: `rgba(${rgb},${0.045 + strength * 0.18})`,
          borderColor: `rgba(${rgb},${0.14 + strength * 0.24})`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: cell.correct ? '#34D399' : '#FB7185' }}>{cell.code}</span>
          <span className="text-right font-mono text-[9px] uppercase tracking-[0.08em] text-copy-muted">{cell.label}</span>
        </div>
        <p className="mt-2 font-mono text-[26px] font-medium leading-none tracking-[-0.04em] text-copy">{cell.count}</p>
      </div>
    </td>
  );
}

export function ConfusionMatrix({ metrics }: ConfusionMatrixProps) {
  const definition = MODEL_BY_ID[metrics.modelId as ModelId];
  const name = definition?.name ?? metrics.modelId;
  const matrix: ConfusionMatrixType | undefined = metrics.confusionMatrix;

  if (!matrix) {
    return (
      <article className="panel min-w-0 p-5">
        <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-copy">{name}</h3>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Confusion matrix</p>
        <div className="mt-5 rounded-xl border border-dashed border-white/[0.1] px-4 py-8 text-center text-[12.5px] leading-relaxed text-copy-secondary">
          The data source did not include a confusion matrix for this model. Counts are not estimated in the browser.
        </div>
      </article>
    );
  }

  const cells: Cell[] = [
    { code: 'TP', label: 'True positive', count: matrix.truePositive, correct: true },
    { code: 'FN', label: 'False negative', count: matrix.falseNegative, correct: false },
  ];
  const cellsBottom: Cell[] = [
    { code: 'FP', label: 'False positive', count: matrix.falsePositive, correct: false },
    { code: 'TN', label: 'True negative', count: matrix.trueNegative, correct: true },
  ];
  const max = Math.max(matrix.truePositive, matrix.trueNegative, matrix.falsePositive, matrix.falseNegative, 1);
  const total = matrix.truePositive + matrix.trueNegative + matrix.falsePositive + matrix.falseNegative;

  return (
    <article className="panel min-w-0 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-copy">{name}</h3>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-copy-muted">Confusion matrix</p>
        </div>
        <span className="chip">Accuracy {formatPercent(metrics.accuracy)}</span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[320px] border-separate border-spacing-0">
          <caption className="sr-only">Confusion matrix for {name}. Positive class is malignant. Total {total} test samples.</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[86px] pb-2 text-left align-bottom">
                <span className="tech-label">Actual ↓</span>
              </th>
              <th scope="col" className="px-1 pb-2 text-center">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-copy-secondary">Predicted malignant</span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.08em] text-accent">positive</span>
              </th>
              <th scope="col" className="px-1 pb-2 text-center">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-copy-secondary">Predicted benign</span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.08em] text-copy-muted">negative</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="py-1 pr-2 text-left align-middle">
                <span className="block text-[12px] font-medium text-copy">Malignant</span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.08em] text-accent">actual positive</span>
              </th>
              <MatrixCell cell={cells[0]} max={max} />
              <MatrixCell cell={cells[1]} max={max} />
            </tr>
            <tr>
              <th scope="row" className="py-1 pr-2 text-left align-middle">
                <span className="block text-[12px] font-medium text-copy">Benign</span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.08em] text-copy-muted">actual negative</span>
              </th>
              <MatrixCell cell={cellsBottom[0]} max={max} />
              <MatrixCell cell={cellsBottom[1]} max={max} />
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/[0.06] pt-3.5 text-[11px] leading-relaxed text-copy-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-accent-success/70" aria-hidden="true" />Correct decision</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-accent-error/70" aria-hidden="true" />Error</span>
        <span className="ml-auto font-mono text-[10px]">n = {total}</span>
      </div>
      <p className="mt-2.5 text-[11.5px] leading-relaxed text-copy-muted">
        Positive class: Malignant. A false negative is a malignant case predicted as benign; a false positive is a benign case predicted as malignant.
      </p>
    </article>
  );
}
