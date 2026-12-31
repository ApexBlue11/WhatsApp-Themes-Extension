import {
  ALL_FX_MODES,
  DiffScope,
  FX_LABELS,
  STYLE_PACKS,
  STORAGE_KEYS,
  StudioState,
  StylePackId,
  collectReferencedMediaIds,
} from './schema/tokens';
import { ambientAudio } from './core/audio';
import { exportThemeBundle, importThemeBundle } from './core/bundle';
import { fxEngine } from './core/fx-engine';
import { ChatIdentity, resolveChatIdentityFromMain } from './core/identity';
import { MediaCompositor } from './core/media';
import { SCENE_PRESETS, fetchLocalWeatherFx, mapWmoCodeToFx } from './core/scenes';
import { selectors, tagMessageBubbles } from './core/selectors';
import { vault } from './core/storage';
import { store } from './core/store';
import { collectTelemetry } from './core/telemetry';
import { themeCompiler } from './core/theme-compiler';
import { CommandItem, UiOverlayManager, ingestDroppedFiles } from './core/ui-overlay';

let currentChat: ChatIdentity = { id: '', kind: 'none', displayName: '', isGroup: false, isFavorite: false };
let lastChatId = '';
let tabVisible = document.visibilityState === 'visible' && document.hasFocus();
let forcedHidden: boolean | null = null;
let sheenRaf = 0;
let autoRotateTimer: ReturnType<typeof setInterval> | null = null;
let lastAutoRotateMs = 0;
let pendingPointer = { x: 0.5, y: 0.5, clientX: 0, clientY: 0, target: null as Element | null };
let lastRenderReport: ReturnType<typeof selectors.probe> | null = null;
let sidebarHostObs: ResizeObserver | null = null;
let lastSidebarHostMode: 'exact' | 'bounded' = 'exact';
let lastBubbleTagCount = 0;

function isVisible(): boolean {
  if (forcedHidden !== null) return !forcedHidden;
  return tabVisible;
}

const media = new MediaCompositor(
  (palette) => {
    store.setChameleonPalette(palette);
    const st = store.getState();
    if (st.chameleon.enabled || st.fx.autoMatchWallpaper) {
      renderAll(st.fx.autoMatchWallpaper ? 'all' : 'style');
    }
  },
  (blob) => {
    fxEngine.setBackdropBlob(blob);
  },
);

const overlay = new UiOverlayManager({
  getState: () => store.getState(),
  getSnapshotA: () => store.getSnapshotA(),
  getCommands: () => buildCommands(),
  onTokenPatch: (patch) => {
    store.commit((d) => {
      d.tokens = { ...d.tokens, ...patch };
      if (d.scenes.activeScene !== 'manual' || d.scenes.autoTimeOfDay) {
        d.scenes.activeScene = 'manual';
        d.scenes.autoTimeOfDay = false;
      }
    }, { scope: 'style' });
  },
  onSelectorOverride: (regionKey, selector) => {
    store.commit((d) => { d.selectorOverrides[regionKey] = selector; }, { scope: 'all', immediatePersist: true });
    selectors.setOverrides(store.getState().selectorOverrides);
  },
  onDropMedia: async (surface, files) => {
    const items = await ingestDroppedFiles(files);
    if (!items.length) return;
    const chatId = surface === 'chat' ? resolveChatIdentityFromMain().id : '';
    const applyPatch = (patch: Partial<StudioState['media']['chat']>, desc: string) => {
      store.commit((d) => {
        if (surface === 'chat' && chatId) {
          const prev = d.chats[chatId] || { updatedAt: Date.now() };
          d.chats[chatId] = {
            ...prev,
            label: currentChat.displayName || prev.label,
            media: { ...(prev.media || {}), ...patch },
            updatedAt: Date.now(),
          };
        } else {
          d.media[surface] = { ...d.media[surface], ...patch };
        }
      }, { scope: 'media', immediatePersist: true });
      overlay.toast(desc);
    };
    if (items.length === 1) {
      const item = items[0];
      if (item.kind === 'video') {
        applyPatch(
          { mode: 'video', videoId: item.id },
          chatId ? `Applied video to ${currentChat.displayName || chatId}` : `Applied video to ${surface}`,
        );
      } else {
        applyPatch(
          { mode: 'image', mediaId: item.id },
          chatId ? `Applied wallpaper to ${currentChat.displayName || chatId}` : `Applied wallpaper to ${surface}`,
        );
      }
    } else {
      const ids = items.filter((i) => i.kind === 'image').map((i) => i.id);
      applyPatch(
        { mode: 'slideshow', slides: ids },
        chatId
          ? `Started ${ids.length}-slide slideshow for ${currentChat.displayName || chatId}`
          : `Started ${ids.length}-slide ${surface} slideshow`,
      );
    }
  },
  onRecalibrate: () => {
    const report = selectors.probe();
    lastRenderReport = report;
    overlay.showRegionHighlights(report, 4500);
    overlay.syncSafeModeBanner(report);
    overlay.toast(`Selector scan: ${Math.round(report.overallConfidence * 100)}% overall`);
  },
});

