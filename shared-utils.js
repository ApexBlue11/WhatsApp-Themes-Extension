// Shared helpers, loaded before popup.js (popup.html), before content.js
// (manifest.json content_scripts order), and via importScripts in background.js.
// Keep this file free of top-level window/document references so it runs in all MV3 contexts.

const WA_DEBUG = false;
const WA_STORAGE_VERSION = 3;
const WA_MEDIA_PREFIX = "wa_media_";
const WA_SLIDESHOW_MAX_IMAGES = 30;

function waLog(...args) {
  if (WA_DEBUG) console.log("[WA Themes]", ...args);
}

function waWarn(...args) {
  console.warn("[WA Themes]", ...args);
}

function waError(...args) {
  console.error("[WA Themes]", ...args);
}

// ---------------------------------------------------------------------------
// CANONICAL DEFAULTS & CURATED PRESETS
// ---------------------------------------------------------------------------
const WA_DEFAULTS = {
  storageVersion:          WA_STORAGE_VERSION,
  enabled:                 true,
  outBubbleColor:          "#144d37",
  outBubbleOpacity:        100,
  blurOutBubble:           false,
  inBubbleColor:           "#242626",
  inBubbleOpacity:         100,
  blurInBubble:            false,
  blurIntensity:           8,
  hideTranslucentTails:    true,
  fontFamily:              "",
  fontSize:                14,
  headerColor:             "#202c33",
  convHeaderOpacity:       100,
  convHeaderBlur:          0,
  composeFooterColor:      "#202c33",
  composeFooterOpacity:    100,
  composeFooterBlur:       0,
  composeBoxColor:         "#242626",
  composeBoxOpacity:       100,
  composeBoxBlur:          0,
  navStripColor:           "#202c33",
  navStripOpacity:         100,
  navStripBlur:            0,
  chatlistHeaderColor:     "#202c33",
  chatlistHeaderOpacity:   100,
  chatlistHeaderBlur:      0,
  globalWallpaper:         null,
  chatBgTintColor:         "#0b141a",
  chatBgTintOpacity:       0,
  chatBgZoom:              100,
  sidebarWallpaper:        null,
  sidebarTintColor:        "#111b21",
  sidebarTintOpacity:      0,
  sidebarBgZoom:           100,
  autoCropWallpaperBars:   true,
  blurSidebar:             false,
  sidebarBlurIntensity:    8,
  sidebarColor:            "#111b21",
  chatCardBgColor:         "#1d1f1f",
  chatCardOpacity:         100,
  chatCardBlur:            false,
  chatCardBlurIntensity:   4,
  floatingCards:           false,
  glassRim:                true,
  autoTextContrast:        true,
  zenUiMode:               false,
  chatAnimations:          true,
  startupAnimation:        "aurora",
  weatherEffect:           "off",
  weatherDensity:          45,
  weatherBubbleFX:         true,
  weatherDripRate:         25,
  weatherSnowPile:         65,
  sidebarWeatherEffect:    "inherit",
  sidebarWeatherDensity:   35,
  sidebarWeatherCards:     true,
  hideGetAppBanner:        false,
  pauseVideoWhenHidden:    true,
  pauseVideoWhenUnfocused: false,
  performanceMode:         false,
  livePreview:             true,
};

