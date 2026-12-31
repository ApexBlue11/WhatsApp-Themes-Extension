import { FxMode, FxSettings } from '../schema/tokens';
import { FxRenderer } from './fx-renderer';
import { hexToRgba, mixHex } from './palette';

export interface FxStats {
  backend: string;
  avgFrameMs: number;
  canvasBufferBytes: number;
  active: boolean;
  chatMode: FxMode;
  sidebarMode: FxMode;
  capCount: number;
  composeFrameMode: FxMode;
  burstCount: number;
  lastBurstKind: string | null;
  dripCount: number;
  lastShedKind: string | null;
}

class FxSurfaceHost {
  readonly surface: 'chat' | 'sidebar';
  private container: HTMLElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private worker: Worker | null = null;
  private fallback: FxRenderer | null = null;
  private rafId = 0;
  private lastTs = 0;
  private currentMode: FxMode = 'off';
  private currentConfig = { mode: 'off' as FxMode, density: 1, speed: 1, fpsCap: 60, accentHex: '#38d9a9', secondaryHex: '#6366f1' };
  private usingWorker = false;
  private paused = false;
  private resizeObs: ResizeObserver | null = null;
  private workerStats = { backend: 'none', avgFrameMs: 0, bufferBytes: 0 };
  private workerBlobUrl: string | null = null;
  private contextType: 'gl' | '2d' | null = null;

  constructor(surface: 'chat' | 'sidebar') {
    this.surface = surface;
  }

  private async ensureWorkerCode(): Promise<string | null> {
    try {
      const bg = chrome.runtime.getManifest?.().background;
      const sw = bg && 'service_worker' in bg ? bg.service_worker : '';
      const prefix = sw.startsWith('dist/') ? 'dist/' : '';
      const url = chrome.runtime.getURL(`${prefix}fx-worker.js`);
      const res = await fetch(url);
      if (!res.ok) return null;
      return await res.text();
    } catch {
      return null;
    }
  }

  mount(
    target: HTMLElement | null,
    mode: FxMode,
    fx: FxSettings,
    accentHex: string,
    secondaryHex: string,
    visible: boolean,
  ): void {
    if (!target || mode === 'off') {
      this.currentMode = 'off';
      this.teardownCanvas();
      return;
    }

    const neededCtx: 'gl' | '2d' = mode === 'aurora' || mode === 'rain-glass' ? 'gl' : '2d';
    const needsRecreate =
      this.container !== target ||
      !this.canvas?.isConnected ||
      this.contextType !== neededCtx;

    this.currentMode = mode;
    this.currentConfig = { mode, density: fx.density, speed: fx.speed, fpsCap: fx.fpsCap, accentHex, secondaryHex };
    this.paused = !visible;

    if (needsRecreate) {
      this.teardownCanvas();
      this.container = target;
      this.contextType = neededCtx;
      void this.createCanvasHost(target, fx.preferWorker);
    } else if (this.usingWorker && this.worker) {
      if (this.canvas) this.canvas.dataset.fxMode = mode;
      this.worker.postMessage({ type: 'config', config: this.currentConfig });
      this.worker.postMessage({ type: 'pause', paused: this.paused });
    } else if (this.fallback) {
      if (this.canvas) this.canvas.dataset.fxMode = mode;
      this.fallback.setConfig(this.currentConfig);
      this.updateMainLoop();
    }
  }

