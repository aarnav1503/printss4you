import { handleDemoRequest } from '../data/demoStore';

let backendPromise = null;

/**
 * Probes /api/health once per page session to detect whether the Express backend is running.
 * When running frontend-only (demo mode / static deploy), all API calls route cleanly to localStorage.
 */
async function hasLiveBackend() {
  if (import.meta.env.VITE_DEMO_ONLY === 'true') return false;
  if (!backendPromise) {
    backendPromise = (async () => {
      try {
        const res = await fetch('/api/health', { credentials: 'include' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return false;
        const data = await res.json();
        return Boolean(data?.ok && data?.service === 'printss4you-api');
      } catch {
        return false;
      }
    })();
  }
  return backendPromise;
}

/**
 * Unified request helper used across storefront, booking, tracking, and admin.
 * Uses the live Express API when reachable, and seamlessly falls back to localStorage demo mode when offline.
 */
export async function appRequest(url, options = {}) {
  const { body, headers, ...rest } = options;
  const useBackend = await hasLiveBackend();

  if (useBackend) {
    try {
      const res = await fetch(url, {
        credentials: 'include',
        headers: {
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...headers,
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        ...rest,
      });

      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        if (!res.ok) {
          const err = new Error(data.error || `Request failed (${res.status})`);
          err.status = res.status;
          throw err;
        }
        return data;
      }
    } catch (err) {
      // Rethrow explicit API validation/auth errors; fall back to demo only on transport failure
      if (typeof err?.status === 'number') throw err;
    }
  }

  return handleDemoRequest(url, { ...options, body });
}
