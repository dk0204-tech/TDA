import { useLocation } from 'react-router-dom';
import { Database, Menu, RefreshCw } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { getPageMeta } from '../../lib/navigation';
import { cn } from '../../lib/utils';
import { StatusIndicator } from '../common/StatusIndicator';

interface TopbarProps {
  onOpenNavigation: () => void;
}

export function Topbar({ onOpenNavigation }: TopbarProps) {
  const { pathname } = useLocation();
  const meta = getPageMeta(pathname);
  const health = useHealth();
  const unconfigured = health.status === 'unconfigured';
  const statusLabel =
    health.status === 'checking' ? 'Checking' : health.status === 'online' ? 'Online' : unconfigured ? 'Demo mode' : 'Offline';

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-white/[0.07] bg-ink/85 backdrop-blur-xl lg:left-[264px]">
      <div className="flex h-full items-center gap-3 px-4 sm:px-6 lg:px-8 xl:px-10">
        <button
          type="button"
          onClick={onOpenNavigation}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-white/[0.09] bg-white/[0.03] text-copy-secondary transition hover:text-copy lg:hidden"
          aria-label="Open navigation"
          aria-haspopup="dialog"
        >
          <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>

        <div className="flex min-w-0 items-center gap-2.5">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-copy-muted sm:inline">
            {meta.section}
          </span>
          <span className="hidden h-3 w-px bg-white/10 sm:inline" aria-hidden="true" />
          <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-copy">{meta.title}</p>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-copy-secondary xl:inline-flex">
            <Database className="h-3 w-3 text-copy-muted" strokeWidth={1.8} aria-hidden="true" />
            WDBC
            <span className="text-copy-muted">·</span>
            <span className="text-copy-muted normal-case tracking-normal">569 × 30</span>
          </span>

          <button
            type="button"
            onClick={() => void health.refresh()}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 transition hover:border-white/[0.16] hover:bg-white/[0.05] disabled:cursor-default disabled:hover:border-white/[0.08] disabled:hover:bg-white/[0.025]',
            )}
            disabled={unconfigured}
            title={
              unconfigured
                ? 'Frontend-only educational demo. No API is connected.'
                : health.status === 'online'
                  ? `API connected${health.latencyMs !== null ? ` · ${health.latencyMs} ms` : ''}. Click to re-check.`
                  : health.status === 'checking'
                    ? 'Checking the configured API'
                    : 'Configured API unavailable. Click to re-check.'
            }
            aria-label={unconfigured ? 'Frontend-only demo mode' : 'Refresh API connection status'}
          >
            <StatusIndicator status={health.status} label={statusLabel} />
            <RefreshCw
              className={cn('h-3 w-3 text-copy-muted', health.status === 'checking' && 'animate-spin')}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
