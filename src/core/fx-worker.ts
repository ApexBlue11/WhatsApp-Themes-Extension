import { FxRenderConfig, FxRenderer } from './fx-renderer';

type WorkerMsg =
  | { type: 'init'; canvas: OffscreenCanvas; width: number; height: number; dpr: number; config: FxRenderConfig }
  | { type: 'config'; config: Partial<FxRenderConfig> }
  | { type: 'resize'; width: number; height: number; dpr: number }
  | { type: 'pause'; paused: boolean }
  | { type: 'burst'; kind: 'hearts' | 'confetti' | 'sakura' | 'sparkle' }
  | { type: 'backdrop'; bitmap: ImageBitmap | null }
  | { type: 'dispose' };

let renderer: FxRenderer | null = null;
let rafId = 0;
let paused = false;
let lastTs = 0;
let fpsCap = 60;

function tick(ts: number): void {
  if (paused || !renderer) {
    rafId = 0;
    return;
  }
  const minInterval = 1000 / Math.max(15, Math.min(60, fpsCap));
  if (!lastTs || ts - lastTs >= minInterval - 2) {
    const dt = lastTs ? (ts - lastTs) / 1000 : 1 / 60;
    lastTs = ts;
    renderer.step(dt);
    if (Math.random() < 0.08) {
      self.postMessage({
        type: 'stats',
        backend: renderer.getBackend(),
        avgFrameMs: renderer.getAvgFrameMs(),
        bufferBytes: renderer.getBufferBytes(),
        particles: renderer.getParticleCount(),
      });
    }
  }
  rafId = requestAnimationFrame(tick);
}

function startLoop(): void {
  if (!rafId && !paused && renderer) {
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }
}

self.onmessage = (ev: MessageEvent<WorkerMsg>) => {
  const msg = ev.data;
  if (!msg) return;
  if (msg.type === 'init') {
    renderer = new FxRenderer(msg.canvas, msg.width, msg.height, msg.dpr);
    fpsCap = msg.config.fpsCap;
    renderer.setConfig(msg.config);
    self.postMessage({
      type: 'ready',
      backend: renderer.getBackend(),
      bufferBytes: renderer.getBufferBytes(),
    });
    startLoop();
  } else if (msg.type === 'config' && renderer) {
    if (msg.config.fpsCap) fpsCap = msg.config.fpsCap;
    renderer.setConfig(msg.config);
  } else if (msg.type === 'resize' && renderer) {
    renderer.resize(msg.width, msg.height, msg.dpr);
  } else if (msg.type === 'pause') {
    paused = msg.paused;
    if (paused && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!paused) {
      startLoop();
    }
  } else if (msg.type === 'burst' && renderer) {
    renderer.triggerBurst(msg.kind);
  } else if (msg.type === 'backdrop' && renderer) {
    renderer.setBackdrop(msg.bitmap);
  } else if (msg.type === 'dispose') {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    renderer = null;
    self.close();
  }
};
