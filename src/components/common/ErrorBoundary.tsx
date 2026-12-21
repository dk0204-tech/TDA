import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('EnsembleLab render error', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ink px-6">
          <div className="panel w-full max-w-md p-7 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-accent-error/25 bg-accent-error/10 text-accent-error">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-xl font-semibold tracking-[-0.02em]">This view could not be rendered</h1>
            <p className="mt-2 text-sm leading-relaxed text-copy-secondary">
              An unexpected interface error occurred. Reload the page to return to the dashboard. Your local browser
              settings are not affected.
            </p>
            <button type="button" className="btn-primary mt-6" onClick={() => window.location.reload()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
