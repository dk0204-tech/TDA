import { APP_VERSION, GITHUB_PROFILE_URL, GITHUB_URL, PROJECT } from '../../data/project';

export function PageFooter() {
  return (
    <footer className="mt-16 border-t border-white/[0.07] pb-2 pt-6">
      <div className="flex flex-col gap-4 text-xs text-copy-muted sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-medium text-copy-secondary">{PROJECT.name} · {PROJECT.organization}</p>
          <p className="mt-1">{PROJECT.type}</p>
          <p className="mt-1">Developed by {PROJECT.developer}</p>
        </div>
        <div className="font-mono text-[10px] leading-relaxed sm:text-right">
          <p>Built with React, TypeScript, Vite and Tailwind CSS.</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 sm:justify-end">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer noopener" className="text-copy-secondary underline decoration-white/15 underline-offset-2 transition hover:text-copy">
              GitHub repository
            </a>
            <a href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer noopener" className="text-copy-secondary underline decoration-white/15 underline-offset-2 transition hover:text-copy">
              GitHub profile
            </a>
          </div>
          <p className="mt-1.5 text-copy-muted/80">Interface v{APP_VERSION} · Educational use only</p>
        </div>
      </div>
    </footer>
  );
}
