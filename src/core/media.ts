import { MediaSurfaceConfig, clamp } from '../schema/tokens';
import { ExtractedPalette, extractPaletteFromSource } from './palette';
import { vault } from './storage';

export interface CropBounds {
  top: number;
  bottom: number;
  left: number;
  right: number;
  trimmed: boolean;
  reason: string;
}

export interface SurfaceRuntimeStats {
  surface: 'chat' | 'sidebar';
  mode: MediaSurfaceConfig['mode'];
  activeMediaId: string | null;
  slideIndex: number;
  slideCount: number;
  paused: boolean;
  remainingMs: number;
  transitionMs: number;
  frontOpacity: string;
  backOpacity: string;
  transform: string;
  crop: CropBounds;
  videoPaused: boolean;
  videoPoolCount: number;
  parallaxX: number;
  parallaxY: number;
  scrollParallaxY: number;
}

// High-confidence symmetric baked-in black/white/transparent bar detector:
// Default fit is pure centered `object-fit: cover` (`trimmed: false`, translate 0%, scale 1).
// Auto-trim ONLY activates when razor-flat, truly neutral near-black/near-white (or transparent)
// matte bars appear SYMMETRICALLY on opposite sides (top+bottom OR left+right) with a crisp seam.
// Dark atmospheric art, sky gradients, shadows, and single-sided moody edges NEVER get falsely cropped or shifted.
export function detectNeutralBars(
  source: CanvasImageSource,
  natW: number,
  natH: number,
): CropBounds {
  const none: CropBounds = { top: 0, bottom: 0, left: 0, right: 0, trimmed: false, reason: 'default-cover' };
  if (natW < 32 || natH < 32) return none;
  try {
    const sampleW = 96;
    const sampleH = 96;
    const canvas = document.createElement('canvas');
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return none;
    ctx.drawImage(source, 0, 0, natW, natH, 0, 0, sampleW, sampleH);
    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

    const lineStats = (isRow: boolean, idx: number) => {
      const len = isRow ? sampleW : sampleH;
      let rSum = 0, gSum = 0, bSum = 0, satSum = 0, rSq = 0, gSq = 0, bSq = 0, alphaLow = 0;
      for (let k = 0; k < len; k++) {
        const x = isRow ? k : idx;
        const y = isRow ? idx : k;
        const i = (y * sampleW + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 24) { alphaLow++; continue; }
        rSum += r; gSum += g; bSum += b;
        rSq += r * r; gSq += g * g; bSq += b * b;
        satSum += Math.max(r, g, b) - Math.min(r, g, b);
      }
      const op = len - alphaLow;
      if (op === 0 || alphaLow / len >= 0.92) {
        return { transparent: true, mr: 0, mg: 0, mb: 0, luma: 0, std: 0, sat: 0 };
      }
      const mr = rSum / op, mg = gSum / op, mb = bSum / op;
      const std = Math.sqrt(Math.max(0, (rSq / op - mr * mr + gSq / op - mg * mg + bSq / op - mb * mb) / 3));
      const sat = satSum / op;
      const luma = 0.2126 * mr + 0.7152 * mg + 0.0722 * mb;
      return { transparent: false, mr, mg, mb, luma, std, sat };
    };

    const maxBarSat = 26;     // black / dark charcoal (#1f2937) / grey / white matte only (rejects vivid art)
    const maxBarStd = 6.5;    // razor-flat bar (rejects clouds, vignettes, subtle textures)
    const minEdgeJump = 30;   // crisp straight border seam into actual image content
    const minBarFrac = 0.04;  // ignore hairline edges
    const maxTrimFrac = 0.32;

    const isMatteSeed = (s: ReturnType<typeof lineStats>) =>
      s.transparent || (s.sat <= maxBarSat && s.std <= maxBarStd && (s.luma <= 52 || s.luma >= 224));

    const colorDist = (a: { mr: number; mg: number; mb: number }, b: { mr: number; mg: number; mb: number }) =>
      Math.hypot(a.mr - b.mr, a.mg - b.mg, a.mb - b.mb);

    const scanEdge = (isRow: boolean, fromEnd: boolean): { frac: number; transparent: boolean } => {
      const total = isRow ? sampleH : sampleW;
      const limit = Math.floor(total * maxTrimFrac);
      const get = (step: number) => lineStats(isRow, fromEnd ? total - 1 - step : step);
      const base = get(0);
      if (!isMatteSeed(base)) return { frac: 0, transparent: false };

      let run = 0;
      for (let s = 0; s < limit; s++) {
        const cur = get(s);
        const ok = base.transparent
          ? cur.transparent
          : (!cur.transparent && cur.sat <= maxBarSat && cur.std <= maxBarStd && colorDist(cur, base) <= 10);
        if (ok) run = s + 1;
        else break;
      }
      const frac = run / total;
      if (frac < minBarFrac || run >= limit) return { frac: 0, transparent: false };

      if (!base.transparent) {
        // Require a genuine sharp seam right at the bar boundary (not a slow dark gradient)
        let maxJump = 0;
        const probeEnd = Math.min(total - 1, run + 3);
        for (let p = run; p <= probeEnd; p++) {
          const next = get(p);
          if (next.transparent) continue;
          maxJump = Math.max(maxJump, colorDist(next, base), next.std * 1.6);
        }
        if (maxJump < minEdgeJump) return { frac: 0, transparent: false };
      }
      return { frac, transparent: base.transparent };
    };

    const t = scanEdge(true, false);
    const b = scanEdge(true, true);
    const l = scanEdge(false, false);
    const r = scanEdge(false, true);

    // Require SYMMETRIC opposite-side bars (both top+bottom OR both left+right), unless transparent alpha padding!
    const symTB = t.frac >= minBarFrac && b.frac >= minBarFrac && Math.abs(t.frac - b.frac) <= 0.05;
    const symLR = l.frac >= minBarFrac && r.frac >= minBarFrac && Math.abs(l.frac - r.frac) <= 0.05;

    const keepTop = symTB || t.transparent ? t.frac : 0;
    const keepBottom = symTB || b.transparent ? b.frac : 0;
    const keepLeft = symLR || l.transparent ? l.frac : 0;
    const keepRight = symLR || r.transparent ? r.frac : 0;

    // Never crop more than 55% of either axis
    if (keepTop + keepBottom > 0.55 || keepLeft + keepRight > 0.55) return none;
    const trimmed = keepTop > 0 || keepBottom > 0 || keepLeft > 0 || keepRight > 0;
    return {
      top: Number(keepTop.toFixed(4)),
      bottom: Number(keepBottom.toFixed(4)),
      left: Number(keepLeft.toFixed(4)),
      right: Number(keepRight.toFixed(4)),
      trimmed,
      reason: trimmed ? 'symmetric-matte-bar-detected' : 'default-cover',
    };
  } catch {
    return none;
  }
}

