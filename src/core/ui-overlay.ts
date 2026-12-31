import { ALL_FX_MODES, FX_LABELS, STYLE_PACKS, StudioState, StylePackId, ThemeTokens } from '../schema/tokens';
import { hexToRgba } from './palette';
import { SelectorReport, buildRobustSelector } from './selectors';
import { vault } from './storage';

export interface CommandItem {
  id: string;
  title: string;
  category: string;
  keywords: string;
  run: () => void;
}

export interface OverlayCallbacks {
  getState: () => StudioState;
  getSnapshotA: () => StudioState | null;
  getCommands: () => CommandItem[];
  onTokenPatch: (patch: Partial<ThemeTokens>) => void;
  onSelectorOverride: (regionKey: string, selector: string) => void;
  onDropMedia: (surface: 'chat' | 'sidebar', files: File[]) => Promise<void>;
  onRecalibrate: () => void;
}

export class UiOverlayManager {
  private cb: OverlayCallbacks;
  private styleEl: HTMLStyleElement | null = null;
  private toastEl: HTMLDivElement | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private paletteEl: HTMLDivElement | null = null;
  private paletteInput: HTMLInputElement | null = null;
  private paletteList: HTMLDivElement | null = null;
  private paletteFiltered: CommandItem[] = [];
  private paletteSelected = 0;

  private inspectActive = false;
  private inspectBanner: HTMLDivElement | null = null;
  private inspectHoverBox: HTMLDivElement | null = null;
  private popoverEl: HTMLDivElement | null = null;

  private highlightLayer: HTMLDivElement | null = null;
  private safeBanner: HTMLDivElement | null = null;

  private dropOverlay: HTMLDivElement | null = null;
  private activeDropSurface: 'chat' | 'sidebar' | null = null;

  private compareEl: HTMLDivElement | null = null;
  private compareSplit = 50;

  constructor(cb: OverlayCallbacks) {
    this.cb = cb;
    this.injectStyles();
    this.bindGlobalEvents();
  }