const WA_PRESETS = {
  "antigravity-zen": {
    label: "Antigravity Zen",
    values: {
      outBubbleColor: "#0e4d45", outBubbleOpacity: 74, blurOutBubble: true,
      inBubbleColor: "#141b24", inBubbleOpacity: 72, blurInBubble: true,
      blurIntensity: 14, hideTranslucentTails: true,
      headerColor: "#0d1117", convHeaderOpacity: 42, convHeaderBlur: 16,
      composeFooterColor: "#0d1117", composeFooterOpacity: 0, composeFooterBlur: 0,
      composeBoxColor: "#161f2c", composeBoxOpacity: 58, composeBoxBlur: 16,
      navStripColor: "#0b0f16", navStripOpacity: 36, navStripBlur: 14,
      chatlistHeaderColor: "#0d1117", chatlistHeaderOpacity: 36, chatlistHeaderBlur: 14,
      chatBgTintColor: "#080c12", chatBgTintOpacity: 20,
      sidebarTintColor: "#080c12", sidebarTintOpacity: 18, blurSidebar: false,
      sidebarColor: "#0d1117",
      chatCardBgColor: "#151d28", chatCardOpacity: 38, chatCardBlur: true, chatCardBlurIntensity: 8,
      floatingCards: true, glassRim: true, zenUiMode: true, hideGetAppBanner: true, chatAnimations: true,
    },
  },
  "wa-dark": {
    label: "WhatsApp Default",
    values: {
      outBubbleColor: "#144d37", outBubbleOpacity: 100, blurOutBubble: false,
      inBubbleColor: "#242626", inBubbleOpacity: 100, blurInBubble: false,
      blurIntensity: 8, hideTranslucentTails: true,
      headerColor: "#202c33", convHeaderOpacity: 100, convHeaderBlur: 0,
      composeFooterColor: "#202c33", composeFooterOpacity: 100, composeFooterBlur: 0,
      composeBoxColor: "#242626", composeBoxOpacity: 100, composeBoxBlur: 0,
      navStripColor: "#202c33", navStripOpacity: 100, navStripBlur: 0,
      chatlistHeaderColor: "#202c33", chatlistHeaderOpacity: 100, chatlistHeaderBlur: 0,
      chatBgTintColor: "#0b141a", chatBgTintOpacity: 0,
      sidebarTintColor: "#111b21", sidebarTintOpacity: 0, blurSidebar: false,
      sidebarColor: "#111b21",
      chatCardBgColor: "#1d1f1f", chatCardOpacity: 100, chatCardBlur: false, chatCardBlurIntensity: 4,
      floatingCards: false, glassRim: false, zenUiMode: false, hideGetAppBanner: false,
    },
  },
  "midnight-glass": {
    label: "Midnight Glass",
    values: {
      outBubbleColor: "#134e4a", outBubbleOpacity: 74, blurOutBubble: true,
      inBubbleColor: "#1e293b", inBubbleOpacity: 74, blurInBubble: true,
      blurIntensity: 10, hideTranslucentTails: true,
      headerColor: "#0f172a", convHeaderOpacity: 52, convHeaderBlur: 14,
      composeFooterColor: "#0f172a", composeFooterOpacity: 0, composeFooterBlur: 0,
      composeBoxColor: "#1e293b", composeBoxOpacity: 56, composeBoxBlur: 14,
      navStripColor: "#0b1220", navStripOpacity: 48, navStripBlur: 12,
      chatlistHeaderColor: "#0f172a", chatlistHeaderOpacity: 48, chatlistHeaderBlur: 12,
      chatBgTintColor: "#090d16", chatBgTintOpacity: 24,
      sidebarTintColor: "#0f172a", sidebarTintOpacity: 22, blurSidebar: false,
      sidebarColor: "#0b1220",
      chatCardBgColor: "#1e293b", chatCardOpacity: 44, chatCardBlur: true, chatCardBlurIntensity: 6,
      floatingCards: true, glassRim: true, zenUiMode: true,
    },
  },
  "emerald-frosted": {
    label: "Emerald Frosted",
    values: {
      outBubbleColor: "#0d5c46", outBubbleOpacity: 80, blurOutBubble: true,
      inBubbleColor: "#1a2529", inBubbleOpacity: 76, blurInBubble: true,
      blurIntensity: 9, hideTranslucentTails: true,
      headerColor: "#112224", convHeaderOpacity: 60, convHeaderBlur: 12,
      composeFooterColor: "#112224", composeFooterOpacity: 0, composeFooterBlur: 0,
      composeBoxColor: "#152a2e", composeBoxOpacity: 62, composeBoxBlur: 12,
      navStripColor: "#0d1b1e", navStripOpacity: 54, navStripBlur: 10,
      chatlistHeaderColor: "#112224", chatlistHeaderOpacity: 54, chatlistHeaderBlur: 10,
      chatBgTintColor: "#061412", chatBgTintOpacity: 18,
      sidebarTintColor: "#0b1b1c", sidebarTintOpacity: 20, blurSidebar: false,
      sidebarColor: "#0f1d20",
      chatCardBgColor: "#16262a", chatCardOpacity: 48, chatCardBlur: false, chatCardBlurIntensity: 4,
      floatingCards: true, glassRim: true, zenUiMode: true,
    },
  },
  "amoled-minimal": {
    label: "AMOLED Black",
    values: {
      outBubbleColor: "#0b3b2e", outBubbleOpacity: 100, blurOutBubble: false,
      inBubbleColor: "#141414", inBubbleOpacity: 100, blurInBubble: false,
      blurIntensity: 4, hideTranslucentTails: false,
      headerColor: "#000000", convHeaderOpacity: 100, convHeaderBlur: 0,
      composeFooterColor: "#000000", composeFooterOpacity: 100, composeFooterBlur: 0,
      composeBoxColor: "#121212", composeBoxOpacity: 100, composeBoxBlur: 0,
      navStripColor: "#000000", navStripOpacity: 100, navStripBlur: 0,
      chatlistHeaderColor: "#000000", chatlistHeaderOpacity: 100, chatlistHeaderBlur: 0,
      chatBgTintColor: "#000000", chatBgTintOpacity: 0,
      sidebarTintColor: "#000000", sidebarTintOpacity: 0, blurSidebar: false,
      sidebarColor: "#000000",
      chatCardBgColor: "#090909", chatCardOpacity: 100, chatCardBlur: false, chatCardBlurIntensity: 2,
      floatingCards: false, glassRim: false, zenUiMode: false,
    },
  },
  "oceanic-breeze": {
    label: "Oceanic Translucent",
    values: {
      outBubbleColor: "#0f4c5c", outBubbleOpacity: 78, blurOutBubble: true,
      inBubbleColor: "#1b2838", inBubbleOpacity: 76, blurInBubble: true,
      blurIntensity: 8, hideTranslucentTails: true,
      headerColor: "#0c1b2a", convHeaderOpacity: 55, convHeaderBlur: 14,
      composeFooterColor: "#0c1b2a", composeFooterOpacity: 0, composeFooterBlur: 0,
      composeBoxColor: "#142638", composeBoxOpacity: 56, composeBoxBlur: 14,
      navStripColor: "#091522", navStripOpacity: 50, navStripBlur: 10,
      chatlistHeaderColor: "#0c1b2a", chatlistHeaderOpacity: 50, chatlistHeaderBlur: 12,
      chatBgTintColor: "#06111c", chatBgTintOpacity: 20,
      sidebarTintColor: "#0b1929", sidebarTintOpacity: 20, blurSidebar: false,
      sidebarColor: "#0c1b2a",
      chatCardBgColor: "#142638", chatCardOpacity: 46, chatCardBlur: false, chatCardBlurIntensity: 4,
      floatingCards: true, glassRim: true, zenUiMode: true,
    },
  },
  "warm-dusk": {
    label: "Warm Dusk",
    values: {
      outBubbleColor: "#4a2545", outBubbleOpacity: 84, blurOutBubble: true,
      inBubbleColor: "#2a2124", inBubbleOpacity: 82, blurInBubble: true,
      blurIntensity: 8, hideTranslucentTails: true,
      headerColor: "#1e161b", convHeaderOpacity: 62, convHeaderBlur: 10,
      composeFooterColor: "#1e161b", composeFooterOpacity: 0, composeFooterBlur: 0,
      composeBoxColor: "#261c21", composeBoxOpacity: 60, composeBoxBlur: 12,
      navStripColor: "#181116", navStripOpacity: 58, navStripBlur: 8,
      chatlistHeaderColor: "#1e161b", chatlistHeaderOpacity: 58, chatlistHeaderBlur: 10,
      chatBgTintColor: "#140d11", chatBgTintOpacity: 20,
      sidebarTintColor: "#1a1116", sidebarTintOpacity: 20, blurSidebar: false,
      sidebarColor: "#181216",
      chatCardBgColor: "#261c21", chatCardOpacity: 52, chatCardBlur: false, chatCardBlurIntensity: 4,
      floatingCards: true, glassRim: true, zenUiMode: true,
    },
  },
};

function mergeDefaults(stored) {
  return Object.assign({}, WA_DEFAULTS, stored || {});
}