  private async createCanvasHost(target: HTMLElement, preferWorker: boolean): Promise<void> {
    const w = Math.max(1, target.clientWidth || window.innerWidth);
    const h = Math.max(1, target.clientHeight || window.innerHeight);
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

    const canvas = document.createElement('canvas');
    canvas.className = `wa-studio-fx-canvas wa-studio-fx-${this.surface}`;
    canvas.dataset.waStudioFx = this.surface;
    canvas.dataset.fxMode = this.currentConfig.mode;
    // Always insert first and sit at z-index: -1 inside isolation: isolate host so FX never cover WA UI!
    target.insertBefore(canvas, target.firstChild);
    this.canvas = canvas;

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => this.handleResize());
      this.resizeObs.observe(target);
    }

    // Attempt off-thread OffscreenCanvas Worker first
    let startedWorker = false;
    if (preferWorker && typeof Worker !== 'undefined' && typeof canvas.transferControlToOffscreen === 'function') {
      try {
        const code = await this.ensureWorkerCode();
        if (code && this.canvas === canvas) {
          this.workerBlobUrl = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
          const worker = new Worker(this.workerBlobUrl);
          const offscreen = canvas.transferControlToOffscreen();

          await new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('worker-timeout')), 800);
            worker.onmessage = (ev: MessageEvent) => {
              const d = ev.data;
              if (d?.type === 'ready') {
                clearTimeout(timeout);
                this.workerStats = {
                  backend: `worker-${d.backend}`,
                  avgFrameMs: 0.4,
                  bufferBytes: d.bufferBytes || w * h * 4,
                };
                resolve();
              } else if (d?.type === 'stats') {
                this.workerStats = {
                  backend: `worker-${d.backend}`,
                  avgFrameMs: d.avgFrameMs || 0,
                  bufferBytes: d.bufferBytes || 0,
                };
              }
            };
            worker.onerror = () => {
              clearTimeout(timeout);
              reject(new Error('worker-error'));
            };
            worker.postMessage(
              { type: 'init', canvas: offscreen, width: w, height: h, dpr, config: this.currentConfig },
              [offscreen],
            );
          });

          this.worker = worker;
          this.usingWorker = true;
          startedWorker = true;
          if (this.paused) worker.postMessage({ type: 'pause', paused: true });
          if (this.lastBackdropBlob) void this.pushBackdropToRenderer();
        }
      } catch {
        // CSP or environment blocked Worker/OffscreenCanvas -> clean fresh canvas fallback!
        if (this.worker) {
          try { this.worker.terminate(); } catch {}
          this.worker = null;
        }
        if (this.workerBlobUrl) {
          URL.revokeObjectURL(this.workerBlobUrl);
          this.workerBlobUrl = null;
        }
      }
    }

    if (!startedWorker && this.container === target) {
      // Replace canvas because transferControlToOffscreen may have detached the old one
      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.className = `wa-studio-fx-canvas wa-studio-fx-${this.surface}`;
      fallbackCanvas.dataset.waStudioFx = this.surface;
      fallbackCanvas.dataset.fxMode = this.currentConfig.mode;
      canvas.replaceWith(fallbackCanvas);
      this.canvas = fallbackCanvas;
      const renderer = new FxRenderer(fallbackCanvas, w, h, dpr);
      renderer.setConfig(this.currentConfig);
      this.fallback = renderer;
      this.usingWorker = false;
      // Paint first frame immediately for deterministic verification screenshots
      renderer.step(1 / 60);
      this.updateMainLoop();
    }
  }

  private handleResize(): void {
    if (!this.container || !this.canvas) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    if (this.usingWorker && this.worker) {
      this.worker.postMessage({ type: 'resize', width: w, height: h, dpr });
    } else if (this.fallback) {
      this.fallback.resize(w, h, dpr);
    }
  }

  private updateMainLoop(): void {
    if (this.paused || !this.fallback) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      return;
    }
    if (this.rafId) return;
    const loop = (ts: number) => {
      if (this.paused || !this.fallback) {
        this.rafId = 0;
        return;
      }
      const minInterval = 1000 / Math.max(15, Math.min(60, this.currentConfig.fpsCap));
      if (!this.lastTs || ts - this.lastTs >= minInterval - 2) {
        const dt = this.lastTs ? (ts - this.lastTs) / 1000 : 1 / 60;
        this.lastTs = ts;
        this.fallback.step(dt);
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (this.usingWorker && this.worker) {
      this.worker.postMessage({ type: 'pause', paused });
    } else {
      this.updateMainLoop();
    }
  }

  private lastBackdropBlob: Blob | null = null;

  setBackdropBlob(blob: Blob | null): void {
    this.lastBackdropBlob = blob;
    void this.pushBackdropToRenderer();
  }

  private async pushBackdropToRenderer(): Promise<void> {
    if (!this.lastBackdropBlob) {
      if (this.usingWorker && this.worker) this.worker.postMessage({ type: 'backdrop', bitmap: null });
      else if (this.fallback) this.fallback.setBackdrop(null);
      return;
    }
    if (typeof createImageBitmap !== 'function') return;
    try {
      const bmp = await createImageBitmap(this.lastBackdropBlob);
      if (this.usingWorker && this.worker) {
        this.worker.postMessage({ type: 'backdrop', bitmap: bmp }, [bmp]);
      } else if (this.fallback) {
        this.fallback.setBackdrop(bmp);
      } else {
        bmp.close();
      }
    } catch {
      // ignore undecodable backdrop
    }
  }

  burst(kind: 'hearts' | 'confetti' | 'sakura' | 'sparkle'): void {
    if (this.usingWorker && this.worker) {
      this.worker.postMessage({ type: 'burst', kind });
    } else if (this.fallback) {
      this.fallback.triggerBurst(kind);
    }
  }

  getStats(): { backend: string; avgFrameMs: number; bufferBytes: number; active: boolean; mode: FxMode } {
    if (this.currentMode === 'off') {
      return { backend: 'idle', avgFrameMs: 0, bufferBytes: 0, active: false, mode: 'off' };
    }
    if (this.usingWorker) {
      return {
        backend: this.workerStats.backend,
        avgFrameMs: this.workerStats.avgFrameMs,
        bufferBytes: this.workerStats.bufferBytes,
        active: !this.paused,
        mode: this.currentMode,
      };
    }
    if (this.fallback) {
      return {
        backend: `main-${this.fallback.getBackend()}`,
        avgFrameMs: this.fallback.getAvgFrameMs(),
        bufferBytes: this.fallback.getBufferBytes(),
        active: !this.paused,
        mode: this.currentMode,
      };
    }
    return { backend: 'initializing', avgFrameMs: 0, bufferBytes: 0, active: true, mode: this.currentMode };
  }

  teardownCanvas(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    if (this.worker) {
      try {
        this.worker.postMessage({ type: 'dispose' });
        this.worker.terminate();
      } catch {
        // ignore
      }
      this.worker = null;
    }
    if (this.workerBlobUrl) {
      URL.revokeObjectURL(this.workerBlobUrl);
      this.workerBlobUrl = null;
    }
    this.fallback = null;
    this.usingWorker = false;
    this.canvas?.remove();
    this.canvas = null;
    this.container = null;
    this.contextType = null;
  }
}

