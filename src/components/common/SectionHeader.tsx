import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  size?: 'md' | 'lg';
  as?: 'h1' | 'h2';
}

export function SectionHeader({ eyebrow, title, description, actions, className, size = 'md', as: Heading = 'h2' }: SectionHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <div className="eyebrow mb-3">
            <span className="h-px w-5 bg-accent/70" aria-hidden="true" />
            {eyebrow}
          </div>
        )}
        <Heading
          className={cn(
            'font-semibold tracking-[-0.03em] text-copy text-balance',
            size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-[28px]',
          )}
        >
          {title}
        </Heading>
        {description && <p className="mt-3 max-w-xl text-sm leading-relaxed text-copy-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
