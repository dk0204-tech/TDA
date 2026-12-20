import { cn } from '../../lib/utils';

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-shimmer rounded-md bg-[linear-gradient(90deg,rgba(255,255,255,0.035)_25%,rgba(255,255,255,0.075)_50%,rgba(255,255,255,0.035)_75%)] bg-[length:200%_100%]',
        className,
      )}
      aria-hidden="true"
    />
  );
}

interface LoadingStateProps {
  variant?: 'cards' | 'table' | 'chart' | 'form';
  label?: string;
  count?: number;
}

export function LoadingState({ variant = 'cards', label = 'Loading', count = 4 }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" aria-label={label}>
      <span className="sr-only">{label}</span>
      {variant === 'cards' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: count }).map((_, index) => (
            <div key={index} className="panel p-5">
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="mt-5 h-8 w-28" />
              <Skeleton className="mt-3 h-2.5 w-36" />
            </div>
          ))}
        </div>
      )}
      {variant === 'table' && (
        <div className="panel overflow-hidden">
          <div className="border-b border-white/[0.07] p-4">
            <Skeleton className="h-3 w-40" />
          </div>
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="grid grid-cols-5 gap-6 border-b border-white/[0.05] px-4 py-4 last:border-0">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      )}
      {variant === 'chart' && (
        <div className="panel p-5">
          <Skeleton className="h-3 w-36" />
          <div className="mt-6 flex h-56 items-end gap-4">
            {['h-40', 'h-52', 'h-36', 'h-48', 'h-44'].map((height) => (
              <Skeleton key={height} className={`flex-1 ${height}`} />
            ))}
          </div>
        </div>
      )}
      {variant === 'form' && (
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, group) => (
            <div key={group} className="panel p-5">
              <Skeleton className="h-3 w-44" />
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {Array.from({ length: 5 }).map((__, index) => (
                  <div key={index}>
                    <Skeleton className="h-2.5 w-24" />
                    <Skeleton className="mt-2 h-11 w-full" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
