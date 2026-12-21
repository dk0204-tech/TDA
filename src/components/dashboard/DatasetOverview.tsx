import { Database } from 'lucide-react';

const rows = [
  { label: 'Dataset', value: 'Breast Cancer Wisconsin Diagnostic' },
  { label: 'Source', value: 'Scikit-learn' },
  { label: 'Task', value: 'Binary classification' },
  { label: 'Features', value: '30', mono: true },
  { label: 'Samples', value: '569', mono: true },
  { label: 'Classes', value: 'Malignant / Benign' },
];

export function DatasetOverview() {
  return (
    <aside className="relative overflow-hidden rounded-panel border border-white/[0.1] bg-[#0D1017]/90 shadow-panel backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Database className="h-4 w-4 text-accent-cyan" strokeWidth={1.8} aria-hidden="true" />
          <h2 className="text-[13px] font-medium text-copy">Dataset identification</h2>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-copy-muted">WDBC</span>
      </div>

      <dl className="divide-y divide-white/[0.055] px-5">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[88px_minmax(0,1fr)] items-baseline gap-3 py-3">
            <dt className="tech-label">{row.label}</dt>
            <dd
              className={
                row.mono
                  ? 'font-mono text-[13px] font-medium text-copy'
                  : 'text-[13px] leading-snug text-copy'
              }
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="border-t border-white/[0.07] bg-white/[0.018] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <span className="tech-label">Feature blocks</span>
          <span className="font-mono text-[10px] text-copy-secondary">3 × 10</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { label: 'Mean', count: '10' },
            { label: 'Std. error', count: '10' },
            { label: 'Worst', count: '10' },
          ].map((block) => (
            <div key={block.label} className="rounded-lg border border-white/[0.07] bg-ink/50 px-2.5 py-2">
              <p className="font-mono text-[13px] text-copy">{block.count}</p>
              <p className="mt-0.5 text-[10px] text-copy-muted">{block.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-copy-muted">
          Reference specification. The project uses the Scikit-learn{' '}
          <code className="font-mono text-copy-secondary">load_breast_cancer()</code> dataset.
        </p>
      </div>
    </aside>
  );
}