  private injectStyles(): void {
    if (this.styleEl?.isConnected) return;
    const s = document.createElement('style');
    s.id = 'wa-studio-overlay-css';
    s.textContent = `
      .was-toast {
        position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(10px);
        z-index: 2147483640; padding: 9px 16px; border-radius: 999px;
        background: rgba(11, 16, 26, 0.88); backdrop-filter: blur(18px);
        border: 1px solid rgba(255,255,255,0.16); color: #eef4ff;
        font: 500 12.5px/1.3 "Inter", "Segoe UI", system-ui, sans-serif;
        box-shadow: 0 12px 32px rgba(0,0,0,0.42); opacity: 0; pointer-events: none;
        transition: opacity 180ms ease, transform 180ms ease;
      }
      .was-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

      /* Ctrl+K Command Palette */
      .was-palette-backdrop {
        position: fixed; inset: 0; z-index: 2147483642;
        background: rgba(4, 7, 13, 0.56); backdrop-filter: blur(6px);
        display: flex; align-items: flex-start; justify-content: center; padding-top: 13vh;
        font-family: "Inter", "Segoe UI", system-ui, sans-serif;
      }
      .was-palette {
        width: min(560px, 92vw); border-radius: 16px; overflow: hidden;
        background: rgba(12, 18, 30, 0.94); backdrop-filter: blur(24px);
        border: 1px solid rgba(255,255,255,0.16);
        box-shadow: 0 24px 64px rgba(0,0,0,0.55);
      }
      .was-palette-input {
        width: 100%; box-sizing: border-box; padding: 14px 16px;
        background: transparent; border: 0; border-bottom: 1px solid rgba(255,255,255,0.10);
        color: #f1f5f9; font: 500 14px/1.4 inherit; outline: none;
      }
      .was-palette-list { max-height: 340px; overflow-y: auto; padding: 6px; }
      .was-palette-item {
        display: flex; align-items: center; justify-content: space-between;
        padding: 9px 12px; border-radius: 10px; cursor: pointer;
        color: #dbeafe; font-size: 13px;
      }
      .was-palette-item.active, .was-palette-item:hover {
        background: rgba(56, 217, 169, 0.16); color: #ffffff;
      }
      .was-palette-cat { font-size: 10.5px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; }

      /* Point & Paint Inspector */
      .was-inspect-banner {
        position: fixed; top: 14px; left: 50%; transform: translateX(-50%);
        z-index: 2147483641; padding: 8px 16px; border-radius: 999px;
        background: rgba(16, 185, 129, 0.18); backdrop-filter: blur(18px);
        border: 1px solid rgba(56, 217, 169, 0.55); color: #ecfff9;
        font: 600 12px/1.2 "Inter", system-ui, sans-serif;
        display: flex; align-items: center; gap: 10px;
      }
      .was-inspect-box {
        position: fixed; z-index: 2147483639; pointer-events: none;
        border: 2px solid #38d9a9; background: rgba(56, 217, 169, 0.10);
        border-radius: 10px; transition: all 60ms ease;
      }
      .was-popover {
        position: fixed; z-index: 2147483643; width: 252px; padding: 12px;
        border-radius: 14px; background: rgba(12, 18, 30, 0.94);
        backdrop-filter: blur(22px); border: 1px solid rgba(255,255,255,0.16);
        box-shadow: 0 18px 48px rgba(0,0,0,0.52); color: #eef4ff;
        font: 500 12px/1.35 "Inter", system-ui, sans-serif;
      }
      .was-popover-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-weight: 700; }
      .was-popover-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
      .was-popover-row input[type="range"] { flex: 1; accent-color: #38d9a9; }
      .was-popover-btn {
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12);
        color: #f8fafc; border-radius: 8px; padding: 4px 8px; cursor: pointer; font-size: 11px;
      }

      /* Safe Mode Banner */
      .was-safe-banner {
        position: fixed; top: 12px; right: 14px; z-index: 2147483641;
        max-width: 340px; padding: 10px 14px; border-radius: 12px;
        background: rgba(120, 53, 15, 0.92); backdrop-filter: blur(18px);
        border: 1px solid rgba(251, 191, 36, 0.55); color: #fef3c7;
        font: 500 12px/1.4 "Inter", system-ui, sans-serif;
        box-shadow: 0 12px 32px rgba(0,0,0,0.45);
      }
      .was-safe-actions { display: flex; gap: 6px; margin-top: 8px; }

      /* Visual Region Highlighter */
      .was-highlight-layer { position: fixed; inset: 0; pointer-events: none; z-index: 2147483638; }
      .was-hl-box {
        position: fixed; border: 1.5px dashed rgba(56, 217, 169, 0.9);
        background: rgba(56, 217, 169, 0.08); border-radius: 6px;
      }
      .was-hl-lbl {
        position: absolute; top: 2px; left: 4px; padding: 1px 5px; border-radius: 4px;
        background: rgba(10, 16, 26, 0.9); color: #38d9a9; font: 700 9.5px/1.2 monospace;
      }

      /* Drag & Drop Zones */
      .was-drop-overlay {
        position: fixed; inset: 0; z-index: 2147483640; pointer-events: none;
        display: grid; grid-template-columns: 32% 68%; gap: 12px; padding: 14px;
        background: rgba(4, 7, 13, 0.35); backdrop-filter: blur(3px);
      }
      .was-drop-zone {
        border: 2px dashed rgba(255,255,255,0.4); border-radius: 18px;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        color: #f1f5f9; font: 700 15px/1.4 "Inter", system-ui, sans-serif;
        background: rgba(15, 23, 42, 0.55); transition: all 140ms ease;
      }
      .was-drop-zone.active {
        border-color: #38d9a9; background: rgba(56, 217, 169, 0.22);
        box-shadow: inset 0 0 40px rgba(56, 217, 169, 0.25);
      }
      .was-drop-sub { font-size: 11.5px; font-weight: 500; opacity: 0.85; margin-top: 4px; }

      /* A/B Split-Screen Compare Curtain */
      .was-compare-root {
        position: fixed; inset: 0; z-index: 2147483637; pointer-events: none;
        font-family: "Inter", system-ui, sans-serif;
      }
      .was-compare-left {
        position: fixed; inset: 0; pointer-events: none; overflow: hidden;
        display: grid; grid-template-columns: 56px 310px 1fr;
      }
      .was-compare-handle {
        position: fixed; top: 0; bottom: 0; width: 3px; background: #38d9a9;
        box-shadow: 0 0 18px rgba(56, 217, 169, 0.85); pointer-events: auto; cursor: ew-resize;
        z-index: 2147483639;
      }
      .was-compare-knob {
        position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
        width: 34px; height: 34px; border-radius: 50%;
        background: #0d1624; border: 2px solid #38d9a9; color: #ecfff9;
        display: flex; align-items: center; justify-content: center;
        font: 700 12px/1 sans-serif; box-shadow: 0 6px 20px rgba(0,0,0,0.5);
      }
      .was-compare-pill {
        position: fixed; top: 14px; z-index: 2147483640; pointer-events: auto;
        padding: 6px 12px; border-radius: 999px;
        background: rgba(11, 16, 26, 0.90); border: 1px solid rgba(255,255,255,0.16);
        color: #f1f5f9; font: 600 11.5px/1.2 inherit; display: flex; align-items: center; gap: 8px;
      }
    `;
    (document.head || document.documentElement).appendChild(s);
    this.styleEl = s;
  }