function buildCommands(): CommandItem[] {
  const cmds: CommandItem[] = [
    { id: 'toggle-enabled', title: store.getState().enabled ? 'Disable WA Studio' : 'Enable WA Studio', category: 'Core', keywords: 'master power on off', run: () => { store.commit((d) => { d.enabled = !d.enabled; }, { immediatePersist: true }); } },
    { id: 'toggle-focus', title: 'Toggle Zen Focus Mode (collapse sidebar)', category: 'UX', keywords: 'zen focus sidebar hide collapse', run: () => { store.commit((d) => { d.ux.focusMode = !d.ux.focusMode; }, { scope: 'ux', immediatePersist: true }); } },
    { id: 'toggle-privacy', title: 'Toggle Privacy Blur Mode', category: 'UX', keywords: 'privacy blur hide names avatars', run: () => { store.commit((d) => { d.ux.privacyBlur = !d.ux.privacyBlur; }, { scope: 'ux', immediatePersist: true }); } },
    { id: 'toggle-chameleon', title: 'Toggle Chameleon Auto-Palette', category: 'Style', keywords: 'chameleon wallpaper color auto', run: () => { store.commit((d) => { d.chameleon.enabled = !d.chameleon.enabled; }, { scope: 'style', immediatePersist: true }); } },
    { id: 'toggle-auto-weather', title: 'Match Weather FX to Wallpaper', category: 'FX', keywords: 'auto weather wallpaper match smart mood', run: () => { store.commit((d) => { d.fx.autoMatchWallpaper = !d.fx.autoMatchWallpaper; }, { scope: 'fx', immediatePersist: true }); overlay.toast(`Auto-match Weather: ${store.getState().fx.autoMatchWallpaper ? 'ON' : 'OFF'}`); } },
    { id: 'next-mood-fx', title: 'Next Compatible Mood FX', category: 'FX', keywords: 'rotate mood weather next change', run: () => { const next = store.stepAutoRotateFx(); renderAll('fx'); overlay.toast(`Mood FX: ${FX_LABELS[next]}`); } },
    { id: 'open-inspector', title: 'Point & Paint Inspector', category: 'Studio', keywords: 'inspect click style popover', run: () => { overlay.toggleInspector(true); } },
    { id: 'save-snapshot-a', title: 'Capture Snapshot A (for Compare)', category: 'Compare', keywords: 'snapshot compare save a/b', run: () => { void store.saveSnapshotA(); overlay.toast('Captured Snapshot A'); } },
    { id: 'toggle-compare', title: 'Toggle A/B Split-Screen Compare', category: 'Compare', keywords: 'compare split curtain diff a/b', run: () => { if (overlay.isCompareOpen()) overlay.closeCompare(); else overlay.openCompare(50); } },
    { id: 'highlight-regions', title: 'Highlight Detected WA Regions', category: 'Debug', keywords: 'selector region highlight safe mode', run: () => { const r = selectors.probe(); overlay.showRegionHighlights(r, 4000); overlay.toast(`Confidence: ${Math.round(r.overallConfidence * 100)}%`); } },
    { id: 'undo', title: 'Undo Last Change', category: 'History', keywords: 'undo revert back', run: () => { store.undo(); } },
    { id: 'redo', title: 'Redo Change', category: 'History', keywords: 'redo forward', run: () => { store.redo(); } },
    { id: 'burst-love', title: 'Trigger Hearts Burst', category: 'FX', keywords: 'burst hearts love', run: () => { fxEngine.triggerKeywordBurst('love'); } },
    { id: 'burst-confetti', title: 'Trigger Confetti Burst', category: 'FX', keywords: 'burst confetti congrats', run: () => { fxEngine.triggerKeywordBurst('congrats'); } },
    {
      id: 'apply-sakura-favorites',
      title: 'Apply Sakura to Favorites',
      category: 'Rule',
      keywords: 'apply sakura favorites rule group',
      run: () => {
        store.commit((d) => {
          const existing = d.rules.find((r) => r.matchType === 'favorites');
          if (existing) { existing.enabled = true; existing.fxMode = 'sakura'; }
          else d.rules.push({ id: `rule_fav_${Date.now()}`, name: 'Favorites Sakura', enabled: true, matchType: 'favorites', pattern: '', priority: 40, fxMode: 'sakura' });
        }, { scope: 'rules', immediatePersist: true });
        overlay.toast('Applied Sakura rule to Favorites');
      },
    },
    {
      id: 'export-scene-bundle',
      title: 'Export Scene (.watheme)',
      category: 'Bundle',
      keywords: 'export scene bundle watheme save download',
      run: () => {
        void exportThemeBundle(store.getState(), { includeMedia: true }).then((bundle) => {
          const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `wa-studio-${store.getState().pack}.watheme`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1500);
          overlay.toast('Exported .watheme scene bundle');
        });
      },
    },
    {
      id: 'reset-this-chat',
      title: 'Reset this chat',
      category: 'Chat',
      keywords: 'reset clear override chat theme fx',
      run: () => {
        const cid = resolveChatIdentityFromMain().id;
        if (!cid) return;
        store.commit((d) => { delete d.chats[cid]; }, { scope: 'all', immediatePersist: true });
        overlay.toast('Reset current chat overrides');
      },
    },
  ];

  for (const packId of Object.keys(STYLE_PACKS) as StylePackId[]) {
    const p = STYLE_PACKS[packId];
    cmds.push({
      id: `pack-${packId}`,
      title: `Style Pack: ${p.name}`,
      category: 'Pack',
      keywords: `pack theme ${p.name} ${p.tagline}`,
      run: () => { store.applyStylePack(packId); overlay.toast(`Pack: ${p.name}`); },
    });
  }

  for (const fx of ALL_FX_MODES) {
    cmds.push({
      id: `fx-${fx}`,
      title: `FX Mode: ${FX_LABELS[fx]}`,
      category: 'FX',
      keywords: `fx effect particles shader ${fx}`,
      run: () => { store.commit((d) => { d.fx.mode = fx; }, { scope: 'fx', immediatePersist: true }); overlay.toast(`FX: ${FX_LABELS[fx]}`); },
    });
  }

  for (const sceneId of ['morning', 'day', 'sunset', 'night'] as const) {
    cmds.push({
      id: `scene-${sceneId}`,
      title: `Scene: ${SCENE_PRESETS[sceneId].name}`,
      category: 'Scene',
      keywords: `scene mood time ${sceneId}`,
      run: () => { store.commit((d) => { d.scenes.activeScene = sceneId; d.scenes.autoTimeOfDay = false; }, { scope: 'style', immediatePersist: true }); },
    });
  }

  return cmds;
}

