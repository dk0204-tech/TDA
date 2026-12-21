import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface InfoNoticeProps {
  title?: string;
  children: ReactNode;
  tone?: 'neutral' | 'warning' | 'error' | 'accent';
  icon?: ReactNode;
  className?: string;
}

const tones = {
  neutral: 'border-white/[0.09] bg-white/[0.025] text-copy-secondary',
  warning: 'border-accent-warning/25 bg-accent-warning/[0.055] text-[#f5d58b]',
  error: 'border-accent-error/25 bg-accent-error/[0.055] text-[#ffb2bf]',
  accent: 'border-accent/25 bg-accent/[0.06] text-[#d7cbff]',
};

export function InfoNotice({ title, children, tone = 'neutral', icon, className }: InfoNoticeProps) {
  return (
    <div className={cn('flex gap-3 rounded-xl border px-4 py-3.5 text-[13px] leading-relaxed', tones[tone], className)}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0">
        {title && <p className="font-semibold text-copy">{title}</p>}
        <div className={cn(title && 'mt-1')}>{children}</div>
      </div>
    </div>
  );
}
