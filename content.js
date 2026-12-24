// =============================================================================
// WhatsApp Themes v2 - content.js
// Depends on shared-utils.js (loaded first via manifest.json).
// =============================================================================
console.info('[WA Themes] content.js v2 loaded at', new Date().toISOString());

// Set to true for verbose diagnostics (warnings/errors always log).
const DEBUG = false;
const log = (...a) => { if (DEBUG) console.log('[WA Themes]', ...a); };
const warn = (...a) => console.warn('[WA Themes]', ...a);
const error = (...a) => console.error('[WA Themes]', ...a);

// ---------------------------------------------------------------------------
// SELECTORS (Hybrid WDS + Structural + Legacy data-testid)
// ---------------------------------------------------------------------------
const SEL = {
  app: '#app',
  main: '#main',
  chatBg: ':is([data-testid="conversation-background-default_chat_wallpaper"], [data-asset-chat-background-dark], [data-asset-chat-background-light])',
  chatPanel: ':is([data-testid="conversation-panel-body"], #main [data-testid="conversation-panel-messages"], #main)',
  header: ':is([data-testid="conversation-header"], #main > header, #main header:first-of-type)',
  composeFooter: ':is(#main footer, [data-wa-theme-footer="1"])',
  composeBox: ':is([data-wa-theme-compose-box="1"], #main footer .xk7ee7b)',
  chatlistHeader: ':is([data-testid="chatlist-header"], [data-testid="chat-list-header"], #side > header, #side header:first-of-type, [data-wa-theme-clh="1"])',
  navStrip: ':is([data-testid="chatlist-nav"], [data-wa-theme-nav="1"], .xdwp13e)',
  chatTitle: ':is([data-testid="conversation-info-header-chat-title"], #main header [role="button"] span[dir="auto"], #main header span[dir="auto"])',
  dropdownMenu: '[role="menu"]',
  sidebarFull: '#side',
  leftPanel: '#pane-side',
  chatList: ':is([data-testid="chat-list"], #pane-side [role="grid"], #pane-side [role="list"])',
  chatListItem: ':is([data-testid="cell-frame-container"], #pane-side [role="listitem"], #pane-side [role="row"])',
  bubbleSelectors: [
    '.message-out',
    '.message-in',
    'div[data-testid="msg-container"]',
  ],
};

const BUBBLE_BG_SELECTORS = [
  '._amk6',
  '._amkg',
  '._amj3',
  '._1cop_',
  '._1JnK5',
];

const NON_TITLE_STATUS_RE = /^(online|typing\.{0,3}|recording audio\.{0,3}|last seen\b|click here for (contact|group) info)/i;
const MAX_VIDEO_POOL = 4;

// ---------------------------------------------------------------------------
// STATE
// ---------------------------------------------------------------------------
let currentChatName = null;
let lastChatSwitchAt = 0;
let globalSettings = mergeDefaults();
let chatSettings = {};

let styleEl = null;
let suppressStyleEl = null;
let sidebarStyleEl = null;
let lastGlobalCssText = '';

let bgOverlay = null;
let sidebarOverlay = null;
let sidebarContainerEl = null;
let sidebarContainerMode = 'exact'; // 'exact' | 'bounded'
let navStripEl = null;
let chatlistHeaderEl = null;
let composeFooterEl = null;
let composeBoxEl = null;
let promoBannerEl = null;

let observedMainEl = null;
let observedSideEl = null;
let rootObserver = null;
let menuObserver = null;
let bubbleObserver = null;
let headerTitleObserver = null;
let sideStatusObserver = null;
let sidebarResizeObserver = null;
let typingSyncQueued = false;

let chatWpGeneration = 0;
let sidebarWpGeneration = 0;

const urlManager = createSlotUrlManager(24);
const videoPool = new Map(); // mediaKey -> HTMLVideoElement (LRU cache)
const bubbleBgCache = new WeakMap();
const stampedBgElements = new Set();
const slideshowIndexMemory = new Map(); // key -> last slide index
const detectedBarsCache = new Map(); // mediaKey -> { left, right, top, bottom, natW, natH } | null
let chatSlideshowCtrl = null;
let sidebarSlideshowCtrl = null;
let chatBgResizeObserver = null;

// rAF / hidden-tab batch scheduler state
const pendingBubbles = new Set();
let pendingAllBubbles = false;
let pendingChatCheck = false;
let rafScheduled = false;
let rafHandle = null;
let flushTimer = null;
let lastBatchMs = 0;
let observerChecksSkipped = 0;
let lastDiffScope = 'init';
let lastTypingScanMs = 0;
let sideTypingTimer = null;
let lastWarmedCard = null;
let lastAppliedSettings = null;

let activeChatWpState = { sig: null, mediaKey: null, type: null, mainEl: null };
let activeSidebarWpState = { sig: null, mediaKey: null, type: null, containerEl: null };

// Atmosphere v3 (Scroll-locked DOM bubble/card caps + dual canvas sky/drips)
let weatherSnowSprite = null;
let weatherSakuraSprites = null;
let chatWeatherEngine = null;
let sidebarWeatherEngine = null;
let nextBubbleSeed = 1;
const bubbleWeatherMeta = new WeakMap();

// ---------------------------------------------------------------------------
// WAIT FOR ELEMENT
// ---------------------------------------------------------------------------
function waitForElement(selector, timeout = 15000) {
  return new Promise((resolve) => {
    const immediate = document.querySelector(selector);
    if (immediate) return resolve(immediate);

    let done = false;
    const observer = new MutationObserver(() => {
      const found = document.querySelector(selector);
      if (found && !done) {
        done = true;
        clearTimeout(timer);
        observer.disconnect();
        resolve(found);
      }
    });

    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });

    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      observer.disconnect();
      resolve(null);
    }, timeout);
  });
}

// ---------------------------------------------------------------------------
// UTILITIES
// ---------------------------------------------------------------------------
function escapeHTML(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setImportantStyleIfChanged(el, prop, value) {
  if (
    el.style.getPropertyValue(prop) === value &&
    el.style.getPropertyPriority(prop) === 'important'
  ) {
    return false;
  }
  el.style.setProperty(prop, value, 'important');
  return true;
}

function removeStyleIfPresent(el, prop) {
  if (!el.style.getPropertyValue(prop)) return false;
  el.style.removeProperty(prop);
  return true;
}

function getMediaKey(ref) {
  if (!ref) return null;
  if (ref.mediaId) return ref.mediaId;
  if (ref.data) return `inline:${ref.data.slice(0, 48)}:${ref.data.length}`;
  return null;
}

// ---------------------------------------------------------------------------
// STRUCTURAL ELEMENT DETECTION (NAV RAIL, CHATLIST HEADER, FOOTER, PROMO)
// ---------------------------------------------------------------------------
function tagNavStripElement() {
  const sideEl = document.querySelector(SEL.sidebarFull);
  const mainEl = document.querySelector(SEL.main);
  let candidate = document.querySelector('[data-testid="chatlist-nav"]');

  // Direct match via WhatsApp's WDS componentsSurfaceNavBar StyleX class (.xdwp13e)
  if (!candidate) {
    const wdsNavs = document.querySelectorAll('.xdwp13e');
    for (const el of wdsNavs) {
      if (sideEl && sideEl.contains(el)) continue;
      if (mainEl && mainEl.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width >= 36 && r.width <= 120 && r.height >= 200) {
        // Prefer direct vertical column wrapper if it strictly wraps only this nav bar
        let col = el;
        while (
          col.parentElement &&
          col.parentElement !== document.body &&
          col.parentElement.children.length === 1 &&
          col.parentElement.getBoundingClientRect().width <= 120
        ) {
          col = col.parentElement;
        }
        candidate = col;
        break;
      }
    }
  }

  if (!candidate) {
    const searchRoot = document.querySelector(SEL.app) || document.body;
    const tagCandidates = searchRoot.querySelectorAll('header, nav, [role="navigation"]');
    for (const el of tagCandidates) {
      if (sideEl && (el === sideEl || sideEl.contains(el))) continue;
      if (mainEl && (el === mainEl || mainEl.contains(el))) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width >= 40 && rect.width <= 112 && rect.height >= 240 && rect.left <= 120) {
        candidate = el;
        break;
      }
    }
  }

  // Fallback: vertical rail <div> sibling left of #side
  if (!candidate && sideEl) {
    const appEl = document.querySelector(SEL.app) || document.body;
    const sideRect = sideEl.getBoundingClientRect();
    const candidates = appEl.querySelectorAll('div, header, aside');
    for (const el of candidates) {
      if (el === sideEl || el.contains(sideEl) || sideEl.contains(el)) continue;
      if (mainEl && (el === mainEl || el.contains(mainEl) || mainEl.contains(el))) continue;
      const rect = el.getBoundingClientRect();
      if (
        rect.width >= 42 &&
        rect.width <= 104 &&
        rect.height >= 260 &&
        rect.left <= Math.max(40, sideRect.left + 8) &&
        rect.right <= sideRect.left + 16 &&
        el.querySelectorAll('button, [role="button"]').length >= 2
      ) {
        candidate = el;
        break;
      }
    }
  }

  if (navStripEl && navStripEl !== candidate) {
    navStripEl.removeAttribute('data-wa-theme-nav');
  }
  if (candidate) {
    candidate.setAttribute('data-wa-theme-nav', '1');
  }
  navStripEl = candidate || null;
  return navStripEl;
}

function tagChatlistHeaderElement(sideEl) {
  let candidate = document.querySelector('[data-testid="chatlist-header"], [data-testid="chat-list-header"], #side > header, #side header:first-of-type');

  if (!candidate && sideEl) {
    const paneSide = document.querySelector(SEL.leftPanel);
    for (const child of sideEl.children) {
      if (child === paneSide || child.contains(paneSide)) break;
      if (child.querySelector('input, [role="textbox"], [contenteditable="true"]')) continue;
      const r = child.getBoundingClientRect();
      if (r.height >= 36 && r.height <= 96 && (child.querySelector('button, [role="button"], h1') || /WhatsApp|Chats/i.test(child.textContent || ''))) {
        candidate = child;
        break;
      }
    }
  }

  if (chatlistHeaderEl && chatlistHeaderEl !== candidate) {
    chatlistHeaderEl.removeAttribute('data-wa-theme-clh');
  }
  if (candidate) {
    candidate.setAttribute('data-wa-theme-clh', '1');
  }
  chatlistHeaderEl = candidate || null;
  return chatlistHeaderEl;
}

function tagPromoBannerElement(sideEl) {
  let candidate = null;
  const paneSide = document.querySelector(SEL.leftPanel);
  const mainEl = document.querySelector(SEL.main);
  const searchScopes = [sideEl, sideEl?.parentElement, document.querySelector(SEL.app)].filter(Boolean);

  for (const scope of searchScopes) {
    if (candidate) break;
    const els = scope.querySelectorAll('a, button, [role="button"], span');
    for (const el of els) {
      if (paneSide && paneSide.contains(el)) continue;
      if (mainEl && mainEl.contains(el)) continue;
      if (navStripEl && navStripEl.contains(el)) continue;
      const txt = el.textContent?.trim() || '';
      if (txt.length > 80 || !/^(Get|Download)\s+WhatsApp/i.test(txt)) continue;

      let cur = el;
      const sideWidth = sideEl ? sideEl.getBoundingClientRect().width : 460;
      while (cur && cur.parentElement) {
        const p = cur.parentElement;
        if (p === sideEl) {
          if (cur !== paneSide) candidate = cur;
          break;
        }
        const r = cur.getBoundingClientRect();
        const pr = p.getBoundingClientRect();
        if (pr.height > 120 && r.height > 32 && r.height <= 96 && r.width <= sideWidth + 40 && !cur.contains(paneSide)) {
          candidate = cur;
        }
        if (p === document.body || p === document.documentElement) break;
        cur = p;
      }
      if (candidate) break;
    }
  }

  if (promoBannerEl && promoBannerEl !== candidate) {
    promoBannerEl.removeAttribute('data-wa-theme-promo');
  }
  if (candidate) {
    candidate.setAttribute('data-wa-theme-promo', '1');
  }
  promoBannerEl = candidate || null;
  return promoBannerEl;
}