function tagNativeDoodleLayers(mainEl: HTMLElement | null): void {
  if (!mainEl) return;
  const mr = mainEl.getBoundingClientRect();
  if (mr.width < 120 || mr.height < 120) return;
  mainEl.querySelectorAll('div, span').forEach((node) => {
    const el = node as HTMLElement;
    if (
      el.classList.contains('wa-studio-media-layer') ||
      el.classList.contains('wa-studio-media-stage') ||
      el.classList.contains('wa-studio-fx-canvas') ||
      el.closest('.wa-studio-media-layer, .wa-studio-fx-canvas, header, footer, [data-wa-studio-bubble], .message-in, .message-out, [data-msg-dir]')
    ) return;
    const r = el.getBoundingClientRect();
    if (r.width < mr.width * 0.65 || r.height < mr.height * 0.55) return;
    const cs = getComputedStyle(el);
    const hasBgImg =
      (cs.backgroundImage && (cs.backgroundImage.includes('url(') || cs.backgroundImage.includes('gradient('))) ||
      (cs.maskImage && cs.maskImage.includes('url(')) ||
      (cs.webkitMaskImage && cs.webkitMaskImage.includes('url('));
    const bgMatch = cs.backgroundColor.match(/rgba?\(\s*\d+,\s*\d+,\s*\d+(?:,\s*([0-9.]+))?\s*\)/);
    const bgAlpha = bgMatch ? (bgMatch[1] === undefined ? 1 : Number(bgMatch[1])) : 0;
    const hasOpaqueBg = bgAlpha > 0.08;
    if (!hasBgImg && !hasOpaqueBg) return;

    const wrapsContent = Boolean(
      el.querySelector('.message-in, .message-out, [data-id], [data-testid="msg-container"], [contenteditable="true"], header, footer, span[dir], [data-wa-studio-bubble]'),
    );
    if (!wrapsContent && hasBgImg) {
      el.setAttribute('data-wa-studio-doodle', '1');
    } else {
      el.setAttribute('data-wa-studio-backdrop', '1');
    }
  });
}

