"use strict";
(() => {
  // src/schema/tokens.ts
  var ALL_FX_MODES = [
    "off",
    "snow",
    "rain",
    "sakura",
    "autumn",
    "fireflies",
    "aurora",
    "bokeh",
    "rain-glass"
  ];
  var FX_LABELS = {
    off: "Off",
    snow: "Snow",
    rain: "Rain",
    sakura: "Sakura",
    autumn: "Autumn",
    fireflies: "Fireflies",
    aurora: "Aurora",
    bokeh: "Bokeh",
    "rain-glass": "Rain Glass"
  };
  var STYLE_PACKS = {
    "floating-glass": {
      id: "floating-glass",
      name: "Floating Glass",
      tagline: "Translucent obsidian glass cards with soft rim light",
      preview: ["#0d1826", "#16354d", "#38d9a9"],
      cssFlavor: "glass",
      tokens: {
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
        specularSheen: 0.18
      }
    },
    "imessage-pill": {
      id: "imessage-pill",
      name: "iMessage Pill",
      tagline: "Plump sky-blue capsules and airy rounded typography",
      preview: ["#0b1220", "#1d4ed8", "#60a5fa"],
      cssFlavor: "pill",
      tokens: {
        accent: "#3b82f6",
        incomingBg: "#1f2937",
        incomingAlpha: 0.84,
        incomingText: "#f8fafc",
        outgoingBg: "#2563eb",
        outgoingAlpha: 0.92,
        outgoingText: "#ffffff",
        navBg: "#0f172a",
        navAlpha: 0.48,
        navBlur: 22,
        headerBg: "#0f172a",
        headerAlpha: 0.52,
        headerBlur: 24,
        composeBg: "#111827",
        composeAlpha: 0.68,
        composeBlur: 24,
        sidebarBg: "#0b1120",
        sidebarAlpha: 0.56,
        sidebarBlur: 18,
        cardBg: "#1e293b",
        cardAlpha: 0.46,
        bubbleRadius: 22,
        cardRadius: 18,
        composeRadius: 28,
        fontFamily: '"SF Pro Text", "Inter", system-ui, -apple-system, sans-serif',
        fontSize: 14.5,
        msgSpacing: 4,
        glassBorderAlpha: 0.1,
        specularSheen: 0.12
      }
    },
    "antigravity-zen": {
      id: "antigravity-zen",
      name: "Antigravity Zen",
      tagline: "Ultra-clean graphite minimalism inspired by modern AI chats",
      preview: ["#0c0e14", "#161b26", "#7aa2f7"],
      cssFlavor: "zen",
      tokens: {
        accent: "#7aa2f7",
        incomingBg: "#141720",
        incomingAlpha: 0.72,
        incomingText: "#e6ecff",
        outgoingBg: "#1d2740",
        outgoingAlpha: 0.78,
        outgoingText: "#f0f5ff",
        navBg: "#0b0d12",
        navAlpha: 0.22,
        navBlur: 14,
        headerBg: "#0b0d12",
        headerAlpha: 0.2,
        headerBlur: 14,
        composeBg: "#12151e",
        composeAlpha: 0.66,
        composeBlur: 22,
        sidebarBg: "#0b0d12",
        sidebarAlpha: 0.3,
        sidebarBlur: 14,
        cardBg: "#161a24",
        cardAlpha: 0.28,
        bubbleRadius: 16,
        cardRadius: 12,
        composeRadius: 20,
        fontFamily: '"Plus Jakarta Sans", "Inter", "Segoe UI", system-ui, sans-serif',
        fontSize: 14,
        msgSpacing: 7,
        glassBorderAlpha: 0.08,
        specularSheen: 0.14
      }
    },
    "editorial-minimal": {
      id: "editorial-minimal",
      name: "Editorial Minimal",
      tagline: "Warm paper ink tones with crisp serif reading rhythm",
      preview: ["#1a1714", "#2a241f", "#e7b57d"],
      cssFlavor: "editorial",
      tokens: {
        accent: "#e7b57d",
        incomingBg: "#231f1b",
        incomingAlpha: 0.8,
        incomingText: "#f5efe6",
        outgoingBg: "#3f3023",
        outgoingAlpha: 0.84,
        outgoingText: "#fff6ea",
        navBg: "#181411",
        navAlpha: 0.4,
        navBlur: 12,
        headerBg: "#181411",
        headerAlpha: 0.36,
        headerBlur: 14,
        composeBg: "#201b17",
        composeAlpha: 0.66,
        composeBlur: 16,
        sidebarBg: "#161310",
        sidebarAlpha: 0.48,
        sidebarBlur: 12,
        cardBg: "#26201b",
        cardAlpha: 0.32,
        bubbleRadius: 8,
        cardRadius: 8,
        composeRadius: 12,
        fontFamily: '"Georgia", "Iowan Old Style", "Times New Roman", serif',
        fontSize: 15,
        msgSpacing: 8,
        glassBorderAlpha: 0.11,
        specularSheen: 0.06
      }
    },
    "retro-terminal": {
      id: "retro-terminal",
      name: "Retro Terminal",
      tagline: "Phosphor-green monospace frames with sharp scanline poise",
      preview: ["#041008", "#0a2414", "#39ff88"],
      cssFlavor: "terminal",
      tokens: {
        accent: "#39ff88",
        incomingBg: "#06140c",
        incomingAlpha: 0.86,
        incomingText: "#b8ffd2",
        outgoingBg: "#0c2918",
        outgoingAlpha: 0.88,
        outgoingText: "#e6fff0",
        navBg: "#030b06",
        navAlpha: 0.62,
        navBlur: 8,
        headerBg: "#030c07",
        headerAlpha: 0.58,
        headerBlur: 8,
        composeBg: "#041109",
        composeAlpha: 0.78,
        composeBlur: 10,
        sidebarBg: "#030b06",
        sidebarAlpha: 0.64,
        sidebarBlur: 8,
        cardBg: "#081e11",
        cardAlpha: 0.44,
        bubbleRadius: 4,
        cardRadius: 4,
        composeRadius: 6,
        fontFamily: '"JetBrains Mono", "Cascadia Code", "Consolas", monospace',
        fontSize: 13.5,
        msgSpacing: 6,
        glassBorderAlpha: 0.28,
        specularSheen: 0.08
      }
    }
  };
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
      mode: "snow",
      sidebarMode: "auto",
      density: 1,
      speed: 1,
      fpsCap: 60,
      capAccumulation: 0.85,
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
  function clamp(val, min, max) {
    if (!Number.isFinite(val)) return min;
    return Math.max(min, Math.min(max, val));
  }
  function isValidHexColor(v) {
    return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v.trim());
  }
  function sanitizeTokens(raw, fallback = DEFAULT_TOKENS) {
    const src = raw && typeof raw === "object" ? raw : {};
    const out = { ...fallback };
    const rec = out;
    for (const ctrl of CONTROL_SCHEMA) {
      const val = src[ctrl.key];
      if (ctrl.type === "color" && isValidHexColor(val)) {
        rec[ctrl.key] = val.trim().toLowerCase();
      } else if (ctrl.type === "range" && typeof val === "number" && Number.isFinite(val)) {
        rec[ctrl.key] = clamp(val, ctrl.min, ctrl.max);
      } else if (ctrl.type === "boolean" && typeof val === "boolean") {
        rec[ctrl.key] = val;
      }
    }
    for (const extraColor of ["incomingText", "outgoingText"]) {
      if (isValidHexColor(src[extraColor])) out[extraColor] = src[extraColor].trim().toLowerCase();
    }
    if (typeof src.fontFamily === "string" && src.fontFamily.trim().length > 0 && src.fontFamily.length <= 220) {
      out.fontFamily = src.fontFamily.trim();
    }
    return out;
  }
  function sanitizeMediaSurface(raw, fallback = DEFAULT_MEDIA_SURFACE) {
    const src = raw && typeof raw === "object" ? raw : {};
    const mode = src.mode === "image" || src.mode === "video" || src.mode === "slideshow" || src.mode === "none" ? src.mode : fallback.mode;
    const slides = Array.isArray(src.slides) ? src.slides.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 128).slice(0, 500) : [...fallback.slides];
    return {
      mode,
      mediaId: typeof src.mediaId === "string" ? src.mediaId : fallback.mediaId,
      videoId: typeof src.videoId === "string" ? src.videoId : fallback.videoId,
      posterId: typeof src.posterId === "string" ? src.posterId : fallback.posterId,
      slides,
      intervalSec: typeof src.intervalSec === "number" ? clamp(src.intervalSec, 2, 3600) : fallback.intervalSec,
      transitionMs: typeof src.transitionMs === "number" ? clamp(src.transitionMs, 0, 4e3) : fallback.transitionMs,
      shuffle: typeof src.shuffle === "boolean" ? src.shuffle : fallback.shuffle,
      fit: src.fit === "cover" || src.fit === "auto-trim" ? src.fit : fallback.fit,
      zoom: typeof src.zoom === "number" ? clamp(src.zoom, 100, 200) : fallback.zoom,
      blurOverscan: typeof src.blurOverscan === "boolean" ? src.blurOverscan : fallback.blurOverscan,
      pauseWhenHidden: typeof src.pauseWhenHidden === "boolean" ? src.pauseWhenHidden : fallback.pauseWhenHidden,
      dim: typeof src.dim === "number" ? clamp(src.dim, 0, 0.85) : fallback.dim,
      blur: typeof src.blur === "number" ? clamp(src.blur, 0, 24) : fallback.blur
    };
  }
  function sanitizeState(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const pack = typeof src.pack === "string" && src.pack in STYLE_PACKS ? src.pack : DEFAULT_STATE.pack;
    const fxRaw = src.fx && typeof src.fx === "object" ? src.fx : {};
    const fxMode = ALL_FX_MODES.includes(fxRaw.mode) ? fxRaw.mode : DEFAULT_STATE.fx.mode;
    const sidebarMode = fxRaw.sidebarMode === "auto" || ALL_FX_MODES.includes(fxRaw.sidebarMode) ? fxRaw.sidebarMode : DEFAULT_STATE.fx.sidebarMode;
    const audioRaw = src.audio && typeof src.audio === "object" ? src.audio : {};
    const soundMode = audioRaw.mode === "rain" || audioRaw.mode === "fireplace" || audioRaw.mode === "wind" || audioRaw.mode === "off" ? audioRaw.mode : "off";
    const scenesRaw = src.scenes && typeof src.scenes === "object" ? src.scenes : {};
    const activeScene = ["manual", "morning", "day", "sunset", "night"].includes(scenesRaw.activeScene) ? scenesRaw.activeScene : "manual";
    const weatherSync = ["none", "live", "clear", "rain", "snow", "spring", "autumn"].includes(scenesRaw.weatherSync) ? scenesRaw.weatherSync : "none";
    const uxRaw = src.ux && typeof src.ux === "object" ? src.ux : {};
    const chamRaw = src.chameleon && typeof src.chameleon === "object" ? src.chameleon : {};
    const mediaRaw = src.media && typeof src.media === "object" ? src.media : {};
    const rules = Array.isArray(src.rules) ? src.rules.filter((r) => !!r && typeof r === "object").slice(0, 100).map((r, i) => ({
      id: typeof r.id === "string" && r.id ? r.id : `rule-${i}`,
      name: typeof r.name === "string" ? r.name.slice(0, 80) : `Rule ${i + 1}`,
      enabled: typeof r.enabled === "boolean" ? r.enabled : true,
      matchType: ["groups", "favorites", "regex", "contains"].includes(r.matchType) ? r.matchType : "contains",
      pattern: typeof r.pattern === "string" ? r.pattern.slice(0, 200) : "",
      priority: typeof r.priority === "number" ? clamp(r.priority, 0, 999) : 10,
      tokens: r.tokens && typeof r.tokens === "object" ? r.tokens : void 0,
      fxMode: r.fxMode === "inherit" || ALL_FX_MODES.includes(r.fxMode) ? r.fxMode : "inherit",
      media: r.media && typeof r.media === "object" ? r.media : void 0
    })) : [];
    const chats = {};
    if (src.chats && typeof src.chats === "object") {
      for (const [k, v] of Object.entries(src.chats)) {
        if (!v || typeof v !== "object" || k.length > 256) continue;
        const ov = v;
        chats[k] = {
          label: typeof ov.label === "string" ? ov.label.slice(0, 120) : void 0,
          tokens: ov.tokens && typeof ov.tokens === "object" ? ov.tokens : void 0,
          media: ov.media && typeof ov.media === "object" ? ov.media : void 0,
          fxMode: ov.fxMode === "inherit" || ALL_FX_MODES.includes(ov.fxMode) ? ov.fxMode : "inherit",
          updatedAt: typeof ov.updatedAt === "number" ? ov.updatedAt : Date.now()
        };
      }
    }
    const selectorOverrides = {};
    if (src.selectorOverrides && typeof src.selectorOverrides === "object") {
      for (const [k, v] of Object.entries(src.selectorOverrides)) {
        if (typeof v === "string" && v.trim() && v.length <= 240) {
          selectorOverrides[k] = v.trim();
        }
      }
    }
    return {
      version: 2,
      enabled: typeof src.enabled === "boolean" ? src.enabled : true,
      pack,
      tokens: sanitizeTokens(src.tokens, DEFAULT_TOKENS),
      chameleon: {
        enabled: typeof chamRaw.enabled === "boolean" ? chamRaw.enabled : false,
        strength: typeof chamRaw.strength === "number" ? clamp(chamRaw.strength, 0, 1) : 0.72,
        source: chamRaw.source === "sidebar" ? "sidebar" : "chat",
        tintFx: typeof chamRaw.tintFx === "boolean" ? chamRaw.tintFx : true
      },
      media: {
        chat: sanitizeMediaSurface(mediaRaw.chat),
        sidebar: sanitizeMediaSurface(mediaRaw.sidebar)
      },
      fx: {
        mode: fxMode,
        sidebarMode,
        density: typeof fxRaw.density === "number" ? clamp(fxRaw.density, 0.2, 2) : 1,
        speed: typeof fxRaw.speed === "number" ? clamp(fxRaw.speed, 0.3, 2.2) : 1,
        fpsCap: typeof fxRaw.fpsCap === "number" ? clamp(fxRaw.fpsCap, 15, 60) : 60,
        capAccumulation: typeof fxRaw.capAccumulation === "number" ? clamp(fxRaw.capAccumulation, 0, 1) : 0.85,
        dripChance: typeof fxRaw.dripChance === "number" ? clamp(fxRaw.dripChance, 0, 1) : 0.35,
        composeAtmosphere: typeof fxRaw.composeAtmosphere === "boolean" ? fxRaw.composeAtmosphere : true,
        keywordBursts: typeof fxRaw.keywordBursts === "boolean" ? fxRaw.keywordBursts : true,
        enterPulse: typeof fxRaw.enterPulse === "boolean" ? fxRaw.enterPulse : true,
        typingWave: typeof fxRaw.typingWave === "boolean" ? fxRaw.typingWave : true,
        chatEnterAnim: typeof fxRaw.chatEnterAnim === "boolean" ? fxRaw.chatEnterAnim : true,
        preferWorker: typeof fxRaw.preferWorker === "boolean" ? fxRaw.preferWorker : true,
        autoMatchWallpaper: typeof fxRaw.autoMatchWallpaper === "boolean" ? fxRaw.autoMatchWallpaper : false,
        autoRotateMinutes: typeof fxRaw.autoRotateMinutes === "number" ? clamp(fxRaw.autoRotateMinutes, 0, 120) : 0
      },
      audio: {
        mode: soundMode,
        volume: typeof audioRaw.volume === "number" ? clamp(audioRaw.volume, 0, 1) : 0.35,
        autoDuck: typeof audioRaw.autoDuck === "boolean" ? audioRaw.autoDuck : true
      },
      scenes: {
        activeScene,
        autoTimeOfDay: typeof scenesRaw.autoTimeOfDay === "boolean" ? scenesRaw.autoTimeOfDay : false,
        weatherSync,
        favorites: Array.isArray(scenesRaw.favorites) ? scenesRaw.favorites.filter((s) => ["morning", "day", "sunset", "night"].includes(s)).slice(0, 4) : ["morning", "day", "sunset", "night"]
      },
      ux: {
        focusMode: typeof uxRaw.focusMode === "boolean" ? uxRaw.focusMode : false,
        privacyBlur: typeof uxRaw.privacyBlur === "boolean" ? uxRaw.privacyBlur : false,
        splashEnabled: typeof uxRaw.splashEnabled === "boolean" ? uxRaw.splashEnabled : true,
        splashStyle: uxRaw.splashStyle === "minimal" || uxRaw.splashStyle === "off" || uxRaw.splashStyle === "aurora" ? uxRaw.splashStyle : "aurora",
        showUnreadGlow: typeof uxRaw.showUnreadGlow === "boolean" ? uxRaw.showUnreadGlow : true
      },
      rules,
      chats,
      selectorOverrides,
      updatedAt: typeof src.updatedAt === "number" ? src.updatedAt : Date.now()
    };
  }
  function collectReferencedMediaIds(state) {
    const refs = /* @__PURE__ */ new Set();
    const addSurf = (s) => {
      if (!s) return;
      if (s.mediaId) refs.add(s.mediaId);
      if (s.videoId) refs.add(s.videoId);
      if (s.posterId) refs.add(s.posterId);
      if (Array.isArray(s.slides)) {
        for (const id of s.slides) if (id) refs.add(id);
      }
    };
    addSurf(state.media.chat);
    addSurf(state.media.sidebar);
    for (const r of state.rules) addSurf(r.media);
    for (const c of Object.values(state.chats)) addSurf(c.media);
    return refs;
  }
  function makeId(prefix = "m") {
    const rnd = Math.random().toString(36).slice(2, 9);
    return `${prefix}_${Date.now().toString(36)}_${rnd}`;
  }

  // src/core/audio.ts
  var AmbientAudioEngine = class {
    ctx = null;
    masterGain = null;
    activeSource = null;
    crackleTimer = null;
    mode = "off";
    volume = 0.35;
    autoDuck = true;
    ducked = false;
    tabHidden = false;
    ensureContext() {
      if (this.ctx) return this.ctx;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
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
    createNoiseBuffer(ctx, seconds = 3, brown = false) {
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
    stopNodes() {
      if (this.crackleTimer) {
        clearInterval(this.crackleTimer);
        this.crackleTimer = null;
      }
      if (this.activeSource) {
        try {
          this.activeSource.stop();
          this.activeSource.disconnect();
        } catch {
        }
        this.activeSource = null;
      }
    }
    apply(settings, tabVisible2) {
      this.tabHidden = !tabVisible2;
      this.volume = settings.volume;
      this.autoDuck = settings.autoDuck;
      if (settings.mode === "off") {
        this.mode = "off";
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
      if (tabVisible2 && ctx.state === "suspended") {
        void ctx.resume().catch(() => void 0);
      }
      if (modeChanged || !this.activeSource) {
        this.stopNodes();
        const source = ctx.createBufferSource();
        source.loop = true;
        if (settings.mode === "rain") {
          source.buffer = this.createNoiseBuffer(ctx, 3, false);
          const filter = ctx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.value = 1150;
          filter.Q.value = 0.55;
          source.connect(filter);
          filter.connect(this.masterGain);
        } else if (settings.mode === "wind") {
          source.buffer = this.createNoiseBuffer(ctx, 4, true);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 340;
          source.connect(filter);
          filter.connect(this.masterGain);
        } else if (settings.mode === "fireplace") {
          source.buffer = this.createNoiseBuffer(ctx, 3, true);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 260;
          source.connect(filter);
          filter.connect(this.masterGain);
          this.crackleTimer = setInterval(() => {
            if (!this.ctx || !this.masterGain || this.ducked || this.tabHidden) return;
            if (Math.random() > 0.35) return;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.value = 600 + Math.random() * 1400;
            g.gain.setValueAtTime(0.03 * this.volume, this.ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(1e-4, this.ctx.currentTime + 0.045);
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
    checkDuckState() {
      if (!this.autoDuck) {
        this.ducked = false;
        this.updateGain();
        return false;
      }
      const mediaEls = Array.from(document.querySelectorAll("audio, video")).filter(
        (el) => !el.classList.contains("wa-studio-media-video")
      );
      const anyPlaying = mediaEls.some((m) => !m.paused && !m.ended && !m.muted);
      this.ducked = anyPlaying;
      this.updateGain();
      return anyPlaying;
    }
    updateGain() {
      if (!this.ctx || !this.masterGain) return;
      const target = this.mode === "off" || this.ducked || this.tabHidden ? 0 : this.volume * 0.28;
      try {
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
      } catch {
        this.masterGain.gain.value = target;
      }
    }
    getStats() {
      return {
        mode: this.mode,
        active: this.mode !== "off" && Boolean(this.activeSource),
        ducked: this.ducked,
        tabHidden: this.tabHidden,
        volume: this.volume
      };
    }
    dispose() {
      this.stopNodes();
      if (this.ctx) {
        void this.ctx.close().catch(() => void 0);
        this.ctx = null;
        this.masterGain = null;
      }
    }
  };
  var ambientAudio = new AmbientAudioEngine();

  // src/core/storage.ts
  var IDB_NAME = "wa-studio-vault-v2";
  var IDB_VERSION = 1;
  var STORE_BLOBS = "blobs";
  var STORE_THUMBS = "thumbs";
  var OPFS_DIR_NAME = "wa-studio-media";
  var BinaryVault = class {
    dbPromise = null;
    opfsDirPromise = null;
    urlCache = /* @__PURE__ */ new Map();
    uploadSessions = /* @__PURE__ */ new Map();
    activeBackend = "idb";
    getDb() {
      if (this.dbPromise) return this.dbPromise;
      this.dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_BLOBS)) {
            db.createObjectStore(STORE_BLOBS);
          }
          if (!db.objectStoreNames.contains(STORE_THUMBS)) {
            db.createObjectStore(STORE_THUMBS);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return this.dbPromise;
    }
    async getOpfsDir() {
      if (this.opfsDirPromise) return this.opfsDirPromise;
      this.opfsDirPromise = (async () => {
        try {
          if (!navigator.storage?.getDirectory) return null;
          const root = await navigator.storage.getDirectory();
          const dir = await root.getDirectoryHandle(OPFS_DIR_NAME, { create: true });
          this.activeBackend = "opfs";
          return dir;
        } catch {
          this.activeBackend = "idb";
          return null;
        }
      })();
      return this.opfsDirPromise;
    }
    async opfsWrite(id, blob) {
      const dir = await this.getOpfsDir();
      if (!dir) return false;
      try {
        const fileHandle = await dir.getFileHandle(id, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        return true;
      } catch {
        return false;
      }
    }
    async opfsRead(id) {
      const dir = await this.getOpfsDir();
      if (!dir) return null;
      try {
        const fileHandle = await dir.getFileHandle(id);
        const file = await fileHandle.getFile();
        return file.size > 0 ? file : null;
      } catch {
        return null;
      }
    }
    async opfsDelete(id) {
      const dir = await this.getOpfsDir();
      if (!dir) return;
      try {
        await dir.removeEntry(id);
      } catch {
      }
    }
    async opfsList() {
      const dir = await this.getOpfsDir();
      if (!dir) return [];
      const names = [];
      try {
        const entries = dir.keys?.();
        if (entries) {
          for await (const k of entries) names.push(k);
        }
      } catch {
      }
      return names;
    }
    async idbPut(store2, key, value) {
      const db = await this.getDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(store2, "readwrite");
        tx.objectStore(store2).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    async idbGet(store2, key) {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(store2, "readonly");
        const req = tx.objectStore(store2).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    }
    async idbDelete(store2, key) {
      const db = await this.getDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(store2, "readwrite");
        tx.objectStore(store2).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    async idbKeys(store2) {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(store2, "readonly");
        const req = tx.objectStore(store2).getAllKeys();
        req.onsuccess = () => resolve(req.result.map(String));
        req.onerror = () => reject(req.error);
      });
    }
    async getMetaMap() {
      try {
        const res = await chrome.storage.local.get(STORAGE_KEYS.MEDIA_META);
        const map = res[STORAGE_KEYS.MEDIA_META];
        return map && typeof map === "object" ? map : {};
      } catch {
        return {};
      }
    }
    async saveMetaMap(map) {
      try {
        await chrome.storage.local.set({ [STORAGE_KEYS.MEDIA_META]: map });
      } catch {
      }
    }
    async storeBlob(blob, info) {
      const id = info.id || makeId(info.kind === "video" ? "vid" : "img");
      const mime = blob.type || (info.kind === "video" ? "video/mp4" : "image/png");
      const typedBlob = blob.type === mime ? blob : new Blob([blob], { type: mime });
      let storage = "idb";
      const wroteOpfs = await this.opfsWrite(id, typedBlob);
      if (wroteOpfs) {
        storage = "opfs";
        await this.idbDelete(STORE_BLOBS, id).catch(() => void 0);
      } else {
        await this.idbPut(STORE_BLOBS, id, typedBlob);
        storage = "idb";
      }
      let width = info.width || 0;
      let height = info.height || 0;
      if ((!width || !height) && info.kind === "image" && typeof createImageBitmap === "function") {
        try {
          const bmp = await createImageBitmap(typedBlob);
          width = bmp.width;
          height = bmp.height;
          await this.generateAndStoreThumb(id, bmp);
          bmp.close();
        } catch {
        }
      }
      const meta = {
        id,
        name: info.name.slice(0, 120),
        mime,
        size: typedBlob.size,
        kind: info.kind,
        width,
        height,
        createdAt: Date.now(),
        storage
      };
      const map = await this.getMetaMap();
      map[id] = meta;
      await this.saveMetaMap(map);
      return meta;
    }
    async generateAndStoreThumb(id, bmp) {
      try {
        const scale = Math.min(1, 96 / Math.max(bmp.width, bmp.height, 1));
        const w = Math.max(1, Math.round(bmp.width * scale));
        const h = Math.max(1, Math.round(bmp.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(bmp, 0, 0, w, h);
        const thumbUrl = canvas.toDataURL("image/jpeg", 0.72);
        await this.idbPut(STORE_THUMBS, id, thumbUrl);
      } catch {
      }
    }
    async getThumb(id) {
      return this.idbGet(STORE_THUMBS, id).catch(() => null);
    }
    async getBlob(id) {
      const map = await this.getMetaMap();
      const meta = map[id];
      let blob = await this.opfsRead(id);
      if (!blob) {
        blob = await this.idbGet(STORE_BLOBS, id).catch(() => null);
      }
      if (!blob) return null;
      if (meta?.mime && blob.type !== meta.mime) {
        return new Blob([blob], { type: meta.mime });
      }
      return blob;
    }
    async getObjectUrl(id) {
      const existing = this.urlCache.get(id);
      if (existing) {
        existing.lastUsed = Date.now();
        return existing.url;
      }
      const blob = await this.getBlob(id);
      if (!blob) return null;
      const url = URL.createObjectURL(blob);
      this.urlCache.set(id, { url, bytes: blob.size, mime: blob.type, lastUsed: Date.now() });
      this.trimUrlCache(24);
      return url;
    }
    trimUrlCache(maxEntries) {
      if (this.urlCache.size <= maxEntries) return;
      const entries = [...this.urlCache.entries()].sort((a, b) => a[1].lastUsed - b[1].lastUsed);
      const excess = entries.length - maxEntries;
      for (let i = 0; i < excess; i++) {
        const [id, entry] = entries[i];
        URL.revokeObjectURL(entry.url);
        this.urlCache.delete(id);
      }
    }
    releaseObjectUrl(id) {
      const entry = this.urlCache.get(id);
      if (entry) {
        URL.revokeObjectURL(entry.url);
        this.urlCache.delete(id);
      }
    }
    async deleteBlob(id) {
      this.releaseObjectUrl(id);
      await this.opfsDelete(id);
      await this.idbDelete(STORE_BLOBS, id).catch(() => void 0);
      await this.idbDelete(STORE_THUMBS, id).catch(() => void 0);
      const map = await this.getMetaMap();
      if (id in map) {
        delete map[id];
        await this.saveMetaMap(map);
      }
    }
    async listMeta() {
      const map = await this.getMetaMap();
      return Object.values(map).sort((a, b) => b.createdAt - a.createdAt);
    }
    async clearAllMedia() {
      const map = await this.getMetaMap();
      const ids = /* @__PURE__ */ new Set([
        ...Object.keys(map),
        ...await this.opfsList(),
        ...await this.idbKeys(STORE_BLOBS).catch(() => [])
      ]);
      for (const id of ids) {
        this.releaseObjectUrl(id);
        await this.opfsDelete(id);
        await this.idbDelete(STORE_BLOBS, id).catch(() => void 0);
        await this.idbDelete(STORE_THUMBS, id).catch(() => void 0);
      }
      await this.saveMetaMap({});
      return ids.size;
    }
    async sweepOrphans(referencedIds, minAgeMs = 10 * 60 * 1e3) {
      const now = Date.now();
      const map = await this.getMetaMap();
      const opfsIds = await this.opfsList();
      const idbIds = await this.idbKeys(STORE_BLOBS).catch(() => []);
      const allIds = /* @__PURE__ */ new Set([...Object.keys(map), ...opfsIds, ...idbIds]);
      let removed = 0;
      let freedBytes = 0;
      for (const id of allIds) {
        if (referencedIds.has(id)) continue;
        const meta = map[id];
        if (meta && now - meta.createdAt < minAgeMs) continue;
        const size = meta?.size ?? (await this.getBlob(id))?.size ?? 0;
        await this.deleteBlob(id);
        removed++;
        freedBytes += size;
      }
      return { removed, freedBytes };
    }
    // Chunked binary upload receiver for cross-origin Side Panel -> WA Web OPFS/IDB vault
    beginUpload(payload) {
      this.uploadSessions.set(payload.uploadId, {
        id: makeId(payload.kind === "video" ? "vid" : "img"),
        name: payload.name,
        mime: payload.mime,
        kind: payload.kind,
        width: payload.width || 0,
        height: payload.height || 0,
        totalChunks: Math.max(1, payload.totalChunks),
        chunks: new Array(Math.max(1, payload.totalChunks)).fill(null),
        createdAt: Date.now()
      });
    }
    appendUploadChunk(uploadId, index, bytes) {
      const s = this.uploadSessions.get(uploadId);
      if (!s || index < 0 || index >= s.totalChunks) return false;
      if (typeof bytes === "string") {
        try {
          const bin = atob(bytes);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          s.chunks[index] = arr;
        } catch {
          return false;
        }
      } else {
        s.chunks[index] = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      }
      return true;
    }
    async commitUpload(uploadId) {
      const s = this.uploadSessions.get(uploadId);
      if (!s) return null;
      this.uploadSessions.delete(uploadId);
      const parts = [];
      for (const chunk of s.chunks) {
        if (!chunk) return null;
        parts.push(chunk);
      }
      const blob = new Blob(parts, { type: s.mime });
      return this.storeBlob(blob, {
        id: s.id,
        name: s.name,
        kind: s.kind,
        width: s.width,
        height: s.height
      });
    }
    async getStats() {
      const opfsDir = await this.getOpfsDir();
      const map = await this.getMetaMap();
      const metas = Object.values(map);
      const totalBlobBytes = metas.reduce((acc, m) => acc + (m.size || 0), 0);
      let blobUrlCacheBytes = 0;
      for (const e of this.urlCache.values()) blobUrlCacheBytes += e.bytes;
      let storageLocalBytes = 0;
      let base64Leaks = 0;
      try {
        const all = await chrome.storage.local.get(null);
        const serialized = JSON.stringify(all);
        storageLocalBytes = new Blob([serialized]).size;
        const matches = serialized.match(/data:[a-zA-Z0-9/+.-]+;base64,[A-Za-z0-9+/=]{1024,}/g);
        base64Leaks = matches ? matches.length : 0;
      } catch {
      }
      let storageQuotaBytes = 0;
      let storageUsageBytes = 0;
      try {
        const est = await navigator.storage?.estimate?.();
        storageQuotaBytes = est?.quota || 0;
        storageUsageBytes = est?.usage || 0;
      } catch {
      }
      return {
        backend: opfsDir ? "opfs" : this.activeBackend,
        opfsAvailable: Boolean(opfsDir),
        fileCount: metas.length,
        totalBlobBytes,
        blobUrlCacheCount: this.urlCache.size,
        blobUrlCacheBytes,
        storageLocalBytes,
        storageQuotaBytes,
        storageUsageBytes,
        base64Leaks
      };
    }
  };
  async function loadState() {
    try {
      const res = await chrome.storage.local.get(STORAGE_KEYS.STATE);
      return res[STORAGE_KEYS.STATE] ?? null;
    } catch {
      return null;
    }
  }
  async function saveState(state) {
    try {
      await chrome.storage.local.set({ [STORAGE_KEYS.STATE]: state });
    } catch {
    }
  }
  var vault = new BinaryVault();

  // src/core/bundle.ts
  function bytesToBase64(bytes) {
    let bin = "";
    const chunk = 32768;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function exportThemeBundle(state, options = {}) {
    const bundle = {
      format: "wa-studio-theme",
      schemaVersion: 2,
      name: (options.name || `WA Studio Theme (${state.pack})`).slice(0, 80),
      author: (options.author || "WA Studio User").slice(0, 60),
      description: (options.description || "Portable WA Studio theme bundle").slice(0, 240),
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      preview: [state.tokens.incomingBg, state.tokens.outgoingBg, state.tokens.accent],
      state: structuredClone(state)
    };
    if (options.includeMedia) {
      const refs = collectReferencedMediaIds(state);
      const metaMap = await vault.getMetaMap();
      const packed = [];
      for (const id of refs) {
        const meta = metaMap[id];
        const blob = await vault.getBlob(id);
        if (!meta || !blob) continue;
        if (blob.size > 15 * 1024 * 1024) continue;
        const buf = new Uint8Array(await blob.arrayBuffer());
        packed.push({ meta, dataBase64: bytesToBase64(buf) });
      }
      bundle.media = packed;
    }
    return bundle;
  }
  async function importThemeBundle(rawInput) {
    let parsed;
    try {
      parsed = typeof rawInput === "string" ? JSON.parse(rawInput) : rawInput;
    } catch {
      return { ok: false, error: "Invalid JSON in .watheme bundle.", mediaImported: 0 };
    }
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "Bundle root must be an object.", mediaImported: 0 };
    }
    const obj = parsed;
    if (obj.format !== "wa-studio-theme" || obj.schemaVersion !== 2 || !obj.state || typeof obj.state !== "object") {
      return { ok: false, error: "Unsupported bundle format or schemaVersion (expected wa-studio-theme v2).", mediaImported: 0 };
    }
    let mediaImported = 0;
    if (Array.isArray(obj.media)) {
      for (const item of obj.media) {
        if (!item || typeof item !== "object") continue;
        const rec = item;
        if (!rec.meta?.id || typeof rec.dataBase64 !== "string") continue;
        try {
          const bytes = base64ToBytes(rec.dataBase64);
          const blob = new Blob([bytes], { type: rec.meta.mime || "image/png" });
          await vault.storeBlob(blob, {
            id: rec.meta.id,
            name: rec.meta.name || rec.meta.id,
            kind: rec.meta.kind === "video" ? "video" : "image",
            width: rec.meta.width,
            height: rec.meta.height
          });
          mediaImported++;
        } catch {
        }
      }
    }
    const sanitized = sanitizeState(obj.state);
    const preview = Array.isArray(obj.preview) && obj.preview.length === 3 ? obj.preview : [sanitized.tokens.incomingBg, sanitized.tokens.outgoingBg, sanitized.tokens.accent];
    return {
      ok: true,
      state: sanitized,
      mediaImported,
      name: typeof obj.name === "string" ? obj.name : "Imported Theme",
      preview
    };
  }

  // src/core/fx-renderer.ts
  function hexToRgb01(hex) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return [0.22, 0.85, 0.66];
    return [r / 255, g / 255, b / 255];
  }
  var AURORA_VERT = `#version 300 es
precision mediump float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;
  var AURORA_FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 outColor;
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uAccent;
uniform vec3 uSecondary;
uniform float uDensity;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.05 + vec2(3.1, 1.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Domain-warped magnetic curtains with crisp bright 557nm lower hem + distinct vertical ray striations
  float warp1 = fbm(vec2(p.x * 0.9 - uTime * 0.06, uTime * 0.03));
  float base1 = 0.38 + sin(p.x * 1.9 + uTime * 0.22 + warp1 * 1.6) * 0.09 + cos(p.x * 1.1 - uTime * 0.14) * 0.06;
  float d1 = uv.y - base1;
  float hem1 = smoothstep(-0.018, 0.024, d1);
  float rim1 = exp(-max(0.0, d1) * 20.0) * hem1;
  float curtain1 = hem1 * exp(-max(0.0, d1) * 2.55);
  float rayCoord1 = p.x * 20.0 + warp1 * 3.8 + uTime * 0.14;
  float rays1 = 0.28 + 0.72 * pow(noise(vec2(rayCoord1, d1 * 1.2 - uTime * 0.05)), 2.1);

  float warp2 = fbm(vec2(p.x * 1.2 + uTime * 0.05 + 6.4, uTime * 0.025));
  float base2 = 0.50 + cos(p.x * 1.55 - uTime * 0.18 + warp2 * 1.4) * 0.08 + (warp2 - 0.5) * 0.14;
  float d2 = uv.y - base2;
  float hem2 = smoothstep(-0.018, 0.028, d2);
  float rim2 = exp(-max(0.0, d2) * 18.0) * hem2;
  float curtain2 = hem2 * exp(-max(0.0, d2) * 2.9);
  float rays2 = 0.25 + 0.75 * pow(noise(vec2(p.x * 17.0 + warp2 * 3.2 - uTime * 0.12, d2 * 1.5)), 2.0);

  // Physical emission spectra: 557nm emerald oxygen lower edge -> Chameleon accent -> violet/magenta upper fringe
  vec3 cEdge = mix(vec3(0.08, 0.96, 0.52), uAccent, 0.52);
  vec3 cMid = mix(vec3(0.14, 0.80, 0.72), uAccent, 0.62);
  vec3 cViolet = mix(vec3(0.52, 0.24, 0.94), uSecondary, 0.55);
  vec3 cPink = vec3(0.88, 0.30, 0.68);

  vec3 spec1 = mix(cEdge, cMid, smoothstep(0.0, 0.12, d1));
  spec1 = mix(spec1, cViolet, smoothstep(0.12, 0.42, d1));
  spec1 = mix(spec1, cPink, smoothstep(0.36, 0.72, d1));

  vec3 spec2 = mix(cMid, cViolet, smoothstep(0.0, 0.28, d2));
  spec2 = mix(spec2, cPink, smoothstep(0.24, 0.62, d2));

  float i1 = (curtain1 * 0.85 + rim1 * 0.75) * rays1;
  float i2 = (curtain2 * 0.68 + rim2 * 0.55) * rays2;
  vec3 col = spec1 * i1 * 1.15 + spec2 * i2 * 0.85;

  // Delicate crisp upper-sky stars (zero square grid artifacts)
  vec2 starGrid = vec2(96.0, 56.0);
  vec2 sg = floor(uv * starGrid);
  vec2 sf = fract(uv * starGrid) - 0.5;
  float seed = hash(sg);
  float starMask = step(0.985, seed) * smoothstep(0.20, 0.72, uv.y);
  vec2 jitter = (vec2(hash(sg + 1.7), hash(sg + 4.3)) - 0.5) * 0.58;
  float dotStar = (1.0 - smoothstep(0.0, 0.11, length(sf - jitter))) * starMask * (0.4 + 0.6 * sin(uTime * 2.2 + seed * 18.8));
  col += vec3(0.94, 0.98, 1.0) * dotStar * 0.95;

  float alpha = clamp((i1 * 0.58 + i2 * 0.42 + dotStar * 0.65) * min(1.3, 0.76 + uDensity * 0.30), 0.0, 0.82);
  outColor = vec4(col * alpha, alpha);
}
`;
  var RAIN_GLASS_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uAccent;
uniform float uDensity;
uniform sampler2D uBackdrop;
uniform float uHasBackdrop;

// Strictly-ascending GLSL ES 3.00 safe smoothstep (handles both a < b and a > b with zero driver UB!)
float S(float a, float b, float t) {
  if (a < b) return smoothstep(a, b, t);
  if (a > b) return 1.0 - smoothstep(b, a, t);
  return step(a, t);
}

vec3 N13(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.11369, 0.13787));
  p3 += dot(p3, p3.yzx + 19.19);
  return fract(vec3((p3.x + p3.y) * p3.z, (p3.x + p3.z) * p3.y, (p3.y + p3.z) * p3.x));
}

float N(float t) {
  return fract(sin(t * 12345.564) * 7658.76);
}

float Saw(float b, float t) {
  return S(0.0, b, t) * S(1.0, b, t);
}

vec2 DropLayer2(vec2 uv, float t) {
  vec2 UV = uv;
  // Scrolling uv.y upward (+t) moves grid-anchored raindrops CONTINUOUSLY downward (-y) across the whole pane!
  uv.y += t * 0.75;
  vec2 a = vec2(6.0, 1.0);
  vec2 grid = a * 2.0;
  vec2 id = floor(uv * grid);

  float colShift = N(id.x);
  uv.y += colShift;

  id = floor(uv * grid);
  vec3 n = N13(id.x * 35.2 + id.y * 2376.1);
  vec2 st = fract(uv * grid) - vec2(0.5, 0.0);

  float x = n.x - 0.5;
  float y = UV.y * 20.0;
  float wiggle = sin(y + sin(y));
  x += wiggle * (0.5 - abs(x)) * (n.z - 0.5);
  x *= 0.7;
  float ti = fract(t + n.z);
  y = (Saw(0.85, ti) - 0.5) * 0.9 + 0.5;
  vec2 p = vec2(x, y);

  // Main gravity drop SDF
  float d = length((st - p) * a.yx);
  float mainDrop = S(0.4, 0.0, d);

  // Smoothly narrowing wiped channel ABOVE the falling drop
  float r = sqrt(S(1.0, y, st.y));
  float cd = abs(st.x - x);
  float trail = S(0.23 * r, 0.15 * r * r, cd);
  float trailFront = S(-0.02, 0.02, st.y - y);
  trail *= trailFront * r * r;

  // Discrete rounded water droplets clinging inside the wiped wake
  y = UV.y;
  float trail2 = S(0.2 * r, 0.0, cd);
  float droplets = max(0.0, (sin(y * (1.0 - y) * 120.0) - st.y)) * trail2 * trailFront * n.z;
  y = fract(y * 10.0) + (st.y - 0.5);
  float dd = length(st - vec2(x, y));
  droplets = S(0.3, 0.0, dd);
  float m = mainDrop + droplets * r * trailFront;

  return vec2(m, trail);
}

float StaticDrops(vec2 uv, float t) {
  uv *= 38.0;
  vec2 id = floor(uv);
  uv = fract(uv) - 0.5;
  vec3 n = N13(id.x * 107.45 + id.y * 3543.654);
  vec2 p = (n.xy - 0.5) * 0.7;
  float d = length(uv - p);
  float fade = Saw(0.025, fract(t + n.z));
  float c = S(0.32, 0.0, d) * fract(n.z * 10.0) * fade;
  return c;
}

vec2 Drops(vec2 uv, float t, float l0, float l1, float l2) {
  float s = StaticDrops(uv, t) * l0;
  vec2 m1 = DropLayer2(uv, t) * l1;
  vec2 m2 = DropLayer2(uv * 1.85, t) * l2;
  float c = s + m1.x + m2.x;
  c = S(0.3, 1.0, c);
  return vec2(c, max(m1.y * l0, m2.y * l1));
}

vec3 blurBackdrop(vec2 uv, float r) {
  vec2 texel = r / max(vec2(64.0), uRes);
  vec3 sum = texture(uBackdrop, clamp(uv, 0.002, 0.998)).rgb * 0.24;
  sum += texture(uBackdrop, clamp(uv + vec2(texel.x, 0.0), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv - vec2(texel.x, 0.0), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv + vec2(0.0, texel.y), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv - vec2(0.0, texel.y), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv + texel, 0.002, 0.998)).rgb * 0.08;
  sum += texture(uBackdrop, clamp(uv - texel, 0.002, 0.998)).rgb * 0.08;
  sum += texture(uBackdrop, clamp(uv + vec2(texel.x, -texel.y), 0.002, 0.998)).rgb * 0.08;
  sum += texture(uBackdrop, clamp(uv + vec2(-texel.x, texel.y), 0.002, 0.998)).rgb * 0.08;
  return sum;
}

void main() {
  // Heartfelt aspect-normalized coordinates with y-up (+0.5 top -> -0.5 bottom)
  vec2 uv = (vUv - 0.5) * vec2(uRes.x / max(1.0, uRes.y), 1.0);
  // Keep scale visually pleasing on narrow #side vs wide #main
  uv *= mix(1.55, 1.0, smoothstep(0.4, 1.2, uRes.x / max(1.0, uRes.y)));
  vec2 bgUv = vec2(vUv.x, 1.0 - vUv.y);

  float T = uTime * 0.22;
  float rainAmount = clamp(0.45 + uDensity * 0.32, 0.35, 1.0);
  float staticDrops = S(-0.5, 1.0, rainAmount) * 2.0;
  float layer1 = S(0.25, 0.75, rainAmount);
  float layer2 = S(0.0, 0.5, rainAmount);

  vec2 c = Drops(uv, T, staticDrops, layer1, layer2);
  // Exact water-surface normals via finite differences on the height field
  vec2 e = vec2(0.0018, 0.0);
  float cx = Drops(uv + e, T, staticDrops, layer1, layer2).x;
  float cy = Drops(uv + e.yx, T, staticDrops, layer1, layer2).x;
  vec2 n = vec2(cx - c.x, cy - c.x);

  float focus = mix(6.5, 0.0, c.y);
  float dropMask = S(0.05, 0.45, c.x);
  float nMag = length(n);

  // Subtle physical glass lighting: sky rim from top-left + bottom refraction glow + delicate dark edge
  vec2 nDir = n / max(0.0001, nMag);
  float rim = S(0.04, 0.22, nMag);
  float spec = pow(max(0.0, dot(nDir, normalize(vec2(-0.5, 0.85)))), 8.0) * rim;
  float bounce = pow(max(0.0, dot(nDir, normalize(vec2(0.2, -0.95)))), 4.0) * rim;

  if (uHasBackdrop > 0.5) {
    // Foggy condensation blur on window outside drops; RAZOR-SHARP refracted wallpaper inside drops & clear trail!
    vec3 foggy = blurBackdrop(bgUv, focus) * 0.92;
    vec2 refrUv = clamp(bgUv + vec2(n.x, -n.y) * 0.45, vec2(0.002), vec2(0.998));
    vec3 sharp = texture(uBackdrop, refrUv).rgb;
    vec3 col = mix(foggy, sharp, max(dropMask, c.y * 0.82));
    col += mix(vec3(0.84, 0.94, 1.0), uAccent, 0.14) * (bounce * 0.35 + spec * 0.85);
    col *= 1.0 - S(0.18, 0.42, nMag) * 0.18;
    float a = clamp(0.45 + dropMask * 0.52 + rim * 0.25 + c.y * 0.18, 0.0, 0.96);
    outColor = vec4(col * a, a);
  } else {
    // Dark windowpane over blurred chat stage: crisp glossy translucent raindrops & subtle wiped trails
    vec3 glassTint = mix(vec3(0.76, 0.90, 1.0), uAccent, 0.14);
    vec3 col = glassTint * (bounce * 0.52 + rim * 0.28 + c.y * 0.10) + vec3(0.96, 0.99, 1.0) * spec * 1.15;
    float a = clamp(rim * 0.48 + spec * 0.72 + bounce * 0.35 + c.y * 0.08 + dropMask * 0.06, 0.0, 0.86);
    outColor = vec4(col * a, a);
  }
}
`;
  var FxRenderer = class {
    canvas;
    ctx2d = null;
    gl = null;
    glPrograms = { aurora: null, "rain-glass": null };
    glVao = null;
    glTex = null;
    hasBackdropTex = false;
    glUniformCache = { aurora: null, "rain-glass": null };
    width = 1;
    height = 1;
    dpr = 1;
    config = {
      mode: "off",
      density: 1,
      speed: 1,
      fpsCap: 60,
      accentHex: "#38d9a9"
    };
    particles = [];
    bursts = [];
    time = 0;
    frameSamples = [];
    backend = "2d";
    initializedGl = false;
    constructor(canvas, initialWidth, initialHeight, dpr = 1) {
      this.canvas = canvas;
      this.dpr = Math.max(1, Math.min(2, dpr));
      this.resize(initialWidth, initialHeight, this.dpr);
    }
    getBackend() {
      return this.backend;
    }
    getAvgFrameMs() {
      if (!this.frameSamples.length) return 0;
      const sum = this.frameSamples.reduce((a, b) => a + b, 0);
      return sum / this.frameSamples.length;
    }
    getBufferBytes() {
      return this.canvas.width * this.canvas.height * 4;
    }
    getParticleCount() {
      return this.particles.length + this.bursts.length;
    }
    resize(width, height, dpr = 1) {
      this.dpr = Math.max(1, Math.min(2, dpr));
      this.width = Math.max(1, Math.round(width));
      this.height = Math.max(1, Math.round(height));
      this.canvas.width = Math.max(1, Math.round(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.round(this.height * this.dpr));
      if (this.gl) {
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      }
      this.seedParticles();
    }
    setConfig(cfg) {
      const modeChanged = cfg.mode !== void 0 && cfg.mode !== this.config.mode;
      const densityChanged = cfg.density !== void 0 && cfg.density !== this.config.density;
      const colorChanged = cfg.accentHex !== void 0 && cfg.accentHex !== this.config.accentHex || cfg.secondaryHex !== void 0 && cfg.secondaryHex !== this.config.secondaryHex;
      this.config = { ...this.config, ...cfg };
      if (modeChanged) {
        this.initContextForMode(this.config.mode);
        this.seedParticles();
      } else if (densityChanged || colorChanged) {
        this.seedParticles();
      }
    }
    initContextForMode(mode) {
      const wantsGl = mode === "aurora" || mode === "rain-glass";
      if (wantsGl && !this.ctx2d) {
        if (this.ensureWebGL2()) {
          this.backend = "webgl2";
          return;
        }
      }
      if (!wantsGl && !this.gl) {
        if (!this.ctx2d) {
          this.ctx2d = this.canvas.getContext("2d");
        }
        this.backend = "2d";
        return;
      }
      if (this.gl) this.backend = "webgl2";
      else {
        if (!this.ctx2d) {
          this.ctx2d = this.canvas.getContext("2d");
        }
        this.backend = "2d";
      }
    }
    setBackdrop(bitmap) {
      if (!bitmap) {
        this.hasBackdropTex = false;
        return;
      }
      if (!this.gl) {
        try {
          bitmap.close();
        } catch {
        }
        return;
      }
      const gl = this.gl;
      if (!this.glTex) {
        this.glTex = gl.createTexture();
      }
      gl.bindTexture(gl.TEXTURE_2D, this.glTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
      this.hasBackdropTex = true;
      try {
        bitmap.close();
      } catch {
      }
    }
    ensureWebGL2() {
      if (this.initializedGl) return Boolean(this.gl && (this.glPrograms.aurora || this.glPrograms["rain-glass"]));
      this.initializedGl = true;
      try {
        const gl = this.canvas.getContext("webgl2", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          powerPreference: "low-power"
        });
        if (!gl) return false;
        const compile = (type, src) => {
          const s = gl.createShader(type);
          if (!s) return null;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            console.warn("[WA Studio GL] shader compile failed:", gl.getShaderInfoLog(s));
            gl.deleteShader(s);
            return null;
          }
          return s;
        };
        const vs = compile(gl.VERTEX_SHADER, AURORA_VERT);
        if (!vs) return false;
        const linkProg = (fragSrc) => {
          const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
          if (!fs) return null;
          const prog = gl.createProgram();
          if (!prog) return null;
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
          return prog;
        };
        const auroraProg = linkProg(AURORA_FRAG);
        const rainProg = linkProg(RAIN_GLASS_FRAG);
        if (!auroraProg && !rainProg) return false;
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const anyProg = auroraProg || rainProg;
        const loc = gl.getAttribLocation(anyProg, "aPos");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        this.gl = gl;
        this.glVao = vao;
        this.glPrograms = { aurora: auroraProg, "rain-glass": rainProg };
        const getUniforms = (prog) => prog ? {
          uTime: gl.getUniformLocation(prog, "uTime"),
          uRes: gl.getUniformLocation(prog, "uRes"),
          uAccent: gl.getUniformLocation(prog, "uAccent"),
          uSecondary: gl.getUniformLocation(prog, "uSecondary"),
          uDensity: gl.getUniformLocation(prog, "uDensity"),
          uBackdrop: gl.getUniformLocation(prog, "uBackdrop"),
          uHasBackdrop: gl.getUniformLocation(prog, "uHasBackdrop")
        } : null;
        this.glUniformCache = { aurora: getUniforms(auroraProg), "rain-glass": getUniforms(rainProg) };
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        return true;
      } catch {
        return false;
      }
    }
    triggerBurst(kind) {
      const palette = kind === "hearts" ? ["#ff5d8f", "#ff85a1", "#fbb1bd", "#f43f5e"] : kind === "confetti" ? ["#38d9a9", "#fbbf24", "#60a5fa", "#f472b6", "#a78bfa"] : kind === "sakura" ? ["#ffd6e7", "#ffb3d1", "#ff8cb8", "#fff0f6"] : ["#fef08a", "#38d9a9", "#93c5fd", "#ffffff"];
      const cx = this.width * (0.35 + Math.random() * 0.35);
      const cy = this.height * 0.72;
      const count = 28;
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const spd = 120 + Math.random() * 240;
        this.bursts.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          size: 5 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 6,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.9,
          color: palette[i % palette.length],
          shape: kind === "hearts" ? "heart" : kind === "confetti" ? "rect" : kind === "sakura" ? "petal" : "circle"
        });
      }
    }
    seedParticles() {
      const { mode, density } = this.config;
      this.particles = [];
      if (mode === "off" || (mode === "aurora" || mode === "rain-glass") && this.gl) return;
      const areaFactor = Math.max(0.35, Math.min(1.6, this.width * this.height / (900 * 650)));
      const scale = Math.max(0.25, density) * areaFactor;
      let count = 0;
      if (mode === "snow") count = Math.round(92 * scale);
      else if (mode === "rain") count = Math.round(78 * scale);
      else if (mode === "sakura") count = Math.round(34 * scale);
      else if (mode === "autumn") count = Math.round(28 * scale);
      else if (mode === "fireflies") count = Math.round(26 * scale);
      else if (mode === "bokeh") count = Math.round(14 * scale);
      else if (mode === "rain-glass") count = Math.round(36 * scale);
      else if (mode === "aurora") count = 3;
      count = Math.max(mode === "aurora" ? 3 : 8, Math.min(220, count));
      const secHex = this.config.secondaryHex || "#6366f1";
      const sakuraColors = ["#fff2f7", "#ffd6e7", "#ffb3d1", "#ff94c2", "#f7b2cc"];
      const autumnColors = ["#c84b31", "#a22a12", "#d47a22", "#b3541e", "#e09f3e"];
      const bokehColors = [this.config.accentHex, secHex, "#f472b6", "#fbbf24", "#93c5fd"];
      for (let i = 0; i < count; i++) {
        if (mode === "snow") {
          const depth = Math.random();
          const variant = depth < 0.55 ? 0 : depth < 0.88 ? 1 : 2;
          const size = variant === 0 ? 1.5 + Math.random() * 1.9 : variant === 1 ? 3.5 + Math.random() * 2.5 : 4.2 + Math.random() * 3;
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * (9 + depth * 18),
            vy: 16 + depth * 46,
            size,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 1.1,
            phase: Math.random() * Math.PI * 2,
            alpha: variant === 0 ? 0.58 + Math.random() * 0.34 : variant === 1 ? 0.72 + Math.random() * 0.24 : 0.2 + Math.random() * 0.16,
            color: variant === 2 ? "#e8f4ff" : i % 6 === 0 ? "#dbeafe" : "#f5faff",
            trail: depth,
            variant
          });
        } else if (mode === "rain") {
          const depth = Math.random();
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: -38 - depth * 45,
            vy: 300 + depth * 420,
            size: 16 + depth * 32,
            rot: 0,
            vrot: 0,
            phase: Math.random() * 6,
            alpha: 0.14 + depth * 0.38,
            color: i % 4 === 0 ? this.config.accentHex : "#cdeeff",
            trail: 0.6 + depth * 1
          });
        } else if (mode === "sakura") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: 5 + Math.random() * 10,
            vy: 9 + Math.random() * 13,
            size: 5.5 + Math.random() * 6.8,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.9,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.72 + Math.random() * 0.24,
            color: sakuraColors[i % (i % 6 === 0 ? 5 : 4)],
            variant: i % 3
          });
        } else if (mode === "autumn") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: 12 + Math.random() * 24,
            vy: 28 + Math.random() * 36,
            size: 7.5 + Math.random() * 7.5,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.6,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.8 + Math.random() * 0.2,
            color: autumnColors[i % autumnColors.length]
          });
        } else if (mode === "fireflies") {
          const sx = Math.random() * this.width;
          const sy = Math.random() * this.height;
          const hist = [];
          for (let k = 0; k < 10; k++) hist.push({ x: sx, y: sy });
          this.particles.push({
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            size: 1.5 + Math.random() * 1.4,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.72 + Math.random() * 0.28,
            color: i % 4 === 0 ? this.config.accentHex : i % 3 === 0 ? "#d8ff5e" : "#f6d85a",
            angle: Math.random() * Math.PI * 2,
            turnSpeed: (Math.random() - 0.5) * 1.5,
            flashPhase: Math.random() * Math.PI * 2,
            flashRate: 0.85 + Math.random() * 1.35,
            history: hist,
            trail: 18 + Math.random() * 26
            // cruise speed px/s
          });
        } else if (mode === "bokeh") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 9,
            vy: -4 - Math.random() * 9,
            size: 26 + Math.random() * 58,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.14 + Math.random() * 0.22,
            color: bokehColors[i % bokehColors.length]
          });
        } else if (mode === "rain-glass") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 2,
            vy: 14 + Math.random() * 58,
            size: 2.2 + Math.random() * 3.8,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.35 + Math.random() * 0.45,
            color: "#dbeafe",
            trail: 28 + Math.random() * 68
          });
        } else if (mode === "aurora") {
          this.particles.push({
            x: 0,
            y: this.height * (0.22 + i * 0.18),
            vx: 0,
            vy: 0,
            size: 160,
            rot: 0,
            vrot: 0,
            phase: i * 1.9,
            alpha: 0.24,
            color: i === 0 ? this.config.accentHex : i === 1 ? "#6366f1" : "#f472b6"
          });
        }
      }
    }
    step(dtSec) {
      const t0 = performance.now();
      const dt = Math.max(4e-3, Math.min(0.05, dtSec)) * Math.max(0.2, this.config.speed);
      this.time += dt;
      const glMode = this.config.mode === "aurora" || this.config.mode === "rain-glass" ? this.config.mode : null;
      const glProg = glMode ? this.glPrograms[glMode] : null;
      const glUni = glMode ? this.glUniformCache[glMode] : null;
      if (glMode && this.gl && glProg && this.glVao && glUni) {
        const gl = this.gl;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(glProg);
        gl.bindVertexArray(this.glVao);
        const [ar, ag, ab] = hexToRgb01(this.config.accentHex);
        const [sr, sg, sb] = hexToRgb01(this.config.secondaryHex || "#6366f1");
        gl.uniform1f(glUni.uTime, this.time);
        gl.uniform2f(glUni.uRes, this.canvas.width, this.canvas.height);
        gl.uniform3f(glUni.uAccent, ar, ag, ab);
        if (glUni.uSecondary) gl.uniform3f(glUni.uSecondary, sr, sg, sb);
        gl.uniform1f(glUni.uDensity, this.config.density);
        if (glMode === "rain-glass") {
          gl.uniform1f(glUni.uHasBackdrop, this.hasBackdropTex && this.glTex ? 1 : 0);
          if (this.hasBackdropTex && this.glTex) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, this.glTex);
            gl.uniform1i(glUni.uBackdrop, 0);
          }
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (this.ctx2d) {
        this.render2D(this.ctx2d, dt);
      }
      const elapsed = performance.now() - t0;
      this.frameSamples.push(elapsed);
      if (this.frameSamples.length > 40) this.frameSamples.shift();
    }
    render2D(ctx, dt) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
      const mode = this.config.mode;
      if (mode === "aurora") {
        for (const p of this.particles) {
          const yBase = p.y + Math.sin(this.time * 0.4 + p.phase) * 34;
          const grad = ctx.createLinearGradient(0, yBase - 80, 0, yBase + 90);
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.5, p.color);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.globalAlpha = 0.24;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, yBase + 90);
          for (let x = 0; x <= this.width; x += 60) {
            const y = yBase + Math.sin(x * 8e-3 + this.time * 0.55 + p.phase) * 38;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(this.width, yBase + 90);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "snow") {
        for (const p of this.particles) {
          p.x += (p.vx + Math.sin(this.time * 0.95 + p.phase) * (10 + (p.trail || 0) * 18)) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 16) {
            p.y = -12;
            p.x = Math.random() * this.width;
          }
          if (p.x > this.width + 16) p.x = -12;
          if (p.x < -16) p.x = this.width + 12;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          if (p.variant === 0) {
            const r = p.size * 1.9;
            const sg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
            sg.addColorStop(0, "#ffffff");
            sg.addColorStop(0.45, p.color);
            sg.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.variant === 1) {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 0.85;
            ctx.lineCap = "round";
            const s = p.size;
            for (let k = 0; k < 3; k++) {
              const a = k * Math.PI / 3;
              const cx = Math.cos(a) * s;
              const cy = Math.sin(a) * s;
              ctx.beginPath();
              ctx.moveTo(-cx, -cy);
              ctx.lineTo(cx, cy);
              const bx = Math.cos(a + 0.65) * s * 0.34;
              const by = Math.sin(a + 0.65) * s * 0.34;
              ctx.moveTo(cx * 0.62, cy * 0.62);
              ctx.lineTo(cx * 0.62 + bx, cy * 0.62 + by);
              ctx.moveTo(-cx * 0.62, -cy * 0.62);
              ctx.lineTo(-cx * 0.62 - bx, -cy * 0.62 - by);
              ctx.stroke();
            }
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 0.9, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const r = p.size * 1.6;
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
            g.addColorStop(0, "rgba(255,255,255,0.68)");
            g.addColorStop(0.42, "rgba(232,244,255,0.28)");
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (mode === "rain") {
        ctx.save();
        ctx.lineCap = "round";
        for (const p of this.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > this.height + 40 || p.x < -40) {
            p.y = -30 - Math.random() * 100;
            p.x = Math.random() * (this.width + 140);
          }
          const tx = p.x + p.vx * 0.055;
          const ty = p.y + p.size;
          const grad = ctx.createLinearGradient(p.x, p.y, tx, ty);
          grad.addColorStop(0, "rgba(205,238,255,0)");
          grad.addColorStop(0.82, p.color);
          grad.addColorStop(1, "#f0f9ff");
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.trail || 1;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.fillStyle = "#f8fdff";
          ctx.globalAlpha = p.alpha * 0.9;
          ctx.beginPath();
          ctx.arc(tx, ty, (p.trail || 1) * 0.58, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (mode === "sakura") {
        for (const p of this.particles) {
          const tumble = this.time * 0.95 + p.phase;
          const slip = Math.sin(tumble) * 16;
          p.x += (p.vx + slip) * dt;
          p.y += p.vy * (0.76 + 0.24 * Math.abs(Math.cos(tumble))) * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 18 || p.x > this.width + 24) {
            p.y = -16;
            p.x = Math.random() * this.width * 0.95 - 24;
          }
          const flip = Math.cos(tumble);
          const isBack = flip < 0;
          const tilt = Math.max(0.14, Math.abs(flip));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, tilt);
          ctx.globalAlpha = p.alpha;
          const s = p.size;
          const pg = ctx.createLinearGradient(0, -s, 0, s);
          if (isBack) {
            pg.addColorStop(0, "#f8e6ee");
            pg.addColorStop(1, "#e8a8c2");
          } else {
            pg.addColorStop(0, "#fff7fb");
            pg.addColorStop(0.55, p.color);
            pg.addColorStop(1, "#eb68a6");
          }
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.95);
          ctx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.98, -s * 0.72, -s * 0.28, -s * 0.92);
          ctx.quadraticCurveTo(-s * 0.08, -s * 0.65, 0, -s * 0.56);
          ctx.quadraticCurveTo(s * 0.08, -s * 0.65, s * 0.28, -s * 0.92);
          ctx.bezierCurveTo(s * 0.98, -s * 0.72, s * 0.95, s * 0.35, 0, s * 0.95);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = isBack ? "rgba(220,145,175,0.45)" : "rgba(255,255,255,0.48)";
          ctx.lineWidth = 0.55;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.8);
          ctx.lineTo(0, -s * 0.35);
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === "autumn") {
        for (const p of this.particles) {
          const tumble = this.time * 1.65 + p.phase;
          const slip = Math.sin(tumble) * 38;
          p.x += (p.vx + slip) * dt;
          p.y += p.vy * (0.74 + 0.26 * Math.abs(Math.cos(tumble))) * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 24 || p.x > this.width + 28) {
            p.y = -20;
            p.x = Math.random() * this.width;
          }
          const flip = Math.cos(tumble);
          const isBack = flip < 0;
          const tilt = Math.max(0.18, Math.abs(flip));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, tilt);
          ctx.globalAlpha = p.alpha * (isBack ? 0.84 : 1);
          const s = p.size;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.58);
          ctx.lineTo(-s * 0.35, s * 0.65);
          ctx.lineTo(-s * 0.22, s * 0.28);
          ctx.lineTo(-s * 0.96, s * 0.14);
          ctx.lineTo(-s * 0.68, -s * 0.08);
          ctx.lineTo(-s * 0.82, -s * 0.38);
          ctx.lineTo(-s * 0.4, -s * 0.25);
          ctx.lineTo(-s * 0.3, -s * 0.72);
          ctx.lineTo(-s * 0.12, -s * 0.52);
          ctx.lineTo(0, -s * 1.05);
          ctx.lineTo(s * 0.12, -s * 0.52);
          ctx.lineTo(s * 0.3, -s * 0.72);
          ctx.lineTo(s * 0.4, -s * 0.25);
          ctx.lineTo(s * 0.82, -s * 0.38);
          ctx.lineTo(s * 0.68, -s * 0.08);
          ctx.lineTo(s * 0.96, s * 0.14);
          ctx.lineTo(s * 0.22, s * 0.28);
          ctx.lineTo(s * 0.35, s * 0.65);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = isBack ? "rgba(110,44,17,0.65)" : "rgba(245,194,107,0.58)";
          ctx.lineWidth = Math.max(0.55, s * 0.06);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(0, s * 0.95);
          ctx.lineTo(0, -s * 0.78);
          ctx.moveTo(0, s * 0.15);
          ctx.lineTo(-s * 0.62, -s * 0.24);
          ctx.moveTo(0, s * 0.15);
          ctx.lineTo(s * 0.62, -s * 0.24);
          ctx.moveTo(0, s * 0.28);
          ctx.lineTo(-s * 0.72, s * 0.1);
          ctx.moveTo(0, s * 0.28);
          ctx.lineTo(s * 0.72, s * 0.1);
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === "fireflies") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const p of this.particles) {
          const ang = (p.angle ?? 0) + (p.turnSpeed ?? 0) * dt + Math.sin(this.time * 0.8 + p.phase) * 0.03;
          p.angle = ang;
          const speed = (p.trail ?? 22) * (0.75 + 0.35 * Math.sin(this.time * 1.4 + p.phase));
          p.x += Math.cos(ang) * speed * dt;
          p.y += Math.sin(ang) * speed * dt;
          let wrapped = false;
          if (p.x < -16) {
            p.x = this.width + 12;
            wrapped = true;
          } else if (p.x > this.width + 16) {
            p.x = -12;
            wrapped = true;
          }
          if (p.y < -16) {
            p.y = this.height + 12;
            wrapped = true;
          } else if (p.y > this.height + 16) {
            p.y = -12;
            wrapped = true;
          }
          if (p.history) {
            if (wrapped) {
              for (const pt of p.history) {
                pt.x = p.x;
                pt.y = p.y;
              }
            } else {
              p.history.pop();
              p.history.unshift({ x: p.x, y: p.y });
            }
          }
          const fPhase = (p.flashPhase ?? 0) + (p.flashRate ?? 1.1) * dt;
          p.flashPhase = fPhase;
          const intensity = Math.max(0.08, Math.pow(Math.max(0, Math.sin(fPhase)), 3.2)) * p.alpha;
          if (p.history && p.history.length > 2 && intensity > 0.14) {
            ctx.beginPath();
            ctx.moveTo(p.history[0].x, p.history[0].y);
            for (let i = 1; i < p.history.length - 1; i++) {
              const xc = (p.history[i].x + p.history[i + 1].x) * 0.5;
              const yc = (p.history[i].y + p.history[i + 1].y) * 0.5;
              ctx.quadraticCurveTo(p.history[i].x, p.history[i].y, xc, yc);
            }
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = intensity * 0.34;
            ctx.lineWidth = Math.max(0.6, p.size * 0.55);
            ctx.lineCap = "round";
            ctx.stroke();
          }
          const bloomR = p.size * (3.8 + intensity * 2.2);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, bloomR);
          grad.addColorStop(0, "#f4ffcf");
          grad.addColorStop(0.18, p.color);
          grad.addColorStop(0.45, "rgba(200, 245, 70, 0.22)");
          grad.addColorStop(1, "rgba(120, 180, 0, 0)");
          ctx.globalAlpha = intensity * 0.72;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, bloomR, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = Math.min(1, intensity * 1.35 + 0.12);
          ctx.fillStyle = "#fbffe8";
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.95, p.size * 0.62), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (mode === "bokeh") {
        for (const p of this.particles) {
          p.x += (p.vx + Math.sin(this.time * 0.25 + p.phase) * 6) * dt;
          p.y += p.vy * dt;
          if (p.y < -p.size) {
            p.y = this.height + p.size;
            p.x = Math.random() * this.width;
          }
          if (p.x < -p.size) p.x = this.width + p.size;
          if (p.x > this.width + p.size) p.x = -p.size;
          const normX = (p.x - this.width * 0.5) / Math.max(1, this.width * 0.5);
          const catEye = Math.max(0.76, 1 - Math.abs(normX) * 0.16);
          const pulse = 0.78 + 0.22 * Math.sin(this.time * 0.65 + p.phase);
          const r = p.size;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(catEye, 1);
          ctx.globalAlpha = p.alpha * pulse;
          if (r > 36) {
            ctx.strokeStyle = "rgba(251, 146, 60, 0.34)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(1.2, 0, r * 0.96, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = "rgba(96, 165, 250, 0.34)";
            ctx.beginPath();
            ctx.arc(-1.2, 0, r * 0.96, 0, Math.PI * 2);
            ctx.stroke();
          }
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
          grad.addColorStop(0, p.color);
          grad.addColorStop(0.62, "rgba(255,255,255,0.22)");
          grad.addColorStop(0.84, p.color);
          grad.addColorStop(0.94, "rgba(255,255,255,0.68)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "rain-glass") {
        for (const p of this.particles) {
          const wobble = Math.sin(this.time * 2.3 + p.phase) * 4;
          const stick = Math.sin(this.time * 1.1 + p.phase) > -0.15 ? 1 : 0.18;
          p.y += p.vy * stick * dt;
          p.x += wobble * dt;
          if (p.y > this.height + 20) {
            p.y = -12;
            p.x = Math.random() * this.width;
          }
          const trailLen = p.trail || 40;
          ctx.save();
          for (let d = 1; d <= 5; d++) {
            const by = p.y - trailLen * d / 5.5;
            const bx = p.x + Math.sin(d * 1.7 + p.phase) * 1.4;
            const br = Math.max(0.65, p.size * (0.28 - d * 0.03));
            ctx.globalAlpha = p.alpha * (0.52 - d * 0.08);
            ctx.fillStyle = "#e0f2fe";
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
          }
          const dg = ctx.createRadialGradient(p.x - p.size * 0.3, p.y - p.size * 0.35, 0.3, p.x, p.y, p.size * 1.4);
          dg.addColorStop(0, "rgba(255,255,255,0.92)");
          dg.addColorStop(0.45, "rgba(186,230,253,0.30)");
          dg.addColorStop(0.84, "rgba(224,242,254,0.58)");
          dg.addColorStop(1, "rgba(14,26,44,0.42)");
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 1.38, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.beginPath();
          ctx.arc(p.x - p.size * 0.32, p.y - p.size * 0.42, Math.max(0.6, p.size * 0.24), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          this.bursts.splice(i, 1);
          continue;
        }
        b.vy += 320 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vrot * dt;
        const a = 1 - b.life / b.maxLife;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = b.color;
        const s = b.size;
        if (b.shape === "heart") {
          ctx.beginPath();
          ctx.moveTo(0, s * 0.65);
          ctx.bezierCurveTo(-s, -s * 0.1, -s * 0.85, -s * 0.95, 0, -s * 0.35);
          ctx.bezierCurveTo(s * 0.85, -s * 0.95, s, -s * 0.1, 0, s * 0.65);
          ctx.fill();
        } else if (b.shape === "rect") {
          ctx.fillRect(-s * 0.55, -s * 0.35, s * 1.1, s * 0.7);
        } else if (b.shape === "petal") {
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.65, s * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  };

  // src/core/palette.ts
  function hexToRgb(hex) {
    const clean = hex.replace("#", "").trim();
    if (clean.length === 3) {
      return {
        r: parseInt(clean[0] + clean[0], 16) || 0,
        g: parseInt(clean[1] + clean[1], 16) || 0,
        b: parseInt(clean[2] + clean[2], 16) || 0
      };
    }
    return {
      r: parseInt(clean.slice(0, 2), 16) || 0,
      g: parseInt(clean.slice(2, 4), 16) || 0,
      b: parseInt(clean.slice(4, 6), 16) || 0
    };
  }
  function rgbToHex({ r, g, b }) {
    const h = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
    return `#${h(r)}${h(g)}${h(b)}`;
  }
  function mixHex(a, b, t) {
    const ra = hexToRgb(a);
    const rb = hexToRgb(b);
    const k = clamp(t, 0, 1);
    return rgbToHex({
      r: ra.r + (rb.r - ra.r) * k,
      g: ra.g + (rb.g - ra.g) * k,
      b: ra.b + (rb.b - ra.b) * k
    });
  }
  function hexToRgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
  }
  function rgbToHsl({ r, g, b }) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn:
          h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
          break;
        case gn:
          h = ((bn - rn) / d + 2) / 6;
          break;
        default:
          h = ((rn - gn) / d + 4) / 6;
          break;
      }
    }
    return { h: h * 360, s, l };
  }
  function hslToRgb(h, s, l) {
    const hn = (h % 360 + 360) % 360 / 360;
    const sn = clamp(s, 0, 1);
    const ln = clamp(l, 0, 1);
    if (sn === 0) {
      const v = ln * 255;
      return { r: v, g: v, b: v };
    }
    const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
    const p = 2 * ln - q;
    const hue2rgb = (t) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    return {
      r: hue2rgb(hn + 1 / 3) * 255,
      g: hue2rgb(hn) * 255,
      b: hue2rgb(hn - 1 / 3) * 255
    };
  }
  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const ch = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  }
  function contrastRatio(fgHex, bgHex) {
    const l1 = relativeLuminance(fgHex);
    const l2 = relativeLuminance(bgHex);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }
  function ensureReadableText(preferredText, bgHex, minRatio = 4.5) {
    if (contrastRatio(preferredText, bgHex) >= minRatio) return preferredText;
    const whiteRatio = contrastRatio("#f8fafc", bgHex);
    const darkRatio = contrastRatio("#0b1018", bgHex);
    if (whiteRatio >= darkRatio && whiteRatio >= minRatio) return "#f8fafc";
    if (darkRatio >= minRatio) return "#0b1018";
    return whiteRatio >= darkRatio ? "#ffffff" : "#000000";
  }
  function extractPaletteFromSource(source, width, height) {
    try {
      const sampleSize = 48;
      const canvas = document.createElement("canvas");
      canvas.width = sampleSize;
      canvas.height = sampleSize;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(source, 0, 0, Math.max(1, width), Math.max(1, height), 0, 0, sampleSize, sampleSize);
      const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data;
      const buckets = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0, sat: 0 }));
      let avgR = 0, avgG = 0, avgB = 0, lumSum = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 180) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        avgR += r;
        avgG += g;
        avgB += b;
        const hsl = rgbToHsl({ r, g, b });
        lumSum += hsl.l;
        count++;
        const bi = Math.floor((hsl.h % 360 + 360) % 360 / 30) % 12;
        const weight = 0.2 + hsl.s * 2.4 * (1 - Math.abs(hsl.l - 0.5) * 1.1);
        buckets[bi].w += Math.max(0.05, weight);
        buckets[bi].r += r * Math.max(0.05, weight);
        buckets[bi].g += g * Math.max(0.05, weight);
        buckets[bi].b += b * Math.max(0.05, weight);
        buckets[bi].sat += hsl.s * Math.max(0.05, weight);
      }
      if (count === 0) return null;
      const sorted = buckets.map((bk, idx) => ({ ...bk, idx })).filter((bk) => bk.w > 0).sort((a, b) => b.w - a.w);
      const top = sorted[0];
      const domRgb = { r: top.r / top.w, g: top.g / top.w, b: top.b / top.w };
      const domHsl = rgbToHsl(domRgb);
      const accentRgb = hslToRgb(domHsl.h, clamp(Math.max(domHsl.s, 0.58), 0.48, 0.88), 0.6);
      const surfaceRgb = hslToRgb(domHsl.h, clamp(domHsl.s * 0.45, 0.16, 0.42), 0.1);
      const alt = sorted.find((b) => Math.abs(b.idx - top.idx) >= 2 && Math.abs(b.idx - top.idx) <= 10) || top;
      const altRgb = hslToRgb(rgbToHsl({ r: alt.r / alt.w, g: alt.g / alt.w, b: alt.b / alt.w }).h, clamp(Math.max(domHsl.s * 0.5, 0.3), 0.25, 0.62), 0.22);
      return {
        dominant: rgbToHex(domRgb),
        accent: rgbToHex(accentRgb),
        surface: rgbToHex(surfaceRgb),
        secondary: rgbToHex(altRgb),
        brightness: lumSum / count,
        hue: Math.round(domHsl.h)
      };
    } catch {
      return null;
    }
  }
  function applyChameleonPalette(tokens, palette, strength) {
    const k = clamp(strength, 0, 1);
    if (k <= 0.01) return tokens;
    const incomingBg = mixHex(tokens.incomingBg, palette.surface, k * 0.85);
    const outgoingBg = mixHex(tokens.outgoingBg, palette.secondary, k * 0.9);
    const accent = mixHex(tokens.accent, palette.accent, k * 0.92);
    return {
      ...tokens,
      accent,
      incomingBg,
      outgoingBg,
      navBg: mixHex(tokens.navBg, palette.surface, k * 0.8),
      headerBg: mixHex(tokens.headerBg, palette.surface, k * 0.8),
      sidebarBg: mixHex(tokens.sidebarBg, palette.surface, k * 0.78),
      composeBg: mixHex(tokens.composeBg, palette.surface, k * 0.82),
      cardBg: mixHex(tokens.cardBg, palette.secondary, k * 0.55),
      incomingText: tokens.wcagAutoContrast ? ensureReadableText(tokens.incomingText, incomingBg) : tokens.incomingText,
      outgoingText: tokens.wcagAutoContrast ? ensureReadableText(tokens.outgoingText, outgoingBg) : tokens.outgoingText
    };
  }
  function getCompatibleFxForPalette(palette) {
    if (!palette) return ["aurora", "snow", "rain-glass", "fireflies", "sakura", "autumn", "bokeh", "rain"];
    const { hue, brightness } = palette;
    const domHsl = rgbToHsl(hexToRgb(palette.dominant));
    if (domHsl.s < 0.16) {
      return brightness >= 0.45 ? ["snow", "rain-glass", "bokeh"] : ["rain-glass", "rain", "aurora"];
    }
    if (hue >= 305 && hue <= 352) return ["sakura", "bokeh", "fireflies"];
    if (hue >= 12 && hue <= 48) return brightness < 0.62 ? ["autumn", "fireflies", "bokeh"] : ["bokeh", "autumn", "fireflies"];
    if (hue >= 38 && hue <= 62) return ["bokeh", "fireflies", "autumn"];
    if (hue >= 180 && hue <= 235) return brightness >= 0.5 ? ["snow", "aurora", "rain-glass"] : ["rain-glass", "rain", "aurora"];
    if (hue >= 235 && hue <= 305) return ["aurora", "fireflies", "rain-glass"];
    if (hue >= 75 && hue <= 180) return brightness < 0.45 ? ["fireflies", "aurora", "rain-glass"] : ["bokeh", "fireflies", "sakura"];
    return ["aurora", "fireflies", "bokeh"];
  }

  // src/core/fx-engine.ts
  var FxSurfaceHost = class {
    surface;
    container = null;
    canvas = null;
    worker = null;
    fallback = null;
    rafId = 0;
    lastTs = 0;
    currentMode = "off";
    currentConfig = { mode: "off", density: 1, speed: 1, fpsCap: 60, accentHex: "#38d9a9", secondaryHex: "#6366f1" };
    usingWorker = false;
    paused = false;
    resizeObs = null;
    workerStats = { backend: "none", avgFrameMs: 0, bufferBytes: 0 };
    workerBlobUrl = null;
    contextType = null;
    constructor(surface) {
      this.surface = surface;
    }
    async ensureWorkerCode() {
      try {
        const bg = chrome.runtime.getManifest?.().background;
        const sw = bg && "service_worker" in bg ? bg.service_worker : "";
        const prefix = sw.startsWith("dist/") ? "dist/" : "";
        const url = chrome.runtime.getURL(`${prefix}fx-worker.js`);
        const res = await fetch(url);
        if (!res.ok) return null;
        return await res.text();
      } catch {
        return null;
      }
    }
    mount(target, mode, fx, accentHex, secondaryHex, visible) {
      if (!target || mode === "off") {
        this.currentMode = "off";
        this.teardownCanvas();
        return;
      }
      const neededCtx = mode === "aurora" || mode === "rain-glass" ? "gl" : "2d";
      const needsRecreate = this.container !== target || !this.canvas?.isConnected || this.contextType !== neededCtx;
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
        this.worker.postMessage({ type: "config", config: this.currentConfig });
        this.worker.postMessage({ type: "pause", paused: this.paused });
      } else if (this.fallback) {
        if (this.canvas) this.canvas.dataset.fxMode = mode;
        this.fallback.setConfig(this.currentConfig);
        this.updateMainLoop();
      }
    }
    async createCanvasHost(target, preferWorker) {
      const w = Math.max(1, target.clientWidth || window.innerWidth);
      const h = Math.max(1, target.clientHeight || window.innerHeight);
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      const canvas = document.createElement("canvas");
      canvas.className = `wa-studio-fx-canvas wa-studio-fx-${this.surface}`;
      canvas.dataset.waStudioFx = this.surface;
      canvas.dataset.fxMode = this.currentConfig.mode;
      target.insertBefore(canvas, target.firstChild);
      this.canvas = canvas;
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObs = new ResizeObserver(() => this.handleResize());
        this.resizeObs.observe(target);
      }
      let startedWorker = false;
      if (preferWorker && typeof Worker !== "undefined" && typeof canvas.transferControlToOffscreen === "function") {
        try {
          const code = await this.ensureWorkerCode();
          if (code && this.canvas === canvas) {
            this.workerBlobUrl = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
            const worker = new Worker(this.workerBlobUrl);
            const offscreen = canvas.transferControlToOffscreen();
            await new Promise((resolve, reject) => {
              const timeout = setTimeout(() => reject(new Error("worker-timeout")), 800);
              worker.onmessage = (ev) => {
                const d = ev.data;
                if (d?.type === "ready") {
                  clearTimeout(timeout);
                  this.workerStats = {
                    backend: `worker-${d.backend}`,
                    avgFrameMs: 0.4,
                    bufferBytes: d.bufferBytes || w * h * 4
                  };
                  resolve();
                } else if (d?.type === "stats") {
                  this.workerStats = {
                    backend: `worker-${d.backend}`,
                    avgFrameMs: d.avgFrameMs || 0,
                    bufferBytes: d.bufferBytes || 0
                  };
                }
              };
              worker.onerror = () => {
                clearTimeout(timeout);
                reject(new Error("worker-error"));
              };
              worker.postMessage(
                { type: "init", canvas: offscreen, width: w, height: h, dpr, config: this.currentConfig },
                [offscreen]
              );
            });
            this.worker = worker;
            this.usingWorker = true;
            startedWorker = true;
            if (this.paused) worker.postMessage({ type: "pause", paused: true });
            if (this.lastBackdropBlob) void this.pushBackdropToRenderer();
          }
        } catch {
          if (this.worker) {
            try {
              this.worker.terminate();
            } catch {
            }
            this.worker = null;
          }
          if (this.workerBlobUrl) {
            URL.revokeObjectURL(this.workerBlobUrl);
            this.workerBlobUrl = null;
          }
        }
      }
      if (!startedWorker && this.container === target) {
        const fallbackCanvas = document.createElement("canvas");
        fallbackCanvas.className = `wa-studio-fx-canvas wa-studio-fx-${this.surface}`;
        fallbackCanvas.dataset.waStudioFx = this.surface;
        fallbackCanvas.dataset.fxMode = this.currentConfig.mode;
        canvas.replaceWith(fallbackCanvas);
        this.canvas = fallbackCanvas;
        const renderer = new FxRenderer(fallbackCanvas, w, h, dpr);
        renderer.setConfig(this.currentConfig);
        this.fallback = renderer;
        this.usingWorker = false;
        renderer.step(1 / 60);
        this.updateMainLoop();
      }
    }
    handleResize() {
      if (!this.container || !this.canvas) return;
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      if (this.usingWorker && this.worker) {
        this.worker.postMessage({ type: "resize", width: w, height: h, dpr });
      } else if (this.fallback) {
        this.fallback.resize(w, h, dpr);
      }
    }
    updateMainLoop() {
      if (this.paused || !this.fallback) {
        if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = 0;
        }
        return;
      }
      if (this.rafId) return;
      const loop = (ts) => {
        if (this.paused || !this.fallback) {
          this.rafId = 0;
          return;
        }
        const minInterval = 1e3 / Math.max(15, Math.min(60, this.currentConfig.fpsCap));
        if (!this.lastTs || ts - this.lastTs >= minInterval - 2) {
          const dt = this.lastTs ? (ts - this.lastTs) / 1e3 : 1 / 60;
          this.lastTs = ts;
          this.fallback.step(dt);
        }
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }
    setPaused(paused) {
      this.paused = paused;
      if (this.usingWorker && this.worker) {
        this.worker.postMessage({ type: "pause", paused });
      } else {
        this.updateMainLoop();
      }
    }
    lastBackdropBlob = null;
    setBackdropBlob(blob) {
      this.lastBackdropBlob = blob;
      void this.pushBackdropToRenderer();
    }
    async pushBackdropToRenderer() {
      if (!this.lastBackdropBlob) {
        if (this.usingWorker && this.worker) this.worker.postMessage({ type: "backdrop", bitmap: null });
        else if (this.fallback) this.fallback.setBackdrop(null);
        return;
      }
      if (typeof createImageBitmap !== "function") return;
      try {
        const bmp = await createImageBitmap(this.lastBackdropBlob);
        if (this.usingWorker && this.worker) {
          this.worker.postMessage({ type: "backdrop", bitmap: bmp }, [bmp]);
        } else if (this.fallback) {
          this.fallback.setBackdrop(bmp);
        } else {
          bmp.close();
        }
      } catch {
      }
    }
    burst(kind) {
      if (this.usingWorker && this.worker) {
        this.worker.postMessage({ type: "burst", kind });
      } else if (this.fallback) {
        this.fallback.triggerBurst(kind);
      }
    }
    getStats() {
      if (this.currentMode === "off") {
        return { backend: "idle", avgFrameMs: 0, bufferBytes: 0, active: false, mode: "off" };
      }
      if (this.usingWorker) {
        return {
          backend: this.workerStats.backend,
          avgFrameMs: this.workerStats.avgFrameMs,
          bufferBytes: this.workerStats.bufferBytes,
          active: !this.paused,
          mode: this.currentMode
        };
      }
      if (this.fallback) {
        return {
          backend: `main-${this.fallback.getBackend()}`,
          avgFrameMs: this.fallback.getAvgFrameMs(),
          bufferBytes: this.fallback.getBufferBytes(),
          active: !this.paused,
          mode: this.currentMode
        };
      }
      return { backend: "initializing", avgFrameMs: 0, bufferBytes: 0, active: true, mode: this.currentMode };
    }
    teardownCanvas() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      this.resizeObs?.disconnect();
      this.resizeObs = null;
      if (this.worker) {
        try {
          this.worker.postMessage({ type: "dispose" });
          this.worker.terminate();
        } catch {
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
  };
  function paintFrostCanvas(canvas, intensity, tintHex) {
    const w = 220;
    const h = 68;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const iceTint = mixHex("#dceeff", tintHex, 0.22);
    let seed = 4207;
    const rnd = () => {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const veil = ctx.createLinearGradient(0, 0, w, 0);
    veil.addColorStop(0, hexToRgba(iceTint, 0.28 * intensity));
    veil.addColorStop(0.28, hexToRgba(iceTint, 0.14 * intensity));
    veil.addColorStop(0.68, hexToRgba(iceTint, 0.03 * intensity));
    veil.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.lineCap = "round";
    ctx.shadowColor = hexToRgba(iceTint, 0.85);
    ctx.shadowBlur = 3.2;
    const branch = (x, y, ang, len, width, depth) => {
      if (depth <= 0 || len < 3) return;
      const x2 = x + Math.cos(ang) * len;
      const y2 = y + Math.sin(ang) * len;
      const fade = Math.max(0, 1 - x2 / w);
      ctx.strokeStyle = hexToRgba("#f2f9ff", Math.min(0.85, (0.28 + depth * 0.15) * fade * (0.55 + intensity * 0.55)));
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const subLen = len * (0.5 + rnd() * 0.18);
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
    for (let i = 0; i < 420; i++) {
      const x = Math.pow(rnd(), 2.15) * (w - 8);
      const y = rnd() * h;
      const edgeBias = Math.pow(1 - x / w, 1.35);
      const r = 0.4 + rnd() * 1.15;
      const a = (0.18 + rnd() * 0.68) * edgeBias * (0.5 + intensity * 0.55);
      ctx.fillStyle = hexToRgba(i % 4 === 0 ? iceTint : "#ffffff", a);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function paintCondenseCanvas(canvas, intensity, tintHex) {
    const w = 220;
    const h = 68;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const mistCol = mixHex("#bae6fd", tintHex, 0.25);
    const veil = ctx.createLinearGradient(0, 0, w, 0);
    veil.addColorStop(0, hexToRgba(mistCol, 0.2 * intensity));
    veil.addColorStop(0.45, hexToRgba(mistCol, 0.06 * intensity));
    veil.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);
    let seed = 9187;
    const rnd = () => {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const count = Math.round(28 + intensity * 26);
    for (let i = 0; i < count; i++) {
      const x = Math.pow(rnd(), 1.65) * (w - 18) + 4;
      const y = rnd() * (h - 10) + 5;
      const r = 1.1 + rnd() * 3.1;
      const fade = Math.max(0.2, 1 - x / w);
      ctx.fillStyle = `rgba(4, 10, 22, ${(0.34 * fade).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(x + 0.6, y + 1.2, r * 0.92, r * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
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
  function notchedPetal(cx, cy, s, rot, fill, op = 0.94) {
    return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})" opacity="${op}">
    <path d="M0,4.2 C-4.2,1.6 -4.6,-3.2 -1.3,-4.1 Q-0.3,-2.9 0,-2.5 Q0.3,-2.9 1.3,-4.1 C4.6,-3.2 4.2,1.6 0,4.2 Z" fill="${fill}"/>
  </g>`;
  }
  function mapleLeaf(cx, cy, s, rot, fill, op = 0.92) {
    return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})" opacity="${op}">
    <path d="M0,-4.8 L1.4,-1.8 L3.9,-2.5 L2.6,-0.2 L4.4,1.2 L1.6,1.6 L0.8,4.0 L0,2.5 L-0.8,4.0 L-1.6,1.6 L-4.4,1.2 L-2.6,-0.2 L-3.9,-2.5 L-1.4,-1.8 Z" fill="${fill}"/>
  </g>`;
  }
  function sakuraBlossom(cx, cy, s, tint) {
    const petals = [0, 72, 144, 216, 288].map(
      (a, i) => notchedPetal(cx + Math.cos((a - 90) * Math.PI / 180) * 5.2 * s, cy + Math.sin((a - 90) * Math.PI / 180) * 5.2 * s, 0.92 * s, a, i % 2 === 0 ? "#fff0f6" : tint, 0.94)
    ).join("");
    return `${petals}<circle cx="${cx}" cy="${cy}" r="${(1.8 * s).toFixed(1)}" fill="#fbbf24" opacity="0.9"/>`;
  }
  function buildCapSvg(mode, intensity, accentHex, wide = false) {
    const id = wide ? "cw" : "cb";
    if (mode === "snow") {
      const safeW = wide ? 420 : 120;
      const svgH = wide ? 18 : 16;
      const baseLine = svgH - 2;
      const maxH = (wide ? 4.8 : 4.2) + intensity * (wide ? 8.2 : 7);
      const step = wide ? 14 : 8;
      const shadow = mixHex("#b6d4f8", accentHex, 0.2);
      const pts = [];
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
      d += ` L ${safeW - 2} ${baseLine} Z`;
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
    if (mode === "rain" || mode === "rain-glass") {
      const col = mixHex("#bae6fd", accentHex, 0.25);
      return `<svg viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4,12.5 Q34,10.5 60,11.2 Q88,10.4 116,12.5" stroke="${col}" stroke-width="1.4" stroke-opacity="0.72" fill="none" stroke-linecap="round"/>
      <ellipse cx="26" cy="11.6" rx="2.4" ry="1.4" fill="rgba(232,246,255,0.82)"/>
      <ellipse cx="86" cy="11.4" rx="2.8" ry="1.5" fill="rgba(232,246,255,0.78)"/>
    </svg>`;
    }
    if (mode === "sakura") {
      const p1 = mixHex("#ffc2dc", accentHex, 0.2);
      if (wide) {
        return `<svg viewBox="0 0 420 20" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        ${notchedPetal(42, 13, 1.3, -24, "#ffe4ef")}${notchedPetal(58, 12, 1.1, 32, p1)}
        ${notchedPetal(142, 12.5, 1.25, 14, "#fff0f6")}${notchedPetal(226, 12, 1.35, -18, p1)}
        ${notchedPetal(240, 13, 1, 40, "#ffd6e7")}${notchedPetal(334, 12.5, 1.2, -12, "#ffe4ef")}
        ${notchedPetal(378, 12.5, 1.15, 22, p1)}
      </svg>`;
      }
      return `<svg viewBox="0 0 120 18" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      ${notchedPetal(22, 12, 1.15, -22, "#ffe4ef")}${notchedPetal(36, 11.2, 0.98, 28, p1)}
      ${notchedPetal(64, 11.8, 1.18, 12, "#fff0f6")}${notchedPetal(92, 12.2, 1.05, -16, p1)}
    </svg>`;
    }
    if (mode === "autumn") {
      const l1 = mixHex("#f97316", accentHex, 0.22);
      if (wide) {
        return `<svg viewBox="0 0 420 20" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        ${mapleLeaf(46, 12.5, 1.25, -20, l1)}${mapleLeaf(138, 12, 1.1, 24, "#eab308")}
        ${mapleLeaf(232, 12, 1.3, -8, "#dc2626")}${mapleLeaf(356, 12.5, 1.2, 18, l1)}
      </svg>`;
      }
      return `<svg viewBox="0 0 120 18" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      ${mapleLeaf(26, 11.8, 1.15, -18, l1)}${mapleLeaf(66, 11.4, 1.2, 16, "#dc2626")}
      ${mapleLeaf(96, 12.2, 1, -10, "#eab308")}
    </svg>`;
    }
    return "";
  }
  function buildComposeFrameMarkup(mode, intensity, accentHex, secondaryHex) {
    const k = Math.max(0.25, Math.min(1, intensity));
    if (mode === "snow") {
      return `
      <canvas class="wa-studio-proc-canvas wa-studio-proc-l" data-proc="frost"></canvas>
      <canvas class="wa-studio-proc-canvas wa-studio-proc-r" data-proc="frost"></canvas>`;
    }
    if (mode === "rain" || mode === "rain-glass") {
      const waterH = Math.round((mode === "rain-glass" ? 15 : 11) + k * 10);
      const waveTop = hexToRgba(mixHex("#e0f2fe", accentHex, 0.25), 0.72);
      const waveFillA = hexToRgba(mixHex("#7dd3fc", accentHex, 0.35), 0.3);
      const waveFillB = hexToRgba(mixHex("#0284c7", secondaryHex, 0.35), 0.24);
      const bubbles = [12, 29, 51, 74, 88].map(
        (left, i) => `<span class="wa-studio-bubble-dot" style="left:${left}%;width:${3 + i % 2 * 1.5}px;height:${3 + i % 2 * 1.5}px;animation-delay:${(i * 0.65).toFixed(2)}s;"></span>`
      ).join("");
      return `
      <canvas class="wa-studio-proc-canvas wa-studio-proc-l" data-proc="condense"></canvas>
      <canvas class="wa-studio-proc-canvas wa-studio-proc-r" data-proc="condense"></canvas>
      ${mode === "rain-glass" ? '<div class="wa-studio-glass-glint"></div>' : ""}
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
    if (mode === "sakura") {
      const blush = mixHex("#ffadd0", accentHex, 0.22);
      return `
      <svg class="wa-studio-sprig-l" viewBox="0 0 170 64" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
        <path d="M-4,60 Q32,48 76,30 M24,48 Q34,30 50,18 M54,39 Q64,46 80,48" stroke="rgba(120,66,86,0.62)" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        ${sakuraBlossom(24, 48, 0.92, blush)}
        ${sakuraBlossom(50, 18, 0.78, blush)}
        ${notchedPetal(74, 30, 1, 24, "#ffd6e7", 0.9)}${notchedPetal(92, 50, 0.92, -32, "#ffe4ef", 0.8)}
      </svg>
      <svg class="wa-studio-sprig-r" viewBox="0 0 170 64" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
        <path d="M174,6 Q134,18 96,34 M134,18 Q122,32 108,44" stroke="rgba(120,66,86,0.58)" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        ${sakuraBlossom(142, 16, 0.95, blush)}
        ${sakuraBlossom(110, 42, 0.72, blush)}
        ${notchedPetal(88, 28, 0.95, -20, "#ffc2dc", 0.88)}
      </svg>`;
    }
    if (mode === "autumn") {
      const leafCol = mixHex("#f97316", accentHex, 0.25);
      return `
      <svg class="wa-studio-sprig-l" viewBox="0 0 170 64" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
        <path d="M-4,60 Q36,46 76,34" stroke="rgba(120,53,15,0.62)" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        ${mapleLeaf(24, 48, 1.35, -22, leafCol)}${mapleLeaf(52, 38, 1.15, 20, "#eab308")}${mapleLeaf(76, 32, 1.05, -8, "#dc2626")}
      </svg>
      <svg class="wa-studio-sprig-r" viewBox="0 0 170 64" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
        <path d="M174,6 Q136,18 98,32" stroke="rgba(120,53,15,0.58)" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        ${mapleLeaf(142, 16, 1.35, 18, "#dc2626")}${mapleLeaf(116, 26, 1.15, -22, leafCol)}${mapleLeaf(92, 34, 1, 12, "#eab308")}
      </svg>`;
    }
    if (mode === "fireflies") {
      return `
      <span class="wa-studio-orb" style="left:16px;top:14px;width:6px;height:6px;background:#fef08a;box-shadow:0 0 10px #fde047;"></span>
      <span class="wa-studio-orb" style="left:48px;bottom:10px;width:5px;height:5px;background:${accentHex};box-shadow:0 0 9px ${accentHex};animation-delay:0.9s;"></span>
      <span class="wa-studio-orb" style="right:22px;top:12px;width:6.5px;height:6.5px;background:#fde68a;box-shadow:0 0 12px #fbbf24;animation-delay:1.6s;"></span>
      <span class="wa-studio-orb" style="right:64px;bottom:12px;width:4.5px;height:4.5px;background:${secondaryHex};box-shadow:0 0 9px ${secondaryHex};animation-delay:2.3s;"></span>`;
    }
    if (mode === "bokeh") {
      return `
      <span class="wa-studio-bokeh-orb" style="left:-14px;top:-12px;width:62px;height:62px;background:${hexToRgba(accentHex, 0.36)};"></span>
      <span class="wa-studio-bokeh-orb" style="left:38px;bottom:-18px;width:50px;height:50px;background:${hexToRgba(secondaryHex, 0.32)};animation-delay:2.2s;"></span>
      <span class="wa-studio-bokeh-orb" style="right:-10px;top:-14px;width:64px;height:64px;background:rgba(244,114,182,0.30);animation-delay:1.2s;"></span>
      <span class="wa-studio-bokeh-orb" style="right:42px;bottom:-16px;width:48px;height:48px;background:rgba(251,191,36,0.28);animation-delay:3.5s;"></span>`;
    }
    return "";
  }
  var FxEngine = class {
    chatHost = new FxSurfaceHost("chat");
    sidebarHost = new FxSurfaceHost("sidebar");
    burstCount = 0;
    lastBurstKind = null;
    lastCapMode = "off";
    lastCapKey = "";
    burstOverlay = null;
    burstRenderer = null;
    burstTimer = null;
    dripTimer = null;
    dripCount = 0;
    dripChance = 0.35;
    dripMode = "off";
    dripVisible = true;
    lastShedKind = null;
    lastComposeFrameMode = "off";
    lastComposeTint = "";
    composeAtmosphereEnabled = true;
    apply(mainEl, sideEl, chatMode, sidebarMode, fx, accentHex, secondaryHex, enabled, visible) {
      if (!enabled) {
        this.chatHost.teardownCanvas();
        this.sidebarHost.teardownCanvas();
        this.clearCaps();
        this.clearComposeFrame();
        this.stopDrips();
        return;
      }
      document.documentElement.style.setProperty("--wa-studio-fx-accent-soft", hexToRgba(accentHex, 0.34));
      document.documentElement.style.setProperty("--wa-studio-fx-sec-soft", hexToRgba(secondaryHex, 0.3));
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
    clearComposeFrame() {
      document.querySelectorAll(".wa-studio-fx-frame").forEach((el) => el.remove());
      this.lastComposeFrameMode = "off";
      this.lastComposeTint = "";
    }
    syncComposeAtmosphere(mode, intensity, enabled = true, accentHex = "#38d9a9", secondaryHex = "#6366f1") {
      const composePill = document.querySelector('[data-wa-studio-compose-pill="1"]') || document.querySelector("#main footer > div");
      if (!enabled || !composePill || mode === "off" || intensity <= 0.03) {
        this.clearComposeFrame();
        return;
      }
      const existing = composePill.querySelector(":scope > .wa-studio-fx-frame");
      const opacity = Math.min(1, 0.35 + intensity * 0.65).toFixed(2);
      const tintKey = `${accentHex}|${secondaryHex}|${intensity.toFixed(2)}`;
      if (existing && this.lastComposeFrameMode === mode && this.lastComposeTint === tintKey) {
        existing.style.setProperty("--wa-studio-fx-frame-opacity", opacity);
        return;
      }
      existing?.remove();
      const frame = document.createElement("div");
      frame.className = `wa-studio-fx-frame wa-studio-frame-${mode}`;
      frame.dataset.waStudioFxFrame = mode;
      frame.dataset.fxTint = accentHex;
      frame.style.setProperty("--wa-studio-fx-frame-opacity", opacity);
      frame.innerHTML = buildComposeFrameMarkup(mode, intensity, accentHex, secondaryHex);
      composePill.insertBefore(frame, composePill.firstChild);
      frame.querySelectorAll("canvas[data-proc]").forEach((node) => {
        const c = node;
        if (c.dataset.proc === "frost") paintFrostCanvas(c, intensity, accentHex);
        else if (c.dataset.proc === "condense") paintCondenseCanvas(c, intensity, accentHex);
      });
      this.lastComposeFrameMode = mode;
      this.lastComposeTint = tintKey;
    }
    triggerComposeKick() {
      if (!this.composeAtmosphereEnabled) return;
      if (this.dripMode === "rain" || this.dripMode === "rain-glass") {
        const pool = document.querySelector(".wa-studio-water-pool");
        if (pool) {
          pool.classList.remove("kick");
          void pool.offsetWidth;
          pool.classList.add("kick");
        }
      } else if (this.dripMode === "snow") {
        this.spawnSingleDrip();
      }
    }
    setBackdropBlob(blob) {
      this.chatHost.setBackdropBlob(blob);
    }
    stopDrips() {
      if (this.dripTimer) {
        clearInterval(this.dripTimer);
        this.dripTimer = null;
      }
      document.querySelectorAll(".wa-studio-drip, .wa-studio-snow-clump, .wa-studio-snow-puff, .wa-studio-shed-petal, .wa-studio-shed-leaf, .wa-studio-shed-spark").forEach((d) => d.remove());
    }
    syncDripLoop() {
      const eligible = this.dripMode !== "off";
      if (!eligible || this.dripChance <= 0.02 || !this.dripVisible) {
        this.stopDrips();
        return;
      }
      if (this.dripTimer) return;
      this.dripTimer = setInterval(() => {
        if (!this.dripVisible || this.dripChance <= 0.02 || this.dripMode === "off") return;
        if (Math.random() > this.dripChance * 0.68) return;
        this.spawnSingleDrip();
      }, 1650);
    }
    // Per-FX bubble micro-physics: snow roof-slide clump+puffs, rain drips, fluttering petals/leaves, rising sparks!
    spawnSingleDrip() {
      if (this.dripMode === "off") return false;
      const bubbles = Array.from(document.querySelectorAll('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"], #main .message-in > div, #main .message-out > div, #main [data-msg-dir] > div'));
      if (!bubbles.length) return false;
      const pool = bubbles.slice(0, Math.max(1, Math.min(5, bubbles.length)));
      const target = pool[Math.floor(Math.random() * pool.length)];
      const xPct = 14 + Math.random() * 72;
      if (this.dripMode === "snow") {
        const clump = document.createElement("span");
        clump.className = "wa-studio-snow-clump";
        clump.dataset.waStudioShed = "snow-slide";
        clump.style.left = `${xPct}%`;
        target.appendChild(clump);
        setTimeout(() => clump.remove(), 1450);
        for (let i = 0; i < 3; i++) {
          const puff = document.createElement("span");
          puff.className = "wa-studio-snow-puff";
          puff.style.left = `${xPct + (i - 1) * 2.5}%`;
          puff.style.setProperty("--dx", `${(Math.random() - 0.3) * 28}px`);
          puff.style.animationDelay = `${i * 75}ms`;
          target.appendChild(puff);
          setTimeout(() => puff.remove(), 1400);
        }
        this.lastShedKind = "snow-slide";
      } else if (this.dripMode === "rain" || this.dripMode === "rain-glass") {
        const drip = document.createElement("span");
        drip.className = "wa-studio-drip wa-studio-drip-rain";
        drip.dataset.waStudioDrip = "true";
        drip.dataset.waStudioShed = "rain-drip";
        drip.style.left = `${xPct}%`;
        target.appendChild(drip);
        setTimeout(() => drip.remove(), 1250);
        this.lastShedKind = "rain-drip";
      } else if (this.dripMode === "sakura") {
        const petal = document.createElement("span");
        petal.className = "wa-studio-shed-petal";
        petal.dataset.waStudioShed = "sakura-petal";
        petal.style.left = `${xPct}%`;
        target.appendChild(petal);
        setTimeout(() => petal.remove(), 2300);
        this.lastShedKind = "sakura-petal";
      } else if (this.dripMode === "autumn") {
        const leaf = document.createElement("span");
        leaf.className = "wa-studio-shed-leaf";
        leaf.dataset.waStudioShed = "autumn-leaf";
        leaf.style.left = `${xPct}%`;
        target.appendChild(leaf);
        setTimeout(() => leaf.remove(), 2500);
        this.lastShedKind = "autumn-leaf";
      } else {
        const spark = document.createElement("span");
        const cls = this.dripMode === "fireflies" ? "wa-studio-spark-firefly" : this.dripMode === "aurora" ? "wa-studio-spark-aurora" : "wa-studio-spark-bokeh";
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
    syncScrollLockedCaps(mode, accumulation, accentHex = "#38d9a9") {
      const capEligible = mode === "snow" || mode === "rain" || mode === "rain-glass" || mode === "sakura" || mode === "autumn";
      if (!capEligible || accumulation <= 0.04) {
        this.clearCaps();
        this.lastCapMode = "off";
        this.lastCapKey = "";
        return;
      }
      const capKey = `${mode}|${accumulation.toFixed(2)}|${accentHex}`;
      const svg = buildCapSvg(mode, accumulation, accentHex, false);
      const needReplace = this.lastCapKey !== capKey;
      this.lastCapMode = mode;
      this.lastCapKey = capKey;
      const attachCap = (el, extraClass, wide = false) => {
        const capMarkup = wide ? buildCapSvg(mode, accumulation, accentHex, true) : svg;
        const existing = el.querySelector(":scope > .wa-studio-cap");
        if (existing) {
          if (needReplace) {
            existing.innerHTML = capMarkup;
            existing.dataset.capMode = mode;
          }
          return;
        }
        const cap = document.createElement("div");
        cap.className = `wa-studio-cap ${extraClass}`.trim();
        cap.dataset.waStudioCap = "true";
        cap.dataset.capMode = mode;
        cap.innerHTML = capMarkup;
        el.appendChild(cap);
      };
      const tagged = Array.from(document.querySelectorAll('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"]'));
      const bubbleTargets = tagged.length ? tagged : Array.from(document.querySelectorAll("#main .message-in > div, #main .message-out > div, #main [data-msg-dir] > div"));
      const seen = /* @__PURE__ */ new Set();
      bubbleTargets.forEach((b, idx) => {
        if (seen.has(b)) return;
        seen.add(b);
        if (mode === "rain" && idx % 3 !== 0) return;
        attachCap(b, "wa-studio-cap-bubble", false);
      });
      const composePill = document.querySelector('[data-wa-studio-compose-pill="1"]') || document.querySelector("#main footer > div");
      if (composePill) {
        attachCap(composePill, "wa-studio-cap-compose", true);
      }
    }
    clearCaps() {
      document.querySelectorAll(".wa-studio-cap").forEach((el) => el.remove());
    }
    triggerKeywordBurst(text) {
      const lower = text.toLowerCase();
      let kind = null;
      if (/\b(love|luv|miss you|heart|❤️|💕|💖|😘)\b/.test(lower)) kind = "hearts";
      else if (/\b(congrats|congratulations|happy birthday|hbd|party|yay|woohoo|🎉|🥳)\b/.test(lower)) kind = "confetti";
      else if (/\b(sakura|cherry blossom|spring|🌸)\b/.test(lower)) kind = "sakura";
      else if (/\b(amazing|awesome|brilliant|sparkle|wow|✨)\b/.test(lower)) kind = "sparkle";
      if (!kind) return null;
      this.burstCount++;
      this.lastBurstKind = kind;
      this.chatHost.burst(kind);
      this.fireOverlayBurst(kind);
      return kind;
    }
    // Dedicated short-lived 2D overlay burst so keyword bursts work visibly even when main FX is WebGL2 Aurora or Off!
    fireOverlayBurst(kind) {
      const main = document.querySelector("#main");
      if (!main) return;
      if (!this.burstOverlay || !this.burstOverlay.isConnected) {
        const c = document.createElement("canvas");
        c.className = "wa-studio-fx-canvas wa-studio-burst-overlay";
        c.style.zIndex = "8";
        main.appendChild(c);
        this.burstOverlay = c;
        this.burstRenderer = new FxRenderer(c, main.clientWidth || 800, main.clientHeight || 600, window.devicePixelRatio || 1);
        this.burstRenderer.setConfig({ mode: "off", density: 0, speed: 1, fpsCap: 60, accentHex: "#38d9a9" });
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
    setVisibility(visible) {
      this.dripVisible = visible;
      this.syncDripLoop();
      this.chatHost.setPaused(!visible);
      this.sidebarHost.setPaused(!visible);
    }
    getStats() {
      const cs = this.chatHost.getStats();
      const ss = this.sidebarHost.getStats();
      return {
        backend: cs.active ? cs.backend : ss.active ? ss.backend : "idle",
        avgFrameMs: cs.avgFrameMs + ss.avgFrameMs,
        canvasBufferBytes: cs.bufferBytes + ss.bufferBytes,
        active: cs.active || ss.active,
        chatMode: cs.mode,
        sidebarMode: ss.mode,
        capCount: document.querySelectorAll(".wa-studio-cap").length,
        composeFrameMode: this.lastComposeFrameMode,
        burstCount: this.burstCount,
        lastBurstKind: this.lastBurstKind,
        dripCount: this.dripCount,
        lastShedKind: this.lastShedKind
      };
    }
    dispose() {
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
  };
  var fxEngine = new FxEngine();

  // src/core/selectors.ts
  var REGION_SPECS = [
    { key: "app", label: "App Shell", critical: true, candidates: ["#app .two", "#app > div > div", '[data-testid="app-wrapper"]', "#app"] },
    { key: "navRail", label: "Left Nav Rail", critical: false, candidates: ['[data-wa-studio-nav="1"]', 'header[data-testid="chatlist-header-rail"]', '[data-testid="navbar-rail"]', '[data-testid="chatlist-nav"]', "#app nav", '[data-wa-role="nav-rail"]'] },
    { key: "sidebar", label: "Chat Sidebar", critical: true, candidates: ["#side", '[data-testid="chatlist-panel"]', "aside"] },
    { key: "chatListHeader", label: "Sidebar Header", critical: false, candidates: ['[data-wa-studio-clh="1"]', '[data-testid="chat-list-header"]', "#side > header", "#side header"] },
    { key: "chatList", label: "Chat List", critical: false, candidates: ["#pane-side", '[data-testid="chat-list"]', '[aria-label="Chat list"]'] },
    { key: "chatRow", label: "Chat Rows", critical: false, candidates: ['[data-testid="cell-frame-container"]', '#pane-side [role="listitem"]', '#pane-side [role="row"]', "#pane-side .chat-row"] },
    { key: "main", label: "Chat Pane (#main)", critical: true, candidates: ["#main", '[data-testid="conversation-panel-wrapper"]'] },
    { key: "chatHeader", label: "Chat Header", critical: true, candidates: ["#main > header", '[data-testid="conversation-header"]', "#main header"] },
    { key: "chatTitle", label: "Chat Title", critical: false, candidates: ['#main header [data-testid="conversation-info-header-chat-title"]', "#main header span[title]", "#main header h2", '#main header span[dir="auto"]'] },
    { key: "msgContainer", label: "Message Scroller", critical: true, candidates: ['#main [data-testid="conversation-panel-messages"]', '#main .copyable-area [role="application"]', '#main [data-scroll-area="messages"]', '#main [tabindex="-1"][role="region"]', "#main .copyable-area"] },
    { key: "msgIn", label: "Incoming Bubbles", critical: false, candidates: ["#main .message-in", '#main [data-wa-studio-bubble="in"]', '#main [data-testid="msg-container"].message-in', '#main [data-id^="false_"]', '#main [data-msg-dir="in"]'] },
    { key: "msgOut", label: "Outgoing Bubbles", critical: false, candidates: ["#main .message-out", '#main [data-wa-studio-bubble="out"]', '#main [data-testid="msg-container"].message-out', '#main [data-id^="true_"]', '#main [data-msg-dir="out"]'] },
    { key: "msgText", label: "Message Text", critical: false, candidates: [".selectable-text.copyable-text", '[data-testid="msg-text"]', ".message-text"] },
    { key: "composeFooter", label: "Compose Footer", critical: true, candidates: ["#main > footer", '[data-testid="compose-box"]', "#main footer"] },
    { key: "composePill", label: "Compose Capsule", critical: false, candidates: ['[data-wa-studio-compose-pill="1"]', '#main footer [data-testid="conversation-compose-box-input"]', "#main footer > div", "#main footer .lexical-rich-text-input"] },
    { key: "composeInput", label: "Message Input", critical: false, candidates: ['#main footer [contenteditable="true"]', '[data-testid="conversation-compose-box-input"][contenteditable="true"]', "#main footer textarea"] },
    { key: "sendBtn", label: "Send Button", critical: false, candidates: ['#main footer [data-testid="compose-btn-send"]', '#main footer button[aria-label="Send"]', '#main footer span[data-icon="send"]'] },
    { key: "typingIndicator", label: "Typing Indicator", critical: false, candidates: ['[data-testid="typing-indicator"]', '#main header span[title="typing\u2026"]', '#main header [data-status="typing"]'] }
  ];
  var SelectorRegistry = class {
    overrides = {};
    lastReport = null;
    setOverrides(overrides) {
      this.overrides = { ...overrides };
    }
    getSpec(key) {
      return REGION_SPECS.find((s) => s.key === key);
    }
    query(key) {
      const spec = this.getSpec(key);
      if (!spec) return null;
      const override = this.overrides[key];
      if (override) {
        try {
          const el = document.querySelector(override);
          if (el) return el;
        } catch {
        }
      }
      for (const sel of spec.candidates) {
        try {
          const el = document.querySelector(sel);
          if (el) return el;
        } catch {
        }
      }
      return null;
    }
    queryAll(key) {
      const spec = this.getSpec(key);
      if (!spec) return [];
      const override = this.overrides[key];
      if (override) {
        try {
          const els = Array.from(document.querySelectorAll(override));
          if (els.length) return els;
        } catch {
        }
      }
      for (const sel of spec.candidates) {
        try {
          const els = Array.from(document.querySelectorAll(sel));
          if (els.length) return els;
        } catch {
        }
      }
      return [];
    }
    getSelectorFor(key) {
      const spec = this.getSpec(key);
      if (!spec) return "";
      const override = this.overrides[key];
      if (override) return override;
      for (const sel of spec.candidates) {
        try {
          if (document.querySelector(sel)) return sel;
        } catch {
        }
      }
      return spec.candidates[0];
    }
    tagStructuralRegions() {
      const sideEl = this.query("sidebar");
      const mainEl = this.query("main");
      let navCandidate = document.querySelector('header[data-testid="chatlist-header-rail"], [data-testid="navbar-rail"], [data-testid="chatlist-nav"], #app nav');
      if (navCandidate) {
        let col = navCandidate;
        while (col.parentElement && col.parentElement !== document.body && col.parentElement !== document.documentElement && col.parentElement.id !== "app" && col.parentElement.children.length === 1 && (!sideEl || !col.parentElement.contains(sideEl)) && (!mainEl || !col.parentElement.contains(mainEl))) {
          const pr = col.parentElement.getBoundingClientRect();
          if (pr.width > 120) break;
          col = col.parentElement;
        }
        navCandidate = col;
      }
      if (!navCandidate && sideEl) {
        const sideRect = sideEl.getBoundingClientRect();
        const appEl = document.querySelector("#app") || document.body;
        let best = null;
        appEl.querySelectorAll("header, nav, div, aside").forEach((el) => {
          if (el === sideEl || el.contains(sideEl) || sideEl.contains(el)) return;
          if (mainEl && (el === mainEl || el.contains(mainEl) || mainEl.contains(el))) return;
          const r = el.getBoundingClientRect();
          if (r.width >= 36 && r.width <= 112 && r.height >= Math.max(220, window.innerHeight * 0.5) && r.right <= sideRect.left + 16 && r.left <= Math.max(40, sideRect.left + 8)) {
            const tagBonus = el.tagName === "HEADER" || el.tagName === "NAV" ? 20 : 0;
            const btnBonus = el.querySelectorAll('button, [role="button"]').length >= 2 ? 25 : 0;
            const score = r.height - Math.abs(r.width - 64) * 2 + tagBonus + btnBonus;
            if (!best || score > best.score) best = { el, score };
          }
        });
        if (best) {
          let col = best.el;
          while (col.parentElement && col.parentElement !== document.body && col.parentElement !== document.documentElement && col.parentElement.id !== "app" && col.parentElement.children.length === 1 && !col.parentElement.contains(sideEl) && col.parentElement.getBoundingClientRect().width <= 120) {
            col = col.parentElement;
          }
          navCandidate = col;
        }
      }
      if (navCandidate) {
        document.querySelectorAll('[data-wa-studio-nav="1"]').forEach((el) => {
          if (el !== navCandidate) el.removeAttribute("data-wa-studio-nav");
        });
        navCandidate.setAttribute("data-wa-studio-nav", "1");
      } else if (!document.documentElement.classList.contains("wa-studio-focus")) {
        document.querySelectorAll('[data-wa-studio-nav="1"]').forEach((el) => el.removeAttribute("data-wa-studio-nav"));
      }
      let clhCandidate = document.querySelector('[data-testid="chat-list-header"], #side > header');
      if (!clhCandidate && sideEl) {
        const sideRect = sideEl.getBoundingClientRect();
        const navRight = navCandidate ? navCandidate.getBoundingClientRect().right : sideRect.left;
        const scope = sideEl.parentElement && (!mainEl || !sideEl.parentElement.contains(mainEl)) ? sideEl.parentElement : document.querySelector("#app") || document.body;
        let best = null;
        scope.querySelectorAll("header, div").forEach((el) => {
          if (el === sideEl || el.contains(sideEl) || sideEl.contains(el)) return;
          if (navCandidate && (el === navCandidate || el.contains(navCandidate) || navCandidate.contains(el))) return;
          if (mainEl && (el === mainEl || el.contains(mainEl) || mainEl.contains(el))) return;
          const r = el.getBoundingClientRect();
          if (r.top <= 16 && r.height >= 36 && r.height <= 96 && r.left >= navRight - 8 && r.left <= sideRect.left + 20 && r.width >= Math.max(200, sideRect.width * 0.7) && r.width <= sideRect.width + 24) {
            const isOuter = el.parentElement === sideEl.parentElement ? 30 : 0;
            const isHdr = el.tagName === "HEADER" ? 20 : 0;
            const score = isOuter + isHdr + r.height;
            if (!best || score > best.score) best = { el, score };
          }
        });
        if (best) clhCandidate = best.el;
      }
      document.querySelectorAll('[data-wa-studio-clh="1"]').forEach((el) => {
        if (el !== clhCandidate) el.removeAttribute("data-wa-studio-clh");
      });
      if (clhCandidate) clhCandidate.setAttribute("data-wa-studio-clh", "1");
      let composePill = null;
      if (mainEl) {
        const footer = mainEl.querySelector("footer");
        const input = footer?.querySelector('[data-testid="conversation-compose-box-input"], [contenteditable="true"], textarea');
        if (footer && input) {
          const footerRect = footer.getBoundingClientRect();
          let cur = input.parentElement;
          while (cur && cur !== footer) {
            const cs = getComputedStyle(cur);
            const rad = parseFloat(cs.borderRadius) || 0;
            const bg = cs.backgroundColor;
            const r = cur.getBoundingClientRect();
            if (r.width >= 160 && r.height >= 32 && r.height <= Math.max(96, footerRect.height + 8) && (rad >= 14 || !isTransparentColor(bg))) {
              composePill = cur;
              break;
            }
            cur = cur.parentElement;
          }
          if (!composePill) {
            composePill = footer.querySelector(":scope > div:not(.wa-studio-fx-frame):not(.wa-studio-cap)");
          }
        }
      }
      document.querySelectorAll('[data-wa-studio-compose-pill="1"]').forEach((el) => {
        if (el !== composePill) el.removeAttribute("data-wa-studio-compose-pill");
      });
      if (composePill) composePill.setAttribute("data-wa-studio-compose-pill", "1");
      let promoCandidate = null;
      if (sideEl) {
        const paneSide = this.query("chatList");
        const scopes = [sideEl, sideEl.parentElement, document.querySelector("#app")].filter(Boolean);
        for (const scope of scopes) {
          if (promoCandidate) break;
          const els = scope.querySelectorAll('a, button, [role="button"], span');
          for (const el of els) {
            if (paneSide && paneSide.contains(el)) continue;
            if (mainEl && mainEl.contains(el)) continue;
            if (navCandidate && navCandidate.contains(el)) continue;
            const txt = (el.textContent || "").trim();
            if (txt.length > 80 || !/^(Get|Download)\s+WhatsApp/i.test(txt)) continue;
            let cur = el;
            const sideW = sideEl.getBoundingClientRect().width || 460;
            while (cur && cur.parentElement) {
              const p = cur.parentElement;
              if (p === sideEl) {
                if (cur !== paneSide) promoCandidate = cur;
                break;
              }
              const r = cur.getBoundingClientRect();
              const pr = p.getBoundingClientRect();
              if (pr.height > 120 && r.height > 28 && r.height <= 96 && r.width <= sideW + 48 && (!paneSide || !cur.contains(paneSide))) {
                promoCandidate = cur;
              }
              if (p === document.body || p === document.documentElement) break;
              cur = p;
            }
            if (promoCandidate) break;
          }
        }
      }
      document.querySelectorAll('[data-wa-studio-promo="1"]').forEach((el) => {
        if (el !== promoCandidate) el.removeAttribute("data-wa-studio-promo");
      });
      if (promoCandidate) promoCandidate.setAttribute("data-wa-studio-promo", "1");
      let emptyCandidate = null;
      if (!mainEl && sideEl) {
        emptyCandidate = document.querySelector('[data-testid="intro-panel"], [data-testid="drawer-middle"] section');
        if (!emptyCandidate) {
          const sideRect = sideEl.getBoundingClientRect();
          const sideWrap = sideEl.parentElement && sideEl.parentElement !== document.body && sideEl.parentElement.getBoundingClientRect().width <= sideRect.width + 24 ? sideEl.parentElement : sideEl;
          const parent = sideWrap.parentElement;
          if (parent) {
            let bestW = 0;
            for (const sib of Array.from(parent.children)) {
              if (sib === sideWrap || sib === sideEl || sib === navCandidate || sib.contains(sideEl)) continue;
              if (sib.tagName === "MAIN" || sib.querySelector('footer, [contenteditable="true"], .message-in, .message-out, [data-msg-dir]')) {
                continue;
              }
              const r = sib.getBoundingClientRect();
              if (r.left >= sideRect.right - 12 && r.width >= 200 && r.height >= 260 && r.width > bestW) {
                bestW = r.width;
                emptyCandidate = sib;
              }
            }
          }
        }
      }
      document.querySelectorAll('[data-wa-studio-empty="1"]').forEach((el) => {
        if (el !== emptyCandidate) el.removeAttribute("data-wa-studio-empty");
      });
      if (emptyCandidate) emptyCandidate.setAttribute("data-wa-studio-empty", "1");
      let sideCol = null;
      let gridParent = null;
      const stageEl = mainEl || emptyCandidate;
      if (sideEl && stageEl) {
        let cur = sideEl;
        while (cur && cur !== document.body && cur !== document.documentElement) {
          const p = cur.parentElement;
          if (!p) break;
          if (p.contains(stageEl)) {
            if (cur !== sideEl && !cur.contains(stageEl) && (!navCandidate || !cur.contains(navCandidate))) {
              sideCol = cur;
            }
            if (getComputedStyle(p).display.includes("grid")) {
              gridParent = p;
            }
            break;
          }
          cur = p;
        }
        if (!gridParent && sideEl.parentElement && getComputedStyle(sideEl.parentElement).display.includes("grid")) {
          gridParent = sideEl.parentElement;
        }
      }
      if (!document.documentElement.classList.contains("wa-studio-focus")) {
        document.querySelectorAll('[data-wa-studio-side-col="1"]').forEach((el) => {
          if (el !== sideCol) el.removeAttribute("data-wa-studio-side-col");
        });
        if (sideCol) sideCol.setAttribute("data-wa-studio-side-col", "1");
        document.querySelectorAll('[data-wa-studio-grid="1"]').forEach((el) => {
          if (el !== gridParent) el.removeAttribute("data-wa-studio-grid");
        });
        if (gridParent) gridParent.setAttribute("data-wa-studio-grid", "1");
      }
      return { navRail: navCandidate, emptyStage: emptyCandidate };
    }
    // Shared host for sidebar wallpaper so ONE seamless wallpaper spans BOTH the left nav rail AND #side!
    findSidebarWallpaperTarget(sideEl) {
      if (!sideEl) return { container: null, mode: "exact", navRail: null };
      const navEl = document.querySelector('[data-wa-studio-nav="1"]');
      const mainEl = this.query("main");
      if (navEl && navEl !== sideEl && !sideEl.contains(navEl) && !navEl.contains(sideEl)) {
        const anc = /* @__PURE__ */ new Set();
        let cur = navEl;
        while (cur) {
          anc.add(cur);
          cur = cur.parentElement;
        }
        cur = sideEl;
        let common = null;
        while (cur) {
          if (anc.has(cur)) {
            common = cur;
            break;
          }
          cur = cur.parentElement;
        }
        if (common && common !== document.body && common !== document.documentElement) {
          const cr = common.getBoundingClientRect();
          const sr = sideEl.getBoundingClientRect();
          const hasMain = Boolean(mainEl && common.contains(mainEl));
          const mode = !hasMain && cr.width > 0 && cr.width <= sr.width + 140 ? "exact" : "bounded";
          return { container: common, mode, navRail: navEl };
        }
      }
      return { container: sideEl, mode: "exact", navRail: navEl };
    }
    probe() {
      this.tagStructuralRegions();
      const regions = [];
      let totalScore = 0;
      let criticalScore = 0;
      let criticalCount = 0;
      const hasOpenChat = Boolean(this.query("main"));
      const isWelcomeScreen = !hasOpenChat && Boolean(document.querySelector('[data-wa-studio-empty="1"]'));
      for (const spec of REGION_SPECS) {
        const override = this.overrides[spec.key];
        const candidates = override ? [override, ...spec.candidates] : spec.candidates;
        let matchedSel = null;
        let count = 0;
        let rankBonus = 0;
        for (let i = 0; i < candidates.length; i++) {
          try {
            const found = document.querySelectorAll(candidates[i]);
            if (found.length > 0) {
              matchedSel = candidates[i];
              count = found.length;
              rankBonus = Math.max(0.65, 1 - i * 0.1);
              break;
            }
          } catch {
          }
        }
        const confidence = matchedSel ? Number(rankBonus.toFixed(2)) : 0;
        totalScore += confidence;
        const isActiveCritical = spec.critical && (!isWelcomeScreen || spec.key === "app" || spec.key === "sidebar");
        if (isActiveCritical) {
          criticalScore += confidence;
          criticalCount++;
        }
        regions.push({
          key: spec.key,
          label: spec.label,
          critical: spec.critical,
          matched: Boolean(matchedSel),
          selector: matchedSel,
          count,
          confidence
        });
      }
      const overallConfidence = Number((totalScore / Math.max(1, REGION_SPECS.length)).toFixed(2));
      const criticalConfidence = Number((criticalScore / Math.max(1, criticalCount)).toFixed(2));
      const safeMode = criticalCount > 0 && criticalConfidence < 0.45;
      this.lastReport = {
        overallConfidence,
        criticalConfidence,
        safeMode,
        regions,
        timestamp: Date.now()
      };
      return this.lastReport;
    }
    getLastReport() {
      return this.lastReport;
    }
  };
  function buildRobustSelector(el) {
    if (el.id) return `#${CSS.escape(el.id)}`;
    const testId = el.getAttribute("data-testid");
    if (testId) return `[data-testid="${CSS.escape(testId)}"]`;
    const parts = [];
    let cur = el;
    for (let i = 0; i < 4 && cur && cur !== document.body; i++) {
      let seg = cur.tagName.toLowerCase();
      if (cur.id) {
        parts.unshift(`#${CSS.escape(cur.id)}`);
        break;
      }
      const cls = Array.from(cur.classList).filter((c) => !c.startsWith("wa-studio") && c.length < 32).slice(0, 2);
      if (cls.length) seg += "." + cls.map((c) => CSS.escape(c)).join(".");
      parts.unshift(seg);
      cur = cur.parentElement;
    }
    return parts.join(" > ");
  }
  function isTransparentColor(bg) {
    if (!bg || bg === "transparent" || bg === "rgba(0, 0, 0, 0)") return true;
    const m = bg.match(/rgba\(\s*\d+,\s*\d+,\s*\d+,\s*([0-9.]+)\s*\)/);
    return Boolean(m && Number(m[1]) <= 0.04);
  }
  function findPaintedBubbleEl(msgEl) {
    const tagged = msgEl.querySelector(":scope > [data-wa-studio-bubble]");
    if (tagged) return tagged;
    if (msgEl.getAttribute("data-wa-studio-bubble")) return msgEl;
    const isClassic = msgEl.classList.contains("message-in") || msgEl.classList.contains("message-out") || msgEl.hasAttribute("data-msg-dir");
    const textNode = msgEl.querySelector('.copyable-text, [data-pre-plain-text], [data-testid="msg-text"], .selectable-text');
    if (textNode) {
      let cur = textNode.parentElement;
      let painted = null;
      while (cur && cur !== msgEl.parentElement) {
        if (!cur.closest('[data-testid="quoted-message"], .quoted-mention, .wa-studio-cap, .wa-studio-fx-frame') && !cur.matches('button, [role="button"], span[data-icon]')) {
          const bg = getComputedStyle(cur).backgroundColor;
          if (!isTransparentColor(bg)) {
            painted = cur;
          }
        }
        if (cur === msgEl) break;
        cur = cur.parentElement;
      }
      if (painted) return painted;
    }
    const msgContainer = msgEl.matches('[data-testid="msg-container"]') ? msgEl : msgEl.querySelector('[data-testid="msg-container"]');
    if (msgContainer) {
      if (!isTransparentColor(getComputedStyle(msgContainer).backgroundColor)) return msgContainer;
      const directPainted = Array.from(msgContainer.children).find((el) => {
        if (el.tagName !== "DIV" || el.matches('.wa-studio-cap, [data-testid="quoted-message"]')) return false;
        const cs = getComputedStyle(el);
        if (cs.position === "absolute") return false;
        const r = el.getBoundingClientRect();
        return r.width >= 28 && r.height >= 18 && !isTransparentColor(cs.backgroundColor);
      });
      if (directPainted) return directPainted;
      const inner = Array.from(msgContainer.querySelectorAll("div")).find((d) => {
        if (d.closest('[data-testid="quoted-message"], .wa-studio-cap')) return false;
        const cs = getComputedStyle(d);
        if (cs.position === "absolute") return false;
        const r = d.getBoundingClientRect();
        return r.width >= 28 && r.height >= 20 && !isTransparentColor(cs.backgroundColor);
      });
      if (inner) return inner;
      return msgContainer;
    }
    if (isClassic) {
      const firstDiv = msgEl.querySelector(":scope > div");
      if (firstDiv) return firstDiv;
    }
    const firstChild = msgEl.querySelector(":scope > div");
    return firstChild || msgEl;
  }
  function detectBubbleDir(msgEl, panelCenterX) {
    if (msgEl.classList.contains("message-out") || msgEl.getAttribute("data-msg-dir") === "out") return "out";
    if (msgEl.classList.contains("message-in") || msgEl.getAttribute("data-msg-dir") === "in") return "in";
    const dataId = msgEl.getAttribute("data-id") || msgEl.closest("[data-id]")?.getAttribute("data-id") || msgEl.querySelector("[data-id]")?.getAttribute("data-id") || "";
    if (dataId.startsWith("true_")) return "out";
    if (dataId.startsWith("false_")) return "in";
    if (msgEl.querySelector('[data-testid="tail-out"], [data-icon="tail-out"], [data-icon="msg-check"], [data-icon="msg-dblcheck"], [data-icon="msg-dblcheck-ack"], [data-icon="msg-time"], [aria-label="You:"], [aria-label*="Delivered"], [aria-label*="Read"], [aria-label*="Sent"]')) return "out";
    if (msgEl.querySelector('[data-testid="tail-in"], [data-icon="tail-in"]')) return "in";
    if (panelCenterX > 0) {
      const r = msgEl.getBoundingClientRect();
      if (r.width > 0) {
        return r.left + r.width / 2 >= panelCenterX ? "out" : "in";
      }
    }
    return null;
  }
  function tagMessageBubbles(mainEl) {
    if (!mainEl) return 0;
    const pRect = mainEl.getBoundingClientRect();
    const centerX = pRect.width > 0 ? pRect.left + pRect.width / 2 : 0;
    const rawNodes = mainEl.querySelectorAll(
      '.message-in, .message-out, [data-msg-dir="in"], [data-msg-dir="out"], [data-id^="false_"], [data-id^="true_"], [data-testid="msg-container"]'
    );
    const seenRoots = /* @__PURE__ */ new Set();
    const roots = [];
    rawNodes.forEach((node) => {
      if (node.closest('.wa-studio-media-layer, header, footer, [data-testid="quoted-message"]')) return;
      let root = node.closest('.message-in, .message-out, [data-msg-dir="in"], [data-msg-dir="out"]') || node.closest('[data-id^="false_"], [data-id^="true_"]') || node;
      if (!mainEl.contains(root)) root = node;
      if (seenRoots.has(root)) return;
      seenRoots.add(root);
      roots.push(root);
    });
    const plan = [];
    for (const root of roots) {
      const dir = detectBubbleDir(root, centerX);
      if (!dir) continue;
      const bubble = findPaintedBubbleEl(root);
      if (!bubble || bubble.closest(".wa-studio-media-layer, header, footer")) continue;
      plan.push({ root, bubble, dir });
    }
    for (const { root, bubble, dir } of plan) {
      if (root.getAttribute("data-wa-studio-msg") !== dir) {
        root.setAttribute("data-wa-studio-msg", dir);
      }
      if (bubble.getAttribute("data-wa-studio-bubble") !== dir) {
        bubble.setAttribute("data-wa-studio-bubble", dir);
      }
      let w = bubble.parentElement;
      while (w && w !== mainEl) {
        if (w.getAttribute("data-wa-studio-msg-wrap") !== "1") {
          w.setAttribute("data-wa-studio-msg-wrap", "1");
        }
        if (w === root) break;
        w = w.parentElement;
      }
    }
    return plan.length;
  }
  var selectors = new SelectorRegistry();

  // src/core/identity.ts
  function stableHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }
  function extractPhoneDigits(str) {
    const m = str.match(/\+?\d[\d\s\-()]{7,18}\d/);
    if (!m) return null;
    const digits = m[0].replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15 ? digits : null;
  }
  function normalizeJid(raw) {
    const m = raw.match(/([0-9a-zA-Z._-]+@(?:c\.us|g\.us|s\.whatsapp\.net|lid|newsletter))/);
    return m ? m[1] : null;
  }
  function resolveChatIdentityFromMain() {
    const main = selectors.query("main");
    if (!main) {
      return { id: "", kind: "none", displayName: "", isGroup: false, isFavorite: false };
    }
    const header = selectors.query("chatHeader");
    const titleEl = selectors.query("chatTitle");
    const displayName = (titleEl?.getAttribute("title") || titleEl?.textContent || "").trim();
    const isGroup = header?.getAttribute("data-is-group") === "true" || Boolean(main.getAttribute("data-chat-id")?.includes("@g.us")) || Boolean(header?.querySelector('[data-icon="default-group"], [data-icon="group"]')) || /\bgroup\b/i.test(header?.getAttribute("aria-label") || "") || Boolean(displayName && /group|team|family|squad|devs|club/i.test(displayName));
    const isFavorite = header?.getAttribute("data-is-favorite") === "true" || Boolean(header?.querySelector('[data-icon="favorite"], [data-favorite="true"]'));
    const jidSources = [
      main.getAttribute("data-chat-id"),
      main.getAttribute("data-jid"),
      main.getAttribute("data-id"),
      header?.getAttribute("data-chat-id"),
      header?.getAttribute("data-jid"),
      header?.getAttribute("data-id")
    ];
    for (const s of jidSources) {
      if (!s) continue;
      const jid = normalizeJid(s);
      if (jid) {
        return { id: `jid:${jid}`, kind: "jid", displayName: displayName || jid, isGroup: isGroup || jid.endsWith("@g.us"), isFavorite };
      }
    }
    const msgWithId = main.querySelector('[data-id*="@"]');
    if (msgWithId) {
      const rawId = msgWithId.getAttribute("data-id") || "";
      const jid = normalizeJid(rawId);
      if (jid) {
        return { id: `jid:${jid}`, kind: "jid", displayName: displayName || jid, isGroup: isGroup || jid.endsWith("@g.us"), isFavorite };
      }
      return { id: `data:${stableHash(rawId)}`, kind: "data-id", displayName, isGroup, isFavorite };
    }
    const activeRow = document.querySelector('#pane-side [aria-selected="true"]') || document.querySelector("#pane-side .selected") || document.querySelector('[data-testid="cell-frame-container"][data-active="true"]');
    if (activeRow) {
      const rowId = activeRow.getAttribute("data-chat-id") || activeRow.getAttribute("data-jid") || activeRow.getAttribute("data-id");
      if (rowId) {
        const jid = normalizeJid(rowId);
        if (jid) {
          return { id: `jid:${jid}`, kind: "jid", displayName: displayName || jid, isGroup: isGroup || jid.endsWith("@g.us"), isFavorite };
        }
        return { id: `data:${rowId}`, kind: "data-id", displayName, isGroup, isFavorite };
      }
    }
    const headerText = header?.textContent || "";
    const phone = extractPhoneDigits(header?.getAttribute("data-phone") || displayName || headerText);
    if (phone) {
      return { id: `phone:${phone}`, kind: "phone", displayName: displayName || phone, isGroup, isFavorite };
    }
    const avatarImg = header?.querySelector("img[src]");
    if (avatarImg?.src && !avatarImg.src.startsWith("data:image/svg")) {
      const srcKey = avatarImg.src.split("?")[0];
      if (srcKey.length > 10) {
        return { id: `avatar:${stableHash(srcKey)}`, kind: "avatar-hash", displayName, isGroup, isFavorite };
      }
    }
    if (displayName) {
      return { id: `title:${displayName.toLowerCase()}`, kind: "title", displayName, isGroup, isFavorite };
    }
    return { id: "", kind: "none", displayName: "", isGroup: false, isFavorite: false };
  }

  // src/core/media.ts
  function detectNeutralBars(source, natW, natH) {
    const none = { top: 0, bottom: 0, left: 0, right: 0, trimmed: false, reason: "default-cover" };
    if (natW < 32 || natH < 32) return none;
    try {
      const sampleW = 96;
      const sampleH = 96;
      const canvas = document.createElement("canvas");
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return none;
      ctx.drawImage(source, 0, 0, natW, natH, 0, 0, sampleW, sampleH);
      const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
      const lineStats = (isRow, idx) => {
        const len = isRow ? sampleW : sampleH;
        let rSum = 0, gSum = 0, bSum = 0, satSum = 0, rSq = 0, gSq = 0, bSq = 0, alphaLow = 0;
        for (let k = 0; k < len; k++) {
          const x = isRow ? k : idx;
          const y = isRow ? idx : k;
          const i = (y * sampleW + x) * 4;
          const r2 = data[i], g = data[i + 1], b2 = data[i + 2], a = data[i + 3];
          if (a < 24) {
            alphaLow++;
            continue;
          }
          rSum += r2;
          gSum += g;
          bSum += b2;
          rSq += r2 * r2;
          gSq += g * g;
          bSq += b2 * b2;
          satSum += Math.max(r2, g, b2) - Math.min(r2, g, b2);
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
      const maxBarSat = 26;
      const maxBarStd = 6.5;
      const minEdgeJump = 30;
      const minBarFrac = 0.04;
      const maxTrimFrac = 0.32;
      const isMatteSeed = (s) => s.transparent || s.sat <= maxBarSat && s.std <= maxBarStd && (s.luma <= 52 || s.luma >= 224);
      const colorDist = (a, b2) => Math.hypot(a.mr - b2.mr, a.mg - b2.mg, a.mb - b2.mb);
      const scanEdge = (isRow, fromEnd) => {
        const total = isRow ? sampleH : sampleW;
        const limit = Math.floor(total * maxTrimFrac);
        const get = (step) => lineStats(isRow, fromEnd ? total - 1 - step : step);
        const base = get(0);
        if (!isMatteSeed(base)) return { frac: 0, transparent: false };
        let run = 0;
        for (let s = 0; s < limit; s++) {
          const cur = get(s);
          const ok = base.transparent ? cur.transparent : !cur.transparent && cur.sat <= maxBarSat && cur.std <= maxBarStd && colorDist(cur, base) <= 10;
          if (ok) run = s + 1;
          else break;
        }
        const frac = run / total;
        if (frac < minBarFrac || run >= limit) return { frac: 0, transparent: false };
        if (!base.transparent) {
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
      const symTB = t.frac >= minBarFrac && b.frac >= minBarFrac && Math.abs(t.frac - b.frac) <= 0.05;
      const symLR = l.frac >= minBarFrac && r.frac >= minBarFrac && Math.abs(l.frac - r.frac) <= 0.05;
      const keepTop = symTB || t.transparent ? t.frac : 0;
      const keepBottom = symTB || b.transparent ? b.frac : 0;
      const keepLeft = symLR || l.transparent ? l.frac : 0;
      const keepRight = symLR || r.transparent ? r.frac : 0;
      if (keepTop + keepBottom > 0.55 || keepLeft + keepRight > 0.55) return none;
      const trimmed = keepTop > 0 || keepBottom > 0 || keepLeft > 0 || keepRight > 0;
      return {
        top: Number(keepTop.toFixed(4)),
        bottom: Number(keepBottom.toFixed(4)),
        left: Number(keepLeft.toFixed(4)),
        right: Number(keepRight.toFixed(4)),
        trimmed,
        reason: trimmed ? "symmetric-matte-bar-detected" : "default-cover"
      };
    } catch {
      return none;
    }
  }
  function computeFullBleedTransform(crop, natW, natH, viewW, viewH, zoomPct) {
    const manualScale = clamp(zoomPct / 100, 1, 2);
    if (!crop.trimmed || natW <= 0 || natH <= 0 || viewW <= 0 || viewH <= 0) {
      return `translate(0%, 0%) scale(${manualScale.toFixed(4)})`;
    }
    const remW = Math.max(0.25, 1 - crop.left - crop.right);
    const remH = Math.max(0.25, 1 - crop.top - crop.bottom);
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
  var SurfaceController = class {
    surface;
    container = null;
    layer = null;
    stage = null;
    overscan = null;
    frontImg = null;
    backImg = null;
    dimEl = null;
    videoPool = /* @__PURE__ */ new Map();
    activeVideoId = null;
    config = null;
    configKey = "";
    slidesOrder = [];
    slideIdx = 0;
    activeMediaId = null;
    slideTimer = null;
    slideStartedAt = 0;
    remainingMs = 0;
    paused = false;
    lastCrop = { top: 0, bottom: 0, left: 0, right: 0, trimmed: false, reason: "none" };
    lastTransform = "translate(0%, 0%) scale(1.0000)";
    parallaxX = 0;
    parallaxY = 0;
    scrollParallaxY = 0;
    onPalette;
    onBackdropBlob;
    resizeObs = null;
    activeNatW = 0;
    activeNatH = 0;
    bounds = null;
    constructor(surface, onPalette, onBackdropBlob = () => void 0) {
      this.surface = surface;
      this.onPalette = onPalette;
      this.onBackdropBlob = onBackdropBlob;
    }
    ensureMounted(target) {
      if (this.container === target && this.layer?.isConnected) return;
      this.unmountLayers();
      this.container = target;
      const layer = document.createElement("div");
      layer.className = `wa-studio-media-layer wa-studio-media-${this.surface}`;
      layer.dataset.waStudioMedia = this.surface;
      if (this.bounds) {
        layer.style.left = `${this.bounds.left}px`;
        layer.style.right = "auto";
        layer.style.width = `${this.bounds.width}px`;
      }
      if (target.id !== "main" && target.id !== "side") {
        const cs = getComputedStyle(target);
        if (cs.position === "static") target.style.setProperty("position", "relative", "important");
        if (cs.isolation !== "isolate") target.style.setProperty("isolation", "isolate", "important");
      }
      const stage = document.createElement("div");
      stage.className = "wa-studio-media-stage";
      const overscan = document.createElement("img");
      overscan.className = "wa-studio-media-overscan";
      overscan.alt = "";
      overscan.style.opacity = "0";
      const back = document.createElement("img");
      back.className = "wa-studio-media-img wa-studio-slide-back";
      back.alt = "";
      back.style.opacity = "0";
      const front = document.createElement("img");
      front.className = "wa-studio-media-img wa-studio-slide-front";
      front.alt = "";
      front.style.opacity = "0";
      const dim = document.createElement("div");
      dim.className = "wa-studio-media-dim";
      stage.appendChild(overscan);
      stage.appendChild(back);
      stage.appendChild(front);
      layer.appendChild(stage);
      layer.appendChild(dim);
      target.insertBefore(layer, target.firstChild);
      this.layer = layer;
      this.stage = stage;
      this.overscan = overscan;
      this.backImg = back;
      this.frontImg = front;
      this.dimEl = dim;
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObs = new ResizeObserver(() => this.applyTransform());
        this.resizeObs.observe(target);
      }
    }
    setBounds(bounds) {
      this.bounds = bounds;
      if (!this.layer) return;
      if (!bounds) {
        this.layer.style.left = "0px";
        this.layer.style.right = "0px";
        this.layer.style.width = "";
      } else {
        this.layer.style.left = `${Math.max(0, Math.floor(bounds.left))}px`;
        this.layer.style.right = "auto";
        this.layer.style.width = `${Math.max(0, Math.ceil(bounds.width))}px`;
      }
      this.applyTransform();
    }
    unmountLayers() {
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
    clearTimer() {
      if (this.slideTimer) {
        clearTimeout(this.slideTimer);
        this.slideTimer = null;
      }
    }
    applyConfig(target, cfg, enabled, tabVisible2) {
      if (!enabled || !target || cfg.mode === "none") {
        this.clearTimer();
        this.config = cfg;
        this.configKey = "";
        this.activeMediaId = null;
        if (this.surface === "chat") this.onBackdropBlob(null);
        this.hideAllVideos();
        this.unmountLayers();
        return;
      }
      this.ensureMounted(target);
      this.config = cfg;
      if (this.dimEl) {
        this.dimEl.style.background = `rgba(4, 7, 13, ${clamp(cfg.dim, 0, 0.85).toFixed(3)})`;
      }
      const imgFilter = cfg.blur > 0 ? `blur(${cfg.blur}px)` : "none";
      if (this.frontImg) this.frontImg.style.filter = imgFilter;
      if (this.backImg) this.backImg.style.filter = imgFilter;
      if (this.overscan) {
        this.overscan.style.display = cfg.blurOverscan ? "block" : "none";
        this.overscan.style.opacity = cfg.blurOverscan && this.frontImg?.src ? "0.92" : "0";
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
        zoom: cfg.zoom
      });
      if (key !== this.configKey) {
        this.configKey = key;
        this.clearTimer();
        this.hideAllVideos();
        if (cfg.mode === "image") {
          this.slidesOrder = cfg.mediaId ? [cfg.mediaId] : [];
          this.slideIdx = 0;
          if (cfg.mediaId) void this.showImage(cfg.mediaId, true);
        } else if (cfg.mode === "video") {
          if (cfg.posterId) void this.showImage(cfg.posterId, true);
          if (cfg.videoId) void this.showVideo(cfg.videoId, tabVisible2 || !cfg.pauseWhenHidden);
        } else if (cfg.mode === "slideshow") {
          this.slidesOrder = [...cfg.slides];
          if (cfg.shuffle && this.slidesOrder.length > 2) {
            for (let i = this.slidesOrder.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [this.slidesOrder[i], this.slidesOrder[j]] = [this.slidesOrder[j], this.slidesOrder[i]];
            }
          }
          this.slideIdx = 0;
          this.remainingMs = cfg.intervalSec * 1e3;
          if (this.slidesOrder.length > 0) {
            void this.startSlideshow(tabVisible2 || !cfg.pauseWhenHidden);
          }
        }
      } else {
        this.applyTransform();
        this.setVisibility(tabVisible2);
      }
    }
    hideAllVideos() {
      for (const v of this.videoPool.values()) {
        v.style.opacity = "0";
        v.style.display = "none";
        if (!v.paused) v.pause();
      }
      this.activeVideoId = null;
    }
    async showVideo(videoId, shouldPlay) {
      if (!this.stage) return;
      let video = this.videoPool.get(videoId);
      if (!video) {
        const url = await vault.getObjectUrl(videoId);
        if (!url || !this.stage) return;
        video = document.createElement("video");
        video.className = "wa-studio-media-video";
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        video.src = url;
        video.dataset.mediaId = videoId;
        if (this.videoPool.size >= 4) {
          const oldestKey = this.videoPool.keys().next().value;
          if (oldestKey) {
            const old = this.videoPool.get(oldestKey);
            old?.pause();
            old?.removeAttribute("src");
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
      video.style.display = "block";
      video.style.opacity = "1";
      video.style.filter = this.config && this.config.blur > 0 ? `blur(${this.config.blur}px)` : "none";
      this.applyTransform();
      if (shouldPlay) {
        try {
          await video.play();
        } catch {
        }
      }
    }
    // Self-healing video resume in case Chrome/WA Web briefly paused background media
    ensureVideoAlive(shouldPlay) {
      if (!this.activeVideoId || this.config?.mode !== "video") return;
      const video = this.videoPool.get(this.activeVideoId);
      if (!video) return;
      if (shouldPlay && video.paused && video.readyState >= 2) {
        void video.play().catch(() => void 0);
      } else if (!shouldPlay && !video.paused) {
        video.pause();
      }
    }
    async showImage(mediaId, instant) {
      if (!this.frontImg || !this.backImg || !this.config) return false;
      const url = await vault.getObjectUrl(mediaId);
      if (!url || !this.frontImg || !this.backImg) return false;
      const transitionMs = this.config.transitionMs;
      const preloader = new Image();
      preloader.decoding = "async";
      preloader.src = url;
      try {
        await preloader.decode();
      } catch {
        await new Promise((res) => {
          if (preloader.complete) return res();
          preloader.onload = () => res();
          preloader.onerror = () => res();
        });
      }
      if (!this.frontImg || !this.backImg || !this.config) return false;
      this.activeMediaId = mediaId;
      this.activeNatW = preloader.naturalWidth || 1280;
      this.activeNatH = preloader.naturalHeight || 720;
      if (this.surface === "chat") {
        const pal = extractPaletteFromSource(preloader, this.activeNatW, this.activeNatH);
        if (pal) this.onPalette(pal);
        void vault.getBlob(mediaId).then((b) => this.onBackdropBlob(b)).catch(() => void 0);
      }
      if (this.config.fit === "auto-trim") {
        this.lastCrop = detectNeutralBars(preloader, this.activeNatW, this.activeNatH);
      } else {
        this.lastCrop = { top: 0, bottom: 0, left: 0, right: 0, trimmed: false, reason: "manual-cover" };
      }
      const back = this.backImg;
      const front = this.frontImg;
      if (instant || transitionMs <= 0) {
        front.style.transition = "none";
        back.style.transition = "none";
        front.src = url;
        front.style.opacity = "1";
        back.style.opacity = "0";
        if (this.overscan) {
          this.overscan.src = url;
          this.overscan.style.opacity = this.config.blurOverscan ? "0.92" : "0";
        }
        this.applyTransform();
        void front.offsetWidth;
        front.style.transition = `opacity ${transitionMs}ms ease-in-out`;
        back.style.transition = `opacity ${transitionMs}ms ease-in-out`;
      } else {
        back.style.transition = "none";
        back.src = front.src || url;
        back.style.opacity = "1";
        front.style.transition = "none";
        front.src = url;
        front.style.opacity = "0";
        if (this.overscan) {
          this.overscan.src = url;
          this.overscan.style.opacity = this.config.blurOverscan ? "0.92" : "0";
        }
        this.applyTransform();
        void front.offsetWidth;
        front.style.transition = `opacity ${transitionMs}ms ease-in-out`;
        back.style.transition = `opacity ${transitionMs}ms ease-in-out`;
        front.style.opacity = "1";
        back.style.opacity = "0";
      }
      return true;
    }
    async startSlideshow(shouldRun) {
      if (!this.slidesOrder.length) return;
      await this.showImage(this.slidesOrder[this.slideIdx], true);
      this.paused = !shouldRun;
      this.remainingMs = (this.config?.intervalSec ?? 12) * 1e3;
      if (shouldRun && this.slidesOrder.length > 1) {
        this.scheduleNextSlide(this.remainingMs);
      }
    }
    scheduleNextSlide(delayMs) {
      this.clearTimer();
      this.remainingMs = Math.max(100, delayMs);
      this.slideStartedAt = Date.now();
      this.slideTimer = setTimeout(() => {
        void this.advanceSlide();
      }, this.remainingMs);
    }
    async advanceSlide() {
      if (!this.config || this.slidesOrder.length <= 1) return;
      this.slideIdx = (this.slideIdx + 1) % this.slidesOrder.length;
      await this.showImage(this.slidesOrder[this.slideIdx], false);
      this.remainingMs = this.config.intervalSec * 1e3;
      if (!this.paused) {
        this.scheduleNextSlide(this.remainingMs);
      }
    }
    setVisibility(visible) {
      if (!this.config) return;
      const shouldPlay = visible || !this.config.pauseWhenHidden;
      if (this.config.mode === "video") {
        this.ensureVideoAlive(shouldPlay);
      } else if (this.config.mode === "slideshow" && this.slidesOrder.length > 1) {
        if (!shouldPlay && !this.paused) {
          const elapsed = Date.now() - this.slideStartedAt;
          this.remainingMs = Math.max(200, this.remainingMs - elapsed);
          this.clearTimer();
          this.paused = true;
        } else if (shouldPlay && this.paused) {
          this.paused = false;
          this.scheduleNextSlide(this.remainingMs || this.config.intervalSec * 1e3);
        }
      }
    }
    updateStageTransform() {
      if (this.stage) {
        const ty = this.parallaxY + this.scrollParallaxY;
        this.stage.style.transform = `translate3d(${this.parallaxX.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      }
    }
    setParallax(normX, normY, strength) {
      this.parallaxX = clamp(normX, -1, 1) * strength * 14;
      this.parallaxY = clamp(normY, -1, 1) * strength * 10;
      this.updateStageTransform();
    }
    setScrollParallax(normScroll, strength) {
      this.scrollParallaxY = clamp(normScroll - 0.5, -0.5, 0.5) * strength * -28;
      this.updateStageTransform();
    }
    applyTransform() {
      if (!this.container || !this.config) return;
      const viewW = this.bounds ? this.bounds.width : this.container.clientWidth || window.innerWidth;
      const viewH = this.container.clientHeight || window.innerHeight;
      const tf = computeFullBleedTransform(
        this.lastCrop,
        this.activeNatW,
        this.activeNatH,
        viewW,
        viewH,
        this.config.zoom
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
    getStats() {
      const activeVideo = this.activeVideoId ? this.videoPool.get(this.activeVideoId) : null;
      return {
        surface: this.surface,
        mode: this.config?.mode ?? "none",
        activeMediaId: this.activeMediaId,
        slideIndex: this.slideIdx,
        slideCount: this.slidesOrder.length,
        paused: this.paused,
        remainingMs: this.paused ? this.remainingMs : Math.max(0, this.remainingMs - (this.slideStartedAt ? Date.now() - this.slideStartedAt : 0)),
        transitionMs: this.config?.transitionMs ?? 0,
        frontOpacity: this.frontImg?.style.opacity || "0",
        backOpacity: this.backImg?.style.opacity || "0",
        transform: this.lastTransform,
        crop: this.lastCrop,
        videoPaused: activeVideo ? activeVideo.paused : true,
        videoPoolCount: this.videoPool.size,
        parallaxX: Number(this.parallaxX.toFixed(2)),
        parallaxY: Number(this.parallaxY.toFixed(2)),
        scrollParallaxY: Number(this.scrollParallaxY.toFixed(2))
      };
    }
    dispose() {
      this.clearTimer();
      for (const v of this.videoPool.values()) {
        v.pause();
        v.removeAttribute("src");
        v.load();
        v.remove();
      }
      this.videoPool.clear();
      this.unmountLayers();
    }
  };
  var MediaCompositor = class {
    chat;
    sidebar;
    constructor(onPalette, onBackdropBlob = () => void 0) {
      this.chat = new SurfaceController("chat", onPalette, onBackdropBlob);
      this.sidebar = new SurfaceController("sidebar", () => void 0, () => void 0);
    }
    setParallax(normX, normY, strength) {
      this.chat.setParallax(normX, normY, strength);
      this.sidebar.setParallax(normX * 0.6, normY * 0.6, strength);
    }
    setScrollParallax(surface, normScroll, strength) {
      if (surface === "chat") this.chat.setScrollParallax(normScroll, strength);
      else this.sidebar.setScrollParallax(normScroll, strength);
    }
    setVisibility(visible) {
      this.chat.setVisibility(visible);
      this.sidebar.setVisibility(visible);
    }
    ensureAlive(visible) {
      this.chat.setVisibility(visible);
      this.sidebar.setVisibility(visible);
    }
    dispose() {
      this.chat.dispose();
      this.sidebar.dispose();
    }
  };

  // src/core/scenes.ts
  var SCENE_PRESETS = {
    morning: {
      id: "morning",
      name: "Morning",
      hours: "05:00\u201310:00",
      accent: "#fbbf24",
      defaultFx: "bokeh",
      tokens: {
        accent: "#fbbf24",
        incomingBg: "#1c2430",
        incomingAlpha: 0.62,
        outgoingBg: "#2e2a1e",
        outgoingAlpha: 0.66,
        navBg: "#151c28",
        headerBg: "#151c28",
        sidebarBg: "#141b26",
        composeBg: "#1a222f",
        cardBg: "#232c3b"
      }
    },
    day: {
      id: "day",
      name: "Daylight",
      hours: "10:00\u201317:00",
      accent: "#38bdf8",
      defaultFx: "off",
      tokens: {
        accent: "#38bdf8",
        incomingBg: "#13202d",
        incomingAlpha: 0.66,
        outgoingBg: "#0f3649",
        outgoingAlpha: 0.7,
        navBg: "#0c1824",
        headerBg: "#0c1824",
        sidebarBg: "#0c1824",
        composeBg: "#10202e",
        cardBg: "#182b3d"
      }
    },
    sunset: {
      id: "sunset",
      name: "Sunset",
      hours: "17:00\u201320:00",
      accent: "#fb7185",
      defaultFx: "fireflies",
      tokens: {
        accent: "#fb7185",
        incomingBg: "#211420",
        incomingAlpha: 0.62,
        outgoingBg: "#3e1d2c",
        outgoingAlpha: 0.68,
        navBg: "#180f18",
        headerBg: "#180f18",
        sidebarBg: "#160d16",
        composeBg: "#211320",
        cardBg: "#2d1828"
      }
    },
    night: {
      id: "night",
      name: "Night",
      hours: "20:00\u201305:00",
      accent: "#38d9a9",
      defaultFx: "aurora",
      tokens: {
        accent: "#38d9a9",
        incomingBg: "#0d1422",
        incomingAlpha: 0.62,
        outgoingBg: "#0d3138",
        outgoingAlpha: 0.66,
        navBg: "#070b14",
        headerBg: "#070b14",
        sidebarBg: "#070b14",
        composeBg: "#0a101d",
        cardBg: "#101829"
      }
    }
  };
  function resolveTimeOfDayScene(hour = (/* @__PURE__ */ new Date()).getHours()) {
    if (hour >= 5 && hour < 10) return "morning";
    if (hour >= 10 && hour < 17) return "day";
    if (hour >= 17 && hour < 20) return "sunset";
    return "night";
  }
  var liveWeatherFx = null;
  function mapWmoCodeToFx(code, month = (/* @__PURE__ */ new Date()).getMonth()) {
    if (code >= 51 && code <= 67 || code >= 80 && code <= 82 || code >= 95) return "rain";
    if (code >= 71 && code <= 77 || code === 85 || code === 86) return "snow";
    if (code >= 45 && code <= 48) return "rain-glass";
    if (month >= 2 && month <= 4) return "sakura";
    if (month >= 8 && month <= 10) return "autumn";
    return "bokeh";
  }
  async function fetchLocalWeatherFx(lat, lon) {
    try {
      let la = lat;
      let lo = lon;
      if (la === void 0 || lo === void 0) {
        if (!navigator.geolocation) return { ok: false, error: "Geolocation unavailable" };
        const pos = await new Promise(
          (resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 6e3 })
        );
        la = pos.coords.latitude;
        lo = pos.coords.longitude;
      }
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&current=weather_code`;
      const res = await fetch(url);
      if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
      const data = await res.json();
      const code = Number(data?.current?.weather_code ?? 0);
      const fx = mapWmoCodeToFx(code);
      liveWeatherFx = fx;
      return { ok: true, fx, code };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }
  function resolveWeatherFx(sync) {
    switch (sync) {
      case "live":
        return liveWeatherFx;
      case "rain":
        return "rain";
      case "snow":
        return "snow";
      case "spring":
        return "sakura";
      case "autumn":
        return "autumn";
      case "clear":
        return "bokeh";
      default:
        return null;
    }
  }

  // src/core/store.ts
  var MAX_HISTORY = 50;
  var StudioStore = class {
    state = structuredClone(DEFAULT_STATE);
    past = [];
    future = [];
    listeners = /* @__PURE__ */ new Set();
    snapshotA = null;
    persistTimer = null;
    chameleonPalette = null;
    autoRotateIdx = 0;
    async init() {
      const saved = await loadState();
      if (saved) {
        this.state = sanitizeState(saved);
      }
      try {
        const snap = await chrome.storage.local.get(STORAGE_KEYS.SNAPSHOT_A);
        if (snap[STORAGE_KEYS.SNAPSHOT_A]) {
          this.snapshotA = sanitizeState(snap[STORAGE_KEYS.SNAPSHOT_A]);
        }
      } catch {
      }
      return this.state;
    }
    getState() {
      return this.state;
    }
    getHistoryInfo() {
      return {
        undoCount: this.past.length,
        redoCount: this.future.length,
        hasSnapshotA: Boolean(this.snapshotA)
      };
    }
    setChameleonPalette(palette) {
      const prev = this.chameleonPalette;
      this.chameleonPalette = palette;
      if (palette && prev) {
        const dh = Math.abs(palette.hue - prev.hue);
        const hueDiff = Math.min(dh, 360 - dh);
        if (hueDiff > 25) this.autoRotateIdx = 0;
      } else if (palette && !prev) {
        this.autoRotateIdx = 0;
      }
    }
    stepAutoRotateFx() {
      this.autoRotateIdx = (this.autoRotateIdx + 1) % 8;
      const pool = getCompatibleFxForPalette(this.chameleonPalette);
      return pool[this.autoRotateIdx % pool.length];
    }
    getAutoRotateIdx() {
      return this.autoRotateIdx;
    }
    getChameleonPalette() {
      return this.chameleonPalette;
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    emit(scope) {
      for (const fn of this.listeners) {
        try {
          fn(this.state, scope);
        } catch {
        }
      }
    }
    schedulePersist() {
      if (this.persistTimer) clearTimeout(this.persistTimer);
      this.persistTimer = setTimeout(() => {
        this.persistTimer = null;
        void saveState(this.state);
      }, 60);
    }
    async flushPersist() {
      if (this.persistTimer) {
        clearTimeout(this.persistTimer);
        this.persistTimer = null;
      }
      await saveState(this.state);
    }
    commit(updater, options = {}) {
      const { scope = "all", recordHistory = true, immediatePersist = false } = options;
      if (recordHistory) {
        this.past.push(structuredClone(this.state));
        if (this.past.length > MAX_HISTORY) this.past.shift();
        this.future = [];
      }
      const next = structuredClone(this.state);
      updater(next);
      next.updatedAt = Date.now();
      this.state = sanitizeState(next);
      if (immediatePersist) {
        if (this.persistTimer) {
          clearTimeout(this.persistTimer);
          this.persistTimer = null;
        }
        void saveState(this.state);
      } else {
        this.schedulePersist();
      }
      this.emit(scope);
      return this.state;
    }
    applyExternalState(raw, scope = "all", recordHistory = false) {
      if (recordHistory) {
        this.past.push(structuredClone(this.state));
        if (this.past.length > MAX_HISTORY) this.past.shift();
        this.future = [];
      }
      this.state = sanitizeState(raw);
      this.emit(scope);
      return this.state;
    }
    applyStylePack(packId) {
      const pack = STYLE_PACKS[packId];
      if (!pack) return this.state;
      return this.commit(
        (d) => {
          d.pack = packId;
          d.tokens = { ...d.tokens, ...pack.tokens };
        },
        { scope: "style", immediatePersist: true }
      );
    }
    undo() {
      const prev = this.past.pop();
      if (!prev) return false;
      this.future.push(structuredClone(this.state));
      this.state = sanitizeState(prev);
      this.state.updatedAt = Date.now();
      void saveState(this.state);
      this.emit("all");
      return true;
    }
    redo() {
      const next = this.future.pop();
      if (!next) return false;
      this.past.push(structuredClone(this.state));
      this.state = sanitizeState(next);
      this.state.updatedAt = Date.now();
      void saveState(this.state);
      this.emit("all");
      return true;
    }
    async saveSnapshotA(overrideState) {
      this.snapshotA = structuredClone(overrideState ?? this.state);
      try {
        await chrome.storage.local.set({ [STORAGE_KEYS.SNAPSHOT_A]: this.snapshotA });
      } catch {
      }
    }
    getSnapshotA() {
      return this.snapshotA;
    }
    matchRule(identity) {
      if (!identity.id) return null;
      const enabled = this.state.rules.filter((r) => r.enabled).sort((a, b) => b.priority - a.priority);
      for (const rule of enabled) {
        if (rule.matchType === "groups" && identity.isGroup) return rule;
        if (rule.matchType === "favorites" && identity.isFavorite) return rule;
        if (rule.matchType === "contains" && rule.pattern.trim()) {
          const hay = `${identity.displayName} ${identity.id}`.toLowerCase();
          if (hay.includes(rule.pattern.trim().toLowerCase())) return rule;
        }
        if (rule.matchType === "regex" && rule.pattern.trim()) {
          try {
            const re = new RegExp(rule.pattern.trim(), "i");
            if (re.test(identity.displayName) || re.test(identity.id)) return rule;
          } catch {
          }
        }
      }
      return null;
    }
    resolveEffective(identity, customState) {
      const st = customState ?? this.state;
      let tokens = { ...st.tokens };
      let chatMedia = { ...st.media.chat, slides: [...st.media.chat.slides] };
      const sidebarMedia = { ...st.media.sidebar, slides: [...st.media.sidebar.slides] };
      let chatFx = st.fx.mode;
      let activeSceneResolved = "manual";
      const sceneId = st.scenes.autoTimeOfDay ? resolveTimeOfDayScene() : st.scenes.activeScene;
      if (sceneId !== "manual" && SCENE_PRESETS[sceneId]) {
        const preset = SCENE_PRESETS[sceneId];
        tokens = { ...tokens, ...preset.tokens };
        activeSceneResolved = sceneId;
        if (st.scenes.autoTimeOfDay && st.fx.mode === "aurora") {
          chatFx = preset.defaultFx;
        }
      }
      const weatherFx = resolveWeatherFx(st.scenes.weatherSync);
      if (weatherFx) {
        chatFx = weatherFx;
      } else if (st.fx.autoMatchWallpaper || st.fx.autoRotateMinutes > 0) {
        const compat = getCompatibleFxForPalette(this.chameleonPalette);
        if (st.fx.autoMatchWallpaper && this.chameleonPalette) {
          chatFx = compat[this.autoRotateIdx % compat.length];
        } else if (st.fx.autoRotateMinutes > 0 && this.autoRotateIdx > 0) {
          chatFx = compat[this.autoRotateIdx % compat.length];
        }
      }
      const matchedRule = identity.id ? this.matchRuleFromState(st, identity) : null;
      if (matchedRule) {
        if (matchedRule.tokens) tokens = { ...tokens, ...matchedRule.tokens };
        if (matchedRule.media) chatMedia = { ...chatMedia, ...matchedRule.media };
        if (matchedRule.fxMode && matchedRule.fxMode !== "inherit") chatFx = matchedRule.fxMode;
      }
      const chatOv = identity.id ? st.chats[identity.id] : void 0;
      if (chatOv) {
        if (chatOv.tokens) tokens = { ...tokens, ...chatOv.tokens };
        if (chatOv.media) chatMedia = { ...chatMedia, ...chatOv.media };
        if (chatOv.fxMode && chatOv.fxMode !== "inherit") chatFx = chatOv.fxMode;
      }
      let chameleonActive = false;
      if (st.chameleon.enabled && this.chameleonPalette) {
        tokens = applyChameleonPalette(tokens, this.chameleonPalette, st.chameleon.strength);
        chameleonActive = true;
      }
      if (tokens.wcagAutoContrast) {
        tokens.incomingText = ensureReadableText(tokens.incomingText, tokens.incomingBg, 4.5);
        tokens.outgoingText = ensureReadableText(tokens.outgoingText, tokens.outgoingBg, 4.5);
      }
      const sidebarFx = st.fx.sidebarMode === "auto" ? chatFx : st.fx.sidebarMode;
      return {
        tokens,
        chatMedia,
        sidebarMedia,
        chatFx,
        sidebarFx,
        matchedRule,
        activeSceneResolved,
        chameleonActive
      };
    }
    matchRuleFromState(st, identity) {
      const enabled = st.rules.filter((r) => r.enabled).sort((a, b) => b.priority - a.priority);
      for (const rule of enabled) {
        if (rule.matchType === "groups" && identity.isGroup) return rule;
        if (rule.matchType === "favorites" && identity.isFavorite) return rule;
        if (rule.matchType === "contains" && rule.pattern.trim()) {
          const hay = `${identity.displayName} ${identity.id}`.toLowerCase();
          if (hay.includes(rule.pattern.trim().toLowerCase())) return rule;
        }
        if (rule.matchType === "regex" && rule.pattern.trim()) {
          try {
            if (new RegExp(rule.pattern.trim(), "i").test(identity.displayName) || new RegExp(rule.pattern.trim(), "i").test(identity.id)) {
              return rule;
            }
          } catch {
          }
        }
      }
      return null;
    }
  };
  var store = new StudioStore();

  // src/core/telemetry.ts
  async function collectTelemetry(fxStats) {
    const vStats = await vault.getStats();
    const budgetPct60Hz = Number((fxStats.avgFrameMs / 16.67 * 100).toFixed(1));
    let gpuLoadTier = "Idle";
    if (fxStats.active) {
      if (fxStats.avgFrameMs < 2.2) gpuLoadTier = "Light";
      else if (fxStats.avgFrameMs < 7.5) gpuLoadTier = "Moderate";
      else gpuLoadTier = "Heavy";
    }
    const perfMem = performance.memory;
    return {
      vault: vStats,
      canvasBufferBytes: fxStats.canvasBufferBytes,
      fxBackend: fxStats.backend,
      fxFrameMs: Number(fxStats.avgFrameMs.toFixed(2)),
      budgetPct60Hz,
      gpuLoadTier,
      jsHeapUsedBytes: perfMem ? perfMem.usedJSHeapSize : null,
      jsHeapLimitBytes: perfMem ? perfMem.jsHeapSizeLimit : null,
      chromiumNote: "Exact OS CPU%/GPU% is sandboxed in Chromium extensions. Press Shift+Esc in Chrome for process-level Task Manager totals.",
      timestamp: Date.now()
    };
  }

  // src/core/theme-compiler.ts
  var STYLE_ID = "wa-studio-compiled-css";
  function buildThemeCss(state, effective) {
    if (!state.enabled) return "";
    const t = effective.tokens;
    const pack = STYLE_PACKS[state.pack] ?? STYLE_PACKS["floating-glass"];
    const animScale = Math.max(0.25, Math.min(2, t.animationSpeed || 1));
    const navBg = hexToRgba(t.navBg, t.navAlpha);
    const headerBg = hexToRgba(t.headerBg, t.headerAlpha);
    const sidebarBg = hexToRgba(t.sidebarBg, t.sidebarAlpha);
    const composeBg = hexToRgba(t.composeBg, t.composeAlpha);
    const cardBg = hexToRgba(t.cardBg, t.cardAlpha);
    const msgInBg = hexToRgba(t.incomingBg, t.incomingAlpha);
    const msgOutBg = hexToRgba(t.outgoingBg, t.outgoingAlpha);
    const glassBorder = `rgba(255, 255, 255, ${t.glassBorderAlpha.toFixed(3)})`;
    const sheenAlpha = t.specularSheen.toFixed(3);
    const accentSoft = hexToRgba(t.accent, 0.24);
    const accentGlow = hexToRgba(t.accent, 0.42);
    const hasChatMedia = effective.chatMedia.mode !== "none";
    const navBackdrop = t.navBlur > 0 ? `blur(${t.navBlur}px) saturate(145%)` : "none";
    const headerBackdrop = t.headerBlur > 0 ? `blur(${t.headerBlur}px) saturate(145%)` : "none";
    const sidebarBackdrop = t.sidebarBlur > 0 ? `blur(${t.sidebarBlur}px) saturate(135%)` : "none";
    const composeBackdrop = t.composeBlur > 0 ? `blur(${t.composeBlur}px) saturate(155%)` : "none";
    const navBorderRight = t.navAlpha <= 0.01 && t.navBlur === 0 ? "0 none transparent" : `1px solid ${glassBorder}`;
    const packExtra = pack.cssFlavor === "terminal" ? `
        #main::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
          background: repeating-linear-gradient(
            to bottom,
            rgba(57, 255, 136, 0.025) 0px,
            rgba(57, 255, 136, 0.025) 1px,
            transparent 1px,
            transparent 3px
          );
        }
        #main .message-in > div,
        #main .message-out > div,
        #main [data-wa-studio-bubble="in"],
        #main [data-wa-studio-bubble="out"] {
          border: 1px solid rgba(57, 255, 136, 0.35) !important;
          box-shadow: 0 0 12px rgba(57, 255, 136, 0.08) !important;
        }
      ` : pack.cssFlavor === "pill" ? `
        #main .message-in > div, #main [data-wa-studio-bubble="in"] { border-bottom-left-radius: 6px !important; }
        #main .message-out > div, #main [data-wa-studio-bubble="out"] { border-bottom-right-radius: 6px !important; }
      ` : pack.cssFlavor === "editorial" ? `
        #main .selectable-text, #main .message-text {
          letter-spacing: 0.01em !important;
          line-height: 1.52 !important;
        }
      ` : pack.cssFlavor === "zen" ? `
        #side, #main {
          letter-spacing: -0.005em;
        }
        #main .message-in > div,
        #main .message-out > div,
        #main [data-wa-studio-bubble="in"],
        #main [data-wa-studio-bubble="out"] {
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.14) !important;
        }
      ` : "";
    const schemaVars = CONTROL_SCHEMA.map((c) => {
      const raw = t[c.key];
      if (c.type === "range" && c.unit === "px") return `    ${c.cssVar}: ${raw}px;`;
      if (c.type === "boolean") return `    ${c.cssVar}: ${raw ? 1 : 0};`;
      return `    ${c.cssVar}: ${raw};`;
    }).join("\n");
    return `
@layer wa-studio {
  :root {
${schemaVars}
    --wa-studio-accent-soft: ${accentSoft};
    --wa-studio-accent-glow: ${accentGlow};
    --wa-studio-sheen-x: 50%;
    --wa-studio-sheen-y: 50%;
    --wa-studio-font: ${t.fontFamily};
    --wa-studio-anim-ms: ${Math.round(280 / animScale)}ms;
    --wa-studio-glass-border: ${glassBorder};
    --wa-studio-msg-in-bg: ${msgInBg};
    --wa-studio-msg-out-bg: ${msgOutBg};
    --wa-studio-msg-in-fg: ${t.incomingText};
    --wa-studio-msg-out-fg: ${t.outgoingText};
  }

  /* Local WDS surface token overrides (never stomp global native modals/dialogs) */
  #app, #side, #main, #pane-side, [data-wa-studio-nav="1"], [data-wa-studio-clh="1"], [data-wa-studio-side-col="1"], [data-wa-studio-empty="1"], [data-wa-studio-promo="1"], [data-wa-studio-side-host="1"], [data-testid="intro-panel"] {
    --background-default: transparent !important;
    --background-default-hover: rgba(255, 255, 255, 0.06) !important;
    --panel-background: transparent !important;
    --panel-background-deep: transparent !important;
    --panel-header-background: transparent !important;
    --conversation-panel-background: transparent !important;
    --compose-panel-background: transparent !important;
    --rich-text-panel-background: transparent !important;
    --chat-background: transparent !important;
    --WDS-surface-default: transparent !important;
    --WDS-surface-default-RGB: 0, 0, 0 !important;
    --WDS-surface-default-alt: transparent !important;
    --WDS-surface-elevated-default: rgba(255, 255, 255, 0.05) !important;
    --WDS-surface-elevated-emphasized: transparent !important;
    --WDS-surface-emphasized: transparent !important;
    --WDS-components-surface-nav-bar: transparent !important;
    --WDS-systems-chat-background-wallpaper: transparent !important;
    --WDS-systems-chat-background-wallpaper-RGB: 0, 0, 0 !important;
    --WDS-systems-chat-surface-tray: transparent !important;
    --WDS-systems-chat-surface-composer: transparent !important;
    --WDS-systems-bubble-surface-incoming: ${msgInBg} !important;
    --WDS-systems-bubble-surface-outgoing: ${msgOutBg} !important;
    --WDS-systems-bubble-surface-overlay: rgba(8, 12, 18, 0.28) !important;
    --WDS-systems-bubble-outline: transparent !important;
    --WDS-background-default: transparent !important;
    --WDS-background-wash-plain: transparent !important;
    --WDS-background-wash-plain-RGB: 0, 0, 0 !important;
    --WDS-background-wash-inset: transparent !important;
    --WDS-background-wash-inset-RGB: 0, 0, 0 !important;
    --WDS-lines-divider: transparent !important;
    --WDS-lines-outline-deemphasized: transparent !important;
    --WDS-lines-outline-default: transparent !important;
    --navbar-background: transparent !important;
    --intro-background: transparent !important;
    --startup-background: transparent !important;
    --conversation-panel-border: transparent !important;
    --WDS-persistent-activity-indicator: ${t.accent} !important;
    --incoming-background: ${msgInBg} !important;
    --incoming-background-deemphasized: ${msgInBg} !important;
    --outgoing-background: ${msgOutBg} !important;
    --outgoing-background-deemphasized: ${msgOutBg} !important;
    --compose-input-background: transparent !important;
    --compose-input-border: transparent !important;
    --border-list: transparent !important;
    --border-panel: transparent !important;
    font-family: var(--wa-studio-font);
  }

  html, body, #app {
    background: #060910 !important;
  }

  [data-wa-studio-side-host="1"],
  [data-wa-studio-side-col="1"],
  #app .two {
    background: transparent !important;
    background-color: transparent !important;
  }

  /* Left Navigation Rail \u2014 WA Web 2026 renamed it data-testid="chatlist-header", so target structural tag strictly! */
  [data-wa-studio-nav="1"],
  header[data-testid="chatlist-header-rail"],
  [data-testid="navbar-rail"],
  [data-testid="chatlist-nav"],
  #app nav,
  [data-wa-role="nav-rail"] {
    --WDS-components-surface-nav-bar: transparent !important;
    --WDS-surface-emphasized: transparent !important;
    --navbar-background: transparent !important;
    --WDS-surface-default: transparent !important;
    --WDS-background-wash-plain: transparent !important;
    --WDS-background-wash-inset: transparent !important;
    background: ${navBg} !important;
    background-color: ${navBg} !important;
    background-image: none !important;
    backdrop-filter: ${navBackdrop} !important;
    -webkit-backdrop-filter: ${navBackdrop} !important;
    border-right: ${navBorderRight} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: background-color 240ms ease, backdrop-filter 240ms ease;
  }
  [data-wa-studio-nav="1"] > div,
  [data-wa-studio-nav="1"] > div > div,
  [data-wa-studio-nav="1"] > header,
  [data-wa-studio-nav="1"] > nav,
  [data-wa-studio-nav="1"] div:not([role="button"]):not([aria-selected="true"]):not([aria-pressed="true"]):not(.rail-ico) {
    --WDS-components-surface-nav-bar: transparent !important;
    --WDS-surface-emphasized: transparent !important;
    --navbar-background: transparent !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }
  /* Avoid double-painting nested header inside outer tagged nav rail wrapper */
  [data-wa-studio-nav="1"] header[data-testid="chatlist-header-rail"],
  [data-wa-studio-nav="1"] [data-testid="navbar-rail"],
  [data-wa-studio-nav="1"] [data-testid="chatlist-nav"] {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border-right: 0 none transparent !important;
  }

  /* Sidebar Container \u2014 NEVER force position/overflow overrides on inner WA children!
     isolation: isolate puts media (z:-2) and FX (z:-1) strictly behind EVERY child element. */
  #side, [data-testid="chatlist-panel"] {
    position: relative !important;
    isolation: isolate;
    background: ${sidebarBg} !important;
    background-color: ${sidebarBg} !important;
    backdrop-filter: ${sidebarBackdrop} !important;
    -webkit-backdrop-filter: ${sidebarBackdrop} !important;
    border-right: 1px solid ${glassBorder} !important;
    transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1),
                min-width 260ms cubic-bezier(0.22, 1, 0.36, 1),
                opacity 220ms ease,
                transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
                background-color 320ms ease;
  }

  /* "WhatsApp" Top Sidebar Header \u2014 lives OUTSIDE #side at y=0..64 in WA Web 2026! */
  [data-wa-studio-clh="1"],
  [data-testid="chat-list-header"],
  #side > header,
  #side header {
    background: ${headerBg} !important;
    background-color: ${headerBg} !important;
    backdrop-filter: ${headerBackdrop} !important;
    -webkit-backdrop-filter: ${headerBackdrop} !important;
    border-bottom: 1px solid ${glassBorder} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: background-color 240ms ease;
  }
  [data-wa-studio-clh="1"] header,
  [data-wa-studio-clh="1"] div:not([role="button"]):not([role="menu"]),
  [data-testid="chat-list-header"] div:not([role="button"]):not([role="menu"]),
  #side > header div:not([role="button"]):not([role="menu"]) {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  /* Keep inner chat list, search, filter pills row & promo wrappers transparent WITHOUT altering position/height/z-index! */
  #pane-side,
  [data-testid="chat-list"],
  [data-testid="chat_list_filters_row"],
  #side > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas):not(header),
  #side > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas):not(header) > div,
  #pane-side > div,
  [data-wa-studio-promo="1"],
  [data-wa-studio-promo="1"] > div,
  [data-wa-studio-promo="1"] > div > div {
    background-color: transparent !important;
    background-image: none !important;
  }

  /* Single clean frosted search capsule inside #side */
  #side div:has(> [contenteditable="true"]):not(#pane-side *):not(:has(div > [contenteditable="true"])),
  #side div:has(> input[type="text"]):not(:has(div > input[type="text"])) {
    background-color: rgba(255, 255, 255, 0.08) !important;
    border: 1px solid rgba(255, 255, 255, 0.10) !important;
    border-radius: 12px !important;
    box-shadow: none !important;
  }
  #side [role="textbox"],
  #side input[type="text"] {
    background-color: transparent !important;
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
    box-shadow: none !important;
  }

  /* Empty welcome home stage (when no chat is open) \u2014 blends seamlessly instead of flat #161717 */
  [data-wa-studio-empty="1"] {
    position: relative !important;
    isolation: isolate;
    overflow: hidden !important;
    background: ${hasChatMedia ? "transparent" : hexToRgba(t.incomingBg, 0.25)} !important;
    background-color: ${hasChatMedia ? "transparent" : hexToRgba(t.incomingBg, 0.25)} !important;
  }
  [data-wa-studio-empty="1"] > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas) {
    background-color: transparent !important;
  }

  /* Virtual-list safe wrappers: NEVER force position/height overrides on [role="listitem"] or [role="row"]!
     Keep outer & intermediate wrappers completely transparent and borderless so nested DOMs NEVER double-border. */
  #pane-side [role="listitem"]:has([data-testid="cell-frame-container"]),
  #pane-side [role="row"]:has([data-testid="cell-frame-container"]),
  #pane-side [role="listitem"] > div:has([data-testid="cell-frame-container"]),
  #pane-side [role="row"] > div:has([data-testid="cell-frame-container"]),
  #pane-side [role="listitem"]:has([role="row"]),
  #pane-side [aria-selected="true"]:has([data-testid="cell-frame-container"]),
  #pane-side [aria-selected="true"]:has([role="row"]),
  #pane-side [aria-selected="true"]:has([role="gridcell"]) {
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    margin: 0 !important;
  }

  /* Add gentle horizontal/vertical breathing room on virtualized outer row without breaking translateY() */
  #pane-side [role="listitem"]:has([data-testid="cell-frame-container"]),
  #pane-side [role="listitem"]:has([role="row"]):not(:has([data-testid="cell-frame-container"])),
  #pane-side [role="row"]:has([data-testid="cell-frame-container"]):not([role="listitem"] [role="row"]) {
    padding: 3px 8px !important;
    box-sizing: border-box !important;
  }

  /* Single leaf Floating Sidebar Chat Card \u2014 ONE clean border, ZERO fogged sheen when idle */
  #pane-side [data-testid="cell-frame-container"],
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])),
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="listitem"])),
  #pane-side .chat-row:not(:has([data-testid="cell-frame-container"])) {
    box-sizing: border-box !important;
    border-radius: var(--wa-studio-card-radius) !important;
    background-color: ${cardBg} !important;
    background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.045), transparent 55%) !important;
    border: 1px solid ${glassBorder} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
                background-color 220ms ease,
                border-color 220ms ease;
  }

  /* Margins only when card is NOT already padded by a virtualized outer row wrapper */
  #pane-side > [data-testid="cell-frame-container"],
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])),
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])):not([role="listitem"] [role="row"]),
  #pane-side > .chat-row {
    margin: 3px 8px !important;
    width: calc(100% - 16px) !important;
  }

  /* Nested cell-frame-container (or row without cell-frame-container) inside a padded virtual row fills slot cleanly */
  #pane-side [role="listitem"] [data-testid="cell-frame-container"],
  #pane-side [role="row"] [data-testid="cell-frame-container"],
  #pane-side [role="listitem"] [role="row"]:not(:has([data-testid="cell-frame-container"])) {
    margin: 0 !important;
    width: 100% !important;
  }

  /* Single-border cleanup: kill nested inner borders/shadows/outlines/backgrounds */
  #pane-side [data-testid="cell-frame-container"] > div,
  #pane-side [data-testid="cell-frame-container"] > div > div,
  #pane-side [data-testid="cell-frame-container"] > div > div > div,
  #pane-side [role="gridcell"],
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])) > div,
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])) > div > div,
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])) > div,
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])) > div > div,
  #pane-side .chat-row > div {
    background: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
  }

  #pane-side [data-testid="cell-frame-container"]:hover,
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])):hover,
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="listitem"])):hover,
  #pane-side .chat-row:not(:has([data-testid="cell-frame-container"])):hover {
    border-color: ${accentGlow} !important;
    background-image: radial-gradient(
      200px circle at var(--wa-studio-card-x, 50%) var(--wa-studio-card-y, 50%),
      rgba(255, 255, 255, ${(t.specularSheen * 0.65).toFixed(3)}),
      transparent 68%
    ), linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent 55%) !important;
    transform: translateX(2px);
  }

  #pane-side [aria-selected="true"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])):not(:has([role="gridcell"])),
  #pane-side [aria-selected="true"] [data-testid="cell-frame-container"],
  #pane-side .selected:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])),
  #pane-side .selected [data-testid="cell-frame-container"],
  #pane-side [data-active="true"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])) {
    border-color: ${t.accent} !important;
    background-color: ${hexToRgba(t.accent, 0.16)} !important;
    box-shadow: 0 0 0 1px ${hexToRgba(t.accent, 0.18)}, 0 6px 18px rgba(0, 0, 0, 0.18) !important;
  }

  /* Main Conversation Stage */
  #main, [data-testid="conversation-panel-wrapper"] {
    position: relative !important;
    overflow: hidden !important;
    background: ${hasChatMedia ? "transparent" : hexToRgba(t.incomingBg, 0.35)} !important;
    background-color: ${hasChatMedia ? "transparent" : hexToRgba(t.incomingBg, 0.35)} !important;
    isolation: isolate;
  }

  /* Keep #side header & #main header crisp and non-wrapping without disturbing child layout */
  #main > header,
  [data-testid="conversation-header"],
  #main header {
    background: ${headerBg} !important;
    background-color: ${headerBg} !important;
    backdrop-filter: ${headerBackdrop} !important;
    -webkit-backdrop-filter: ${headerBackdrop} !important;
    border-bottom: 1px solid ${glassBorder} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: background-color 240ms ease;
  }
  #main > header div:not([role="button"]):not([role="menu"]),
  [data-testid="conversation-header"] div:not([role="button"]):not([role="menu"]) {
    background-color: transparent !important;
    background-image: none !important;
  }

  #main > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas):not(header):not(footer),
  #main [data-testid="conversation-panel-file-drop-surface"],
  #main [data-testid="conversation-panel-body"],
  #main [data-testid="conversation-panel-messages"],
  #main [role="application"],
  #main .copyable-area,
  #main [data-scroll-area="messages"],
  #main [data-wa-studio-backdrop="1"] {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  /* Strip WhatsApp's native tile doodle overlay (including newer WDS nesting & runtime-tagged layers) */
  #main [data-testid="conversation-background-default_chat_wallpaper"],
  #main [data-testid*="chat-background"],
  #main [data-asset-chat-background-dark],
  #main [data-asset-chat-background-light],
  #main [data-asset-chat-background],
  #main [data-testid="chat-background"],
  #main [data-wa-studio-doodle="1"],
  #main div[style*="chat-background"],
  #main [data-testid="conversation-panel-body"] > div[style*="background-image"],
  #main [data-testid="conversation-panel-body"] > div > div[style*="background-image"],
  #main [data-testid="conversation-panel-messages"] > div[style*="background-image"],
  #main .copyable-area > div[style*="background-image"],
  #main > div[style*="background-image"] {
    opacity: 0 !important;
    background-image: none !important;
    background-color: transparent !important;
    -webkit-mask-image: none !important;
    mask-image: none !important;
  }

  /* Message Bubbles \u2014 structural tagger ([data-wa-studio-bubble]) + classic CSS fallback!
     overflow: visible guarantees scroll-locked snow/petal caps above bubbles are NEVER clipped. */
  #main .message-in,
  #main .message-out,
  #main [data-msg-dir="in"],
  #main [data-msg-dir="out"],
  #main [data-wa-studio-msg="in"],
  #main [data-wa-studio-msg="out"] {
    margin-top: ${t.msgSpacing}px !important;
    margin-bottom: ${t.msgSpacing}px !important;
    position: relative !important;
    overflow: visible !important;
  }
  #main [data-wa-studio-msg-wrap="1"],
  #main [role="row"]:has([data-wa-studio-bubble]),
  #main [role="row"]:has(.message-in),
  #main [role="row"]:has(.message-out) {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    overflow: visible !important;
  }

  #main [data-wa-studio-bubble="in"],
  #main .message-in > div:not(:has([data-wa-studio-bubble])),
  #main [data-msg-dir="in"] > div:not(:has([data-wa-studio-bubble])) {
    background-color: ${msgInBg} !important;
    background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.055), transparent 48%) !important;
    color: ${t.incomingText} !important;
    border-radius: var(--wa-studio-bubble-radius) !important;
    border: 1px solid ${glassBorder} !important;
    backdrop-filter: blur(12px) saturate(135%) !important;
    -webkit-backdrop-filter: blur(12px) saturate(135%) !important;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16) !important;
    outline: 0 none transparent !important;
    font-family: var(--wa-studio-font) !important;
    font-size: var(--wa-studio-font-size) !important;
    position: relative !important;
    overflow: visible !important;
    transition: background-color 320ms ease, color 280ms ease, border-color 260ms ease, border-radius 220ms ease;
  }

  #main [data-wa-studio-bubble="out"],
  #main .message-out > div:not(:has([data-wa-studio-bubble])),
  #main [data-msg-dir="out"] > div:not(:has([data-wa-studio-bubble])) {
    background-color: ${msgOutBg} !important;
    background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.07), transparent 48%) !important;
    color: ${t.outgoingText} !important;
    border-radius: var(--wa-studio-bubble-radius) !important;
    border: 1px solid ${hexToRgba(t.accent, Math.min(0.45, t.glassBorderAlpha + 0.12))} !important;
    backdrop-filter: blur(12px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(12px) saturate(140%) !important;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.18) !important;
    outline: 0 none transparent !important;
    font-family: var(--wa-studio-font) !important;
    font-size: var(--wa-studio-font-size) !important;
    position: relative !important;
    overflow: visible !important;
    transition: background-color 320ms ease, color 280ms ease, border-color 260ms ease, border-radius 220ms ease;
  }

  /* Hide WhatsApp's sharp SVG bubble tails so glass rounded corners look crisp */
  #main [data-testid="tail-out"],
  #main [data-testid="tail-in"],
  #main [data-icon="tail-out"],
  #main [data-icon="tail-in"] {
    opacity: 0 !important;
  }

  /* Kill inner bubble shadow/border artifacts without touching quoted-message accent bars */
  #main [data-wa-studio-bubble] > div:not([data-testid="quoted-message"]):not(.quoted-mention):not(.wa-studio-cap),
  #main .message-in > div > div:not([data-wa-studio-bubble]):not([data-testid="quoted-message"]),
  #main .message-out > div > div:not([data-wa-studio-bubble]):not([data-testid="quoted-message"]) {
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    background-color: transparent !important;
  }

  #main [data-wa-studio-bubble="in"] .selectable-text,
  #main [data-wa-studio-bubble="in"] .message-text,
  #main .message-in .selectable-text,
  #main .message-in .message-text {
    color: ${t.incomingText} !important;
    font-size: var(--wa-studio-font-size) !important;
  }

  #main [data-wa-studio-bubble="out"] .selectable-text,
  #main [data-wa-studio-bubble="out"] .message-text,
  #main .message-out .selectable-text,
  #main .message-out .message-text {
    color: ${t.outgoingText} !important;
    font-size: var(--wa-studio-font-size) !important;
  }

  /* Compose Footer & Floating Pill \u2014 guaranteed ZERO double borders */
  #main > footer,
  [data-testid="compose-box"],
  #main footer {
    box-sizing: border-box !important;
    position: relative !important;
    z-index: 6 !important;
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    padding: 8px 14px 12px !important;
  }

  #main [data-wa-studio-compose-pill="1"],
  #main footer > div:not(.wa-studio-fx-frame):not(.wa-studio-cap):not(:has([data-wa-studio-compose-pill])) {
    box-sizing: border-box !important;
    background: ${composeBg} !important;
    background-color: ${composeBg} !important;
    backdrop-filter: ${composeBackdrop} !important;
    -webkit-backdrop-filter: ${composeBackdrop} !important;
    border-radius: var(--wa-studio-compose-radius) !important;
    border: 1px solid ${glassBorder} !important;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28) !important;
    outline: 0 none transparent !important;
    position: relative !important;
    isolation: isolate;
    overflow: visible !important;
    transition: background-color 320ms ease, border-color 220ms ease, box-shadow 220ms ease;
  }
  #main footer > div:has([data-wa-studio-compose-pill]),
  #main footer [data-testid="compose-box"],
  #main footer [data-testid="compose-box"] > div,
  #main footer .copyable-area {
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
  }

  #main [data-wa-studio-compose-pill="1"] > :not(.wa-studio-fx-frame):not(.wa-studio-cap),
  #main footer > div:not(:has([data-wa-studio-compose-pill])) > :not(.wa-studio-fx-frame):not(.wa-studio-cap) {
    position: relative;
    z-index: 2;
  }

  #main [data-wa-studio-compose-pill="1"]:focus-within,
  #main footer > div:not(:has([data-wa-studio-compose-pill])):focus-within {
    border-color: ${hexToRgba(t.accent, 0.62)} !important;
    box-shadow: 0 0 0 2px ${hexToRgba(t.accent, 0.16)}, 0 10px 30px rgba(0, 0, 0, 0.30) !important;
  }

  /* Strip ALL nested borders/outlines inside compose capsule (excluding WA Studio FX frame, its descendants & caps!) */
  #main [data-wa-studio-compose-pill="1"] > div:not(.wa-studio-fx-frame):not(.wa-studio-cap),
  #main [data-wa-studio-compose-pill="1"] > div:not(.wa-studio-fx-frame):not(.wa-studio-cap) div,
  #main footer > div:not(:has([data-wa-studio-compose-pill])) > div:not(.wa-studio-fx-frame):not(.wa-studio-cap),
  #main footer > div:not(:has([data-wa-studio-compose-pill])) > div:not(.wa-studio-fx-frame):not(.wa-studio-cap) div,
  #main footer [contenteditable="true"],
  #main footer [data-testid="conversation-compose-box-input"],
  #main footer input,
  #main footer textarea {
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    color: ${t.incomingText} !important;
    font-family: var(--wa-studio-font) !important;
  }

  /* Unread badge subtle glow */
  ${state.ux.showUnreadGlow ? `
  #pane-side [data-testid="icon-unread-count"],
  #pane-side .unread-badge {
    background: ${t.accent} !important;
    color: #061014 !important;
    box-shadow: 0 0 12px ${accentGlow} !important;
  }` : ""}

  /* Media Compositor Layers \u2014 ALWAYS behind FX (z:-1) and ALL WA UI (z:auto/0+) inside isolation: isolate */
  .wa-studio-media-layer {
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    overflow: hidden;
  }

  .wa-studio-media-stage {
    position: absolute;
    inset: -6%;
    width: 112%;
    height: 112%;
    transform-origin: center center;
    will-change: transform;
  }

  .wa-studio-media-img,
  .wa-studio-media-video,
  .wa-studio-media-overscan {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
    transform-origin: center center;
    user-select: none;
    pointer-events: none;
  }

  .wa-studio-media-overscan {
    filter: blur(28px) saturate(130%) brightness(0.75);
    transform: scale(1.16);
    opacity: 0.92;
  }

  .wa-studio-media-dim {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
  }

  /* FX Canvas Layer \u2014 strictly behind ALL WA UI (z:-1) inside isolation: isolate */
  .wa-studio-fx-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    pointer-events: none;
  }
  .wa-studio-fx-canvas[data-fx-mode="rain-glass"] {
    backdrop-filter: blur(3px) saturate(112%);
    -webkit-backdrop-filter: blur(3px) saturate(112%);
  }

  /* Sleek thin dark-glass scrollbars */
  #pane-side::-webkit-scrollbar,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar,
  #main [data-scroll-area="messages"]::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  #pane-side::-webkit-scrollbar-track,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar-track,
  #main [data-scroll-area="messages"]::-webkit-scrollbar-track {
    background: transparent;
  }
  #pane-side::-webkit-scrollbar-thumb,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar-thumb,
  #main [data-scroll-area="messages"]::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.18);
    border-radius: 999px;
  }
  #pane-side::-webkit-scrollbar-thumb:hover,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar-thumb:hover,
  #main [data-scroll-area="messages"]::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.34);
  }

  /* Scroll-locked Resting Caps (inside bubbles / cards / compose pill -> 0px scroll drift, ZERO border/outline!) */
  .wa-studio-cap,
  .wa-studio-cap > *,
  .wa-studio-cap svg {
    position: absolute;
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
    box-shadow: none !important;
    background: transparent !important;
    background-color: transparent !important;
  }
  .wa-studio-cap {
    left: 6%;
    right: 6%;
    top: -8px;
    height: 14px;
    pointer-events: none;
    z-index: 5;
    overflow: visible;
  }

  .wa-studio-cap svg {
    position: relative;
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.25));
  }

  .wa-studio-cap-compose {
    left: 2%;
    right: 2%;
    top: -10px;
    height: 16px;
  }

  /* Animated Compose-Bar Interior Atmosphere Frames (clipped inside rounded capsule corners!) */
  .wa-studio-fx-frame {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
    opacity: var(--wa-studio-fx-frame-opacity, 0.92);
    transition: opacity 320ms ease;
  }
  .wa-studio-fx-frame > div,
  .wa-studio-fx-frame svg,
  .wa-studio-fx-frame canvas {
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
  }
  .wa-studio-proc-canvas {
    position: absolute;
    top: 0;
    height: 100%;
    width: 220px;
    max-width: 42%;
    pointer-events: none;
  }
  .wa-studio-proc-l { left: 0; }
  .wa-studio-proc-r { right: 0; transform: scaleX(-1); }

  @keyframes waStudioMicroBubble {
    0% { transform: translateY(0) scale(0.7); opacity: 0; }
    25% { opacity: 0.72; }
    100% { transform: translateY(-16px) scale(1.1); opacity: 0; }
  }
  .wa-studio-bubble-dot {
    position: absolute;
    bottom: 2px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.55);
    background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.75), rgba(255,255,255,0.08));
    animation: waStudioMicroBubble 3.2s ease-in infinite;
    pointer-events: none;
  }
  .wa-studio-fx-frame svg {
    position: absolute;
    pointer-events: none;
    display: block;
  }

  /* 1. SNOW \u2014 Crystalline hoarfrost corner dendrites + sparkling ice dust + soft frosted bevel */
  .wa-studio-frame-snow {
    box-shadow: inset 0 1px 0 rgba(232, 244, 255, 0.34), inset 0 0 18px rgba(190, 224, 255, 0.14);
  }
  .wa-studio-frost-edge-l,
  .wa-studio-frost-edge-r {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 34%;
    max-width: 240px;
    pointer-events: none;
  }
  .wa-studio-frost-edge-l {
    left: 0;
    background:
      radial-gradient(ellipse at 0% 10%, rgba(232, 244, 255, 0.24), transparent 62%),
      radial-gradient(ellipse at 0% 92%, rgba(206, 232, 255, 0.20), transparent 58%);
    backdrop-filter: blur(2.2px) saturate(110%);
    -webkit-backdrop-filter: blur(2.2px) saturate(110%);
    mask-image: linear-gradient(to right, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
    -webkit-mask-image: linear-gradient(to right, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
  }
  .wa-studio-frost-edge-r {
    right: 0;
    background:
      radial-gradient(ellipse at 100% 12%, rgba(232, 244, 255, 0.24), transparent 62%),
      radial-gradient(ellipse at 100% 90%, rgba(206, 232, 255, 0.20), transparent 58%);
    backdrop-filter: blur(2.2px) saturate(110%);
    -webkit-backdrop-filter: blur(2.2px) saturate(110%);
    mask-image: linear-gradient(to left, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
    -webkit-mask-image: linear-gradient(to left, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
  }
  @keyframes waStudioFrostSparkle {
    0%, 100% { opacity: 0.48; }
    50% { opacity: 0.95; }
  }
  .wa-studio-frost-svg {
    top: 0;
    height: 100%;
    width: 170px;
    animation: waStudioFrostSparkle 5.2s ease-in-out infinite;
  }
  .wa-studio-frost-svg-l { left: 0; }
  .wa-studio-frost-svg-r { right: 0; transform: scaleX(-1); animation-delay: 2.1s; }

  /* 2. RAIN & 3. RAIN-GLASS \u2014 Misty condensation corners + blurred sloshing bottom water pool! */
  @keyframes waStudioSloshA {
    0% { transform: translateX(0%); }
    50% { transform: translateX(-25%); }
    100% { transform: translateX(-50%); }
  }
  @keyframes waStudioSloshB {
    0% { transform: translateX(-50%); }
    50% { transform: translateX(-22%); }
    100% { transform: translateX(0%); }
  }
  @keyframes waStudioSloshKick {
    0% { transform: translateY(0) scaleY(1); }
    28% { transform: translateY(-4px) scaleY(1.38); }
    62% { transform: translateY(2px) scaleY(0.86); }
    100% { transform: translateY(0) scaleY(1); }
  }
  .wa-studio-frame-rain {
    box-shadow: inset 0 1px 0 rgba(186, 230, 253, 0.25), inset 0 -10px 20px rgba(56, 189, 248, 0.14);
  }
  .wa-studio-frame-rain-glass {
    box-shadow: inset 0 1px 0 rgba(219, 234, 254, 0.34), inset 0 0 22px rgba(148, 197, 255, 0.18);
  }
  .wa-studio-condense-l,
  .wa-studio-condense-r {
    position: absolute;
    inset: 0;
    width: 30%;
    max-width: 210px;
    pointer-events: none;
    backdrop-filter: blur(3.5px) brightness(1.06);
    -webkit-backdrop-filter: blur(3.5px) brightness(1.06);
  }
  .wa-studio-condense-l {
    left: 0;
    background: radial-gradient(ellipse at 0% 50%, rgba(186, 230, 253, 0.18), transparent 72%);
    mask-image: linear-gradient(to right, #000 0%, transparent 100%);
    -webkit-mask-image: linear-gradient(to right, #000 0%, transparent 100%);
  }
  .wa-studio-condense-r {
    right: 0;
    left: auto;
    background: radial-gradient(ellipse at 100% 50%, rgba(186, 230, 253, 0.18), transparent 72%);
    mask-image: linear-gradient(to left, #000 0%, transparent 100%);
    -webkit-mask-image: linear-gradient(to left, #000 0%, transparent 100%);
  }
  .wa-studio-water-pool {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--wa-studio-water-h, 15px);
    overflow: hidden;
    backdrop-filter: blur(3px) saturate(140%);
    -webkit-backdrop-filter: blur(3px) saturate(140%);
    background: linear-gradient(to top, var(--wa-studio-fx-water-deep, rgba(30, 120, 195, 0.28)), var(--wa-studio-fx-water-top, rgba(186, 230, 253, 0.08)));
    transform-origin: bottom center;
    box-shadow: inset 0 1px 0 rgba(236, 248, 255, 0.32);
  }
  .wa-studio-water-pool.kick {
    animation: waStudioSloshKick 720ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .wa-studio-wave {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 200%;
    height: 18px;
  }
  .wa-studio-wave-a { animation: waStudioSloshA 5.8s linear infinite; opacity: 0.78; }
  .wa-studio-wave-b { animation: waStudioSloshB 8.2s linear infinite; opacity: 0.50; }
  .wa-studio-glass-glint {
    position: absolute;
    inset: 0;
    background: linear-gradient(118deg, transparent 22%, rgba(224,242,254,0.12) 28%, transparent 34%, transparent 66%, rgba(224,242,254,0.09) 72%, transparent 78%);
  }

  /* 4. SAKURA \u2014 Blush corner glow + delicate cherry blossom branch sprigs + tucked petals */
  .wa-studio-frame-sakura {
    box-shadow: inset 0 1px 0 rgba(255, 214, 231, 0.34), inset 0 0 22px rgba(255, 168, 204, 0.14);
    background:
      radial-gradient(ellipse at 0% 85%, rgba(255, 179, 210, 0.18), transparent 44%),
      radial-gradient(ellipse at 100% 18%, rgba(255, 198, 224, 0.20), transparent 42%);
  }
  .wa-studio-sprig-l { left: 0; bottom: 0; height: 100%; width: 140px; }
  .wa-studio-sprig-r { right: 0; top: 0; height: 100%; width: 150px; }

  /* 5. AUTUMN \u2014 Warm amber/crimson corner wash + delicate maple/twig silhouettes */
  .wa-studio-frame-autumn {
    box-shadow: inset 0 1px 0 rgba(251, 191, 36, 0.28), inset 0 0 22px rgba(234, 88, 12, 0.15);
    background:
      radial-gradient(ellipse at 0% 88%, rgba(249, 115, 22, 0.20), transparent 45%),
      radial-gradient(ellipse at 100% 20%, rgba(220, 38, 38, 0.16), transparent 42%);
  }

  /* 6. FIREFLIES \u2014 Twilight emerald/gold glow + pulsing corner orbs */
  @keyframes waStudioFireflyOrb {
    0%, 100% { transform: scale(0.8); opacity: 0.28; }
    50% { transform: scale(1.22); opacity: 0.92; }
  }
  .wa-studio-frame-fireflies {
    box-shadow: inset 0 0 24px rgba(253, 230, 138, 0.11), inset 0 1px 0 rgba(167, 243, 208, 0.20);
    background:
      radial-gradient(ellipse at 0% 50%, rgba(20, 83, 45, 0.24), transparent 45%),
      radial-gradient(ellipse at 100% 50%, rgba(253, 224, 71, 0.12), transparent 45%);
  }
  .wa-studio-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(1px);
    animation: waStudioFireflyOrb 3.4s ease-in-out infinite;
  }

  /* 7. AURORA \u2014 Shifting boreal prism edge wash around inner glass bevel */
  @keyframes waStudioAuroraEdge {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .wa-studio-frame-aurora {
    box-shadow: inset 0 1px 0 var(--wa-studio-fx-accent-soft, rgba(94, 234, 212, 0.42)), inset 0 -1px 0 var(--wa-studio-fx-sec-soft, rgba(129, 140, 248, 0.32));
    background: linear-gradient(100deg, var(--wa-studio-fx-accent-soft, rgba(45, 212, 191, 0.22)), transparent 26%, transparent 70%, var(--wa-studio-fx-sec-soft, rgba(129, 140, 248, 0.26)), rgba(244, 114, 182, 0.16));
    background-size: 220% 100%;
    animation: waStudioAuroraEdge 9s ease-in-out infinite;
  }

  /* 8. BOKEH \u2014 Soft out-of-focus pastel/amber light leak orbs tucked inside corners */
  @keyframes waStudioBokehDrift {
    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.42; }
    50% { transform: translate(8px, -4px) scale(1.12); opacity: 0.68; }
  }
  .wa-studio-frame-bokeh {
    box-shadow: inset 0 1px 0 rgba(255, 244, 214, 0.24);
  }
  .wa-studio-bokeh-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(10px);
    animation: waStudioBokehDrift 7.5s ease-in-out infinite;
  }

  /* Animated rare bubble micro-physics (Snow roof-slide, Rain drips, Sakura/Autumn shed, Firefly/Aurora/Bokeh sparks!) */
  @keyframes waStudioDripFall {
    0% { transform: translateY(0) scaleY(0.8); opacity: 0.9; }
    22% { transform: translateY(4px) scaleY(1.25); opacity: 0.92; }
    100% { transform: translateY(56px) scaleY(0.95); opacity: 0; }
  }
  @keyframes waStudioSnowSlide {
    0% { transform: translate(0, 0) scale(1, 0.85); opacity: 0.95; }
    28% { transform: translate(7px, 8px) scale(0.92, 1.05); opacity: 0.95; }
    68% { transform: translate(14px, 34px) scale(0.75, 0.85); opacity: 0.72; }
    100% { transform: translate(19px, 60px) scale(0.4, 0.4); opacity: 0; }
  }
  @keyframes waStudioSnowPuff {
    0% { transform: translate(0, 0) scale(0.8); opacity: 0.9; }
    100% { transform: translate(var(--dx, 14px), 44px) scale(0.25); opacity: 0; }
  }
  @keyframes waStudioPetalShed {
    0% { transform: translate(0, 0) rotate(0deg); opacity: 0.95; }
    35% { transform: translate(16px, 18px) rotate(68deg); opacity: 0.9; }
    70% { transform: translate(-8px, 38px) rotate(145deg); opacity: 0.72; }
    100% { transform: translate(14px, 64px) rotate(220deg); opacity: 0; }
  }
  @keyframes waStudioLeafShed {
    0% { transform: translate(0, 0) rotate(-10deg); opacity: 0.95; }
    33% { transform: translate(-15px, 20px) rotate(42deg); opacity: 0.92; }
    66% { transform: translate(12px, 42px) rotate(-32deg); opacity: 0.78; }
    100% { transform: translate(-6px, 68px) rotate(24deg); opacity: 0; }
  }
  @keyframes waStudioSparkRise {
    0% { transform: translate(0, 0) scale(0.4); opacity: 0; }
    24% { transform: translate(4px, -10px) scale(1.1); opacity: 0.95; }
    100% { transform: translate(-8px, -46px) scale(0.35); opacity: 0; }
  }
  .wa-studio-drip {
    position: absolute;
    bottom: -4px;
    width: 4.5px;
    height: 7.5px;
    border-radius: 50% 50% 60% 60%;
    pointer-events: none;
    z-index: 6;
    animation: waStudioDripFall 1.15s cubic-bezier(0.32, 0, 0.72, 0.45) forwards;
  }
  .wa-studio-drip-rain { background: radial-gradient(circle at 35% 30%, #f0f9ff, #7dd3fc 70%, rgba(14,165,233,0.4)); }
  .wa-studio-drip-snow { background: radial-gradient(circle at 35% 30%, #ffffff, #dbeafe 80%); }
  .wa-studio-snow-clump {
    position: absolute;
    top: -4px;
    width: 12px;
    height: 6px;
    border-radius: 6px 6px 4px 4px;
    background: linear-gradient(to bottom, #ffffff, #dbeafe);
    box-shadow: 0 2px 6px rgba(219, 234, 254, 0.55);
    pointer-events: none;
    z-index: 6;
    animation: waStudioSnowSlide 1.35s cubic-bezier(0.36, 0, 0.72, 0.55) forwards;
  }
  .wa-studio-snow-puff {
    position: absolute;
    top: 2px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: rgba(241, 248, 255, 0.92);
    pointer-events: none;
    z-index: 6;
    animation: waStudioSnowPuff 1.2s ease-out forwards;
  }
  .wa-studio-shed-petal {
    position: absolute;
    top: -4px;
    width: 8px;
    height: 6px;
    border-radius: 65% 20% 65% 35%;
    background: linear-gradient(135deg, #fff0f6, #ffadd0);
    pointer-events: none;
    z-index: 6;
    animation: waStudioPetalShed 2.2s ease-in-out forwards;
  }
  .wa-studio-shed-leaf {
    position: absolute;
    top: -4px;
    width: 9px;
    height: 7px;
    border-radius: 75% 15% 75% 15%;
    background: linear-gradient(135deg, #fbbf24, #dc2626);
    pointer-events: none;
    z-index: 6;
    animation: waStudioLeafShed 2.4s ease-in-out forwards;
  }
  .wa-studio-shed-spark {
    position: absolute;
    top: 2px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 6;
    animation: waStudioSparkRise 1.75s ease-out forwards;
  }
  .wa-studio-spark-firefly { background: radial-gradient(circle, #fef08a, rgba(253, 224, 71, 0)); box-shadow: 0 0 8px #fde047; }
  .wa-studio-spark-aurora { background: radial-gradient(circle, #e0f2fe, #5eead4 45%, rgba(129,140,248,0)); border-radius: 2px; transform: rotate(45deg); }
  .wa-studio-spark-bokeh { width: 12px; height: 12px; background: radial-gradient(circle, rgba(254,240,138,0.65), rgba(255,255,255,0)); filter: blur(1.5px); }

  /* Micro-Delight Animations */
  @keyframes waStudioChatEnter {
    from { opacity: 0.25; transform: translateY(10px) scale(0.992); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes waStudioSendPulse {
    0% { box-shadow: 0 0 0 0 ${accentGlow}, 0 8px 28px rgba(0,0,0,0.28); }
    50% { box-shadow: 0 0 0 10px rgba(56,217,169,0), 0 0 28px ${accentGlow}; }
    100% { box-shadow: 0 0 0 0 rgba(56,217,169,0), 0 8px 28px rgba(0,0,0,0.28); }
  }
  @keyframes waStudioTypingWave {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.55; }
    30% { transform: translateY(-4px); opacity: 1; }
  }
  @keyframes waStudioMsgPop {
    0% { opacity: 0; transform: translateY(8px) scale(0.96); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  ${state.fx.chatEnterAnim ? `
  .wa-studio-chat-enter #main [data-testid="conversation-panel-messages"],
  .wa-studio-chat-enter #main [data-scroll-area="messages"] {
    animation: waStudioChatEnter var(--wa-studio-anim-ms) cubic-bezier(0.22, 1, 0.36, 1) both;
  }` : ""}
  .wa-studio-send-pulse {
    animation: waStudioSendPulse 520ms cubic-bezier(0.22, 1, 0.36, 1) !important;
  }
  .wa-studio-msg-pop {
    animation: waStudioMsgPop 260ms cubic-bezier(0.22, 1, 0.36, 1) both !important;
  }
  ${state.fx.typingWave ? `
  [data-testid="typing-indicator"],
  #main header [data-status="typing"],
  .wa-studio-typing-wave {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: ${t.accent} !important;
  }
  .wa-studio-typing-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: ${t.accent};
    display: inline-block;
    animation: waStudioTypingWave 1.15s infinite ease-in-out;
  }
  .wa-studio-typing-dot:nth-child(2) { animation-delay: 0.14s; }
  .wa-studio-typing-dot:nth-child(3) { animation-delay: 0.28s; }` : ""}

  /* Zen Focus Mode \u2014 collapses sidebar AND its parent column/grid track so #main fills 100% with zero black void! */
  html.wa-studio-focus #side,
  html.wa-studio-focus [data-testid="chatlist-panel"],
  html.wa-studio-focus [data-wa-studio-side-col="1"] {
    display: none !important;
    width: 0 !important;
    min-width: 0 !important;
    max-width: 0 !important;
    flex: 0 0 0 !important;
    opacity: 0 !important;
    padding: 0 !important;
    margin: 0 !important;
    border: 0 none transparent !important;
    overflow: hidden !important;
    pointer-events: none !important;
  }
  html.wa-studio-focus [data-wa-studio-grid="1"] {
    grid-template-columns: minmax(60px, auto) 1fr !important;
  }
  html.wa-studio-focus [data-wa-studio-grid="1"]:not(:has([data-wa-studio-nav="1"])) {
    grid-template-columns: 1fr !important;
  }
  html.wa-studio-focus #main,
  html.wa-studio-focus [data-wa-studio-empty="1"] {
    flex: 1 1 auto !important;
    max-width: 100% !important;
  }

  /* Privacy Blur Mode \u2014 blurs names, avatars & previews until hovered */
  html.wa-studio-privacy #pane-side [data-testid="cell-frame-title"],
  html.wa-studio-privacy #pane-side .chat-title,
  html.wa-studio-privacy #pane-side .chat-preview,
  html.wa-studio-privacy #pane-side [data-testid="last-msg-status"],
  html.wa-studio-privacy #pane-side img,
  html.wa-studio-privacy #main header span[title],
  html.wa-studio-privacy #main header [data-testid="conversation-info-header-chat-title"],
  html.wa-studio-privacy #main header span[dir="auto"],
  html.wa-studio-privacy #main header h2,
  html.wa-studio-privacy #main header img,
  html.wa-studio-privacy #main [data-testid="author"],
  html.wa-studio-privacy #main [data-testid="quoted-mention"],
  html.wa-studio-privacy #main [data-testid="quoted-message"] span[dir="auto"],
  html.wa-studio-privacy #main .selectable-text,
  html.wa-studio-privacy #main .message-text {
    filter: blur(7px) !important;
    transition: filter 160ms ease !important;
  }
  html.wa-studio-privacy #pane-side [data-testid="cell-frame-container"]:hover *,
  html.wa-studio-privacy #pane-side [role="listitem"]:hover *,
  html.wa-studio-privacy #pane-side [role="row"]:hover *,
  html.wa-studio-privacy #pane-side .chat-row:hover *,
  html.wa-studio-privacy #main header:hover *,
  html.wa-studio-privacy #main [data-wa-studio-bubble]:hover *,
  html.wa-studio-privacy #main [data-wa-studio-msg]:hover *,
  html.wa-studio-privacy #main .message-in:hover *,
  html.wa-studio-privacy #main .message-out:hover *,
  html.wa-studio-privacy #main [data-msg-dir]:hover * {
    filter: none !important;
  }

  ${packExtra}
}
`;
  }
  var ThemeCompiler = class {
    styleEl = null;
    lastCss = "";
    apply(state, effective) {
      document.documentElement.classList.toggle("wa-studio-enabled", state.enabled);
      document.documentElement.classList.toggle("wa-studio-focus", state.enabled && state.ux.focusMode);
      document.documentElement.classList.toggle("wa-studio-privacy", state.enabled && state.ux.privacyBlur);
      document.documentElement.dataset.waStudioPack = state.pack;
      const css = buildThemeCss(state, effective);
      if (css === this.lastCss && this.styleEl?.isConnected) return;
      this.lastCss = css;
      if (!this.styleEl) {
        this.styleEl = document.createElement("style");
        this.styleEl.id = STYLE_ID;
        this.styleEl.dataset.waStudio = "true";
      }
      this.styleEl.textContent = css;
      if (!this.styleEl.isConnected) {
        (document.head || document.documentElement).appendChild(this.styleEl);
      }
    }
    // Unbeatable inline !important safety sync for real live WA Web 2026 bubbles (beats unlayered WA !important rules too!)
    syncInlineBubbleStyles(tokens, enabled) {
      const bubbles = document.querySelectorAll('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"]');
      if (!enabled) {
        bubbles.forEach((node) => {
          const el = node;
          for (const p of ["background-color", "border-radius", "border", "backdrop-filter", "-webkit-backdrop-filter", "overflow"]) {
            el.style.removeProperty(p);
          }
        });
        return;
      }
      const inBg = hexToRgba(tokens.incomingBg, tokens.incomingAlpha);
      const outBg = hexToRgba(tokens.outgoingBg, tokens.outgoingAlpha);
      const inBorder = `1px solid rgba(255, 255, 255, ${tokens.glassBorderAlpha.toFixed(3)})`;
      const outBorder = `1px solid ${hexToRgba(tokens.accent, Math.min(0.45, tokens.glassBorderAlpha + 0.12))}`;
      const rad = `${tokens.bubbleRadius}px`;
      bubbles.forEach((node) => {
        const el = node;
        const isOut = el.getAttribute("data-wa-studio-bubble") === "out";
        el.style.setProperty("background-color", isOut ? outBg : inBg, "important");
        el.style.setProperty("border-radius", rad, "important");
        el.style.setProperty("border", isOut ? outBorder : inBorder, "important");
        el.style.setProperty("backdrop-filter", isOut ? "blur(12px) saturate(140%)" : "blur(12px) saturate(135%)", "important");
        el.style.setProperty("-webkit-backdrop-filter", isOut ? "blur(12px) saturate(140%)" : "blur(12px) saturate(135%)", "important");
        el.style.setProperty("overflow", "visible", "important");
      });
    }
    updateSheenCoords(xPercent, yPercent) {
      document.documentElement.style.setProperty("--wa-studio-sheen-x", `${xPercent.toFixed(1)}%`);
      document.documentElement.style.setProperty("--wa-studio-sheen-y", `${yPercent.toFixed(1)}%`);
    }
    triggerChatEnter() {
      const html = document.documentElement;
      html.classList.remove("wa-studio-chat-enter");
      void html.offsetWidth;
      html.classList.add("wa-studio-chat-enter");
      setTimeout(() => html.classList.remove("wa-studio-chat-enter"), 500);
    }
    triggerSendPulse() {
      const pill = document.querySelector('[data-wa-studio-compose-pill="1"]') || document.querySelector("#main footer > div");
      if (!pill) return;
      pill.classList.remove("wa-studio-send-pulse");
      void pill.offsetWidth;
      pill.classList.add("wa-studio-send-pulse");
      setTimeout(() => pill.classList.remove("wa-studio-send-pulse"), 560);
    }
    dispose() {
      this.styleEl?.remove();
      this.styleEl = null;
      this.lastCss = "";
      document.documentElement.classList.remove("wa-studio-enabled", "wa-studio-focus", "wa-studio-privacy", "wa-studio-chat-enter");
    }
  };
  var themeCompiler = new ThemeCompiler();

  // src/core/ui-overlay.ts
  var UiOverlayManager = class {
    cb;
    styleEl = null;
    toastEl = null;
    toastTimer = null;
    paletteEl = null;
    paletteInput = null;
    paletteList = null;
    paletteFiltered = [];
    paletteSelected = 0;
    inspectActive = false;
    inspectBanner = null;
    inspectHoverBox = null;
    popoverEl = null;
    highlightLayer = null;
    safeBanner = null;
    dropOverlay = null;
    activeDropSurface = null;
    compareEl = null;
    compareSplit = 50;
    constructor(cb) {
      this.cb = cb;
      this.injectStyles();
      this.bindGlobalEvents();
    }
    injectStyles() {
      if (this.styleEl?.isConnected) return;
      const s = document.createElement("style");
      s.id = "wa-studio-overlay-css";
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
    toast(msg, ms = 2400) {
      if (!this.toastEl) {
        this.toastEl = document.createElement("div");
        this.toastEl.className = "was-toast";
        document.documentElement.appendChild(this.toastEl);
      }
      this.toastEl.textContent = msg;
      this.toastEl.classList.add("show");
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => this.toastEl?.classList.remove("show"), ms);
    }
    // ---- Ctrl+K Command Palette ----
    openPalette() {
      if (this.paletteEl) {
        this.paletteInput?.focus();
        return;
      }
      const backdrop = document.createElement("div");
      backdrop.className = "was-palette-backdrop";
      backdrop.dataset.waStudioPalette = "true";
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this.closePalette();
      });
      const box = document.createElement("div");
      box.className = "was-palette";
      const input = document.createElement("input");
      input.className = "was-palette-input";
      input.type = "text";
      input.placeholder = "Search WA Studio commands\u2026 (Pack, FX, Blur, Focus, Compare, Undo)";
      const list = document.createElement("div");
      list.className = "was-palette-list";
      box.appendChild(input);
      box.appendChild(list);
      backdrop.appendChild(box);
      document.documentElement.appendChild(backdrop);
      this.paletteEl = backdrop;
      this.paletteInput = input;
      this.paletteList = list;
      this.paletteSelected = 0;
      input.addEventListener("input", () => this.renderPaletteList(input.value));
      input.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          this.closePalette();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          this.paletteSelected = Math.min(this.paletteFiltered.length - 1, this.paletteSelected + 1);
          this.renderPaletteList(input.value, false);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          this.paletteSelected = Math.max(0, this.paletteSelected - 1);
          this.renderPaletteList(input.value, false);
        } else if (e.key === "Enter" && this.paletteFiltered[this.paletteSelected]) {
          e.preventDefault();
          const cmd = this.paletteFiltered[this.paletteSelected];
          this.closePalette();
          cmd.run();
        }
      });
      this.renderPaletteList("");
      setTimeout(() => input.focus(), 10);
    }
    renderPaletteList(query, resetIdx = true) {
      if (!this.paletteList) return;
      const q = query.trim().toLowerCase();
      const all = this.cb.getCommands();
      this.paletteFiltered = !q ? all : all.filter((c) => {
        const hay = `${c.title} ${c.category} ${c.keywords}`.toLowerCase();
        return q.split(/\s+/).every((tok) => hay.includes(tok));
      });
      if (resetIdx) this.paletteSelected = 0;
      this.paletteList.innerHTML = "";
      if (!this.paletteFiltered.length) {
        const empty = document.createElement("div");
        empty.className = "was-palette-item";
        empty.textContent = "No matching commands.";
        this.paletteList.appendChild(empty);
        return;
      }
      this.paletteFiltered.forEach((cmd, idx) => {
        const row = document.createElement("div");
        row.className = `was-palette-item${idx === this.paletteSelected ? " active" : ""}`;
        row.dataset.cmdId = cmd.id;
        const title = document.createElement("span");
        title.textContent = cmd.title;
        const cat = document.createElement("span");
        cat.className = "was-palette-cat";
        cat.textContent = cmd.category;
        row.appendChild(title);
        row.appendChild(cat);
        row.addEventListener("click", () => {
          this.closePalette();
          cmd.run();
        });
        this.paletteList.appendChild(row);
      });
    }
    closePalette() {
      this.paletteEl?.remove();
      this.paletteEl = null;
      this.paletteInput = null;
      this.paletteList = null;
    }
    isPaletteOpen() {
      return Boolean(this.paletteEl?.isConnected);
    }
    // ---- Direct-Manipulation "Point & Paint" Inspector ----
    toggleInspector(force) {
      const next = force !== void 0 ? force : !this.inspectActive;
      this.inspectActive = next;
      if (next) {
        if (!this.inspectBanner) {
          const b = document.createElement("div");
          b.className = "was-inspect-banner";
          b.innerHTML = "<span>\u{1F3A8} Point &amp; Paint active \u2014 click any bubble, header, rail, or compose bar</span>";
          const done = document.createElement("button");
          done.className = "was-popover-btn";
          done.textContent = "Done";
          done.onclick = () => this.toggleInspector(false);
          b.appendChild(done);
          document.documentElement.appendChild(b);
          this.inspectBanner = b;
        }
        if (!this.inspectHoverBox) {
          const hb = document.createElement("div");
          hb.className = "was-inspect-box";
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
    closePopover() {
      this.popoverEl?.remove();
      this.popoverEl = null;
    }
    openSurfacePopover(target) {
      this.closePopover();
      const st = this.cb.getState();
      let label = "Surface";
      let bgKey = "cardBg";
      let alphaKey = "cardAlpha";
      let blurKey = null;
      if (target.closest("#main footer")) {
        label = "Compose Capsule";
        bgKey = "composeBg";
        alphaKey = "composeAlpha";
        blurKey = "composeBlur";
      } else if (target.closest('#main [data-wa-studio-bubble="out"], #main [data-wa-studio-msg="out"], #main .message-out, [data-msg-dir="out"]')) {
        label = "Outgoing Bubble";
        bgKey = "outgoingBg";
        alphaKey = "outgoingAlpha";
      } else if (target.closest('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-msg="in"], #main .message-in, [data-msg-dir="in"]')) {
        label = "Incoming Bubble";
        bgKey = "incomingBg";
        alphaKey = "incomingAlpha";
      } else if (target.closest("#main > header, #main header")) {
        label = "Chat Header";
        bgKey = "headerBg";
        alphaKey = "headerAlpha";
        blurKey = "headerBlur";
      } else if (target.closest('[data-wa-studio-nav="1"], header[data-testid="chatlist-header-rail"], [data-testid="navbar-rail"], [data-testid="chatlist-nav"], #app nav')) {
        label = "Left Nav Rail";
        bgKey = "navBg";
        alphaKey = "navAlpha";
        blurKey = "navBlur";
      } else if (target.closest('[data-wa-studio-clh="1"], #side > header, #side header')) {
        label = "Sidebar Header";
        bgKey = "headerBg";
        alphaKey = "headerAlpha";
        blurKey = "headerBlur";
      } else if (target.closest("#side")) {
        label = "Sidebar Card";
        bgKey = "cardBg";
        alphaKey = "cardAlpha";
      }
      const rect = target.getBoundingClientRect();
      const pop = document.createElement("div");
      pop.className = "was-popover";
      pop.dataset.waStudioPopover = "true";
      pop.style.left = `${Math.max(12, Math.min(window.innerWidth - 270, rect.left + 12))}px`;
      pop.style.top = `${Math.max(12, Math.min(window.innerHeight - 210, rect.top + rect.height + 8))}px`;
      const hd = document.createElement("div");
      hd.className = "was-popover-hd";
      hd.innerHTML = `<span>${label}</span>`;
      const close = document.createElement("button");
      close.className = "was-popover-btn";
      close.textContent = "\xD7";
      close.onclick = () => this.closePopover();
      hd.appendChild(close);
      pop.appendChild(hd);
      const rowColor = document.createElement("div");
      rowColor.className = "was-popover-row";
      rowColor.innerHTML = "<span>Tint</span>";
      const colorInput = document.createElement("input");
      colorInput.type = "color";
      colorInput.value = String(st.tokens[bgKey]);
      colorInput.oninput = () => this.cb.onTokenPatch({ [bgKey]: colorInput.value });
      rowColor.appendChild(colorInput);
      pop.appendChild(rowColor);
      const rowAlpha = document.createElement("div");
      rowAlpha.className = "was-popover-row";
      const alphaLbl = document.createElement("span");
      alphaLbl.textContent = `Opacity ${Math.round(Number(st.tokens[alphaKey]) * 100)}%`;
      const alphaInput = document.createElement("input");
      alphaInput.type = "range";
      alphaInput.min = "0";
      alphaInput.max = "1";
      alphaInput.step = "0.02";
      alphaInput.value = String(st.tokens[alphaKey]);
      alphaInput.oninput = () => {
        const v = Number(alphaInput.value);
        alphaLbl.textContent = `Opacity ${Math.round(v * 100)}%`;
        this.cb.onTokenPatch({ [alphaKey]: v });
      };
      rowAlpha.appendChild(alphaLbl);
      rowAlpha.appendChild(alphaInput);
      pop.appendChild(rowAlpha);
      if (blurKey) {
        const rowBlur = document.createElement("div");
        rowBlur.className = "was-popover-row";
        const blurLbl = document.createElement("span");
        blurLbl.textContent = `Blur ${st.tokens[blurKey]}px`;
        const blurInput = document.createElement("input");
        blurInput.type = "range";
        blurInput.min = "0";
        blurInput.max = "40";
        blurInput.step = "1";
        blurInput.value = String(st.tokens[blurKey]);
        blurInput.oninput = () => {
          const v = Number(blurInput.value);
          blurLbl.textContent = `Blur ${v}px`;
          this.cb.onTokenPatch({ [blurKey]: v });
        };
        rowBlur.appendChild(blurLbl);
        rowBlur.appendChild(blurInput);
        pop.appendChild(rowBlur);
      }
      const pinBtn = document.createElement("button");
      pinBtn.className = "was-popover-btn";
      pinBtn.style.width = "100%";
      pinBtn.textContent = "Pin selector override";
      pinBtn.onclick = () => {
        const sel = buildRobustSelector(target);
        this.cb.onSelectorOverride(label.toLowerCase().replace(/\s+/g, "_"), sel);
        this.toast(`Pinned selector: ${sel}`);
      };
      pop.appendChild(pinBtn);
      document.documentElement.appendChild(pop);
      this.popoverEl = pop;
    }
    // ---- Visual Region Highlighter & Safe Mode Banner ----
    showRegionHighlights(report, durationMs = 0) {
      this.hideRegionHighlights();
      const layer = document.createElement("div");
      layer.className = "was-highlight-layer";
      layer.dataset.waStudioHighlights = "true";
      for (const r of report.regions) {
        if (!r.matched || !r.selector) continue;
        const el = document.querySelector(r.selector);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 12 || rect.height < 12) continue;
        const box = document.createElement("div");
        box.className = "was-hl-box";
        box.style.left = `${rect.left}px`;
        box.style.top = `${rect.top}px`;
        box.style.width = `${rect.width}px`;
        box.style.height = `${rect.height}px`;
        const lbl = document.createElement("span");
        lbl.className = "was-hl-lbl";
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
    hideRegionHighlights() {
      this.highlightLayer?.remove();
      this.highlightLayer = null;
    }
    syncSafeModeBanner(report) {
      if (!report.safeMode) {
        this.safeBanner?.remove();
        this.safeBanner = null;
        return;
      }
      if (this.safeBanner?.isConnected) return;
      const b = document.createElement("div");
      b.className = "was-safe-banner";
      b.dataset.waStudioSafeMode = "true";
      b.innerHTML = `<strong>WA Studio Safe Mode</strong><br/>Selector confidence dropped to ${Math.round(report.criticalConfidence * 100)}%. WhatsApp Web DOM may have changed.`;
      const actions = document.createElement("div");
      actions.className = "was-safe-actions";
      const recal = document.createElement("button");
      recal.className = "was-popover-btn";
      recal.textContent = "Recalibrate";
      recal.onclick = () => this.cb.onRecalibrate();
      const dismiss = document.createElement("button");
      dismiss.className = "was-popover-btn";
      dismiss.textContent = "Dismiss";
      dismiss.onclick = () => {
        b.remove();
        this.safeBanner = null;
      };
      actions.appendChild(recal);
      actions.appendChild(dismiss);
      b.appendChild(actions);
      document.documentElement.appendChild(b);
      this.safeBanner = b;
    }
    // ---- A/B Split-Screen Theme Compare Curtain ----
    openCompare(splitPct = 50) {
      this.closeCompare();
      this.compareSplit = Math.max(5, Math.min(95, splitPct));
      const live = this.cb.getState();
      const snapA = this.cb.getSnapshotA() || {
        ...live,
        pack: live.pack === "floating-glass" ? "imessage-pill" : "floating-glass",
        tokens: {
          ...live.tokens,
          ...STYLE_PACKS[live.pack === "floating-glass" ? "imessage-pill" : "floating-glass"].tokens
        }
      };
      const root = document.createElement("div");
      root.className = "was-compare-root";
      root.dataset.waStudioCompare = "true";
      const left = document.createElement("div");
      left.className = "was-compare-left";
      left.style.clipPath = `inset(0 ${100 - this.compareSplit}% 0 0)`;
      left.style.background = `linear-gradient(135deg, ${hexToRgba(snapA.tokens.navBg, 0.88)}, ${hexToRgba(snapA.tokens.incomingBg, 0.82)})`;
      const railA = document.createElement("div");
      railA.style.background = hexToRgba(snapA.tokens.navBg, snapA.tokens.navAlpha);
      railA.style.borderRight = `1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha})`;
      const sideA = document.createElement("div");
      sideA.style.background = hexToRgba(snapA.tokens.sidebarBg, snapA.tokens.sidebarAlpha);
      sideA.style.borderRight = `1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha})`;
      sideA.style.padding = "56px 10px 16px";
      sideA.innerHTML = `<div style="font-weight:700;color:#fff;font-size:12px;margin-bottom:12px;opacity:.85;">Snapshot A Preview</div>` + ["Alice", "Design Group", "Bob"].map((n) => `
        <div style="margin-bottom:8px;padding:10px 12px;border-radius:${snapA.tokens.cardRadius}px;background:${hexToRgba(snapA.tokens.cardBg, snapA.tokens.cardAlpha)};border:1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha});color:#eef4ff;font-size:12px;">
          ${n}
        </div>`).join("");
      const mainA = document.createElement("div");
      mainA.style.position = "relative";
      mainA.style.padding = "72px 24px";
      mainA.style.display = "flex";
      mainA.style.flexDirection = "column";
      mainA.style.gap = "10px";
      mainA.innerHTML = `
      <div style="align-self:flex-start;padding:10px 14px;border-radius:${snapA.tokens.bubbleRadius}px;background:${hexToRgba(snapA.tokens.incomingBg, snapA.tokens.incomingAlpha)};color:${snapA.tokens.incomingText};border:1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha});font-family:${snapA.tokens.fontFamily};max-width:65%;">
        Snapshot A bubble preview \xB7 ${FX_LABELS[snapA.fx.mode]}
      </div>
      <div style="align-self:flex-end;padding:10px 14px;border-radius:${snapA.tokens.bubbleRadius}px;background:${hexToRgba(snapA.tokens.outgoingBg, snapA.tokens.outgoingAlpha)};color:${snapA.tokens.outgoingText};border:1px solid ${hexToRgba(snapA.tokens.accent, 0.5)};font-family:${snapA.tokens.fontFamily};max-width:65%;">
        Accent ${snapA.tokens.accent} \xB7 Radius ${snapA.tokens.bubbleRadius}px
      </div>
      <div style="position:absolute;bottom:14px;left:18px;right:18px;padding:12px 16px;border-radius:${snapA.tokens.composeRadius}px;background:${hexToRgba(snapA.tokens.composeBg, snapA.tokens.composeAlpha)};border:1px solid rgba(255,255,255,${snapA.tokens.glassBorderAlpha});color:#94a3b8;font-size:12.5px;">
        Snapshot A compose capsule
      </div>
    `;
      left.appendChild(railA);
      left.appendChild(sideA);
      left.appendChild(mainA);
      const handle = document.createElement("div");
      handle.className = "was-compare-handle";
      handle.style.left = `${this.compareSplit}%`;
      handle.innerHTML = '<div class="was-compare-knob">\u2194</div>';
      const pillA = document.createElement("div");
      pillA.className = "was-compare-pill";
      pillA.style.left = "14px";
      pillA.textContent = `A \xB7 ${STYLE_PACKS[snapA.pack]?.name || snapA.pack}`;
      const pillB = document.createElement("div");
      pillB.className = "was-compare-pill";
      pillB.style.right = "14px";
      pillB.innerHTML = `<span>B \xB7 ${STYLE_PACKS[live.pack]?.name || live.pack} (Live)</span>`;
      const closeBtn = document.createElement("button");
      closeBtn.className = "was-popover-btn";
      closeBtn.textContent = "Close";
      closeBtn.onclick = () => this.closeCompare();
      pillB.appendChild(closeBtn);
      let dragging = false;
      handle.addEventListener("pointerdown", (e) => {
        dragging = true;
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        this.setCompareSplit(e.clientX / Math.max(1, window.innerWidth) * 100);
      });
      handle.addEventListener("pointerup", () => {
        dragging = false;
      });
      root.appendChild(left);
      root.appendChild(handle);
      root.appendChild(pillA);
      root.appendChild(pillB);
      document.documentElement.appendChild(root);
      this.compareEl = root;
    }
    setCompareSplit(pct) {
      this.compareSplit = Math.max(5, Math.min(95, pct));
      if (!this.compareEl) return;
      const left = this.compareEl.querySelector(".was-compare-left");
      const handle = this.compareEl.querySelector(".was-compare-handle");
      if (left) left.style.clipPath = `inset(0 ${100 - this.compareSplit}% 0 0)`;
      if (handle) handle.style.left = `${this.compareSplit}%`;
    }
    closeCompare() {
      this.compareEl?.remove();
      this.compareEl = null;
    }
    isCompareOpen() {
      return Boolean(this.compareEl?.isConnected);
    }
    // ---- Drag-and-Drop Media Zones ----
    showDropZones(active) {
      if (!this.dropOverlay) {
        const ov = document.createElement("div");
        ov.className = "was-drop-overlay";
        ov.innerHTML = `
        <div class="was-drop-zone" data-zone="sidebar">
          <div>Sidebar Wallpaper</div>
          <div class="was-drop-sub">1 file = static \xB7 multiple = slideshow</div>
        </div>
        <div class="was-drop-zone" data-zone="chat">
          <div>Chat Wallpaper / Video</div>
          <div class="was-drop-sub">1 file = wallpaper/video \xB7 multiple = slideshow</div>
        </div>
      `;
        document.documentElement.appendChild(ov);
        this.dropOverlay = ov;
      }
      this.activeDropSurface = active;
      this.dropOverlay.querySelectorAll(".was-drop-zone").forEach((z) => {
        z.classList.toggle("active", z.getAttribute("data-zone") === active);
      });
    }
    hideDropZones() {
      this.dropOverlay?.remove();
      this.dropOverlay = null;
      this.activeDropSurface = null;
    }
    // ---- Global Event Wiring ----
    bindGlobalEvents() {
      document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (this.isPaletteOpen()) this.closePalette();
          else this.openPalette();
        } else if (e.key === "Escape") {
          if (this.isPaletteOpen()) this.closePalette();
          else if (this.inspectActive) this.toggleInspector(false);
          else if (this.isCompareOpen()) this.closeCompare();
        }
      }, true);
      document.addEventListener("mousemove", (e) => {
        if (!this.inspectActive || !this.inspectHoverBox) return;
        const el = document.elementFromPoint(e.clientX, e.clientY);
        if (!el || el.closest(".was-popover, .was-inspect-banner")) return;
        const target = el.closest('[data-wa-studio-compose-pill="1"], #main footer > div, #main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"], #main .message-in > div, #main .message-out > div, #main > header, [data-wa-studio-clh="1"], #side > header, [data-wa-studio-nav="1"], header[data-testid="chatlist-header-rail"], [data-testid="chatlist-nav"], #pane-side [data-testid="cell-frame-container"], #pane-side [role="listitem"], #pane-side [role="row"], #pane-side .chat-row') || el;
        const r = target.getBoundingClientRect();
        this.inspectHoverBox.style.left = `${r.left}px`;
        this.inspectHoverBox.style.top = `${r.top}px`;
        this.inspectHoverBox.style.width = `${r.width}px`;
        this.inspectHoverBox.style.height = `${r.height}px`;
      }, true);
      document.addEventListener("click", (e) => {
        if (!this.inspectActive) return;
        const el = e.target;
        if (!el || el.closest(".was-popover, .was-inspect-banner")) return;
        e.preventDefault();
        e.stopPropagation();
        const target = el.closest('#main footer, #main [data-wa-studio-msg="in"], #main [data-wa-studio-msg="out"], #main .message-in, #main .message-out, #main [data-msg-dir], #main > header, [data-wa-studio-clh="1"], #side > header, [data-wa-studio-nav="1"], header[data-testid="chatlist-header-rail"], [data-testid="chatlist-nav"], #pane-side [data-testid="cell-frame-container"], #pane-side [role="listitem"], #pane-side [role="row"], #pane-side .chat-row, #side') || el;
        this.openSurfacePopover(target);
      }, true);
      let dragDepth = 0;
      document.addEventListener("dragenter", (e) => {
        const types = Array.from(e.dataTransfer?.types || []);
        if (!types.includes("Files")) return;
        dragDepth++;
        const zone = e.target?.closest("#side") ? "sidebar" : "chat";
        this.showDropZones(zone);
      });
      document.addEventListener("dragover", (e) => {
        const types = Array.from(e.dataTransfer?.types || []);
        if (!types.includes("Files")) return;
        e.preventDefault();
        const zone = e.clientX < window.innerWidth * 0.34 ? "sidebar" : "chat";
        this.showDropZones(zone);
      });
      document.addEventListener("dragleave", () => {
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) this.hideDropZones();
      });
      document.addEventListener("drop", (e) => {
        const target = e.target;
        const surface = target?.closest("#side") ? "sidebar" : target?.closest("#main") ? "chat" : this.activeDropSurface || "chat";
        const dt = e.dataTransfer;
        if (!dt) return;
        const items = Array.from(dt.items || []);
        const hasEntries = items.some((it) => typeof it.webkitGetAsEntry === "function");
        const fallbackFiles = Array.from(dt.files || []).filter(
          (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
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
          const mediaFiles = collected.filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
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
        highlightsCount: this.highlightLayer?.querySelectorAll(".was-hl-box").length || 0,
        safeModeBannerOpen: Boolean(this.safeBanner?.isConnected)
      };
    }
  };
  async function collectFilesFromDrop(dt) {
    const out = [];
    const readEntry = async (entry) => {
      if (!entry) return;
      if (entry.isFile) {
        await new Promise((resolve) => {
          entry.file((f) => {
            out.push(f);
            resolve();
          }, () => resolve());
        });
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        const batch = async () => new Promise((resolve) => reader.readEntries(resolve, () => resolve([])));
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
      const fn = item.webkitGetAsEntry;
      if (typeof fn === "function") {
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
  async function ingestDroppedFiles(files) {
    const results = [];
    for (const file of files) {
      const kind = file.type.startsWith("video/") ? "video" : "image";
      const meta = await vault.storeBlob(file, { name: file.name || `${kind}-${Date.now()}`, kind });
      results.push({ id: meta.id, kind, name: meta.name });
    }
    return results;
  }

  // src/content.ts
  var currentChat = { id: "", kind: "none", displayName: "", isGroup: false, isFavorite: false };
  var lastChatId = "";
  var tabVisible = document.visibilityState === "visible" && document.hasFocus();
  var forcedHidden = null;
  var sheenRaf = 0;
  var autoRotateTimer = null;
  var lastAutoRotateMs = 0;
  var pendingPointer = { x: 0.5, y: 0.5, clientX: 0, clientY: 0, target: null };
  var lastRenderReport = null;
  var sidebarHostObs = null;
  var lastSidebarHostMode = "exact";
  var lastBubbleTagCount = 0;
  function isVisible() {
    if (forcedHidden !== null) return !forcedHidden;
    return tabVisible;
  }
  var media = new MediaCompositor(
    (palette) => {
      store.setChameleonPalette(palette);
      const st = store.getState();
      if (st.chameleon.enabled || st.fx.autoMatchWallpaper) {
        renderAll(st.fx.autoMatchWallpaper ? "all" : "style");
      }
    },
    (blob) => {
      fxEngine.setBackdropBlob(blob);
    }
  );
  var overlay = new UiOverlayManager({
    getState: () => store.getState(),
    getSnapshotA: () => store.getSnapshotA(),
    getCommands: () => buildCommands(),
    onTokenPatch: (patch) => {
      store.commit((d) => {
        d.tokens = { ...d.tokens, ...patch };
        if (d.scenes.activeScene !== "manual" || d.scenes.autoTimeOfDay) {
          d.scenes.activeScene = "manual";
          d.scenes.autoTimeOfDay = false;
        }
      }, { scope: "style" });
    },
    onSelectorOverride: (regionKey, selector) => {
      store.commit((d) => {
        d.selectorOverrides[regionKey] = selector;
      }, { scope: "all", immediatePersist: true });
      selectors.setOverrides(store.getState().selectorOverrides);
    },
    onDropMedia: async (surface, files) => {
      const items = await ingestDroppedFiles(files);
      if (!items.length) return;
      const chatId = surface === "chat" ? resolveChatIdentityFromMain().id : "";
      const applyPatch = (patch, desc) => {
        store.commit((d) => {
          if (surface === "chat" && chatId) {
            const prev = d.chats[chatId] || { updatedAt: Date.now() };
            d.chats[chatId] = {
              ...prev,
              label: currentChat.displayName || prev.label,
              media: { ...prev.media || {}, ...patch },
              updatedAt: Date.now()
            };
          } else {
            d.media[surface] = { ...d.media[surface], ...patch };
          }
        }, { scope: "media", immediatePersist: true });
        overlay.toast(desc);
      };
      if (items.length === 1) {
        const item = items[0];
        if (item.kind === "video") {
          applyPatch(
            { mode: "video", videoId: item.id },
            chatId ? `Applied video to ${currentChat.displayName || chatId}` : `Applied video to ${surface}`
          );
        } else {
          applyPatch(
            { mode: "image", mediaId: item.id },
            chatId ? `Applied wallpaper to ${currentChat.displayName || chatId}` : `Applied wallpaper to ${surface}`
          );
        }
      } else {
        const ids = items.filter((i) => i.kind === "image").map((i) => i.id);
        applyPatch(
          { mode: "slideshow", slides: ids },
          chatId ? `Started ${ids.length}-slide slideshow for ${currentChat.displayName || chatId}` : `Started ${ids.length}-slide ${surface} slideshow`
        );
      }
    },
    onRecalibrate: () => {
      const report = selectors.probe();
      lastRenderReport = report;
      overlay.showRegionHighlights(report, 4500);
      overlay.syncSafeModeBanner(report);
      overlay.toast(`Selector scan: ${Math.round(report.overallConfidence * 100)}% overall`);
    }
  });
  function buildCommands() {
    const cmds = [
      { id: "toggle-enabled", title: store.getState().enabled ? "Disable WA Studio" : "Enable WA Studio", category: "Core", keywords: "master power on off", run: () => {
        store.commit((d) => {
          d.enabled = !d.enabled;
        }, { immediatePersist: true });
      } },
      { id: "toggle-focus", title: "Toggle Zen Focus Mode (collapse sidebar)", category: "UX", keywords: "zen focus sidebar hide collapse", run: () => {
        store.commit((d) => {
          d.ux.focusMode = !d.ux.focusMode;
        }, { scope: "ux", immediatePersist: true });
      } },
      { id: "toggle-privacy", title: "Toggle Privacy Blur Mode", category: "UX", keywords: "privacy blur hide names avatars", run: () => {
        store.commit((d) => {
          d.ux.privacyBlur = !d.ux.privacyBlur;
        }, { scope: "ux", immediatePersist: true });
      } },
      { id: "toggle-chameleon", title: "Toggle Chameleon Auto-Palette", category: "Style", keywords: "chameleon wallpaper color auto", run: () => {
        store.commit((d) => {
          d.chameleon.enabled = !d.chameleon.enabled;
        }, { scope: "style", immediatePersist: true });
      } },
      { id: "toggle-auto-weather", title: "Match Weather FX to Wallpaper", category: "FX", keywords: "auto weather wallpaper match smart mood", run: () => {
        store.commit((d) => {
          d.fx.autoMatchWallpaper = !d.fx.autoMatchWallpaper;
        }, { scope: "fx", immediatePersist: true });
        overlay.toast(`Auto-match Weather: ${store.getState().fx.autoMatchWallpaper ? "ON" : "OFF"}`);
      } },
      { id: "next-mood-fx", title: "Next Compatible Mood FX", category: "FX", keywords: "rotate mood weather next change", run: () => {
        const next = store.stepAutoRotateFx();
        renderAll("fx");
        overlay.toast(`Mood FX: ${FX_LABELS[next]}`);
      } },
      { id: "open-inspector", title: "Point & Paint Inspector", category: "Studio", keywords: "inspect click style popover", run: () => {
        overlay.toggleInspector(true);
      } },
      { id: "save-snapshot-a", title: "Capture Snapshot A (for Compare)", category: "Compare", keywords: "snapshot compare save a/b", run: () => {
        void store.saveSnapshotA();
        overlay.toast("Captured Snapshot A");
      } },
      { id: "toggle-compare", title: "Toggle A/B Split-Screen Compare", category: "Compare", keywords: "compare split curtain diff a/b", run: () => {
        if (overlay.isCompareOpen()) overlay.closeCompare();
        else overlay.openCompare(50);
      } },
      { id: "highlight-regions", title: "Highlight Detected WA Regions", category: "Debug", keywords: "selector region highlight safe mode", run: () => {
        const r = selectors.probe();
        overlay.showRegionHighlights(r, 4e3);
        overlay.toast(`Confidence: ${Math.round(r.overallConfidence * 100)}%`);
      } },
      { id: "undo", title: "Undo Last Change", category: "History", keywords: "undo revert back", run: () => {
        store.undo();
      } },
      { id: "redo", title: "Redo Change", category: "History", keywords: "redo forward", run: () => {
        store.redo();
      } },
      { id: "burst-love", title: "Trigger Hearts Burst", category: "FX", keywords: "burst hearts love", run: () => {
        fxEngine.triggerKeywordBurst("love");
      } },
      { id: "burst-confetti", title: "Trigger Confetti Burst", category: "FX", keywords: "burst confetti congrats", run: () => {
        fxEngine.triggerKeywordBurst("congrats");
      } },
      {
        id: "apply-sakura-favorites",
        title: "Apply Sakura to Favorites",
        category: "Rule",
        keywords: "apply sakura favorites rule group",
        run: () => {
          store.commit((d) => {
            const existing = d.rules.find((r) => r.matchType === "favorites");
            if (existing) {
              existing.enabled = true;
              existing.fxMode = "sakura";
            } else d.rules.push({ id: `rule_fav_${Date.now()}`, name: "Favorites Sakura", enabled: true, matchType: "favorites", pattern: "", priority: 40, fxMode: "sakura" });
          }, { scope: "rules", immediatePersist: true });
          overlay.toast("Applied Sakura rule to Favorites");
        }
      },
      {
        id: "export-scene-bundle",
        title: "Export Scene (.watheme)",
        category: "Bundle",
        keywords: "export scene bundle watheme save download",
        run: () => {
          void exportThemeBundle(store.getState(), { includeMedia: true }).then((bundle) => {
            const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `wa-studio-${store.getState().pack}.watheme`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1500);
            overlay.toast("Exported .watheme scene bundle");
          });
        }
      },
      {
        id: "reset-this-chat",
        title: "Reset this chat",
        category: "Chat",
        keywords: "reset clear override chat theme fx",
        run: () => {
          const cid = resolveChatIdentityFromMain().id;
          if (!cid) return;
          store.commit((d) => {
            delete d.chats[cid];
          }, { scope: "all", immediatePersist: true });
          overlay.toast("Reset current chat overrides");
        }
      }
    ];
    for (const packId of Object.keys(STYLE_PACKS)) {
      const p = STYLE_PACKS[packId];
      cmds.push({
        id: `pack-${packId}`,
        title: `Style Pack: ${p.name}`,
        category: "Pack",
        keywords: `pack theme ${p.name} ${p.tagline}`,
        run: () => {
          store.applyStylePack(packId);
          overlay.toast(`Pack: ${p.name}`);
        }
      });
    }
    for (const fx of ALL_FX_MODES) {
      cmds.push({
        id: `fx-${fx}`,
        title: `FX Mode: ${FX_LABELS[fx]}`,
        category: "FX",
        keywords: `fx effect particles shader ${fx}`,
        run: () => {
          store.commit((d) => {
            d.fx.mode = fx;
          }, { scope: "fx", immediatePersist: true });
          overlay.toast(`FX: ${FX_LABELS[fx]}`);
        }
      });
    }
    for (const sceneId of ["morning", "day", "sunset", "night"]) {
      cmds.push({
        id: `scene-${sceneId}`,
        title: `Scene: ${SCENE_PRESETS[sceneId].name}`,
        category: "Scene",
        keywords: `scene mood time ${sceneId}`,
        run: () => {
          store.commit((d) => {
            d.scenes.activeScene = sceneId;
            d.scenes.autoTimeOfDay = false;
          }, { scope: "style", immediatePersist: true });
        }
      });
    }
    return cmds;
  }
  function tagNativeDoodleLayers(mainEl) {
    if (!mainEl) return;
    const mr = mainEl.getBoundingClientRect();
    if (mr.width < 120 || mr.height < 120) return;
    mainEl.querySelectorAll("div, span").forEach((node) => {
      const el = node;
      if (el.classList.contains("wa-studio-media-layer") || el.classList.contains("wa-studio-media-stage") || el.classList.contains("wa-studio-fx-canvas") || el.closest(".wa-studio-media-layer, .wa-studio-fx-canvas, header, footer, [data-wa-studio-bubble], .message-in, .message-out, [data-msg-dir]")) return;
      const r = el.getBoundingClientRect();
      if (r.width < mr.width * 0.65 || r.height < mr.height * 0.55) return;
      const cs = getComputedStyle(el);
      const hasBgImg = cs.backgroundImage && (cs.backgroundImage.includes("url(") || cs.backgroundImage.includes("gradient(")) || cs.maskImage && cs.maskImage.includes("url(") || cs.webkitMaskImage && cs.webkitMaskImage.includes("url(");
      const bgMatch = cs.backgroundColor.match(/rgba?\(\s*\d+,\s*\d+,\s*\d+(?:,\s*([0-9.]+))?\s*\)/);
      const bgAlpha = bgMatch ? bgMatch[1] === void 0 ? 1 : Number(bgMatch[1]) : 0;
      const hasOpaqueBg = bgAlpha > 0.08;
      if (!hasBgImg && !hasOpaqueBg) return;
      const wrapsContent = Boolean(
        el.querySelector('.message-in, .message-out, [data-id], [data-testid="msg-container"], [contenteditable="true"], header, footer, span[dir], [data-wa-studio-bubble]')
      );
      if (!wrapsContent && hasBgImg) {
        el.setAttribute("data-wa-studio-doodle", "1");
      } else {
        el.setAttribute("data-wa-studio-backdrop", "1");
      }
    });
  }
  function syncSidebarMediaBounds(container, mode, sideEl, navEl, focusMode) {
    if (!container || mode === "exact" || !sideEl) {
      media.sidebar.setBounds(null);
      return;
    }
    const cRect = container.getBoundingClientRect();
    if (focusMode) {
      const nRect2 = navEl?.isConnected ? navEl.getBoundingClientRect() : null;
      media.sidebar.setBounds(nRect2 ? { left: nRect2.left - cRect.left, width: nRect2.width } : { left: 0, width: 0 });
      return;
    }
    const sRect = sideEl.getBoundingClientRect();
    const nRect = navEl?.isConnected ? navEl.getBoundingClientRect() : null;
    const leftEdge = nRect ? Math.min(nRect.left, sRect.left) : sRect.left;
    const rightEdge = Math.max(sRect.right, nRect ? nRect.right : 0);
    media.sidebar.setBounds({ left: leftEdge - cRect.left, width: Math.max(0, rightEdge - leftEdge) });
  }
  function syncAutoRotateTimer() {
    const mins = store.getState().fx.autoRotateMinutes || 0;
    if (mins <= 0 || !store.getState().enabled) {
      if (autoRotateTimer) {
        clearInterval(autoRotateTimer);
        autoRotateTimer = null;
      }
      return;
    }
    if (autoRotateTimer) return;
    lastAutoRotateMs = Date.now();
    autoRotateTimer = setInterval(() => {
      const st = store.getState();
      const m = st.fx.autoRotateMinutes || 0;
      if (!st.enabled || m <= 0 || !isVisible()) return;
      if (Date.now() - lastAutoRotateMs >= m * 6e4) {
        lastAutoRotateMs = Date.now();
        store.stepAutoRotateFx();
        renderAll("fx");
      }
    }, 5e3);
  }
  function renderAll(_scope = "all") {
    try {
      const st = store.getState();
      selectors.setOverrides(st.selectorOverrides);
      const { emptyStage } = selectors.tagStructuralRegions();
      currentChat = resolveChatIdentityFromMain();
      const effective = store.resolveEffective(currentChat);
      themeCompiler.apply(st, effective);
      const mainEl = selectors.query("main");
      if (st.enabled && mainEl) {
        lastBubbleTagCount = tagMessageBubbles(mainEl);
        tagNativeDoodleLayers(mainEl);
        themeCompiler.syncInlineBubbleStyles(effective.tokens, true);
      } else if (!st.enabled) {
        themeCompiler.syncInlineBubbleStyles(effective.tokens, false);
      }
      const stageEl = mainEl || emptyStage;
      const sideEl = selectors.query("sidebar");
      const vis = isVisible();
      media.chat.applyConfig(stageEl, effective.chatMedia, st.enabled, vis);
      const sbTarget = selectors.findSidebarWallpaperTarget(sideEl);
      lastSidebarHostMode = sbTarget.mode;
      document.querySelectorAll('[data-wa-studio-side-host="1"]').forEach((el) => {
        if (el !== sbTarget.container) el.removeAttribute("data-wa-studio-side-host");
      });
      if (sbTarget.container && st.enabled && effective.sidebarMedia.mode !== "none") {
        sbTarget.container.setAttribute("data-wa-studio-side-host", "1");
      }
      syncSidebarMediaBounds(sbTarget.container, sbTarget.mode, sideEl, sbTarget.navRail, st.ux.focusMode);
      media.sidebar.applyConfig(sbTarget.container, effective.sidebarMedia, st.enabled, vis);
      if (typeof ResizeObserver !== "undefined") {
        sidebarHostObs?.disconnect();
        if (sbTarget.container && sideEl && effective.sidebarMedia.mode !== "none") {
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
      const fxSecondary = st.chameleon.enabled && st.chameleon.tintFx && chamPal ? chamPal.secondary : "#6366f1";
      fxEngine.apply(stageEl, sideEl, effective.chatFx, effective.sidebarFx, st.fx, fxAccent, fxSecondary, st.enabled, vis);
      syncAutoRotateTimer();
      ambientAudio.apply(st.enabled ? st.audio : { ...st.audio, mode: "off" }, vis);
      if (currentChat.id && currentChat.id !== lastChatId) {
        lastChatId = currentChat.id;
        if (st.enabled && st.fx.chatEnterAnim) themeCompiler.triggerChatEnter();
      }
      lastRenderReport = selectors.probe();
      overlay.syncSafeModeBanner(lastRenderReport);
    } catch (err) {
      console.warn("[WA Studio] renderAll error:", err);
    }
  }
  async function runStartupOrphanSweep() {
    try {
      const res = await chrome.storage.local.get(STORAGE_KEYS.LAST_ORPHAN_SWEEP);
      const last = Number(res[STORAGE_KEYS.LAST_ORPHAN_SWEEP] || 0);
      if (Date.now() - last < 5 * 60 * 1e3) return;
      const refs = collectReferencedMediaIds(store.getState());
      await vault.sweepOrphans(refs, 10 * 60 * 1e3);
      await chrome.storage.local.set({ [STORAGE_KEYS.LAST_ORPHAN_SWEEP]: Date.now() });
    } catch {
    }
  }
  function bindPageEvents() {
    document.addEventListener("pointermove", (e) => {
      const nx = e.clientX / Math.max(1, window.innerWidth) * 2 - 1;
      const ny = e.clientY / Math.max(1, window.innerHeight) * 2 - 1;
      pendingPointer = {
        x: e.clientX / Math.max(1, window.innerWidth) * 100,
        y: e.clientY / Math.max(1, window.innerHeight) * 100,
        clientX: e.clientX,
        clientY: e.clientY,
        target: e.target instanceof Element ? e.target : null
      };
      if (!sheenRaf) {
        sheenRaf = requestAnimationFrame(() => {
          sheenRaf = 0;
          const st = store.getState();
          themeCompiler.updateSheenCoords(pendingPointer.x, pendingPointer.y);
          const card = pendingPointer.target?.closest(
            '#pane-side [data-testid="cell-frame-container"], #pane-side [role="listitem"], #pane-side [role="row"], #pane-side .chat-row'
          );
          if (card) {
            const r = card.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              card.style.setProperty("--wa-studio-card-x", `${((pendingPointer.clientX - r.left) / r.width * 100).toFixed(1)}%`);
              card.style.setProperty("--wa-studio-card-y", `${((pendingPointer.clientY - r.top) / r.height * 100).toFixed(1)}%`);
            }
          }
          if (st.enabled && st.tokens.parallaxStrength > 0) {
            media.setParallax(nx, ny, st.tokens.parallaxStrength);
          }
        });
      }
    }, { passive: true });
    const syncVis = () => {
      tabVisible = document.visibilityState === "visible";
      const vis = isVisible();
      media.setVisibility(vis);
      fxEngine.setVisibility(vis);
      const st = store.getState();
      ambientAudio.apply(st.enabled ? st.audio : { ...st.audio, mode: "off" }, vis);
    };
    document.addEventListener("visibilitychange", syncVis);
    window.addEventListener("focus", syncVis);
    window.addEventListener("blur", () => {
      if (document.visibilityState !== "visible") syncVis();
    });
    const instantDuck = () => {
      if (store.getState().enabled) ambientAudio.checkDuckState();
    };
    document.addEventListener("play", instantDuck, true);
    document.addEventListener("pause", instantDuck, true);
    document.addEventListener("ended", instantDuck, true);
    setInterval(() => {
      if (!store.getState().enabled) return;
      media.ensureAlive(isVisible());
      ambientAudio.checkDuckState();
    }, 1500);
    document.addEventListener("scroll", (e) => {
      const st = store.getState();
      if (!st.enabled || st.tokens.parallaxStrength <= 0) return;
      const el = e.target;
      if (!el || typeof el.scrollHeight !== "number") return;
      const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
      const norm = el.scrollTop / maxScroll;
      if (el.closest("#main")) {
        media.setScrollParallax("chat", norm, st.tokens.parallaxStrength);
      } else if (el.closest("#pane-side, #side")) {
        media.setScrollParallax("sidebar", norm, st.tokens.parallaxStrength);
      }
    }, { passive: true, capture: true });
    document.addEventListener("keydown", (e) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        store.commit((d) => {
          d.ux.privacyBlur = !d.ux.privacyBlur;
        }, { scope: "ux", immediatePersist: true });
        overlay.toast(`Privacy Blur: ${store.getState().ux.privacyBlur ? "ON" : "OFF"}`);
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        store.commit((d) => {
          d.ux.focusMode = !d.ux.focusMode;
        }, { scope: "ux", immediatePersist: true });
        overlay.toast(`Zen Focus: ${store.getState().ux.focusMode ? "ON" : "OFF"}`);
      }
    }, true);
    document.addEventListener("click", (e) => {
      const el = e.target;
      if (!el || !store.getState().enabled || !store.getState().fx.keywordBursts) return;
      const hit = el.closest('[data-testid*="react"], [data-icon*="react"], .reaction-btn, [aria-label*="React" i]');
      if (hit) {
        const txt = (hit.textContent || hit.getAttribute("aria-label") || "").toLowerCase();
        fxEngine.triggerKeywordBurst(/❤|♥|love|heart|😍/.test(txt) ? "love" : "congrats");
      }
    }, true);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.metaKey) return;
      const target = e.target;
      if (!target?.closest("#main footer")) return;
      const st = store.getState();
      if (!st.enabled) return;
      if (st.fx.enterPulse) themeCompiler.triggerSendPulse();
      fxEngine.triggerComposeKick();
      if (st.fx.keywordBursts) {
        const txt = (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement ? target.value : target.textContent || "").trim();
        if (txt) fxEngine.triggerKeywordBurst(txt);
      }
    }, true);
    let domDebounce = null;
    const obs = new MutationObserver((mutations) => {
      const relevant = mutations.some((m) => {
        const t = m.target;
        if (t?.closest?.(".wa-studio-cap, .wa-studio-fx-frame, .wa-studio-fx-canvas, .wa-studio-media-layer, .was-toast, .was-popover, .was-palette")) {
          return false;
        }
        if (m.type === "childList") {
          const nodes = [...Array.from(m.addedNodes), ...Array.from(m.removedNodes)];
          return nodes.some((n) => !(n instanceof Element && (n.className?.toString?.().includes("wa-studio-") || n.className?.toString?.().includes("was-"))));
        }
        return true;
      });
      if (!relevant || domDebounce) return;
      domDebounce = setTimeout(() => {
        domDebounce = null;
        const nextId = resolveChatIdentityFromMain().id;
        const eff = store.resolveEffective(resolveChatIdentityFromMain());
        if (nextId !== lastChatId) {
          renderAll("all");
        } else if (store.getState().enabled) {
          const mainEl = selectors.query("main");
          if (mainEl) {
            selectors.tagStructuralRegions();
            lastBubbleTagCount = tagMessageBubbles(mainEl);
            tagNativeDoodleLayers(mainEl);
            themeCompiler.syncInlineBubbleStyles(eff.tokens, true);
          }
          const stNow = store.getState();
          const pal = store.getChameleonPalette();
          const fxA = stNow.chameleon.enabled && stNow.chameleon.tintFx && pal ? pal.accent : eff.tokens.accent;
          const fxS = stNow.chameleon.enabled && stNow.chameleon.tintFx && pal ? pal.secondary : "#6366f1";
          fxEngine.syncScrollLockedCaps(eff.chatFx, stNow.fx.capAccumulation, fxA);
          fxEngine.syncComposeAtmosphere(eff.chatFx, stNow.fx.capAccumulation, stNow.fx.composeAtmosphere, fxA, fxS);
        }
      }, 120);
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    chrome.storage.onChanged.addListener((changes, area) => {
      const incoming = changes[STORAGE_KEYS.STATE]?.newValue;
      if (area === "local" && incoming) {
        if (typeof incoming.updatedAt === "number" && incoming.updatedAt === store.getState().updatedAt) {
          return;
        }
        store.applyExternalState(incoming, "all", false);
      }
    });
  }
  async function handleRuntimeMessage(msg) {
    const type = String(msg.type || "");
    if (type === "PING") return { ok: true, chat: currentChat, version: "2.0.0" };
    if (type === "GET_DIAGNOSTIC") {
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
          tokens: eff.tokens
        },
        chameleonPalette: store.getChameleonPalette(),
        media: {
          chat: media.chat.getStats(),
          sidebar: media.sidebar.getStats()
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
          backdropLayersCount: document.querySelectorAll('[data-wa-studio-backdrop="1"]').length
        }
      };
    }
    if (type === "SET_STATE") {
      const rec = msg.recordHistory !== false;
      store.applyExternalState(msg.state, msg.scope || "all", rec);
      await store.flushPersist();
      return { ok: true };
    }
    if (type === "PATCH_STATE") {
      const patch = msg.patch;
      if (patch) {
        store.commit((d) => {
          Object.assign(d, patch);
        }, { scope: msg.scope || "all", immediatePersist: true });
      }
      return { ok: true, state: store.getState() };
    }
    if (type === "APPLY_PACK") {
      store.applyStylePack(msg.pack);
      return { ok: true, state: store.getState() };
    }
    if (type === "UNDO") return { ok: store.undo(), state: store.getState() };
    if (type === "REDO") return { ok: store.redo(), state: store.getState() };
    if (type === "SET_CHAT_OVERRIDE") {
      const chatId = msg.chatId || currentChat.id;
      if (!chatId) return { ok: false, error: "No active chat detected" };
      store.commit((d) => {
        if (msg.reset === true) {
          delete d.chats[chatId];
          return;
        }
        const prev = d.chats[chatId] || { updatedAt: Date.now() };
        const ov = msg.override || {};
        const merged = {
          ...prev,
          ...ov,
          label: currentChat.displayName || prev.label,
          updatedAt: Date.now()
        };
        if (ov.media === null) delete merged.media;
        if (ov.tokens === null) delete merged.tokens;
        d.chats[chatId] = merged;
      }, { scope: "all", immediatePersist: true });
      return { ok: true, chatId };
    }
    if (type === "UPLOAD_BEGIN") {
      vault.beginUpload(msg);
      return { ok: true };
    }
    if (type === "UPLOAD_CHUNK") {
      const ok = vault.appendUploadChunk(msg.uploadId, msg.index, msg.bytes);
      return { ok };
    }
    if (type === "UPLOAD_COMMIT") {
      const meta = await vault.commitUpload(msg.uploadId);
      return { ok: Boolean(meta), meta };
    }
    if (type === "LIST_MEDIA") {
      const list = await vault.listMeta();
      const thumbs = {};
      for (const m of list.slice(0, 40)) {
        thumbs[m.id] = await vault.getThumb(m.id);
      }
      return { ok: true, list, thumbs };
    }
    if (type === "DELETE_MEDIA") {
      await vault.deleteBlob(msg.id);
      return { ok: true };
    }
    if (type === "SWEEP_ORPHANS") {
      const refs = collectReferencedMediaIds(store.getState());
      const minAgeMs = typeof msg.minAgeMs === "number" ? msg.minAgeMs : 0;
      const res = await vault.sweepOrphans(refs, minAgeMs);
      return { ok: true, ...res };
    }
    if (type === "CLEAR_MEDIA") {
      const removed = await vault.clearAllMedia();
      return { ok: true, removed };
    }
    if (type === "SLIDESHOW_NEXT") {
      const s = msg.surface === "sidebar" ? media.sidebar : media.chat;
      await s.advanceSlide();
      return { ok: true, stats: s.getStats() };
    }
    if (type === "SET_FORCED_HIDDEN") {
      forcedHidden = msg.hidden === null ? null : Boolean(msg.hidden);
      const vis = isVisible();
      media.setVisibility(vis);
      fxEngine.setVisibility(vis);
      const stNow = store.getState();
      ambientAudio.apply(stNow.enabled ? stNow.audio : { ...stNow.audio, mode: "off" }, vis);
      return { ok: true, visible: vis };
    }
    if (type === "TRIGGER_BURST") {
      const kind = fxEngine.triggerKeywordBurst(String(msg.text || "love"));
      return { ok: true, kind };
    }
    if (type === "OPEN_PALETTE") {
      overlay.openPalette();
      return { ok: true };
    }
    if (type === "TOGGLE_INSPECTOR") {
      return { ok: true, open: overlay.toggleInspector(msg.force) };
    }
    if (type === "CAPTURE_SNAPSHOT_A") {
      await store.saveSnapshotA();
      return { ok: true };
    }
    if (type === "TOGGLE_COMPARE") {
      if (msg.force === true || msg.force === void 0 && !overlay.isCompareOpen()) {
        overlay.openCompare(typeof msg.split === "number" ? msg.split : 50);
      } else if (msg.force === false || overlay.isCompareOpen()) {
        overlay.closeCompare();
      }
      return { ok: true, open: overlay.isCompareOpen() };
    }
    if (type === "HIGHLIGHT_REGIONS") {
      const report = selectors.probe();
      if (msg.show !== false) overlay.showRegionHighlights(report, typeof msg.ms === "number" ? msg.ms : 0);
      else overlay.hideRegionHighlights();
      overlay.syncSafeModeBanner(report);
      return { ok: true, report };
    }
    if (type === "EXPORT_BUNDLE") {
      const bundle = await exportThemeBundle(store.getState(), {
        name: msg.name,
        includeMedia: Boolean(msg.includeMedia)
      });
      return { ok: true, bundle };
    }
    if (type === "IMPORT_BUNDLE") {
      const res = await importThemeBundle(msg.bundle);
      if (res.ok && res.state) {
        store.applyExternalState(res.state, "all", true);
        await store.flushPersist();
      }
      return res;
    }
    if (type === "SPAWN_DRIP") {
      const ok = fxEngine.spawnSingleDrip();
      const st = fxEngine.getStats();
      return { ok, dripCount: st.dripCount, lastShedKind: st.lastShedKind };
    }
    if (type === "STEP_MOOD_FX") {
      const next = store.stepAutoRotateFx();
      renderAll("fx");
      return { ok: true, fx: next };
    }
    if (type === "COMPOSE_KICK") {
      fxEngine.triggerComposeKick();
      return { ok: true };
    }
    if (type === "SYNC_LIVE_WEATHER") {
      if (typeof msg.wmoCode === "number") {
        return { ok: true, fx: mapWmoCodeToFx(msg.wmoCode, typeof msg.month === "number" ? msg.month : void 0) };
      }
      const res = await fetchLocalWeatherFx(
        typeof msg.lat === "number" ? msg.lat : void 0,
        typeof msg.lon === "number" ? msg.lon : void 0
      );
      if (res.ok) renderAll("fx");
      return res;
    }
    if (type === "RE_RENDER") {
      renderAll("all");
      return { ok: true };
    }
    return { ok: false, error: `Unknown message type: ${type}` };
  }
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== "object") return false;
    handleRuntimeMessage(msg).then(sendResponse).catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  });
  async function boot() {
    try {
      await store.init();
      store.subscribe((_st, scope) => renderAll(scope));
      bindPageEvents();
      renderAll("all");
      setTimeout(() => renderAll("all"), 800);
      setTimeout(() => renderAll("all"), 2200);
      void runStartupOrphanSweep();
    } catch (err) {
      console.warn("[WA Studio] boot error:", err);
    }
  }
  void boot();
})();
