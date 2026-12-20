import { useEffect, useRef, type ReactNode } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface MetricCardProps {
  label: string;
  value: number | string;
  hint?: string;
  icon?: ReactNode;
  accent?: 'default' | 'accent' | 'cyan' | 'success' | 'warning';
  decimals?: number;
  suffix?: string;
  className?: string;
  compact?: boolean;
}

const accentText: Record<NonNullable<MetricCardProps['accent']>, string> = {
  default: 'text-copy',
  accent: 'text-accent',
  cyan: 'text-accent-cyan',
  success: 'text-accent-success',
  warning: 'text-accent-warning',
};

function AnimatedNumber({ value, decimals }: { value: number; decimals: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  const reduceMotion = useReducedMotion();
  const startedRef = useRef(false);

  useEffect(() => {
    if (!inView || startedRef.current || !ref.current) return;
    startedRef.current = true;
    if (reduceMotion) {
      ref.current.textContent = value.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      return;
    }
    const controls = animate(0, value, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (ref.current) {
          ref.current.textContent = latest.toLocaleString('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          });
        }
      },
    });
    return () => controls.stop();
  }, [inView, value, decimals, reduceMotion]);

  return (
    <span ref={ref}>
      {value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  hint,
  icon,
  accent = 'default',
  decimals = 0,
  suffix,
  className,
  compact = false,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-card border border-white/[0.08] bg-surface p-5 transition duration-300 hover:border-white/[0.14]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="tech-label">{label}</span>
        {icon && <span className="text-copy-muted transition group-hover:text-copy-secondary">{icon}</span>}
      </div>
      <div
        className={cn(
          'mt-4 font-mono font-medium tracking-[-0.04em]',
          compact ? 'text-[26px]' : 'text-[32px]',
          accentText[accent],
        )}
      >
        {typeof value === 'number' ? (
          <>
            <AnimatedNumber value={value} decimals={decimals} />
            {suffix}
          </>
        ) : (
          <>
            {value}
            {suffix}
          </>
        )}
      </div>
      {hint && <p className="mt-2 text-xs leading-relaxed text-copy-muted">{hint}</p>}
    </div>
  );
}
