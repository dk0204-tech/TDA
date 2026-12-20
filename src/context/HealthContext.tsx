import { createContext, useContext, type ReactNode } from 'react';
import { useBackendHealth, type BackendHealthState } from '../hooks/useBackendHealth';

const HealthContext = createContext<BackendHealthState | null>(null);

export function HealthProvider({ children }: { children: ReactNode }) {
  const health = useBackendHealth();
  return <HealthContext.Provider value={health}>{children}</HealthContext.Provider>;
}

export function useHealth(): BackendHealthState {
  const context = useContext(HealthContext);
  if (!context) throw new Error('useHealth must be used inside HealthProvider');
  return context;
}
