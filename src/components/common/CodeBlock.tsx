import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface FormulaProps {
  label?: string;
  children: ReactNode;
  note?: string;
  className?: string;
}

export function Formula({ label, children, note, className }: FormulaProps) {
  return (
    <figure className={cn('overflow-hidden rounded-xl border border-white/[0.08] bg-ink/60', className)}>
      {label && (
        <figcaption className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
          <span className="tech-label">{label}</span>
          <span className="font-mono text-[10px] text-copy-muted">math</span>
        </figcaption>
      )}
      <div className="overflow-x-auto px-4 py-4 font-mono text-[15px] leading-relaxed text-copy sm:text-base">
        {children}
      </div>
      {note && <p className="border-t border-white/[0.07] px-4 py-2.5 text-xs leading-relaxed text-copy-muted">{note}</p>}
    </figure>
  );
}
