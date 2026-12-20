import { useCallback, useEffect, useRef, useState } from 'react';
import { checkHealth, getErrorMessage } from '../services/api';
import type { ConnectionStatus } from '../types/model';

export interface BackendHealthState {
  status: ConnectionStatus;
  latencyMs: number | null;
  version: string | null;
  service: string | null;
  error: string | null;
  lastChecked: Date | null;
  refresh: () => Promise<void>;
}

const POLL_INTERVAL_MS = 20_000;

export function useBackendHealth(pollMs = POLL_INTERVAL_MS): BackendHealthState {
  const [status, setStatus] = useState<ConnectionStatus>('checking');
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [version, setVersion] = useState<string | null>(null);
  const [service, setService] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const mountedRef = useRef(true);
  const controllerRef = useRef<AbortController | null>(null);
  const runningRef = useRef(false);

  const runCheck = useCallback(async (showChecking: boolean) => {
    if (runningRef.current) return;
    runningRef.current = true;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    if (showChecking) setStatus('checking');
    try {
      const result = await checkHealth(controller.signal);
      if (!mountedRef.current) return;
      setStatus(result.online ? 'online' : 'offline');
      setLatencyMs(result.online ? result.latencyMs : null);
      setVersion(result.version ?? null);
      setService(result.service ?? null);
      setError(result.online ? null : 'The backend reported an unhealthy status.');
      setLastChecked(new Date());
    } catch (caught) {
      if (!mountedRef.current) return;
      setStatus('offline');
      setLatencyMs(null);
      setError(getErrorMessage(caught));
      setLastChecked(new Date());
    } finally {
      runningRef.current = false;
    }
  }, []);

  const refresh = useCallback(async () => {
    await runCheck(true);
  }, [runCheck]);

  useEffect(() => {
    mountedRef.current = true;
    void runCheck(true);
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void runCheck(false);
    }, pollMs);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void runCheck(false);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      mountedRef.current = false;
      window.clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      controllerRef.current?.abort();
    };
  }, [pollMs, runCheck]);

  return { status, latencyMs, version, service, error, lastChecked, refresh };
}