export function computeFullBleedTransform(
  crop: CropBounds,
  natW: number,
  natH: number,
  viewW: number,
  viewH: number,
  zoomPct: number,
): string {
  const manualScale = clamp(zoomPct / 100, 1, 2);
  if (!crop.trimmed || natW <= 0 || natH <= 0 || viewW <= 0 || viewH <= 0) {
    return `translate(0%, 0%) scale(${manualScale.toFixed(4)})`;
  }
  const remW = Math.max(0.25, 1 - crop.left - crop.right);
  const remH = Math.max(0.25, 1 - crop.top - crop.bottom);
  // Compute scale factor needed to fill viewW x viewH with only the trimmed interior
  const imgAspect = natW / natH;
  const viewAspect = viewW / viewH;
  const coverScaleX = imgAspect > viewAspect ? imgAspect / viewAspect : 1;
  const coverScaleY = viewAspect > imgAspect ? viewAspect / imgAspect : 1;
  const neededX = 1 / (remW * coverScaleX);
  const neededY = 1 / (remH * coverScaleY);
  const scale = Math.max(1, neededX, neededY) * manualScale;
  const cx = (crop.left + (1 - crop.right)) / 2 - 0.5;
  const cy = (crop.top + (1 - crop.bottom)) / 2 - 0.5;
  const tx = clamp(-cx * 100 * scale, -40, 40);
  const ty = clamp(-cy * 100 * scale, -40, 40);
  return `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) scale(${scale.toFixed(4)})`;
}

