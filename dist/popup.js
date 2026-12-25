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
  function makeId(prefix = "m") {
    const rnd = Math.random().toString(36).slice(2, 9);
    return `${prefix}_${Date.now().toString(36)}_${rnd}`;
  }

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
    async idbPut(store, key, value) {
      const db = await this.getDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(store, "readwrite");
        tx.objectStore(store).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    async idbGet(store, key) {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(store, "readonly");
        const req = tx.objectStore(store).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    }
    async idbDelete(store, key) {
      const db = await this.getDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(store, "readwrite");
        tx.objectStore(store).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    async idbKeys(store) {
      const db = await this.getDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(store, "readonly");
        const req = tx.objectStore(store).getAllKeys();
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
  var vault = new BinaryVault();

  // src/core/telemetry.ts
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  // src/popup/popup.ts
  var state = structuredClone(DEFAULT_STATE);
  async function getWaTab() {
    try {
      const tabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
      return tabs.find((t) => t.active) || tabs[0] || null;
    } catch {
      return null;
    }
  }
  async function sendToWa(msg) {
    const tab = await getWaTab();
    if (!tab?.id) return null;
    try {
      return await chrome.tabs.sendMessage(tab.id, msg);
    } catch {
      return null;
    }
  }
  async function persistAndSync() {
    state.updatedAt = Date.now();
    const ack = await sendToWa({ type: "SET_STATE", state, scope: "all", recordHistory: true });
    if (!ack?.ok) {
      await chrome.storage.local.set({ [STORAGE_KEYS.STATE]: state });
    }
    render();
  }
  function render() {
    const master = document.getElementById("masterToggle");
    master.checked = state.enabled;
    const sceneGrid = document.getElementById("sceneGrid");
    sceneGrid.innerHTML = "";
    for (const s of ["morning", "day", "sunset", "night"]) {
      const btn = document.createElement("button");
      btn.className = `chip${state.scenes.activeScene === s ? " active" : ""}`;
      btn.dataset.scene = s;
      btn.textContent = s[0].toUpperCase() + s.slice(1);
      btn.onclick = () => {
        state.scenes.activeScene = state.scenes.activeScene === s ? "manual" : s;
        state.scenes.autoTimeOfDay = false;
        void persistAndSync();
      };
      sceneGrid.appendChild(btn);
    }
    const fxGrid = document.getElementById("fxGrid");
    fxGrid.innerHTML = "";
    for (const fx of ALL_FX_MODES) {
      const btn = document.createElement("button");
      btn.className = `chip${state.fx.mode === fx ? " active" : ""}`;
      btn.dataset.fx = fx;
      btn.textContent = FX_LABELS[fx];
      btn.onclick = () => {
        state.fx.mode = fx;
        void persistAndSync();
      };
      fxGrid.appendChild(btn);
    }
    document.getElementById("btnPrivacy").classList.toggle("active", state.ux.privacyBlur);
    document.getElementById("btnFocus").classList.toggle("active", state.ux.focusMode);
    document.getElementById("btnChameleon").classList.toggle("active", state.chameleon.enabled);
  }
  async function refreshDiagnostics() {
    const res = await sendToWa({ type: "GET_DIAGNOSTIC" });
    const chatLbl = document.getElementById("chatLabel");
    const resText = document.getElementById("resText");
    if (!res || !res.ok) {
      chatLbl.textContent = "Open WhatsApp Web tab";
      resText.textContent = "Storage standby \xB7 open web.whatsapp.com";
      return;
    }
    const chat = res.chat;
    chatLbl.textContent = chat?.displayName ? `Chat: ${chat.displayName}` : "No active chat";
    const tel = res.telemetry;
    if (tel?.vault) {
      resText.textContent = `${(tel.vault.backend || "vault").toUpperCase()} ${formatBytes(tel.vault.totalBlobBytes || 0)} (${tel.vault.fileCount || 0}) \xB7 ${tel.fxFrameMs ?? 0}ms \xB7 ${tel.gpuLoadTier || "Idle"}`;
    }
  }
  async function init() {
    const res = await chrome.storage.local.get(STORAGE_KEYS.STATE);
    if (res[STORAGE_KEYS.STATE]) state = sanitizeState(res[STORAGE_KEYS.STATE]);
    render();
    document.getElementById("masterToggle").onchange = (e) => {
      state.enabled = e.target.checked;
      void persistAndSync();
    };
    document.getElementById("btnPrivacy").onclick = () => {
      state.ux.privacyBlur = !state.ux.privacyBlur;
      void persistAndSync();
    };
    document.getElementById("btnFocus").onclick = () => {
      state.ux.focusMode = !state.ux.focusMode;
      void persistAndSync();
    };
    document.getElementById("btnChameleon").onclick = () => {
      state.chameleon.enabled = !state.chameleon.enabled;
      void persistAndSync();
    };
    document.getElementById("btnPalette").onclick = () => {
      void sendToWa({ type: "OPEN_PALETTE" });
    };
    document.getElementById("btnInspect").onclick = () => {
      void sendToWa({ type: "TOGGLE_INSPECTOR", force: true });
    };
    document.getElementById("btnOpenStudio").onclick = async () => {
      const [cur] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (cur?.windowId !== void 0 && chrome.sidePanel?.open) {
        try {
          await chrome.sidePanel.open({ windowId: cur.windowId });
        } catch {
          await chrome.runtime.sendMessage({ type: "WA_STUDIO_OPEN_SIDEPANEL", windowId: cur.windowId });
        }
        window.close();
      } else {
        await chrome.runtime.sendMessage({ type: "WA_STUDIO_OPEN_SIDEPANEL" });
      }
    };
    void refreshDiagnostics();
  }
  void init();
})();
