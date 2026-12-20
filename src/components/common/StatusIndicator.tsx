import type { ConnectionStatus } from '../../types/model';
import { cn } from '../../lib/utils';

interface StatusIndicatorProps {
  status: ConnectionStatus;
  label?: string;
  className?: string;
  showLabel?: boolean;
}

const statusCopy: Record<ConnectionStatus, string> = {
  checking: 'Checking backend',
  online: 'Backend online',
  offline: 'Backend offline',
};

const dotCopy: Record<ConnectionStatus, string> = {
  checking: 'bg-accent-warning animate-pulse-soft',
  online: 'bg-accent-success shadow-[0_0_10px_rgba(52,211,153,0.55)]',
  offline: 'bg-copy-muted',
};

export function StatusIndicator({ status, label, className, showLabel = true }: StatusIndicatorProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-copy-secondary',
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotCopy[status])} aria-hidden="true" />
      {showLabel && <span>{label ?? statusCopy[status]}</span>}
    </span>
  );
}