function tagComposeBoxElement(footerEl) {
  let candidate = footerEl?.querySelector('.xk7ee7b') || footerEl?.querySelector('[data-testid="compose-box"]') || null;
  if (!candidate && footerEl) {
    const input = footerEl.querySelector('[data-testid="conversation-compose-box-input"], [contenteditable="true"][role="textbox"]');
    if (input) {
      const footerRect = footerEl.getBoundingClientRect();
      let cur = input.parentElement;
      while (cur && cur !== footerEl) {
        const cs = getComputedStyle(cur);
        const radius = parseFloat(cs.borderRadius) || 0;
        const bg = cs.backgroundColor;
        const r = cur.getBoundingClientRect();
        if ((radius >= 12 || (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent')) && r.height <= footerRect.height) {
          candidate = cur;
        }
        cur = cur.parentElement;
      }
    }
  }
  if (composeBoxEl && composeBoxEl !== candidate) {
    composeBoxEl.removeAttribute('data-wa-theme-compose-box');
  }
  if (candidate) {
    candidate.setAttribute('data-wa-theme-compose-box', '1');
  }
  composeBoxEl = candidate || null;
  return composeBoxEl;
}

function tagComposeFooterElement(mainEl) {
  let candidate = mainEl?.querySelector('footer') || null;
  if (!candidate && mainEl) {
    const box = mainEl.querySelector('[data-testid="conversation-compose-box-input"], [contenteditable="true"][role="textbox"]');
    if (box) {
      let cur = box;
      while (cur && cur.parentElement !== mainEl) cur = cur.parentElement;
      if (cur && cur !== mainEl) candidate = cur;
    }
  }
  if (composeFooterEl && composeFooterEl !== candidate) {
    composeFooterEl.removeAttribute('data-wa-theme-footer');
  }
  if (candidate) {
    candidate.setAttribute('data-wa-theme-footer', '1');
    tagComposeBoxElement(candidate);
  } else {
    tagComposeBoxElement(null);
  }
  composeFooterEl = candidate || null;
  return composeFooterEl;
}

function tagAllStructuralRegions({ force = false } = {}) {
  const sideEl = document.querySelector(SEL.sidebarFull);
  const mainEl = document.querySelector(SEL.main);
  if (force || !navStripEl?.isConnected) {
    tagNavStripElement();
  }
  if (sideEl) {
    if (force || !chatlistHeaderEl?.isConnected) tagChatlistHeaderElement(sideEl);
    if (force || !promoBannerEl?.isConnected) tagPromoBannerElement(sideEl);
  }
  if (mainEl) {
    if (force || !composeFooterEl?.isConnected || !composeBoxEl?.isConnected) {
      tagComposeFooterElement(mainEl);
    }
  }
}

function findLowestCommonAncestor(elA, elB) {
  if (!elA) return elB?.parentElement || elB || null;
  if (!elB) return elA.parentElement || elA;
  const ancestorsA = new Set();
  let cur = elA;
  while (cur) {
    ancestorsA.add(cur);
    cur = cur.parentElement;
  }
  cur = elB;
  while (cur) {
    if (ancestorsA.has(cur)) return cur;
    cur = cur.parentElement;
  }
  return elB.parentElement || elB;
}

function findSidebarWallpaperTarget(sideEl) {
  if (!sideEl) return { container: null, mode: 'exact' };
  const navEl = tagNavStripElement();
  const mainEl = document.querySelector(SEL.main);

  // If navEl exists, mount in the common container of [navEl, sideEl] so ONE seamless
  // wallpaper spans across BOTH the leftmost nav rail AND #side!
  if (navEl && navEl !== sideEl && !sideEl.contains(navEl)) {
    const common = findLowestCommonAncestor(navEl, sideEl);
    if (common && common !== document.body && common !== document.documentElement) {
      const commonRect = common.getBoundingClientRect();
      const sideRect = sideEl.getBoundingClientRect();
      const hasMain = mainEl && common.contains(mainEl);
      if (!hasMain && commonRect.width <= sideRect.width + 130) {
        return { container: common, mode: 'exact' };
      }
      return { container: common, mode: 'bounded' };
    }
  }

  const parent = sideEl.parentElement;
  if (parent && (!mainEl || !parent.contains(mainEl))) {
    const pRect = parent.getBoundingClientRect();
    const sRect = sideEl.getBoundingClientRect();
    if (pRect.width > 0 && sRect.width > 0 && pRect.width <= sRect.width + 120) {
      return { container: parent, mode: 'exact' };
    }
  }

  return { container: sideEl, mode: 'exact' };
}

function syncSidebarMediaGeometry() {
  if (!sidebarOverlay || !sidebarContainerEl) return;
  if (sidebarContainerMode === 'exact') {
    sidebarOverlay.style.left = '0px';
    sidebarOverlay.style.right = '0px';
    sidebarOverlay.style.width = '100%';
    refreshOverlaySmartFill(sidebarOverlay);
    return;
  }
  const sideEl = document.querySelector(SEL.sidebarFull);
  if (!sideEl) return;
  const cRect = sidebarContainerEl.getBoundingClientRect();
  const sRect = sideEl.getBoundingClientRect();
  const nRect = navStripEl?.isConnected ? navStripEl.getBoundingClientRect() : null;
  const leftEdge = nRect ? Math.min(nRect.left, sRect.left) : sRect.left;
  const leftPx = Math.max(0, Math.floor(leftEdge - cRect.left));
  const rightPx = Math.max(leftPx, Math.ceil(sRect.right - leftEdge) + leftPx);
  sidebarOverlay.style.left = `${leftPx}px`;
  sidebarOverlay.style.right = 'auto';
  sidebarOverlay.style.width = `${rightPx - leftPx}px`;
  refreshOverlaySmartFill(sidebarOverlay);
}

function detectCurrentChatName() {
  const explicit = document.querySelector('[data-testid="conversation-info-header-chat-title"]');
  if (explicit) {
    const t = explicit.textContent?.trim();
    if (t) return t;
  }

  const header = document.querySelector('#main header');
  if (!header) return null;

  const spans = header.querySelectorAll('span[dir="auto"], h1, h2');
  for (const sp of spans) {
    const txt = sp.textContent?.trim();
    if (!txt) continue;
    if (NON_TITLE_STATUS_RE.test(txt)) continue;
    return txt;
  }
  return null;
}

// ---------------------------------------------------------------------------
// STORAGE & PRE-WARMING
// ---------------------------------------------------------------------------
async function loadStorage() {
  log('Loading storage');
  await migrateLegacyStorageIfNeeded().catch((e) => warn('Migration check warning:', e));
  const result = await chrome.storage.local.get(['globalSettings', 'chatWallpapers']);
  globalSettings = mergeDefaults(result.globalSettings);
  chatSettings = result.chatWallpapers || {};
}

async function persistChatSettings(chatName, data) {
  chatSettings[chatName] = data;
  await chrome.storage.local.set({ chatWallpapers: chatSettings });
}

async function deleteChatSettings(chatName) {
  const existing = chatSettings[chatName];
  const oldIds = [];
  if (existing?.wallpaperMediaId) oldIds.push(existing.wallpaperMediaId);
  if (Array.isArray(existing?.wallpaperSlides)) {
    for (const sl of existing.wallpaperSlides) {
      if (sl?.mediaId) oldIds.push(sl.mediaId);
    }
  }
  delete chatSettings[chatName];
  await chrome.storage.local.set({ chatWallpapers: chatSettings });
  if (oldIds.length) {
    const refs = collectReferencedMediaIds(globalSettings, chatSettings);
    const unused = oldIds.filter((id) => !refs.has(id));
    for (const id of unused) {
      disposePooledVideo(id);
      urlManager.invalidateKey(id);
    }
    if (unused.length) await deleteMediaKeys(unused);
  }
}

// ---------------------------------------------------------------------------
// VIDEO LIFECYCLE, POOLING & HOVER PRE-WARMING
// ---------------------------------------------------------------------------
function shouldVideosPlay() {
  if (!globalSettings.enabled) return false;
  if (globalSettings.pauseVideoWhenHidden !== false && document.hidden) return false;
  if (globalSettings.pauseVideoWhenUnfocused && !document.hasFocus()) return false;
  return true;
}

function pauseVideoIntentionally(videoEl) {
  if (!videoEl) return;
  clearTimeout(videoEl._waPlayRetryTimer);
  clearTimeout(videoEl._waPauseRecoverTimer);
  videoEl.dataset.waPausedByExt = '1';
  if (!videoEl.paused) videoEl.pause();
}

function safePlayVideo(videoEl, attempt = 0) {
  if (!videoEl || videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
  if (!shouldVideosPlay()) return;

  clearTimeout(videoEl._waPlayRetryTimer);
  delete videoEl.dataset.waPausedByExt;

  const p = videoEl.play();
  if (p && typeof p.catch === 'function') {
    p.catch(() => {
      if (videoEl.dataset.disposed === '1' || !videoEl.isConnected || !shouldVideosPlay()) return;
      if (attempt >= 3) return;
      const delays = [150, 400, 1000];
      videoEl._waPlayRetryTimer = setTimeout(() => {
        safePlayVideo(videoEl, attempt + 1);
      }, delays[attempt] || 1000);
    });
  }
}

let videoWatchdogTimer = null;
function ensureVideoWatchdog() {
  const hasActiveVideo = Boolean(
    bgOverlay?.querySelector('video') || sidebarOverlay?.querySelector('video')
  );
  if (!hasActiveVideo) {
    if (videoWatchdogTimer) {
      clearInterval(videoWatchdogTimer);
      videoWatchdogTimer = null;
    }
    return;
  }
  if (videoWatchdogTimer) return;
  videoWatchdogTimer = setInterval(() => {
    if (!bgOverlay?.querySelector('video') && !sidebarOverlay?.querySelector('video')) {
      clearInterval(videoWatchdogTimer);
      videoWatchdogTimer = null;
      return;
    }
    syncVideoPlaybackState();
  }, 2500);
}

function configureWallpaperVideoElement(v) {
  v.className = 'wa-wp-media';
  v.autoplay = true;
  v.loop = true;
  v.muted = true;
  v.defaultMuted = true;
  v.setAttribute('muted', '');
  v.playsInline = true;
  v.setAttribute('playsinline', '');
  v.disablePictureInPicture = true;
  v.preload = 'auto';
}

function attachVideoHandlers(videoEl, mediaRef, slot) {
  if (videoEl._waHandlersAttached) return;
  videoEl._waHandlersAttached = true;

  const controller = new AbortController();
  const { signal } = controller;
  let retryCount = 0;

  videoEl._waAbort = () => controller.abort();

  videoEl.addEventListener('ended', () => {
    if (videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
    videoEl.currentTime = 0;
    safePlayVideo(videoEl);
  }, { signal });

  videoEl.addEventListener('canplay', () => {
    if (videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
    if (videoEl.paused && shouldVideosPlay()) safePlayVideo(videoEl);
  }, { signal });

  videoEl.addEventListener('stalled', () => {
    if (videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
    if (shouldVideosPlay()) safePlayVideo(videoEl);
  }, { signal });

  // Recover automatically if Chrome or WhatsApp unexpectedly pauses the wallpaper video
  videoEl.addEventListener('pause', () => {
    if (videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
    if (videoEl.dataset.waPausedByExt === '1') return;
    if (!shouldVideosPlay()) return;
    clearTimeout(videoEl._waPauseRecoverTimer);
    videoEl._waPauseRecoverTimer = setTimeout(() => {
      if (videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
      if (videoEl.paused && shouldVideosPlay()) {
        safePlayVideo(videoEl);
      }
    }, 80);
  }, { signal });

  videoEl.addEventListener('error', () => {
    if (videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
    if (retryCount >= 2) {
      warn(`Video permanently failed after retries (slot: ${slot})`);
      return;
    }
    retryCount += 1;
    const delay = retryCount * 1000;
    setTimeout(async () => {
      if (videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
      try {
        const key = getMediaKey(mediaRef);
        urlManager.invalidateKey(key);
        const media = await urlManager.resolveMedia(slot, mediaRef);
        if (!media?.url || videoEl.dataset.disposed === '1' || !videoEl.isConnected) return;
        videoEl.src = media.url;
        videoEl.load();
        safePlayVideo(videoEl);
      } catch (e) {
        warn(`Video retry ${retryCount} failed (slot: ${slot}):`, e);
      }
    }, delay);
  }, { signal });
}

function disposeVideoElement(videoEl) {
  if (!videoEl) return;
  videoEl.dataset.disposed = '1';
  clearTimeout(videoEl._waPlayRetryTimer);
  clearTimeout(videoEl._waPauseRecoverTimer);
  videoEl._waAbort?.();
  pauseVideoIntentionally(videoEl);
  videoEl.removeAttribute('src');
  videoEl.load();
}

function disposePooledVideo(mediaKey) {
  if (!mediaKey) return;
  const v = videoPool.get(mediaKey);
  if (v) {
    videoPool.delete(mediaKey);
    disposeVideoElement(v);
  }
}

function clearVideoPool() {
  for (const v of videoPool.values()) {
    disposeVideoElement(v);
  }
  videoPool.clear();
}

function parkVideoInPool(mediaKey, videoEl) {
  if (!videoEl || videoEl.dataset.disposed === '1') return;
  if (!mediaKey) {
    disposeVideoElement(videoEl);
    return;
  }
  pauseVideoIntentionally(videoEl);
  if (videoEl.parentNode) videoEl.parentNode.removeChild(videoEl);

  if (videoPool.has(mediaKey)) {
    const existing = videoPool.get(mediaKey);
    if (existing !== videoEl) disposeVideoElement(existing);
    videoPool.delete(mediaKey);
  }
  videoPool.set(mediaKey, videoEl);

  while (videoPool.size > MAX_VIDEO_POOL) {
    const oldestKey = videoPool.keys().next().value;
    if (oldestKey === mediaKey) break;
    disposePooledVideo(oldestKey);
  }
}

function takeOrCreateVideo(mediaKey, objectUrl, mediaRef, slot) {
  let v = mediaKey ? videoPool.get(mediaKey) : null;
  if (v && v.dataset.disposed !== '1') {
    videoPool.delete(mediaKey);
    delete v.dataset.waPausedByExt;
    return { video: v, fromPool: true };
  }

  v = document.createElement('video');
  configureWallpaperVideoElement(v);
  v.src = objectUrl;
  attachVideoHandlers(v, mediaRef, slot);
  return { video: v, fromPool: false };
}

async function prewarmMediaRef(mediaRef, { warmVideoElement = false } = {}) {
  if (!globalSettings.enabled || !mediaRef) return;
  const key = getMediaKey(mediaRef);
  if (!key) return;
  const entry = await urlManager.resolveMedia(null, mediaRef).catch(() => null);
  if (!entry?.url) return;

  if (warmVideoElement && mediaRef.type === 'video' && !videoPool.has(key) && activeChatWpState.mediaKey !== key) {
    const v = document.createElement('video');
    configureWallpaperVideoElement(v);
    v.autoplay = false;
    v.src = entry.url;
    attachVideoHandlers(v, mediaRef, 'chat');
    v.load();
    parkVideoInPool(key, v);
  }
}

function scheduleIdlePrewarm() {
  const run = async () => {
    if (!globalSettings.enabled) return;
    if (globalSettings.globalWallpaper) {
      await prewarmMediaRef(globalSettings.globalWallpaper, { warmVideoElement: false });
    }
    const entries = Object.values(chatSettings)
      .filter((cs) => cs?.wallpaperMediaId)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, 4);

    for (const cs of entries) {
      await prewarmMediaRef(
        { mediaId: cs.wallpaperMediaId, type: cs.wallpaperType },
        { warmVideoElement: cs.wallpaperType === 'video' }
      );
    }
  };

  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(() => { run(); }, { timeout: 1500 });
  } else {
    setTimeout(run, 600);
  }
}

function setupHoverPrewarm() {
  if (document.documentElement.dataset.waHoverPrewarm === '1') return;
  document.documentElement.dataset.waHoverPrewarm = '1';

  const warmCard = (e) => {
    if (!globalSettings.enabled) return;
    const card = e.target?.closest?.(SEL.chatListItem);
    if (!card || card === lastWarmedCard) return;
    lastWarmedCard = card;
    const titleNode = card.querySelector('span[title], [dir="auto"]');
    const name = titleNode?.getAttribute?.('title')?.trim() || titleNode?.textContent?.trim();
    if (!name || name === currentChatName) return;
    const cs = chatSettings[name];
    if (cs?.wallpaperMediaId && cs.wallpaperType) {
      prewarmMediaRef(
        { mediaId: cs.wallpaperMediaId, type: cs.wallpaperType },
        { warmVideoElement: cs.wallpaperType === 'video' }
      );
    }
  };

  document.addEventListener('pointerdown', warmCard, { capture: true, passive: true });
  document.addEventListener('pointerenter', warmCard, { capture: true, passive: true });
}

function syncVideoPlaybackState() {
  const playAllowed = shouldVideosPlay();

  for (const overlay of [bgOverlay, sidebarOverlay]) {
    const v = overlay?.querySelector('video');
    if (!v || v.dataset.disposed === '1' || !v.isConnected) continue;
    if (!playAllowed) {
      pauseVideoIntentionally(v);
    } else if (v.paused) {
      safePlayVideo(v);
    }
  }
  ensureVideoWatchdog();
}

let lastActivitySync = 0;
function onUserActivityCheckVideo() {
  const now = Date.now();
  if (now - lastActivitySync < 500) return;
  lastActivitySync = now;
  syncVideoPlaybackState();
}

function syncSlideshowPlaybackState() {
  chatSlideshowCtrl?.syncVisibility();
  sidebarSlideshowCtrl?.syncVisibility();
}

document.addEventListener('visibilitychange', () => {
  syncVideoPlaybackState();
  syncAtmosphere();
  syncSlideshowPlaybackState();
  if (!document.hidden && (pendingBubbles.size > 0 || pendingAllBubbles)) {
    flushRenderQueue();
  }
});
window.addEventListener('focus', () => { syncVideoPlaybackState(); syncAtmosphere(); syncSlideshowPlaybackState(); });
window.addEventListener('blur', () => { syncVideoPlaybackState(); syncAtmosphere(); syncSlideshowPlaybackState(); });
document.addEventListener('pointerdown', onUserActivityCheckVideo, { capture: true, passive: true });
document.addEventListener('keydown', onUserActivityCheckVideo, { capture: true, passive: true });

// ---------------------------------------------------------------------------
// GLOBAL CSS ENGINE (WDS TOKEN OVERRIDES + FLOATING GLASS + ANIMATIONS)
// ---------------------------------------------------------------------------
function updateRootCssVariables(s) {
  const rootStyle = document.documentElement.style;
  if (!s.enabled) {
    const vars = [
      '--wat-conv-header-bg', '--wat-conv-header-blur',
      '--wat-footer-bg', '--wat-footer-blur',
      '--wat-compose-box-bg', '--wat-compose-box-blur',
      '--wat-chatlist-header-bg', '--wat-chatlist-header-blur',
      '--wat-nav-bg', '--wat-nav-blur',
      '--wat-card-bg', '--wat-card-blur',
    ];
    for (const v of vars) rootStyle.removeProperty(v);
    return;
  }

  const perf = !!s.performanceMode;

  const convAlpha = clamp(s.convHeaderOpacity ?? 100, 0, 100) / 100;
  const convBlur = perf ? 0 : clamp(s.convHeaderBlur ?? 0, 0, 30);
  rootStyle.setProperty('--wat-conv-header-bg', hexToRgba(s.headerColor || '#202c33', convAlpha));
  rootStyle.setProperty('--wat-conv-header-blur', convBlur > 0 ? `blur(${convBlur}px) saturate(1.4)` : 'none');

  const footAlpha = clamp(s.composeFooterOpacity ?? 100, 0, 100) / 100;
  const footBlur = perf ? 0 : clamp(s.composeFooterBlur ?? 0, 0, 30);
  rootStyle.setProperty('--wat-footer-bg', hexToRgba(s.composeFooterColor || '#202c33', footAlpha));
  rootStyle.setProperty('--wat-footer-blur', footBlur > 0 ? `blur(${footBlur}px) saturate(1.4)` : 'none');

  const boxAlpha = clamp(s.composeBoxOpacity ?? 100, 0, 100) / 100;
  const boxBlur = perf ? 0 : clamp(s.composeBoxBlur ?? 0, 0, 30);
  rootStyle.setProperty('--wat-compose-box-bg', hexToRgba(s.composeBoxColor || '#242626', boxAlpha));
  rootStyle.setProperty('--wat-compose-box-blur', boxBlur > 0 ? `blur(${boxBlur}px) saturate(1.4)` : 'none');

  const clAlpha = clamp(s.chatlistHeaderOpacity ?? 100, 0, 100) / 100;
  const clBlur = perf ? 0 : clamp(s.chatlistHeaderBlur ?? 0, 0, 30);
  rootStyle.setProperty('--wat-chatlist-header-bg', hexToRgba(s.chatlistHeaderColor || '#202c33', clAlpha));
  rootStyle.setProperty('--wat-chatlist-header-blur', clBlur > 0 ? `blur(${clBlur}px) saturate(1.4)` : 'none');

  const navAlpha = clamp(s.navStripOpacity ?? 100, 0, 100) / 100;
  const navBlur = perf ? 0 : clamp(s.navStripBlur ?? 0, 0, 30);
  rootStyle.setProperty('--wat-nav-bg', hexToRgba(s.navStripColor || '#202c33', navAlpha));
  rootStyle.setProperty('--wat-nav-blur', navBlur > 0 ? `blur(${navBlur}px) saturate(1.4)` : 'none');

  const cardAlpha = clamp(s.chatCardOpacity ?? 100, 0, 100) / 100;
  const cardBlur = (!perf && s.chatCardBlur) ? clamp(s.chatCardBlurIntensity ?? 4, 0, 24) : 0;
  rootStyle.setProperty('--wat-card-bg', hexToRgba(s.chatCardBgColor || '#1d1f1f', cardAlpha));
  rootStyle.setProperty('--wat-card-blur', cardBlur > 0 ? `blur(${cardBlur}px)` : 'none');
}

function applyGlobalCSS() {
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'wa-theme-global-style';
    (document.head || document.documentElement).appendChild(styleEl);
  }

  const s = globalSettings;
  updateRootCssVariables(s);

  if (!s.enabled) {
    if (lastGlobalCssText !== '') {
      styleEl.textContent = '';
      lastGlobalCssText = '';
    }
    return;
  }

  tagAllStructuralRegions();

  const parts = ['/* WA Themes v2 */'];
  const animOn = Boolean(s.chatAnimations !== false && !s.performanceMode);

  if (animOn) {
    parts.push(`
      @keyframes waThemeChatEnter {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes waBubbleSend {
        0%   { opacity: 0; transform: translateY(16px) scale(0.94); }
        65%  { opacity: 1; transform: translateY(-2px) scale(1.012); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes waBubbleReceive {
        0%   { opacity: 0; transform: translateX(-14px) translateY(6px) scale(0.97); }
        100% { opacity: 1; transform: translateX(0) translateY(0) scale(1); }
      }
      @keyframes waThemeWpFade {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      @keyframes waSendPulse {
        0%   { box-shadow: 0 0 0 0 rgba(0, 217, 171, 0.5), 0 4px 20px rgba(0, 0, 0, 0.22); }
        100% { box-shadow: 0 0 0 12px rgba(0, 217, 171, 0), 0 4px 20px rgba(0, 0, 0, 0.22); }
      }
      @keyframes waTypingBounce {
        0%, 80%, 100% { background-position: 0px 5px, 8px 5px, 16px 5px; opacity: 0.6; }
        20% { background-position: 0px 1px, 8px 5px, 16px 5px; opacity: 1; }
        40% { background-position: 0px 5px, 8px 1px, 16px 5px; opacity: 1; }
        60% { background-position: 0px 5px, 8px 5px, 16px 1px; opacity: 1; }
      }
      @media (prefers-reduced-motion: reduce) {
        .wa-chat-entering, [data-wa-pop], #wa-theme-bg-overlay, .wa-compose-send-pulse, [data-wa-typing="1"]::after {
          animation: none !important;
        }
      }
      #wa-theme-bg-overlay {
        animation: waThemeWpFade 0.22s ease;
      }
      .wa-chat-entering {
        animation: waThemeChatEnter 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      [data-wa-pop="out"] {
        animation: waBubbleSend 0.28s cubic-bezier(0.16, 1, 0.3, 1);
      }
      [data-wa-pop="in"] {
        animation: waBubbleReceive 0.25s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .wa-compose-send-pulse {
        animation: waSendPulse 0.36s cubic-bezier(0.16, 1, 0.3, 1) !important;
      }
      [data-wa-typing="1"] {
        color: #38bdf8 !important;
        font-weight: 500 !important;
        display: inline-flex !important;
        align-items: center !important;
      }
      [data-wa-typing="1"]::after {
        content: "";
        display: inline-block;
        width: 22px;
        height: 10px;
        margin-left: 6px;
        flex-shrink: 0;
        background-image:
          radial-gradient(circle, #00d9ab 2.1px, transparent 2.7px),
          radial-gradient(circle, #38bdf8 2.1px, transparent 2.7px),
          radial-gradient(circle, #00d9ab 2.1px, transparent 2.7px);
        background-size: 6px 10px;
        background-repeat: no-repeat;
        background-position: 0px 5px, 8px 5px, 16px 5px;
        animation: waTypingBounce 1.15s infinite ease-in-out;
      }
    `);
  }

  if (s.fontFamily && /^[a-zA-Z0-9\s,'"-]+$/.test(s.fontFamily)) {
    parts.push(`
      ${SEL.chatPanel} .copyable-text,
      ${SEL.chatPanel} span[dir="ltr"],
      ${SEL.chatPanel} span[dir="auto"] {
        font-family: ${s.fontFamily} !important;
      }
    `);
  }

  const fontSizeNum = Number(s.fontSize);
  if (fontSizeNum && fontSizeNum !== 14) {
    parts.push(`
      ${SEL.chatPanel} .copyable-text {
        font-size: ${clamp(fontSizeNum, 10, 24)}px !important;
        line-height: 1.4 !important;
      }
    `);
  }

  // Conversation Header (override WDS wash tokens inside header so opacity 0..100 works cleanly)
  parts.push(`
    ${SEL.header} {
      --WDS-surface-default: transparent !important;
      --WDS-background-wash-plain: transparent !important;
      --WDS-background-wash-inset: transparent !important;
      background-color: var(--wat-conv-header-bg) !important;
      backdrop-filter: var(--wat-conv-header-blur) !important;
      -webkit-backdrop-filter: var(--wat-conv-header-blur) !important;
      ${(s.convHeaderOpacity ?? 100) < 98 ? 'border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;' : ''}
    }
    ${SEL.header} div:not([role="button"]):not([role="menu"]) {
      background-color: transparent !important;
      background-image: none !important;
    }
  `);

  // Compose Footer ("Type a message" tray + single clean translucent typing capsule)
  const footOpacity = s.composeFooterOpacity ?? 100;
  const boxOpacity = s.composeBoxOpacity ?? 100;
  const boxBlur = s.composeBoxBlur ?? 0;
  parts.push(`
    ${SEL.composeFooter} {
      --WDS-systems-chat-surface-tray: transparent !important;
      --WDS-systems-chat-surface-composer: transparent !important;
      --WDS-surface-default: transparent !important;
      --WDS-background-wash-plain: transparent !important;
      --WDS-background-wash-inset: transparent !important;
      --WDS-lines-outline-deemphasized: transparent !important;
      --WDS-lines-outline-default: transparent !important;
      --WDS-lines-divider: transparent !important;
      background-color: var(--wat-footer-bg) !important;
      backdrop-filter: var(--wat-footer-blur) !important;
      -webkit-backdrop-filter: var(--wat-footer-blur) !important;
      ${footOpacity < 98 && footOpacity > 0 ? 'border-top: 1px solid rgba(255, 255, 255, 0.08) !important;' : ''}
    }
    ${SEL.composeFooter} > div,
    ${SEL.composeFooter} > div > div:not([data-wa-theme-compose-box="1"]):not(.xk7ee7b) {
      background-color: transparent !important;
      background-image: none !important;
      border: none !important;
      box-shadow: none !important;
      outline: none !important;
    }
    ${SEL.composeBox} {
      --WDS-systems-chat-surface-composer: transparent !important;
      --WDS-lines-outline-deemphasized: transparent !important;
      --WDS-lines-outline-default: transparent !important;
      background-color: var(--wat-compose-box-bg) !important;
      backdrop-filter: var(--wat-compose-box-blur) !important;
      -webkit-backdrop-filter: var(--wat-compose-box-blur) !important;
      transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
      ${boxOpacity < 98 || boxBlur > 0 ? `
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        border-radius: 24px !important;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.22) !important;
      ` : ''}
    }
    ${SEL.composeBox} div:not([role="button"]):not(button),
    ${SEL.composeBox} [contenteditable="true"],
    ${SEL.composeBox} [role="textbox"],
    ${SEL.composeBox} [data-testid="compose-box"]:not([data-wa-theme-compose-box="1"]) {
      background-color: transparent !important;
      border: none !important;
      box-shadow: none !important;
      outline: 0 none transparent !important;
    }
    ${SEL.composeBox}:focus-within {
      border-color: rgba(0, 217, 171, 0.56) !important;
      box-shadow: 0 0 0 1px rgba(0, 217, 171, 0.22), 0 6px 24px rgba(0, 0, 0, 0.28) !important;
    }
  `);

  // Left Nav Strip (override WDS nav-bar surface token .xdwp13e + wrappers)
  parts.push(`
    ${SEL.navStrip} {
      --WDS-components-surface-nav-bar: transparent !important;
      --navbar-background: transparent !important;
      --WDS-surface-default: transparent !important;
      --WDS-background-wash-plain: transparent !important;
      --WDS-background-wash-inset: transparent !important;
      background-color: var(--wat-nav-bg) !important;
      backdrop-filter: var(--wat-nav-blur) !important;
      -webkit-backdrop-filter: var(--wat-nav-blur) !important;
      ${(s.navStripOpacity ?? 100) < 98 ? 'border-right: 1px solid rgba(255, 255, 255, 0.08) !important;' : ''}
    }
    ${SEL.navStrip} > div,
    ${SEL.navStrip} > div > div,
    ${SEL.navStrip} > header,
    ${SEL.navStrip} .xdwp13e {
      --WDS-components-surface-nav-bar: transparent !important;
      --navbar-background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
    }
    ${SEL.navStrip} button,
    ${SEL.navStrip} [role="button"] {
      transition: transform 0.14s ease, background-color 0.16s ease, box-shadow 0.16s ease;
    }
    ${SEL.navStrip} [aria-selected="true"],
    ${SEL.navStrip} [aria-pressed="true"] {
      background-color: rgba(255, 255, 255, 0.12) !important;
      box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12);
    }
    ${SEL.navStrip} button:hover,
    ${SEL.navStrip} [role="button"]:hover {
      background-color: rgba(255, 255, 255, 0.09) !important;
      transform: scale(1.06);
    }
    ${SEL.navStrip} button:active,
    ${SEL.navStrip} [role="button"]:active {
      transform: scale(0.92);
    }
  `);

  // Chatlist Header ("WhatsApp" top bar)
  parts.push(`
    ${SEL.chatlistHeader} {
      --WDS-surface-default: transparent !important;
      --WDS-background-wash-plain: transparent !important;
      --WDS-background-wash-inset: transparent !important;
      background-color: var(--wat-chatlist-header-bg) !important;
      backdrop-filter: var(--wat-chatlist-header-blur) !important;
      -webkit-backdrop-filter: var(--wat-chatlist-header-blur) !important;
    }
    ${SEL.chatlistHeader} div:not([role="button"]):not([role="menu"]) {
      background-color: transparent !important;
      background-image: none !important;
    }
  `);

  // Sidebar solid color fallback when no sidebar wallpaper is set
  if (s.sidebarColor && !s.sidebarWallpaper) {
    const sbCol = normalizeHex(s.sidebarColor, '#111b21');
    parts.push(`
      ${SEL.sidebarFull}, ${SEL.leftPanel} {
        --WDS-surface-default: ${sbCol} !important;
        --WDS-background-wash-plain: ${sbCol} !important;
        --WDS-background-wash-inset: ${sbCol} !important;
        background-color: ${sbCol} !important;
      }
    `);
  }

  // Scroll-locked DOM weather caps (GPU compositor moves them pixel-for-pixel with bubbles/cards!)
  parts.push(`
    @keyframes waRainSheenSlide {
      0%   { background-position: -120px 0; }
      100% { background-position: 260px 0; }
    }
    @keyframes waHangDripGrow {
      0%   { transform: translateX(-50%) scale(0.35); opacity: 0.4; }
      70%  { transform: translateX(-50%) scale(1.0); opacity: 0.96; }
      100% { transform: translateX(-50%) scale(1.12, 1.38); opacity: 0.98; }
    }
    .wa-wp-media,
    .wa-wp-poster {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      min-width: 100% !important;
      min-height: 100% !important;
      max-width: none !important;
      max-height: none !important;
      pointer-events: none !important;
      transform-origin: center center !important;
    }
    img.wa-wp-media,
    video.wa-wp-media,
    .wa-wp-slide-layer {
      object-fit: cover !important;
      object-position: center center !important;
    }
    div.wa-wp-media,
    div.wa-wp-poster {
      background-size: cover !important;
      background-position: center center !important;
      background-repeat: no-repeat !important;
    }
    .wa-wp-slide-layer {
      will-change: opacity;
    }
    .wa-weather-cap {
      position: absolute !important;
      left: 0 !important;
      right: 0 !important;
      pointer-events: none !important;
      z-index: 3 !important;
      overflow: visible !important;
    }
    .wa-weather-cap[data-wa-cap="snow"] {
      bottom: calc(100% - 2px) !important;
      height: 12px !important;
      transform-origin: center bottom !important;
      will-change: transform;
    }
    .wa-weather-cap[data-wa-cap="snow"].wa-cap-inset {
      bottom: auto !important;
      top: 0 !important;
      transform-origin: center top !important;
    }
    .wa-weather-cap[data-wa-cap="sakura"] {
      bottom: calc(100% - 4px) !important;
      height: 14px !important;
      transform-origin: center bottom !important;
      will-change: transform;
    }
    .wa-weather-cap[data-wa-cap="sakura"].wa-cap-inset {
      bottom: auto !important;
      top: 0 !important;
      transform-origin: center top !important;
    }
    .wa-weather-cap[data-wa-cap="sakura"] svg,
    .wa-weather-cap[data-wa-cap="snow"] svg {
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      overflow: visible !important;
    }
    .wa-weather-cap[data-wa-cap="rain"] {
      top: 0 !important;
      height: 2px !important;
      border-radius: inherit !important;
      background-image: linear-gradient(
        90deg,
        rgba(186, 230, 253, 0.10) 0%,
        rgba(186, 230, 253, 0.18) 38%,
        rgba(224, 242, 254, 0.62) 50%,
        rgba(186, 230, 253, 0.18) 62%,
        rgba(186, 230, 253, 0.10) 100%
      ) !important;
      background-size: 240px 100% !important;
      animation: waRainSheenSlide 4.2s linear infinite !important;
    }
    .wa-weather-hang-drip {
      position: absolute !important;
      bottom: -5px !important;
      width: 4.5px !important;
      height: 6.5px !important;
      border-radius: 50% 50% 55% 55% / 70% 70% 40% 40% !important;
      pointer-events: none !important;
      z-index: 4 !important;
      transform-origin: top center !important;
      animation: waHangDripGrow 0.48s ease-in forwards !important;
    }
    .wa-weather-hang-drip[data-fx="snow"] {
      background: radial-gradient(circle at 35% 65%, #fff, rgba(222, 238, 255, 0.92));
      box-shadow: 0 1px 3px rgba(186, 230, 253, 0.45);
    }
    .wa-weather-hang-drip[data-fx="rain"] {
      background: radial-gradient(circle at 35% 65%, rgba(255, 255, 255, 0.92), rgba(186, 230, 253, 0.85));
      box-shadow: 0 1px 3px rgba(125, 211, 252, 0.4);
    }
    .wa-weather-hang-drip[data-fx="sakura"] {
      width: 7px !important;
      height: 5.5px !important;
      border-radius: 75% 15% 75% 45% !important;
      background: linear-gradient(135deg, #fff1f5 0%, #fbcfe8 48%, #f472b6 100%);
      box-shadow: 0 1px 4px rgba(244, 114, 182, 0.45);
    }
  `);

  // Optional hide "Get WhatsApp for Windows" banner & clear elevated surface tokens on it
  if (s.hideGetAppBanner) {
    parts.push(`
      [data-wa-theme-promo="1"] {
        display: none !important;
      }
    `);
  } else {
    parts.push(`
      [data-wa-theme-promo="1"],
      [data-wa-theme-promo="1"] > div,
      [data-wa-theme-promo="1"] > div > div {
        --WDS-surface-default: transparent !important;
        --WDS-surface-elevated-default: transparent !important;
        --WDS-surface-elevated-emphasized: transparent !important;
      }
    `);
  }

  // Chat Cards (single clean floating glass card without nested borders or dividers)
  const isFloating = Boolean(s.floatingCards);
  const hasGlassRim = Boolean(s.glassRim !== false);
  const cardTranslucent = (s.chatCardOpacity ?? 100) < 98;
  parts.push(`
    ${isFloating || cardTranslucent ? `
      #pane-side {
        --WDS-lines-divider: transparent !important;
        --WDS-lines-outline-deemphasized: transparent !important;
        --WDS-lines-outline-default: transparent !important;
      }
    ` : ''}
    ${SEL.chatListItem} {
      --WDS-lines-divider: transparent !important;
      --WDS-lines-outline-deemphasized: transparent !important;
      --WDS-lines-outline-default: transparent !important;
      background-color: var(--wat-card-bg) !important;
      backdrop-filter: var(--wat-card-blur) !important;
      -webkit-backdrop-filter: var(--wat-card-blur) !important;
      transition: transform 0.14s ease, filter 0.14s ease, background-color 0.14s ease, border-color 0.14s ease;
      ${isFloating ? `
        border-radius: 10px !important;
        margin: 4px 8px !important;
        width: calc(100% - 16px) !important;
      ` : ''}
      ${hasGlassRim && cardTranslucent ? `
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
      ` : ''}
    }
    /* Never let inner row/listitem/cell wrappers draw a second card margin or border */
    ${SEL.chatListItem} [data-testid="cell-frame-container"],
    ${SEL.chatListItem} [role="listitem"],
    ${SEL.chatListItem} [role="row"],
    ${SEL.chatListItem} [role="gridcell"] {
      margin: 0 !important;
      width: 100% !important;
      border: none !important;
      border-radius: 0 !important;
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      box-shadow: none !important;
      outline: none !important;
    }
    ${SEL.chatListItem} > div,
    ${SEL.chatListItem} > div > div {
      background-color: transparent !important;
      border: none !important;
      box-shadow: none !important;
      outline: none !important;
    }
    ${SEL.chatListItem}:hover {
      filter: brightness(1.09);
      ${animOn ? 'transform: translateX(2px);' : ''}
    }
    ${SEL.chatListItem}:active {
      ${animOn ? 'transform: scale(0.988);' : ''}
    }
    ${SEL.chatListItem}[aria-selected="true"] {
      box-shadow: inset 3px 0 0 #00d9ab${hasGlassRim ? ', inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 14px rgba(0, 0, 0, 0.24)' : ''};
    }
  `);

  // Glass Rim (optical top specular sheen), WCAG Auto-Contrast Text/Meta/Icons, and Translucent Bubble Tails
  if (hasGlassRim) {
    parts.push(`
      [data-wa-theme-bg="1"][data-wa-translucent-surface="1"] {
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 6px 22px rgba(0, 0, 0, 0.22) !important;
      }
    `);
  }

  parts.push(`
    [data-wa-contrast="dark"],
    [data-wa-contrast="dark"] .copyable-text,
    [data-wa-contrast="dark"] .copyable-text *,
    [data-wa-contrast="dark"] span[dir="ltr"],
    [data-wa-contrast="dark"] span[dir="auto"] {
      color: #111b21 !important;
      text-shadow: none !important;
    }
    [data-wa-contrast="dark"] [data-testid="msg-meta"],
    [data-wa-contrast="dark"] [data-testid="msg-meta"] span,
    [data-wa-contrast="dark"] [data-testid="msg-meta"] svg,
    [data-wa-contrast="dark"] [data-icon*="check"],
    [data-wa-contrast="dark"] [data-icon*="msg-time"] {
      color: rgba(17, 27, 33, 0.72) !important;
      fill: rgba(17, 27, 33, 0.72) !important;
    }
    [data-wa-contrast="shadow"] .copyable-text,
    [data-wa-contrast="shadow"] span[dir="ltr"],
    [data-wa-contrast="shadow"] span[dir="auto"] {
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.56) !important;
    }
  `);

  if (s.hideTranslucentTails !== false) {
    parts.push(`
      [data-wa-translucent="1"] [data-testid="tail-out"],
      [data-wa-translucent="1"] [data-testid="tail-in"],
      [data-wa-translucent="1"] [data-icon="tail-out"],
      [data-wa-translucent="1"] [data-icon="tail-in"] {
        opacity: 0 !important;
      }
    `);
  }

  // Antigravity Zen UI: slim translucent scrollbars, airy bubble radii, frosted quotes & chips
  if (s.zenUiMode) {
    parts.push(`
      #pane-side::-webkit-scrollbar,
      ${SEL.chatPanel}::-webkit-scrollbar {
        width: 5px !important;
      }
      #pane-side::-webkit-scrollbar-track,
      ${SEL.chatPanel}::-webkit-scrollbar-track {
        background: transparent !important;
      }
      #pane-side::-webkit-scrollbar-thumb,
      ${SEL.chatPanel}::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.16) !important;
        border-radius: 99px !important;
      }
      #pane-side::-webkit-scrollbar-thumb:hover,
      ${SEL.chatPanel}::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.28) !important;
      }
      [data-wa-theme-bg="1"] {
        border-radius: 16px !important;
        transition: filter 0.15s ease, transform 0.15s ease;
      }
      [data-wa-theme-bg="1"]:hover {
        filter: brightness(1.04);
      }
      #main [data-testid="quoted-message"],
      #main .quoted-mention {
        border-radius: 9px !important;
        overflow: hidden !important;
      }
      #main {
        --WDS-systems-bubble-surface-overlay: rgba(8, 12, 18, 0.28) !important;
        --WDS-systems-bubble-outline: transparent !important;
        --WDS-lines-divider: rgba(255, 255, 255, 0.06) !important;
      }
      #side {
        --WDS-lines-divider: rgba(255, 255, 255, 0.06) !important;
        --WDS-lines-outline-deemphasized: rgba(255, 255, 255, 0.10) !important;
      }
      #side [role="tablist"] button,
      #side [role="tab"],
      #side .filter-pill {
        backdrop-filter: blur(8px) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
    `);
  }

  const nextCss = parts.join('\n');
  if (nextCss !== lastGlobalCssText) {
    styleEl.textContent = nextCss;
    lastGlobalCssText = nextCss;
  }
}

// ---------------------------------------------------------------------------
// BUBBLE COLOUR ENGINE (BATCHED READ-THEN-WRITE + AUTO CONTRAST)
// ---------------------------------------------------------------------------
function resolvedBubbleSettings(isOut) {
  const cs = currentChatName ? chatSettings[currentChatName] : null;
  const gs = globalSettings;

  const useOverride = isOut ? !!cs?.overrideOutBubble : !!cs?.overrideInBubble;
  const colour = useOverride
    ? (isOut ? cs?.outBubbleColor : cs?.inBubbleColor) ?? (isOut ? gs.outBubbleColor : gs.inBubbleColor)
    : (isOut ? gs.outBubbleColor : gs.inBubbleColor);
  const opacity = clamp(
    useOverride
      ? (isOut ? cs?.outBubbleOpacity : cs?.inBubbleOpacity) ?? (isOut ? gs.outBubbleOpacity : gs.inBubbleOpacity) ?? 100
      : (isOut ? gs.outBubbleOpacity : gs.inBubbleOpacity) ?? 100,
    0,
    100
  );
  const rawBlur = useOverride
    ? (isOut ? cs?.blurOutBubble : cs?.blurInBubble) ?? (isOut ? gs.blurOutBubble : gs.blurInBubble) ?? false
    : (isOut ? gs.blurOutBubble : gs.blurInBubble) ?? false;
  const rawBlurPx = clamp(cs?.bubbleBlurIntensity ?? gs.blurIntensity ?? 8, 0, 30);
  const blurPx = gs.performanceMode ? 0 : rawBlurPx;
  const doBlur = Boolean(rawBlur && blurPx > 0);

  let contrastMode = '';
  if (gs.autoTextContrast !== false && colour) {
    const backdrop = (gs.chatBgTintOpacity ?? 0) > 0 ? (gs.chatBgTintColor || '#101820') : '#101820';
    contrastMode = computeContrastMode(colour, opacity, backdrop);
  }

  return { colour, opacity, doBlur, blurPx, contrastMode };
}

function canonicalBubbleEl(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return null;
  if (el.classList.contains('message-out') || el.classList.contains('message-in')) return el;
  const outer = el.closest?.('.message-out, .message-in');
  if (outer) return outer;
  if (el.matches?.('div[data-testid="msg-container"]')) return el;
  return el.closest?.('div[data-testid="msg-container"]') || null;
}

function detectBubbleDirectionNoLayout(bubbleEl) {
  if (bubbleEl.classList.contains('message-out')) return 'out';
  if (bubbleEl.classList.contains('message-in')) return 'in';

  const root = bubbleEl.matches('[data-testid="msg-container"]')
    ? bubbleEl
    : bubbleEl.closest('[data-testid="msg-container"]') || bubbleEl;

  if (root.querySelector('[data-testid="tail-out"], [data-icon="tail-out"], [data-icon="msg-check"], [data-icon="msg-dblcheck"], [data-icon="msg-time"]')) {
    return 'out';
  }
  if (root.querySelector('[data-testid="tail-in"], [data-icon="tail-in"]')) {
    return 'in';
  }
  return null;
}

function detectBubbleDirectionGeometry(bubbleEl, panelCenterX) {
  if (!panelCenterX) return 'unknown';
  const rect = bubbleEl.getBoundingClientRect();
  if (rect.width <= 0) return 'unknown';
  return (rect.left + rect.width / 2) >= panelCenterX ? 'out' : 'in';
}

function findBubbleBgEl(bubbleEl) {
  const cached = bubbleBgCache.get(bubbleEl);
  if (cached && cached.isConnected) return cached;

  for (const sel of BUBBLE_BG_SELECTORS) {
    const el = bubbleEl.querySelector(sel);
    if (el) {
      bubbleBgCache.set(bubbleEl, el);
      return el;
    }
  }

  const textNode = bubbleEl.querySelector('.copyable-text, [data-pre-plain-text]');
  if (textNode) {
    let cur = textNode.parentElement;
    while (cur && cur !== bubbleEl) {
      const bg = getComputedStyle(cur).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        bubbleBgCache.set(bubbleEl, cur);
        return cur;
      }
      cur = cur.parentElement;
    }
  }

  const fallbackSelectors = ['div[role="row"]', 'div[role="gridcell"]', 'div'];
  for (const sel of fallbackSelectors) {
    const el = bubbleEl.querySelector(sel);
    if (!el) continue;
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      bubbleBgCache.set(bubbleEl, el);
      return el;
    }
  }

  return null;
}

function clearAllStampedStyles() {
  for (const bgEl of stampedBgElements) {
    if (!bgEl.isConnected) continue;
    removeStyleIfPresent(bgEl, 'background-color');
    removeStyleIfPresent(bgEl, 'backdrop-filter');
    removeStyleIfPresent(bgEl, '-webkit-backdrop-filter');
    delete bgEl.dataset.waThemeBg;
    delete bgEl.dataset.waExpectedBg;
    delete bgEl.dataset.waTranslucentSurface;
    delete bgEl.dataset.waContrast;
  }
  stampedBgElements.clear();

  document.querySelectorAll('[data-wa-translucent="1"], [data-wa-pop], [data-wa-typing="1"]').forEach((el) => {
    delete el.dataset.waTranslucent;
    delete el.dataset.waPop;
    delete el.dataset.waTyping;
  });
  document.querySelectorAll('[data-wa-theme-compose-box="1"]').forEach((el) => {
    el.removeAttribute('data-wa-theme-compose-box');
    el.classList.remove('wa-compose-send-pulse');
  });
  composeBoxEl = null;
}

function scheduleRenderFlush() {
  if (document.hidden) {
    if (rafHandle !== null) {
      cancelAnimationFrame(rafHandle);
      rafHandle = null;
      rafScheduled = false;
    }
    if (rafScheduled) return;
    rafScheduled = true;
    flushTimer = setTimeout(flushRenderQueue, 16);
    return;
  }
  if (rafScheduled) return;
  rafScheduled = true;
  rafHandle = requestAnimationFrame(flushRenderQueue);
}

function queueAllVisibleBubbles() {
  pendingAllBubbles = true;
  scheduleRenderFlush();
}

function flushRenderQueue() {
  rafScheduled = false;
  rafHandle = null;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  const t0 = performance.now();

  const shouldSyncTyping = typingSyncQueued || pendingChatCheck || pendingAllBubbles;
  typingSyncQueued = false;

  if (pendingChatCheck) {
    pendingChatCheck = false;
    checkChatSwitch();
  }

  if (!globalSettings.enabled) {
    pendingBubbles.clear();
    pendingAllBubbles = false;
    syncTypingIndicators();
    lastBatchMs = Number((performance.now() - t0).toFixed(2));
    return;
  }

  if (shouldSyncTyping) {
    syncTypingIndicators();
  }

  let isBulkRepaint = false;
  if (pendingAllBubbles) {
    pendingAllBubbles = false;
    isBulkRepaint = true;
    const selector = SEL.bubbleSelectors.join(',');
    document.querySelectorAll(selector).forEach((el) => {
      const c = canonicalBubbleEl(el);
      if (c) pendingBubbles.add(c);
    });
  }

  if (pendingBubbles.size === 0) {
    lastBatchMs = Number((performance.now() - t0).toFixed(2));
    return;
  }

  // READ PHASE
  const items = Array.from(pendingBubbles);
  pendingBubbles.clear();

  let panelCenterX = null;
  const outSettings = resolvedBubbleSettings(true);
  const inSettings = resolvedBubbleSettings(false);
  const writePlan = [];

  for (const bubbleEl of items) {
    if (!bubbleEl.isConnected) continue;
    let dir = detectBubbleDirectionNoLayout(bubbleEl);
    if (!dir) {
      if (panelCenterX === null) {
        const panel = document.querySelector(SEL.chatPanel) || document.querySelector(SEL.main);
        const pRect = panel?.getBoundingClientRect();
        panelCenterX = pRect && pRect.width > 0 ? pRect.left + pRect.width / 2 : 0;
      }
      dir = detectBubbleDirectionGeometry(bubbleEl, panelCenterX);
    }
    if (dir === 'unknown') continue;

    const bgEl = findBubbleBgEl(bubbleEl);
    if (!bgEl) continue;

    const cfg = dir === 'out' ? outSettings : inSettings;
    if (!cfg.colour) continue;

    writePlan.push({
      bubbleEl,
      bgEl,
      rgba: hexToRgba(cfg.colour, cfg.opacity / 100),
      blurStr: cfg.doBlur ? `blur(${cfg.blurPx}px)` : null,
      isTranslucent: cfg.opacity < 100 || cfg.doBlur,
      contrastMode: cfg.contrastMode,
      popDir: !isBulkRepaint && bgEl.dataset.waThemeBg !== '1' && (Date.now() - lastChatSwitchAt > 350) ? dir : null,
    });
  }

  // WRITE PHASE
  const allowPop = Boolean(globalSettings.chatAnimations !== false && !globalSettings.performanceMode);

  for (const item of writePlan) {
    const { bubbleEl, bgEl, rgba, blurStr, isTranslucent, contrastMode, popDir } = item;
    bgEl.dataset.waThemeBg = '1';
    bgEl.dataset.waExpectedBg = rgba;
    stampedBgElements.add(bgEl);

    setImportantStyleIfChanged(bgEl, 'background-color', rgba);
    if (blurStr) {
      setImportantStyleIfChanged(bgEl, 'backdrop-filter', blurStr);
      setImportantStyleIfChanged(bgEl, '-webkit-backdrop-filter', blurStr);
    } else {
      removeStyleIfPresent(bgEl, 'backdrop-filter');
      removeStyleIfPresent(bgEl, '-webkit-backdrop-filter');
    }

    if (isTranslucent) {
      bgEl.dataset.waTranslucentSurface = '1';
      if (bubbleEl.dataset.waTranslucent !== '1') bubbleEl.dataset.waTranslucent = '1';
    } else {
      delete bgEl.dataset.waTranslucentSurface;
      if (bubbleEl.dataset.waTranslucent) delete bubbleEl.dataset.waTranslucent;
    }

    if (contrastMode) {
      if (bgEl.dataset.waContrast !== contrastMode) bgEl.dataset.waContrast = contrastMode;
    } else if (bgEl.dataset.waContrast) {
      delete bgEl.dataset.waContrast;
    }

    if (allowPop && popDir && !bubbleEl.dataset.waPop) {
      bubbleEl.dataset.waPop = popDir;
    }
  }

  if (writePlan.length > 0) chatWeatherEngine?.markDirty();
  lastBatchMs = Number((performance.now() - t0).toFixed(2));
}

window.waThemesDebugBubbles = function waThemesDebugBubbles(limit = 12) {
  const selector = SEL.bubbleSelectors.join(',');
  const panel = document.querySelector(SEL.chatPanel) || document.querySelector(SEL.main);
  const pRect = panel?.getBoundingClientRect();
  const panelCenterX = pRect && pRect.width > 0 ? pRect.left + pRect.width / 2 : 0;

  const seen = new Set();
  const bubbles = [];
  document.querySelectorAll(selector).forEach((el) => {
    const c = canonicalBubbleEl(el);
    if (c && !seen.has(c)) {
      seen.add(c);
      bubbles.push(c);
    }
  });

  const summary = bubbles.slice(-limit).map((bubbleEl, index) => {
    const dir = detectBubbleDirectionNoLayout(bubbleEl) || detectBubbleDirectionGeometry(bubbleEl, panelCenterX);
    const bgEl = findBubbleBgEl(bubbleEl);
    const bgStyle = bgEl ? getComputedStyle(bgEl) : null;
    const cfg = dir === 'unknown' ? null : resolvedBubbleSettings(dir === 'out');
    return {
      index,
      direction: dir,
      bubbleClass: bubbleEl.className,
      bgClass: bgEl?.className || null,
      computedBackground: bgStyle?.backgroundColor || null,
      inlineBackground: bgEl?.style.getPropertyValue('background-color') || null,
      text: bubbleEl.innerText?.trim().slice(0, 60) || '',
      settings: cfg,
    };
  });
  console.table(summary);
  return summary;
};

window.waThemesDiagnostic = function waThemesDiagnostic() {
  tagAllStructuralRegions();
  const sideEl = document.querySelector(SEL.sidebarFull);
  const mainEl = document.querySelector(SEL.main);
  const paneSide = document.querySelector(SEL.leftPanel);
  const convHeader = document.querySelector(SEL.header);
  const chatlistHeader = document.querySelector(SEL.chatlistHeader);
  const composeFooter = document.querySelector(SEL.composeFooter);
  const chatCardsCount = Array.from(document.querySelectorAll(SEL.chatListItem))
    .filter((el) => !el.parentElement?.closest(SEL.chatListItem)).length;
  const bubblesCount = document.querySelectorAll(SEL.bubbleSelectors.join(',')).length;

  const chatDiag = chatWeatherEngine ? chatWeatherEngine.getDiagnostic() : { effect: 'off', canvasPresent: false, running: false, avgFrameMs: 0, bufferBytes: 0 };
  const sbDiag = sidebarWeatherEngine ? sidebarWeatherEngine.getDiagnostic() : { effect: 'off', canvasPresent: false, running: false, avgFrameMs: 0, bufferBytes: 0 };
  const activeVideos = (bgOverlay?.querySelector('video') ? 1 : 0) + (sidebarOverlay?.querySelector('video') ? 1 : 0);
  const blobCacheBytes = urlManager.activeBytes();
  const canvasBufferBytes = (chatDiag.bufferBytes || 0) + (sbDiag.bufferBytes || 0);
  // Estimate decoded raster layer memory (viewport-sized RGBA bitmaps for active slide layers)
  const slideLayersCount = document.querySelectorAll('.wa-wp-slide-layer').length;
  const estDecodedSlideBytes = slideLayersCount > 0 ? slideLayersCount * Math.round(window.innerWidth * 0.55 * window.innerHeight * 4) : 0;
  const estMediaRamBytes = blobCacheBytes + canvasBufferBytes + estDecodedSlideBytes;
  const tabJsHeapBytes = performance?.memory?.usedJSHeapSize ?? null;
  const fxFrameMs = Number(((chatDiag.avgFrameMs || 0) + (sbDiag.avgFrameMs || 0)).toFixed(2));
  const fxCpuPctOfFrameBudget = Number(Math.min(100, ((fxFrameMs / 16.67) * 100)).toFixed(1));
  const blurEnabledCount = globalSettings.performanceMode || !globalSettings.enabled ? 0 : (
    (globalSettings.blurOutBubble ? 1 : 0) +
    (globalSettings.blurInBubble ? 1 : 0) +
    (globalSettings.blurSidebar ? 1 : 0) +
    (globalSettings.chatCardBlur ? 1 : 0) +
    ((globalSettings.convHeaderBlur || 0) > 0 ? 1 : 0) +
    ((globalSettings.composeFooterBlur || 0) > 0 ? 1 : 0) +
    ((globalSettings.composeBoxBlur || 0) > 0 ? 1 : 0) +
    ((globalSettings.navStripBlur || 0) > 0 ? 1 : 0) +
    ((globalSettings.chatlistHeaderBlur || 0) > 0 ? 1 : 0)
  );
  const gpuScore = (globalSettings.performanceMode || !globalSettings.enabled) ? 0
    : blurEnabledCount * 1.5 + activeVideos * 3 + (chatDiag.running ? 2 : 0) + (sbDiag.running ? 1.5 : 0) + (slideLayersCount > 0 ? 1 : 0);
  const gpuLoadTier = gpuScore <= 2 ? 'Low' : gpuScore <= 7 ? 'Medium' : 'High';

    return {
      version: '3.3.0',
      enabled: !!globalSettings.enabled,
      performanceMode: !!globalSettings.performanceMode,
      currentChatName,
      selectorsMatched: {
        main: !!mainEl,
        side: !!sideEl,
        paneSide: !!paneSide,
        navStrip: !!navStripEl,
        convHeader: !!convHeader,
        composeFooter: !!composeFooter,
        composeBox: !!composeBoxEl,
        chatlistHeader: !!chatlistHeader,
        promoBanner: !!promoBannerEl,
        chatCardsCount,
        bubblesCount,
      },
      bgOverlayPresent: Boolean(bgOverlay && bgOverlay.isConnected),
      sidebarOverlayPresent: Boolean(sidebarOverlay && sidebarOverlay.isConnected),
      sidebarMode: sidebarContainerMode,
      activeObjectUrls: urlManager.activeCount(),
      pooledVideos: videoPool.size,
      stampedBubblesTracked: stampedBgElements.size,
      domWeatherCapsCount: document.querySelectorAll('.wa-weather-cap').length,
      chatSlideshow: chatSlideshowCtrl ? chatSlideshowCtrl.getState() : null,
      sidebarSlideshow: sidebarSlideshowCtrl ? sidebarSlideshowCtrl.getState() : null,
      wallpaperFit: {
        autoCropBars: globalSettings.autoCropWallpaperBars !== false,
        chat: getOverlayFillDiagnostic(bgOverlay),
        sidebar: getOverlayFillDiagnostic(sidebarOverlay),
      },
      resources: {
        blobCacheBytes,
        canvasBufferBytes,
        estDecodedSlideBytes,
        estMediaRamBytes,
        tabJsHeapBytes,
        fxFrameMs,
        fxCpuPctOfFrameBudget,
        lastBatchMs,
        gpuLoadTier,
        blurEnabledCount,
        activeVideos,
        pooledVideos: videoPool.size,
        activeFxCanvases: (chatDiag.running ? 1 : 0) + (sbDiag.running ? 1 : 0),
        slideLayersCount,
      },
      lastBatchMs,
      perf: {
        observerChecksSkipped,
        lastDiffScope,
      },
      weather: chatDiag,
      sidebarWeather: sbDiag,
    };
};

// ---------------------------------------------------------------------------
// CHAT WALLPAPER OVERLAY (INSTANT VIDEO POOL + POSTER + ISOLATION)
// ---------------------------------------------------------------------------
function suppressWABackground(on) {
  if (!on) {
    suppressStyleEl?.remove();
    suppressStyleEl = null;
    return;
  }
  if (!suppressStyleEl || !suppressStyleEl.isConnected) {
    suppressStyleEl = document.createElement('style');
    suppressStyleEl.id = 'wa-theme-bg-suppress';
    suppressStyleEl.textContent = `
      ${SEL.main} {
        --conversation-panel-background: transparent !important;
        --WDS-systems-chat-background-wallpaper: transparent !important;
        --WDS-systems-chat-background-wallpaper-RGB: 0, 0, 0 !important;
        background-color: transparent !important;
      }
      ${SEL.chatBg},
      ${SEL.main} [data-testid="conversation-panel-body"],
      ${SEL.main} [data-testid="conversation-panel-messages"] {
        background-image: none !important;
        background-color: transparent !important;
      }
    `;
    (document.head || document.documentElement).appendChild(suppressStyleEl);
  }
}

// ---------------------------------------------------------------------------
// DUAL-LAYER CROSSFADE SLIDESHOW CONTROLLER (MAX 2 DECODED IMAGES IN RAM)
// ---------------------------------------------------------------------------
function getSlideshowSig(slides, cfg) {
  const ids = (slides || []).map((s) => s?.mediaId || '').join(',');
  return `slides:${ids}`;
}

function createSlideshowController({ slotPrefix, memoryKey, overlay, slides, config, blurPx = 0, manualZoomPct = 100 }) {
  const validSlides = (slides || []).filter((s) => s?.mediaId || s?.data);
  let cfg = normalizeSlideshowConfig(config);
  let currentBlurPx = blurPx;
  let currentZoomPct = clamp(manualZoomPct ?? 100, 100, 200);
  let disposed = false;
  let timerId = null;
  let scheduledAt = 0;
  let remainingMs = cfg.intervalSec * 1000;
  let transitioning = false;
  let transitionCount = 0;

  const canAdvanceNow = () => !disposed && validSlides.length > 1 && shouldVideosPlay();

  let currentIndex = slideshowIndexMemory.get(memoryKey) ?? 0;
  if (currentIndex >= validSlides.length || currentIndex < 0) currentIndex = 0;

  const makeLayer = () => {
    const img = document.createElement('img');
    img.className = 'wa-wp-media wa-wp-slide-layer';
    img.alt = '';
    img.decoding = 'async';
    img.style.opacity = '0';
    img.style.transition = `opacity ${cfg.transitionMs}ms ease-in-out`;
    applyFillTransformToNode(img, overlay, {
      blurPx: currentBlurPx,
      manualZoomPct: currentZoomPct,
      bars: null,
    });
    return img;
  };

  const layerA = makeLayer();
  const layerB = makeLayer();
  overlay.appendChild(layerA);
  overlay.appendChild(layerB);

  let front = layerA;
  let back = layerB;
  let activeSlotFlip = false;

  const pickNextIndex = () => {
    if (validSlides.length <= 1) return 0;
    if (cfg.order === 'shuffle') {
      let next = Math.floor(Math.random() * validSlides.length);
      if (next === currentIndex) next = (next + 1) % validSlides.length;
      return next;
    }
    return (currentIndex + 1) % validSlides.length;
  };

  const preloadNeighbor = () => {
    if (!canAdvanceNow()) return;
    const nextIdx = pickNextIndex();
    const ref = validSlides[nextIdx];
    if (ref) urlManager.resolveMedia(`${slotPrefix}_preload`, { mediaId: ref.mediaId, data: ref.data, type: 'image' }).catch(() => {});
  };

  const pauseTimer = () => {
    if (timerId !== null) {
      const elapsed = Date.now() - scheduledAt;
      remainingMs = Math.max(1000, remainingMs - Math.max(0, elapsed));
      clearTimeout(timerId);
      timerId = null;
    }
  };

  const scheduleNext = (delayOverrideMs = null) => {
    clearTimeout(timerId);
    timerId = null;
    if (!canAdvanceNow()) return;
    const delay = delayOverrideMs != null
      ? Math.max(1000, Math.min(cfg.intervalSec * 1000, delayOverrideMs))
      : cfg.intervalSec * 1000;
    remainingMs = delay;
    scheduledAt = Date.now();
    timerId = setTimeout(() => {
      timerId = null;
      remainingMs = cfg.intervalSec * 1000;
      advanceNow();
    }, delay);
  };

  async function showSlide(index, { instant = false } = {}) {
    if (disposed || !overlay.isConnected || !validSlides.length) return false;
    const safeIdx = ((index % validSlides.length) + validSlides.length) % validSlides.length;
    const slide = validSlides[safeIdx];
    const slotName = activeSlotFlip ? `${slotPrefix}_a` : `${slotPrefix}_b`;
    const resolved = await urlManager.resolveMedia(slotName, {
      mediaId: slide.mediaId,
      data: slide.data,
      type: 'image',
    }).catch(() => null);
    if (disposed || !overlay.isConnected || !resolved?.url) return false;

    const target = instant ? front : back;
    target.style.transition = instant ? 'none' : `opacity ${cfg.transitionMs}ms ease-in-out`;
    target.src = resolved.url;

    if (typeof target.decode === 'function') {
      await target.decode().catch(() => {});
    }
    if (disposed || !overlay.isConnected) return false;

    const slideKey = slide.mediaId || `slide:${safeIdx}`;
    const bars = getOrDetectBarsForElement(slideKey, target);
    target._waMediaKey = slideKey;
    applyFillTransformToNode(target, overlay, {
      blurPx: currentBlurPx,
      manualZoomPct: currentZoomPct,
      bars,
    });

    if (instant) {
      front.style.opacity = '1';
      back.style.opacity = '0';
      void front.offsetWidth;
      front.style.transition = `opacity ${cfg.transitionMs}ms ease-in-out`;
      back.style.transition = `opacity ${cfg.transitionMs}ms ease-in-out`;
      currentIndex = safeIdx;
      slideshowIndexMemory.set(memoryKey, currentIndex);
      preloadNeighbor();
      scheduleNext();
      return true;
    }

    // Force layout flush so the opacity crossfade animates cleanly on both layers
    front.style.transition = `opacity ${cfg.transitionMs}ms ease-in-out`;
    back.style.transition = `opacity ${cfg.transitionMs}ms ease-in-out`;
    void target.offsetWidth;
    back.style.opacity = '1';
    front.style.opacity = '0';

    const prevFront = front;
    front = back;
    back = prevFront;
    activeSlotFlip = !activeSlotFlip;
    currentIndex = safeIdx;
    transitionCount += 1;
    slideshowIndexMemory.set(memoryKey, currentIndex);
    preloadNeighbor();
    scheduleNext();
    return true;
  }

  async function advanceNow(explicitIndex = null, { force = false } = {}) {
    if (disposed || transitioning || validSlides.length <= 1) return false;
    if (!force && !canAdvanceNow()) {
      pauseTimer();
      return false;
    }
    transitioning = true;
    try {
      const nextIdx = explicitIndex != null ? explicitIndex : pickNextIndex();
      return await showSlide(nextIdx, { instant: false });
    } finally {
      transitioning = false;
    }
  }

  function updateConfig(nextConfig, nextBlurPx, nextZoomPct = currentZoomPct) {
    cfg = normalizeSlideshowConfig(nextConfig);
    currentBlurPx = nextBlurPx;
    currentZoomPct = clamp(nextZoomPct ?? 100, 100, 200);
    for (const img of [layerA, layerB]) {
      img.style.transition = `opacity ${cfg.transitionMs}ms ease-in-out`;
      const bars = img._waMediaKey ? detectedBarsCache.get(img._waMediaKey) : null;
      applyFillTransformToNode(img, overlay, {
        blurPx: currentBlurPx,
        manualZoomPct: currentZoomPct,
        bars,
      });
    }
    scheduleNext();
  }

  function syncVisibility() {
    if (!canAdvanceNow()) {
      pauseTimer();
    } else if (timerId === null) {
      preloadNeighbor();
      scheduleNext(remainingMs);
    }
  }

  function destroy() {
    disposed = true;
    clearTimeout(timerId);
    timerId = null;
    urlManager.revokeSlot(`${slotPrefix}_a`);
    urlManager.revokeSlot(`${slotPrefix}_b`);
    urlManager.revokeSlot(`${slotPrefix}_preload`);
    layerA.removeAttribute('src');
    layerB.removeAttribute('src');
  }

  function getState() {
    return {
      memoryKey,
      index: currentIndex,
      count: validSlides.length,
      intervalSec: cfg.intervalSec,
      transitionMs: cfg.transitionMs,
      order: cfg.order,
      transitionCount,
      frontOpacity: front.style.opacity,
      backOpacity: back.style.opacity,
      transitionCss: front.style.transition,
      paused: !canAdvanceNow(),
      running: timerId !== null,
      remainingMs: Math.round(remainingMs),
    };
  }

  // Start lazily when overlay is connected (or after caller inserts overlay into DOM)
  let started = false;
  function start() {
    if (started || disposed) return Promise.resolve(false);
    started = true;
    return showSlide(currentIndex, { instant: true });
  }

  return { start, advanceNow, updateConfig, syncVisibility, destroy, getState };
}

function removeBackgroundOverlay({ destroyVideos = false } = {}) {
  if (chatBgResizeObserver) {
    chatBgResizeObserver.disconnect();
    chatBgResizeObserver = null;
  }
  if (chatSlideshowCtrl) {
    chatSlideshowCtrl.destroy();
    chatSlideshowCtrl = null;
  }
  if (bgOverlay) {
    const v = bgOverlay.querySelector('video');
    if (v) {
      if (destroyVideos) disposeVideoElement(v);
      else parkVideoInPool(activeChatWpState.mediaKey, v);
    }
    bgOverlay.remove();
    bgOverlay = null;
  }
  if (destroyVideos) {
    clearVideoPool();
    urlManager.revokeAll();
  } else {
    urlManager.revokeSlot('chat');
  }
  activeChatWpState = { sig: null, mediaKey: null, type: null, mainEl: null };
  suppressWABackground(false);
  ensureVideoWatchdog();

  const mainEl = document.querySelector(SEL.main);
  if (mainEl && mainEl.dataset.waThemeMain === '1') {
    mainEl.style.removeProperty('isolation');
    mainEl.style.removeProperty('position');
    mainEl.style.removeProperty('overflow');
    delete mainEl.dataset.waThemeMain;
  }
}

function getOrDetectBarsForElement(mediaKey, imgOrCanvas) {
  if (!mediaKey || !imgOrCanvas) return null;
  if (detectedBarsCache.has(mediaKey)) return detectedBarsCache.get(mediaKey);
  const bars = detectImageSolidBars(imgOrCanvas);
  detectedBarsCache.set(mediaKey, bars || null);
  return bars || null;
}

function probeAndApplyBarsFromUrl(mediaKey, url, overlay) {
  if (!mediaKey || !url || !overlay?.isConnected) return;
  if (detectedBarsCache.has(mediaKey)) {
    refreshOverlaySmartFill(overlay);
    return;
  }
  const probe = new Image();
  probe.decoding = 'async';
  probe.onload = () => {
    getOrDetectBarsForElement(mediaKey, probe);
    if (overlay.isConnected) refreshOverlaySmartFill(overlay);
  };
  probe.onerror = () => {
    detectedBarsCache.set(mediaKey, null);
  };
  probe.src = url;
}

function applyFillTransformToNode(node, overlay, { blurPx = 0, manualZoomPct = 100, bars = null } = {}) {
  if (!node) return;
  const effectiveBars = globalSettings.autoCropWallpaperBars !== false ? bars : null;
  const viewW = overlay?.clientWidth || overlay?.getBoundingClientRect?.().width || 0;
  const viewH = overlay?.clientHeight || overlay?.getBoundingClientRect?.().height || 0;
  const natW = effectiveBars?.natW || node.naturalWidth || node.videoWidth || 0;
  const natH = effectiveBars?.natH || node.naturalHeight || node.videoHeight || 0;
  const { scale, tx, ty } = computeCoverFillTransform(viewW, viewH, natW, natH, effectiveBars, {
    blurPx,
    manualZoomPct,
  });

  node.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : '';
  if (scale !== 1 || tx !== 0 || ty !== 0) {
    node.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  } else {
    node.style.transform = '';
  }
  node.dataset.waFillScale = String(scale);
  node.dataset.waFillTx = String(tx);
  node.dataset.waFillTy = String(ty);
  node.dataset.waBarsDetected = effectiveBars ? '1' : '0';
}

function refreshOverlaySmartFill(overlay) {
  if (!overlay || !overlay.isConnected) return;
  const blurPx = Number(overlay.dataset.waBlurPx || 0);
  const manualZoomPct = Number(overlay.dataset.waZoomPct || 100);
  overlay.querySelectorAll('.wa-wp-media, .wa-wp-poster').forEach((node) => {
    const key = node._waMediaKey || overlay.dataset.waMediaKey || null;
    const bars = key ? (detectedBarsCache.get(key) || null) : null;
    applyFillTransformToNode(node, overlay, { blurPx, manualZoomPct, bars });
  });
}

function getOverlayFillDiagnostic(overlay) {
  if (!overlay || !overlay.isConnected) return null;
  const node = overlay.querySelector('.wa-wp-slide-layer[style*="opacity: 1"]')
    || overlay.querySelector('.wa-wp-media')
    || overlay.querySelector('.wa-wp-poster');
  if (!node) return null;
  return {
    mediaKey: node._waMediaKey || overlay.dataset.waMediaKey || null,
    scale: Number(node.dataset.waFillScale || 1),
    tx: Number(node.dataset.waFillTx || 0),
    ty: Number(node.dataset.waFillTy || 0),
    barsDetected: node.dataset.waBarsDetected === '1',
    bars: (node._waMediaKey || overlay.dataset.waMediaKey)
      ? (detectedBarsCache.get(node._waMediaKey || overlay.dataset.waMediaKey) || null)
      : null,
  };
}

function updateOverlayFilterAndTint(overlay, blurPx, tintColor, tintOpacity, manualZoomPct = 100) {
  overlay.dataset.waBlurPx = String(blurPx || 0);
  overlay.dataset.waZoomPct = String(clamp(manualZoomPct ?? 100, 100, 200));
  refreshOverlaySmartFill(overlay);

  let tintEl = overlay.querySelector('.wa-wp-tint');
  const alpha = clamp(tintOpacity ?? 0, 0, 100) / 100;
  if (alpha > 0) {
    if (!tintEl) {
      tintEl = document.createElement('div');
      tintEl.className = 'wa-wp-tint';
      tintEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;';
      overlay.appendChild(tintEl);
    }
    tintEl.style.backgroundColor = hexToRgba(tintColor || '#0b141a', alpha);
  } else if (tintEl) {
    tintEl.remove();
  }
}

async function applyPerChatBackground(chatName) {
  const gen = ++chatWpGeneration;

  if (!globalSettings.enabled) {
    removeBackgroundOverlay({ destroyVideos: true });
    return;
  }

  const mainEl = document.querySelector(SEL.main);
  if (!mainEl) {
    removeBackgroundOverlay({ destroyVideos: false });
    return;
  }

  const cs = chatName ? chatSettings[chatName] || {} : {};
  let mediaRef = null;
  let blur = false;
  let tintColor = globalSettings.chatBgTintColor || '#0b141a';
  let tintOpacity = globalSettings.chatBgTintOpacity ?? 0;

  if ((cs.wallpaperType === 'slideshow') && Array.isArray(cs.wallpaperSlides) && cs.wallpaperSlides.length > 0) {
    mediaRef = {
      type: 'slideshow',
      slides: cs.wallpaperSlides,
      slideshowConfig: normalizeSlideshowConfig(cs.wallpaperSlideshow || {}),
      memoryKey: `chat:${chatName}`,
    };
    blur = !!cs.wallpaperBlur;
    if (cs.wallpaperTintOpacity != null) {
      tintOpacity = cs.wallpaperTintOpacity;
      tintColor = cs.wallpaperTintColor || tintColor;
    }
  } else if ((cs.wallpaperType === 'image' || cs.wallpaperType === 'video') && (cs.wallpaperMediaId || cs.wallpaperData)) {
    mediaRef = {
      mediaId: cs.wallpaperMediaId || null,
      data: cs.wallpaperData || null,
      posterDataUrl: cs.wallpaperThumb || null,
      type: cs.wallpaperType,
    };
    blur = !!cs.wallpaperBlur;
    if (cs.wallpaperTintOpacity != null) {
      tintOpacity = cs.wallpaperTintOpacity;
      tintColor = cs.wallpaperTintColor || tintColor;
    }
  } else if (globalSettings.globalWallpaper) {
    const gw = globalSettings.globalWallpaper;
    if (gw.type === 'slideshow' && Array.isArray(gw.slides) && gw.slides.length > 0) {
      mediaRef = {
        type: 'slideshow',
        slides: gw.slides,
        slideshowConfig: normalizeSlideshowConfig(gw),
        memoryKey: 'global',
      };
    } else if (gw.mediaId || gw.data) {
      mediaRef = gw;
    }
    blur = !!gw.blur;
  }

  const blurPx = blur && !globalSettings.performanceMode ? clamp(globalSettings.blurIntensity || 8, 1, 30) : 0;
  const hasChatWpOverride = Boolean(
    (cs.wallpaperType === 'slideshow' && Array.isArray(cs.wallpaperSlides) && cs.wallpaperSlides.length > 0) ||
    ((cs.wallpaperType === 'image' || cs.wallpaperType === 'video') && (cs.wallpaperMediaId || cs.wallpaperData))
  );
  const manualZoomPct = clamp(
    (hasChatWpOverride && cs.wallpaperZoom != null ? cs.wallpaperZoom : globalSettings.chatBgZoom) ?? 100,
    100,
    200
  );
  const mediaKey = mediaRef?.type === 'slideshow'
    ? getSlideshowSig(mediaRef.slides, mediaRef.slideshowConfig)
    : getMediaKey(mediaRef);
  const hasTintOnly = !mediaRef && clamp(tintOpacity, 0, 100) > 0;

  if (!mediaRef && !hasTintOnly) {
    removeBackgroundOverlay({ destroyVideos: false });
    return;
  }

  const slideCfgSig = mediaRef?.type === 'slideshow'
    ? `|${mediaRef.slideshowConfig.intervalSec}|${mediaRef.slideshowConfig.transitionMs}|${mediaRef.slideshowConfig.order}`
    : '';
  const autoCropFlag = globalSettings.autoCropWallpaperBars !== false ? 1 : 0;
  const sig = `${mediaKey || 'none'}|${mediaRef?.type || 'tint'}|${blurPx}|${manualZoomPct}|${autoCropFlag}|${tintColor}|${tintOpacity}${slideCfgSig}`;

  // Reuse mounted overlay if same media (or same slideshow slide list) is already active in #main
  if (
    bgOverlay &&
    bgOverlay.isConnected &&
    activeChatWpState.mainEl === mainEl &&
    activeChatWpState.mediaKey === mediaKey &&
    activeChatWpState.type === (mediaRef?.type || 'tint')
  ) {
    if (activeChatWpState.sig !== sig) {
      if (mediaRef?.type === 'slideshow' && chatSlideshowCtrl) {
        chatSlideshowCtrl.updateConfig(mediaRef.slideshowConfig, blurPx, manualZoomPct);
      }
      updateOverlayFilterAndTint(bgOverlay, blurPx, tintColor, tintOpacity, manualZoomPct);
      activeChatWpState.sig = sig;
    }
    syncVideoPlaybackState();
    return;
  }

  let resolved = null;
  if (mediaRef && mediaRef.type !== 'slideshow') {
    resolved = await urlManager.resolveMedia('chat', mediaRef);
    if (gen !== chatWpGeneration) return;
    if (!resolved?.url) {
      warn('Failed to resolve chat wallpaper media:', mediaKey);
      removeBackgroundOverlay({ destroyVideos: false });
      return;
    }
  }

  if (gen !== chatWpGeneration || !mainEl.isConnected) return;

  if (chatSlideshowCtrl) {
    chatSlideshowCtrl.destroy();
    chatSlideshowCtrl = null;
  }
  // Park previous video in LRU pool instead of destroying it!
  if (bgOverlay) {
    const oldVid = bgOverlay.querySelector('video');
    if (oldVid) parkVideoInPool(activeChatWpState.mediaKey, oldVid);
    bgOverlay.remove();
    bgOverlay = null;
  }

  const overlay = document.createElement('div');
  overlay.id = 'wa-theme-bg-overlay';
  overlay.dataset.waMediaKey = mediaKey || '';
  overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;overflow:hidden;pointer-events:none;';

  if (mediaRef?.type === 'slideshow') {
    chatSlideshowCtrl = createSlideshowController({
      slotPrefix: 'chatSlide',
      memoryKey: mediaRef.memoryKey || 'global',
      overlay,
      slides: mediaRef.slides,
      config: mediaRef.slideshowConfig,
      blurPx,
      manualZoomPct,
    });
  } else if (mediaRef?.type === 'image') {
    const imgDiv = document.createElement('div');
    imgDiv.className = 'wa-wp-media';
    imgDiv._waMediaKey = mediaKey;
    imgDiv.style.cssText = `position:absolute;inset:0;width:100%;height:100%;background-image:url("${resolved.url}");background-size:cover;background-position:center;background-repeat:no-repeat;`;
    overlay.appendChild(imgDiv);
  } else if (mediaRef?.type === 'video') {
    // Instant 0ms poster layer while cold video decodes
    const posterSrc = resolved.posterDataUrl || mediaRef.posterDataUrl;
    if (posterSrc) {
      const poster = document.createElement('div');
      poster.className = 'wa-wp-poster';
      poster._waMediaKey = mediaKey;
      poster.style.cssText = `position:absolute;inset:0;width:100%;height:100%;background-image:url("${posterSrc}");background-size:cover;background-position:center;background-repeat:no-repeat;`;
      overlay.appendChild(poster);
    }

    const { video: v, fromPool } = takeOrCreateVideo(mediaKey, resolved.url, mediaRef, 'chat');
    v._waMediaKey = mediaKey;
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;transition:opacity 0.16s ease;';

    if (fromPool || v.readyState >= 2) {
      v.style.opacity = '1';
    } else {
      v.style.opacity = posterSrc ? '0' : '1';
      v.addEventListener('loadeddata', () => { v.style.opacity = '1'; }, { once: true });
    }

    overlay.appendChild(v);
  }

  suppressWABackground(true);
  mainEl.dataset.waThemeMain = '1';
  setImportantStyleIfChanged(mainEl, 'isolation', 'isolate');
  setImportantStyleIfChanged(mainEl, 'position', 'relative');
  setImportantStyleIfChanged(mainEl, 'overflow', 'hidden');
  mainEl.insertBefore(overlay, mainEl.firstChild);

  bgOverlay = overlay;
  updateOverlayFilterAndTint(overlay, blurPx, tintColor, tintOpacity, manualZoomPct);
  if (mediaRef?.type === 'image' && resolved?.url) {
    probeAndApplyBarsFromUrl(mediaKey, resolved.url, overlay);
  } else if (mediaRef?.type === 'video' && (resolved?.posterDataUrl || mediaRef.posterDataUrl)) {
    probeAndApplyBarsFromUrl(mediaKey, resolved.posterDataUrl || mediaRef.posterDataUrl, overlay);
  }
  if (chatBgResizeObserver) chatBgResizeObserver.disconnect();
  chatBgResizeObserver = new ResizeObserver(() => {
    if (bgOverlay?.isConnected) refreshOverlaySmartFill(bgOverlay);
  });
  chatBgResizeObserver.observe(mainEl);

  activeChatWpState = { sig, mediaKey, type: mediaRef?.type || 'tint', mainEl };
  if (chatSlideshowCtrl) chatSlideshowCtrl.start();
  syncVideoPlaybackState();
}

// ---------------------------------------------------------------------------
// SIDEBAR BACKGROUND (SPANS NAV RAIL + #SIDE WITH WDS TRANSPARENCY)
// ---------------------------------------------------------------------------
function removeSidebarBackground() {
  if (sidebarSlideshowCtrl) {
    sidebarSlideshowCtrl.destroy();
    sidebarSlideshowCtrl = null;
  }
  if (sidebarResizeObserver) {
    sidebarResizeObserver.disconnect();
    sidebarResizeObserver = null;
  }

  for (const id of ['wa-theme-sidebar-media', 'wa-theme-sidebar-video']) {
    const overlay = document.getElementById(id);
    if (!overlay) continue;
    const v = overlay.querySelector('video');
    if (v) disposeVideoElement(v);
    overlay.remove();
  }

  sidebarStyleEl?.remove();
  sidebarStyleEl = null;
  document.getElementById('wa-theme-sidebar-style')?.remove();
  document.getElementById('wa-theme-sidebar-z')?.remove();
  document.getElementById('wa-theme-sidebar-overlay')?.remove();

  if (sidebarContainerEl) {
    sidebarContainerEl.style.removeProperty('isolation');
    sidebarContainerEl.style.removeProperty('position');
    delete sidebarContainerEl.dataset.waThemeContainer;
    sidebarContainerEl = null;
  }

  sidebarOverlay = null;
  sidebarContainerMode = 'exact';
  urlManager.revokeSlot('sidebar');
  activeSidebarWpState = { sig: null, mediaKey: null, type: null, containerEl: null };
  ensureVideoWatchdog();
}

async function applySidebarBackground() {
  const gen = ++sidebarWpGeneration;

  if (!globalSettings.enabled) {
    removeSidebarBackground();
    return;
  }

  const wp = globalSettings.sidebarWallpaper;
  const isSlideshow = wp?.type === 'slideshow' && Array.isArray(wp.slides) && wp.slides.length > 0;
  if (!wp || (!isSlideshow && !wp.mediaId && !wp.data)) {
    removeSidebarBackground();
    return;
  }

  const sideEl = document.querySelector(SEL.sidebarFull) || await waitForElement(SEL.sidebarFull, 15000);
  if (gen !== sidebarWpGeneration || !sideEl) return;

  tagAllStructuralRegions();
  const { container, mode } = findSidebarWallpaperTarget(sideEl);
  if (!container) return;

  const blurPx = globalSettings.blurSidebar && !globalSettings.performanceMode
    ? clamp(globalSettings.sidebarBlurIntensity ?? 8, 1, 30)
    : 0;
  const sidebarZoomPct = clamp(globalSettings.sidebarBgZoom ?? 100, 100, 200);
  const tintColor = globalSettings.sidebarTintColor || '#111b21';
  const tintOpacity = globalSettings.sidebarTintOpacity ?? 0;
  const slideCfg = isSlideshow ? normalizeSlideshowConfig(wp) : null;
  const mediaKey = isSlideshow ? getSlideshowSig(wp.slides, slideCfg) : getMediaKey(wp);
  const slideCfgSig = isSlideshow ? `|${slideCfg.intervalSec}|${slideCfg.transitionMs}|${slideCfg.order}` : '';
  const autoCropFlag = globalSettings.autoCropWallpaperBars !== false ? 1 : 0;
  const sig = `${mediaKey}|${wp.type}|${blurPx}|${sidebarZoomPct}|${autoCropFlag}|${tintColor}|${tintOpacity}|${mode}${slideCfgSig}`;

  if (
    sidebarOverlay &&
    sidebarOverlay.isConnected &&
    activeSidebarWpState.containerEl === container &&
    activeSidebarWpState.mediaKey === mediaKey &&
    activeSidebarWpState.type === wp.type
  ) {
    sidebarContainerMode = mode;
    syncSidebarMediaGeometry();
    if (activeSidebarWpState.sig !== sig) {
      if (isSlideshow && sidebarSlideshowCtrl) {
        sidebarSlideshowCtrl.updateConfig(slideCfg, blurPx, sidebarZoomPct);
      }
      updateOverlayFilterAndTint(sidebarOverlay, blurPx, tintColor, tintOpacity, sidebarZoomPct);
      activeSidebarWpState.sig = sig;
    }
    syncVideoPlaybackState();
    return;
  }

  let resolved = null;
  if (!isSlideshow) {
    resolved = await urlManager.resolveMedia('sidebar', wp);
    if (gen !== sidebarWpGeneration || !container.isConnected) return;
    if (!resolved?.url) {
      warn('Failed to resolve sidebar wallpaper media');
      removeSidebarBackground();
      return;
    }
  }

  if (sidebarSlideshowCtrl) {
    sidebarSlideshowCtrl.destroy();
    sidebarSlideshowCtrl = null;
  }
  if (sidebarOverlay) {
    const oldVid = sidebarOverlay.querySelector('video');
    if (oldVid) disposeVideoElement(oldVid);
    sidebarOverlay.remove();
    sidebarOverlay = null;
  }

  sidebarContainerEl = container;
  sidebarContainerMode = mode;
  container.dataset.waThemeContainer = '1';
  setImportantStyleIfChanged(container, 'isolation', 'isolate');
  setImportantStyleIfChanged(container, 'position', 'relative');

  const media = document.createElement('div');
  media.id = 'wa-theme-sidebar-media';
  media.dataset.waMediaKey = mediaKey || '';
  media.style.cssText = 'position:absolute;top:0;bottom:0;left:0;height:100%;z-index:-1;pointer-events:none;overflow:hidden;';

  if (isSlideshow) {
    sidebarSlideshowCtrl = createSlideshowController({
      slotPrefix: 'sidebarSlide',
      memoryKey: 'sidebar',
      overlay: media,
      slides: wp.slides,
      config: slideCfg,
      blurPx,
      manualZoomPct: sidebarZoomPct,
    });
  } else if (wp.type === 'image') {
    const imgDiv = document.createElement('div');
    imgDiv.className = 'wa-wp-media';
    imgDiv._waMediaKey = mediaKey;
    imgDiv.style.cssText = `position:absolute;inset:0;width:100%;height:100%;background-image:url("${resolved.url}");background-size:cover;background-position:center;background-repeat:no-repeat;`;
    media.appendChild(imgDiv);
  } else if (wp.type === 'video') {
    const posterSrc = resolved.posterDataUrl || wp.thumb;
    if (posterSrc) {
      const poster = document.createElement('div');
      poster.className = 'wa-wp-poster';
      poster._waMediaKey = mediaKey;
      poster.style.cssText = `position:absolute;inset:0;width:100%;height:100%;background-image:url("${posterSrc}");background-size:cover;background-position:center;background-repeat:no-repeat;`;
      media.appendChild(poster);
    }
    const v = document.createElement('video');
    configureWallpaperVideoElement(v);
    v._waMediaKey = mediaKey;
    v.src = resolved.url;
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;';
    attachVideoHandlers(v, wp, 'sidebar');
    media.appendChild(v);
  } else {
    warn('Unknown sidebar wallpaper type:', wp.type);
    return;
  }

  container.insertBefore(media, container.firstChild);
  sidebarOverlay = media;
  syncSidebarMediaGeometry();
  updateOverlayFilterAndTint(media, blurPx, tintColor, tintOpacity, sidebarZoomPct);
  if (wp.type === 'image' && resolved?.url) {
    probeAndApplyBarsFromUrl(mediaKey, resolved.url, media);
  } else if (wp.type === 'video' && (resolved?.posterDataUrl || wp.thumb)) {
    probeAndApplyBarsFromUrl(mediaKey, resolved.posterDataUrl || wp.thumb, media);
  }

  if (sidebarResizeObserver) sidebarResizeObserver.disconnect();
  sidebarResizeObserver = new ResizeObserver(syncSidebarMediaGeometry);
  sidebarResizeObserver.observe(sideEl);
  sidebarResizeObserver.observe(container);
  if (navStripEl && navStripEl !== container) sidebarResizeObserver.observe(navStripEl);

  // Override WDS wash tokens strictly inside #side & wrappers (never :root!)
  // so headers/search/promo wrappers become transparent without breaking popovers.
  if (!sidebarStyleEl || !sidebarStyleEl.isConnected) {
    sidebarStyleEl = document.createElement('style');
    sidebarStyleEl.id = 'wa-theme-sidebar-style';
    sidebarStyleEl.textContent = `
      [data-wa-theme-container="1"] {
        background-color: transparent !important;
      }
      #side,
      ${SEL.leftPanel},
      ${SEL.leftPanel} > div,
      ${SEL.chatList},
      #side > div:not(header):not(#pane-side):not([data-testid="chatlist-header"]):not([data-testid="chat-list-header"]):not([data-wa-theme-clh="1"]):not([data-wa-theme-nav="1"]),
      #side > div:not(header):not(#pane-side):not([data-testid="chatlist-header"]):not([data-testid="chat-list-header"]):not([data-wa-theme-clh="1"]):not([data-wa-theme-nav="1"]) > div,
      #side > div:not(header):not(#pane-side):not([data-testid="chatlist-header"]):not([data-testid="chat-list-header"]):not([data-wa-theme-clh="1"]):not([data-wa-theme-nav="1"]) > div > div,
      [data-wa-theme-promo="1"],
      [data-wa-theme-promo="1"] > div,
      [data-wa-theme-promo="1"] > div > div {
        --WDS-surface-default: transparent !important;
        --WDS-surface-default-RGB: 0, 0, 0 !important;
        --WDS-surface-elevated-default: transparent !important;
        --WDS-surface-elevated-emphasized: transparent !important;
        --WDS-background-wash-plain: transparent !important;
        --WDS-background-wash-plain-RGB: 0, 0, 0 !important;
        --WDS-background-wash-inset: transparent !important;
        --WDS-background-wash-inset-RGB: 0, 0, 0 !important;
        --panel-background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
      }
      /* Single clean frosted search capsule (no nested inner bar or double outline) */
      #side div:has(> [contenteditable="true"]):not(#pane-side *):not(:has(div > [contenteditable="true"])),
      #side div:has(> input[type="text"]):not(:has(div > input[type="text"])) {
        --WDS-lines-outline-deemphasized: transparent !important;
        --WDS-lines-outline-default: transparent !important;
        background-color: rgba(255, 255, 255, 0.08) !important;
        border: 1px solid rgba(255, 255, 255, 0.10) !important;
        border-radius: 12px !important;
        box-shadow: none !important;
      }
      #side [role="textbox"],
      #side input[type="text"] {
        background-color: transparent !important;
        border: none !important;
        outline: none !important;
        box-shadow: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(sidebarStyleEl);
  }

  activeSidebarWpState = { sig, mediaKey, type: wp.type, containerEl: container };
  if (sidebarSlideshowCtrl) sidebarSlideshowCtrl.start();
  syncVideoPlaybackState();
  sidebarWeatherEngine?.sync();
}

// ---------------------------------------------------------------------------
// CHAT CHANGE & LIFECYCLE OBSERVERS
// ---------------------------------------------------------------------------
const TYPING_STATUS_RE = /^(?:typing|.+?\s+is typing|.+?:\s*typing|recording audio|.+?\s+is recording audio|.+?:\s*recording audio)\.{0,3}$/i;

function syncTypingIndicators() {
  const animActive = globalSettings.enabled && globalSettings.chatAnimations !== false && !globalSettings.performanceMode;
  if (!animActive) {
    document.querySelectorAll('[data-wa-typing="1"]').forEach((el) => {
      delete el.dataset.waTyping;
    });
    return;
  }

  const matched = new Set();
  const scopes = [document.querySelector(SEL.header), document.querySelector(SEL.leftPanel)].filter(Boolean);
  for (const scope of scopes) {
    scope.querySelectorAll('span, div').forEach((el) => {
      if (el.closest('[data-testid="conversation-info-header-chat-title"], [data-testid="cell-frame-title"], .chat-name, h1')) return;
      const hasTextChildEl = Array.from(el.children).some(
        (c) => c.tagName.toLowerCase() !== 'svg' && (c.textContent?.trim()?.length || 0) > 0
      );
      if (hasTextChildEl) return;
      const txt = el.textContent?.trim() || '';
      if (txt && txt.length <= 64 && TYPING_STATUS_RE.test(txt)) {
        matched.add(el);
      }
    });
  }

  document.querySelectorAll('[data-wa-typing="1"]').forEach((el) => {
    if (!matched.has(el)) delete el.dataset.waTyping;
  });
  for (const el of matched) {
    if (el.dataset.waTyping !== '1') el.dataset.waTyping = '1';
  }
}

function triggerSendPulse() {
  if (!globalSettings.enabled || globalSettings.chatAnimations === false || globalSettings.performanceMode) return;
  const target = (composeBoxEl && composeBoxEl.isConnected ? composeBoxEl : null)
    || document.querySelector(SEL.composeBox)
    || document.querySelector(SEL.composeFooter);
  if (!target) return;
  target.classList.remove('wa-compose-send-pulse');
  void target.offsetWidth;
  target.classList.add('wa-compose-send-pulse');
  clearTimeout(target._waSendPulseTimer);
  target._waSendPulseTimer = setTimeout(() => {
    target.classList.remove('wa-compose-send-pulse');
  }, 420);
  puffWeatherFromComposeBox();
}

function setupSendPulseListeners() {
  if (document.documentElement.dataset.waSendPulseAttached === '1') return;
  document.documentElement.dataset.waSendPulseAttached = '1';

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    const footer = e.target?.closest?.('#main footer, [data-wa-theme-footer="1"]');
    if (!footer) return;
    const textbox = e.target?.closest?.('[data-testid="conversation-compose-box-input"], [contenteditable="true"], [role="textbox"]');
    if (textbox) triggerSendPulse();
  }, { capture: true, passive: true });

  document.addEventListener('click', (e) => {
    const btn = e.target?.closest?.('button[data-testid="compose-btn-send"], [data-icon="send"], [data-icon="wds-ic-send-filled"], button[aria-label*="Send" i], [role="button"][aria-label*="Send" i]');
    if (!btn) return;
    if (btn.closest('#main footer, [data-wa-theme-footer="1"]')) {
      triggerSendPulse();
    }
  }, { capture: true, passive: true });
}

function attachSideStatusObserver(sideEl) {
  if (sideStatusObserver) {
    sideStatusObserver.disconnect();
    sideStatusObserver = null;
  }
  if (sideTypingTimer) {
    clearTimeout(sideTypingTimer);
    sideTypingTimer = null;
  }
  const target = sideEl?.querySelector(SEL.leftPanel) || sideEl;
  if (!target) return;
  sideStatusObserver = new MutationObserver(() => {
    const now = performance.now();
    if (now - lastTypingScanMs >= 120) {
      lastTypingScanMs = now;
      typingSyncQueued = true;
      scheduleRenderFlush();
    } else if (!sideTypingTimer) {
      sideTypingTimer = setTimeout(() => {
        sideTypingTimer = null;
        lastTypingScanMs = performance.now();
        typingSyncQueued = true;
        scheduleRenderFlush();
      }, 120);
    }
  });
  sideStatusObserver.observe(target, { childList: true, subtree: true, characterData: true });
}

function triggerChatEnterAnimation() {
  if (globalSettings.chatAnimations === false || globalSettings.performanceMode) return;
  const panel = document.querySelector(SEL.chatPanel);
  if (!panel) return;
  panel.classList.remove('wa-chat-entering');
  void panel.offsetWidth;
  panel.classList.add('wa-chat-entering');
}

function checkChatSwitch() {
  const newName = detectCurrentChatName();
  if (newName && newName !== currentChatName) {
    currentChatName = newName;
    lastChatSwitchAt = Date.now();
    log('Chat switched to:', currentChatName);
    tagAllStructuralRegions({ force: true });
    applyPerChatBackground(currentChatName);
    triggerChatEnterAnimation();
    typingSyncQueued = true;
    pendingAllBubbles = true;
    syncAtmosphere();
  } else if (!newName && currentChatName && !document.querySelector(SEL.main)) {
    currentChatName = null;
    removeBackgroundOverlay({ destroyVideos: false });
    chatWeatherEngine?.stop(true);
  }
}

function attachBubbleObserverToMain(mainEl) {
  if (bubbleObserver) {
    bubbleObserver.disconnect();
    bubbleObserver = null;
  }
  if (headerTitleObserver) {
    headerTitleObserver.disconnect();
    headerTitleObserver = null;
  }
  observedMainEl = mainEl;
  if (!mainEl) return;

  const mainHeader = mainEl.querySelector('header');
  if (mainHeader) {
    headerTitleObserver = new MutationObserver(() => {
      pendingChatCheck = true;
      typingSyncQueued = true;
      scheduleRenderFlush();
    });
    headerTitleObserver.observe(mainHeader, { childList: true, subtree: true, characterData: true });
  }

  const bubbleSelector = SEL.bubbleSelectors.join(',');
  bubbleObserver = new MutationObserver((mutations) => {
    let sawPossibleChatSwap = false;
    for (const mut of mutations) {
      if (mut.type === 'childList') {
        if (mainHeader && mainHeader.contains(mut.target)) {
          sawPossibleChatSwap = true;
        }
        for (const node of mut.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          if (node.id === 'wa-theme-bg-overlay' || node.id === 'wa-theme-weather-canvas' || node.closest?.('#wa-theme-bg-overlay')) continue;
          const direct = canonicalBubbleEl(node);
          if (direct) {
            pendingBubbles.add(direct);
          } else {
            sawPossibleChatSwap = true;
            node.querySelectorAll?.(bubbleSelector).forEach((b) => {
              const c = canonicalBubbleEl(b);
              if (c) pendingBubbles.add(c);
            });
          }
        }
      } else if (mut.type === 'attributes' && mut.attributeName === 'style') {
        const t = mut.target;
        if (t.closest?.('#wa-theme-bg-overlay, #wa-theme-modal')) continue;
        if (t.dataset?.waThemeBg === '1' && t.style.getPropertyValue('background-color') === t.dataset.waExpectedBg) {
          continue;
        }
        const bubble = canonicalBubbleEl(t);
        if (bubble) pendingBubbles.add(bubble);
      }
    }

    if (sawPossibleChatSwap) pendingChatCheck = true;
    if (pendingBubbles.size > 0 || pendingChatCheck) {
      scheduleRenderFlush();
    }
  });

  bubbleObserver.observe(mainEl, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style'],
  });
}

function setupRootLifecycleObserver() {
  if (rootObserver) rootObserver.disconnect();

  const handleRootCheck = () => {
    const mainEl = document.querySelector(SEL.main);
    const sideEl = document.querySelector(SEL.sidebarFull);

    if (mainEl !== observedMainEl) {
      attachBubbleObserverToMain(mainEl);
      pendingChatCheck = true;
      if (mainEl) {
        tagAllStructuralRegions({ force: true });
        queueAllVisibleBubbles();
        applyGlobalCSS();
        applyPerChatBackground(detectCurrentChatName() || currentChatName);
        syncAtmosphere();
      } else {
        removeBackgroundOverlay({ destroyVideos: false });
        chatWeatherEngine?.stop(true);
      }
    }

    if (sideEl !== observedSideEl) {
      observedSideEl = sideEl;
      if (sideEl) {
        tagAllStructuralRegions({ force: true });
        applyGlobalCSS();
        applySidebarBackground();
        attachSideStatusObserver(sideEl);
        typingSyncQueued = true;
        scheduleRenderFlush();
      } else {
        attachSideStatusObserver(null);
      }
    }
  };

  handleRootCheck();

  const rootTarget = document.querySelector(SEL.app) || document.body || document.documentElement;
  rootObserver = new MutationObserver((mutations) => {
    // Fast skip: if both #main & #side stay connected and no mutation added an element outside them,
    // avoid querying the entire document on every message/tooltip/emoji tick.
    if (observedMainEl?.isConnected && observedSideEl?.isConnected) {
      let relevant = false;
      for (const m of mutations) {
        if (m.removedNodes.length > 0 && (m.target === rootTarget || m.target === document.body || m.target === document.documentElement)) {
          relevant = true;
          break;
        }
        for (const n of m.addedNodes) {
          if (n.nodeType !== Node.ELEMENT_NODE) continue;
          if (n.id === 'main' || n.id === 'side' || (!observedMainEl.contains(n) && !observedSideEl.contains(n))) {
            relevant = true;
            break;
          }
        }
        if (relevant) break;
      }
      if (!relevant) {
        observerChecksSkipped += 1;
        return;
      }
    }
    const mainEl = document.querySelector(SEL.main);
    const sideEl = document.querySelector(SEL.sidebarFull);
    if (mainEl !== observedMainEl || sideEl !== observedSideEl) {
      handleRootCheck();
    }
  });

  rootObserver.observe(rootTarget, { childList: true, subtree: true });
}

// ---------------------------------------------------------------------------
// THREE-DOT MENU INJECTION
// ---------------------------------------------------------------------------
function setupMenuObserver() {
  if (menuObserver) menuObserver.disconnect();
  menuObserver = new MutationObserver((mutations) => {
    for (const mut of mutations) {
      for (const node of mut.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const menu = node.matches?.(SEL.dropdownMenu) ? node : node.querySelector?.(SEL.dropdownMenu);
        if (menu) {
          requestAnimationFrame(() => {
            if (!tryInjectMenuOption(menu)) {
              setTimeout(() => tryInjectMenuOption(menu), 60);
            }
          });
        }
      }
    }
  });
  menuObserver.observe(document.body || document.documentElement, { childList: true, subtree: true });
}

function tryInjectMenuOption(menuEl) {
  if (!menuEl.isConnected) return false;
  if (!document.querySelector(SEL.header) || !detectCurrentChatName()) return false;
  if (menuEl.querySelector('#wa-theme-menu-item')) return true;

  const itemContainer = menuEl.querySelector('div') || menuEl;
  const existingItem = itemContainer.querySelector('[role="menuitem"]') || itemContainer.querySelector('button');
  if (!existingItem) return false;

  const btn = document.createElement('button');
  btn.id = 'wa-theme-menu-item';
  btn.setAttribute('role', 'menuitem');
  btn.className = existingItem.className;
  btn.setAttribute('aria-label', 'Chat Wallpaper');
  btn.style.cssText = 'display:flex;align-items:center;gap:14px;width:100%;cursor:pointer;background:none;border:none;color:inherit;';
  btn.innerHTML = `
    <span style="display:flex;align-items:center;opacity:.7;flex-shrink:0;">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21 3H3C1.9 3 1 3.9 1 5v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0
                 16H3V5h18v14zm-5-7l-3 3.86L9 10l-4 5h14l-4-5z"/>
      </svg>
    </span>
    <span>Chat Wallpaper &amp; Theme</span>
  `;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const targetChat = detectCurrentChatName() || currentChatName;
    setTimeout(() => openChatSettingsModal(targetChat), 50);
  });

  itemContainer.insertBefore(btn, itemContainer.firstChild);
  return true;
}

// ---------------------------------------------------------------------------
// PER-CHAT SETTINGS MODAL
// ---------------------------------------------------------------------------
async function openChatSettingsModal(chatName) {
  document.getElementById('wa-theme-modal')?.remove();
  urlManager.revokeSlot('modal');

  if (!chatName) {
    showToast('Open a chat first.', 'error');
    return;
  }

  const existing = chatSettings[chatName] || {};
  let pendingWp = null;
  let modalSlides = Array.isArray(existing.wallpaperSlides)
    ? existing.wallpaperSlides.map((sl) => ({ ...sl }))
    : [];
  let modalSlideMode = existing.wallpaperType === 'slideshow';
  let modalSlideCfg = normalizeSlideshowConfig(existing.wallpaperSlideshow || {});
  const pendingNewSlideMediaIds = [];
  const removedSlideMediaIds = [];
  let modalWeatherMode = existing.weatherEffect && existing.weatherEffect !== 'inherit'
    ? existing.weatherEffect
    : 'inherit';

  const modal = document.createElement('div');
  modal.id = 'wa-theme-modal';
  modal.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.72);backdrop-filter:blur(4px);
    z-index:100000;display:flex;align-items:center;justify-content:center;
    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
    overflow-y:auto;padding:20px 12px;
  `;

  const hasExistingWp = Boolean(
    (existing.wallpaperType === 'slideshow' && modalSlides.length > 0) ||
    ((existing.wallpaperType === 'image' || existing.wallpaperType === 'video') && (existing.wallpaperMediaId || existing.wallpaperData))
  );
  const outOverride = Boolean(existing.overrideOutBubble);
  const inOverride = Boolean(existing.overrideInBubble);
  const outColorVal = existing.outBubbleColor || globalSettings.outBubbleColor || '#144d37';
  const outOpacityVal = existing.outBubbleOpacity ?? globalSettings.outBubbleOpacity ?? 100;
  const outBlurVal = existing.blurOutBubble ?? globalSettings.blurOutBubble ?? false;
  const inColorVal = existing.inBubbleColor || globalSettings.inBubbleColor || '#242626';
  const inOpacityVal = existing.inBubbleOpacity ?? globalSettings.inBubbleOpacity ?? 100;
  const inBlurVal = existing.blurInBubble ?? globalSettings.blurInBubble ?? false;
  const tintColorVal = existing.wallpaperTintColor || globalSettings.chatBgTintColor || '#0b141a';
  const tintOpacityVal = existing.wallpaperTintOpacity ?? 0;
  const wpZoomVal = clamp(existing.wallpaperZoom ?? globalSettings.chatBgZoom ?? 100, 100, 200);
  const fxDensityVal = existing.weatherDensity ?? globalSettings.weatherDensity ?? 45;
  const fxPileVal = existing.weatherSnowPile ?? globalSettings.weatherSnowPile ?? 65;
  const fxDripVal = existing.weatherDripRate ?? globalSettings.weatherDripRate ?? 25;
  const fxBubbleOn = existing.weatherBubbleFX != null ? Boolean(existing.weatherBubbleFX) : (globalSettings.weatherBubbleFX !== false);

  modal.innerHTML = `
    <style>
      @keyframes waTIn{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
      #wa-tm-inner{background:rgba(13,20,28,0.95);backdrop-filter:blur(22px) saturate(1.3);border-radius:16px;padding:18px 20px 18px;width:490px;max-width:95vw;max-height:92vh;overflow-y:auto;color:#e9edef;border:1px solid rgba(255,255,255,0.12);box-shadow:inset 0 1px 0 rgba(255,255,255,0.12),0 28px 80px rgba(0,0,0,.68);animation:waTIn .18s cubic-bezier(.22,1,.36,1);}
      #wa-tm-inner button:hover{filter:brightness(1.09);}
      .wa-tm-section{margin-bottom:11px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:11px;padding:10px 12px;}
      .wa-tm-stitle{font-size:10.5px;font-weight:700;color:#00d9ab;text-transform:uppercase;letter-spacing:.55px;margin-bottom:7px;display:flex;align-items:center;justify-content:space-between;}
      .wa-tm-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;}
      .wa-tm-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;}
      .wa-tm-row:last-child{margin-bottom:0;}
      .wa-tm-row label:not(.wa-tm-toggle){color:#cbd5e1;font-size:11.5px;flex:1;}
      .wa-tm-range{flex:1;min-width:0;max-width:118px;accent-color:#00d9ab;cursor:pointer;}
      .wa-tm-rlabel{font-size:10.5px;color:#94a3b8;min-width:34px;text-align:right;flex-shrink:0;}
      .wa-tm-hex{font-family:ui-monospace,Consolas,monospace;font-size:10.5px;color:#8fa3b0;flex:1;}
      .wa-tm-swatch{display:flex;align-items:center;gap:6px;margin-bottom:6px;}
      .wa-tm-color{width:28px;height:22px;border-radius:5px;border:1px solid rgba(255,255,255,0.18);background:#1b2833;padding:1px;cursor:pointer;}
      .wa-tm-toggle{position:relative;display:inline-block;width:34px;height:18px;flex:0 0 34px;}
      .wa-tm-toggle input{opacity:0;width:0;height:0;}
      .wa-tm-slider{position:absolute;cursor:pointer;inset:0;background:#2f404d;border-radius:21px;transition:background .2s;}
      .wa-tm-slider::before{content:'';position:absolute;height:12px;width:12px;left:3px;bottom:3px;background:#cbd5e1;border-radius:50%;transition:transform .2s,background .2s;}
      .wa-tm-toggle input:checked+.wa-tm-slider{background:#00a884;}
      .wa-tm-toggle input:checked+.wa-tm-slider::before{transform:translateX(16px);background:white;}
      .wa-tm-bubble-group{background:rgba(255,255,255,0.03);border-radius:9px;padding:8px 9px;border:1px solid rgba(255,255,255,0.06);min-width:0;}
      .wa-tm-bghead{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;gap:4px;}
      .wa-tm-bglabel{font-size:10.5px;font-weight:700;color:#cbd5e1;letter-spacing:.3px;}
      .wa-tm-fields.is-disabled{opacity:.38;pointer-events:none;}
      .wa-tm-fx-pills{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-bottom:7px;}
      .wa-tm-fx-pill{padding:5px 2px;border-radius:7px;border:1px solid rgba(255,255,255,0.1);background:#17232f;color:#cbd5e1;font-size:10.5px;font-weight:600;cursor:pointer;white-space:nowrap;}
      .wa-tm-fx-pill.active{background:linear-gradient(135deg,rgba(0,217,171,.2),rgba(56,189,248,.18));border-color:#38bdf8;color:#fff;}
      .wa-tm-slide-strip{display:flex;gap:5px;overflow-x:auto;padding:4px 0 2px;scrollbar-width:thin;}
      .wa-tm-slide-item{position:relative;flex:0 0 46px;height:46px;border-radius:6px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);background:#0c141d;}
      .wa-tm-slide-item img{width:100%;height:100%;object-fit:cover;display:block;}
      .wa-tm-slide-del{position:absolute;top:1px;right:1px;width:15px;height:15px;border-radius:50%;border:none;background:rgba(0,0,0,0.72);color:#fff;font-size:9px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;}
      .wa-tm-btn{flex:1;padding:6px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.12);background:#17232f;color:#e9edef;cursor:pointer;font-size:11px;font-weight:500;}
      .wa-tm-btn.is-active{border-color:#00d9ab;background:rgba(0,217,171,0.16);color:#00d9ab;}
    </style>

    <div id="wa-tm-inner">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div style="width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,rgba(0,217,171,.22),rgba(56,189,248,.2));border:1px solid rgba(56,189,248,.32);display:flex;align-items:center;justify-content:center;font-size:15px;">✨</div>
          <div style="min-width:0;">
            <div style="font-size:15px;font-weight:650;letter-spacing:-0.1px;">Chat Theme</div>
            <div style="font-size:11.5px;color:#00d9ab;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHTML(chatName)}</div>
          </div>
        </div>
        <button id="wa-modal-close" aria-label="Close" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:8px;color:#94a3b8;font-size:14px;cursor:pointer;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">✕</button>
      </div>

      <div class="wa-tm-section">
        <div class="wa-tm-stitle"><span>Wallpaper, Slideshow &amp; Tint</span><span id="wa-modal-slide-count" style="color:#94a3b8;font-weight:500;text-transform:none;"></span></div>
        <div id="wa-modal-preview" style="
          width:100%;height:96px;border-radius:9px;background:#090e14;border:1px solid rgba(255,255,255,0.08);
          margin-bottom:8px;overflow:hidden;position:relative;
          display:flex;align-items:center;justify-content:center;color:#64748b;font-size:12px;
        ">${hasExistingWp ? 'Loading preview…' : 'Inheriting global wallpaper'}</div>
        <div style="display:flex;gap:5px;margin-bottom:8px;">
          <button id="wa-btn-img" class="wa-tm-btn">📷 Image</button>
          <button id="wa-btn-vid" class="wa-tm-btn">🎬 Video</button>
          <button id="wa-btn-slides" class="wa-tm-btn ${modalSlideMode ? 'is-active' : ''}">🎞 Slideshow</button>
          <button id="wa-btn-wp-remove" style="padding:6px 10px;border-radius:7px;display:${hasExistingWp ? 'inline-block' : 'none'};
            border:1px solid rgba(251,113,133,0.4);background:rgba(251,113,133,0.1);color:#fb7185;cursor:pointer;font-size:11.5px;" title="Remove chat wallpaper">✕</button>
        </div>
        <input type="file" id="wa-file-img" accept="image/jpeg,image/png,image/gif,image/webp" style="display:none">
        <input type="file" id="wa-file-vid" accept="video/mp4,video/webm" style="display:none">
        <input type="file" id="wa-file-slides" accept="image/jpeg,image/png,image/gif,image/webp" multiple style="display:none">
        <input type="file" id="wa-file-folder" webkitdirectory directory multiple style="display:none">

        <div id="wa-modal-slide-panel" style="display:${modalSlideMode ? 'block' : 'none'};background:rgba(0,0,0,0.22);border:1px solid rgba(255,255,255,0.07);border-radius:8px;padding:8px;margin-bottom:8px;">
          <div style="display:flex;gap:5px;margin-bottom:7px;">
            <button id="wa-slide-add-imgs" class="wa-tm-btn">➕ Images (max ${WA_SLIDESHOW_MAX_IMAGES})</button>
            <button id="wa-slide-add-folder" class="wa-tm-btn">📁 Folder</button>
            <button id="wa-slide-clear" style="padding:5px 8px;border-radius:7px;border:1px solid rgba(251,113,133,0.35);background:rgba(251,113,133,0.08);color:#fb7185;font-size:11px;cursor:pointer;">Clear</button>
          </div>
          <div class="wa-tm-row">
            <label>Interval</label>
            <input type="range" id="wa-slide-interval" min="3" max="300" value="${modalSlideCfg.intervalSec}" class="wa-tm-range">
            <span class="wa-tm-rlabel" id="wa-slide-interval-val">${modalSlideCfg.intervalSec}s</span>
          </div>
          <div class="wa-tm-row">
            <label>Fade</label>
            <input type="range" id="wa-slide-fade" min="300" max="3000" step="100" value="${modalSlideCfg.transitionMs}" class="wa-tm-range">
            <span class="wa-tm-rlabel" id="wa-slide-fade-val">${(modalSlideCfg.transitionMs / 1000).toFixed(1)}s</span>
          </div>
          <div class="wa-tm-row">
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="wa-slide-shuffle" ${modalSlideCfg.order === 'shuffle' ? 'checked' : ''} style="accent-color:#00d9ab;">
              Shuffle order
            </label>
            <span id="wa-slide-status" style="font-size:10.5px;color:#94a3b8;">${modalSlides.length}/${WA_SLIDESHOW_MAX_IMAGES} images</span>
          </div>
          <div id="wa-modal-slide-strip" class="wa-tm-slide-strip"></div>
        </div>

        <div class="wa-tm-row">
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input type="checkbox" id="wa-opt-blur" ${existing.wallpaperBlur ? 'checked' : ''} style="accent-color:#00d9ab;">
            Blur wallpaper
          </label>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="color" id="wa-opt-tint-color" class="wa-tm-color" value="${tintColorVal}">
            <input type="range" id="wa-opt-tint-opacity" min="0" max="85" value="${tintOpacityVal}" class="wa-tm-range">
            <span class="wa-tm-rlabel" id="wa-opt-tint-opacity-val">${tintOpacityVal}%</span>
          </div>
        </div>
        <div class="wa-tm-row" style="margin-top:6px;">
          <label>Zoom / fill crop</label>
          <input type="range" id="wa-opt-wp-zoom" min="100" max="200" step="2" value="${wpZoomVal}" class="wa-tm-range">
          <span class="wa-tm-rlabel" id="wa-opt-wp-zoom-val">${wpZoomVal}%</span>
        </div>
      </div>

      <div class="wa-tm-section">
        <div class="wa-tm-stitle">Weather FX Override</div>
        <div class="wa-tm-fx-pills" id="wa-modal-fx-pills">
          <button type="button" class="wa-tm-fx-pill ${modalWeatherMode === 'inherit' ? 'active' : ''}" data-mfx="inherit">Inherit</button>
          <button type="button" class="wa-tm-fx-pill ${modalWeatherMode === 'off' ? 'active' : ''}" data-mfx="off">Off</button>
          <button type="button" class="wa-tm-fx-pill ${modalWeatherMode === 'snow' ? 'active' : ''}" data-mfx="snow">❄️ Snow</button>
          <button type="button" class="wa-tm-fx-pill ${modalWeatherMode === 'rain' ? 'active' : ''}" data-mfx="rain">🌧️ Rain</button>
          <button type="button" class="wa-tm-fx-pill ${modalWeatherMode === 'sakura' ? 'active' : ''}" data-mfx="sakura">🌸 Sakura</button>
        </div>
        <div id="wa-modal-fx-extra" style="display:${modalWeatherMode === 'snow' || modalWeatherMode === 'rain' || modalWeatherMode === 'sakura' ? 'block' : 'none'};">
          <div class="wa-tm-row">
            <label>Intensity</label>
            <input type="range" id="wa-fx-density" min="10" max="100" value="${fxDensityVal}" class="wa-tm-range">
            <span class="wa-tm-rlabel" id="wa-fx-density-val">${fxDensityVal}%</span>
          </div>
          <div class="wa-tm-row">
            <label>Snow pile</label>
            <input type="range" id="wa-fx-pile" min="10" max="100" value="${fxPileVal}" class="wa-tm-range">
            <span class="wa-tm-rlabel" id="wa-fx-pile-val">${fxPileVal}%</span>
          </div>
          <div class="wa-tm-row">
            <label>Drip rate</label>
            <input type="range" id="wa-fx-drip" min="0" max="100" value="${fxDripVal}" class="wa-tm-range">
            <span class="wa-tm-rlabel" id="wa-fx-drip-val">${fxDripVal}%</span>
          </div>
          <div class="wa-tm-row">
            <label>Bubble &amp; typing box caps</label>
            <label class="wa-tm-toggle">
              <input type="checkbox" id="wa-fx-bubble" ${fxBubbleOn ? 'checked' : ''}>
              <span class="wa-tm-slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="wa-tm-section">
        <div class="wa-tm-stitle">Bubble Overrides</div>
        <div class="wa-tm-grid">
          <div class="wa-tm-bubble-group">
            <div class="wa-tm-bghead">
              <span class="wa-tm-bglabel">↑ Sent</span>
              <label class="wa-tm-toggle" title="Override global sent style">
                <input type="checkbox" id="wa-opt-out-override" ${outOverride ? 'checked' : ''}>
                <span class="wa-tm-slider"></span>
              </label>
            </div>
            <div id="wa-out-fields" class="wa-tm-fields ${outOverride ? '' : 'is-disabled'}">
              <div class="wa-tm-swatch">
                <input type="color" id="wa-opt-out-color" class="wa-tm-color" value="${outColorVal}">
                <span class="wa-tm-hex" id="wa-opt-out-hex">${outColorVal}</span>
              </div>
              <div class="wa-tm-row">
                <input type="range" id="wa-opt-out-opacity" min="0" max="100" value="${outOpacityVal}" class="wa-tm-range">
                <span class="wa-tm-rlabel" id="wa-opt-out-opacity-val">${outOpacityVal}%</span>
              </div>
              <div class="wa-tm-row">
                <label>Blur glass</label>
                <label class="wa-tm-toggle">
                  <input type="checkbox" id="wa-opt-out-blur" ${outBlurVal ? 'checked' : ''}>
                  <span class="wa-tm-slider"></span>
                </label>
              </div>
            </div>
          </div>

          <div class="wa-tm-bubble-group">
            <div class="wa-tm-bghead">
              <span class="wa-tm-bglabel">↓ Received</span>
              <label class="wa-tm-toggle" title="Override global received style">
                <input type="checkbox" id="wa-opt-in-override" ${inOverride ? 'checked' : ''}>
                <span class="wa-tm-slider"></span>
              </label>
            </div>
            <div id="wa-in-fields" class="wa-tm-fields ${inOverride ? '' : 'is-disabled'}">
              <div class="wa-tm-swatch">
                <input type="color" id="wa-opt-in-color" class="wa-tm-color" value="${inColorVal}">
                <span class="wa-tm-hex" id="wa-opt-in-hex">${inColorVal}</span>
              </div>
              <div class="wa-tm-row">
                <input type="range" id="wa-opt-in-opacity" min="0" max="100" value="${inOpacityVal}" class="wa-tm-range">
                <span class="wa-tm-rlabel" id="wa-opt-in-opacity-val">${inOpacityVal}%</span>
              </div>
              <div class="wa-tm-row">
                <label>Blur glass</label>
                <label class="wa-tm-toggle">
                  <input type="checkbox" id="wa-opt-in-blur" ${inBlurVal ? 'checked' : ''}>
                  <span class="wa-tm-slider"></span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:7px;">
        <button id="wa-save-chat" style="flex:1;padding:9px 12px;border-radius:9px;background:#00a884;border:none;color:white;cursor:pointer;font-size:12.5px;font-weight:600;">Save Chat Theme</button>
        <button id="wa-delete-chat" style="padding:9px 13px;border-radius:9px;border:1px solid rgba(251,113,133,0.45);background:rgba(251,113,133,0.08);color:#fb7185;cursor:pointer;font-size:12px;font-weight:600;">Reset</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  let savedModal = false;
  async function closeModal() {
    document.removeEventListener('keydown', onKeyDown);
    const prevVid = modal.querySelector('#wa-modal-preview video');
    if (prevVid) disposeVideoElement(prevVid);
    urlManager.revokeSlot('modal');
    if (!savedModal && pendingNewSlideMediaIds.length) {
      await deleteMediaKeys(pendingNewSlideMediaIds).catch(() => {});
    }
    modal.remove();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') closeModal();
  }
  document.addEventListener('keydown', onKeyDown);

  document.getElementById('wa-modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  const slidePanel = document.getElementById('wa-modal-slide-panel');
  const slideStrip = document.getElementById('wa-modal-slide-strip');
  const slideStatus = document.getElementById('wa-slide-status');
  const slideCountHead = document.getElementById('wa-modal-slide-count');
  const slidesModeBtn = document.getElementById('wa-btn-slides');
  const removeBtn = document.getElementById('wa-btn-wp-remove');

  const renderModalPreview = (type, srcUrl) => {
    const el = document.getElementById('wa-modal-preview');
    if (!el) return;
    const oldV = el.querySelector('video');
    if (oldV) disposeVideoElement(oldV);
    el.innerHTML = '';
    if (type === 'slideshow') {
      if (!modalSlides.length) {
        el.textContent = 'Add images or select a folder below';
        return;
      }
      const firstThumb = modalSlides[0].thumb;
      if (firstThumb) {
        const img = document.createElement('img');
        img.src = firstThumb;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
        el.appendChild(img);
      } else {
        el.textContent = `Slideshow (${modalSlides.length} images)`;
      }
      return;
    }
    if (!type || !srcUrl) {
      el.textContent = 'Inheriting global wallpaper';
      return;
    }
    if (type === 'video') {
      const v = document.createElement('video');
      v.src = srcUrl;
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      v.style.cssText = 'width:100%;height:100%;object-fit:cover;';
      el.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = srcUrl;
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
      el.appendChild(img);
    }
  };

  const renderModalSlides = () => {
    if (slideStatus) slideStatus.textContent = `${modalSlides.length}/${WA_SLIDESHOW_MAX_IMAGES} images`;
    if (slideCountHead) slideCountHead.textContent = modalSlideMode ? `${modalSlides.length} slides` : '';
    if (!slideStrip) return;
    slideStrip.innerHTML = '';
    modalSlides.forEach((sl, idx) => {
      const cell = document.createElement('div');
      cell.className = 'wa-tm-slide-item';
      if (sl.thumb) {
        const img = document.createElement('img');
        img.src = sl.thumb;
        img.title = sl.name || `Slide ${idx + 1}`;
        cell.appendChild(img);
      }
      const del = document.createElement('button');
      del.className = 'wa-tm-slide-del';
      del.textContent = '✕';
      del.addEventListener('click', () => {
        const [removed] = modalSlides.splice(idx, 1);
        if (removed?.mediaId) removedSlideMediaIds.push(removed.mediaId);
        renderModalSlides();
        renderModalPreview('slideshow', null);
      });
      cell.appendChild(del);
      slideStrip.appendChild(cell);
    });
    if (modalSlideMode) {
      removeBtn.style.display = modalSlides.length ? 'inline-block' : 'none';
    }
  };

  if (modalSlideMode) {
    renderModalPreview('slideshow', null);
    renderModalSlides();
  } else if (hasExistingWp) {
    urlManager.resolveUrl('modal', {
      mediaId: existing.wallpaperMediaId,
      data: existing.wallpaperData,
      type: existing.wallpaperType,
    }).then((url) => {
      if (modal.isConnected && url) renderModalPreview(existing.wallpaperType, url);
    });
  }

  const fileImg = document.getElementById('wa-file-img');
  const fileVid = document.getElementById('wa-file-vid');
  const fileSlides = document.getElementById('wa-file-slides');
  const fileFolder = document.getElementById('wa-file-folder');

  document.getElementById('wa-btn-img').addEventListener('click', () => fileImg.click());
  document.getElementById('wa-btn-vid').addEventListener('click', () => fileVid.click());
  slidesModeBtn.addEventListener('click', () => {
    modalSlideMode = true;
    slidesModeBtn.classList.add('is-active');
    slidePanel.style.display = 'block';
    renderModalSlides();
    renderModalPreview('slideshow', null);
  });
  document.getElementById('wa-slide-add-imgs').addEventListener('click', () => fileSlides.click());
  document.getElementById('wa-slide-add-folder').addEventListener('click', () => fileFolder.click());
  document.getElementById('wa-slide-clear').addEventListener('click', () => {
    for (const sl of modalSlides) if (sl.mediaId) removedSlideMediaIds.push(sl.mediaId);
    modalSlides = [];
    renderModalSlides();
    renderModalPreview('slideshow', null);
  });

  async function handleModalSlideBatch(files) {
    if (!files || !files.length) return;
    if (slideStatus) slideStatus.textContent = 'Optimizing…';
    try {
      const res = await processSlideshowBatch(files, {
        scope: 'cslide',
        existingCount: modalSlides.length,
        onProgress: (cur, total) => {
          if (slideStatus) slideStatus.textContent = `Optimizing ${cur}/${total}…`;
        },
        saveToStorage: true,
      });
      for (const sl of res.slides) {
        pendingNewSlideMediaIds.push(sl.mediaId);
        modalSlides.push(sl);
      }
      modalSlideMode = true;
      slidesModeBtn.classList.add('is-active');
      slidePanel.style.display = 'block';
      pendingWp = null;
      renderModalSlides();
      renderModalPreview('slideshow', null);
      if (res.skippedLimit > 0) {
        showToast(`Added ${res.slides.length} (capped at ${WA_SLIDESHOW_MAX_IMAGES})`, 'success');
      }
    } catch (e) {
      error('Slideshow import failed:', e);
      showToast('Failed to import slideshow images.', 'error');
      renderModalSlides();
    }
  }

  fileSlides.addEventListener('change', (e) => { handleModalSlideBatch(e.target.files); e.target.value = ''; });
  fileFolder.addEventListener('change', (e) => { handleModalSlideBatch(e.target.files); e.target.value = ''; });

  async function handleModalUpload(file, kind) {
    if (!file) return;
    const previewEl = document.getElementById('wa-modal-preview');
    if (previewEl) previewEl.textContent = kind === 'image' ? 'Optimizing image…' : 'Loading video…';
    try {
      const processed = await processWallpaperFile(file, kind);
      pendingWp = processed;
      modalSlideMode = false;
      slidesModeBtn.classList.remove('is-active');
      slidePanel.style.display = 'none';
      const previewUrl = await urlManager.resolveUrl('modal', { data: processed.dataUrl, type: kind });
      if (modal.isConnected && previewUrl) {
        renderModalPreview(kind, previewUrl);
        removeBtn.style.display = 'inline-block';
      }
    } catch (e) {
      error('Modal file processing failed:', e);
      showToast('Failed to load media file.', 'error');
      renderModalPreview(null, null);
    }
  }

  fileImg.addEventListener('change', (e) => handleModalUpload(e.target.files[0], 'image'));
  fileVid.addEventListener('change', (e) => handleModalUpload(e.target.files[0], 'video'));

  removeBtn.addEventListener('click', () => {
    pendingWp = { type: '__removed__' };
    modalSlideMode = false;
    slidesModeBtn.classList.remove('is-active');
    slidePanel.style.display = 'none';
    for (const sl of modalSlides) if (sl.mediaId) removedSlideMediaIds.push(sl.mediaId);
    modalSlides = [];
    urlManager.revokeSlot('modal');
    renderModalPreview(null, null);
    removeBtn.style.display = 'none';
  });

  // Slideshow & FX slider bindings
  const bindRange = (id, labelId, fmt) => {
    const inp = document.getElementById(id);
    const lbl = document.getElementById(labelId);
    if (inp && lbl) inp.addEventListener('input', () => { lbl.textContent = fmt(inp.value); });
  };
  bindRange('wa-slide-interval', 'wa-slide-interval-val', (v) => `${v}s`);
  bindRange('wa-slide-fade', 'wa-slide-fade-val', (v) => `${(Number(v) / 1000).toFixed(1)}s`);
  bindRange('wa-opt-tint-opacity', 'wa-opt-tint-opacity-val', (v) => `${v}%`);
  bindRange('wa-opt-wp-zoom', 'wa-opt-wp-zoom-val', (v) => `${v}%`);
  bindRange('wa-opt-out-opacity', 'wa-opt-out-opacity-val', (v) => `${v}%`);
  bindRange('wa-opt-in-opacity', 'wa-opt-in-opacity-val', (v) => `${v}%`);
  bindRange('wa-fx-density', 'wa-fx-density-val', (v) => `${v}%`);
  bindRange('wa-fx-pile', 'wa-fx-pile-val', (v) => `${v}%`);
  bindRange('wa-fx-drip', 'wa-fx-drip-val', (v) => `${v}%`);

  const fxExtra = document.getElementById('wa-modal-fx-extra');
  document.querySelectorAll('#wa-modal-fx-pills .wa-tm-fx-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalWeatherMode = btn.dataset.mfx || 'inherit';
      document.querySelectorAll('#wa-modal-fx-pills .wa-tm-fx-pill').forEach((b) => b.classList.toggle('active', b === btn));
      if (fxExtra) fxExtra.style.display = (modalWeatherMode === 'snow' || modalWeatherMode === 'rain' || modalWeatherMode === 'sakura') ? 'block' : 'none';
    });
  });

  const outColorInput = document.getElementById('wa-opt-out-color');
  const outHexEl = document.getElementById('wa-opt-out-hex');
  outColorInput?.addEventListener('input', () => { if (outHexEl) outHexEl.textContent = outColorInput.value.toLowerCase(); });
  const inColorInput = document.getElementById('wa-opt-in-color');
  const inHexEl = document.getElementById('wa-opt-in-hex');
  inColorInput?.addEventListener('input', () => { if (inHexEl) inHexEl.textContent = inColorInput.value.toLowerCase(); });

  const outOverrideChk = document.getElementById('wa-opt-out-override');
  const outFields = document.getElementById('wa-out-fields');
  outOverrideChk.addEventListener('change', () => {
    outFields.classList.toggle('is-disabled', !outOverrideChk.checked);
  });

  const inOverrideChk = document.getElementById('wa-opt-in-override');
  const inFields = document.getElementById('wa-in-fields');
  inOverrideChk.addEventListener('change', () => {
    inFields.classList.toggle('is-disabled', !inOverrideChk.checked);
  });

  document.getElementById('wa-save-chat').addEventListener('click', async () => {
    const saveBtn = document.getElementById('wa-save-chat');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';

    try {
      const next = { ...existing, updatedAt: Date.now() };
      delete next.wallpaperData;

      const oldMediaId = existing.wallpaperMediaId || null;
      const oldSlideIds = Array.isArray(existing.wallpaperSlides)
        ? existing.wallpaperSlides.map((s) => s?.mediaId).filter(Boolean)
        : [];

      if (pendingWp?.type === '__removed__') {
        next.wallpaperType = null;
        next.wallpaperMediaId = null;
        next.wallpaperThumb = null;
        next.wallpaperSlides = [];
        next.wallpaperSlideshow = null;
        next.wallpaperBlur = false;
      } else if (modalSlideMode && modalSlides.length > 0) {
        next.wallpaperType = 'slideshow';
        next.wallpaperMediaId = null;
        next.wallpaperThumb = modalSlides[0]?.thumb || null;
        next.wallpaperSlides = modalSlides.map((s) => ({ mediaId: s.mediaId, thumb: s.thumb || null, name: s.name || '' }));
        next.wallpaperSlideshow = normalizeSlideshowConfig({
          intervalSec: parseInt(document.getElementById('wa-slide-interval').value, 10) || 15,
          transitionMs: parseInt(document.getElementById('wa-slide-fade').value, 10) || 1200,
          order: document.getElementById('wa-slide-shuffle').checked ? 'shuffle' : 'sequential',
        });
        next.wallpaperBlur = document.getElementById('wa-opt-blur').checked;
      } else if (pendingWp?.dataUrl) {
        const newMediaId = generateMediaId('chat');
        await saveMediaPayload(newMediaId, pendingWp);
        next.wallpaperType = pendingWp.type;
        next.wallpaperMediaId = newMediaId;
        next.wallpaperThumb = pendingWp.thumbDataUrl || null;
        next.wallpaperSlides = [];
        next.wallpaperSlideshow = null;
        next.wallpaperBlur = document.getElementById('wa-opt-blur').checked;
      } else if (next.wallpaperMediaId) {
        next.wallpaperBlur = document.getElementById('wa-opt-blur').checked;
      } else if (modalSlideMode && modalSlides.length === 0) {
        next.wallpaperType = null;
        next.wallpaperMediaId = null;
        next.wallpaperSlides = [];
        next.wallpaperSlideshow = null;
      }

      next.wallpaperTintColor = document.getElementById('wa-opt-tint-color').value;
      next.wallpaperTintOpacity = parseInt(document.getElementById('wa-opt-tint-opacity').value, 10) || 0;
      next.wallpaperZoom = clamp(parseInt(document.getElementById('wa-opt-wp-zoom').value, 10) || 100, 100, 200);

      next.weatherEffect = modalWeatherMode;
      if (modalWeatherMode === 'snow' || modalWeatherMode === 'rain' || modalWeatherMode === 'sakura') {
        next.weatherDensity = parseInt(document.getElementById('wa-fx-density').value, 10);
        next.weatherSnowPile = parseInt(document.getElementById('wa-fx-pile').value, 10);
        next.weatherDripRate = parseInt(document.getElementById('wa-fx-drip').value, 10);
        next.weatherBubbleFX = document.getElementById('wa-fx-bubble').checked;
      } else {
        next.weatherDensity = null;
        next.weatherSnowPile = null;
        next.weatherDripRate = null;
        next.weatherBubbleFX = null;
      }

      next.overrideOutBubble = outOverrideChk.checked;
      next.outBubbleColor = document.getElementById('wa-opt-out-color').value;
      next.outBubbleOpacity = parseInt(document.getElementById('wa-opt-out-opacity').value, 10);
      next.blurOutBubble = document.getElementById('wa-opt-out-blur').checked;

      next.overrideInBubble = inOverrideChk.checked;
      next.inBubbleColor = document.getElementById('wa-opt-in-color').value;
      next.inBubbleOpacity = parseInt(document.getElementById('wa-opt-in-opacity').value, 10);
      next.blurInBubble = document.getElementById('wa-opt-in-blur').checked;

      const hasAnySetting =
        Boolean(next.wallpaperMediaId) ||
        (next.wallpaperType === 'slideshow' && next.wallpaperSlides?.length > 0) ||
        (next.weatherEffect && next.weatherEffect !== 'inherit') ||
        next.overrideOutBubble ||
        next.overrideInBubble ||
        next.wallpaperTintOpacity > 0;

      savedModal = true;
      if (hasAnySetting) {
        await persistChatSettings(chatName, next);
        if (next.wallpaperType === 'video' && next.wallpaperMediaId) {
          prewarmMediaRef({ mediaId: next.wallpaperMediaId, type: 'video' }, { warmVideoElement: true });
        }
      } else {
        await deleteChatSettings(chatName);
      }

      const refs = collectReferencedMediaIds(globalSettings, chatSettings);
      const cleanupIds = [...oldSlideIds, ...removedSlideMediaIds, ...(oldMediaId ? [oldMediaId] : [])]
        .filter((id) => id && !refs.has(id));
      for (const id of cleanupIds) {
        disposePooledVideo(id);
        urlManager.invalidateKey(id);
      }
      if (cleanupIds.length) await deleteMediaKeys(cleanupIds);

      await applyPerChatBackground(chatName);
      pendingAllBubbles = true;
      flushRenderQueue();
      syncAtmosphere();
      showToast('Chat theme saved!', 'success');
      closeModal();
    } catch (e) {
      error('Failed saving chat theme:', e);
      showToast('Failed to save chat theme.', 'error');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Chat Theme';
    }
  });

  document.getElementById('wa-delete-chat').addEventListener('click', async () => {
    savedModal = true;
    await deleteChatSettings(chatName);
    await applyPerChatBackground(chatName);
    pendingAllBubbles = true;
    flushRenderQueue();
    syncAtmosphere();
    showToast('Chat reset to global theme!', 'success');
    closeModal();
  });
}

function showToast(text, type) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position:fixed;bottom:30px;left:50%;transform:translateX(-50%);
    background:${type === 'success' ? '#00a884' : '#ea0038'};color:white;
    padding:10px 22px;border-radius:8px;font-weight:600;font-size:13px;
    box-shadow:0 8px 24px rgba(0,0,0,0.35);z-index:100001;
    animation:waTIn .18s ease;
  `;
  toast.textContent = text;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

// ---------------------------------------------------------------------------
// ATMOSPHERE ENGINE v3 (SCROLL-LOCKED DOM CAPS + DUAL CHAT & SIDEBAR CANVAS)
// Bubble & card snow caps + rain rim sheens + hanging drips live inside the
// scrolling DOM element so Chrome's GPU compositor moves them at 120Hz with
// ZERO teleporting or lag during scrolling!
// ---------------------------------------------------------------------------
function resolvedChatWeather(chatName) {
  if (!globalSettings.enabled || globalSettings.performanceMode) {
    return { effect: 'off', density: 45, snowPile: 65, dripRate: 25, bubbleFX: false };
  }
  const cs = chatName ? chatSettings[chatName] : null;
  const overrideFx = cs?.weatherEffect;
  const effect = overrideFx && overrideFx !== 'inherit'
    ? overrideFx
    : (globalSettings.weatherEffect || 'off');
  if (effect !== 'snow' && effect !== 'rain' && effect !== 'sakura') {
    return { effect: 'off', density: 45, snowPile: 65, dripRate: 25, bubbleFX: false };
  }
  return {
    effect,
    density: clamp(cs?.weatherDensity ?? globalSettings.weatherDensity ?? 45, 10, 100),
    snowPile: clamp(cs?.weatherSnowPile ?? globalSettings.weatherSnowPile ?? 65, 10, 100),
    dripRate: clamp(cs?.weatherDripRate ?? globalSettings.weatherDripRate ?? 25, 0, 100),
    bubbleFX: cs?.weatherBubbleFX != null ? Boolean(cs.weatherBubbleFX) : (globalSettings.weatherBubbleFX !== false),
  };
}

function resolvedSidebarWeather() {
  if (!globalSettings.enabled || globalSettings.performanceMode) {
    return { effect: 'off', density: 35, snowPile: 55, dripRate: 18, bubbleFX: false };
  }
  const mode = globalSettings.sidebarWeatherEffect || 'inherit';
  const effect = mode === 'inherit' ? (globalSettings.weatherEffect || 'off') : mode;
  if (effect !== 'snow' && effect !== 'rain' && effect !== 'sakura') {
    return { effect: 'off', density: 35, snowPile: 55, dripRate: 18, bubbleFX: false };
  }
  return {
    effect,
    density: clamp(globalSettings.sidebarWeatherDensity ?? 35, 10, 100),
    snowPile: clamp(globalSettings.weatherSnowPile ?? 65, 10, 100) * 0.78,
    dripRate: Math.round(clamp(globalSettings.weatherDripRate ?? 25, 0, 100) * 0.65),
    bubbleFX: globalSettings.sidebarWeatherCards !== false,
  };
}

function shouldWeatherAnimateFor(cfg) {
  if (!cfg || (cfg.effect !== 'snow' && cfg.effect !== 'rain' && cfg.effect !== 'sakura')) return false;
  if (document.hidden) return false;
  if (globalSettings.pauseVideoWhenUnfocused && !document.hasFocus()) return false;
  return true;
}

function getSakuraSprites() {
  if (weatherSakuraSprites) return weatherSakuraSprites;
  const makePetal = (tip, mid, base, glow) => {
    const c = document.createElement('canvas');
    c.width = 28;
    c.height = 28;
    const g = c.getContext('2d');
    if (g) {
      g.translate(14, 14);
      const grad = g.createLinearGradient(0, -10, 0, 10);
      grad.addColorStop(0, tip);
      grad.addColorStop(0.55, mid);
      grad.addColorStop(1, base);
      g.fillStyle = grad;
      g.shadowColor = glow;
      g.shadowBlur = 4;
      // Authentic notched cherry-blossom petal silhouette
      g.beginPath();
      g.moveTo(0, -6.5);
      g.bezierCurveTo(2.4, -11.5, 9.2, -8.5, 7.6, 0.4);
      g.bezierCurveTo(6.6, 6.2, 2.2, 9.8, 0, 10.6);
      g.bezierCurveTo(-2.2, 9.8, -6.6, 6.2, -7.6, 0.4);
      g.bezierCurveTo(-9.2, -8.5, -2.4, -11.5, 0, -6.5);
      g.closePath();
      g.fill();
      g.shadowBlur = 0;
      g.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      g.lineWidth = 0.7;
      g.stroke();
    }
    return c;
  };
  weatherSakuraSprites = [
    makePetal('#fff5f8', '#fbcfe8', '#f472b6', 'rgba(244,114,182,0.35)'),
    makePetal('#fff1f2', '#fda4af', '#ec4899', 'rgba(251,113,133,0.32)'),
  ];
  return weatherSakuraSprites;
}

function buildSakuraSvgMarkup(width, radius, seed, densityFactor) {
  const safeW = Math.max(40, Math.round(width));
  const r = Math.min(radius, safeW * 0.42);
  const svgH = 14;
  const baseLine = svgH - 3;
  const span = Math.max(20, safeW - r * 0.4 - 16);
  const slots = Math.max(2, Math.min(9, Math.round((safeW / 68) * (0.65 + densityFactor * 0.6))));
  const petals = [];
  for (let i = 0; i < slots; i++) {
    const hash = Math.abs(Math.sin(seed * 17.3 + i * 31.7));
    const hash2 = Math.abs(Math.cos(seed * 11.1 + i * 19.3));
    const hash3 = Math.abs(Math.sin(seed * 7.9 + i * 47.1));
    if (i > 0 && hash3 < 0.28) continue; // natural irregular clustering, never a rigid row
    const u = Math.min(0.96, Math.max(0.04, (i + hash * 0.85) / slots));
    const x = r * 0.2 + 8 + u * span;
    const cornerDrop = exactCornerDrop(x, 0, safeW, r) * 0.55;
    const y = baseLine + cornerDrop - hash2 * 1.8;
    const rot = -58 + hash * 116;
    const sc = 0.62 + hash2 * 0.52;
    const fill = i % 2 === 0 ? '#fbcfe8' : '#f9a8d4';
    const edge = i % 2 === 0 ? '#fff5f8' : '#fce7f3';
    petals.push(
      `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(2)})">` +
      `<path d="M0,-3.2 C1.5,-6 5.2,-4.4 4.2,0.4 C3.4,3.5 1.1,5 0,5.4 C-1.1,5 -3.4,3.5 -4.2,0.4 C-5.2,-4.4 -1.5,-6 0,-3.2 Z" fill="${fill}" stroke="${edge}" stroke-width="0.55" opacity="0.93"/>` +
      `</g>`
    );
  }
  if (!petals.length) {
    const cx = safeW * 0.5;
    petals.push(`<g transform="translate(${cx.toFixed(1)},${(baseLine - 0.5).toFixed(1)}) rotate(18) scale(0.85)"><path d="M0,-3.2 C1.5,-6 5.2,-4.4 4.2,0.4 C3.4,3.5 1.1,5 0,5.4 C-1.1,5 -3.4,3.5 -4.2,0.4 C-5.2,-4.4 -1.5,-6 0,-3.2 Z" fill="#fbcfe8" stroke="#fff5f8" stroke-width="0.55" opacity="0.92"/></g>`);
  }
  return `<svg viewBox="0 0 ${safeW} ${svgH}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${petals.join('')}</svg>`;
}

function getSnowSprite() {
  if (weatherSnowSprite) return weatherSnowSprite;
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const gctx = c.getContext('2d');
  if (gctx) {
    const grad = gctx.createRadialGradient(8, 8, 0.8, 8, 8, 7.6);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(232, 244, 255, 0.82)');
    grad.addColorStop(1, 'rgba(219, 234, 254, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 16, 16);
  }
  weatherSnowSprite = c;
  return c;
}

function getSurfaceMeta(el) {
  if (!el) return { seed: 1.73, pile: 0.74, wet: 0.6, radius: null, capKey: '' };
  let meta = bubbleWeatherMeta.get(el);
  if (!meta) {
    meta = {
      seed: ((nextBubbleSeed++ * 2.6180339) % 10) + 0.37,
      pile: 0.68 + ((nextBubbleSeed * 0.19) % 0.24),
      wet: 0.55,
      radius: null,
      capKey: '',
    };
    bubbleWeatherMeta.set(el, meta);
  }
  return meta;
}

function exactCornerDrop(x, left, right, radius) {
  const r = Math.min(radius, (right - left) * 0.5);
  if (r <= 1) return 0;
  const dxLeft = x - (left + r);
  if (dxLeft < 0) return r - Math.sqrt(Math.max(0, r * r - dxLeft * dxLeft));
  const dxRight = x - (right - r);
  if (dxRight > 0) return r - Math.sqrt(Math.max(0, r * r - dxRight * dxRight));
  return 0;
}

function buildSnowSvgMarkup(width, radius, seed, maxThickness, gradId) {
  const safeW = Math.max(40, Math.round(width));
  const r = Math.min(radius, safeW * 0.42);
  const inset = Math.min(r * 0.16, 3);
  const xStart = inset;
  const xEnd = safeW - inset;
  const span = xEnd - xStart;
  const svgH = 12;
  const baseLine = svgH - 2;
  const step = Math.max(5, Math.min(9, span / 24));
  const pts = [];

  for (let x = xStart; x <= xEnd + 0.5; x += step) {
    const cx = Math.min(x, xEnd);
    const u = (cx - xStart) / span;
    const cornerDrop = exactCornerDrop(cx, 0, safeW, r) * 0.65;
    const taper = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.40);
    const lumps = 0.62
      + 0.22 * Math.sin(cx * 0.052 + seed * 3.1)
      + 0.14 * Math.cos(cx * 0.125 - seed * 5.3)
      + 0.08 * Math.sin(cx * 0.24 + seed * 1.9);
    const h = Math.min(svgH - 2, maxThickness * taper * Math.max(0.2, lumps));
    pts.push({ x: cx, baseY: baseLine + cornerDrop, crestY: Math.max(0.6, baseLine - h + cornerDrop * 0.4) });
  }
  if (pts.length < 2) return '';

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].baseY.toFixed(1)}`;
  let rimD = d;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const mx = ((prev.x + cur.x) * 0.5).toFixed(1);
    const my = ((prev.crestY + cur.crestY) * 0.5).toFixed(1);
    d += ` Q ${prev.x.toFixed(1)} ${prev.crestY.toFixed(1)} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.baseY.toFixed(1)}`;
  for (let i = pts.length - 2; i >= 0; i--) {
    d += ` L ${pts[i].x.toFixed(1)} ${pts[i].baseY.toFixed(1)}`;
    rimD += ` L ${pts[i].x.toFixed(1)} ${pts[i].baseY.toFixed(1)}`;
  }
  d += ' Z';

  return `<svg viewBox="0 0 ${safeW} ${svgH}" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(252,253,255,0.97)"/>
        <stop offset="65%" stop-color="rgba(222,238,255,0.92)"/>
        <stop offset="100%" stop-color="rgba(182,212,248,0.78)"/>
      </linearGradient>
    </defs>
    <path d="${d}" fill="url(#${gradId})"/>
    <path d="${rimD}" fill="none" stroke="rgba(147,197,253,0.34)" stroke-width="0.8"/>
  </svg>`;
}

function removeWeatherCapsInScope(ownerKey) {
  document.querySelectorAll(`.wa-weather-cap[data-wa-cap-owner="${ownerKey}"]`).forEach((el) => el.remove());
  document.querySelectorAll(`.wa-weather-hang-drip[data-wa-cap-owner="${ownerKey}"]`).forEach((el) => el.remove());
}

function ensureDomWeatherCap(el, ownerKey, fx, snowPileMax, width, radius, isInset) {
  if (!el || !el.isConnected) return null;
  const meta = getSurfaceMeta(el);
  const cs = getComputedStyle(el);
  if (cs.position === 'static') {
    setImportantStyleIfChanged(el, 'position', 'relative');
  }

  let cap = el.querySelector(`:scope > .wa-weather-cap[data-wa-cap-owner="${ownerKey}"]`);
  if (!cap) {
    cap = document.createElement('div');
    cap.className = 'wa-weather-cap';
    cap.dataset.waCapOwner = ownerKey;
    cap.setAttribute('aria-hidden', 'true');
    el.appendChild(cap);
  }

  if (cap.dataset.waCap !== fx) {
    cap.dataset.waCap = fx;
    cap.innerHTML = '';
    meta.capKey = '';
  }

  if (fx === 'snow') {
    cap.classList.toggle('wa-cap-inset', Boolean(isInset));
    const widthBucket = Math.round(width / 10) * 10;
    const thicknessBucket = Math.round(snowPileMax * 2) / 2;
    const nextKey = `snow|${widthBucket}|${Math.round(radius)}|${thicknessBucket}|${isInset ? 1 : 0}`;
    if (meta.capKey !== nextKey) {
      const gradId = `wa-sg-${ownerKey}-${Math.round(meta.seed * 1000)}`;
      cap.innerHTML = buildSnowSvgMarkup(width, radius, meta.seed, snowPileMax, gradId);
      meta.capKey = nextKey;
    }
    const scaleY = clamp(meta.pile ?? 0.74, 0.42, 1.08);
    cap.style.transform = `scaleY(${scaleY.toFixed(3)})`;
  } else if (fx === 'sakura') {
    cap.classList.toggle('wa-cap-inset', Boolean(isInset));
    const widthBucket = Math.round(width / 16) * 16;
    const densityBucket = Math.round(clamp(snowPileMax / 7, 0.25, 1) * 4) / 4;
    const nextKey = `sakura|${widthBucket}|${Math.round(radius)}|${densityBucket}|${isInset ? 1 : 0}`;
    if (meta.capKey !== nextKey) {
      cap.innerHTML = buildSakuraSvgMarkup(width, radius, meta.seed, densityBucket);
      meta.capKey = nextKey;
    }
    cap.style.transform = '';
  } else {
    cap.classList.remove('wa-cap-inset');
    cap.style.transform = '';
    meta.capKey = 'rain';
  }
  return cap;
}

function drawTeardrop(ctx, x, y, rad, stretch, fx) {
  const topY = y - rad - stretch;
  ctx.fillStyle = fx === 'snow' ? 'rgba(232, 244, 255, 0.94)' : 'rgba(198, 236, 255, 0.88)';
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.bezierCurveTo(x + rad * 0.9, y - rad * 0.4, x + rad * 1.15, y + rad * 0.85, x, y + rad * 1.1);
  ctx.bezierCurveTo(x - rad * 1.15, y + rad * 0.85, x - rad * 0.9, y - rad * 0.4, x, topY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.arc(x - rad * 0.25, y + rad * 0.15, Math.max(0.55, rad * 0.3), 0, Math.PI * 2);
  ctx.fill();
}

function createWeatherEngine({ key, getHost, getScrollContainer, getConfig, getSurfaces, isSidebar = false }) {
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;
  let activeEffect = 'off';
  let width = 0;
  let height = 0;
  let dpr = 1;
  let needsResize = true;
  let particles = [];
  let drips = [];
  let splashes = [];
  let ripples = [];
  let surfaces = [];
  let avgFrameMs = 0;
  let surfaceDirty = true;
  let lastScanMs = 0;
  let scrollTarget = null;
  let resizeObserver = null;
  let nextDripAt = 0;
  const activeCapEls = new Set();

  function spawnParticle(fx, w, h, randomY) {
    if (fx === 'snow') {
      const layer = Math.random();
      const r = isSidebar ? (1.2 + layer * 2.4) : (1.4 + layer * 3.1);
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -8 - Math.random() * 26,
        vx: -5 + Math.random() * 10,
        vy: (isSidebar ? 16 : 18) + layer * 34 + Math.random() * 8,
        r,
        alpha: 0.34 + layer * 0.54,
        phase: Math.random() * Math.PI * 2,
        freq: 0.7 + Math.random() * 1.15,
        amp: (isSidebar ? 4 : 6) + layer * (isSidebar ? 9 : 14),
      };
    }
    if (fx === 'sakura') {
      const layer = Math.random();
      const size = (isSidebar ? 9 : 10.5) + layer * (isSidebar ? 7 : 9.5);
      return {
        x: randomY ? Math.random() * w : -20 + Math.random() * (w + 60),
        y: randomY ? Math.random() * h : -18 - Math.random() * 34,
        vx: -14 - layer * 16 + Math.random() * 12,
        vy: (isSidebar ? 22 : 24) + layer * 28 + Math.random() * 8,
        size,
        alpha: 0.48 + layer * 0.46,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 1.9),
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 1.8 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
        freq: 0.75 + Math.random() * 1.1,
        amp: (isSidebar ? 12 : 22) + layer * (isSidebar ? 12 : 20),
        variant: Math.random() < 0.55 ? 0 : 1,
      };
    }
    const depth = Math.random();
    const bucket = depth < 0.35 ? 0 : depth < 0.75 ? 1 : 2;
    return {
      x: Math.random() * (w + 90),
      y: randomY ? Math.random() * h : -28 - Math.random() * 80,
      vx: -48 - depth * 32,
      vy: 350 + depth * 310,
      len: 10 + depth * 16,
      bucket,
    };
  }

  function reconcileParticleCount(fx, density, w, h) {
    const target = fx === 'snow'
      ? Math.round((isSidebar ? 10 : 18) + (density / 100) * (isSidebar ? 48 : 82))
      : fx === 'sakura'
        ? Math.round((isSidebar ? 8 : 14) + (density / 100) * (isSidebar ? 28 : 50))
        : Math.round((isSidebar ? 14 : 28) + (density / 100) * (isSidebar ? 58 : 104));

    if (activeEffect !== fx) {
      activeEffect = fx;
      particles = [];
      drips = [];
      splashes = [];
      ripples = [];
      removeWeatherCapsInScope(key);
      activeCapEls.clear();
    }
    while (particles.length < target) particles.push(spawnParticle(fx, w, h, true));
    if (particles.length > target) particles.length = target;
  }

  function syncCanvasSize() {
    if (!canvas || !canvas.isConnected) return null;
    const host = canvas.parentElement;
    if (!host) return null;
    if (needsResize || width <= 0 || height <= 0) {
      if (isSidebar) {
        const sideEl = document.querySelector(SEL.sidebarFull);
        if (sideEl && host !== sideEl) {
          const hRect = host.getBoundingClientRect();
          const sRect = sideEl.getBoundingClientRect();
          const nRect = navStripEl?.isConnected ? navStripEl.getBoundingClientRect() : null;
          const leftEdge = nRect ? Math.min(nRect.left, sRect.left) : sRect.left;
          const leftPx = Math.max(0, Math.round(leftEdge - hRect.left));
          const wPx = Math.max(1, Math.round(sRect.right - leftEdge));
          canvas.style.left = `${leftPx}px`;
          canvas.style.right = 'auto';
          canvas.style.width = `${wPx}px`;
          width = wPx;
        } else {
          canvas.style.left = '0px';
          canvas.style.right = '0px';
          canvas.style.width = '100%';
          width = Math.max(1, Math.floor(host.clientWidth));
        }
      } else {
        width = Math.max(1, Math.floor(host.clientWidth));
      }
      height = Math.max(1, Math.floor(host.clientHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      needsResize = false;
      surfaceDirty = true;
    }
    return { w: width, h: height };
  }

  function refreshSurfacesAndCaps(cfg) {
    surfaceDirty = false;
    lastScanMs = performance.now();
    const host = canvas?.parentElement;
    if (!host) {
      surfaces = [];
      return;
    }
    const cRect = canvas.getBoundingClientRect();
    const snowPileMax = (isSidebar ? 1.8 : 2.2) + (cfg.snowPile / 100) * (isSidebar ? 4.4 : 6.0);
    const next = cfg.bubbleFX ? getSurfaces(host, cRect) : [];
    surfaces = next;

    const seen = new Set();
    for (const s of next) {
      seen.add(s.el);
      ensureDomWeatherCap(
        s.el,
        key,
        cfg.effect,
        s.isCompose ? snowPileMax : Math.min(snowPileMax * 0.9, 6.2),
        s.width,
        s.radius,
        s.isInset
      );
      activeCapEls.add(s.el);
    }
    for (const el of Array.from(activeCapEls)) {
      if (!seen.has(el) || !el.isConnected) {
        if (el.isConnected) {
          el.querySelector(`:scope > .wa-weather-cap[data-wa-cap-owner="${key}"]`)?.remove();
          el.querySelector(`:scope > .wa-weather-hang-drip[data-wa-cap-owner="${key}"]`)?.remove();
        }
        activeCapEls.delete(el);
      }
    }
  }

  function maybeSpawnDrip(nowMs, cfg) {
    if (!cfg.bubbleFX || cfg.dripRate <= 0) return;
    const maxConcurrent = (isSidebar ? 1 : 2) + Math.floor(cfg.dripRate / (cfg.effect === 'snow' ? 40 : 28));
    if (drips.length >= maxConcurrent || nowMs < nextDripAt) return;

    const composeSurf = surfaces.find((s) => s.isCompose);
    const cutoffY = composeSurf ? composeSurf.top - 32 : height - 30;
    const candidates = surfaces.filter((s) => !s.isCompose && s.bottom < cutoffY && s.bottom > s.headerBottom + 16 && s.width >= 44);
    if (!candidates.length) return;

    const upper = candidates.filter((s) => s.top < cutoffY * 0.75);
    const pool = upper.length ? upper : candidates;
    const sentBias = !isSidebar ? pool.filter((s) => s.isOut) : [];
    const pickPool = sentBias.length && Math.random() < 0.65 ? sentBias : pool;
    const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
    const offsetX = 12 + Math.random() * Math.max(8, chosen.width - 24);
    const hangMs = cfg.effect === 'snow' ? 480 : 400;

    // Attach hanging droplet directly to the DOM bubble so it NEVER lags during scrolling!
    let hangEl = null;
    if (chosen.el?.isConnected) {
      hangEl = document.createElement('span');
      hangEl.className = 'wa-weather-hang-drip';
      hangEl.dataset.waCapOwner = key;
      hangEl.dataset.fx = cfg.effect;
      hangEl.style.left = `${Math.round(offsetX)}px`;
      chosen.el.appendChild(hangEl);
    }

    drips.push({
      fx: cfg.effect,
      x: chosen.left + offsetX,
      dxFromLeft: offsetX,
      y: chosen.bottom + 1,
      startY: chosen.bottom + 1,
      vy: 0,
      age: 0,
      hangDuration: hangMs / 1000,
      released: false,
      radius: cfg.effect === 'snow' ? 1.8 + Math.random() * 0.7 : 2.1 + Math.random() * 0.8,
      sourceEl: chosen.el,
      hangEl,
    });

    const factor = (105 - cfg.dripRate) / 80;
    const baseMs = (isSidebar ? 2400 : 1850) * (cfg.effect === 'snow' ? 1.0 : 0.72);
    nextDripAt = nowMs + Math.max(320, baseMs * factor * (0.7 + Math.random() * 0.6));
  }

  function stepFrame(nowMs) {
    rafId = null;
    const cfg = getConfig();
    if (!shouldWeatherAnimateFor(cfg)) return;

    const frameStart = performance.now();
    const size = syncCanvasSize();
    if (!size || !ctx) return;
    const { w, h } = size;

    const dt = lastTs > 0 ? Math.min((nowMs - lastTs) / 1000, 0.05) : 0.016;
    lastTs = nowMs;
    const timeSec = nowMs / 1000;

    if (surfaceDirty || nowMs - lastScanMs > 300) {
      refreshSurfacesAndCaps(cfg);
    }

    reconcileParticleCount(cfg.effect, cfg.density, w, h);
    ctx.clearRect(0, 0, w, h);

    const headerBottom = surfaces[0]?.headerBottom ?? 0;
    const gust = Math.sin(timeSec * 0.45) * (isSidebar ? 8 : 14);

    // 1. Falling particles (sky only — caps live in scrolling DOM elements!)
    if (cfg.effect === 'snow') {
      const sprite = getSnowSprite();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + gust * 0.35 + Math.sin(timeSec * p.freq + p.phase) * p.amp) * dt;
        p.y += p.vy * dt;

        if (cfg.bubbleFX) {
          for (let j = 0; j < surfaces.length; j++) {
            const s = surfaces[j];
            if (p.x >= s.left + 6 && p.x <= s.right - 6 && p.y >= s.top - 2 && p.y <= s.top + 4 && p.y >= headerBottom) {
              if (s.meta && s.meta.pile < 1.04) {
                s.meta.pile = Math.min(1.04, s.meta.pile + 0.02);
                const capEl = s.el.querySelector(`:scope > .wa-weather-cap[data-wa-cap-owner="${key}"]`);
                if (capEl) capEl.style.transform = `scaleY(${s.meta.pile.toFixed(3)})`;
              }
              if (Math.random() < 0.22 && splashes.length < (isSidebar ? 18 : 32)) {
                splashes.push({ fx: 'snow', x: p.x, y: s.top - 1, vx: -10 + Math.random() * 20, vy: -14 - Math.random() * 12, r: 1.1, life: 0.3, maxLife: 0.3 });
              }
              Object.assign(p, spawnParticle('snow', w, h, false));
              break;
            }
          }
        }

        if (p.y > h + 10 || p.x < -20 || p.x > w + 20) {
          Object.assign(p, spawnParticle('snow', w, h, false));
        }

        ctx.globalAlpha = p.alpha;
        const d = p.r * 2.2;
        ctx.drawImage(sprite, p.x - d * 0.5, p.y - d * 0.5, d, d);
      }
      ctx.globalAlpha = 1;
    } else if (cfg.effect === 'sakura') {
      const sprites = getSakuraSprites();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + gust * 0.85 + Math.sin(timeSec * p.freq + p.phase) * p.amp) * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.y > h + 22 || p.x < -30 || p.x > w + 36) {
          Object.assign(p, spawnParticle('sakura', w, h, false));
        }

        const flip = 0.24 + 0.76 * Math.abs(Math.cos(p.tilt));
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(flip, 1);
        ctx.drawImage(sprites[p.variant], -p.size * 0.5, -p.size * 0.5, p.size, p.size);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    } else {
      const bucketPaths = [new Path2D(), new Path2D(), new Path2D()];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += (p.vx + gust * 0.55) * dt;
        p.y += p.vy * dt;

        if (cfg.bubbleFX) {
          for (let j = 0; j < surfaces.length; j++) {
            const s = surfaces[j];
            if (p.x >= s.left + 8 && p.x <= s.right - 8 && p.y >= s.top - 2 && p.y <= s.top + 10 && p.y >= headerBottom) {
              if (s.isCompose && Math.random() < 0.28 && ripples.length < 14) {
                ripples.push({ x: p.x, y: s.top + 0.5, rx: 1.5, maxRx: 8 + Math.random() * 6, life: 0.32, maxLife: 0.32 });
              }
              if (Math.random() < 0.24 && splashes.length < (isSidebar ? 18 : 34)) {
                for (let k = 0; k < 2; k++) {
                  splashes.push({
                    fx: 'rain',
                    x: p.x,
                    y: s.top,
                    vx: (k === 0 ? -1 : 1) * (15 + Math.random() * 24),
                    vy: -(22 + Math.random() * 30),
                    r: 1.0,
                    life: 0.26,
                    maxLife: 0.26,
                  });
                }
              }
              Object.assign(p, spawnParticle('rain', w, h, false));
              break;
            }
          }
        }

        if (p.y > h + 30 || p.x < -30) {
          Object.assign(p, spawnParticle('rain', w, h, false));
        }

        const bp = bucketPaths[p.bucket];
        bp.moveTo(p.x, p.y);
        bp.lineTo(p.x - p.vx * 0.028, p.y - p.len);
      }
      ctx.lineCap = 'round';
      const styles = ['rgba(186, 230, 253, 0.16)', 'rgba(186, 230, 253, 0.30)', 'rgba(216, 242, 255, 0.48)'];
      const widths = [0.85, 1.1, 1.35];
      for (let b = 0; b < 3; b++) {
        ctx.strokeStyle = styles[b];
        ctx.lineWidth = widths[b];
        ctx.stroke(bucketPaths[b]);
      }
    }

    // 2. Hanging DOM drips -> free-falling canvas teardrops + ripples/splashes
    if (cfg.bubbleFX) {
      maybeSpawnDrip(nowMs, cfg);
      const cRect = canvas.getBoundingClientRect();

      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i];
        d.age += dt;
        if (d.age < d.hangDuration) continue; // Hanging drip is rendered smoothly in DOM!

        if (!d.released) {
          d.released = true;
          if (d.hangEl) {
            const hr = d.hangEl.getBoundingClientRect();
            d.x = hr.left + hr.width * 0.5 - cRect.left;
            d.y = hr.bottom - cRect.top;
            d.startY = d.y;
            d.hangEl.remove();
            d.hangEl = null;
          } else if (d.sourceEl?.isConnected) {
            const sr = d.sourceEl.getBoundingClientRect();
            d.x = sr.left + d.dxFromLeft - cRect.left;
            d.y = sr.bottom - cRect.top;
            d.startY = d.y;
          }
        }

        d.vy += (d.fx === 'snow' ? 280 : d.fx === 'sakura' ? 95 : 410) * dt;
        d.y += d.vy * dt;
        if (d.fx === 'sakura') {
          d.x += Math.sin(d.age * 5.2 + d.dxFromLeft) * 28 * dt;
        }

        let hit = d.y > h + 12;
        if (!hit) {
          for (const s of surfaces) {
            if (s.el === d.sourceEl) continue;
            if (d.x >= s.left + 8 && d.x <= s.right - 8 && d.y >= s.top - 1 && d.y <= s.top + 8 && d.y > d.startY + 14) {
              hit = true;
              if (d.fx === 'rain' && s.isCompose && ripples.length < 16) {
                ripples.push({ x: d.x, y: s.top + 0.5, rx: 1.5, maxRx: 11, life: 0.34, maxLife: 0.34 });
              }
              for (let k = 0; k < 3 && splashes.length < 44; k++) {
                splashes.push({
                  fx: d.fx,
                  x: d.x,
                  y: s.top,
                  vx: (k - 1) * (18 + Math.random() * 20),
                  vy: -(24 + Math.random() * 28),
                  r: 1.1,
                  life: 0.3,
                  maxLife: 0.3,
                });
              }
              break;
            }
          }
        }
        if (hit) {
          drips.splice(i, 1);
          continue;
        }
        if (d.fx === 'sakura') {
          const ps = getSakuraSprites()[0];
          ctx.save();
          ctx.translate(d.x, d.y);
          ctx.rotate(d.age * 3.1);
          ctx.drawImage(ps, -5.5, -5.5, 11, 11);
          ctx.restore();
        } else {
          drawTeardrop(ctx, d.x, d.y, d.radius, Math.min(11, d.vy * 0.026), d.fx);
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.life -= dt;
        if (rp.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        const prog = 1 - rp.life / rp.maxLife;
        const rx = 1.5 + prog * rp.maxRx;
        ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - prog) * 0.5).toFixed(2)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rx, rx * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.life -= dt;
        if (sp.life <= 0) {
          splashes.splice(i, 1);
          continue;
        }
        sp.vy += 170 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const a = Math.max(0, sp.life / sp.maxLife) * 0.78;
        ctx.fillStyle = sp.fx === 'snow'
          ? `rgba(241, 248, 255, ${a.toFixed(2)})`
          : sp.fx === 'sakura'
            ? `rgba(251, 207, 232, ${a.toFixed(2)})`
            : `rgba(186, 230, 253, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r || 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const frameMs = performance.now() - frameStart;
    avgFrameMs = avgFrameMs === 0 ? frameMs : avgFrameMs * 0.85 + frameMs * 0.15;

    if (shouldWeatherAnimateFor(getConfig())) {
      rafId = requestAnimationFrame(stepFrame);
    }
  }

  function onScroll() {
    surfaceDirty = true;
  }

  function stop(removeCanvas = true) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTs = 0;
    if (removeCanvas) {
      for (const d of drips) d.hangEl?.remove();
      particles = [];
      drips = [];
      splashes = [];
      ripples = [];
      surfaces = [];
      activeEffect = 'off';
      avgFrameMs = 0;
      width = 0;
      height = 0;
      needsResize = true;
      removeWeatherCapsInScope(key);
      activeCapEls.clear();
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (scrollTarget) {
        scrollTarget.removeEventListener('scroll', onScroll);
        scrollTarget = null;
      }
      if (canvas) {
        canvas.remove();
        canvas = null;
        ctx = null;
      }
    }
  }

  function puffComposeBox() {
    const cfg = getConfig();
    if (!shouldWeatherAnimateFor(cfg) || !cfg.bubbleFX) return;
    const composeSurf = surfaces.find((s) => s.isCompose);
    if (!composeSurf) return;
    const count = cfg.effect === 'snow' ? 11 : cfg.effect === 'sakura' ? 9 : 6;
    for (let i = 0; i < count && splashes.length < 48; i++) {
      splashes.push({
        fx: cfg.effect,
        x: composeSurf.left + 16 + Math.random() * Math.max(20, composeSurf.width - 32),
        y: composeSurf.top - 1,
        vx: -38 + Math.random() * 76,
        vy: -(cfg.effect === 'sakura' ? 42 + Math.random() * 44 : 32 + Math.random() * 52),
        r: cfg.effect === 'snow' ? 1.2 + Math.random() * 1.1 : cfg.effect === 'sakura' ? 2.1 + Math.random() * 1.2 : 1.0,
        life: cfg.effect === 'sakura' ? 0.56 + Math.random() * 0.28 : 0.42 + Math.random() * 0.24,
        maxLife: cfg.effect === 'sakura' ? 0.84 : 0.66,
      });
    }
    if (cfg.effect === 'snow' && composeSurf.meta) {
      composeSurf.meta.pile = Math.max(0.45, composeSurf.meta.pile - 0.1);
      const capEl = composeSurf.el.querySelector(`:scope > .wa-weather-cap[data-wa-cap-owner="${key}"]`);
      if (capEl) capEl.style.transform = `scaleY(${composeSurf.meta.pile.toFixed(3)})`;
    }
  }

  function sync() {
    const cfg = getConfig();
    const host = getHost();
    const active = (cfg.effect === 'snow' || cfg.effect === 'rain' || cfg.effect === 'sakura') && Boolean(host);

    if (!active) {
      stop(true);
      return;
    }

    if (!canvas || !canvas.isConnected || canvas.parentElement !== host) {
      stop(true);
      canvas = document.createElement('canvas');
      canvas.id = isSidebar ? 'wa-theme-sidebar-weather-canvas' : 'wa-theme-weather-canvas';
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;';
      if (getComputedStyle(host).position === 'static') {
        setImportantStyleIfChanged(host, 'position', 'relative');
      }
      host.appendChild(canvas);
      ctx = canvas.getContext('2d');
      needsResize = true;

      resizeObserver = new ResizeObserver(() => {
        needsResize = true;
        surfaceDirty = true;
      });
      resizeObserver.observe(host);
    }

    const sc = getScrollContainer() || host;
    if (scrollTarget !== sc) {
      if (scrollTarget) scrollTarget.removeEventListener('scroll', onScroll);
      scrollTarget = sc;
      scrollTarget?.addEventListener('scroll', onScroll, { passive: true });
    }

    // Apply/update scroll-locked DOM caps immediately even on effect switch!
    if (activeEffect !== cfg.effect) {
      activeEffect = cfg.effect;
      particles = [];
      for (const d of drips) d.hangEl?.remove();
      drips = [];
      splashes = [];
      ripples = [];
    }
    syncCanvasSize();
    refreshSurfacesAndCaps(cfg);

    if (!shouldWeatherAnimateFor(cfg)) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTs = 0;
      return;
    }

    if (rafId === null) {
      lastTs = 0;
      rafId = requestAnimationFrame(stepFrame);
    }
  }

  function getDiagnostic() {
    const cfg = getConfig();
    return {
      effect: cfg.effect,
      canvasPresent: Boolean(canvas && canvas.isConnected),
      running: Boolean(rafId !== null),
      particles: particles.length,
      activeDrips: drips.length,
      ripples: ripples.length,
      trackedSurfaces: surfaces.length,
      domCaps: activeCapEls.size,
      bufferBytes: canvas && canvas.isConnected ? canvas.width * canvas.height * 4 : 0,
      avgFrameMs: Number(avgFrameMs.toFixed(2)),
    };
  }

  return {
    sync,
    stop,
    markDirty: () => { surfaceDirty = true; },
    puffComposeBox,
    getDiagnostic,
  };
}

function collectChatWeatherSurfaces(host, cRect) {
  const headerEl = document.querySelector(SEL.header);
  const panelEl = document.querySelector(SEL.chatPanel);
  const headerBottom = headerEl ? Math.max(0, headerEl.getBoundingClientRect().bottom - cRect.top) : 59;
  const panelRect = panelEl?.getBoundingClientRect();
  const panelBottom = panelRect ? Math.min(cRect.height, panelRect.bottom - cRect.top) : cRect.height - 62;

  const next = [];
  const composeEl = (composeBoxEl && composeBoxEl.isConnected ? composeBoxEl : null) || document.querySelector(SEL.composeBox);
  if (composeEl) {
    const cr = composeEl.getBoundingClientRect();
    if (cr.width >= 60 && cr.height >= 24) {
      const meta = getSurfaceMeta(composeEl);
      if (meta.radius == null) {
        const parsed = parseFloat(getComputedStyle(composeEl).borderTopLeftRadius);
        meta.radius = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, cr.height * 0.5) : 22;
      }
      const cOverflow = getComputedStyle(composeEl).overflowY;
      next.push({
        el: composeEl,
        isCompose: true,
        isOut: false,
        isInset: cOverflow === 'hidden' || cOverflow === 'clip',
        left: cr.left - cRect.left,
        top: cr.top - cRect.top,
        right: cr.right - cRect.left,
        bottom: cr.bottom - cRect.top,
        width: cr.width,
        height: cr.height,
        radius: meta.radius,
        headerBottom,
        panelBottom,
        meta,
      });
    }
  }

  const seen = new Set();
  host.querySelectorAll('[data-wa-theme-bg="1"]').forEach((bgEl) => {
    if (seen.has(bgEl) || !bgEl.isConnected) return;
    seen.add(bgEl);
    const r = bgEl.getBoundingClientRect();
    if (r.width < 32 || r.height < 20) return;
    const top = r.top - cRect.top;
    const bottom = r.bottom - cRect.top;
    if (bottom < headerBottom + 4 || top > panelBottom - 4) return;
    const meta = getSurfaceMeta(bgEl);
    if (meta.radius == null) {
      const parsed = parseFloat(getComputedStyle(bgEl).borderTopLeftRadius);
      meta.radius = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, r.height * 0.48) : (globalSettings.zenUiMode ? 16 : 9);
    }
    const ov = getComputedStyle(bgEl).overflowY;
    next.push({
      el: bgEl,
      isCompose: false,
      isOut: Boolean(bgEl.closest('.message-out')),
      isInset: ov === 'hidden' || ov === 'clip',
      left: r.left - cRect.left,
      top,
      right: r.right - cRect.left,
      bottom,
      width: r.width,
      height: r.height,
      radius: meta.radius,
      headerBottom,
      panelBottom,
      meta,
    });
  });
  return next;
}