// ---------------------------------------------------------------------------
// COLOR & MATH UTILITIES
// ---------------------------------------------------------------------------
function clamp(value, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

function normalizeHex(hex, fallback = "#000000") {
  if (typeof hex !== "string") return fallback;
  let clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  return "#" + clean.toLowerCase();
}

function hexToRgba(hex, alpha = 1) {
  const safeHex = normalizeHex(hex, "#000000").slice(1);
  const r = parseInt(safeHex.slice(0, 2), 16);
  const g = parseInt(safeHex.slice(2, 4), 16);
  const b = parseInt(safeHex.slice(4, 6), 16);
  const a = clamp(alpha, 0, 1);
  return `rgba(${r},${g},${b},${Number(a.toFixed(3))})`;
}

/**
 * WCAG relative luminance (0 = black, 1 = white) used for auto-contrast bubble text.
 */
function hexLuminance(hex) {
  const safeHex = normalizeHex(hex, "#000000").slice(1);
  const channels = [0, 2, 4].map((idx) => {
    const v = parseInt(safeHex.slice(idx, idx + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function hexToRgbTuple(hex, fallback = "#000000") {
  const safe = normalizeHex(hex, fallback).slice(1);
  return [
    parseInt(safe.slice(0, 2), 16),
    parseInt(safe.slice(2, 4), 16),
    parseInt(safe.slice(4, 6), 16),
  ];
}

function rgbLuminance(r, g, b) {
  const ch = [r, g, b].map((v) => {
    const n = clamp(v, 0, 255) / 255;
    return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/**
 * WCAG 2.1 contrast-ratio solver for translucent bubbles composited over a backdrop.
 * Returns "dark" | "shadow" | "".
 */
function computeContrastMode(bubbleHex, opacityPct = 100, backdropHex = "#101820") {
  const a = clamp(opacityPct, 0, 100) / 100;
  const [br, bg, bb] = hexToRgbTuple(bubbleHex, "#242626");
  const [kr, kg, kb] = hexToRgbTuple(backdropHex, "#101820");
  const cr = br * a + kr * (1 - a);
  const cg = bg * a + kg * (1 - a);
  const cb = bb * a + kb * (1 - a);
  const lumBg = rgbLuminance(cr, cg, cb);
  const lumDarkText = rgbLuminance(17, 27, 33);   // #111b21
  const lumLightText = rgbLuminance(233, 237, 239); // #e9edef
  const ratioDark = (Math.max(lumBg, lumDarkText) + 0.05) / (Math.min(lumBg, lumDarkText) + 0.05);
  const ratioLight = (Math.max(lumBg, lumLightText) + 0.05) / (Math.min(lumBg, lumLightText) + 0.05);
  if (ratioDark > ratioLight && ratioDark >= 4.2 && a >= 0.4) return "dark";
  if (a < 0.74) return "shadow";
  return "";
}

const VALID_STARTUP_MODES = new Set(["aurora", "minimal", "off"]);
const VALID_WEATHER_MODES = new Set(["off", "snow", "rain", "sakura"]);
const VALID_SIDEBAR_WEATHER_MODES = new Set(["inherit", "off", "snow", "rain", "sakura"]);
const SAFE_FONT_RE = /^[a-zA-Z0-9\s,'"-]{0,80}$/;

/**
 * Strictly sanitizes imported/external theme settings against WA_DEFAULTS types & bounds.
 */
function sanitizeThemeSettings(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Invalid theme JSON object");
  }
  const colorKeys = new Set([
    "outBubbleColor", "inBubbleColor", "headerColor", "composeFooterColor",
    "composeBoxColor", "navStripColor", "chatlistHeaderColor",
    "chatBgTintColor", "sidebarTintColor", "sidebarColor", "chatCardBgColor",
  ]);
  const rangeBounds = {
    outBubbleOpacity: [0, 100], inBubbleOpacity: [0, 100], blurIntensity: [2, 30],
    fontSize: [10, 24], convHeaderOpacity: [0, 100], convHeaderBlur: [0, 30],
    composeFooterOpacity: [0, 100], composeFooterBlur: [0, 30],
    composeBoxOpacity: [0, 100], composeBoxBlur: [0, 30],
    navStripOpacity: [0, 100], navStripBlur: [0, 30],
    chatlistHeaderOpacity: [0, 100], chatlistHeaderBlur: [0, 30],
    chatBgTintOpacity: [0, 85], sidebarTintOpacity: [0, 100],
    chatBgZoom: [100, 200], sidebarBgZoom: [100, 200],
    sidebarBlurIntensity: [2, 30], chatCardOpacity: [0, 100],
    chatCardBlurIntensity: [2, 20], weatherDensity: [10, 100],
    weatherDripRate: [0, 100], weatherSnowPile: [10, 100],
    sidebarWeatherDensity: [10, 100],
  };
  const boolKeys = new Set([
    "enabled", "blurOutBubble", "blurInBubble", "hideTranslucentTails",
    "blurSidebar", "chatCardBlur", "floatingCards", "glassRim",
    "autoTextContrast", "zenUiMode", "chatAnimations", "weatherBubbleFX",
    "sidebarWeatherCards", "autoCropWallpaperBars",
    "hideGetAppBanner", "pauseVideoWhenHidden", "pauseVideoWhenUnfocused",
    "performanceMode", "livePreview",
  ]);

  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k === "globalWallpaper" || k === "sidebarWallpaper" || k === "storageVersion") continue;
    if (colorKeys.has(k)) {
      if (typeof v === "string") out[k] = normalizeHex(v, WA_DEFAULTS[k]);
    } else if (rangeBounds[k]) {
      const n = Number(v);
      if (Number.isFinite(n)) out[k] = Math.round(clamp(n, rangeBounds[k][0], rangeBounds[k][1]));
    } else if (boolKeys.has(k)) {
      out[k] = Boolean(v);
    } else if (k === "fontFamily") {
      out[k] = typeof v === "string" && SAFE_FONT_RE.test(v) ? v : "";
    } else if (k === "startupAnimation") {
      out[k] = VALID_STARTUP_MODES.has(v) ? v : WA_DEFAULTS.startupAnimation;
    } else if (k === "weatherEffect") {
      out[k] = VALID_WEATHER_MODES.has(v) ? v : WA_DEFAULTS.weatherEffect;
    } else if (k === "sidebarWeatherEffect") {
      out[k] = VALID_SIDEBAR_WEATHER_MODES.has(v) ? v : WA_DEFAULTS.sidebarWeatherEffect;
    }
  }
  return out;
}

/**
 * Detects uniform baked-in letterbox/pillarbox/transparent matte bars on an image
 * (black, near-black JPEG noise, white, grey, or alpha=0 padding) so images always
 * fill the sidebar and chat pane without empty borders.
 * Returns normalized inset fractions `{ left, right, top, bottom, natW, natH }` or `null`.
 */
function detectSolidBarsFromImageData(rgba, w, h, { maxFrac = 0.35, colorTol = 18, maxStd = 11, maxBarSat = 28, minEdgeJump = 24, minFrac = 0.025 } = {}) {
  if (!rgba || w < 16 || h < 16) return null;

  const pxAt = (x, y) => {
    const i = (y * w + x) * 4;
    return [rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3]];
  };

  const sampleLineStats = (isRow, idx) => {
    const len = isRow ? w : h;
    const step = Math.max(1, Math.floor(len / 64));
    let n = 0;
    let sumR = 0, sumG = 0, sumB = 0, transparentCount = 0;
    for (let k = 0; k < len; k += step) {
      const [r, g, b, a] = isRow ? pxAt(k, idx) : pxAt(idx, k);
      n++;
      if (a < 24) { transparentCount++; continue; }
      sumR += r; sumG += g; sumB += b;
    }
    const opaque = n - transparentCount;
    if (opaque === 0 || transparentCount / n >= 0.9) {
      return { transparent: true, r: 0, g: 0, b: 0, std: 0, len: n, transparentFrac: transparentCount / n };
    }
    const mr = sumR / opaque, mg = sumG / opaque, mb = sumB / opaque;
    let varSum = 0;
    for (let k = 0; k < len; k += step) {
      const [r, g, b, a] = isRow ? pxAt(k, idx) : pxAt(idx, k);
      if (a < 24) continue;
      const dr = r - mr, dg = g - mg, db = b - mb;
      varSum += (dr * dr + dg * dg + db * db) / 3;
    }
    return { transparent: false, r: mr, g: mg, b: mb, std: Math.sqrt(varSum / opaque), len: n, transparentFrac: transparentCount / n };
  };

  const matchesSeed = (line, seed) => {
    if (seed.transparent) return line.transparent || line.transparentFrac >= 0.88;
    if (line.transparent) return true;
    const dist = Math.hypot(line.r - seed.r, line.g - seed.g, line.b - seed.b);
    return dist <= colorTol && line.std <= maxStd;
  };

  const scanSide = (isRow, fromStart) => {
    const dim = isRow ? h : w;
    const limit = Math.floor(dim * maxFrac);
    const seedIdx = fromStart ? 0 : dim - 1;
    const seed = sampleLineStats(isRow, seedIdx);
    if (!seed.transparent) {
      const sat = Math.max(seed.r, seed.g, seed.b) - Math.min(seed.r, seed.g, seed.b);
      if (seed.std > maxStd || sat > maxBarSat) return 0;
    }

    let count = 0;
    for (let off = 0; off < limit; off++) {
      const idx = fromStart ? off : dim - 1 - off;
      const st = sampleLineStats(isRow, idx);
      if (matchesSeed(st, seed)) count = off + 1;
      else break;
    }

    if (count / dim < minFrac || count >= limit) return 0;

    // Require an actual content jump right past the detected bar so smooth solid/dark gradients aren't falsely cropped.
    if (!seed.transparent) {
      const probeEnd = Math.min(dim - 1, count + Math.max(2, Math.round(dim * 0.04)));
      let maxJump = 0;
      for (let off = count; off <= probeEnd; off++) {
        const idx = fromStart ? off : dim - 1 - off;
        const st = sampleLineStats(isRow, idx);
        if (st.transparent) continue;
        const dist = Math.hypot(st.r - seed.r, st.g - seed.g, st.b - seed.b);
        maxJump = Math.max(maxJump, dist, st.std * 1.4);
      }
      if (maxJump < minEdgeJump) return 0;
    }
    return count / dim;
  };

  const top = scanSide(true, true);
  const bottom = scanSide(true, false);
  const left = scanSide(false, true);
  const right = scanSide(false, false);

  if (top + bottom + left + right < minFrac) return null;
  // Never leave less than 40% of either axis
  if (top + bottom > 0.6 || left + right > 0.6) return null;
  return {
    left: Number(left.toFixed(4)),
    right: Number(right.toFixed(4)),
    top: Number(top.toFixed(4)),
    bottom: Number(bottom.toFixed(4)),
  };
}

function detectImageSolidBars(imgOrBitmap, maxProbe = 160) {
  try {
    const natW = imgOrBitmap?.naturalWidth || imgOrBitmap?.width || 0;
    const natH = imgOrBitmap?.naturalHeight || imgOrBitmap?.height || 0;
    if (natW < 32 || natH < 32) return null;
    const scale = Math.min(1, maxProbe / Math.max(natW, natH));
    const pw = Math.max(16, Math.round(natW * scale));
    const ph = Math.max(16, Math.round(natH * scale));
    const canvas = createCanvasElement(pw, ph);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(imgOrBitmap, 0, 0, pw, ph);
    const data = ctx.getImageData(0, 0, pw, ph).data;
    const bars = detectSolidBarsFromImageData(data, pw, ph);
    if (!bars) return null;
    return { ...bars, natW, natH };
  } catch {
    return null;
  }
}

/**
 * Computes exact GPU transform `{ scale, tx, ty }` so an image covered inside `(viewW, viewH)`
 * pushes all detected letterbox/pillarbox bars outside the container while preserving max framing.
 */
function computeCoverFillTransform(viewW, viewH, natW, natH, bars, { blurPx = 0, manualZoomPct = 100 } = {}) {
  const blurOverscan = blurPx > 0 ? (1 + blurPx * 0.014) : 1;
  const manualScale = clamp(manualZoomPct ?? 100, 100, 200) / 100;

  if (!bars || !viewW || !viewH || !natW || !natH) {
    return { scale: Number((blurOverscan * manualScale).toFixed(4)), tx: 0, ty: 0 };
  }

  const cw = Math.max(0.4, 1 - (bars.left || 0) - (bars.right || 0));
  const ch = Math.max(0.4, 1 - (bars.top || 0) - (bars.bottom || 0));
  const imgAspect = natW / natH;
  const viewAspect = viewW / viewH;

  // Dimensions of the image under standard `cover` sizing before our transform
  let renW, renH;
  if (imgAspect > viewAspect) {
    renH = viewH;
    renW = viewH * imgAspect;
  } else {
    renW = viewW;
    renH = viewW / imgAspect;
  }

  // Exact minimum uniform scale so the bar-free content rectangle covers 100% of (viewW, viewH)
  const scaleX = viewW / (renW * cw);
  const scaleY = viewH / (renH * ch);
  const barScale = Math.max(1, scaleX, scaleY);
  const totalScale = barScale * blurOverscan * manualScale;

  // Shift content rectangle center toward viewport center, clamped so bars never re-enter
  const contentCx = ((bars.left || 0) + (1 - (bars.right || 0))) * 0.5;
  const contentCy = ((bars.top || 0) + (1 - (bars.bottom || 0))) * 0.5;
  const idealTx = (0.5 - contentCx) * renW * totalScale;
  const idealTy = (0.5 - contentCy) * renH * totalScale;

  const contentLeftScaled = -renW * totalScale * 0.5 + (bars.left || 0) * renW * totalScale;
  const contentRightScaled = -renW * totalScale * 0.5 + (1 - (bars.right || 0)) * renW * totalScale;
  const maxTx = (-viewW * 0.5) - contentLeftScaled;
  const minTx = (viewW * 0.5) - contentRightScaled;
  const tx = minTx <= maxTx ? clamp(idealTx, minTx, maxTx) : 0;

  const contentTopScaled = -renH * totalScale * 0.5 + (bars.top || 0) * renH * totalScale;
  const contentBottomScaled = -renH * totalScale * 0.5 + (1 - (bars.bottom || 0)) * renH * totalScale;
  const maxTy = (-viewH * 0.5) - contentTopScaled;
  const minTy = (viewH * 0.5) - contentBottomScaled;
  const ty = minTy <= maxTy ? clamp(idealTy, minTy, maxTy) : 0;

  return {
    scale: Number(totalScale.toFixed(4)),
    tx: Math.round(tx),
    ty: Math.round(ty),
  };
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val >= 10 || idx === 0 ? Math.round(val) : val.toFixed(1)} ${units[idx]}`;
}

// ---------------------------------------------------------------------------
// BLOB / FILE / MEDIA OPTIMIZATION HELPERS
// ---------------------------------------------------------------------------
function base64ToBlob(dataUrl, fallbackMime = "application/octet-stream") {
  if (typeof dataUrl !== "string" || !dataUrl.includes(",")) {
    throw new Error("Invalid data URL");
  }
  const commaIdx = dataUrl.indexOf(",");
  const header = dataUrl.slice(0, commaIdx);
  const body = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : fallbackMime;
  const bstr = atob(body);
  const u8 = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) u8[i] = bstr.charCodeAt(i);
  return new Blob([u8], { type: mime });
}

async function dataUrlToBlob(dataUrl, fallbackMime = "application/octet-stream") {
  if (typeof dataUrl !== "string") throw new Error("Missing media data URL");
  try {
    const res = await fetch(dataUrl);
    if (res.ok) return await res.blob();
  } catch {
    // Fall back to manual base64 decode below.
  }
  return base64ToBlob(dataUrl, fallbackMime);
}

async function readFileAsDataURL(file) {
  waLog("Reading file as data URL:", file?.name);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

async function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(reader.error || new Error("Failed to encode blob"));
    reader.readAsDataURL(blob);
  });
}

function createCanvasElement(width, height) {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function canvasToBlob(canvas, mime, quality) {
  if (typeof canvas.convertToBlob === "function") {
    return canvas.convertToBlob({ type: mime, quality });
  }
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

async function renderScaledThumbnailFromBitmap(bitmap, maxSize = 128) {
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = createCanvasElement(w, h);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0, w, h);
  let thumbBlob = await canvasToBlob(canvas, "image/webp", 0.75);
  if (!thumbBlob || thumbBlob.type !== "image/webp") {
    thumbBlob = await canvasToBlob(canvas, "image/jpeg", 0.78);
  }
  return thumbBlob ? await blobToDataUrl(thumbBlob) : null;
}

/**
 * Optimizes static images (>2560px or >1.2MB) to WebP while preserving animated GIFs,
 * and produces a lightweight 128px thumbnail for popup previews.
 */
async function optimizeImageFile(file, { maxDim = 2560, quality = 0.88, thumbSize = 128 } = {}) {
  if (!file || !file.size) throw new Error("Image file is empty");
  const originalDataUrl = await readFileAsDataURL(file);

  if (typeof createImageBitmap !== "function") {
    return {
      dataUrl: originalDataUrl,
      thumbDataUrl: originalDataUrl.length <= 60000 ? originalDataUrl : null,
      width: null,
      height: null,
      byteLength: file.size,
      optimized: false,
    };
  }

  let bitmap = null;
  try {
    bitmap = await createImageBitmap(file);
    const thumbDataUrl = await renderScaledThumbnailFromBitmap(bitmap, thumbSize).catch(() => null);

    // Keep animated GIFs intact so animation isn't lost.
    if (file.type === "image/gif") {
      return {
        dataUrl: originalDataUrl,
        thumbDataUrl,
        width: bitmap.width,
        height: bitmap.height,
        byteLength: file.size,
        optimized: false,
      };
    }

    const largestSide = Math.max(bitmap.width, bitmap.height);
    const shouldResize = largestSide > maxDim;
    const shouldRecompress = shouldResize || file.size > 1.2 * 1024 * 1024;

    if (!shouldRecompress) {
      return {
        dataUrl: originalDataUrl,
        thumbDataUrl,
        width: bitmap.width,
        height: bitmap.height,
        byteLength: file.size,
        optimized: false,
      };
    }

    const scale = shouldResize ? maxDim / largestSide : 1;
    const targetW = Math.max(1, Math.round(bitmap.width * scale));
    const targetH = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = createCanvasElement(targetW, targetH);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return {
        dataUrl: originalDataUrl,
        thumbDataUrl,
        width: bitmap.width,
        height: bitmap.height,
        byteLength: file.size,
        optimized: false,
      };
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    let encodedBlob = await canvasToBlob(canvas, "image/webp", quality);
    if (!encodedBlob || encodedBlob.type !== "image/webp") {
      encodedBlob = await canvasToBlob(canvas, "image/jpeg", quality);
    }

    if (encodedBlob && (shouldResize || encodedBlob.size < file.size * 0.92)) {
      const optimizedDataUrl = await blobToDataUrl(encodedBlob);
      return {
        dataUrl: optimizedDataUrl,
        thumbDataUrl,
        width: targetW,
        height: targetH,
        byteLength: encodedBlob.size,
        optimized: true,
      };
    }

    return {
      dataUrl: originalDataUrl,
      thumbDataUrl,
      width: bitmap.width,
      height: bitmap.height,
      byteLength: file.size,
      optimized: false,
    };
  } finally {
    bitmap?.close?.();
  }
}

/**
 * Attempts to grab a small static frame thumbnail and a crisp poster frame from a video file.
 * Resolves cleanly on timeout or unsupported environment (never throws).
 */
async function captureVideoFrames(fileOrBlob, thumbSize = 128, posterSize = 480) {
  if (typeof document === "undefined") return { thumbDataUrl: null, posterDataUrl: null };
  const tempUrl = URL.createObjectURL(fileOrBlob);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:2px;height:2px;opacity:0;pointer-events:none;";
  document.body?.appendChild(video);

  try {
    return await new Promise((resolve) => {
      const timer = setTimeout(() => { waWarn("captureVideoFrames timeout, readyState=", video.readyState, "w=", video.videoWidth); resolve(capturedBackup || { thumbDataUrl: null, posterDataUrl: null }); }, 2500);
      const cleanup = (val) => {
        clearTimeout(timer);
        resolve(val);
      };

      let fallbackTimer = null;
      let capturedBackup = null;

      video.addEventListener("error", () => cleanup({ thumbDataUrl: null, posterDataUrl: null }), { once: true });
      video.addEventListener("loadeddata", () => {
        try {
          if (video.videoWidth && video.videoHeight) {
            capturedBackup = {
              thumbDataUrl: drawSized(thumbSize, 0.72),
              posterDataUrl: drawSized(posterSize, 0.78),
            };
          }
          if (Number.isFinite(video.duration) && video.duration > 0.8) {
            fallbackTimer = setTimeout(() => {
              cleanup(capturedBackup || { thumbDataUrl: null, posterDataUrl: null });
            }, 450);
            video.currentTime = Math.min(0.25, video.duration / 3);
          } else {
            drawFrames();
          }
        } catch {
          cleanup(capturedBackup || { thumbDataUrl: null, posterDataUrl: null });
        }
      }, { once: true });
      video.addEventListener("seeked", () => {
        clearTimeout(fallbackTimer);
        drawFrames();
      }, { once: true });

      function drawSized(maxDim, quality) {
        const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
        const w = Math.max(1, Math.round(video.videoWidth * scale));
        const h = Math.max(1, Math.round(video.videoHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.drawImage(video, 0, 0, w, h);
        const webp = canvas.toDataURL("image/webp", quality);
        return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", quality);
      }

      function drawFrames() {
        try {
          if (!video.videoWidth || !video.videoHeight) {
            return cleanup(capturedBackup || { thumbDataUrl: null, posterDataUrl: null });
          }
          cleanup({
            thumbDataUrl: drawSized(thumbSize, 0.72),
            posterDataUrl: drawSized(posterSize, 0.78),
          });
        } catch {
          cleanup(capturedBackup || { thumbDataUrl: null, posterDataUrl: null });
        }
      }

      video.src = tempUrl;
      video.load();
      video.play().catch(() => {});
    });
  } finally {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
    URL.revokeObjectURL(tempUrl);
  }
}

async function processWallpaperFile(file, kind) {
  if (!file || !file.size) throw new Error("Selected file is empty");
  if (kind === "image") {
    const opt = await optimizeImageFile(file);
    return {
      type: "image",
      dataUrl: opt.dataUrl,
      thumbDataUrl: opt.thumbDataUrl,
      posterDataUrl: null,
      byteLength: opt.byteLength,
      optimized: opt.optimized,
    };
  }
  if (kind === "video") {
    const [dataUrl, frames] = await Promise.all([
      readFileAsDataURL(file),
      captureVideoFrames(file).catch((e) => { waWarn("captureVideoFrames failed:", e); return { thumbDataUrl: null, posterDataUrl: null }; }),
    ]);
    return {
      type: "video",
      dataUrl,
      thumbDataUrl: frames.thumbDataUrl,
      posterDataUrl: frames.posterDataUrl,
      byteLength: file.size,
      optimized: false,
    };
  }
  throw new Error(`Unsupported wallpaper kind: ${kind}`);
}

// ---------------------------------------------------------------------------
// SPLIT MEDIA STORAGE & OBJECT URL LIFECYCLE
// ---------------------------------------------------------------------------
function generateMediaId(scope = "wp") {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${WA_MEDIA_PREFIX}${scope}_${Date.now().toString(36)}_${rand}`;
}

async function saveMediaPayload(mediaId, { type, dataUrl, posterDataUrl, byteLength }) {
  if (!mediaId || !dataUrl) throw new Error("Cannot save empty media payload");
  await chrome.storage.local.set({
    [mediaId]: {
      type,
      dataUrl,
      posterDataUrl: posterDataUrl || null,
      byteLength: byteLength || dataUrl.length,
      savedAt: Date.now(),
    },
  });
  return mediaId;
}

async function loadMediaPayload(mediaId) {
  if (!mediaId) return null;
  const res = await chrome.storage.local.get(mediaId);
  return res?.[mediaId] || null;
}

async function deleteMediaKeys(mediaIds) {
  const unique = Array.from(new Set((mediaIds || []).filter(Boolean)));
  if (!unique.length) return;
  await chrome.storage.local.remove(unique);
}

function collectReferencedMediaIds(globalSettingsObj, chatSettingsMap) {
  const ids = new Set();
  const addWp = (wp) => {
    if (!wp || typeof wp !== "object") return;
    if (wp.mediaId) ids.add(wp.mediaId);
    if (Array.isArray(wp.slides)) {
      for (const sl of wp.slides) {
        if (sl?.mediaId) ids.add(sl.mediaId);
      }
    }
  };
  addWp(globalSettingsObj?.globalWallpaper);
  addWp(globalSettingsObj?.sidebarWallpaper);
  for (const cs of Object.values(chatSettingsMap || {})) {
    if (cs?.wallpaperMediaId) ids.add(cs.wallpaperMediaId);
    if (Array.isArray(cs?.wallpaperSlides)) {
      for (const sl of cs.wallpaperSlides) {
        if (sl?.mediaId) ids.add(sl.mediaId);
      }
    }
  }
  return ids;
}

const SLIDESHOW_IMAGE_MIME_RE = /^image\/(jpeg|jpg|png|webp|gif)$/i;
const SLIDESHOW_IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif)$/i;

function normalizeSlideshowConfig(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const intervalSec = Math.round(clamp(src.intervalSec ?? 15, 3, 600));
  const transitionMs = Math.round(clamp(src.transitionMs ?? 1200, 300, 3000));
  const order = src.order === "shuffle" ? "shuffle" : "sequential";
  return { intervalSec, transitionMs, order };
}

function filterAndSortSlideshowFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => {
    if (!f || !f.size) return false;
    if (f.type && SLIDESHOW_IMAGE_MIME_RE.test(f.type)) return true;
    return SLIDESHOW_IMAGE_EXT_RE.test(f.name || "");
  });
  files.sort((a, b) =>
    String(a.webkitRelativePath || a.name || "").localeCompare(
      String(b.webkitRelativePath || b.name || ""),
      undefined,
      { numeric: true, sensitivity: "base" }
    )
  );
  return files;
}

/**
 * Optimizes a batch of selected or folder images for a slideshow (up to WA_SLIDESHOW_MAX_IMAGES),
 * compressing large files to WebP (max 1920px, q=0.84) with 96px thumbnails so 30 images stay lean.
 */
async function processSlideshowBatch(fileList, { scope = "slide", existingCount = 0, onProgress = null, saveToStorage = true } = {}) {
  const sorted = filterAndSortSlideshowFiles(fileList);
  const remaining = Math.max(0, WA_SLIDESHOW_MAX_IMAGES - existingCount);
  const accepted = sorted.slice(0, remaining);
  const skippedLimit = Math.max(0, sorted.length - accepted.length);
  const slides = [];
  let totalBytes = 0;

  for (let i = 0; i < accepted.length; i++) {
    const file = accepted[i];
    if (typeof onProgress === "function") onProgress(i + 1, accepted.length, file.name);
    const opt = await optimizeImageFile(file, { maxDim: 1920, quality: 0.84, thumbSize: 96 });
    totalBytes += opt.byteLength || file.size || 0;
    if (saveToStorage) {
      const mediaId = generateMediaId(scope);
      await saveMediaPayload(mediaId, {
        type: "image",
        dataUrl: opt.dataUrl,
        posterDataUrl: null,
        byteLength: opt.byteLength,
      });
      slides.push({
        mediaId,
        thumb: opt.thumbDataUrl || null,
        name: file.name || `Slide ${existingCount + i + 1}`,
      });
    } else {
      slides.push({
        mediaId: null,
        dataUrl: opt.dataUrl,
        thumb: opt.thumbDataUrl || null,
        byteLength: opt.byteLength,
        name: file.name || `Slide ${existingCount + i + 1}`,
      });
    }
  }

  return { slides, totalFound: sorted.length, skippedLimit, totalBytes };
}

async function getAllStorageKeys() {
  if (typeof chrome.storage.local.getKeys === "function") {
    return chrome.storage.local.getKeys();
  }
  const all = await chrome.storage.local.get(null);
  return Object.keys(all);
}

async function cleanupOrphanMedia(globalSettingsObj, chatSettingsMap, { minAgeMs = 0 } = {}) {
  const referenced = collectReferencedMediaIds(globalSettingsObj, chatSettingsMap);
  const allKeys = await getAllStorageKeys();
  const candidates = allKeys.filter(
    (k) => k.startsWith(WA_MEDIA_PREFIX) && !referenced.has(k)
  );
  let orphanKeys = candidates;
  if (minAgeMs > 0 && candidates.length) {
    const cutoff = Date.now() - minAgeMs;
    const entries = await chrome.storage.local.get(candidates);
    orphanKeys = candidates.filter((k) => {
      const savedAt = Number(entries?.[k]?.savedAt || 0);
      return savedAt <= 0 || savedAt < cutoff;
    });
  }
  if (orphanKeys.length) {
    await deleteMediaKeys(orphanKeys);
    waLog("Cleaned orphan media keys:", orphanKeys.length);
  }
  return orphanKeys.length;
}

async function getStorageBreakdown(globalSettingsObj = null, chatSettingsMap = null) {
  const getBytes = (keys) =>
    typeof chrome.storage.local.getBytesInUse === "function"
      ? chrome.storage.local.getBytesInUse(keys)
      : Promise.resolve(null);

  const [bytesInUse, allKeys] = await Promise.all([
    getBytes(null),
    getAllStorageKeys(),
  ]);
  const mediaKeys = allKeys.filter((k) => k.startsWith(WA_MEDIA_PREFIX));
  const mediaCount = mediaKeys.length;
  const mediaBytes = mediaKeys.length ? await getBytes(mediaKeys) : 0;
  const settingsBytes =
    bytesInUse != null && mediaBytes != null ? Math.max(0, bytesInUse - mediaBytes) : null;

  let orphanCount = 0;
  let orphanBytes = 0;
  if (globalSettingsObj || chatSettingsMap) {
    const referenced = collectReferencedMediaIds(globalSettingsObj, chatSettingsMap);
    const orphanKeys = mediaKeys.filter((k) => !referenced.has(k));
    orphanCount = orphanKeys.length;
    orphanBytes = orphanKeys.length ? (await getBytes(orphanKeys)) ?? 0 : 0;
  }

  return { bytesInUse, mediaCount, mediaBytes, settingsBytes, orphanCount, orphanBytes };
}

/**
 * Migrates v1 inline base64 wallpapers (`data` / `wallpaperData`) into
 * dedicated `wa_media_*` keys so `globalSettings` and `chatWallpapers` stay small.
 */
async function migrateLegacyStorageIfNeeded() {
  const { globalSettings: rawGlobal, chatWallpapers: rawChats } =
    await chrome.storage.local.get(["globalSettings", "chatWallpapers"]);

  const gs = rawGlobal ? { ...rawGlobal } : null;
  const chats = rawChats ? { ...rawChats } : null;
  let globalChanged = false;
  let chatsChanged = false;
  const mediaWrites = {};

  if (gs) {
    if (gs.globalWallpaper?.data && !gs.globalWallpaper.mediaId) {
      const mediaId = generateMediaId("global");
      mediaWrites[mediaId] = {
        type: gs.globalWallpaper.type || "image",
        dataUrl: gs.globalWallpaper.data,
        byteLength: gs.globalWallpaper.data.length,
        savedAt: Date.now(),
      };
      gs.globalWallpaper = {
        mediaId,
        type: gs.globalWallpaper.type || "image",
        blur: !!gs.globalWallpaper.blur,
      };
      globalChanged = true;
    }

    if (gs.sidebarWallpaper?.data && !gs.sidebarWallpaper.mediaId) {
      const mediaId = generateMediaId("sidebar");
      mediaWrites[mediaId] = {
        type: gs.sidebarWallpaper.type || "image",
        dataUrl: gs.sidebarWallpaper.data,
        byteLength: gs.sidebarWallpaper.data.length,
        savedAt: Date.now(),
      };
      gs.sidebarWallpaper = {
        mediaId,
        type: gs.sidebarWallpaper.type || "image",
      };
      globalChanged = true;
    }

    if ((gs.storageVersion || 1) < WA_STORAGE_VERSION) {
      gs.storageVersion = WA_STORAGE_VERSION;
      globalChanged = true;
    }
  }

  if (chats) {
    for (const [chatName, entry] of Object.entries(chats)) {
      if (!entry || typeof entry !== "object") continue;
      const updated = { ...entry };
      let entryChanged = false;

      if (updated.wallpaperData && !updated.wallpaperMediaId) {
        const mediaId = generateMediaId("chat");
        mediaWrites[mediaId] = {
          type: updated.wallpaperType || "image",
          dataUrl: updated.wallpaperData,
          byteLength: updated.wallpaperData.length,
          savedAt: Date.now(),
        };
        updated.wallpaperMediaId = mediaId;
        delete updated.wallpaperData;
        entryChanged = true;
      }

      // v1 always wrote #144d37 / #242626 even when the user only changed wallpaper.
      if (updated.overrideOutBubble === undefined && updated.outBubbleColor !== undefined) {
        const isOutCustom =
          normalizeHex(updated.outBubbleColor) !== WA_DEFAULTS.outBubbleColor ||
          (updated.outBubbleOpacity ?? 100) !== 100 ||
          !!updated.blurOutBubble;
        updated.overrideOutBubble = isOutCustom;
        entryChanged = true;
      }
      if (updated.overrideInBubble === undefined && updated.inBubbleColor !== undefined) {
        const isInCustom =
          normalizeHex(updated.inBubbleColor) !== WA_DEFAULTS.inBubbleColor ||
          (updated.inBubbleOpacity ?? 100) !== 100 ||
          !!updated.blurInBubble;
        updated.overrideInBubble = isInCustom;
        entryChanged = true;
      }

      if (entryChanged) {
        chats[chatName] = updated;
        chatsChanged = true;
      }
    }
  }

  if (Object.keys(mediaWrites).length) {
    await chrome.storage.local.set(mediaWrites);
  }
  if (globalChanged) {
    await chrome.storage.local.set({ globalSettings: gs });
  }
  if (chatsChanged) {
    await chrome.storage.local.set({ chatWallpapers: chats });
  }

  return {
    migratedMediaCount: Object.keys(mediaWrites).length,
    globalChanged,
    chatsChanged,
  };
}

/**
 * Multi-entry LRU Blob ObjectURL cache.
 * Keeps up to `maxCache` recent Blob URLs warm in RAM so switching back to a
 * chat with a video wallpaper never re-reads storage or re-decodes base64.
 */
function createSlotUrlManager(maxCache = 24) {
  const slots = new Map(); // slot -> cacheKey
  const cache = new Map(); // cacheKey -> { url, posterDataUrl }
  const inflight = new Map(); // cacheKey -> Promise<{ url, posterDataUrl }>
  const versions = new Map(); // cacheKey -> invalidation epoch

  function getMediaCacheKey(mediaRef) {
    if (!mediaRef) return null;
    if (mediaRef.mediaId) return mediaRef.mediaId;
    if (mediaRef.data) return `inline:${mediaRef.data.slice(0, 64)}:${mediaRef.data.length}`;
    return null;
  }

  function touchLru(cacheKey, entry) {
    cache.delete(cacheKey);
    cache.set(cacheKey, entry);
  }

  function evictIfNeeded() {
    if (cache.size <= maxCache) return;
    const pinned = new Set(slots.values());
    for (const [k, entry] of cache.entries()) {
      if (cache.size <= maxCache) break;
      if (pinned.has(k)) continue;
      if (entry?.url) URL.revokeObjectURL(entry.url);
      cache.delete(k);
    }
  }

  function revokeSlot(slot, { evictFromCache = false } = {}) {
    const key = slots.get(slot);
    slots.delete(slot);
    if (evictFromCache && key) {
      const stillPinned = Array.from(slots.values()).includes(key);
      if (!stillPinned) {
        const entry = cache.get(key);
        if (entry?.url) URL.revokeObjectURL(entry.url);
        cache.delete(key);
      }
    }
  }

  function invalidateKey(cacheKey) {
    if (!cacheKey) return;
    versions.set(cacheKey, (versions.get(cacheKey) || 0) + 1);
    for (const [s, k] of slots.entries()) {
      if (k === cacheKey) slots.delete(s);
    }
    const entry = cache.get(cacheKey);
    if (entry?.url) URL.revokeObjectURL(entry.url);
    cache.delete(cacheKey);
    inflight.delete(cacheKey);
  }

  function revokeAll() {
    slots.clear();
    inflight.clear();
    for (const k of cache.keys()) {
      versions.set(k, (versions.get(k) || 0) + 1);
    }
    for (const entry of cache.values()) {
      if (entry?.url) URL.revokeObjectURL(entry.url);
    }
    cache.clear();
  }

  async function resolveMedia(slot, mediaRef) {
    const cacheKey = getMediaCacheKey(mediaRef);
    if (!cacheKey) {
      if (slot) revokeSlot(slot);
      return null;
    }

    const cached = cache.get(cacheKey);
    if (cached) {
      touchLru(cacheKey, cached);
      if (slot) slots.set(slot, cacheKey);
      return cached;
    }

    if (inflight.has(cacheKey)) {
      const entry = await inflight.get(cacheKey);
      if (entry && slot) slots.set(slot, cacheKey);
      return entry;
    }

    const startVer = versions.get(cacheKey) || 0;
    const task = (async () => {
      let dataUrl = mediaRef.data || null;
      let posterDataUrl = mediaRef.posterDataUrl || null;
      if (!dataUrl && mediaRef.mediaId) {
        const payload = await loadMediaPayload(mediaRef.mediaId);
        dataUrl = payload?.dataUrl || payload?.data || null;
        posterDataUrl = payload?.posterDataUrl || posterDataUrl;
      }
      if (!dataUrl) return null;

      const blob = await dataUrlToBlob(dataUrl);
      // If invalidated or revoked while decoding, avoid committing stale URL into LRU cache!
      if ((versions.get(cacheKey) || 0) !== startVer) return null;
      const objectUrl = URL.createObjectURL(blob);
      const entry = { url: objectUrl, posterDataUrl, sizeBytes: blob.size || 0 };
      touchLru(cacheKey, entry);
      evictIfNeeded();
      return entry;
    })();

    inflight.set(cacheKey, task);
    try {
      const entry = await task;
      if ((versions.get(cacheKey) || 0) !== startVer) return null;
      if (entry && slot) slots.set(slot, cacheKey);
      else if (!entry && slot) revokeSlot(slot);
      return entry;
    } finally {
      if (inflight.get(cacheKey) === task) inflight.delete(cacheKey);
    }
  }

  async function resolveUrl(slot, mediaRef) {
    const res = await resolveMedia(slot, mediaRef);
    return res ? res.url : null;
  }

  function hasCached(mediaRef) {
    const key = getMediaCacheKey(mediaRef);
    return Boolean(key && cache.has(key));
  }

  function activeCount() {
    return cache.size;
  }

  function activeBytes() {
    let total = 0;
    for (const entry of cache.values()) total += Number(entry?.sizeBytes) || 0;
    return total;
  }

  return {
    resolveMedia,
    resolveUrl,
    hasCached,
    revokeSlot,
    invalidateKey,
    revokeAll,
    activeCount,
    activeBytes,
  };
}

// ---------------------------------------------------------------------------
// TAB MESSAGING
// ---------------------------------------------------------------------------
async function notifyWhatsAppTabs(message = { type: "SETTINGS_UPDATED" }) {
  waLog("Notifying WhatsApp tabs:", message?.type);
  const tabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
  const results = await Promise.allSettled(
    tabs.map((tab) => chrome.tabs.sendMessage(tab.id, message))
  );
  const delivered = results.filter((r) => r.status === "fulfilled").length;
  waLog(`Notified ${delivered}/${tabs.length} tab(s)`);
  return delivered;
}