  toast(msg: string, ms = 2400): void {
    if (!this.toastEl) {
      this.toastEl = document.createElement('div');
      this.toastEl.className = 'was-toast';
      document.documentElement.appendChild(this.toastEl);
    }
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl?.classList.remove('show'), ms);
  }

  // ---- Ctrl+K Command Palette ----
  openPalette(): void {
    if (this.paletteEl) {
      this.paletteInput?.focus();
      return;
    }
    const backdrop = document.createElement('div');
    backdrop.className = 'was-palette-backdrop';
    backdrop.dataset.waStudioPalette = 'true';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) this.closePalette();
    });

    const box = document.createElement('div');
    box.className = 'was-palette';

    const input = document.createElement('input');
    input.className = 'was-palette-input';
    input.type = 'text';
    input.placeholder = 'Search WA Studio commands… (Pack, FX, Blur, Focus, Compare, Undo)';

    const list = document.createElement('div');
    list.className = 'was-palette-list';

    box.appendChild(input);
    box.appendChild(list);
    backdrop.appendChild(box);
    document.documentElement.appendChild(backdrop);

    this.paletteEl = backdrop;
    this.paletteInput = input;
    this.paletteList = list;
    this.paletteSelected = 0;

    input.addEventListener('input', () => this.renderPaletteList(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.closePalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.paletteSelected = Math.min(this.paletteFiltered.length - 1, this.paletteSelected + 1);
        this.renderPaletteList(input.value, false);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.paletteSelected = Math.max(0, this.paletteSelected - 1);
        this.renderPaletteList(input.value, false);
      } else if (e.key === 'Enter' && this.paletteFiltered[this.paletteSelected]) {
        e.preventDefault();
        const cmd = this.paletteFiltered[this.paletteSelected];
        this.closePalette();
        cmd.run();
      }
    });

    this.renderPaletteList('');
    setTimeout(() => input.focus(), 10);
  }

  private renderPaletteList(query: string, resetIdx = true): void {
    if (!this.paletteList) return;
    const q = query.trim().toLowerCase();
    const all = this.cb.getCommands();
    this.paletteFiltered = !q
      ? all
      : all.filter((c) => {
          const hay = `${c.title} ${c.category} ${c.keywords}`.toLowerCase();
          return q.split(/\s+/).every((tok) => hay.includes(tok));
        });
    if (resetIdx) this.paletteSelected = 0;

    this.paletteList.innerHTML = '';
    if (!this.paletteFiltered.length) {
      const empty = document.createElement('div');
      empty.className = 'was-palette-item';
      empty.textContent = 'No matching commands.';
      this.paletteList.appendChild(empty);
      return;
    }

    this.paletteFiltered.forEach((cmd, idx) => {
      const row = document.createElement('div');
      row.className = `was-palette-item${idx === this.paletteSelected ? ' active' : ''}`;
      row.dataset.cmdId = cmd.id;
      const title = document.createElement('span');
      title.textContent = cmd.title;
      const cat = document.createElement('span');
      cat.className = 'was-palette-cat';
      cat.textContent = cmd.category;
      row.appendChild(title);
      row.appendChild(cat);
      row.addEventListener('click', () => {
        this.closePalette();
        cmd.run();
      });
      this.paletteList!.appendChild(row);
    });
  }

  closePalette(): void {
    this.paletteEl?.remove();
    this.paletteEl = null;
    this.paletteInput = null;
    this.paletteList = null;
  }

  isPaletteOpen(): boolean {
    return Boolean(this.paletteEl?.isConnected);
  }

  // ---- Direct-Manipulation "Point & Paint" Inspector ----
  toggleInspector(force?: boolean): boolean {
    const next = force !== undefined ? force : !this.inspectActive;
    this.inspectActive = next;
    if (next) {
      if (!this.inspectBanner) {
        const b = document.createElement('div');
        b.className = 'was-inspect-banner';
        b.innerHTML = '<span>🎨 Point &amp; Paint active — click any bubble, header, rail, or compose bar</span>';
        const done = document.createElement('button');
        done.className = 'was-popover-btn';
        done.textContent = 'Done';
        done.onclick = () => this.toggleInspector(false);
        b.appendChild(done);
        document.documentElement.appendChild(b);
        this.inspectBanner = b;
      }
      if (!this.inspectHoverBox) {
        const hb = document.createElement('div');
        hb.className = 'was-inspect-box';
        document.documentElement.appendChild(hb);
        this.inspectHoverBox = hb;
      }
    } else {
      this.inspectBanner?.remove();
      this.inspectBanner = null;
      this.inspectHoverBox?.remove();
      this.inspectHoverBox = null;
      this.closePopover();
    }
    return this.inspectActive;
  }

  private closePopover(): void {
    this.popoverEl?.remove();
    this.popoverEl = null;
  }

  openSurfacePopover(target: Element): void {
    this.closePopover();
    const st = this.cb.getState();
    let label = 'Surface';
    let bgKey: keyof ThemeTokens = 'cardBg';
    let alphaKey: keyof ThemeTokens = 'cardAlpha';
    let blurKey: keyof ThemeTokens | null = null;

    if (target.closest('#main footer')) {
      label = 'Compose Capsule';
      bgKey = 'composeBg'; alphaKey = 'composeAlpha'; blurKey = 'composeBlur';
    } else if (target.closest('#main [data-wa-studio-bubble="out"], #main [data-wa-studio-msg="out"], #main .message-out, [data-msg-dir="out"]')) {
      label = 'Outgoing Bubble';
      bgKey = 'outgoingBg'; alphaKey = 'outgoingAlpha';
    } else if (target.closest('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-msg="in"], #main .message-in, [data-msg-dir="in"]')) {
      label = 'Incoming Bubble';
      bgKey = 'incomingBg'; alphaKey = 'incomingAlpha';
    } else if (target.closest('#main > header, #main header')) {
      label = 'Chat Header';
      bgKey = 'headerBg'; alphaKey = 'headerAlpha'; blurKey = 'headerBlur';
    } else if (target.closest('[data-wa-studio-nav="1"], header[data-testid="chatlist-header-rail"], [data-testid="navbar-rail"], [data-testid="chatlist-nav"], #app nav')) {
      label = 'Left Nav Rail';
      bgKey = 'navBg'; alphaKey = 'navAlpha'; blurKey = 'navBlur';
    } else if (target.closest('[data-wa-studio-clh="1"], #side > header, #side header')) {
      label = 'Sidebar Header';
      bgKey = 'headerBg'; alphaKey = 'headerAlpha'; blurKey = 'headerBlur';
    } else if (target.closest('#side')) {
      label = 'Sidebar Card';
      bgKey = 'cardBg'; alphaKey = 'cardAlpha';
    }

    const rect = target.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.className = 'was-popover';
    pop.dataset.waStudioPopover = 'true';
    pop.style.left = `${Math.max(12, Math.min(window.innerWidth - 270, rect.left + 12))}px`;
    pop.style.top = `${Math.max(12, Math.min(window.innerHeight - 210, rect.top + rect.height + 8))}px`;

    const hd = document.createElement('div');
    hd.className = 'was-popover-hd';
    hd.innerHTML = `<span>${label}</span>`;
    const close = document.createElement('button');
    close.className = 'was-popover-btn';
    close.textContent = '×';
    close.onclick = () => this.closePopover();
    hd.appendChild(close);
    pop.appendChild(hd);

    const rowColor = document.createElement('div');
    rowColor.className = 'was-popover-row';
    rowColor.innerHTML = '<span>Tint</span>';
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.value = String(st.tokens[bgKey]);
    colorInput.oninput = () => this.cb.onTokenPatch({ [bgKey]: colorInput.value } as Partial<ThemeTokens>);
    rowColor.appendChild(colorInput);
    pop.appendChild(rowColor);

    const rowAlpha = document.createElement('div');
    rowAlpha.className = 'was-popover-row';
    const alphaLbl = document.createElement('span');
    alphaLbl.textContent = `Opacity ${Math.round(Number(st.tokens[alphaKey]) * 100)}%`;
    const alphaInput = document.createElement('input');
    alphaInput.type = 'range';
    alphaInput.min = '0'; alphaInput.max = '1'; alphaInput.step = '0.02';
    alphaInput.value = String(st.tokens[alphaKey]);
    alphaInput.oninput = () => {
      const v = Number(alphaInput.value);
      alphaLbl.textContent = `Opacity ${Math.round(v * 100)}%`;
      this.cb.onTokenPatch({ [alphaKey]: v } as Partial<ThemeTokens>);
    };
    rowAlpha.appendChild(alphaLbl);
    rowAlpha.appendChild(alphaInput);
    pop.appendChild(rowAlpha);

    if (blurKey) {
      const rowBlur = document.createElement('div');
      rowBlur.className = 'was-popover-row';
      const blurLbl = document.createElement('span');
      blurLbl.textContent = `Blur ${st.tokens[blurKey]}px`;
      const blurInput = document.createElement('input');
      blurInput.type = 'range';
      blurInput.min = '0'; blurInput.max = '40'; blurInput.step = '1';
      blurInput.value = String(st.tokens[blurKey]);
      blurInput.oninput = () => {
        const v = Number(blurInput.value);
        blurLbl.textContent = `Blur ${v}px`;
        this.cb.onTokenPatch({ [blurKey]: v } as Partial<ThemeTokens>);
      };
      rowBlur.appendChild(blurLbl);
      rowBlur.appendChild(blurInput);
      pop.appendChild(rowBlur);
    }

    const pinBtn = document.createElement('button');
    pinBtn.className = 'was-popover-btn';
    pinBtn.style.width = '100%';
    pinBtn.textContent = 'Pin selector override';
    pinBtn.onclick = () => {
      const sel = buildRobustSelector(target);
      this.cb.onSelectorOverride(label.toLowerCase().replace(/\s+/g, '_'), sel);
      this.toast(`Pinned selector: ${sel}`);
    };
    pop.appendChild(pinBtn);

    document.documentElement.appendChild(pop);
    this.popoverEl = pop;
  }

  // ---- Visual Region Highlighter & Safe Mode Banner ----
  showRegionHighlights(report: SelectorReport, durationMs = 0): void {
    this.hideRegionHighlights();
    const layer = document.createElement('div');
    layer.className = 'was-highlight-layer';
    layer.dataset.waStudioHighlights = 'true';
    for (const r of report.regions) {
      if (!r.matched || !r.selector) continue;
      const el = document.querySelector(r.selector);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) continue;
      const box = document.createElement('div');
      box.className = 'was-hl-box';
      box.style.left = `${rect.left}px`;
      box.style.top = `${rect.top}px`;
      box.style.width = `${rect.width}px`;
      box.style.height = `${rect.height}px`;
      const lbl = document.createElement('span');
      lbl.className = 'was-hl-lbl';
      lbl.textContent = `${r.key} (${Math.round(r.confidence * 100)}%)`;
      box.appendChild(lbl);
      layer.appendChild(box);
    }
    document.documentElement.appendChild(layer);
    this.highlightLayer = layer;
    if (durationMs > 0) {
      setTimeout(() => this.hideRegionHighlights(), durationMs);
    }
  }

  hideRegionHighlights(): void {
    this.highlightLayer?.remove();
    this.highlightLayer = null;
  }

  syncSafeModeBanner(report: SelectorReport): void {
    if (!report.safeMode) {
      this.safeBanner?.remove();
      this.safeBanner = null;
      return;
    }
    if (this.safeBanner?.isConnected) return;
    const b = document.createElement('div');
    b.className = 'was-safe-banner';
    b.dataset.waStudioSafeMode = 'true';
    b.innerHTML = `<strong>WA Studio Safe Mode</strong><br/>Selector confidence dropped to ${Math.round(report.criticalConfidence * 100)}%. WhatsApp Web DOM may have changed.`;
    const actions = document.createElement('div');
    actions.className = 'was-safe-actions';
    const recal = document.createElement('button');
    recal.className = 'was-popover-btn';
    recal.textContent = 'Recalibrate';
    recal.onclick = () => this.cb.onRecalibrate();
    const dismiss = document.createElement('button');
    dismiss.className = 'was-popover-btn';
    dismiss.textContent = 'Dismiss';
    dismiss.onclick = () => { b.remove(); this.safeBanner = null; };
    actions.appendChild(recal);
    actions.appendChild(dismiss);
    b.appendChild(actions);
    document.documentElement.appendChild(b);
    this.safeBanner = b;
  }

  // ---- A/B Split-Screen Theme Compare Curtain ----
  openCompare(splitPct = 50): void {
    this.closeCompare();
    this.compareSplit = Math.max(5, Math.min(95, splitPct));
    const live = this.cb.getState();
    const snapA = this.cb.getSnapshotA() || {
      ...live,
      pack: (live.pack === 'floating-glass' ? 'imessage-pill' : 'floating-glass') as StylePackId,
      tokens: {
        ...live.tokens,
        ...STYLE_PACKS[live.pack === 'floating-glass' ? 'imessage-pill' : 'floating-glass'].tokens,
      },
    };

    const root = document.createElement('div');
    root.className = 'was-compare-root';
    root.dataset.waStudioCompare = 'true';

    // Left panel styled using exact Snapshot A tokens for live side-by-side comparison
    const left = document.createElement('div');
    left.className = 'was-compare-left';
    left.style.clipPath = `inset(0 ${100 - this.compareSplit}% 0 0)`;
    left.style.background = `linear-gradient(135deg, ${hexToRgba(snapA.tokens.navBg, 0.88)}, ${hexToRgba(snapA.tokens.incomingBg, 0.82)})`;

    const railA = document.createElement('div');
    railA.style.background = hexToRgba(snapA.tokens.navBg, snapA.tokens.navAlpha);
    railA.style.borderRight = `1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha})`;

    const sideA = document.createElement('div');
    sideA.style.background = hexToRgba(snapA.tokens.sidebarBg, snapA.tokens.sidebarAlpha);
    sideA.style.borderRight = `1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha})`;
    sideA.style.padding = '56px 10px 16px';
    sideA.innerHTML = `<div style="font-weight:700;color:#fff;font-size:12px;margin-bottom:12px;opacity:.85;">Snapshot A Preview</div>` +
      ['Alice', 'Design Group', 'Bob'].map((n) => `
        <div style="margin-bottom:8px;padding:10px 12px;border-radius:${snapA.tokens.cardRadius}px;background:${hexToRgba(snapA.tokens.cardBg, snapA.tokens.cardAlpha)};border:1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha});color:#eef4ff;font-size:12px;">
          ${n}
        </div>`).join('');

    const mainA = document.createElement('div');
    mainA.style.position = 'relative';
    mainA.style.padding = '72px 24px';
    mainA.style.display = 'flex';
    mainA.style.flexDirection = 'column';
    mainA.style.gap = '10px';
    mainA.innerHTML = `
      <div style="align-self:flex-start;padding:10px 14px;border-radius:${snapA.tokens.bubbleRadius}px;background:${hexToRgba(snapA.tokens.incomingBg, snapA.tokens.incomingAlpha)};color:${snapA.tokens.incomingText};border:1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha});font-family:${snapA.tokens.fontFamily};max-width:65%;">
        Snapshot A bubble preview · ${FX_LABELS[snapA.fx.mode]}
      </div>
      <div style="align-self:flex-end;padding:10px 14px;border-radius:${snapA.tokens.bubbleRadius}px;background:${hexToRgba(snapA.tokens.outgoingBg, snapA.tokens.outgoingAlpha)};color:${snapA.tokens.outgoingText};border:1px solid ${hexToRgba(snapA.tokens.accent, 0.5)};font-family:${snapA.tokens.fontFamily};max-width:65%;">
        Accent ${snapA.tokens.accent} · Radius ${snapA.tokens.bubbleRadius}px
      </div>
      <div style="position:absolute;bottom:14px;left:18px;right:18px;padding:12px 16px;border-radius:${snapA.tokens.composeRadius}px;background:${hexToRgba(snapA.tokens.composeBg, snapA.tokens.composeAlpha)};border:1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha});color:#94a3b8;font-size:12.5px;">
        Snapshot A compose capsule
      </div>
    `;

    left.appendChild(railA);
    left.appendChild(sideA);
    left.appendChild(mainA);

    const handle = document.createElement('div');
    handle.className = 'was-compare-handle';
    handle.style.left = `${this.compareSplit}%`;
    handle.innerHTML = '<div class="was-compare-knob">↔</div>';

    const pillA = document.createElement('div');
    pillA.className = 'was-compare-pill';
    pillA.style.left = '14px';
    pillA.textContent = `A · ${STYLE_PACKS[snapA.pack]?.name || snapA.pack}`;

    const pillB = document.createElement('div');
    pillB.className = 'was-compare-pill';
    pillB.style.right = '14px';
    pillB.innerHTML = `<span>B · ${STYLE_PACKS[live.pack]?.name || live.pack} (Live)</span>`;
    const closeBtn = document.createElement('button');
    closeBtn.className = 'was-popover-btn';
    closeBtn.textContent = 'Close';
    closeBtn.onclick = () => this.closeCompare();
    pillB.appendChild(closeBtn);

    let dragging = false;
    handle.addEventListener('pointerdown', (e) => {
      dragging = true;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      this.setCompareSplit((e.clientX / Math.max(1, window.innerWidth)) * 100);
    });
    handle.addEventListener('pointerup', () => { dragging = false; });

    root.appendChild(left);
    root.appendChild(handle);
    root.appendChild(pillA);
    root.appendChild(pillB);
    document.documentElement.appendChild(root);
    this.compareEl = root;
  }

  setCompareSplit(pct: number): void {
    this.compareSplit = Math.max(5, Math.min(95, pct));
    if (!this.compareEl) return;
    const left = this.compareEl.querySelector('.was-compare-left') as HTMLElement | null;
    const handle = this.compareEl.querySelector('.was-compare-handle') as HTMLElement | null;
    if (left) left.style.clipPath = `inset(0 ${100 - this.compareSplit}% 0 0)`;
    if (handle) handle.style.left = `${this.compareSplit}%`;
  }

  closeCompare(): void {
    this.compareEl?.remove();
    this.compareEl = null;
  }

  isCompareOpen(): boolean {
    return Boolean(this.compareEl?.isConnected);
  }

  // ---- Drag-and-Drop Media Zones ----
  private showDropZones(active: 'chat' | 'sidebar' | null): void {
    if (!this.dropOverlay) {
      const ov = document.createElement('div');
      ov.className = 'was-drop-overlay';
      ov.innerHTML = `
        <div class="was-drop-zone" data-zone="sidebar">
          <div>Sidebar Wallpaper</div>
          <div class="was-drop-sub">1 file = static · multiple = slideshow</div>
        </div>
        <div class="was-drop-zone" data-zone="chat">
          <div>Chat Wallpaper / Video</div>
          <div class="was-drop-sub">1 file = wallpaper/video · multiple = slideshow</div>
        </div>
      `;
      document.documentElement.appendChild(ov);
      this.dropOverlay = ov;
    }
    this.activeDropSurface = active;
    this.dropOverlay.querySelectorAll('.was-drop-zone').forEach((z) => {
      z.classList.toggle('active', z.getAttribute('data-zone') === active);
    });
  }

  private hideDropZones(): void {
    this.dropOverlay?.remove();
    this.dropOverlay = null;
    this.activeDropSurface = null;
  }

  // ---- Global Event Wiring ----
  private bindGlobalEvents(): void {
    // Ctrl+K Command Palette & Inspector hover/click
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (this.isPaletteOpen()) this.closePalette();
        else this.openPalette();
      } else if (e.key === 'Escape') {
        if (this.isPaletteOpen()) this.closePalette();
        else if (this.inspectActive) this.toggleInspector(false);
        else if (this.isCompareOpen()) this.closeCompare();
      }
    }, true);

    document.addEventListener('mousemove', (e) => {
      if (!this.inspectActive || !this.inspectHoverBox) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || el.closest('.was-popover, .was-inspect-banner')) return;
      const target =
        el.closest('[data-wa-studio-compose-pill="1"], #main footer > div, #main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"], #main .message-in > div, #main .message-out > div, #main > header, [data-wa-studio-clh="1"], #side > header, [data-wa-studio-nav="1"], header[data-testid="chatlist-header-rail"], [data-testid="chatlist-nav"], #pane-side [data-testid="cell-frame-container"], #pane-side [role="listitem"], #pane-side [role="row"], #pane-side .chat-row') || el;
      const r = target.getBoundingClientRect();
      this.inspectHoverBox.style.left = `${r.left}px`;
      this.inspectHoverBox.style.top = `${r.top}px`;
      this.inspectHoverBox.style.width = `${r.width}px`;
      this.inspectHoverBox.style.height = `${r.height}px`;
    }, true);

    document.addEventListener('click', (e) => {
      if (!this.inspectActive) return;
      const el = e.target as Element | null;
      if (!el || el.closest('.was-popover, .was-inspect-banner')) return;
      e.preventDefault();
      e.stopPropagation();
      const target =
        el.closest('#main footer, #main [data-wa-studio-msg="in"], #main [data-wa-studio-msg="out"], #main .message-in, #main .message-out, #main [data-msg-dir], #main > header, [data-wa-studio-clh="1"], #side > header, [data-wa-studio-nav="1"], header[data-testid="chatlist-header-rail"], [data-testid="chatlist-nav"], #pane-side [data-testid="cell-frame-container"], #pane-side [role="listitem"], #pane-side [role="row"], #pane-side .chat-row, #side') || el;
      this.openSurfacePopover(target);
    }, true);

    // Drag-and-Drop directly onto #main / #side
    let dragDepth = 0;
    document.addEventListener('dragenter', (e) => {
      const types = Array.from(e.dataTransfer?.types || []);
      if (!types.includes('Files')) return;
      dragDepth++;
      const zone = (e.target as Element | null)?.closest('#side') ? 'sidebar' : 'chat';
      this.showDropZones(zone);
    });
    document.addEventListener('dragover', (e) => {
      const types = Array.from(e.dataTransfer?.types || []);
      if (!types.includes('Files')) return;
      e.preventDefault();
      const zone = e.clientX < window.innerWidth * 0.34 ? 'sidebar' : 'chat';
      this.showDropZones(zone);
    });
    document.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) this.hideDropZones();
    });
    document.addEventListener('drop', (e) => {
      const target = e.target as Element | null;
      const surface: 'chat' | 'sidebar' =
        target?.closest('#side') ? 'sidebar' : target?.closest('#main') ? 'chat' : this.activeDropSurface || 'chat';
      const dt = e.dataTransfer;
      if (!dt) return;
      const items = Array.from(dt.items || []);
      const hasEntries = items.some((it) => typeof (it as unknown as { webkitGetAsEntry?: () => unknown }).webkitGetAsEntry === 'function');
      const fallbackFiles = Array.from(dt.files || []).filter(
        (f) => f.type.startsWith('image/') || f.type.startsWith('video/'),
      );
      if (!hasEntries && !fallbackFiles.length) {
        dragDepth = 0;
        this.hideDropZones();
        return;
      }
      e.preventDefault();
      dragDepth = 0;
      this.hideDropZones();
      void (async () => {
        const collected = hasEntries ? await collectFilesFromDrop(dt) : fallbackFiles;
        const mediaFiles = collected.filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
        if (mediaFiles.length) await this.cb.onDropMedia(surface, mediaFiles);
      })();
    });
  }

  getStats() {
    return {
      paletteOpen: this.isPaletteOpen(),
      inspectorOpen: this.inspectActive,
      popoverOpen: Boolean(this.popoverEl?.isConnected),
      compareOpen: this.isCompareOpen(),
      compareSplit: this.compareSplit,
      highlightsCount: this.highlightLayer?.querySelectorAll('.was-hl-box').length || 0,
      safeModeBannerOpen: Boolean(this.safeBanner?.isConnected),
    };
  }
}