function collectSidebarWeatherSurfaces(_host, cRect) {
  const sideEl = document.querySelector(SEL.sidebarFull);
  if (!sideEl) return [];
  const clhEl = document.querySelector(SEL.chatlistHeader);
  const paneEl = document.querySelector(SEL.leftPanel);
  const headerBottom = clhEl ? Math.max(0, clhEl.getBoundingClientRect().bottom - cRect.top) : 56;
  const paneBottom = paneEl ? Math.min(cRect.height, paneEl.getBoundingClientRect().bottom - cRect.top) : cRect.height;

  const next = [];
  const cards = Array.from(sideEl.querySelectorAll(SEL.chatListItem))
    .filter((el) => !el.parentElement?.closest(SEL.chatListItem))
    .slice(0, 14);
  for (const card of cards) {
    const r = card.getBoundingClientRect();
    if (r.width < 80 || r.height < 36) continue;
    const top = r.top - cRect.top;
    const bottom = r.bottom - cRect.top;
    if (bottom < headerBottom + 8 || top > paneBottom - 4) continue;
    const meta = getSurfaceMeta(card);
    if (meta.radius == null) {
      const parsed = parseFloat(getComputedStyle(card).borderTopLeftRadius);
      meta.radius = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 14) : (globalSettings.floatingCards ? 10 : 4);
    }
    const ov = getComputedStyle(card).overflowY;
    next.push({
      el: card,
      isCompose: false,
      isOut: false,
      isInset: ov === 'hidden' || ov === 'clip',
      left: r.left - cRect.left,
      top,
      right: r.right - cRect.left,
      bottom,
      width: r.width,
      height: r.height,
      radius: meta.radius,
      headerBottom,
      panelBottom: paneBottom,
      meta,
    });
  }
  return next;
}