function syncSidebarMediaBounds(container: HTMLElement | null, mode: 'exact' | 'bounded', sideEl: HTMLElement | null, navEl: HTMLElement | null, focusMode: boolean): void {
  if (!container || mode === 'exact' || !sideEl) {
    media.sidebar.setBounds(null);
    return;
  }
  const cRect = container.getBoundingClientRect();
  if (focusMode) {
    const nRect = navEl?.isConnected ? navEl.getBoundingClientRect() : null;
    media.sidebar.setBounds(nRect ? { left: nRect.left - cRect.left, width: nRect.width } : { left: 0, width: 0 });
    return;
  }
  const sRect = sideEl.getBoundingClientRect();
  const nRect = navEl?.isConnected ? navEl.getBoundingClientRect() : null;
  const leftEdge = nRect ? Math.min(nRect.left, sRect.left) : sRect.left;
  const rightEdge = Math.max(sRect.right, nRect ? nRect.right : 0);
  media.sidebar.setBounds({ left: leftEdge - cRect.left, width: Math.max(0, rightEdge - leftEdge) });
}

function syncAutoRotateTimer(): void {
  const mins = store.getState().fx.autoRotateMinutes || 0;
  if (mins <= 0 || !store.getState().enabled) {
    if (autoRotateTimer) { clearInterval(autoRotateTimer); autoRotateTimer = null; }
    return;
  }
  if (autoRotateTimer) return;
  lastAutoRotateMs = Date.now();
  autoRotateTimer = setInterval(() => {
    const st = store.getState();
    const m = st.fx.autoRotateMinutes || 0;
    if (!st.enabled || m <= 0 || !isVisible()) return;
    if (Date.now() - lastAutoRotateMs >= m * 60_000) {
      lastAutoRotateMs = Date.now();
      store.stepAutoRotateFx();
      renderAll('fx');
    }
  }, 5000);
}

function renderAll(_scope: DiffScope = 'all'): void {
  try {
    const st = store.getState();
    selectors.setOverrides(st.selectorOverrides);
    const { emptyStage } = selectors.tagStructuralRegions();
    currentChat = resolveChatIdentityFromMain();
    const effective = store.resolveEffective(currentChat);

    themeCompiler.apply(st, effective);

    const mainEl = selectors.query('main') as HTMLElement | null;
    if (st.enabled && mainEl) {
      lastBubbleTagCount = tagMessageBubbles(mainEl);
      tagNativeDoodleLayers(mainEl);
      themeCompiler.syncInlineBubbleStyles(effective.tokens, true);
    } else if (!st.enabled) {
      themeCompiler.syncInlineBubbleStyles(effective.tokens, false);
    }
    const stageEl = mainEl || (emptyStage as HTMLElement | null);
    const sideEl = selectors.query('sidebar') as HTMLElement | null;
    const vis = isVisible();

    media.chat.applyConfig(stageEl, effective.chatMedia, st.enabled, vis);

    // Mount sidebar wallpaper in the shared [navRail + #side] container so translucent nav bar reveals it seamlessly!
    const sbTarget = selectors.findSidebarWallpaperTarget(sideEl);
    lastSidebarHostMode = sbTarget.mode;
    document.querySelectorAll('[data-wa-studio-side-host="1"]').forEach((el) => {
      if (el !== sbTarget.container) el.removeAttribute('data-wa-studio-side-host');
    });
    if (sbTarget.container && st.enabled && effective.sidebarMedia.mode !== 'none') {
      sbTarget.container.setAttribute('data-wa-studio-side-host', '1');
    }
    syncSidebarMediaBounds(sbTarget.container, sbTarget.mode, sideEl, sbTarget.navRail, st.ux.focusMode);
    media.sidebar.applyConfig(sbTarget.container, effective.sidebarMedia, st.enabled, vis);
    if (typeof ResizeObserver !== 'undefined') {
      sidebarHostObs?.disconnect();
      if (sbTarget.container && sideEl && effective.sidebarMedia.mode !== 'none') {
        sidebarHostObs = new ResizeObserver(() => {
          syncSidebarMediaBounds(sbTarget.container, sbTarget.mode, sideEl, sbTarget.navRail, store.getState().ux.focusMode);
        });
        sidebarHostObs.observe(sbTarget.container);
        sidebarHostObs.observe(sideEl);
        if (sbTarget.navRail) sidebarHostObs.observe(sbTarget.navRail);
      }
    }

    const chamPal = store.getChameleonPalette();
    const fxAccent = st.chameleon.enabled && st.chameleon.tintFx && chamPal ? chamPal.accent : effective.tokens.accent;
    const fxSecondary = st.chameleon.enabled && st.chameleon.tintFx && chamPal ? chamPal.secondary : '#6366f1';
    fxEngine.apply(stageEl, sideEl, effective.chatFx, effective.sidebarFx, st.fx, fxAccent, fxSecondary, st.enabled, vis);
    syncAutoRotateTimer();
    ambientAudio.apply(st.enabled ? st.audio : { ...st.audio, mode: 'off' }, vis);

    if (currentChat.id && currentChat.id !== lastChatId) {
      lastChatId = currentChat.id;
      if (st.enabled && st.fx.chatEnterAnim) themeCompiler.triggerChatEnter();
    }

    // Selector confidence check (show Safe Mode notice only if active critical DOM disappears)
    lastRenderReport = selectors.probe();
    overlay.syncSafeModeBanner(lastRenderReport);
  } catch (err) {
    console.warn('[WA Studio] renderAll error:', err);
  }
}