// Real procedural fractal branching hoarfrost crystal texture rendered on an offscreen 2D canvas
function paintFrostCanvas(canvas: HTMLCanvasElement, intensity: number, tintHex: string): void {
  const w = 220;
  const h = 68;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);

  const iceTint = mixHex('#dceeff', tintHex, 0.22);
  let seed = 4207;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1. Soft frosty edge mist veil tapering cleanly inward
  const veil = ctx.createLinearGradient(0, 0, w, 0);
  veil.addColorStop(0, hexToRgba(iceTint, 0.28 * intensity));
  veil.addColorStop(0.28, hexToRgba(iceTint, 0.14 * intensity));
  veil.addColorStop(0.68, hexToRgba(iceTint, 0.03 * intensity));
  veil.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);

  // 2. Recursive dendritic fern-frost crystal branches growing inward from corners/edge
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = hexToRgba(iceTint, 0.85);
  ctx.shadowBlur = 3.2;

  const branch = (x: number, y: number, ang: number, len: number, width: number, depth: number) => {
    if (depth <= 0 || len < 3) return;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    const fade = Math.max(0, 1 - x2 / w);
    ctx.strokeStyle = hexToRgba('#f2f9ff', Math.min(0.85, (0.28 + depth * 0.15) * fade * (0.55 + intensity * 0.55)));
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Side crystalline needles (60° hexagonal ice-crystal nucleation bias!)
    const subLen = len * (0.50 + rnd() * 0.18);
    if (rnd() > 0.18) branch(x2, y2, ang + 0.82 + (rnd() - 0.5) * 0.22, subLen, width * 0.72, depth - 1);
    if (rnd() > 0.18) branch(x2, y2, ang - 0.82 + (rnd() - 0.5) * 0.22, subLen, width * 0.72, depth - 1);
    if (depth >= 2 && rnd() > 0.25) branch(x2, y2, ang + (rnd() - 0.5) * 0.28, len * 0.74, width * 0.8, depth - 1);
  };

  for (let i = 0; i < 16; i++) {
    const startY = i < 6 ? rnd() * 14 : i < 12 ? h - rnd() * 14 : rnd() * h;
    const startX = rnd() * 14;
    const baseAng = startY < h / 2 ? 0.15 + rnd() * 0.85 : -0.15 - rnd() * 0.85;
    branch(startX, startY, baseAng, 14 + rnd() * 16, 0.95, 3);
  }
  ctx.restore();

  // 3. Dense sparkling hoarfrost micro-crystal dust (exponential edge taper)
  for (let i = 0; i < 420; i++) {
    const x = Math.pow(rnd(), 2.15) * (w - 8);
    const y = rnd() * h;
    const edgeBias = Math.pow(1 - x / w, 1.35);
    const r = 0.4 + rnd() * 1.15;
    const a = (0.18 + rnd() * 0.68) * edgeBias * (0.5 + intensity * 0.55);
    ctx.fillStyle = hexToRgba(i % 4 === 0 ? iceTint : '#ffffff', a);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Procedural 3D convex condensation droplets along compose pill glass corners
function paintCondenseCanvas(canvas: HTMLCanvasElement, intensity: number, tintHex: string): void {
  const w = 220;
  const h = 68;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);

  const mistCol = mixHex('#bae6fd', tintHex, 0.25);
  const veil = ctx.createLinearGradient(0, 0, w, 0);
  veil.addColorStop(0, hexToRgba(mistCol, 0.20 * intensity));
  veil.addColorStop(0.45, hexToRgba(mistCol, 0.06 * intensity));
  veil.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);

  let seed = 9187;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const count = Math.round(28 + intensity * 26);
  for (let i = 0; i < count; i++) {
    const x = Math.pow(rnd(), 1.65) * (w - 18) + 4;
    const y = rnd() * (h - 10) + 5;
    const r = 1.1 + rnd() * 3.1;
    const fade = Math.max(0.2, 1 - x / w);

    // Subtle refraction drop shadow underneath
    ctx.fillStyle = `rgba(4, 10, 22, ${(0.34 * fade).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(x + 0.6, y + 1.2, r * 0.92, r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Convex water bead gradient
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r * 1.15);
    g.addColorStop(0, `rgba(255,255,255,${(0.75 * fade).toFixed(2)})`);
    g.addColorStop(0.45, hexToRgba(mistCol, 0.34 * fade));
    g.addColorStop(1, `rgba(255,255,255,${(0.08 * fade).toFixed(2)})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.92, r * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// High-craft SVG Scroll-Locked Resting Cap Generators (notched petals, maple leaves, shaded powdery snowdrifts!)
function notchedPetal(cx: number, cy: number, s: number, rot: number, fill: string, op = 0.94): string {
  return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})" opacity="${op}">
    <path d="M0,4.2 C-4.2,1.6 -4.6,-3.2 -1.3,-4.1 Q-0.3,-2.9 0,-2.5 Q0.3,-2.9 1.3,-4.1 C4.6,-3.2 4.2,1.6 0,4.2 Z" fill="${fill}"/>
  </g>`;
}

function mapleLeaf(cx: number, cy: number, s: number, rot: number, fill: string, op = 0.92): string {
  return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})" opacity="${op}">
    <path d="M0,-4.8 L1.4,-1.8 L3.9,-2.5 L2.6,-0.2 L4.4,1.2 L1.6,1.6 L0.8,4.0 L0,2.5 L-0.8,4.0 L-1.6,1.6 L-4.4,1.2 L-2.6,-0.2 L-3.9,-2.5 L-1.4,-1.8 Z" fill="${fill}"/>
  </g>`;
}

