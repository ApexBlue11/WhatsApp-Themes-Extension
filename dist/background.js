"use strict";
(() => {
  // src/schema/tokens.ts
  var DEFAULT_MEDIA_SURFACE = {
    mode: "none",
    mediaId: null,
    videoId: null,
    posterId: null,
    slides: [],
    intervalSec: 12,
    transitionMs: 900,
    shuffle: false,
    fit: "auto-trim",
    zoom: 100,
    blurOverscan: true,
    pauseWhenHidden: true,
    dim: 0.18,
    blur: 0
  };
  var DEFAULT_TOKENS = {
    accent: "#38d9a9",
    incomingBg: "#121926",
    incomingAlpha: 0.56,
    incomingText: "#eef4ff",
    outgoingBg: "#123d46",
    outgoingAlpha: 0.62,
    outgoingText: "#ecfff9",
    navBg: "#0a0f18",
    navAlpha: 0.28,
    navBlur: 18,
    headerBg: "#0a111c",
    headerAlpha: 0.28,
    headerBlur: 18,
    composeBg: "#0c1420",
    composeAlpha: 0.44,
    composeBlur: 20,
    sidebarBg: "#0a0f18",
    sidebarAlpha: 0.34,
    sidebarBlur: 16,
    cardBg: "#131d2d",
    cardAlpha: 0.34,
    bubbleRadius: 18,
    cardRadius: 14,
    composeRadius: 24,
    fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    fontSize: 14,
    msgSpacing: 5,
    glassBorderAlpha: 0.14,
    specularSheen: 0.18,
    wcagAutoContrast: true,
    parallaxStrength: 0.45,
    animationSpeed: 1
  };
  var DEFAULT_STATE = {
    version: 2,
    enabled: true,
    pack: "floating-glass",
    tokens: { ...DEFAULT_TOKENS },
    chameleon: {
      enabled: false,
      strength: 0.72,
      source: "chat",
      tintFx: true
    },
    media: {
      chat: { ...DEFAULT_MEDIA_SURFACE, slides: [] },
      sidebar: { ...DEFAULT_MEDIA_SURFACE, slides: [] }
    },
    fx: {
      mode: "aurora",
      sidebarMode: "auto",
      density: 1,
      speed: 1,
      fpsCap: 60,
      capAccumulation: 0.75,
      dripChance: 0.35,
      composeAtmosphere: true,
      keywordBursts: true,
      enterPulse: true,
      typingWave: true,
      chatEnterAnim: true,
      preferWorker: true,
      autoMatchWallpaper: false,
      autoRotateMinutes: 0
    },
    audio: {
      mode: "off",
      volume: 0.35,
      autoDuck: true
    },
    scenes: {
      activeScene: "manual",
      autoTimeOfDay: false,
      weatherSync: "none",
      favorites: ["morning", "day", "sunset", "night"]
    },
    ux: {
      focusMode: false,
      privacyBlur: false,
      splashEnabled: true,
      splashStyle: "aurora",
      showUnreadGlow: true
    },
    rules: [],
    chats: {},
    selectorOverrides: {},
    updatedAt: 0
  };
  var CONTROL_SCHEMA = [
    { key: "accent", label: "Accent", type: "color", group: "surface", cssVar: "--wa-studio-accent", diffScope: "style" },
    { key: "navBg", label: "Nav tint", type: "color", group: "surface", cssVar: "--wa-studio-nav-bg", diffScope: "style" },
    { key: "navAlpha", label: "Nav opacity", type: "range", group: "surface", cssVar: "--wa-studio-nav-alpha", diffScope: "style", min: 0, max: 1, step: 0.01, unit: "%" },
    { key: "navBlur", label: "Nav blur", type: "range", group: "surface", cssVar: "--wa-studio-nav-blur", diffScope: "style", min: 0, max: 40, step: 1, unit: "px" },
    { key: "headerBg", label: "Header tint", type: "color", group: "surface", cssVar: "--wa-studio-header-bg", diffScope: "style" },
    { key: "headerAlpha", label: "Header opacity", type: "range", group: "surface", cssVar: "--wa-studio-header-alpha", diffScope: "style", min: 0, max: 1, step: 0.01, unit: "%" },
    { key: "headerBlur", label: "Header blur", type: "range", group: "surface", cssVar: "--wa-studio-header-blur", diffScope: "style", min: 0, max: 40, step: 1, unit: "px" },
    { key: "sidebarBg", label: "Sidebar tint", type: "color", group: "surface", cssVar: "--wa-studio-sidebar-bg", diffScope: "style" },
    { key: "sidebarAlpha", label: "Sidebar opacity", type: "range", group: "surface", cssVar: "--wa-studio-sidebar-alpha", diffScope: "style", min: 0, max: 1, step: 0.01, unit: "%" },
    { key: "sidebarBlur", label: "Sidebar blur", type: "range", group: "surface", cssVar: "--wa-studio-sidebar-blur", diffScope: "style", min: 0, max: 40, step: 1, unit: "px" },
    { key: "cardBg", label: "Card tint", type: "color", group: "surface", cssVar: "--wa-studio-card-bg", diffScope: "style" },
    { key: "cardAlpha", label: "Card opacity", type: "range", group: "surface", cssVar: "--wa-studio-card-alpha", diffScope: "style", min: 0, max: 1, step: 0.01, unit: "%" },
    { key: "composeBg", label: "Compose tint", type: "color", group: "surface", cssVar: "--wa-studio-compose-bg", diffScope: "style" },
    { key: "composeAlpha", label: "Compose alpha", type: "range", group: "surface", cssVar: "--wa-studio-compose-alpha", diffScope: "style", min: 0, max: 1, step: 0.01, unit: "%" },
    { key: "composeBlur", label: "Compose blur", type: "range", group: "surface", cssVar: "--wa-studio-compose-blur", diffScope: "style", min: 0, max: 40, step: 1, unit: "px" },
    { key: "incomingBg", label: "Incoming bg", type: "color", group: "bubble", cssVar: "--wa-studio-in-bg-raw", diffScope: "style" },
    { key: "incomingAlpha", label: "Incoming alpha", type: "range", group: "bubble", cssVar: "--wa-studio-in-alpha", diffScope: "style", min: 0, max: 1, step: 0.01, unit: "%" },
    { key: "outgoingBg", label: "Outgoing bg", type: "color", group: "bubble", cssVar: "--wa-studio-out-bg-raw", diffScope: "style" },
    { key: "outgoingAlpha", label: "Outgoing alpha", type: "range", group: "bubble", cssVar: "--wa-studio-out-alpha", diffScope: "style", min: 0, max: 1, step: 0.01, unit: "%" },
    { key: "bubbleRadius", label: "Bubble radius", type: "range", group: "bubble", cssVar: "--wa-studio-bubble-radius", diffScope: "style", min: 2, max: 28, step: 1, unit: "px" },
    { key: "cardRadius", label: "Card radius", type: "range", group: "bubble", cssVar: "--wa-studio-card-radius", diffScope: "style", min: 0, max: 24, step: 1, unit: "px" },
    { key: "composeRadius", label: "Compose radius", type: "range", group: "bubble", cssVar: "--wa-studio-compose-radius", diffScope: "style", min: 4, max: 32, step: 1, unit: "px" },
    { key: "fontSize", label: "Font size", type: "range", group: "bubble", cssVar: "--wa-studio-font-size", diffScope: "style", min: 11, max: 20, step: 0.5, unit: "px" },
    { key: "msgSpacing", label: "Msg spacing", type: "range", group: "bubble", cssVar: "--wa-studio-msg-spacing", diffScope: "style", min: 1, max: 18, step: 1, unit: "px" },
    { key: "glassBorderAlpha", label: "Glass border", type: "range", group: "bubble", cssVar: "--wa-studio-border-alpha", diffScope: "style", min: 0, max: 0.6, step: 0.01, unit: "%" },
    { key: "specularSheen", label: "Specular sheen", type: "range", group: "bubble", cssVar: "--wa-studio-sheen-alpha", diffScope: "style", min: 0, max: 0.6, step: 0.01, unit: "%" },
    { key: "parallaxStrength", label: "Parallax depth", type: "range", group: "bubble", cssVar: "--wa-studio-parallax-strength", diffScope: "media", min: 0, max: 1.5, step: 0.05, unit: "" },
    { key: "animationSpeed", label: "Anim speed", type: "range", group: "bubble", cssVar: "--wa-studio-anim-speed", diffScope: "fx", min: 0.25, max: 2, step: 0.05, unit: "x" },
    { key: "wcagAutoContrast", label: "WCAG 2.1 auto contrast", type: "boolean", group: "bubble", cssVar: "--wa-studio-wcag", diffScope: "style" }
  ];
  var TOKEN_BOUNDS = Object.fromEntries(
    CONTROL_SCHEMA.filter((c) => c.type === "range").map((c) => [c.key, { min: c.min, max: c.max, step: c.step }])
  );
  var STORAGE_KEYS = {
    STATE: "wa_studio_state_v2",
    MEDIA_META: "wa_studio_media_meta_v2",
    SNAPSHOT_A: "wa_studio_snapshot_a_v2",
    LAST_ORPHAN_SWEEP: "wa_studio_last_sweep_v2"
  };

  // src/background.ts
  chrome.runtime.onInstalled.addListener(() => {
    try {
      void chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: false });
    } catch {
    }
  });
  chrome.runtime.onStartup.addListener(() => {
    void chrome.storage.local.set({ [STORAGE_KEYS.LAST_ORPHAN_SWEEP]: 0 });
  });
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || typeof msg !== "object") return false;
    if (msg.type === "WA_STUDIO_OPEN_SIDEPANEL") {
      const winId = msg.windowId ?? sender.tab?.windowId;
      if (chrome.sidePanel?.open && typeof winId === "number") {
        chrome.sidePanel.open({ windowId: winId }).then(() => sendResponse({ ok: true })).catch((err) => sendResponse({ ok: false, error: String(err) }));
        return true;
      }
      sendResponse({ ok: false, error: "sidePanel API unavailable" });
      return false;
    }
    return false;
  });
})();
