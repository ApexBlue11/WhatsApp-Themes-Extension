import { VaultStats, vault } from './storage';

export interface TelemetrySnapshot {
  vault: VaultStats;
  canvasBufferBytes: number;
  fxBackend: string;
  fxFrameMs: number;
  budgetPct60Hz: number;
  gpuLoadTier: 'Idle' | 'Light' | 'Moderate' | 'Heavy';
  jsHeapUsedBytes: number | null;
  jsHeapLimitBytes: number | null;
  chromiumNote: string;
  timestamp: number;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export async function collectTelemetry(fxStats: {
  backend: string;
  avgFrameMs: number;
  canvasBufferBytes: number;
  active: boolean;
}): Promise<TelemetrySnapshot> {
  const vStats = await vault.getStats();
  const budgetPct60Hz = Number(((fxStats.avgFrameMs / 16.67) * 100).toFixed(1));

  let gpuLoadTier: TelemetrySnapshot['gpuLoadTier'] = 'Idle';
  if (fxStats.active) {
    if (fxStats.avgFrameMs < 2.2) gpuLoadTier = 'Light';
    else if (fxStats.avgFrameMs < 7.5) gpuLoadTier = 'Moderate';
    else gpuLoadTier = 'Heavy';
  }

  const perfMem = (performance as unknown as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
  return {
    vault: vStats,
    canvasBufferBytes: fxStats.canvasBufferBytes,
    fxBackend: fxStats.backend,
    fxFrameMs: Number(fxStats.avgFrameMs.toFixed(2)),
    budgetPct60Hz,
    gpuLoadTier,
    jsHeapUsedBytes: perfMem ? perfMem.usedJSHeapSize : null,
    jsHeapLimitBytes: perfMem ? perfMem.jsHeapSizeLimit : null,
    chromiumNote: 'Exact OS CPU%/GPU% is sandboxed in Chromium extensions. Press Shift+Esc in Chrome for process-level Task Manager totals.',
    timestamp: Date.now(),
  };
}