function sakuraBlossom(cx: number, cy: number, s: number, tint: string): string {
  const petals = [0, 72, 144, 216, 288].map((a, i) =>
    notchedPetal(cx + Math.cos((a - 90) * Math.PI / 180) * 5.2 * s, cy + Math.sin((a - 90) * Math.PI / 180) * 5.2 * s, 0.92 * s, a, i % 2 === 0 ? '#fff0f6' : tint, 0.94),
  ).join('');
  return `${petals}<circle cx="${cx}" cy="${cy}" r="${(1.8 * s).toFixed(1)}" fill="#fbbf24" opacity="0.9"/>`;
}

function buildCapSvg(mode: FxMode, intensity: number, accentHex: string, wide = false): string {
  const id = wide ? 'cw' : 'cb';
  if (mode === 'snow') {
    const safeW = wide ? 420 : 120;
    const svgH = wide ? 18 : 16;
    const baseLine = svgH - 2;
    const maxH = (wide ? 4.8 : 4.2) + intensity * (wide ? 8.2 : 7.0);
    const step = wide ? 14 : 8;
    const shadow = mixHex('#b6d4f8', accentHex, 0.2);
    const pts: Array<{ x: number; crestY: number }> = [];
    for (let x = 2; x <= safeW - 2; x += step) {
      const u = (x - 2) / (safeW - 4);
      const taper = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.38);
      const lumps = 0.64 + 0.22 * Math.sin(x * 0.08 + 1.2) + 0.14 * Math.cos(x * 0.18 - 0.7);
      const h = Math.min(svgH - 2.6, maxH * taper * Math.max(0.22, lumps));
      pts.push({ x, crestY: Math.max(0.8, baseLine - h) });
    }
    let d = `M 2 ${baseLine}`;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1];
      const c = pts[i];
      const mx = ((p.x + c.x) * 0.5).toFixed(1);
      const my = ((p.crestY + c.crestY) * 0.5).toFixed(1);
      d += ` Q ${p.x.toFixed(1)} ${p.crestY.toFixed(1)} ${mx} ${my}`;
    }
    d += ` L ${(safeW - 2)} ${baseLine} Z`;
    const grad = `<defs><linearGradient id="sn_${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>
      <stop offset="62%" stop-color="#e2efff" stop-opacity="0.94"/>
      <stop offset="100%" stop-color="${shadow}" stop-opacity="0.80"/>
    </linearGradient></defs>`;
    return `<svg viewBox="0 0 ${safeW} ${svgH}" preserveAspectRatio="none" aria-hidden="true">${grad}
      <path d="${d}" fill="url(#sn_${id})"/>
      <path d="${d}" fill="none" stroke="rgba(147,197,253,0.34)" stroke-width="0.7"/>
    </svg>`;
  }
  if (mode === 'rain' || mode === 'rain-glass') {
    const col = mixHex('#bae6fd', accentHex, 0.25);
    return `<svg viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4,12.5 Q34,10.5 60,11.2 Q88,10.4 116,12.5" stroke="${col}" stroke-width="1.4" stroke-opacity="0.72" fill="none" stroke-linecap="round"/>
      <ellipse cx="26" cy="11.6" rx="2.4" ry="1.4" fill="rgba(232,246,255,0.82)"/>
      <ellipse cx="86" cy="11.4" rx="2.8" ry="1.5" fill="rgba(232,246,255,0.78)"/>
    </svg>`;
  }
  if (mode === 'sakura') {
    const p1 = mixHex('#ffc2dc', accentHex, 0.20);
    if (wide) {
      return `<svg viewBox="0 0 420 20" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        ${notchedPetal(42, 13, 1.3, -24, '#ffe4ef')}${notchedPetal(58, 12, 1.1, 32, p1)}
        ${notchedPetal(142, 12.5, 1.25, 14, '#fff0f6')}${notchedPetal(226, 12, 1.35, -18, p1)}
        ${notchedPetal(240, 13, 1.0, 40, '#ffd6e7')}${notchedPetal(334, 12.5, 1.2, -12, '#ffe4ef')}
        ${notchedPetal(378, 12.5, 1.15, 22, p1)}
      </svg>`;
    }
    return `<svg viewBox="0 0 120 18" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      ${notchedPetal(22, 12, 1.15, -22, '#ffe4ef')}${notchedPetal(36, 11.2, 0.98, 28, p1)}
      ${notchedPetal(64, 11.8, 1.18, 12, '#fff0f6')}${notchedPetal(92, 12.2, 1.05, -16, p1)}
    </svg>`;
  }
  if (mode === 'autumn') {
    const l1 = mixHex('#f97316', accentHex, 0.22);
    if (wide) {
      return `<svg viewBox="0 0 420 20" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        ${mapleLeaf(46, 12.5, 1.25, -20, l1)}${mapleLeaf(138, 12, 1.1, 24, '#eab308')}
        ${mapleLeaf(232, 12, 1.3, -8, '#dc2626')}${mapleLeaf(356, 12.5, 1.2, 18, l1)}
      </svg>`;
    }
    return `<svg viewBox="0 0 120 18" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      ${mapleLeaf(26, 11.8, 1.15, -18, l1)}${mapleLeaf(66, 11.4, 1.2, 16, '#dc2626')}
      ${mapleLeaf(96, 12.2, 1.0, -10, '#eab308')}
    </svg>`;
  }
  return '';
}

