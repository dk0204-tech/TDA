import { FEATURE_BY_KEY } from '../../data/features';
import { cn } from '../../lib/utils';
import type { FeatureDefinition, FeatureFormValues, FeatureGroupDefinition } from '../../types/prediction';

interface FeatureInputGroupProps {
  group: FeatureGroupDefinition;
  features: FeatureDefinition[];
  values: FeatureFormValues;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  onChange: (key: string, value: string) => void;
  onBlur: (key: string) => void;
}

export function FeatureInputGroup({ group, features, values, errors, touched, onChange, onBlur }: FeatureInputGroupProps) {
  return (
    <fieldset className="panel overflow-hidden">
      <legend className="sr-only">{group.title}</legend>
      <div className="flex items-start gap-3.5 border-b border-white/[0.07] px-4 py-4 sm:px-5">
        <span className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-accent">{group.index}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-copy">{group.title}</h3>
            <span className="chip">{features.length} features</span>
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-copy-secondary">{group.description}</p>
        </div>
      </div>

      <div className="grid gap-x-4 gap-y-4 px-4 py-4 sm:grid-cols-2 sm:px-5 xl:grid-cols-5">
        {features.map((feature) => {
          const inputId = `feature-${feature.key.replace(/\s+/g, '-')}`;
          const errorId = `${inputId}-help`;
          const rawError = errors[feature.key];
          const showError = Boolean(touched[feature.key] && rawError);
          const range = `${FEATURE_BY_KEY[feature.key].min} – ${FEATURE_BY_KEY[feature.key].max}`;
          return (
            <div key={feature.key} className="min-w-0">
              <label htmlFor={inputId} className="block min-h-[32px] text-[12px] font-medium leading-snug text-copy-secondary">
                {feature.label}
              </label>
              <input
                id={inputId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
                value={values[feature.key] ?? ''}
                placeholder={feature.placeholder}
                onChange={(event) => onChange(feature.key, event.target.value)}
                onBlur={() => onBlur(feature.key)}
                aria-invalid={showError}
                aria-describedby={errorId}
                className={cn('input-base mt-1.5 px-2.5 text-[12.5px]', showError && 'border-accent-error/60 focus:border-accent-error/70 focus:ring-accent-error/15')}
              />
              <p id={errorId} className={cn('mt-1.5 min-h-[15px] font-mono text-[10px] leading-snug', showError ? 'text-accent-error' : 'text-copy-muted')}>
                {showError ? rawError : range}
              </p>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
