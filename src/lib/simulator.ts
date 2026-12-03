/**
 * FunnelScript Web UI Execution Bridge.
 * 
 * PHASE 1 SINGLE SOURCE OF TRUTH MANDATE:
 * In-browser TypeScript simulation logic, linear congruential RNG, and stochastic math
 * have been permanently deprecated and eliminated from this module.
 * 
 * All parsing, linting, RNG seeding, event execution, and financial ledger accounting
 * execute exclusively in Python (src/funnelscript/runtime/engine.py).
 * 
 * This module acts strictly as a typed client bridge communicating with the canonical
 * FunnelScript Python runtime API bridge or WebAssembly runtime.
 */

import type { StrategyAST, BrowserPreviewResult, SimulationResult } from '../types';

export const RUNTIME_DEPRECATION_NOTICE =
  'Phase 1 Mandate: In-browser TypeScript simulation has been permanently deprecated. All simulation math and financial ledger metrics run exclusively on the canonical FunnelScript Python engine (funnelscript simulate or local runtime bridge).';

export function resolveApiBaseUrl(): string {
  const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
  const envUrl = metaEnv?.VITE_API_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');
  if (typeof window !== 'undefined' && window.location.port !== '5173' && window.location.origin.startsWith('http')) {
    return window.location.origin;
  }
  return 'http://127.0.0.1:8000';
}

export interface RuntimeHealth {
  online: boolean;
  version?: string;
  capabilities?: string[];
}

export async function checkRuntimeHealth(baseUrl = resolveApiBaseUrl()): Promise<RuntimeHealth> {
  try {
    const resp = await fetch(`${baseUrl}/api/health`);
    if (!resp.ok) return { online: false };
    const data = (await resp.json()) as { status?: string; version?: string; capabilities?: string[] };
    return {
      online: data.status === 'ok',
      version: data.version,
      capabilities: data.capabilities,
    };
  } catch {
    return { online: false };
  }
}

/**
 * Client for fetching verified simulation telemetry from the canonical Python engine.
 */
export async function fetchCanonicalSimulation(
  ast: StrategyAST,
  apiUrl = `${resolveApiBaseUrl()}/api/simulate`
): Promise<BrowserPreviewResult> {
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ast),
    });
    if (!response.ok) {
      return {
        status: 'unsupported',
        reason: `Python runtime API returned HTTP ${response.status}: ${await response.text()}`,
      };
    }
    const metrics: SimulationResult = await response.json();
    return {
      status: 'illustrative',
      metrics,
      limitations: 'Executed by canonical FunnelScript Python simulation engine.',
    };
  } catch (err) {
    return {
      status: 'unsupported',
      reason: `Cannot reach FunnelScript Python runtime at ${apiUrl}. Run 'funnelscript serve' or export simulation JSON via 'funnelscript simulate <file> --export-json'. (${err})`,
    };
  }
}

/**
 * Synchronous client stub for UI preview.
 * Enforces fail-closed deprecation of duplicate TypeScript simulation math.
 */
export function runInBrowserSimulation(
  _ast: StrategyAST,
  _trialsCount = 50,
  _seed = 12345
): BrowserPreviewResult {
  return {
    status: 'unsupported',
    reason: RUNTIME_DEPRECATION_NOTICE,
  };
}