class SurfaceController {
  readonly surface: 'chat' | 'sidebar';
  private container: HTMLElement | null = null;
  private layer: HTMLDivElement | null = null;
  private stage: HTMLDivElement | null = null;
  private overscan: HTMLImageElement | null = null;
  private frontImg: HTMLImageElement | null = null;
  private backImg: HTMLImageElement | null = null;
  private dimEl: HTMLDivElement | null = null;
  private videoPool = new Map<string, HTMLVideoElement>();
  private activeVideoId: string | null = null;
  private config: MediaSurfaceConfig | null = null;
  private configKey = '';
  private slidesOrder: string[] = [];
  private slideIdx = 0;
  private activeMediaId: string | null = null;
  private slideTimer: ReturnType<typeof setTimeout> | null = null;
  private slideStartedAt = 0;
  private remainingMs = 0;
  private paused = false;
  private lastCrop: CropBounds = { top: 0, bottom: 0, left: 0, right: 0, trimmed: false, reason: 'none' };
  private lastTransform = 'translate(0%, 0%) scale(1.0000)';
  private parallaxX = 0;
  private parallaxY = 0;
  private scrollParallaxY = 0;
  private onPalette: (p: ExtractedPalette | null) => void;
  private onBackdropBlob: (b: Blob | null) => void;
  private resizeObs: ResizeObserver | null = null;
  private activeNatW = 0;
  private activeNatH = 0;
  private bounds: { left: number; width: number } | null = null;

  constructor(
    surface: 'chat' | 'sidebar',
    onPalette: (p: ExtractedPalette | null) => void,
    onBackdropBlob: (b: Blob | null) => void = () => undefined,
  ) {
    this.surface = surface;
    this.onPalette = onPalette;
    this.onBackdropBlob = onBackdropBlob;
  }

