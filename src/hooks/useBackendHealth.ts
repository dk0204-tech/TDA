import { useCallback, useEffect, useRef, useState } from 'react';
import { API_CONFIGURED, checkHealth, getErrorMessage } from '../services/api';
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
  const [status, setStatus] = useState<ConnectionStatus>(API_CONFIGURED ? 'checking' : 'unconfigured');
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [version, setVersion] = useState<string | null>(null);
  const [service, setService] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const mountedRef = useRef(true);
  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const runCheck = useCallback(async (showChecking: boolean) => {
    if (!API_CONFIGURED) {
      setStatus('unconfigured');
      setLatencyMs(null);
      setVersion(null);
      setService(null);
      setError(null);
      setLastChecked(new Date());
      return;
    }
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    if (showChecking) setStatus('checking');
    try {
      const result = await checkHealth(controller.signal);
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      setStatus(result.online ? 'online' : 'offline');
      setLatencyMs(result.online ? result.latencyMs : null);
      setVersion(result.version ?? null);
      setService(result.service ?? null);
      setError(result.online ? null : 'The configured API reported an unhealthy status.');
      setLastChecked(new Date());
    } catch (caught) {
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      setStatus('offline');
      setLatencyMs(null);
      setError(getErrorMessage(caught));
      setLastChecked(new Date());
    }
  }, []);

  const refresh = useCallback(async () => {
    await runCheck(true);
  }, [runCheck]);

  useEffect(() => {
    mountedRef.current = true;
    if (!API_CONFIGURED) {
      setStatus('unconfigured');
      setLastChecked(new Date());
      return () => {
        mountedRef.current = false;
        requestIdRef.current += 1;
        controllerRef.current?.abort();
      };
    }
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
      requestIdRef.current += 1;
      window.clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      controllerRef.current?.abort();
    };
  }, [pollMs, runCheck]);

  return { status, latencyMs, version, service, error, lastChecked, refresh };
}