function ensureWeatherEngines() {
  if (!chatWeatherEngine) {
    chatWeatherEngine = createWeatherEngine({
      key: 'chat',
      getHost: () => document.querySelector(SEL.main),
      getScrollContainer: () => document.querySelector(SEL.chatPanel) || document.querySelector(SEL.main),
      getConfig: () => resolvedChatWeather(currentChatName),
      getSurfaces: collectChatWeatherSurfaces,
      isSidebar: false,
    });
  }
  if (!sidebarWeatherEngine) {
    sidebarWeatherEngine = createWeatherEngine({
      key: 'sidebar',
      getHost: () => sidebarContainerEl?.isConnected ? sidebarContainerEl : document.querySelector(SEL.sidebarFull),
      getScrollContainer: () => document.querySelector(SEL.leftPanel) || document.querySelector(SEL.sidebarFull),
      getConfig: () => resolvedSidebarWeather(),
      getSurfaces: collectSidebarWeatherSurfaces,
      isSidebar: true,
    });
  }
}

function puffWeatherFromComposeBox() {
  chatWeatherEngine?.puffComposeBox();
}

function stopWeatherEngine(removeCanvas = true) {
  chatWeatherEngine?.stop(removeCanvas);
  sidebarWeatherEngine?.stop(removeCanvas);
}