// Bespoke interior atmosphere frames clipped inside the rounded compose capsule (#main footer > div)
function buildComposeFrameMarkup(mode: FxMode, intensity: number, accentHex: string, secondaryHex: string): string {
  const k = Math.max(0.25, Math.min(1, intensity));
  if (mode === 'snow') {
    return `
      <canvas class="wa-studio-proc-canvas wa-studio-proc-l" data-proc="frost"></canvas>
      <canvas class="wa-studio-proc-canvas wa-studio-proc-r" data-proc="frost"></canvas>`;
  }
  if (mode === 'rain' || mode === 'rain-glass') {
    const waterH = Math.round((mode === 'rain-glass' ? 15 : 11) + k * 10);
    const waveTop = hexToRgba(mixHex('#e0f2fe', accentHex, 0.25), 0.72);
    const waveFillA = hexToRgba(mixHex('#7dd3fc', accentHex, 0.35), 0.30);
    const waveFillB = hexToRgba(mixHex('#0284c7', secondaryHex, 0.35), 0.24);
    const bubbles = [12, 29, 51, 74, 88].map((left, i) =>
      `<span class="wa-studio-bubble-dot" style="left:${left}%;width:${3 + (i % 2) * 1.5}px;height:${3 + (i % 2) * 1.5}px;animation-delay:${(i * 0.65).toFixed(2)}s;"></span>`,
    ).join('');
    return `
      <canvas class="wa-studio-proc-canvas wa-studio-proc-l" data-proc="condense"></canvas>
      <canvas class="wa-studio-proc-canvas wa-studio-proc-r" data-proc="condense"></canvas>
      ${mode === 'rain-glass' ? '<div class="wa-studio-glass-glint"></div>' : ''}
      <div class="wa-studio-water-pool" style="--wa-studio-water-h:${waterH}px;--wa-studio-fx-water-deep:${waveFillB};--wa-studio-fx-water-top:${waveFillA};">
        <svg class="wa-studio-wave wa-studio-wave-a" viewBox="0 0 900 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,14 C60,5 120,21 180,12 C240,3 300,19 375,13 C450,7 510,20 585,12 C660,4 720,19 795,12 C840,8 875,13 900,14 L900,26 L0,26 Z" fill="${waveFillA}" />
          <path d="M0,14 C60,5 120,21 180,12 C240,3 300,19 375,13 C450,7 510,20 585,12 C660,4 720,19 795,12 C840,8 875,13 900,14" stroke="${waveTop}" stroke-width="1.35" fill="none" />
        </svg>
        <svg class="wa-studio-wave wa-studio-wave-b" viewBox="0 0 900 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,16 C75,22 150,8 225,16 C300,23 390,9 465,15 C540,21 630,9 720,16 C810,22 855,14 900,16 L900,26 L0,26 Z" fill="${waveFillB}" />
        </svg>
        ${bubbles}
      </div>`;
  }
  if (mode === 'sakura') {
    const blush = mixHex('#ffadd0', accentHex, 0.22);
    return `
      <svg class="wa-studio-sprig-l" viewBox="0 0 170 64" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
        <path d="M-4,60 Q32,48 76,30 M24,48 Q34,30 50,18 M54,39 Q64,46 80,48" stroke="rgba(120,66,86,0.62)" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        ${sakuraBlossom(24, 48, 0.92, blush)}
        ${sakuraBlossom(50, 18, 0.78, blush)}
        ${notchedPetal(74, 30, 1.0, 24, '#ffd6e7', 0.9)}${notchedPetal(92, 50, 0.92, -32, '#ffe4ef', 0.8)}
      </svg>
      <svg class="wa-studio-sprig-r" viewBox="0 0 170 64" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
        <path d="M174,6 Q134,18 96,34 M134,18 Q122,32 108,44" stroke="rgba(120,66,86,0.58)" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        ${sakuraBlossom(142, 16, 0.95, blush)}
        ${sakuraBlossom(110, 42, 0.72, blush)}
        ${notchedPetal(88, 28, 0.95, -20, '#ffc2dc', 0.88)}
      </svg>`;
  }
  if (mode === 'autumn') {
    const leafCol = mixHex('#f97316', accentHex, 0.25);
    return `
      <svg class="wa-studio-sprig-l" viewBox="0 0 170 64" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
        <path d="M-4,60 Q36,46 76,34" stroke="rgba(120,53,15,0.62)" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        ${mapleLeaf(24, 48, 1.35, -22, leafCol)}${mapleLeaf(52, 38, 1.15, 20, '#eab308')}${mapleLeaf(76, 32, 1.05, -8, '#dc2626')}
      </svg>
      <svg class="wa-studio-sprig-r" viewBox="0 0 170 64" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
        <path d="M174,6 Q136,18 98,32" stroke="rgba(120,53,15,0.58)" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        ${mapleLeaf(142, 16, 1.35, 18, '#dc2626')}${mapleLeaf(116, 26, 1.15, -22, leafCol)}${mapleLeaf(92, 34, 1.0, 12, '#eab308')}
      </svg>`;
  }
  if (mode === 'fireflies') {
    return `
      <span class="wa-studio-orb" style="left:16px;top:14px;width:6px;height:6px;background:#fef08a;box-shadow:0 0 10px #fde047;"></span>
      <span class="wa-studio-orb" style="left:48px;bottom:10px;width:5px;height:5px;background:${accentHex};box-shadow:0 0 9px ${accentHex};animation-delay:0.9s;"></span>
      <span class="wa-studio-orb" style="right:22px;top:12px;width:6.5px;height:6.5px;background:#fde68a;box-shadow:0 0 12px #fbbf24;animation-delay:1.6s;"></span>
      <span class="wa-studio-orb" style="right:64px;bottom:12px;width:4.5px;height:4.5px;background:${secondaryHex};box-shadow:0 0 9px ${secondaryHex};animation-delay:2.3s;"></span>`;
  }
  if (mode === 'bokeh') {
    return `
      <span class="wa-studio-bokeh-orb" style="left:-14px;top:-12px;width:62px;height:62px;background:${hexToRgba(accentHex, 0.36)};"></span>
      <span class="wa-studio-bokeh-orb" style="left:38px;bottom:-18px;width:50px;height:50px;background:${hexToRgba(secondaryHex, 0.32)};animation-delay:2.2s;"></span>
      <span class="wa-studio-bokeh-orb" style="right:-10px;top:-14px;width:64px;height:64px;background:rgba(244,114,182,0.30);animation-delay:1.2s;"></span>
      <span class="wa-studio-bokeh-orb" style="right:42px;bottom:-16px;width:48px;height:48px;background:rgba(251,191,36,0.28);animation-delay:3.5s;"></span>`;
  }
  return '';
}

