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

  // src/sidepanel/sidepanel.ts
  var state = structuredClone(DEFAULT_STATE);
  var diag = null;
  var statusMsg = "Ready";
  var activeTab = "style";
  var connState = "no-tab";
  var reconnectTimer = null;
  var lastBundlePreview = null;
  var persistTimer = null;
  var previewTimer = null;
  var localSeq = 0;
  var pendingSyncCount = 0;
  var syncChain = Promise.resolve();
  function setStatus(msg) {
    statusMsg = msg;
    const el = document.getElementById("statusBar");
    if (el) el.textContent = msg;
  }
  function escHtml(s) {
    return s.replace(
      /[&<>"']/g,
      (ch) => ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch === '"' ? "&quot;" : "&#39;"
    );
  }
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
  function flushTimers() {
    if (persistTimer) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    if (previewTimer) {
      clearTimeout(previewTimer);
      previewTimer = null;
    }
  }
  function enqueueStateSync(snapshot, recordHistory) {
    pendingSyncCount++;
    syncChain = syncChain.then(async () => {
      try {
        const ack = await sendToWa({ type: "SET_STATE", state: snapshot, scope: "all", recordHistory });
        if (!ack?.ok) {
          await chrome.storage.local.set({ [STORAGE_KEYS.STATE]: snapshot });
        }
      } finally {
        pendingSyncCount = Math.max(0, pendingSyncCount - 1);
      }
    }).catch(() => void 0);
    return syncChain;
  }
  async function commitAndSync(immediate = false) {
    localSeq++;
    state.updatedAt = Math.max(Date.now(), (state.updatedAt || 0) + 1);
    const snapshot = structuredClone(state);
    if (immediate) {
      flushTimers();
      await enqueueStateSync(snapshot, true);
      await refreshDiag();
      return;
    }
    if (!previewTimer) {
      previewTimer = setTimeout(() => {
        previewTimer = null;
        void enqueueStateSync(structuredClone(state), false);
      }, 60);
    }
    if (persistTimer) clearTimeout(persistTimer);
    persistTimer = setTimeout(() => {
      persistTimer = null;
      void enqueueStateSync(structuredClone(state), true);
    }, 220);
  }
  function bytesToBase64(bytes) {
    let bin = "";
    const step = 32768;
    for (let i = 0; i < bytes.length; i += step) {
      bin += String.fromCharCode(...bytes.subarray(i, i + step));
    }
    return btoa(bin);
  }
  async function uploadFileToWaVault(file) {
    const kind = file.type.startsWith("video/") ? "video" : "image";
    const buf = new Uint8Array(await file.arrayBuffer());
    const chunkSize = 256 * 1024;
    const totalChunks = Math.max(1, Math.ceil(buf.length / chunkSize));
    const uploadId = makeId("upl");
    const begin = await sendToWa({
      type: "UPLOAD_BEGIN",
      uploadId,
      name: file.name || `${kind}-${Date.now()}`,
      mime: file.type || (kind === "video" ? "video/mp4" : "image/png"),
      kind,
      totalChunks
    });
    if (!begin?.ok) return null;
    for (let i = 0; i < totalChunks; i++) {
      const b64 = bytesToBase64(buf.subarray(i * chunkSize, (i + 1) * chunkSize));
      const ok = await sendToWa({ type: "UPLOAD_CHUNK", uploadId, index: i, bytes: b64 });
      if (!ok?.ok) return null;
    }
    const done = await sendToWa({ type: "UPLOAD_COMMIT", uploadId });
    return done?.ok ? done.meta : null;
  }
  function makeSliderRow(label, value, min, max, step, fmt, onChange, ctrlKey) {
    const row = document.createElement("div");
    row.className = "row";
    const lbl = document.createElement("label");
    lbl.textContent = label;
    const input = document.createElement("input");
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(value);
    if (ctrlKey) input.dataset.ctrl = ctrlKey;
    const val = document.createElement("span");
    val.className = "val";
    val.textContent = fmt(value);
    input.oninput = () => {
      const n = Number(input.value);
      val.textContent = fmt(n);
      onChange(n);
    };
    row.append(lbl, input, val);
    return row;
  }
  function makeColorRow(label, value, onChange, ctrlKey) {
    const row = document.createElement("div");
    row.className = "row";
    const lbl = document.createElement("label");
    lbl.textContent = label;
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;align-items:center;gap:6px;";
    const hex = document.createElement("span");
    hex.className = "val";
    hex.textContent = value;
    hex.style.width = "58px";
    const input = document.createElement("input");
    input.type = "color";
    input.value = value;
    if (ctrlKey) input.dataset.ctrl = ctrlKey;
    input.oninput = () => {
      hex.textContent = input.value;
      onChange(input.value);
    };
    wrap.append(hex, input);
    row.append(lbl, wrap);
    return row;
  }
  function makeCheckRow(label, checked, onChange, ctrlKey) {
    const row = document.createElement("div");
    row.className = "row";
    const lbl = document.createElement("label");
    lbl.textContent = label;
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = checked;
    cb.style.accentColor = "#38d9a9";
    if (ctrlKey) cb.dataset.ctrl = ctrlKey;
    cb.onchange = () => onChange(cb.checked);
    row.append(lbl, cb);
    return row;
  }
  function renderHeader() {
    document.getElementById("spMaster").checked = state.enabled;
    const hist = diag?.history || {};
    document.getElementById("undoCnt").textContent = String(hist.undoCount || 0);
    document.getElementById("redoCnt").textContent = String(hist.redoCount || 0);
    const chip = document.getElementById("activeChatChip");
    const chat = diag?.chat;
    if (connState === "connected" && diag) {
      chip.textContent = chat?.displayName ? `${chat.displayName} (${chat.kind || "id"})` : "Connected \xB7 pick a chat";
      chip.style.color = "#38d9a9";
      chip.style.cursor = "default";
      chip.title = "";
    } else if (connState === "stale-tab") {
      chip.textContent = "Click to reload WA tab";
      chip.style.color = "#fbbf24";
      chip.style.cursor = "pointer";
      chip.title = "Extension updated \u2014 click to refresh web.whatsapp.com";
    } else {
      chip.textContent = "Open web.whatsapp.com";
      chip.style.color = "#94a3b8";
      chip.style.cursor = "default";
      chip.title = "";
    }
  }
  function renderStylePane() {
    const el = document.getElementById("pane-style");
    el.innerHTML = "";
    const packCard = document.createElement("div");
    packCard.className = "card";
    packCard.innerHTML = '<div class="card-title">Style Packs (5 Curated Themes)</div>';
    const pg = document.createElement("div");
    pg.className = "pack-grid";
    for (const id of Object.keys(STYLE_PACKS)) {
      const p = STYLE_PACKS[id];
      const btn = document.createElement("button");
      btn.className = `pack-card${state.pack === id ? " active" : ""}`;
      btn.dataset.pack = id;
      btn.innerHTML = `
      <div class="pack-swatch">
        <span style="background:${p.preview[0]}"></span>
        <span style="background:${p.preview[1]}"></span>
        <span style="background:${p.preview[2]}"></span>
      </div>
      <div style="min-width:0">
        <div class="pack-name">${p.name}</div>
        <div class="pack-tag">${p.tagline}</div>
      </div>`;
      btn.onclick = () => {
        state.pack = id;
        state.tokens = { ...state.tokens, ...p.tokens };
        void commitAndSync(true);
        renderStylePane();
        setStatus(`Applied pack: ${p.name}`);
      };
      pg.appendChild(btn);
    }
    packCard.appendChild(pg);
    el.appendChild(packCard);
    const chamCard = document.createElement("div");
    chamCard.className = "card";
    chamCard.innerHTML = '<div class="card-title">Chameleon Wallpaper Palette</div>';
    chamCard.appendChild(makeCheckRow("Extract palette from wallpaper", state.chameleon.enabled, (v) => {
      state.chameleon.enabled = v;
      void commitAndSync(true);
    }));
    chamCard.appendChild(makeCheckRow("Chameleon tints Weather FX", state.chameleon.tintFx, (v) => {
      state.chameleon.tintFx = v;
      void commitAndSync(true);
    }));
    chamCard.appendChild(makeCheckRow("Auto-match FX to wallpaper mood", state.fx.autoMatchWallpaper, (v) => {
      state.fx.autoMatchWallpaper = v;
      void commitAndSync(true);
    }));
    chamCard.appendChild(makeSliderRow("Morph strength", state.chameleon.strength, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => {
      state.chameleon.strength = v;
      void commitAndSync(false);
    }));
    const pal = diag?.chameleonPalette;
    if (pal?.accent) {
      const sw = document.createElement("div");
      sw.className = "row";
      sw.innerHTML = `<span class="muted">Extracted swatches</span><span style="display:flex;gap:4px;">
      <i style="width:16px;height:16px;border-radius:4px;background:${pal.surface};border:1px solid #fff3"></i>
      <i style="width:16px;height:16px;border-radius:4px;background:${pal.dominant};border:1px solid #fff3"></i>
      <i style="width:16px;height:16px;border-radius:4px;background:${pal.accent};border:1px solid #fff3"></i>
    </span>`;
      chamCard.appendChild(sw);
    }
    el.appendChild(chamCard);
    const patchTok = (k, v) => {
      state.tokens[k] = v;
      if (state.scenes.activeScene !== "manual" || state.scenes.autoTimeOfDay) {
        state.scenes.activeScene = "manual";
        state.scenes.autoTimeOfDay = false;
      }
      void commitAndSync(false);
    };
    const renderSchemaGroup = (group, title) => {
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.schemaGroup = group;
      card.innerHTML = `<div class="card-title">${title}</div>`;
      for (const ctrl of CONTROL_SCHEMA.filter((c) => c.group === group)) {
        const cur = state.tokens[ctrl.key];
        const keyAttr = `token.${ctrl.key}`;
        if (ctrl.type === "color") {
          card.appendChild(makeColorRow(ctrl.label, String(cur), (v) => patchTok(ctrl.key, v), keyAttr));
        } else if (ctrl.type === "boolean") {
          card.appendChild(makeCheckRow(ctrl.label, Boolean(cur), (v) => patchTok(ctrl.key, v), keyAttr));
        } else {
          const fmt = (v) => ctrl.unit === "%" ? `${Math.round(v * 100)}%` : ctrl.unit === "px" ? `${v}px` : ctrl.unit === "x" ? `${v.toFixed(2)}x` : v.toFixed(2);
          card.appendChild(makeSliderRow(ctrl.label, Number(cur), ctrl.min, ctrl.max, ctrl.step, fmt, (v) => patchTok(ctrl.key, v), keyAttr));
        }
      }
      return card;
    };
    el.appendChild(renderSchemaGroup("surface", "Glass Surfaces & Opacity"));
    el.appendChild(renderSchemaGroup("bubble", "Bubbles, Contrast & Depth"));
  }
  function buildMediaSurfaceCard(surface, title) {
    const cfg = state.media[surface];
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<div class="card-title">${title}</div>`;
    const modeRow = document.createElement("div");
    modeRow.className = "row";
    modeRow.innerHTML = "<label>Mode</label>";
    const modeSel = document.createElement("select");
    modeSel.dataset.ctrl = `media.${surface}.mode`;
    for (const m of ["none", "image", "video", "slideshow"]) {
      const o = document.createElement("option");
      o.value = m;
      o.textContent = m;
      o.selected = cfg.mode === m;
      modeSel.appendChild(o);
    }
    modeSel.onchange = () => {
      state.media[surface].mode = modeSel.value;
      void commitAndSync(true);
      renderMediaPane();
    };
    modeRow.appendChild(modeSel);
    card.appendChild(modeRow);
    const handleBatchUpload = async (rawFiles) => {
      const files = rawFiles.filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
      if (!files.length) {
        setStatus("No supported image/video files selected.");
        return;
      }
      if (connState !== "connected") {
        setStatus("Open & reload web.whatsapp.com before uploading wallpapers.");
        return;
      }
      setStatus(`Uploading ${files.length} file(s) into OPFS/IDB vault\u2026`);
      const ids = [];
      let firstVid = null;
      for (const f of files) {
        const meta = await uploadFileToWaVault(f);
        if (meta) {
          if (meta.kind === "video" && !firstVid) firstVid = meta.id;
          else ids.push(meta.id);
        }
      }
      const storedCount = ids.length + (firstVid ? 1 : 0);
      if (storedCount === 0) {
        setStatus("Upload failed \u2014 reload web.whatsapp.com and try again.");
        return;
      }
      const live = state.media[surface];
      if (firstVid && ids.length === 0) {
        live.mode = "video";
        live.videoId = firstVid;
      } else if (ids.length === 1) {
        live.mode = "image";
        live.mediaId = ids[0];
      } else if (ids.length > 1) {
        live.mode = "slideshow";
        live.slides = ids;
      }
      await commitAndSync(true);
      renderMediaPane();
      setStatus(`Stored ${storedCount} asset(s) to ${surface} surface.`);
    };
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.multiple = true;
    fileInput.accept = "image/*,video/*";
    fileInput.dataset.filePicker = surface;
    fileInput.style.display = "none";
    fileInput.onchange = () => {
      void handleBatchUpload(Array.from(fileInput.files || []));
    };
    const folderInput = document.createElement("input");
    folderInput.type = "file";
    folderInput.multiple = true;
    folderInput.setAttribute("webkitdirectory", "");
    folderInput.accept = "image/*,video/*";
    folderInput.dataset.folderPicker = surface;
    folderInput.style.display = "none";
    folderInput.onchange = () => {
      void handleBatchUpload(Array.from(folderInput.files || []));
    };
    const pickRow = document.createElement("div");
    pickRow.className = "grid-2";
    const fBtn = document.createElement("button");
    fBtn.className = "chip-btn";
    fBtn.textContent = "Pick Files";
    fBtn.onclick = () => fileInput.click();
    const dirBtn = document.createElement("button");
    dirBtn.className = "chip-btn";
    dirBtn.textContent = "Import Folder";
    dirBtn.onclick = () => folderInput.click();
    pickRow.append(fBtn, dirBtn);
    card.append(fileInput, folderInput, pickRow);
    const fitRow = document.createElement("div");
    fitRow.className = "row";
    fitRow.innerHTML = "<label>Fit mode</label>";
    const fitSel = document.createElement("select");
    fitSel.dataset.ctrl = `media.${surface}.fit`;
    for (const [val, txt] of [["auto-trim", "Smart Auto-Trim"], ["cover", "Full-Bleed Cover"]]) {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = txt;
      o.selected = cfg.fit === val;
      fitSel.appendChild(o);
    }
    fitSel.onchange = () => {
      state.media[surface].fit = fitSel.value;
      void commitAndSync(true);
    };
    fitRow.appendChild(fitSel);
    card.appendChild(fitRow);
    card.append(
      makeSliderRow("Zoom", cfg.zoom, 100, 200, 2, (v) => `${v}%`, (v) => {
        state.media[surface].zoom = v;
        void commitAndSync(false);
      }, `media.${surface}.zoom`),
      makeSliderRow("Dim", cfg.dim, 0, 0.85, 0.02, (v) => `${Math.round(v * 100)}%`, (v) => {
        state.media[surface].dim = v;
        void commitAndSync(false);
      }, `media.${surface}.dim`),
      makeSliderRow("Blur", cfg.blur, 0, 24, 1, (v) => `${v}px`, (v) => {
        state.media[surface].blur = v;
        void commitAndSync(false);
      }, `media.${surface}.blur`),
      makeSliderRow("Interval (s)", cfg.intervalSec, 2, 120, 1, (v) => `${v}s`, (v) => {
        state.media[surface].intervalSec = v;
        void commitAndSync(false);
      }, `media.${surface}.intervalSec`),
      makeSliderRow("Crossfade (ms)", cfg.transitionMs, 0, 2500, 50, (v) => `${v}`, (v) => {
        state.media[surface].transitionMs = v;
        void commitAndSync(false);
      }, `media.${surface}.transitionMs`),
      makeCheckRow("Shuffle slides", cfg.shuffle, (v) => {
        state.media[surface].shuffle = v;
        void commitAndSync(true);
      }, `media.${surface}.shuffle`),
      makeCheckRow("Blur overscan", cfg.blurOverscan, (v) => {
        state.media[surface].blurOverscan = v;
        void commitAndSync(true);
      }, `media.${surface}.blurOverscan`),
      makeCheckRow("Pause when hidden", cfg.pauseWhenHidden, (v) => {
        state.media[surface].pauseWhenHidden = v;
        void commitAndSync(true);
      }, `media.${surface}.pauseWhenHidden`)
    );
    const btnRow = document.createElement("div");
    btnRow.className = "grid-2";
    const nextBtn = document.createElement("button");
    nextBtn.className = "chip-btn";
    nextBtn.textContent = "Next Slide";
    nextBtn.onclick = () => {
      void sendToWa({ type: "SLIDESHOW_NEXT", surface });
    };
    const clearBtn = document.createElement("button");
    clearBtn.className = "btn-danger";
    clearBtn.textContent = "Clear Surface";
    clearBtn.onclick = () => {
      const live = state.media[surface];
      live.mode = "none";
      live.mediaId = null;
      live.videoId = null;
      live.slides = [];
      void commitAndSync(true);
      renderMediaPane();
    };
    btnRow.append(nextBtn, clearBtn);
    card.appendChild(btnRow);
    return card;
  }
  function renderMediaPane() {
    const el = document.getElementById("pane-media");
    el.innerHTML = "";
    const chat = diag?.chat;
    if (chat?.id && state.chats[chat.id]?.media) {
      const warn = document.createElement("div");
      warn.className = "rule-item";
      warn.innerHTML = `<div class="muted" style="color:#fbbf24;">This chat (${escHtml(chat.displayName || chat.id)}) has its own wallpaper override.</div>`;
      const clr = document.createElement("button");
      clr.className = "chip-btn";
      clr.textContent = "Reset This Chat Wallpaper to Global";
      clr.onclick = () => {
        if (state.chats[chat.id]) {
          delete state.chats[chat.id].media;
          state.chats[chat.id].updatedAt = Date.now();
        }
        void commitAndSync(true).then(() => renderMediaPane());
      };
      warn.appendChild(clr);
      el.appendChild(warn);
    }
    el.appendChild(buildMediaSurfaceCard("chat", "Chat Background / Video / Slideshow"));
    el.appendChild(buildMediaSurfaceCard("sidebar", "Sidebar Background / Slideshow"));
    const vCard = document.createElement("div");
    vCard.className = "card";
    const list = diag?.mediaList || [];
    vCard.innerHTML = `<div class="card-title">Binary Vault Assets (${list.length})</div>`;
    if (!list.length) {
      vCard.innerHTML += '<div class="muted">No files stored yet. Upload here or drag-and-drop images/videos directly onto WhatsApp Web!</div>';
    } else {
      for (const m of list.slice(0, 20)) {
        const row = document.createElement("div");
        row.className = "media-item";
        row.innerHTML = `<span>${m.kind === "video" ? "\u{1F3AC}" : "\u{1F5BC}"} ${escHtml(m.name)} (${formatBytes(m.size)} \xB7 ${m.storage.toUpperCase()})</span>`;
        const useChat = document.createElement("button");
        useChat.className = "chip-btn";
        useChat.style.padding = "2px 5px";
        useChat.textContent = "Chat";
        useChat.title = "Apply to Chat Background";
        useChat.onclick = () => {
          if (m.kind === "video") {
            state.media.chat.mode = "video";
            state.media.chat.videoId = m.id;
          } else {
            state.media.chat.mode = "image";
            state.media.chat.mediaId = m.id;
          }
          void commitAndSync(true).then(() => renderMediaPane());
        };
        const useSide = document.createElement("button");
        useSide.className = "chip-btn";
        useSide.style.padding = "2px 5px";
        useSide.textContent = "Side";
        useSide.title = "Apply to Sidebar Background";
        useSide.onclick = () => {
          if (m.kind === "video") {
            state.media.sidebar.mode = "video";
            state.media.sidebar.videoId = m.id;
          } else {
            state.media.sidebar.mode = "image";
            state.media.sidebar.mediaId = m.id;
          }
          void commitAndSync(true).then(() => renderMediaPane());
        };
        const del = document.createElement("button");
        del.className = "btn-danger";
        del.style.padding = "2px 6px";
        del.textContent = "\xD7";
        del.onclick = async () => {
          await sendToWa({ type: "DELETE_MEDIA", id: m.id });
          await refreshDiag();
          renderMediaPane();
        };
        row.append(useChat, useSide, del);
        vCard.appendChild(row);
      }
    }
    el.appendChild(vCard);
  }
  function renderFxPane() {
    const el = document.getElementById("pane-fx");
    el.innerHTML = "";
    const fxCard = document.createElement("div");
    fxCard.className = "card";
    fxCard.innerHTML = '<div class="card-title">Global Atmospheric FX &amp; GLSL Shaders</div>';
    const grid = document.createElement("div");
    grid.className = "grid-3";
    for (const fx of ALL_FX_MODES) {
      const b = document.createElement("button");
      b.className = `chip-btn${state.fx.mode === fx ? " active" : ""}`;
      b.dataset.fx = fx;
      b.textContent = FX_LABELS[fx];
      b.onclick = () => {
        state.fx.mode = fx;
        void commitAndSync(true);
        renderFxPane();
      };
      grid.appendChild(b);
    }
    fxCard.appendChild(grid);
    const sideRow = document.createElement("div");
    sideRow.className = "row";
    sideRow.innerHTML = "<label>Sidebar FX</label>";
    const sideSel = document.createElement("select");
    for (const m of ["auto", ...ALL_FX_MODES]) {
      const o = document.createElement("option");
      o.value = m;
      o.textContent = m === "auto" ? "Auto (Follow Chat)" : FX_LABELS[m];
      o.selected = state.fx.sidebarMode === m;
      sideSel.appendChild(o);
    }
    sideSel.onchange = () => {
      state.fx.sidebarMode = sideSel.value;
      void commitAndSync(true);
    };
    sideRow.appendChild(sideSel);
    fxCard.appendChild(sideRow);
    const chat = diag?.chat;
    const chatFxRow = document.createElement("div");
    chatFxRow.className = "row";
    chatFxRow.innerHTML = `<label>This Chat FX</label>`;
    const chatFxSel = document.createElement("select");
    chatFxSel.disabled = !chat?.id;
    const curOv = chat?.id ? state.chats[chat.id]?.fxMode || "inherit" : "inherit";
    for (const m of ["inherit", ...ALL_FX_MODES]) {
      const o = document.createElement("option");
      o.value = m;
      o.textContent = m === "inherit" ? "Inherit Global" : FX_LABELS[m];
      o.selected = curOv === m;
      chatFxSel.appendChild(o);
    }
    chatFxSel.onchange = () => {
      if (!chat?.id) return;
      const fxVal = chatFxSel.value;
      state.chats[chat.id] = {
        ...state.chats[chat.id] || { updatedAt: Date.now() },
        label: chat.displayName || state.chats[chat.id]?.label,
        fxMode: fxVal,
        updatedAt: Date.now()
      };
      void commitAndSync(true);
      setStatus(`Set FX for ${chat.displayName || chat.id} -> ${fxVal}`);
    };
    chatFxRow.appendChild(chatFxSel);
    fxCard.appendChild(chatFxRow);
    fxCard.append(
      makeSliderRow("Density", state.fx.density, 0.2, 2, 0.1, (v) => `${v.toFixed(1)}\xD7`, (v) => {
        state.fx.density = v;
        void commitAndSync(false);
      }, "fx.density"),
      makeSliderRow("Speed", state.fx.speed, 0.3, 2.2, 0.1, (v) => `${v.toFixed(1)}\xD7`, (v) => {
        state.fx.speed = v;
        void commitAndSync(false);
      }, "fx.speed"),
      makeSliderRow("FPS cap", state.fx.fpsCap, 15, 60, 5, (v) => `${v}`, (v) => {
        state.fx.fpsCap = v;
        void commitAndSync(false);
      }, "fx.fpsCap"),
      makeSliderRow("Cap / frost pile-up", state.fx.capAccumulation, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => {
        state.fx.capAccumulation = v;
        void commitAndSync(false);
      }, "fx.capAccumulation"),
      makeSliderRow("Shed / drip rate", state.fx.dripChance, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => {
        state.fx.dripChance = v;
        void commitAndSync(false);
      }, "fx.dripChance"),
      makeCheckRow("Auto-match FX to wallpaper", state.fx.autoMatchWallpaper, (v) => {
        state.fx.autoMatchWallpaper = v;
        void commitAndSync(true);
      }, "fx.autoMatchWallpaper"),
      makeCheckRow("Compose bar edge FX", state.fx.composeAtmosphere, (v) => {
        state.fx.composeAtmosphere = v;
        void commitAndSync(true);
      }, "fx.composeAtmosphere"),
      makeCheckRow("Off-thread Worker", state.fx.preferWorker, (v) => {
        state.fx.preferWorker = v;
        void commitAndSync(true);
      }, "fx.preferWorker"),
      makeCheckRow("Keyword bursts", state.fx.keywordBursts, (v) => {
        state.fx.keywordBursts = v;
        void commitAndSync(true);
      }, "fx.keywordBursts"),
      makeCheckRow("Enter send pulse", state.fx.enterPulse, (v) => {
        state.fx.enterPulse = v;
        void commitAndSync(true);
      }, "fx.enterPulse"),
      makeCheckRow("Typing wave dots", state.fx.typingWave, (v) => {
        state.fx.typingWave = v;
        void commitAndSync(true);
      }, "fx.typingWave"),
      makeCheckRow("Chat enter anim", state.fx.chatEnterAnim, (v) => {
        state.fx.chatEnterAnim = v;
        void commitAndSync(true);
      }, "fx.chatEnterAnim")
    );
    const rotRow = document.createElement("div");
    rotRow.className = "row";
    rotRow.innerHTML = "<label>Auto-rotate mood FX</label>";
    const rotSel = document.createElement("select");
    for (const mins of [0, 2, 5, 10, 20, 30]) {
      const o = document.createElement("option");
      o.value = String(mins);
      o.textContent = mins === 0 ? "Off" : `Every ${mins} min`;
      o.selected = state.fx.autoRotateMinutes === mins;
      rotSel.appendChild(o);
    }
    rotSel.onchange = () => {
      state.fx.autoRotateMinutes = Number(rotSel.value);
      void commitAndSync(true);
    };
    rotRow.appendChild(rotSel);
    fxCard.appendChild(rotRow);
    const burstBtn = document.createElement("button");
    burstBtn.className = "btn-primary";
    burstBtn.textContent = "Test Celebratory Burst";
    burstBtn.onclick = () => {
      void sendToWa({ type: "TRIGGER_BURST", text: "congrats" });
    };
    const nextMoodBtn = document.createElement("button");
    nextMoodBtn.className = "chip-btn";
    nextMoodBtn.textContent = "Switch to Next Fitting FX";
    nextMoodBtn.onclick = async () => {
      const r = await sendToWa({ type: "STEP_MOOD_FX" });
      if (r?.ok) setStatus(`Switched mood FX -> ${r.fx}`);
    };
    fxCard.append(burstBtn, nextMoodBtn);
    el.appendChild(fxCard);
    const audCard = document.createElement("div");
    audCard.className = "card";
    audCard.innerHTML = '<div class="card-title">Procedural Ambient Audio</div>';
    const ag = document.createElement("div");
    ag.className = "grid-2";
    for (const m of ["off", "rain", "fireplace", "wind"]) {
      const b = document.createElement("button");
      b.className = `chip-btn${state.audio.mode === m ? " active" : ""}`;
      b.textContent = m[0].toUpperCase() + m.slice(1);
      b.onclick = () => {
        state.audio.mode = m;
        void commitAndSync(true);
        renderFxPane();
      };
      ag.appendChild(b);
    }
    audCard.appendChild(ag);
    audCard.append(
      makeSliderRow("Volume", state.audio.volume, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => {
        state.audio.volume = v;
        void commitAndSync(false);
      }, "audio.volume"),
      makeCheckRow("Auto-duck on voice notes", state.audio.autoDuck, (v) => {
        state.audio.autoDuck = v;
        void commitAndSync(true);
      }, "audio.autoDuck")
    );
    el.appendChild(audCard);
  }
  function renderScenesPane() {
    const el = document.getElementById("pane-scenes");
    el.innerHTML = "";
    const sCard = document.createElement("div");
    sCard.className = "card";
    sCard.innerHTML = '<div class="card-title">Time-of-Day &amp; Weather Sync</div>';
    sCard.appendChild(makeCheckRow("Auto Time-of-Day scene", state.scenes.autoTimeOfDay, (v) => {
      state.scenes.autoTimeOfDay = v;
      void commitAndSync(true);
    }));
    const sg = document.createElement("div");
    sg.className = "grid-2";
    for (const id of ["manual", "morning", "day", "sunset", "night"]) {
      const b = document.createElement("button");
      b.className = `chip-btn${state.scenes.activeScene === id ? " active" : ""}`;
      b.textContent = id === "manual" ? "Manual" : `${SCENE_PRESETS[id].name} (${SCENE_PRESETS[id].hours})`;
      b.onclick = () => {
        state.scenes.activeScene = id;
        state.scenes.autoTimeOfDay = false;
        void commitAndSync(true);
        renderScenesPane();
      };
      sg.appendChild(b);
    }
    sCard.appendChild(sg);
    const wRow = document.createElement("div");
    wRow.className = "row";
    wRow.innerHTML = "<label>Weather / Season</label>";
    const wSel = document.createElement("select");
    for (const w of ["none", "live", "clear", "rain", "snow", "spring", "autumn"]) {
      const o = document.createElement("option");
      o.value = w;
      o.textContent = w === "live" ? "Live Local (Open-Meteo)" : w[0].toUpperCase() + w.slice(1);
      o.selected = state.scenes.weatherSync === w;
      wSel.appendChild(o);
    }
    wSel.onchange = async () => {
      state.scenes.weatherSync = wSel.value;
      await commitAndSync(true);
      if (wSel.value === "live") {
        const r = await sendToWa({ type: "SYNC_LIVE_WEATHER" });
        setStatus(r?.ok ? `Live weather FX: ${r.fx}` : `Weather sync unavailable: ${r?.error || "offline"}`);
      }
    };
    wRow.appendChild(wSel);
    sCard.appendChild(wRow);
    el.appendChild(sCard);
    const uCard = document.createElement("div");
    uCard.className = "card";
    uCard.innerHTML = '<div class="card-title">UX Modes &amp; Startup Splash</div>';
    uCard.append(
      makeCheckRow("Zen Focus Mode (collapse sidebar)", state.ux.focusMode, (v) => {
        state.ux.focusMode = v;
        void commitAndSync(true);
      }),
      makeCheckRow("Privacy Blur (hover unblurs)", state.ux.privacyBlur, (v) => {
        state.ux.privacyBlur = v;
        void commitAndSync(true);
      }),
      makeCheckRow("Unread badge neon glow", state.ux.showUnreadGlow, (v) => {
        state.ux.showUnreadGlow = v;
        void commitAndSync(true);
      }),
      makeCheckRow("Startup splash animation", state.ux.splashEnabled, (v) => {
        state.ux.splashEnabled = v;
        void commitAndSync(true);
      })
    );
    const actGrid = document.createElement("div");
    actGrid.className = "grid-2";
    const palBtn = document.createElement("button");
    palBtn.className = "chip-btn";
    palBtn.textContent = "Ctrl+K Palette";
    palBtn.onclick = () => {
      void sendToWa({ type: "OPEN_PALETTE" });
    };
    const inspBtn = document.createElement("button");
    inspBtn.className = "chip-btn";
    inspBtn.textContent = "Point & Paint";
    inspBtn.onclick = () => {
      void sendToWa({ type: "TOGGLE_INSPECTOR", force: true });
    };
    const snapBtn = document.createElement("button");
    snapBtn.className = "chip-btn";
    snapBtn.textContent = "Save Snapshot A";
    snapBtn.onclick = () => {
      void sendToWa({ type: "CAPTURE_SNAPSHOT_A" });
      setStatus("Saved Snapshot A");
    };
    const cmpBtn = document.createElement("button");
    cmpBtn.className = "btn-primary";
    cmpBtn.textContent = "A/B Compare";
    cmpBtn.onclick = () => {
      void sendToWa({ type: "TOGGLE_COMPARE" });
    };
    actGrid.append(palBtn, inspBtn, snapBtn, cmpBtn);
    uCard.appendChild(actGrid);
    el.appendChild(uCard);
  }
  function renderRulesPane() {
    const el = document.getElementById("pane-rules");
    el.innerHTML = "";
    const addCard = document.createElement("div");
    addCard.className = "card";
    addCard.innerHTML = '<div class="card-title">Rule-Based Chat Groups</div>';
    const nameIn = document.createElement("input");
    nameIn.type = "text";
    nameIn.placeholder = "Rule name (e.g. Work Groups)";
    const matchSel = document.createElement("select");
    for (const m of ["groups", "favorites", "contains", "regex"]) {
      const o = document.createElement("option");
      o.value = m;
      o.textContent = m;
      matchSel.appendChild(o);
    }
    const patIn = document.createElement("input");
    patIn.type = "text";
    patIn.placeholder = "Pattern (for contains / regex)";
    const fxSel = document.createElement("select");
    for (const m of ["inherit", ...ALL_FX_MODES]) {
      const o = document.createElement("option");
      o.value = m;
      o.textContent = m === "inherit" ? "FX: Inherit" : `FX: ${FX_LABELS[m]}`;
      fxSel.appendChild(o);
    }
    const addRow = document.createElement("div");
    addRow.className = "row";
    addRow.append(matchSel, fxSel);
    const addBtn = document.createElement("button");
    addBtn.className = "btn-primary";
    addBtn.textContent = "Add Rule";
    addBtn.onclick = () => {
      const rule = {
        id: makeId("rule"),
        name: nameIn.value.trim() || `${matchSel.value} rule`,
        enabled: true,
        matchType: matchSel.value,
        pattern: patIn.value.trim(),
        priority: 10 + state.rules.length,
        fxMode: fxSel.value
      };
      state.rules.push(rule);
      void commitAndSync(true);
      renderRulesPane();
    };
    addCard.append(nameIn, patIn, addRow, addBtn);
    el.appendChild(addCard);
    const listCard = document.createElement("div");
    listCard.className = "card";
    listCard.innerHTML = `<div class="card-title">Active Rules (${state.rules.length})</div>`;
    if (!state.rules.length) {
      listCard.innerHTML += '<div class="muted">No rules yet. Match all Groups, Favorites, substrings, or regex patterns.</div>';
    }
    for (const r of state.rules) {
      const item = document.createElement("div");
      item.className = "rule-item";
      item.innerHTML = `<div class="row"><strong>${escHtml(r.name)}</strong><span class="muted">${escHtml(r.matchType)}${r.pattern ? `: ${escHtml(r.pattern)}` : ""}</span></div>
      <div class="muted">FX: ${escHtml(r.fxMode || "inherit")} \xB7 Priority: ${r.priority}</div>`;
      const del = document.createElement("button");
      del.className = "btn-danger";
      del.textContent = "Remove";
      del.onclick = () => {
        state.rules = state.rules.filter((x) => x.id !== r.id);
        void commitAndSync(true);
        renderRulesPane();
      };
      item.appendChild(del);
      listCard.appendChild(item);
    }
    el.appendChild(listCard);
  }
  function renderSystemPane() {
    const el = document.getElementById("pane-system");
    el.innerHTML = "";
    const tel = diag?.telemetry;
    const monCard = document.createElement("div");
    monCard.className = "card";
    monCard.innerHTML = '<div class="card-title">Live Resource Monitor</div>';
    const kv = document.createElement("div");
    kv.className = "kv-grid";
    const items = [
      ["Vault Backend", (tel?.vault?.backend || "\u2014").toUpperCase()],
      ["Vault Disk", formatBytes(tel?.vault?.totalBlobBytes || 0)],
      ["Files Stored", String(tel?.vault?.fileCount ?? 0)],
      ["Blob URL RAM", formatBytes(tel?.vault?.blobUrlCacheBytes || 0)],
      ["Settings JSON", formatBytes(tel?.vault?.storageLocalBytes || 0)],
      ["Base64 Leaks", String(tel?.vault?.base64Leaks ?? 0)],
      ["FX Backend", tel?.fxBackend || "idle"],
      ["FX Frame Cost", `${tel?.fxFrameMs ?? 0} ms (${tel?.budgetPct60Hz ?? 0}%)`],
      ["Canvas Buffer", formatBytes(tel?.canvasBufferBytes || 0)],
      ["GPU Load Tier", tel?.gpuLoadTier || "Idle"]
    ];
    for (const [k, v] of items) {
      const cell = document.createElement("div");
      cell.className = "kv";
      cell.innerHTML = `<div class="kv-k">${k}</div><div class="kv-v">${v}</div>`;
      kv.appendChild(cell);
    }
    monCard.appendChild(kv);
    if (tel?.chromiumNote) {
      const note = document.createElement("div");
      note.className = "muted";
      note.textContent = tel.chromiumNote;
      monCard.appendChild(note);
    }
    const mBtns = document.createElement("div");
    mBtns.className = "grid-2";
    const sweepBtn = document.createElement("button");
    sweepBtn.className = "chip-btn";
    sweepBtn.textContent = "Sweep Orphans";
    sweepBtn.onclick = async () => {
      const r = await sendToWa({ type: "SWEEP_ORPHANS", minAgeMs: 0 });
      setStatus(`Swept ${r?.removed ?? 0} orphan(s), freed ${formatBytes(Number(r?.freedBytes || 0))}`);
      await refreshDiag();
      renderSystemPane();
    };
    const clearBtn = document.createElement("button");
    clearBtn.className = "btn-danger";
    clearBtn.textContent = "Clear Media Vault";
    clearBtn.onclick = async () => {
      const r = await sendToWa({ type: "CLEAR_MEDIA" });
      setStatus(`Cleared ${r?.removed ?? 0} vault file(s).`);
      await refreshDiag();
      renderSystemPane();
    };
    mBtns.append(sweepBtn, clearBtn);
    monCard.appendChild(mBtns);
    el.appendChild(monCard);
    const selCard = document.createElement("div");
    selCard.className = "card";
    const selRep = diag?.selectors;
    selCard.innerHTML = `<div class="card-title">Selectors \xB7 ${Math.round((selRep?.overallConfidence || 0) * 100)}% ${selRep?.safeMode ? "(SAFE MODE)" : "(Healthy)"}</div>`;
    const sb = document.createElement("div");
    sb.className = "grid-2";
    const hlBtn = document.createElement("button");
    hlBtn.className = "chip-btn";
    hlBtn.textContent = "Highlight Regions";
    hlBtn.onclick = () => {
      void sendToWa({ type: "HIGHLIGHT_REGIONS", show: true, ms: 4e3 });
    };
    const refBtn = document.createElement("button");
    refBtn.className = "chip-btn";
    refBtn.textContent = "Refresh Scan";
    refBtn.onclick = async () => {
      await refreshDiag();
      renderSystemPane();
    };
    sb.append(hlBtn, refBtn);
    selCard.appendChild(sb);
    for (const r of (selRep?.regions || []).slice(0, 10)) {
      const row = document.createElement("div");
      row.className = "region-row";
      row.innerHTML = `<span>${r.label}</span><span class="${r.matched ? "badge-ok" : "badge-miss"}">${r.matched ? `${Math.round(r.confidence * 100)}% (${r.count})` : "Missing"}</span>`;
      selCard.appendChild(row);
    }
    el.appendChild(selCard);
    const bunCard = document.createElement("div");
    bunCard.className = "card";
    bunCard.innerHTML = '<div class="card-title">Portable .watheme Bundle</div>';
    let includeMedia = true;
    bunCard.appendChild(makeCheckRow("Embed media blobs in bundle", includeMedia, (v) => {
      includeMedia = v;
    }));
    const previewHost = document.createElement("div");
    previewHost.dataset.bundlePreview = "true";
    const showPreview = (name, preview, mediaCount) => {
      lastBundlePreview = { name, preview, mediaCount };
      previewHost.className = "rule-item";
      previewHost.innerHTML = `
      <div class="row">
        <strong>${escHtml(name)}</strong>
        <span style="display:flex;gap:3px;">${preview.map((c) => `<i style="width:14px;height:14px;border-radius:4px;background:${escHtml(c)};border:1px solid #fff3"></i>`).join("")}</span>
      </div>
      <div class="muted">${mediaCount} embedded media asset(s) restored to vault</div>`;
    };
    if (lastBundlePreview) {
      showPreview(lastBundlePreview.name, lastBundlePreview.preview, lastBundlePreview.mediaCount);
    }
    const ta = document.createElement("textarea");
    ta.className = "bundle-box";
    ta.placeholder = "Exported .watheme JSON appears here, or load/paste a .watheme file\u2026";
    const fileIn = document.createElement("input");
    fileIn.type = "file";
    fileIn.accept = ".watheme,.json,application/json";
    fileIn.style.display = "none";
    fileIn.onchange = async () => {
      const f = fileIn.files?.[0];
      if (!f) return;
      ta.value = await f.text();
      const r = await sendToWa({ type: "IMPORT_BUNDLE", bundle: ta.value });
      if (r?.ok) {
        showPreview(String(r.name || f.name), r.preview || ["#111", "#222", "#38d9a9"], Number(r.mediaImported || 0));
        setStatus(`Imported "${r.name}" (${r.mediaImported} media files)`);
        await refreshDiag();
        renderActiveTab();
      } else {
        setStatus(`Import failed: ${r?.error || "invalid bundle"}`);
      }
    };
    const bBtns = document.createElement("div");
    bBtns.className = "grid-2";
    const expBtn = document.createElement("button");
    expBtn.className = "chip-btn";
    expBtn.textContent = "Download .watheme";
    expBtn.onclick = async () => {
      const r = await sendToWa({ type: "EXPORT_BUNDLE", includeMedia });
      if (r?.ok) {
        const json = JSON.stringify(r.bundle, null, 2);
        ta.value = json;
        const b = r.bundle;
        showPreview(b.name || "Exported Theme", b.preview || ["#111", "#222", "#38d9a9"], b.media?.length || 0);
        const blob = new Blob([json], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `wa-studio-${state.pack}.watheme`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        setStatus(`Downloaded .watheme (${b.media?.length || 0} media embedded)`);
      }
    };
    const pickBtn = document.createElement("button");
    pickBtn.className = "chip-btn";
    pickBtn.textContent = "Load .watheme File";
    pickBtn.onclick = () => fileIn.click();
    const impBtn = document.createElement("button");
    impBtn.className = "btn-primary";
    impBtn.textContent = "Import Textarea JSON";
    impBtn.onclick = async () => {
      const r = await sendToWa({ type: "IMPORT_BUNDLE", bundle: ta.value });
      if (r?.ok) {
        showPreview(String(r.name || "Imported"), r.preview || ["#111", "#222", "#38d9a9"], Number(r.mediaImported || 0));
        setStatus(`Imported "${r.name}" (${r.mediaImported} media files)`);
        await refreshDiag();
        renderActiveTab();
      } else {
        setStatus(`Import failed: ${r?.error || "invalid bundle"}`);
      }
    };
    bBtns.append(expBtn, pickBtn);
    bunCard.append(fileIn, bBtns, ta, impBtn, previewHost);
    el.appendChild(bunCard);
  }
  function renderActiveTab() {
    renderHeader();
    if (activeTab === "style") renderStylePane();
    else if (activeTab === "media") renderMediaPane();
    else if (activeTab === "fx") renderFxPane();
    else if (activeTab === "scenes") renderScenesPane();
    else if (activeTab === "rules") renderRulesPane();
    else if (activeTab === "system") renderSystemPane();
  }
  async function refreshDiag() {
    const mySeq = localSeq;
    const tab = await getWaTab();
    if (!tab?.id) {
      connState = "no-tab";
      diag = null;
      renderHeader();
      return;
    }
    const res = await sendToWa({ type: "GET_DIAGNOSTIC" });
    if (res?.ok) {
      connState = "connected";
      diag = res;
      if (res.state && mySeq === localSeq && !persistTimer && !previewTimer) {
        state = sanitizeState(res.state);
      }
    } else {
      connState = "stale-tab";
      diag = null;
    }
    renderHeader();
  }
  function ensureReconnectLoop() {
    if (reconnectTimer) return;
    reconnectTimer = setInterval(() => {
      if (connState !== "connected") {
        void refreshDiag().then(() => {
          if (connState === "connected") renderActiveTab();
        });
      }
    }, 2e3);
  }
  function bindChrome() {
    document.getElementById("activeChatChip").onclick = async () => {
      if (connState !== "stale-tab") return;
      const tab = await getWaTab();
      if (tab?.id) await chrome.tabs.reload(tab.id);
      setStatus("Reloading WhatsApp Web tab\u2026");
    };
    document.getElementById("tabBar").addEventListener("click", (e) => {
      const btn = e.target.closest(".tab");
      if (!btn?.dataset.tab) return;
      activeTab = btn.dataset.tab;
      document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === btn));
      document.querySelectorAll(".pane").forEach((p) => p.classList.toggle("active", p.id === `pane-${activeTab}`));
      renderActiveTab();
    });
    document.getElementById("spMaster").onchange = (e) => {
      state.enabled = e.target.checked;
      void commitAndSync(true);
    };
    document.getElementById("btnUndo").onclick = async () => {
      await sendToWa({ type: "UNDO" });
      await refreshDiag();
      renderActiveTab();
      setStatus("Undid last change");
    };
    document.getElementById("btnRedo").onclick = async () => {
      await sendToWa({ type: "REDO" });
      await refreshDiag();
      renderActiveTab();
      setStatus("Redid change");
    };
    document.getElementById("btnCompare").onclick = async () => {
      await sendToWa({ type: "TOGGLE_COMPARE" });
      setStatus("Toggled A/B Split Compare");
    };
  }
  async function init() {
    const res = await chrome.storage.local.get(STORAGE_KEYS.STATE);
    if (res[STORAGE_KEYS.STATE]) state = sanitizeState(res[STORAGE_KEYS.STATE]);
    bindChrome();
    await refreshDiag();
    renderActiveTab();
    setStatus(statusMsg);
    ensureReconnectLoop();
    chrome.tabs?.onActivated?.addListener(() => {
      void refreshDiag();
    });
    chrome.tabs?.onUpdated?.addListener((_id, info, tab) => {
      if (info.status === "complete" && tab.url?.startsWith("https://web.whatsapp.com")) {
        void refreshDiag().then(() => renderActiveTab());
      }
    });
    const flushOnClose = () => {
      if (persistTimer || previewTimer) {
        flushTimers();
        void sendToWa({ type: "SET_STATE", state, scope: "all", recordHistory: true });
        void chrome.storage.local.set({ [STORAGE_KEYS.STATE]: state });
      }
    };
    window.addEventListener("pagehide", flushOnClose);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushOnClose();
    });
    chrome.storage.onChanged.addListener((changes, area) => {
      const incoming = changes[STORAGE_KEYS.STATE]?.newValue;
      if (area === "local" && incoming && !persistTimer && !previewTimer && pendingSyncCount === 0) {
        if (typeof incoming.updatedAt === "number" && incoming.updatedAt <= state.updatedAt) return;
        state = sanitizeState(incoming);
        renderHeader();
      }
    });
  }
  void init();
})();