async function runStartupOrphanSweep(): Promise<void> {
  try {
    const res = await chrome.storage.local.get(STORAGE_KEYS.LAST_ORPHAN_SWEEP);
    const last = Number(res[STORAGE_KEYS.LAST_ORPHAN_SWEEP] || 0);
    if (Date.now() - last < 5 * 60 * 1000) return;
    const refs = collectReferencedMediaIds(store.getState());
    await vault.sweepOrphans(refs, 10 * 60 * 1000);
    await chrome.storage.local.set({ [STORAGE_KEYS.LAST_ORPHAN_SWEEP]: Date.now() });
  } catch {
    // ignore
  }
}

function bindPageEvents(): void {
  // Pointer move -> specular sheen CSS vars + parallax depth (throttled via rAF)
  document.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    pendingPointer = {
      x: (e.clientX / Math.max(1, window.innerWidth)) * 100,
      y: (e.clientY / Math.max(1, window.innerHeight)) * 100,
      clientX: e.clientX,
      clientY: e.clientY,
      target: e.target instanceof Element ? e.target : null,
    };
    if (!sheenRaf) {
      sheenRaf = requestAnimationFrame(() => {
        sheenRaf = 0;
        const st = store.getState();
        themeCompiler.updateSheenCoords(pendingPointer.x, pendingPointer.y);
        // Track cursor position relative ONLY to the currently hovered chat card (prevents global fog blob!)
        const card = pendingPointer.target?.closest(
          '#pane-side [data-testid="cell-frame-container"], #pane-side [role="listitem"], #pane-side [role="row"], #pane-side .chat-row',
        ) as HTMLElement | null;
        if (card) {
          const r = card.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            card.style.setProperty('--wa-studio-card-x', `${(((pendingPointer.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
            card.style.setProperty('--wa-studio-card-y', `${(((pendingPointer.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
          }
        }
        if (st.enabled && st.tokens.parallaxStrength > 0) {
          media.setParallax(nx, ny, st.tokens.parallaxStrength);
        }
      });
    }
  }, { passive: true });

  // Visibility / focus pause for video, slideshow, FX, and ambient audio
  const syncVis = () => {
    tabVisible = document.visibilityState === 'visible';
    const vis = isVisible();
    media.setVisibility(vis);
    fxEngine.setVisibility(vis);
    const st = store.getState();
    ambientAudio.apply(st.enabled ? st.audio : { ...st.audio, mode: 'off' }, vis);
  };
  document.addEventListener('visibilitychange', syncVis);
  window.addEventListener('focus', syncVis);
  window.addEventListener('blur', () => {
    if (document.visibilityState !== 'visible') syncVis();
  });

  // Instant auto-ducking on voice note / video play or pause (plus 1.5s safety poll)
  const instantDuck = () => { if (store.getState().enabled) ambientAudio.checkDuckState(); };
  document.addEventListener('play', instantDuck, true);
  document.addEventListener('pause', instantDuck, true);
  document.addEventListener('ended', instantDuck, true);

  // Auto-heal paused background video every 1.5s + auto-duck audio when voice notes play
  setInterval(() => {
    if (!store.getState().enabled) return;
    media.ensureAlive(isVisible());
    ambientAudio.checkDuckState();
  }, 1500);

  // Scroll-linked parallax depth on message scroller & chat list
  document.addEventListener('scroll', (e) => {
    const st = store.getState();
    if (!st.enabled || st.tokens.parallaxStrength <= 0) return;
    const el = e.target as HTMLElement | null;
    if (!el || typeof el.scrollHeight !== 'number') return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const norm = el.scrollTop / maxScroll;
    if (el.closest('#main')) {
      media.setScrollParallax('chat', norm, st.tokens.parallaxStrength);
    } else if (el.closest('#pane-side, #side')) {
      media.setScrollParallax('sidebar', norm, st.tokens.parallaxStrength);
    }
  }, { passive: true, capture: true });

  // Direct UX hotkeys: Alt+Shift+P (Privacy Blur) & Alt+Shift+F (Zen Focus Mode)
  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      store.commit((d) => { d.ux.privacyBlur = !d.ux.privacyBlur; }, { scope: 'ux', immediatePersist: true });
      overlay.toast(`Privacy Blur: ${store.getState().ux.privacyBlur ? 'ON' : 'OFF'}`);
    } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      store.commit((d) => { d.ux.focusMode = !d.ux.focusMode; }, { scope: 'ux', immediatePersist: true });
      overlay.toast(`Zen Focus: ${store.getState().ux.focusMode ? 'ON' : 'OFF'}`);
    }
  }, true);

  // Celebratory particle burst on emoji reaction click
  document.addEventListener('click', (e) => {
    const el = e.target as Element | null;
    if (!el || !store.getState().enabled || !store.getState().fx.keywordBursts) return;
    const hit = el.closest('[data-testid*="react"], [data-icon*="react"], .reaction-btn, [aria-label*="React" i]');
    if (hit) {
      const txt = (hit.textContent || hit.getAttribute('aria-label') || '').toLowerCase();
      fxEngine.triggerKeywordBurst(/❤|♥|love|heart|😍/.test(txt) ? 'love' : 'congrats');
    }
  }, true);

  // Detect Enter key send inside compose input -> pulse + keyword particle burst
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement | null;
    if (!target?.closest('#main footer')) return;
    const st = store.getState();
    if (!st.enabled) return;
    if (st.fx.enterPulse) themeCompiler.triggerSendPulse();
    fxEngine.triggerComposeKick();
    if (st.fx.keywordBursts) {
      const txt = (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
        ? target.value
        : target.textContent || '').trim();
      if (txt) fxEngine.triggerKeywordBurst(txt);
    }
  }, true);

  // Watch DOM changes for chat switches & newly added messages (skip self-mutations!)
  let domDebounce: ReturnType<typeof setTimeout> | null = null;
  const obs = new MutationObserver((mutations) => {
    const relevant = mutations.some((m) => {
      const t = m.target as Element | null;
      if (t?.closest?.('.wa-studio-cap, .wa-studio-fx-frame, .wa-studio-fx-canvas, .wa-studio-media-layer, .was-toast, .was-popover, .was-palette')) {
        return false;
      }
      if (m.type === 'childList') {
        const nodes = [...Array.from(m.addedNodes), ...Array.from(m.removedNodes)];
        return nodes.some((n) => !(n instanceof Element && (n.className?.toString?.().includes('wa-studio-') || n.className?.toString?.().includes('was-'))));
      }
      return true;
    });
    if (!relevant || domDebounce) return;
    domDebounce = setTimeout(() => {
      domDebounce = null;
      const nextId = resolveChatIdentityFromMain().id;
      const eff = store.resolveEffective(resolveChatIdentityFromMain());
      if (nextId !== lastChatId) {
        renderAll('all');
      } else if (store.getState().enabled) {
        const mainEl = selectors.query('main') as HTMLElement | null;
        if (mainEl) {
          selectors.tagStructuralRegions();
          lastBubbleTagCount = tagMessageBubbles(mainEl);
          tagNativeDoodleLayers(mainEl);
          themeCompiler.syncInlineBubbleStyles(eff.tokens, true);
        }
        const stNow = store.getState();
        const pal = store.getChameleonPalette();
        const fxA = stNow.chameleon.enabled && stNow.chameleon.tintFx && pal ? pal.accent : eff.tokens.accent;
        const fxS = stNow.chameleon.enabled && stNow.chameleon.tintFx && pal ? pal.secondary : '#6366f1';
        fxEngine.syncScrollLockedCaps(eff.chatFx, stNow.fx.capAccumulation, fxA);
        fxEngine.syncComposeAtmosphere(eff.chatFx, stNow.fx.capAccumulation, stNow.fx.composeAtmosphere, fxA, fxS);
      }
    }, 120);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  // Bidirectional sync via chrome.storage.onChanged (skip redundant self-echoes!)
  chrome.storage.onChanged.addListener((changes, area) => {
    const incoming = changes[STORAGE_KEYS.STATE]?.newValue as Partial<StudioState> | undefined;
    if (area === 'local' && incoming) {
      if (typeof incoming.updatedAt === 'number' && incoming.updatedAt === store.getState().updatedAt) {
        return;
      }
      store.applyExternalState(incoming, 'all', false);
    }
  });
}

async function handleRuntimeMessage(msg: Record<string, unknown>): Promise<unknown> {
  const type = String(msg.type || '');

  if (type === 'PING') return { ok: true, chat: currentChat, version: '2.0.0' };

  if (type === 'GET_DIAGNOSTIC') {
    const st = store.getState();
    const eff = store.resolveEffective(currentChat);
    const fxStats = fxEngine.getStats();
    const tel = await collectTelemetry(fxStats);
    const selReport = selectors.probe();
    return {
      ok: true,
      state: st,
      history: store.getHistoryInfo(),
      chat: currentChat,
      effective: {
        chatFx: eff.chatFx,
        sidebarFx: eff.sidebarFx,
        matchedRule: eff.matchedRule?.name || null,
        activeSceneResolved: eff.activeSceneResolved,
        chameleonActive: eff.chameleonActive,
        tokens: eff.tokens,
      },
      chameleonPalette: store.getChameleonPalette(),
      media: {
        chat: media.chat.getStats(),
        sidebar: media.sidebar.getStats(),
      },
      fx: fxStats,
      audio: ambientAudio.getStats(),
      selectors: selReport,
      overlay: overlay.getStats(),
      telemetry: tel,
      mediaList: await vault.listMeta(),
      domTags: {
        sidebarHostMode: lastSidebarHostMode,
        bubbleTagsCount: lastBubbleTagCount,
        doodleLayersCount: document.querySelectorAll('[data-wa-studio-doodle="1"]').length,
        backdropLayersCount: document.querySelectorAll('[data-wa-studio-backdrop="1"]').length,
      },
    };
  }

  if (type === 'SET_STATE') {
    const rec = msg.recordHistory !== false;
    store.applyExternalState(msg.state, (msg.scope as DiffScope) || 'all', rec);
    await store.flushPersist();
    return { ok: true };
  }

  if (type === 'PATCH_STATE') {
    const patch = msg.patch as Partial<StudioState> | undefined;
    if (patch) {
      store.commit((d) => {
        Object.assign(d, patch);
      }, { scope: (msg.scope as DiffScope) || 'all', immediatePersist: true });
    }
    return { ok: true, state: store.getState() };
  }

  if (type === 'APPLY_PACK') {
    store.applyStylePack(msg.pack as StylePackId);
    return { ok: true, state: store.getState() };
  }

  if (type === 'UNDO') return { ok: store.undo(), state: store.getState() };
  if (type === 'REDO') return { ok: store.redo(), state: store.getState() };

  if (type === 'SET_CHAT_OVERRIDE') {
    const chatId = (msg.chatId as string) || currentChat.id;
    if (!chatId) return { ok: false, error: 'No active chat detected' };
    store.commit((d) => {
      if (msg.reset === true) {
        delete d.chats[chatId];
        return;
      }
      const prev = d.chats[chatId] || { updatedAt: Date.now() };
      const ov = (msg.override || {}) as Record<string, unknown>;
      const merged: Record<string, unknown> = {
        ...prev,
        ...ov,
        label: currentChat.displayName || prev.label,
        updatedAt: Date.now(),
      };
      if (ov.media === null) delete merged.media;
      if (ov.tokens === null) delete merged.tokens;
      d.chats[chatId] = merged as unknown as StudioState['chats'][string];
    }, { scope: 'all', immediatePersist: true });
    return { ok: true, chatId };
  }

  if (type === 'UPLOAD_BEGIN') {
    vault.beginUpload(msg as unknown as Parameters<typeof vault.beginUpload>[0]);
    return { ok: true };
  }
  if (type === 'UPLOAD_CHUNK') {
    const ok = vault.appendUploadChunk(msg.uploadId as string, msg.index as number, msg.bytes as number[]);
    return { ok };
  }
  if (type === 'UPLOAD_COMMIT') {
    const meta = await vault.commitUpload(msg.uploadId as string);
    return { ok: Boolean(meta), meta };
  }

  if (type === 'LIST_MEDIA') {
    const list = await vault.listMeta();
    const thumbs: Record<string, string | null> = {};
    for (const m of list.slice(0, 40)) {
      thumbs[m.id] = await vault.getThumb(m.id);
    }
    return { ok: true, list, thumbs };
  }

  if (type === 'DELETE_MEDIA') {
    await vault.deleteBlob(msg.id as string);
    return { ok: true };
  }

  if (type === 'SWEEP_ORPHANS') {
    const refs = collectReferencedMediaIds(store.getState());
    const minAgeMs = typeof msg.minAgeMs === 'number' ? msg.minAgeMs : 0;
    const res = await vault.sweepOrphans(refs, minAgeMs);
    return { ok: true, ...res };
  }

  if (type === 'CLEAR_MEDIA') {
    const removed = await vault.clearAllMedia();
    return { ok: true, removed };
  }

  if (type === 'SLIDESHOW_NEXT') {
    const s = msg.surface === 'sidebar' ? media.sidebar : media.chat;
    await s.advanceSlide();
    return { ok: true, stats: s.getStats() };
  }

  if (type === 'SET_FORCED_HIDDEN') {
    forcedHidden = msg.hidden === null ? null : Boolean(msg.hidden);
    const vis = isVisible();
    media.setVisibility(vis);
    fxEngine.setVisibility(vis);
    const stNow = store.getState();
    ambientAudio.apply(stNow.enabled ? stNow.audio : { ...stNow.audio, mode: 'off' }, vis);
    return { ok: true, visible: vis };
  }

  if (type === 'TRIGGER_BURST') {
    const kind = fxEngine.triggerKeywordBurst(String(msg.text || 'love'));
    return { ok: true, kind };
  }

  if (type === 'OPEN_PALETTE') {
    overlay.openPalette();
    return { ok: true };
  }

  if (type === 'TOGGLE_INSPECTOR') {
    return { ok: true, open: overlay.toggleInspector(msg.force as boolean | undefined) };
  }

  if (type === 'CAPTURE_SNAPSHOT_A') {
    await store.saveSnapshotA();
    return { ok: true };
  }

  if (type === 'TOGGLE_COMPARE') {
    if (msg.force === true || (msg.force === undefined && !overlay.isCompareOpen())) {
      overlay.openCompare(typeof msg.split === 'number' ? msg.split : 50);
    } else if (msg.force === false || overlay.isCompareOpen()) {
      overlay.closeCompare();
    }
    return { ok: true, open: overlay.isCompareOpen() };
  }

  if (type === 'HIGHLIGHT_REGIONS') {
    const report = selectors.probe();
    if (msg.show !== false) overlay.showRegionHighlights(report, typeof msg.ms === 'number' ? msg.ms : 0);
    else overlay.hideRegionHighlights();
    overlay.syncSafeModeBanner(report);
    return { ok: true, report };
  }

  if (type === 'EXPORT_BUNDLE') {
    const bundle = await exportThemeBundle(store.getState(), {
      name: msg.name as string | undefined,
      includeMedia: Boolean(msg.includeMedia),
    });
    return { ok: true, bundle };
  }

  if (type === 'IMPORT_BUNDLE') {
    const res = await importThemeBundle(msg.bundle as string);
    if (res.ok && res.state) {
      store.applyExternalState(res.state, 'all', true);
      await store.flushPersist();
    }
    return res;
  }

  if (type === 'SPAWN_DRIP') {
    const ok = fxEngine.spawnSingleDrip();
    const st = fxEngine.getStats();
    return { ok, dripCount: st.dripCount, lastShedKind: st.lastShedKind };
  }

  if (type === 'STEP_MOOD_FX') {
    const next = store.stepAutoRotateFx();
    renderAll('fx');
    return { ok: true, fx: next };
  }

  if (type === 'COMPOSE_KICK') {
    fxEngine.triggerComposeKick();
    return { ok: true };
  }

  if (type === 'SYNC_LIVE_WEATHER') {
    if (typeof msg.wmoCode === 'number') {
      return { ok: true, fx: mapWmoCodeToFx(msg.wmoCode, typeof msg.month === 'number' ? msg.month : undefined) };
    }
    const res = await fetchLocalWeatherFx(
      typeof msg.lat === 'number' ? msg.lat : undefined,
      typeof msg.lon === 'number' ? msg.lon : undefined,
    );
    if (res.ok) renderAll('fx');
    return res;
  }

  if (type === 'RE_RENDER') {
    renderAll('all');
    return { ok: true };
  }

  return { ok: false, error: `Unknown message type: ${type}` };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;
  handleRuntimeMessage(msg as Record<string, unknown>)
    .then(sendResponse)
    .catch((err) => sendResponse({ ok: false, error: String(err) }));
  return true;
});

async function boot(): Promise<void> {
  try {
    await store.init();
    store.subscribe((_st, scope) => renderAll(scope));
    bindPageEvents();
    renderAll('all');
    // Re-tag after deferred WhatsApp Web hydration settles
    setTimeout(() => renderAll('all'), 800);
    setTimeout(() => renderAll('all'), 2200);
    void runStartupOrphanSweep();
  } catch (err) {
    console.warn('[WA Studio] boot error:', err);
  }
}

void boot();