export class FxEngine {
  readonly chatHost = new FxSurfaceHost('chat');
  readonly sidebarHost = new FxSurfaceHost('sidebar');
  private burstCount = 0;
  private lastBurstKind: string | null = null;
  private lastCapMode: FxMode = 'off';
  private lastCapKey = '';
  private burstOverlay: HTMLCanvasElement | null = null;
  private burstRenderer: FxRenderer | null = null;
  private burstTimer: number | null = null;
  private dripTimer: ReturnType<typeof setInterval> | null = null;
  private dripCount = 0;
  private dripChance = 0.35;
  private dripMode: FxMode = 'off';
  private dripVisible = true;
  private lastShedKind: string | null = null;
  private lastComposeFrameMode: FxMode = 'off';
  private lastComposeTint = '';
  private composeAtmosphereEnabled = true;

  apply(
    mainEl: HTMLElement | null,
    sideEl: HTMLElement | null,
    chatMode: FxMode,
    sidebarMode: FxMode,
    fx: FxSettings,
    accentHex: string,
    secondaryHex: string,
    enabled: boolean,
    visible: boolean,
  ): void {
    if (!enabled) {
      this.chatHost.teardownCanvas();
      this.sidebarHost.teardownCanvas();
      this.clearCaps();
      this.clearComposeFrame();
      this.stopDrips();
      return;
    }

    document.documentElement.style.setProperty('--wa-studio-fx-accent-soft', hexToRgba(accentHex, 0.34));
    document.documentElement.style.setProperty('--wa-studio-fx-sec-soft', hexToRgba(secondaryHex, 0.30));

    this.chatHost.mount(mainEl, chatMode, fx, accentHex, secondaryHex, visible);
    this.sidebarHost.mount(sideEl, sidebarMode, { ...fx, density: Math.max(0.4, fx.density * 0.72) }, accentHex, secondaryHex, visible);
    this.syncScrollLockedCaps(chatMode, fx.capAccumulation, accentHex);
    this.composeAtmosphereEnabled = fx.composeAtmosphere;
    this.syncComposeAtmosphere(chatMode, fx.capAccumulation, fx.composeAtmosphere, accentHex, secondaryHex);
    this.dripChance = fx.dripChance;
    this.dripMode = chatMode;
    this.dripVisible = visible;
    this.syncDripLoop();
  }

  private clearComposeFrame(): void {
    document.querySelectorAll('.wa-studio-fx-frame').forEach((el) => el.remove());
    this.lastComposeFrameMode = 'off';
    this.lastComposeTint = '';
  }

  syncComposeAtmosphere(mode: FxMode, intensity: number, enabled = true, accentHex = '#38d9a9', secondaryHex = '#6366f1'): void {
    const composePill = (document.querySelector('[data-wa-studio-compose-pill="1"]') || document.querySelector('#main footer > div')) as HTMLElement | null;
    if (!enabled || !composePill || mode === 'off' || intensity <= 0.03) {
      this.clearComposeFrame();
      return;
    }
    const existing = composePill.querySelector(':scope > .wa-studio-fx-frame') as HTMLElement | null;
    const opacity = Math.min(1, 0.35 + intensity * 0.65).toFixed(2);
    const tintKey = `${accentHex}|${secondaryHex}|${intensity.toFixed(2)}`;
    if (existing && this.lastComposeFrameMode === mode && this.lastComposeTint === tintKey) {
      existing.style.setProperty('--wa-studio-fx-frame-opacity', opacity);
      return;
    }
    existing?.remove();
    const frame = document.createElement('div');
    frame.className = `wa-studio-fx-frame wa-studio-frame-${mode}`;
    frame.dataset.waStudioFxFrame = mode;
    frame.dataset.fxTint = accentHex;
    frame.style.setProperty('--wa-studio-fx-frame-opacity', opacity);
    frame.innerHTML = buildComposeFrameMarkup(mode, intensity, accentHex, secondaryHex);
    composePill.insertBefore(frame, composePill.firstChild);

    // Paint procedural offscreen-style canvases right after mount
    frame.querySelectorAll('canvas[data-proc]').forEach((node) => {
      const c = node as HTMLCanvasElement;
      if (c.dataset.proc === 'frost') paintFrostCanvas(c, intensity, accentHex);
      else if (c.dataset.proc === 'condense') paintCondenseCanvas(c, intensity, accentHex);
    });

    this.lastComposeFrameMode = mode;
    this.lastComposeTint = tintKey;
  }