export async function collectFilesFromDrop(dt: DataTransfer): Promise<File[]> {
  const out: File[] = [];
  const readEntry = async (entry: FileSystemEntry | null): Promise<void> => {
    if (!entry) return;
    if (entry.isFile) {
      await new Promise<void>((resolve) => {
        (entry as FileSystemFileEntry).file((f) => { out.push(f); resolve(); }, () => resolve());
      });
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      const batch = async (): Promise<FileSystemEntry[]> =>
        new Promise((resolve) => reader.readEntries(resolve, () => resolve([])));
      let entries = await batch();
      while (entries.length) {
        for (const child of entries) await readEntry(child);
        entries = await batch();
      }
    }
  };
  const items = Array.from(dt.items || []);
  let usedEntry = false;
  for (const item of items) {
    const fn = (item as unknown as { webkitGetAsEntry?: () => FileSystemEntry | null }).webkitGetAsEntry;
    if (typeof fn === 'function') {
      const entry = fn.call(item);
      if (entry) {
        usedEntry = true;
        await readEntry(entry);
      }
    }
  }
  if (!usedEntry || out.length === 0) {
    return Array.from(dt.files || []);
  }
  return out;
}

export async function ingestDroppedFiles(files: File[]): Promise<Array<{ id: string; kind: 'image' | 'video'; name: string }>> {
  const results: Array<{ id: string; kind: 'image' | 'video'; name: string }> = [];
  for (const file of files) {
    const kind: 'image' | 'video' = file.type.startsWith('video/') ? 'video' : 'image';
    const meta = await vault.storeBlob(file, { name: file.name || `${kind}-${Date.now()}`, kind });
    results.push({ id: meta.id, kind, name: meta.name });
  }
  return results;
}

export { ALL_FX_MODES };
