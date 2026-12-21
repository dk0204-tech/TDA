import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Database, Github } from 'lucide-react';
import { NAV_GROUPS } from '../../lib/navigation';
import { cn } from '../../lib/utils';
import { APP_VERSION, GITHUB_URL, PROJECT } from '../../data/project';

interface SidebarContentProps {
  onNavigate?: () => void;
}

export function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-white/[0.1] bg-surface-elevated">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M16 5 27 25H5L16 5Z" stroke="#A78BFA" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M16 13 21.5 23h-11L16 13Z" fill="#A78BFA" fillOpacity=".18" stroke="#67E8F9" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="16" cy="5" r="2" fill="#F3F4F6" />
          <circle cx="5" cy="25" r="2" fill="#F3F4F6" />
          <circle cx="27" cy="25" r="2" fill="#F3F4F6" />
        </svg>
      </div>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold tracking-[-0.02em] text-copy">EnsembleLab</p>
        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.17em] text-copy-muted">ML research platform</p>
      </div>
    </div>
  );
}

export function SidebarContent({ onNavigate }: SidebarContentProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-white/[0.06] px-5">
        <BrandMark />
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
        <div className="space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-copy-muted">
                {group.label}
              </p>
              <ul className="mt-2 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex min-h-[38px] items-center gap-3 rounded-[9px] px-3 text-[13px] font-medium transition-colors duration-200',
                            isActive
                              ? 'bg-white/[0.065] text-copy'
                              : 'text-copy-secondary hover:bg-white/[0.035] hover:text-copy',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <motion.span
                                layoutId="sidebar-active"
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-accent"
                                aria-hidden="true"
                              />
                            )}
                            <Icon
                              className={cn(
                                'h-[15px] w-[15px] shrink-0 transition-colors',
                                isActive ? 'text-accent' : 'text-copy-muted group-hover:text-copy-secondary',
                              )}
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="shrink-0 space-y-3 border-t border-white/[0.06] p-4">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.022] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-copy-muted">
              <Database className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
              Dataset
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent-success" title="Reference dataset metadata available" />
          </div>
          <p className="mt-2.5 text-[12px] font-medium leading-snug text-copy">
            Breast Cancer Wisconsin Diagnostic
          </p>
          <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-copy-muted">
            scikit-learn · 569 × 30
            <br />
            Binary classification
          </p>
        </div>

        <p className="px-1 font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-copy-muted">
          Developed by {PROJECT.developer} · {PROJECT.organization}
        </p>

        <div className="flex items-center justify-between px-1">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 text-[12px] text-copy-secondary transition hover:text-copy"
          >
            <Github className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            GitHub repository
            <ArrowUpRight className="h-3 w-3 text-copy-muted" aria-hidden="true" />
          </a>
          <span className="font-mono text-[10px] text-copy-muted">v{APP_VERSION}</span>
        </div>
      </div>
    </div>
  );
}