function syncAtmosphere() {
  ensureWeatherEngines();
  chatWeatherEngine.sync();
  sidebarWeatherEngine.sync();
}

// ---------------------------------------------------------------------------
// FULL STATE APPLY, DIFFED FAST-PATH & INITIALIZATION
// ---------------------------------------------------------------------------
const DIFF_KEYS = {
  weather: ['weatherEffect', 'weatherDensity', 'weatherBubbleFX', 'weatherDripRate', 'weatherSnowPile', 'sidebarWeatherEffect', 'sidebarWeatherDensity', 'sidebarWeatherCards', 'performanceMode', 'pauseVideoWhenUnfocused', 'zenUiMode'],
  bubbles: ['outBubbleColor', 'outBubbleOpacity', 'blurOutBubble', 'inBubbleColor', 'inBubbleOpacity', 'blurInBubble', 'blurIntensity', 'autoTextContrast', 'chatBgTintColor', 'chatBgTintOpacity', 'performanceMode'],
  chatWp: ['globalWallpaper', 'chatBgTintColor', 'chatBgTintOpacity', 'chatBgZoom', 'autoCropWallpaperBars', 'blurIntensity', 'performanceMode'],
  sidebarWp: ['sidebarWallpaper', 'sidebarTintColor', 'sidebarTintOpacity', 'sidebarBgZoom', 'autoCropWallpaperBars', 'blurSidebar', 'sidebarBlurIntensity', 'performanceMode'],
  cssOnly: ['headerColor', 'convHeaderOpacity', 'convHeaderBlur', 'composeFooterColor', 'composeFooterOpacity', 'composeFooterBlur', 'composeBoxColor', 'composeBoxOpacity', 'composeBoxBlur', 'navStripColor', 'navStripOpacity', 'navStripBlur', 'chatlistHeaderColor', 'chatlistHeaderOpacity', 'chatlistHeaderBlur', 'chatCardBgColor', 'chatCardOpacity', 'chatCardBlur', 'chatCardBlurIntensity', 'sidebarColor', 'floatingCards', 'glassRim', 'hideTranslucentTails', 'zenUiMode', 'hideGetAppBanner', 'fontFamily', 'fontSize', 'chatAnimations'],
  typing: ['chatAnimations', 'performanceMode'],
};