  triggerComposeKick(): void {
    if (!this.composeAtmosphereEnabled) return;
    if (this.dripMode === 'rain' || this.dripMode === 'rain-glass') {
      const pool = document.querySelector('.wa-studio-water-pool');
      if (pool) {
        pool.classList.remove('kick');
        void (pool as HTMLElement).offsetWidth;
        pool.classList.add('kick');
      }
    } else if (this.dripMode === 'snow') {
      this.spawnSingleDrip();
    }
  }

  setBackdropBlob(blob: Blob | null): void {
    this.chatHost.setBackdropBlob(blob);
  }

  private stopDrips(): void {
    if (this.dripTimer) {
      clearInterval(this.dripTimer);
      this.dripTimer = null;
    }
    document.querySelectorAll('.wa-studio-drip, .wa-studio-snow-clump, .wa-studio-snow-puff, .wa-studio-shed-petal, .wa-studio-shed-leaf, .wa-studio-shed-spark').forEach((d) => d.remove());
  }

  private syncDripLoop(): void {
    const eligible = this.dripMode !== 'off';
    if (!eligible || this.dripChance <= 0.02 || !this.dripVisible) {
      this.stopDrips();
      return;
    }
    if (this.dripTimer) return;
    this.dripTimer = setInterval(() => {
      if (!this.dripVisible || this.dripChance <= 0.02 || this.dripMode === 'off') return;
      if (Math.random() > this.dripChance * 0.68) return; // keep shedding occasional & tasteful
      this.spawnSingleDrip();
    }, 1650);
  }

  // Per-FX bubble micro-physics: snow roof-slide clump+puffs, rain drips, fluttering petals/leaves, rising sparks!
  spawnSingleDrip(): boolean {
    if (this.dripMode === 'off') return false;
    const bubbles = Array.from(document.querySelectorAll('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"], #main .message-in > div, #main .message-out > div, #main [data-msg-dir] > div'));
    if (!bubbles.length) return false;
    const pool = bubbles.slice(0, Math.max(1, Math.min(5, bubbles.length)));
    const target = pool[Math.floor(Math.random() * pool.length)];
    const xPct = 14 + Math.random() * 72;

    if (this.dripMode === 'snow') {
      const clump = document.createElement('span');
      clump.className = 'wa-studio-snow-clump';
      clump.dataset.waStudioShed = 'snow-slide';
      clump.style.left = `${xPct}%`;
      target.appendChild(clump);
      setTimeout(() => clump.remove(), 1450);
      // 3 small splinter flakes drifting off like snow sliding from a roof edge
      for (let i = 0; i < 3; i++) {
        const puff = document.createElement('span');
        puff.className = 'wa-studio-snow-puff';
        puff.style.left = `${xPct + (i - 1) * 2.5}%`;
        puff.style.setProperty('--dx', `${(Math.random() - 0.3) * 28}px`);
        puff.style.animationDelay = `${i * 75}ms`;
        target.appendChild(puff);
        setTimeout(() => puff.remove(), 1400);
      }
      this.lastShedKind = 'snow-slide';
    } else if (this.dripMode === 'rain' || this.dripMode === 'rain-glass') {
      const drip = document.createElement('span');
      drip.className = 'wa-studio-drip wa-studio-drip-rain';
      drip.dataset.waStudioDrip = 'true';
      drip.dataset.waStudioShed = 'rain-drip';
      drip.style.left = `${xPct}%`;
      target.appendChild(drip);
      setTimeout(() => drip.remove(), 1250);
      this.lastShedKind = 'rain-drip';
    } else if (this.dripMode === 'sakura') {
      const petal = document.createElement('span');
      petal.className = 'wa-studio-shed-petal';
      petal.dataset.waStudioShed = 'sakura-petal';
      petal.style.left = `${xPct}%`;
      target.appendChild(petal);
      setTimeout(() => petal.remove(), 2300);
      this.lastShedKind = 'sakura-petal';
    } else if (this.dripMode === 'autumn') {
      const leaf = document.createElement('span');
      leaf.className = 'wa-studio-shed-leaf';
      leaf.dataset.waStudioShed = 'autumn-leaf';
      leaf.style.left = `${xPct}%`;
      target.appendChild(leaf);
      setTimeout(() => leaf.remove(), 2500);
      this.lastShedKind = 'autumn-leaf';
    } else {
      const spark = document.createElement('span');
      const cls =
        this.dripMode === 'fireflies' ? 'wa-studio-spark-firefly'
        : this.dripMode === 'aurora' ? 'wa-studio-spark-aurora'
        : 'wa-studio-spark-bokeh';
      spark.className = `wa-studio-shed-spark ${cls}`;
      spark.dataset.waStudioShed = `${this.dripMode}-spark`;
      spark.style.left = `${xPct}%`;
      target.appendChild(spark);
      setTimeout(() => spark.remove(), 1850);
      this.lastShedKind = `${this.dripMode}-spark`;
    }

    this.dripCount++;
    return true;
  }

