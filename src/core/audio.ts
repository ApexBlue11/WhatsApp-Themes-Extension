import { AudioSettings, SoundMode } from '../schema/tokens';

// Procedural Web Audio API ambient soundscape engine (muted by default, zero audio files needed!)
// Automatically ducks/pauses whenever WhatsApp plays a voice note/video or when the tab is hidden.
export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private crackleTimer: ReturnType<typeof setInterval> | null = null;
  private mode: SoundMode = 'off';
  private volume = 0.35;
  private autoDuck = true;
  private ducked = false;
  private tabHidden = false;

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3, brown = false): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.4;
      } else {
        data[i] = white * 0.45;
      }
    }
    return buffer;
  }

  private stopNodes(): void {
    if (this.crackleTimer) {
      clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.activeSource) {
      try {
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // ignore
      }
      this.activeSource = null;
    }
  }

  apply(settings: AudioSettings, tabVisible: boolean): void {
    this.tabHidden = !tabVisible;
    this.volume = settings.volume;
    this.autoDuck = settings.autoDuck;

    if (settings.mode === 'off') {
      this.mode = 'off';
      this.stopNodes();
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      }
      return;
    }

    const modeChanged = settings.mode !== this.mode;
    this.mode = settings.mode;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (tabVisible && ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }

    if (modeChanged || !this.activeSource) {
      this.stopNodes();
      const source = ctx.createBufferSource();
      source.loop = true;

      if (settings.mode === 'rain') {
        source.buffer = this.createNoiseBuffer(ctx, 3, false);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1150;
        filter.Q.value = 0.55;
        source.connect(filter);
        filter.connect(this.masterGain);
      } else if (settings.mode === 'wind') {
        source.buffer = this.createNoiseBuffer(ctx, 4, true);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        source.connect(filter);
        filter.connect(this.masterGain);
      } else if (settings.mode === 'fireplace') {
        source.buffer = this.createNoiseBuffer(ctx, 3, true);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 260;
        source.connect(filter);
        filter.connect(this.masterGain);
        // Gentle ember crackle bursts
        this.crackleTimer = setInterval(() => {
          if (!this.ctx || !this.masterGain || this.ducked || this.tabHidden) return;
          if (Math.random() > 0.35) return;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = 600 + Math.random() * 1400;
          g.gain.setValueAtTime(0.03 * this.volume, this.ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.045);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start();
          osc.stop(this.ctx.currentTime + 0.05);
        }, 420);
      }

      source.start();
      this.activeSource = source;
    }

    this.checkDuckState();
    this.updateGain();
  }

  checkDuckState(): boolean {
    if (!this.autoDuck) {
      this.ducked = false;
      this.updateGain();
      return false;
    }
    const mediaEls = Array.from(document.querySelectorAll('audio, video')).filter(
      (el) => !el.classList.contains('wa-studio-media-video'),
    ) as HTMLMediaElement[];
    const anyPlaying = mediaEls.some((m) => !m.paused && !m.ended && !m.muted);
    this.ducked = anyPlaying;
    this.updateGain();
    return anyPlaying;
  }

  private updateGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.mode === 'off' || this.ducked || this.tabHidden ? 0 : this.volume * 0.28;
    try {
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    } catch {
      this.masterGain.gain.value = target;
    }
  }

  getStats(): { mode: SoundMode; active: boolean; ducked: boolean; tabHidden: boolean; volume: number } {
    return {
      mode: this.mode,
      active: this.mode !== 'off' && Boolean(this.activeSource),
      ducked: this.ducked,
      tabHidden: this.tabHidden,
      volume: this.volume,
    };
  }

  dispose(): void {
    this.stopNodes();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