function valuesEqual(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) {
    if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
    if (!valuesEqual(a[k], b[k])) return false;
  }
  return true;
}

function keysDiffer(prev, next, keys) {
  for (const k of keys) {
    if (!valuesEqual(prev[k], next[k])) return true;
  }
  return false;
}

let settingsApplyChain = Promise.resolve();

async function applySettingsDiff(prev, next) {
  const run = async () => {
    const baseline = prev || lastAppliedSettings;
    if (!baseline || baseline.enabled !== next.enabled || !next.enabled) {
      lastDiffScope = 'full';
      globalSettings = next;
      await applyAllFromState();
      return;
    }

    const doWeather = keysDiffer(baseline, next, DIFF_KEYS.weather);
    const doPower = keysDiffer(baseline, next, ['pauseVideoWhenHidden', 'pauseVideoWhenUnfocused']);
    const doBubbles = keysDiffer(baseline, next, DIFF_KEYS.bubbles);
    const doChatWp = keysDiffer(baseline, next, DIFF_KEYS.chatWp);
    const doSidebarWp = keysDiffer(baseline, next, DIFF_KEYS.sidebarWp);
    const doCss = doBubbles || doSidebarWp || keysDiffer(baseline, next, DIFF_KEYS.cssOnly);
    const doTyping = keysDiffer(baseline, next, DIFF_KEYS.typing);

    // Commit snapshot before any async await so overlapping updates diff accurately
    globalSettings = next;
    lastAppliedSettings = JSON.parse(JSON.stringify(next));

    const scopes = [];
    if (doCss) { applyGlobalCSS(); scopes.push('css'); }
    if (doSidebarWp) { await applySidebarBackground(); scopes.push('sidebarWp'); }
    if (doChatWp) { await applyPerChatBackground(currentChatName); scopes.push('chatWp'); }
    if (doBubbles) {
      pendingAllBubbles = true;
      flushRenderQueue();
      scopes.push('bubbles');
    } else if (doTyping) {
      syncTypingIndicators();
      scopes.push('typing');
    }
    if (doWeather) { syncAtmosphere(); scopes.push('weather'); }
    if (doPower) { syncVideoPlaybackState(); syncSlideshowPlaybackState(); if (!scopes.includes('weather')) scopes.push('power'); }

    if (scopes.length) lastDiffScope = scopes.join('+');
  };
  settingsApplyChain = settingsApplyChain.then(run, run);
  return settingsApplyChain;
}