  syncScrollLockedCaps(mode: FxMode, accumulation: number, accentHex = '#38d9a9'): void {
    const capEligible = mode === 'snow' || mode === 'rain' || mode === 'rain-glass' || mode === 'sakura' || mode === 'autumn';
    if (!capEligible || accumulation <= 0.04) {
      this.clearCaps();
      this.lastCapMode = 'off';
      this.lastCapKey = '';
      return;
    }

    const capKey = `${mode}|${accumulation.toFixed(2)}|${accentHex}`;
    const svg = buildCapSvg(mode, accumulation, accentHex, false);
    const needReplace = this.lastCapKey !== capKey;
    this.lastCapMode = mode;
    this.lastCapKey = capKey;

    const attachCap = (el: Element, extraClass: string, wide = false) => {
      const capMarkup = wide ? buildCapSvg(mode, accumulation, accentHex, true) : svg;
      const existing = el.querySelector(':scope > .wa-studio-cap');
      if (existing) {
        if (needReplace) {
          existing.innerHTML = capMarkup;
          (existing as HTMLElement).dataset.capMode = mode;
        }
        return;
      }
      const cap = document.createElement('div');
      cap.className = `wa-studio-cap ${extraClass}`.trim();
      cap.dataset.waStudioCap = 'true';
      cap.dataset.capMode = mode;
      cap.innerHTML = capMarkup;
      el.appendChild(cap);
    };

    // Mount caps directly inside exact painted bubbles (tagged + classic fallback, deduplicated!)
    const tagged = Array.from(document.querySelectorAll('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"]'));
    const bubbleTargets = tagged.length
      ? tagged
      : Array.from(document.querySelectorAll('#main .message-in > div, #main .message-out > div, #main [data-msg-dir] > div'));
    const seen = new Set<Element>();
    bubbleTargets.forEach((b, idx) => {
      if (seen.has(b)) return;
      seen.add(b);
      if (mode === 'rain' && idx % 3 !== 0) return; // keep rain glints sparse & classy
      attachCap(b, 'wa-studio-cap-bubble', false);
    });

    const composePill = document.querySelector('[data-wa-studio-compose-pill="1"]') || document.querySelector('#main footer > div');
    if (composePill) {
      attachCap(composePill, 'wa-studio-cap-compose', true);
    }
  }

  private clearCaps(): void {
    document.querySelectorAll('.wa-studio-cap').forEach((el) => el.remove());
  }

  triggerKeywordBurst(text: string): string | null {
    const lower = text.toLowerCase();
    let kind: 'hearts' | 'confetti' | 'sakura' | 'sparkle' | null = null;
    if (/\b(love|luv|miss you|heart|❤️|💕|💖|😘)\b/.test(lower)) kind = 'hearts';
    else if (/\b(congrats|congratulations|happy birthday|hbd|party|yay|woohoo|🎉|🥳)\b/.test(lower)) kind = 'confetti';
    else if (/\b(sakura|cherry blossom|spring|🌸)\b/.test(lower)) kind = 'sakura';
    else if (/\b(amazing|awesome|brilliant|sparkle|wow|✨)\b/.test(lower)) kind = 'sparkle';
    if (!kind) return null;

    this.burstCount++;
    this.lastBurstKind = kind;
    this.chatHost.burst(kind);
    this.fireOverlayBurst(kind);
    return kind;
  }

  // Dedicated short-lived 2D overlay burst so keyword bursts work visibly even when main FX is WebGL2 Aurora or Off!
  private fireOverlayBurst(kind: 'hearts' | 'confetti' | 'sakura' | 'sparkle'): void {
    const main = document.querySelector('#main') as HTMLElement | null;
    if (!main) return;
    if (!this.burstOverlay || !this.burstOverlay.isConnected) {
      const c = document.createElement('canvas');
      c.className = 'wa-studio-fx-canvas wa-studio-burst-overlay';
      c.style.zIndex = '8';
      main.appendChild(c);
      this.burstOverlay = c;
      this.burstRenderer = new FxRenderer(c, main.clientWidth || 800, main.clientHeight || 600, window.devicePixelRatio || 1);
      this.burstRenderer.setConfig({ mode: 'off', density: 0, speed: 1, fpsCap: 60, accentHex: '#38d9a9' });
    }
    if (!this.burstRenderer) return;
    this.burstRenderer.triggerBurst(kind);
    if (this.burstTimer) return;

    const start = Date.now();
    const tick = () => {
      if (!this.burstRenderer || Date.now() - start > 2400) {
        this.burstOverlay?.remove();
        this.burstOverlay = null;
        this.burstRenderer = null;
        this.burstTimer = null;
        return;
      }
      this.burstRenderer.step(1 / 60);
      this.burstTimer = requestAnimationFrame(tick);
    };
    this.burstTimer = requestAnimationFrame(tick);
  }

  setVisibility(visible: boolean): void {
    this.dripVisible = visible;
    this.syncDripLoop();
    this.chatHost.setPaused(!visible);
    this.sidebarHost.setPaused(!visible);
  }

  getStats(): FxStats {
    const cs = this.chatHost.getStats();
    const ss = this.sidebarHost.getStats();
    return {
      backend: cs.active ? cs.backend : ss.active ? ss.backend : 'idle',
      avgFrameMs: cs.avgFrameMs + ss.avgFrameMs,
      canvasBufferBytes: cs.bufferBytes + ss.bufferBytes,
      active: cs.active || ss.active,
      chatMode: cs.mode,
      sidebarMode: ss.mode,
      capCount: document.querySelectorAll('.wa-studio-cap').length,
      composeFrameMode: this.lastComposeFrameMode,
      burstCount: this.burstCount,
      lastBurstKind: this.lastBurstKind,
      dripCount: this.dripCount,
      lastShedKind: this.lastShedKind,
    };
  }

  dispose(): void {
    this.stopDrips();
    this.clearComposeFrame();
    this.chatHost.teardownCanvas();
    this.sidebarHost.teardownCanvas();
    this.clearCaps();
    if (this.burstTimer) cancelAnimationFrame(this.burstTimer);
    this.burstTimer = null;
    this.burstOverlay?.remove();
    this.burstOverlay = null;
    this.burstRenderer = null;
  }
}

export const fxEngine = new FxEngine();