  private ensureMounted(target: HTMLElement): void {
    if (this.container === target && this.layer?.isConnected) return;
    this.unmountLayers();
    this.container = target;

    const layer = document.createElement('div');
    layer.className = `wa-studio-media-layer wa-studio-media-${this.surface}`;
    layer.dataset.waStudioMedia = this.surface;
    if (this.bounds) {
      layer.style.left = `${this.bounds.left}px`;
      layer.style.right = 'auto';
      layer.style.width = `${this.bounds.width}px`;
    }
    if (target.id !== 'main' && target.id !== 'side') {
      const cs = getComputedStyle(target);
      if (cs.position === 'static') target.style.setProperty('position', 'relative', 'important');
      if (cs.isolation !== 'isolate') target.style.setProperty('isolation', 'isolate', 'important');
    }

    const stage = document.createElement('div');
    stage.className = 'wa-studio-media-stage';

    const overscan = document.createElement('img');
    overscan.className = 'wa-studio-media-overscan';
    overscan.alt = '';
    overscan.style.opacity = '0';

    const back = document.createElement('img');
    back.className = 'wa-studio-media-img wa-studio-slide-back';
    back.alt = '';
    back.style.opacity = '0';

    const front = document.createElement('img');
    front.className = 'wa-studio-media-img wa-studio-slide-front';
    front.alt = '';
    front.style.opacity = '0';

    const dim = document.createElement('div');
    dim.className = 'wa-studio-media-dim';

    stage.appendChild(overscan);
    stage.appendChild(back);
    stage.appendChild(front);
    layer.appendChild(stage);
    layer.appendChild(dim);

    // Mount BEFORE first slide transition so browser paints opacity 0->1 cleanly
    target.insertBefore(layer, target.firstChild);

    this.layer = layer;
    this.stage = stage;
    this.overscan = overscan;
    this.backImg = back;
    this.frontImg = front;
    this.dimEl = dim;

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => this.applyTransform());
      this.resizeObs.observe(target);
    }
  }

  setBounds(bounds: { left: number; width: number } | null): void {
    this.bounds = bounds;
    if (!this.layer) return;
    if (!bounds) {
      this.layer.style.left = '0px';
      this.layer.style.right = '0px';
      this.layer.style.width = '';
    } else {
      this.layer.style.left = `${Math.max(0, Math.floor(bounds.left))}px`;
      this.layer.style.right = 'auto';
      this.layer.style.width = `${Math.max(0, Math.ceil(bounds.width))}px`;
    }
    this.applyTransform();
  }

  private unmountLayers(): void {
    this.clearTimer();
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    this.layer?.remove();
    this.layer = null;
    this.stage = null;
    this.overscan = null;
    this.frontImg = null;
    this.backImg = null;
    this.dimEl = null;
    this.container = null;
  }

  private clearTimer(): void {
    if (this.slideTimer) {
      clearTimeout(this.slideTimer);
      this.slideTimer = null;
    }
  }

  applyConfig(target: HTMLElement | null, cfg: MediaSurfaceConfig, enabled: boolean, tabVisible: boolean): void {
    if (!enabled || !target || cfg.mode === 'none') {
      this.clearTimer();
      this.config = cfg;
      this.configKey = '';
      this.activeMediaId = null;
      if (this.surface === 'chat') this.onBackdropBlob(null);
      this.hideAllVideos();
      this.unmountLayers();
      return;
    }

    this.ensureMounted(target);
    this.config = cfg;

    if (this.dimEl) {
      this.dimEl.style.background = `rgba(4, 7, 13, ${clamp(cfg.dim, 0, 0.85).toFixed(3)})`;
    }
    const imgFilter = cfg.blur > 0 ? `blur(${cfg.blur}px)` : 'none';
    if (this.frontImg) this.frontImg.style.filter = imgFilter;
    if (this.backImg) this.backImg.style.filter = imgFilter;
    if (this.overscan) {
      this.overscan.style.display = cfg.blurOverscan ? 'block' : 'none';
      this.overscan.style.opacity = cfg.blurOverscan && this.frontImg?.src ? '0.92' : '0';
    }
    if (this.activeVideoId) {
      const av = this.videoPool.get(this.activeVideoId);
      if (av) av.style.filter = imgFilter;
    }

    const key = JSON.stringify({
      mode: cfg.mode,
      mediaId: cfg.mediaId,
      videoId: cfg.videoId,
      posterId: cfg.posterId,
      slides: cfg.slides,
      intervalSec: cfg.intervalSec,
      transitionMs: cfg.transitionMs,
      shuffle: cfg.shuffle,
      fit: cfg.fit,
      zoom: cfg.zoom,
    });

    if (key !== this.configKey) {
      this.configKey = key;
      this.clearTimer();
      this.hideAllVideos();

      if (cfg.mode === 'image') {
        this.slidesOrder = cfg.mediaId ? [cfg.mediaId] : [];
        this.slideIdx = 0;
        if (cfg.mediaId) void this.showImage(cfg.mediaId, true);
      } else if (cfg.mode === 'video') {
        if (cfg.posterId) void this.showImage(cfg.posterId, true);
        if (cfg.videoId) void this.showVideo(cfg.videoId, tabVisible || !cfg.pauseWhenHidden);
      } else if (cfg.mode === 'slideshow') {
        this.slidesOrder = [...cfg.slides];
        if (cfg.shuffle && this.slidesOrder.length > 2) {
          for (let i = this.slidesOrder.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.slidesOrder[i], this.slidesOrder[j]] = [this.slidesOrder[j], this.slidesOrder[i]];
          }
        }
        this.slideIdx = 0;
        this.remainingMs = cfg.intervalSec * 1000;
        if (this.slidesOrder.length > 0) {
          void this.startSlideshow(tabVisible || !cfg.pauseWhenHidden);
        }
      }
    } else {
      // Update transform/fit & visibility pause state without restarting slides
      this.applyTransform();
      this.setVisibility(tabVisible);
    }
  }

  private hideAllVideos(): void {
    for (const v of this.videoPool.values()) {
      v.style.opacity = '0';
      v.style.display = 'none';
      if (!v.paused) v.pause();
    }
    this.activeVideoId = null;
  }

  private async showVideo(videoId: string, shouldPlay: boolean): Promise<void> {
    if (!this.stage) return;
    let video = this.videoPool.get(videoId);
    if (!video) {
      const url = await vault.getObjectUrl(videoId);
      if (!url || !this.stage) return;
      video = document.createElement('video');
      video.className = 'wa-studio-media-video';
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = url;
      video.dataset.mediaId = videoId;
      // Keep warm pool capped at 4 videos to bound GPU decoder RAM
      if (this.videoPool.size >= 4) {
        const oldestKey = this.videoPool.keys().next().value;
        if (oldestKey) {
          const old = this.videoPool.get(oldestKey);
          old?.pause();
          old?.removeAttribute('src');
          old?.load();
          old?.remove();
          this.videoPool.delete(oldestKey);
        }
      }
      this.videoPool.set(videoId, video);
      this.stage.appendChild(video);
    } else if (!video.isConnected) {
      this.stage.appendChild(video);
    }

    this.activeVideoId = videoId;
    this.activeMediaId = videoId;
    video.style.display = 'block';
    video.style.opacity = '1';
    video.style.filter = this.config && this.config.blur > 0 ? `blur(${this.config.blur}px)` : 'none';
    this.applyTransform();
    if (shouldPlay) {
      try {
        await video.play();
      } catch {
        // autoplay policy or headless mock video
      }
    }
  }

  // Self-healing video resume in case Chrome/WA Web briefly paused background media
  ensureVideoAlive(shouldPlay: boolean): void {
    if (!this.activeVideoId || this.config?.mode !== 'video') return;
    const video = this.videoPool.get(this.activeVideoId);
    if (!video) return;
    if (shouldPlay && video.paused && video.readyState >= 2) {
      void video.play().catch(() => undefined);
    } else if (!shouldPlay && !video.paused) {
      video.pause();
    }
  }

  private async showImage(mediaId: string, instant: boolean): Promise<boolean> {
    if (!this.frontImg || !this.backImg || !this.config) return false;
    const url = await vault.getObjectUrl(mediaId);
    if (!url || !this.frontImg || !this.backImg) return false;

    const transitionMs = this.config.transitionMs;
    const preloader = new Image();
    preloader.decoding = 'async';
    preloader.src = url;
    try {
      await preloader.decode();
    } catch {
      // Fallback wait for onload on browsers/SVGs
      await new Promise<void>((res) => {
        if (preloader.complete) return res();
        preloader.onload = () => res();
        preloader.onerror = () => res();
      });
    }

    if (!this.frontImg || !this.backImg || !this.config) return false;

    this.activeMediaId = mediaId;
    this.activeNatW = preloader.naturalWidth || 1280;
    this.activeNatH = preloader.naturalHeight || 720;

    // Extract Chameleon dominant palette & feed active Blob to WebGL2 rain-glass refraction shader
    if (this.surface === 'chat') {
      const pal = extractPaletteFromSource(preloader, this.activeNatW, this.activeNatH);
      if (pal) this.onPalette(pal);
      void vault.getBlob(mediaId).then((b) => this.onBackdropBlob(b)).catch(() => undefined);
    }

    // Smart neutral-bar auto-trim
    if (this.config.fit === 'auto-trim') {
      this.lastCrop = detectNeutralBars(preloader, this.activeNatW, this.activeNatH);
    } else {
      this.lastCrop = { top: 0, bottom: 0, left: 0, right: 0, trimmed: false, reason: 'manual-cover' };
    }

    const back = this.backImg;
    const front = this.frontImg;

    if (instant || transitionMs <= 0) {
      front.style.transition = 'none';
      back.style.transition = 'none';
      front.src = url;
      front.style.opacity = '1';
      back.style.opacity = '0';
      if (this.overscan) {
        this.overscan.src = url;
        this.overscan.style.opacity = this.config.blurOverscan ? '0.92' : '0';
      }
      this.applyTransform();
      // Force layout flush then RESTORE transitions on BOTH layers so subsequent crossfades animate smoothly!
      void front.offsetWidth;
      front.style.transition = `opacity ${transitionMs}ms ease-in-out`;
      back.style.transition = `opacity ${transitionMs}ms ease-in-out`;
    } else {
      // Crossfade: put old front in back, fade new front 0 -> 1
      back.style.transition = 'none';
      back.src = front.src || url;
      back.style.opacity = '1';
      front.style.transition = 'none';
      front.src = url;
      front.style.opacity = '0';
      if (this.overscan) {
        this.overscan.src = url;
        this.overscan.style.opacity = this.config.blurOverscan ? '0.92' : '0';
      }
      this.applyTransform();
      void front.offsetWidth;
      front.style.transition = `opacity ${transitionMs}ms ease-in-out`;
      back.style.transition = `opacity ${transitionMs}ms ease-in-out`;
      front.style.opacity = '1';
      back.style.opacity = '0';
    }

    return true;
  }

  private async startSlideshow(shouldRun: boolean): Promise<void> {
    if (!this.slidesOrder.length) return;
    await this.showImage(this.slidesOrder[this.slideIdx], true);
    this.paused = !shouldRun;
    this.remainingMs = (this.config?.intervalSec ?? 12) * 1000;
    if (shouldRun && this.slidesOrder.length > 1) {
      this.scheduleNextSlide(this.remainingMs);
    }
  }

  private scheduleNextSlide(delayMs: number): void {
    this.clearTimer();
    this.remainingMs = Math.max(100, delayMs);
    this.slideStartedAt = Date.now();
    this.slideTimer = setTimeout(() => {
      void this.advanceSlide();
    }, this.remainingMs);
  }

  async advanceSlide(): Promise<void> {
    if (!this.config || this.slidesOrder.length <= 1) return;
    this.slideIdx = (this.slideIdx + 1) % this.slidesOrder.length;
    await this.showImage(this.slidesOrder[this.slideIdx], false);
    this.remainingMs = this.config.intervalSec * 1000;
    if (!this.paused) {
      this.scheduleNextSlide(this.remainingMs);
    }
  }

  setVisibility(visible: boolean): void {
    if (!this.config) return;
    const shouldPlay = visible || !this.config.pauseWhenHidden;
    if (this.config.mode === 'video') {
      this.ensureVideoAlive(shouldPlay);
    } else if (this.config.mode === 'slideshow' && this.slidesOrder.length > 1) {
      if (!shouldPlay && !this.paused) {
        const elapsed = Date.now() - this.slideStartedAt;
        this.remainingMs = Math.max(200, this.remainingMs - elapsed);
        this.clearTimer();
        this.paused = true;
      } else if (shouldPlay && this.paused) {
        this.paused = false;
        this.scheduleNextSlide(this.remainingMs || this.config.intervalSec * 1000);
      }
    }
  }

  private updateStageTransform(): void {
    if (this.stage) {
      const ty = this.parallaxY + this.scrollParallaxY;
      this.stage.style.transform = `translate3d(${this.parallaxX.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    }
  }

  setParallax(normX: number, normY: number, strength: number): void {
    this.parallaxX = clamp(normX, -1, 1) * strength * 14;
    this.parallaxY = clamp(normY, -1, 1) * strength * 10;
    this.updateStageTransform();
  }

  setScrollParallax(normScroll: number, strength: number): void {
    this.scrollParallaxY = clamp(normScroll - 0.5, -0.5, 0.5) * strength * -28;
    this.updateStageTransform();
  }

  private applyTransform(): void {
    if (!this.container || !this.config) return;
    const viewW = this.bounds ? this.bounds.width : this.container.clientWidth || window.innerWidth;
    const viewH = this.container.clientHeight || window.innerHeight;
    const tf = computeFullBleedTransform(
      this.lastCrop,
      this.activeNatW,
      this.activeNatH,
      viewW,
      viewH,
      this.config.zoom,
    );
    this.lastTransform = tf;
    if (this.frontImg) this.frontImg.style.transform = tf;
    if (this.backImg) this.backImg.style.transform = tf;
    if (this.activeVideoId) {
      const av = this.videoPool.get(this.activeVideoId);
      if (av) {
        const manualScale = clamp(this.config.zoom / 100, 1, 2);
        av.style.transform = `translate(0%, 0%) scale(${manualScale.toFixed(4)})`;
      }
    }
  }

  getStats(): SurfaceRuntimeStats {
    const activeVideo = this.activeVideoId ? this.videoPool.get(this.activeVideoId) : null;
    return {
      surface: this.surface,
      mode: this.config?.mode ?? 'none',
      activeMediaId: this.activeMediaId,
      slideIndex: this.slideIdx,
      slideCount: this.slidesOrder.length,
      paused: this.paused,
      remainingMs: this.paused
        ? this.remainingMs
        : Math.max(0, this.remainingMs - (this.slideStartedAt ? Date.now() - this.slideStartedAt : 0)),
      transitionMs: this.config?.transitionMs ?? 0,
      frontOpacity: this.frontImg?.style.opacity || '0',
      backOpacity: this.backImg?.style.opacity || '0',
      transform: this.lastTransform,
      crop: this.lastCrop,
      videoPaused: activeVideo ? activeVideo.paused : true,
      videoPoolCount: this.videoPool.size,
      parallaxX: Number(this.parallaxX.toFixed(2)),
      parallaxY: Number(this.parallaxY.toFixed(2)),
      scrollParallaxY: Number(this.scrollParallaxY.toFixed(2)),
    };
  }

  dispose(): void {
    this.clearTimer();
    for (const v of this.videoPool.values()) {
      v.pause();
      v.removeAttribute('src');
      v.load();
      v.remove();
    }
    this.videoPool.clear();
    this.unmountLayers();
  }
}

export class MediaCompositor {
  readonly chat: SurfaceController;
  readonly sidebar: SurfaceController;

  constructor(onPalette: (p: ExtractedPalette | null) => void, onBackdropBlob: (b: Blob | null) => void = () => undefined) {
    this.chat = new SurfaceController('chat', onPalette, onBackdropBlob);
    this.sidebar = new SurfaceController('sidebar', () => undefined, () => undefined);
  }

  setParallax(normX: number, normY: number, strength: number): void {
    this.chat.setParallax(normX, normY, strength);
    this.sidebar.setParallax(normX * 0.6, normY * 0.6, strength);
  }

  setScrollParallax(surface: 'chat' | 'sidebar', normScroll: number, strength: number): void {
    if (surface === 'chat') this.chat.setScrollParallax(normScroll, strength);
    else this.sidebar.setScrollParallax(normScroll, strength);
  }

  setVisibility(visible: boolean): void {
    this.chat.setVisibility(visible);
    this.sidebar.setVisibility(visible);
  }

  ensureAlive(visible: boolean): void {
    this.chat.setVisibility(visible);
    this.sidebar.setVisibility(visible);
  }

  dispose(): void {
    this.chat.dispose();
    this.sidebar.dispose();
  }
}
