import { APP_VERSION } from './SidebarContent';

export function PageFooter() {
  return (
    <footer className="mt-16 border-t border-white/[0.07] pt-6 pb-2">
      <div className="flex flex-col gap-3 text-xs text-copy-muted sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-medium text-copy-secondary">EnsembleLab</p>
          <p className="mt-1">Machine Learning Research Project</p>
        </div>
        <p className="font-mono text-[10px] leading-relaxed sm:text-right">
          Built using Python, Scikit-learn, React and FastAPI.
          <br />
          <span className="text-copy-muted/80">Interface v{APP_VERSION} · Educational use only</span>
        </p>
      </div>
    </footer>
  );
}