async function applyAllFromState() {
  lastDiffScope = 'full';
  applyGlobalCSS();

  if (!globalSettings.enabled) {
    removeSidebarBackground();
    removeBackgroundOverlay({ destroyVideos: true });
    clearAllStampedStyles();
    syncTypingIndicators();
    stopWeatherEngine(true);
    lastAppliedSettings = JSON.parse(JSON.stringify(globalSettings));
    window.dispatchEvent(new CustomEvent('wa-theme-ready'));
    return;
  }

  tagAllStructuralRegions({ force: true });
  await applySidebarBackground();
  if (!currentChatName) currentChatName = detectCurrentChatName();
  await applyPerChatBackground(currentChatName);
  typingSyncQueued = true;
  pendingAllBubbles = true;
  flushRenderQueue();
  syncAtmosphere();
  lastAppliedSettings = JSON.parse(JSON.stringify(globalSettings));
  window.dispatchEvent(new CustomEvent('wa-theme-ready'));
}

async function init() {
  log('Initializing v2...');
  await loadStorage();
  currentChatName = detectCurrentChatName();
  lastChatSwitchAt = Date.now();
  setupRootLifecycleObserver();
  setupMenuObserver();
  setupHoverPrewarm();
  setupSendPulseListeners();
  await applyAllFromState();
  scheduleIdlePrewarm();
  window.dispatchEvent(new CustomEvent('wa-theme-ready'));
  log('Initialization complete!');
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'SETTINGS_UPDATED') {
    (async () => {
      const prevChatSig = JSON.stringify(chatSettings);
      const res = await chrome.storage.local.get(['globalSettings', 'chatWallpapers']);
      const nextGlobal = mergeDefaults(res.globalSettings);
      chatSettings = res.chatWallpapers || {};
      const nextChatSig = JSON.stringify(chatSettings);
      const refs = collectReferencedMediaIds(nextGlobal, chatSettings);
      for (const k of Array.from(videoPool.keys())) {
        if (!refs.has(k)) {
          disposePooledVideo(k);
          urlManager.invalidateKey(k);
          detectedBarsCache.delete(k);
        }
      }
      await applySettingsDiff(null, nextGlobal);
      if (prevChatSig !== nextChatSig) {
        await applyPerChatBackground(currentChatName);
        pendingAllBubbles = true;
        flushRenderQueue();
        syncAtmosphere();
      }
    })().catch((e) => error('Failed to apply updated settings:', e));
  } else if (message?.type === 'PREVIEW_SETTINGS' && message.settings) {
    const nextGlobal = mergeDefaults(message.settings);
    applySettingsDiff(null, nextGlobal).catch((e) => error('Live preview failed:', e));
  } else if (message?.type === 'GET_CURRENT_CHAT') {
    const activeName = detectCurrentChatName() || currentChatName;
    sendResponse({ chatName: activeName });
  } else if (message?.type === 'OPEN_CHAT_MODAL') {
    const activeName = detectCurrentChatName() || currentChatName;
    openChatSettingsModal(activeName);
    sendResponse({ ok: Boolean(activeName), chatName: activeName });
  } else if (message?.type === 'ADVANCE_SLIDESHOW') {
    const target = message.target === 'sidebar' ? sidebarSlideshowCtrl : chatSlideshowCtrl;
    if (!target) {
      sendResponse({ ok: false, error: 'no active slideshow' });
    } else {
      target.advanceNow(message.index ?? null, { force: true }).then((ok) => sendResponse({ ok, state: target.getState() }));
      return true;
    }
  } else if (message?.type === 'RUN_DIAGNOSTIC') {
    sendResponse(window.waThemesDiagnostic());
  }
});

init();
