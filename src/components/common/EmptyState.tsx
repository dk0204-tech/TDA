import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
  tone?: 'default' | 'warning';
}

export function EmptyState({ icon, title, description, action, className, tone = 'default' }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-panel border border-dashed px-6 py-12 text-center',
        tone === 'warning' ? 'border-accent-warning/25 bg-accent-warning/[0.035]' : 'border-white/[0.11] bg-white/[0.018]',
        className,
      )}
    >
      {icon && (
        <div
          className={cn(
            'mb-4 flex h-11 w-11 items-center justify-center rounded-xl border',
            tone === 'warning'
              ? 'border-accent-warning/25 bg-accent-warning/10 text-accent-warning'
              : 'border-white/[0.09] bg-white/[0.035] text-copy-secondary',
          )}
        >
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold tracking-[-0.01em] text-copy">{title}</h3>
      <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-copy-secondary">{description}</p>
      {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
