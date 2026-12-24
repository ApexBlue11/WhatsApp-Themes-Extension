// =============================================================================
// WhatsApp Themes v2 - popup.js
// Depends on shared-utils.js (loaded first in popup.html).
// =============================================================================

let settings = mergeDefaults();
let initialSettingsSnapshot = null;
let chatSettings = {};
let activeTabId = null;

const replacedMediaIds = new Set();
const urlManager = createSlotUrlManager();
let activeSlideTarget = "global"; // "global" | "sidebar"

let autoSaveTimer = null;
let previewThrottleTimer = null;
let pendingPreviewFlag = false;
let resourcePollTimer = null;

const COLOR_HEX_MAP = [
  ["outBubbleColor", "outBubbleColorHex"],
  ["inBubbleColor", "inBubbleColorHex"],
  ["headerColor", "headerColorHex"],
  ["composeFooterColor", "composeFooterColorHex"],
  ["composeBoxColor", "composeBoxColorHex"],
  ["navStripColor", "navStripColorHex"],
  ["chatlistHeaderColor", "chatlistHeaderColorHex"],
  ["chatBgTintColor", "chatBgTintColorHex"],
  ["sidebarTintColor", "sidebarTintColorHex"],
  ["sidebarColor", "sidebarColorHex"],
  ["chatCardBgColor", "chatCardBgColorHex"],
];

document.addEventListener("DOMContentLoaded", async () => {
  waLog("Popup v2 initializing");
  await loadAll();
  await renderSettings();
  setupTabs();
  setupListeners();
  loadCurrentChat();
  renderChatList();
  refreshStorageStats();
  refreshLiveResources();
  resourcePollTimer = setInterval(refreshLiveResources, 2500);
  document.body.dataset.waReady = "1";
});

window.addEventListener("unload", () => {
  if (resourcePollTimer) clearInterval(resourcePollTimer);
  urlManager.revokeAll();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes.chatWallpapers) {
    chatSettings = changes.chatWallpapers.newValue || {};
    renderChatList();
    refreshStorageStats();
  }
});

// ---------------------------------------------------------------------------
// STORAGE LOAD & SAVE
// ---------------------------------------------------------------------------
async function loadAll() {
  await migrateLegacyStorageIfNeeded().catch((e) => waWarn("Migration check warning:", e));
  const result = await chrome.storage.local.get(["globalSettings", "chatWallpapers"]);
  settings = mergeDefaults(result.globalSettings);
  initialSettingsSnapshot = JSON.parse(JSON.stringify(settings));
  chatSettings = result.chatWallpapers || {};
}

let saveQueue = Promise.resolve();

async function saveSettings({ cleanupReplaced = false } = {}) {
  const run = async () => {
    await chrome.storage.local.set({ globalSettings: settings });
    if (cleanupReplaced && replacedMediaIds.size > 0) {
      const referenced = collectReferencedMediaIds(settings, chatSettings);
      const toRemove = Array.from(replacedMediaIds).filter((id) => !referenced.has(id));
      if (toRemove.length) await deleteMediaKeys(toRemove);
      replacedMediaIds.clear();
    }
  };
  saveQueue = saveQueue.then(run, run);
  return saveQueue;
}

async function saveChatSettings() {
  await chrome.storage.local.set({ chatWallpapers: chatSettings });
}

function setStatusPill(text, cls = "") {
  const pill = g("saveStatusPill");
  if (!pill) return;
  pill.textContent = text;
  pill.className = `status-pill ${cls}`.trim();
}

// ---------------------------------------------------------------------------
// RENDER SETTINGS TO UI
// ---------------------------------------------------------------------------
async function renderSettings() {
  const s = settings;

  chk("enabled", s.enabled !== false);
  val("outBubbleColor", s.outBubbleColor || WA_DEFAULTS.outBubbleColor);
  rng("outBubbleOpacity", s.outBubbleOpacity ?? 100, "outOpacityVal");
  chk("blurOutBubble", s.blurOutBubble ?? false);

  val("inBubbleColor", s.inBubbleColor || WA_DEFAULTS.inBubbleColor);
  rng("inBubbleOpacity", s.inBubbleOpacity ?? 100, "inOpacityVal");
  chk("blurInBubble", s.blurInBubble ?? false);

  rng("blurIntensity", s.blurIntensity ?? 8, "blurVal");
  chk("hideTranslucentTails", s.hideTranslucentTails !== false);
  chk("glassRim", s.glassRim !== false);
  chk("autoTextContrast", s.autoTextContrast !== false);

  val("fontFamily", s.fontFamily || "");
  rng("fontSize", s.fontSize ?? 14, "fontSizeVal");

  val("headerColor", s.headerColor || WA_DEFAULTS.headerColor);
  rng("convHeaderOpacity", s.convHeaderOpacity ?? 100, "convHeaderOpacityVal");
  rng("convHeaderBlur", s.convHeaderBlur ?? 0, "convHeaderBlurVal");

  val("composeFooterColor", s.composeFooterColor || WA_DEFAULTS.composeFooterColor);
  rng("composeFooterOpacity", s.composeFooterOpacity ?? 100, "composeFooterOpacityVal");
  rng("composeFooterBlur", s.composeFooterBlur ?? 0, "composeFooterBlurVal");

  val("composeBoxColor", s.composeBoxColor || WA_DEFAULTS.composeBoxColor);
  rng("composeBoxOpacity", s.composeBoxOpacity ?? 100, "composeBoxOpacityVal");
  rng("composeBoxBlur", s.composeBoxBlur ?? 0, "composeBoxBlurVal");

  val("navStripColor", s.navStripColor || WA_DEFAULTS.navStripColor);
  rng("navStripOpacity", s.navStripOpacity ?? 100, "navStripOpacityVal");
  rng("navStripBlur", s.navStripBlur ?? 0, "navStripBlurVal");

  val("chatlistHeaderColor", s.chatlistHeaderColor || WA_DEFAULTS.chatlistHeaderColor);
  rng("chatlistHeaderOpacity", s.chatlistHeaderOpacity ?? 100, "chatlistHeaderOpacityVal");
  rng("chatlistHeaderBlur", s.chatlistHeaderBlur ?? 0, "chatlistHeaderBlurVal");

  chk("globalWpBlur", s.globalWallpaper?.blur ?? false);
  val("chatBgTintColor", s.chatBgTintColor || WA_DEFAULTS.chatBgTintColor);
  rng("chatBgTintOpacity", s.chatBgTintOpacity ?? 0, "chatBgTintVal");
  rng("chatBgZoom", s.chatBgZoom ?? 100, "chatBgZoomVal");
  chk("autoCropWallpaperBars", s.autoCropWallpaperBars !== false);

  val("sidebarTintColor", s.sidebarTintColor || WA_DEFAULTS.sidebarTintColor);
  rng("sidebarTintOpacity", s.sidebarTintOpacity ?? 0, "sidebarTintVal");
  rng("sidebarBgZoom", s.sidebarBgZoom ?? 100, "sidebarBgZoomVal");
  chk("blurSidebar", s.blurSidebar ?? false);
  rng("sidebarBlurIntensity", s.sidebarBlurIntensity ?? 8, "sidebarBlurVal");
  val("sidebarColor", s.sidebarColor || WA_DEFAULTS.sidebarColor);

  val("chatCardBgColor", s.chatCardBgColor || WA_DEFAULTS.chatCardBgColor);
  rng("chatCardOpacity", s.chatCardOpacity ?? 100, "chatCardOpacityVal");
  chk("chatCardBlur", s.chatCardBlur ?? false);
  rng("chatCardBlurIntensity", s.chatCardBlurIntensity ?? 4, "chatCardBlurIntensityVal");
  chk("floatingCards", Boolean(s.floatingCards));
  chk("zenUiMode", Boolean(s.zenUiMode));
  chk("hideGetAppBanner", Boolean(s.hideGetAppBanner));

  chk("livePreview", s.livePreview !== false);
  chk("chatAnimations", s.chatAnimations !== false);
  val("startupAnimation", s.startupAnimation || "aurora");
  val("weatherEffect", s.weatherEffect || "off");
  rng("weatherDensity", s.weatherDensity ?? 45, "weatherDensityVal");
  rng("weatherSnowPile", s.weatherSnowPile ?? 65, "weatherSnowPileVal");
  chk("weatherBubbleFX", s.weatherBubbleFX !== false);
  rng("weatherDripRate", s.weatherDripRate ?? 25, "weatherDripRateVal");
  syncWeatherPillsUI(s.weatherEffect || "off");
  val("sidebarWeatherEffect", s.sidebarWeatherEffect || "inherit");
  rng("sidebarWeatherDensity", s.sidebarWeatherDensity ?? 35, "sidebarWeatherDensityVal");
  chk("sidebarWeatherCards", s.sidebarWeatherCards !== false);
  syncSidebarWeatherPillsUI(s.sidebarWeatherEffect || "inherit");
  chk("pauseVideoWhenHidden", s.pauseVideoWhenHidden !== false);
  chk("pauseVideoWhenUnfocused", Boolean(s.pauseVideoWhenUnfocused));
  chk("performanceMode", Boolean(s.performanceMode));

  updateAllHexReadouts();
  updateAllSliderFills();
  updateMiniChatPreview();
  highlightMatchingPreset();
  renderSlideshowEditor();

  await Promise.all([
    renderWallpaperPreview("global-wp-preview", "global-wp-placeholder", "previewGlobal", s.globalWallpaper),
    renderWallpaperPreview("sidebar-wp-preview", "sidebar-wp-placeholder", "previewSidebar", s.sidebarWallpaper),
  ]);
}

async function renderWallpaperPreview(previewId, placeholderId, slot, wp) {
  const el = g(previewId);
  if (!el) return;
  if (wp?.type === "slideshow" && Array.isArray(wp.slides) && wp.slides.length > 0) {
    urlManager.revokeSlot(slot);
    el.innerHTML = "";
    const first = wp.slides[0];
    if (first?.thumb) {
      const img = document.createElement("img");
      img.src = first.thumb;
      el.appendChild(img);
    }
    const badge = document.createElement("span");
    badge.style.cssText = "position:absolute;bottom:3px;right:4px;font-size:9px;font-weight:700;padding:1px 5px;border-radius:99px;background:rgba(0,0,0,0.72);color:#00d9ab;";
    badge.textContent = `🎞 ${wp.slides.length}`;
    el.style.position = "relative";
    el.appendChild(badge);
    return;
  }
  if (!wp || (!wp.mediaId && !wp.data)) {
    urlManager.revokeSlot(slot);
    el.innerHTML = `<span id="${placeholderId}">No wallpaper set</span>`;
    return;
  }

  // Fast thumbnail preview for images when available
  if (wp.type === "image" && wp.thumb) {
    el.innerHTML = "";
    const img = document.createElement("img");
    img.src = wp.thumb;
    el.appendChild(img);
    return;
  }

  const objectUrl = await urlManager.resolveUrl(slot, wp);
  if (!objectUrl) {
    el.innerHTML = `<span id="${placeholderId}">Preview unavailable</span>`;
    return;
  }
  el.innerHTML = "";
  if (wp.type === "video") {
    const v = document.createElement("video");
    v.src = objectUrl;
    v.autoplay = true;
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    el.appendChild(v);
  } else {
    const img = document.createElement("img");
    img.src = objectUrl;
    el.appendChild(img);
  }
}

function updateAllHexReadouts() {
  for (const [inputId, spanId] of COLOR_HEX_MAP) {
    const input = g(inputId);
    const span = g(spanId);
    if (input && span) span.textContent = input.value.toLowerCase();
  }
}

function updateSliderFill(el) {
  if (!el || el.type !== "range") return;
  const min = Number(el.min || 0);
  const max = Number(el.max || 100);
  const valNum = Number(el.value || 0);
  const pct = max > min ? clamp(((valNum - min) / (max - min)) * 100, 0, 100) : 0;
  el.style.setProperty("--pct", `${pct.toFixed(1)}%`);
}

function updateAllSliderFills() {
  document.querySelectorAll('input[type="range"]').forEach(updateSliderFill);
}

function updateMiniChatPreview() {
  const s = settings;
  const bIn = g("mpBubbleIn");
  const bOut = g("mpBubbleOut");
  const pill = g("mpComposePill");
  const badge = g("mpFxBadge");
  if (!bIn || !bOut || !pill) return;

  const backdrop = (s.chatBgTintOpacity ?? 0) > 0 ? (s.chatBgTintColor || "#101820") : "#102a43";
  const inAlpha = clamp(s.inBubbleOpacity ?? 100, 0, 100) / 100;
  const outAlpha = clamp(s.outBubbleOpacity ?? 100, 0, 100) / 100;
  const boxAlpha = clamp(s.composeBoxOpacity ?? 100, 0, 100) / 100;

  bIn.style.backgroundColor = hexToRgba(s.inBubbleColor || WA_DEFAULTS.inBubbleColor, inAlpha);
  bIn.style.borderRadius = s.zenUiMode ? "13px" : "8px";
  bIn.style.backdropFilter = s.blurInBubble && !s.performanceMode ? `blur(${clamp(s.blurIntensity ?? 8, 2, 16)}px)` : "none";
  const inContrast = s.autoTextContrast !== false ? computeContrastMode(s.inBubbleColor, s.inBubbleOpacity, backdrop) : "";
  bIn.style.color = inContrast === "dark" ? "#111b21" : "#e9edef";

  bOut.style.backgroundColor = hexToRgba(s.outBubbleColor || WA_DEFAULTS.outBubbleColor, outAlpha);
  bOut.style.borderRadius = s.zenUiMode ? "13px" : "8px";
  bOut.style.backdropFilter = s.blurOutBubble && !s.performanceMode ? `blur(${clamp(s.blurIntensity ?? 8, 2, 16)}px)` : "none";
  const outContrast = s.autoTextContrast !== false ? computeContrastMode(s.outBubbleColor, s.outBubbleOpacity, backdrop) : "";
  bOut.style.color = outContrast === "dark" ? "#111b21" : "#e9edef";

  pill.style.backgroundColor = hexToRgba(s.composeBoxColor || WA_DEFAULTS.composeBoxColor, boxAlpha);
  pill.style.backdropFilter = (s.composeBoxBlur ?? 0) > 0 && !s.performanceMode ? `blur(${clamp(s.composeBoxBlur, 0, 16)}px)` : "none";
  if (badge) {
    const fx = s.performanceMode ? "off" : (s.weatherEffect || "off");
    badge.textContent = fx === "snow" ? "❄ Snow" : fx === "rain" ? "🌧 Rain" : fx === "sakura" ? "🌸 Sakura" : "FX Off";
  }
}

function readSettingsFromUI() {
  const wpBlur = getBool("globalWpBlur");
  const globalWallpaper = settings.globalWallpaper
    ? { ...settings.globalWallpaper, blur: wpBlur }
    : null;

  return mergeDefaults({
    ...settings,
    enabled: getBool("enabled"),
    outBubbleColor: getVal("outBubbleColor"),
    outBubbleOpacity: parseInt(getVal("outBubbleOpacity"), 10),
    blurOutBubble: getBool("blurOutBubble"),
    inBubbleColor: getVal("inBubbleColor"),
    inBubbleOpacity: parseInt(getVal("inBubbleOpacity"), 10),
    blurInBubble: getBool("blurInBubble"),
    blurIntensity: parseInt(getVal("blurIntensity"), 10),
    hideTranslucentTails: getBool("hideTranslucentTails"),
    glassRim: getBool("glassRim"),
    autoTextContrast: getBool("autoTextContrast"),
    fontFamily: getVal("fontFamily"),
    fontSize: parseInt(getVal("fontSize"), 10),
    headerColor: getVal("headerColor"),
    convHeaderOpacity: parseInt(getVal("convHeaderOpacity"), 10),
    convHeaderBlur: parseInt(getVal("convHeaderBlur"), 10),
    composeFooterColor: getVal("composeFooterColor"),
    composeFooterOpacity: parseInt(getVal("composeFooterOpacity"), 10),
    composeFooterBlur: parseInt(getVal("composeFooterBlur"), 10),
    composeBoxColor: getVal("composeBoxColor"),
    composeBoxOpacity: parseInt(getVal("composeBoxOpacity"), 10),
    composeBoxBlur: parseInt(getVal("composeBoxBlur"), 10),
    navStripColor: getVal("navStripColor"),
    navStripOpacity: parseInt(getVal("navStripOpacity"), 10),
    navStripBlur: parseInt(getVal("navStripBlur"), 10),
    chatlistHeaderColor: getVal("chatlistHeaderColor"),
    chatlistHeaderOpacity: parseInt(getVal("chatlistHeaderOpacity"), 10),
    chatlistHeaderBlur: parseInt(getVal("chatlistHeaderBlur"), 10),
    globalWallpaper,
    chatBgTintColor: getVal("chatBgTintColor"),
    chatBgTintOpacity: parseInt(getVal("chatBgTintOpacity"), 10),
    chatBgZoom: parseInt(getVal("chatBgZoom"), 10),
    autoCropWallpaperBars: getBool("autoCropWallpaperBars"),
    sidebarTintColor: getVal("sidebarTintColor"),
    sidebarTintOpacity: parseInt(getVal("sidebarTintOpacity"), 10),
    sidebarBgZoom: parseInt(getVal("sidebarBgZoom"), 10),
    blurSidebar: getBool("blurSidebar"),
    sidebarBlurIntensity: parseInt(getVal("sidebarBlurIntensity"), 10),
    sidebarColor: getVal("sidebarColor"),
    chatCardBgColor: getVal("chatCardBgColor"),
    chatCardOpacity: parseInt(getVal("chatCardOpacity"), 10),
    chatCardBlur: getBool("chatCardBlur"),
    chatCardBlurIntensity: parseInt(getVal("chatCardBlurIntensity"), 10),
    floatingCards: getBool("floatingCards"),
    zenUiMode: getBool("zenUiMode"),
    hideGetAppBanner: getBool("hideGetAppBanner"),
    livePreview: getBool("livePreview"),
    chatAnimations: getBool("chatAnimations"),
    startupAnimation: getVal("startupAnimation") || "aurora",
    weatherEffect: getVal("weatherEffect") || "off",
    weatherDensity: parseInt(getVal("weatherDensity"), 10),
    weatherSnowPile: parseInt(getVal("weatherSnowPile"), 10),
    weatherBubbleFX: getBool("weatherBubbleFX"),
    weatherDripRate: parseInt(getVal("weatherDripRate"), 10),
    sidebarWeatherEffect: getVal("sidebarWeatherEffect") || "inherit",
    sidebarWeatherDensity: parseInt(getVal("sidebarWeatherDensity"), 10),
    sidebarWeatherCards: getBool("sidebarWeatherCards"),
    pauseVideoWhenHidden: getBool("pauseVideoWhenHidden"),
    pauseVideoWhenUnfocused: getBool("pauseVideoWhenUnfocused"),
    performanceMode: getBool("performanceMode"),
  });
}

// ---------------------------------------------------------------------------
// LIVE PREVIEW + DEBOUNCED AUTO-SAVE
// ---------------------------------------------------------------------------
function onSettingInputChanged() {
  settings = readSettingsFromUI();
  updateAllHexReadouts();
  updateAllSliderFills();
  updateMiniChatPreview();
  highlightMatchingPreset();

  if (settings.livePreview) {
    setStatusPill("Previewing…", "preview");
    scheduleLivePreview();
  } else {
    setStatusPill("Unsaved", "preview");
  }
  scheduleAutoSave();
}

function scheduleLivePreview() {
  pendingPreviewFlag = true;
  if (previewThrottleTimer) return;
  previewThrottleTimer = setTimeout(async () => {
    previewThrottleTimer = null;
    if (!pendingPreviewFlag) return;
    pendingPreviewFlag = false;
    await notifyWhatsAppTabs({ type: "PREVIEW_SETTINGS", settings }).catch(() => {});
  }, 60);
}

function scheduleAutoSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(async () => {
    try {
      await saveSettings({ cleanupReplaced: false });
      await notifyWhatsAppTabs({ type: "SETTINGS_UPDATED" });
      setStatusPill("Saved ✓", "saved");
    } catch (e) {
      waError("Auto-save failed:", e);
      setStatusPill("Save failed", "error");
    }
  }, 280);
}

async function applyAndNotify() {
  clearTimeout(autoSaveTimer);
  clearTimeout(previewThrottleTimer);
  previewThrottleTimer = null;
  pendingPreviewFlag = false;
  settings = readSettingsFromUI();
  try {
    await saveSettings({ cleanupReplaced: true });
    const tabCount = await notifyWhatsAppTabs({ type: "SETTINGS_UPDATED" });
    setStatusPill("Saved ✓", "saved");
    showPopupStatus(tabCount ? "✓ Applied!" : "✓ Saved (open WhatsApp Web)", false);
    refreshStorageStats();
  } catch (e) {
    waError("Save/notify failed:", e);
    setStatusPill("Save failed", "error");
    showPopupStatus("Save failed: " + (e.message || e), true);
  }
}

function showPopupStatus(text, isError) {
  const btn = g("applyBtn");
  if (!btn) return;
  btn.textContent = text;
  btn.classList.toggle("success", !isError);
  btn.style.background = isError ? "#ea0038" : "";
  setTimeout(() => {
    btn.textContent = "Save & Apply";
    btn.classList.remove("success");
    btn.style.background = "";
  }, 1600);
}

// ---------------------------------------------------------------------------
// PRESETS & GLASSIFY HELPERS
// ---------------------------------------------------------------------------
function highlightMatchingPreset() {
  document.querySelectorAll(".preset-chip").forEach((btn) => {
    const preset = WA_PRESETS[btn.dataset.preset];
    if (!preset) return;
    const matches = Object.entries(preset.values).every(
      ([k, v]) => settings[k] === v
    );
    btn.classList.toggle("active", matches);
  });
}

async function applyPreset(presetKey) {
  const preset = WA_PRESETS[presetKey];
  if (!preset) return;
  settings = mergeDefaults({ ...settings, ...preset.values });
  await renderSettings();
  await applyAndNotify();
}

// ---------------------------------------------------------------------------
// TABS & LISTENERS
// ---------------------------------------------------------------------------
function syncWeatherPillsUI(effectVal) {
  document.querySelectorAll("#weatherSegGroup .weather-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.weather === effectVal);
  });
}

function syncSidebarWeatherPillsUI(effectVal) {
  document.querySelectorAll("#sidebarWeatherSegGroup .weather-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.sbWeather === effectVal);
  });
}

function getWpKeyForSlideTarget(target = activeSlideTarget) {
  return target === "sidebar" ? "sidebarWallpaper" : "globalWallpaper";
}

function collectWpMediaIds(wp) {
  const ids = [];
  if (!wp) return ids;
  if (wp.mediaId) ids.push(wp.mediaId);
  if (Array.isArray(wp.slides)) {
    for (const sl of wp.slides) if (sl?.mediaId) ids.push(sl.mediaId);
  }
  return ids;
}

function renderSlideshowEditor() {
  document.querySelectorAll("[data-slide-target]").forEach((b) => {
    b.classList.toggle("active", b.dataset.slideTarget === activeSlideTarget);
  });
  const wp = settings[getWpKeyForSlideTarget()];
  const isSlideshow = wp?.type === "slideshow" && Array.isArray(wp.slides);
  const slides = isSlideshow ? wp.slides : [];
  const cfg = normalizeSlideshowConfig(isSlideshow ? wp : {});

  rng("slideIntervalSec", cfg.intervalSec, "slideIntervalVal");
  val("slideFadeMs", cfg.transitionMs);
  if (g("slideFadeVal")) g("slideFadeVal").textContent = (cfg.transitionMs / 1000).toFixed(1);
  chk("slideShuffleChk", cfg.order === "shuffle");
  updateSliderFill(g("slideIntervalSec"));
  updateSliderFill(g("slideFadeMs"));
  if (g("slideCountBadge")) g("slideCountBadge").textContent = `${slides.length}/${WA_SLIDESHOW_MAX_IMAGES} images`;

  const strip = g("slideThumbStrip");
  if (!strip) return;
  if (!slides.length) {
    strip.innerHTML = `<span class="slide-empty">No ${activeSlideTarget === "sidebar" ? "sidebar" : "chat"} slideshow images yet. Add up to ${WA_SLIDESHOW_MAX_IMAGES} images or a folder.</span>`;
    return;
  }
  strip.innerHTML = "";
  slides.forEach((sl, idx) => {
    const item = document.createElement("div");
    item.className = "slide-thumb-item";
    if (sl.thumb) {
      const img = document.createElement("img");
      img.src = sl.thumb;
      img.title = sl.name || `Slide ${idx + 1}`;
      item.appendChild(img);
    }
    const del = document.createElement("button");
    del.className = "slide-thumb-del";
    del.title = "Remove slide";
    del.textContent = "✕";
    del.addEventListener("click", async () => {
      const wpKey = getWpKeyForSlideTarget();
      const cur = settings[wpKey];
      if (!cur || cur.type !== "slideshow") return;
      const [removed] = cur.slides.splice(idx, 1);
      if (removed?.mediaId) replacedMediaIds.add(removed.mediaId);
      if (!cur.slides.length) settings[wpKey] = null;
      await renderSettings();
      await applyAndNotify();
    });
    item.appendChild(del);
    strip.appendChild(item);
  });
}

async function handlePopupSlideshowBatch(files) {
  if (!files || !files.length) return;
  const wpKey = getWpKeyForSlideTarget();
  const isSidebar = activeSlideTarget === "sidebar";
  const cur = settings[wpKey];
  const existingSlides = cur?.type === "slideshow" && Array.isArray(cur.slides) ? cur.slides : [];
  const badge = g("slideCountBadge");
  if (badge) badge.textContent = "Optimizing…";
  setStatusPill("Importing…", "preview");

  try {
    const res = await processSlideshowBatch(files, {
      scope: isSidebar ? "sbslide" : "gslide",
      existingCount: existingSlides.length,
      onProgress: (c, t) => { if (badge) badge.textContent = `Optimizing ${c}/${t}…`; },
      saveToStorage: true,
    });
    if (!res.slides.length) {
      setStatusPill(res.skippedLimit > 0 ? `Max ${WA_SLIDESHOW_MAX_IMAGES} reached` : "No images found", "error");
      renderSlideshowEditor();
      return;
    }

    if (cur && cur.type !== "slideshow" && cur.mediaId) {
      replacedMediaIds.add(cur.mediaId);
    }
    const cfg = normalizeSlideshowConfig({
      intervalSec: parseInt(getVal("slideIntervalSec"), 10) || 15,
      transitionMs: parseInt(getVal("slideFadeMs"), 10) || 1200,
      order: getBool("slideShuffleChk") ? "shuffle" : "sequential",
    });

    settings[wpKey] = {
      type: "slideshow",
      slides: [...existingSlides, ...res.slides],
      intervalSec: cfg.intervalSec,
      transitionMs: cfg.transitionMs,
      order: cfg.order,
      ...(isSidebar ? {} : { blur: getBool("globalWpBlur") }),
      thumb: existingSlides[0]?.thumb || res.slides[0]?.thumb || null,
    };

    await renderSettings();
    await applyAndNotify();
    setStatusPill(`Added ${res.slides.length} slide(s)${res.skippedLimit ? ` (cap ${WA_SLIDESHOW_MAX_IMAGES})` : ""}`, "saved");
  } catch (e) {
    waError("Slideshow batch import failed:", e);
    setStatusPill("Import failed", "error");
    renderSlideshowEditor();
  }
}

function updateActiveSlideshowConfig() {
  const wpKey = getWpKeyForSlideTarget();
  const cur = settings[wpKey];
  if (!cur || cur.type !== "slideshow") return;
  cur.intervalSec = parseInt(getVal("slideIntervalSec"), 10) || 15;
  cur.transitionMs = parseInt(getVal("slideFadeMs"), 10) || 1200;
  cur.order = getBool("slideShuffleChk") ? "shuffle" : "sequential";
  if (settings.livePreview) {
    setStatusPill("Previewing…", "preview");
    scheduleLivePreview();
  }
  scheduleAutoSave();
}

function setupTabs() {
  const footer = g("actionFooter");
  const updateFooterVisibility = (tabName) => {
    if (!footer) return;
    footer.classList.toggle("hidden", tabName === "chats" || tabName === "tools");
  };

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      g(`tab-${tab.dataset.tab}`)?.classList.add("active");
      updateFooterVisibility(tab.dataset.tab);

      if (tab.dataset.tab === "chats") {
        loadCurrentChat();
        renderChatList();
      } else if (tab.dataset.tab === "tools") {
        refreshStorageStats();
      }
    });
  });

  // Segmented surface bar switcher inside Glass tab
  document.querySelectorAll("[data-surface-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.surfaceTab;
      document.querySelectorAll("[data-surface-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll("[data-surface-panel]").forEach((p) => {
        p.classList.toggle("active", p.dataset.surfacePanel === target);
      });
    });
  });

  // Segmented weather switcher inside FX tab
  document.querySelectorAll("#weatherSegGroup .weather-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fx = btn.dataset.weather || "off";
      val("weatherEffect", fx);
      syncWeatherPillsUI(fx);
      onSettingInputChanged();
    });
  });

  // Segmented sidebar weather switcher inside FX tab
  document.querySelectorAll("#sidebarWeatherSegGroup .weather-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fx = btn.dataset.sbWeather || "inherit";
      val("sidebarWeatherEffect", fx);
      syncSidebarWeatherPillsUI(fx);
      onSettingInputChanged();
    });
  });

  // Slideshow target switcher (Chat BG vs Sidebar BG)
  document.querySelectorAll("[data-slide-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSlideTarget = btn.dataset.slideTarget === "sidebar" ? "sidebar" : "global";
      renderSlideshowEditor();
    });
  });
}

function setupListeners() {
  const rangePairs = [
    ["outBubbleOpacity", "outOpacityVal"],
    ["inBubbleOpacity", "inOpacityVal"],
    ["blurIntensity", "blurVal"],
    ["fontSize", "fontSizeVal"],
    ["convHeaderOpacity", "convHeaderOpacityVal"],
    ["convHeaderBlur", "convHeaderBlurVal"],
    ["composeFooterOpacity", "composeFooterOpacityVal"],
    ["composeFooterBlur", "composeFooterBlurVal"],
    ["composeBoxOpacity", "composeBoxOpacityVal"],
    ["composeBoxBlur", "composeBoxBlurVal"],
    ["navStripOpacity", "navStripOpacityVal"],
    ["navStripBlur", "navStripBlurVal"],
    ["chatlistHeaderOpacity", "chatlistHeaderOpacityVal"],
    ["chatlistHeaderBlur", "chatlistHeaderBlurVal"],
    ["chatBgTintOpacity", "chatBgTintVal"],
    ["chatBgZoom", "chatBgZoomVal"],
    ["sidebarTintOpacity", "sidebarTintVal"],
    ["sidebarBgZoom", "sidebarBgZoomVal"],
    ["sidebarBlurIntensity", "sidebarBlurVal"],
    ["chatCardOpacity", "chatCardOpacityVal"],
    ["chatCardBlurIntensity", "chatCardBlurIntensityVal"],
    ["weatherDensity", "weatherDensityVal"],
    ["weatherSnowPile", "weatherSnowPileVal"],
    ["weatherDripRate", "weatherDripRateVal"],
    ["sidebarWeatherDensity", "sidebarWeatherDensityVal"],
  ];
  for (const [rangeId, labelId] of rangePairs) {
    const el = g(rangeId);
    if (!el) continue;
    el.addEventListener("input", () => {
      if (g(labelId)) g(labelId).textContent = el.value;
      onSettingInputChanged();
    });
  }

  const instantIds = [
    "enabled", "outBubbleColor", "blurOutBubble", "inBubbleColor", "blurInBubble",
    "hideTranslucentTails", "glassRim", "autoTextContrast",
    "fontFamily", "headerColor", "composeFooterColor", "composeBoxColor", "navStripColor",
    "chatlistHeaderColor", "globalWpBlur", "chatBgTintColor", "autoCropWallpaperBars", "sidebarTintColor",
    "blurSidebar", "sidebarColor", "chatCardBgColor", "chatCardBlur",
    "floatingCards", "zenUiMode", "hideGetAppBanner",
    "livePreview", "chatAnimations", "startupAnimation",
    "weatherEffect", "weatherBubbleFX",
    "sidebarWeatherEffect", "sidebarWeatherCards",
    "pauseVideoWhenHidden", "pauseVideoWhenUnfocused", "performanceMode",
  ];
  for (const id of instantIds) {
    const el = g(id);
    if (!el) continue;
    const evt = el.type === "color" ? "input" : "change";
    el.addEventListener(evt, () => {
      if (id === "weatherEffect") syncWeatherPillsUI(el.value || "off");
      onSettingInputChanged();
    });
  }

  document.querySelectorAll(".reset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      val(btn.dataset.target, btn.dataset.default || "");
      onSettingInputChanged();
    });
  });

  document.querySelectorAll(".preset-chip").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });

  // Global wallpaper upload/remove
  g("wa-global-btn-img").addEventListener("click", () => g("wa-global-file-img").click());
  g("wa-global-btn-vid").addEventListener("click", () => g("wa-global-file-vid").click());
  g("wa-global-btn-slides")?.addEventListener("click", () => {
    activeSlideTarget = "global";
    renderSlideshowEditor();
    g("slideshowEditorCard")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  g("wa-global-file-img").addEventListener("change", (e) => handlePopupUpload("global", "image", e.target));
  g("wa-global-file-vid").addEventListener("change", (e) => handlePopupUpload("global", "video", e.target));
  g("wa-global-btn-remove").addEventListener("click", () => handlePopupRemoveWp("global"));

  // Sidebar wallpaper upload/remove
  g("wa-sidebar-btn-img").addEventListener("click", () => g("wa-sidebar-file-img").click());
  g("wa-sidebar-btn-vid").addEventListener("click", () => g("wa-sidebar-file-vid").click());
  g("wa-sidebar-btn-slides")?.addEventListener("click", () => {
    activeSlideTarget = "sidebar";
    renderSlideshowEditor();
    g("slideshowEditorCard")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  g("wa-sidebar-file-img").addEventListener("change", (e) => handlePopupUpload("sidebar", "image", e.target));
  g("wa-sidebar-file-vid").addEventListener("change", (e) => handlePopupUpload("sidebar", "video", e.target));
  g("wa-sidebar-btn-remove").addEventListener("click", () => handlePopupRemoveWp("sidebar"));

  // Slideshow controls
  g("slideAddImgsBtn")?.addEventListener("click", () => g("slideFilesInput").click());
  g("slideAddFolderBtn")?.addEventListener("click", () => g("slideFolderInput").click());
  g("slideFilesInput")?.addEventListener("change", (e) => { handlePopupSlideshowBatch(e.target.files); e.target.value = ""; });
  g("slideFolderInput")?.addEventListener("change", (e) => { handlePopupSlideshowBatch(e.target.files); e.target.value = ""; });
  g("slideClearBtn")?.addEventListener("click", async () => {
    const wpKey = getWpKeyForSlideTarget();
    for (const id of collectWpMediaIds(settings[wpKey])) replacedMediaIds.add(id);
    settings[wpKey] = null;
    await renderSettings();
    await applyAndNotify();
  });
  g("slideIntervalSec")?.addEventListener("input", () => {
    if (g("slideIntervalVal")) g("slideIntervalVal").textContent = g("slideIntervalSec").value;
    updateSliderFill(g("slideIntervalSec"));
    updateActiveSlideshowConfig();
  });
  g("slideFadeMs")?.addEventListener("input", () => {
    if (g("slideFadeVal")) g("slideFadeVal").textContent = (Number(g("slideFadeMs").value) / 1000).toFixed(1);
    updateSliderFill(g("slideFadeMs"));
    updateActiveSlideshowConfig();
  });
  g("slideShuffleChk")?.addEventListener("change", updateActiveSlideshowConfig);

  // One-click Sidebar Glass helper
  g("glassifySidebarBtn").addEventListener("click", async () => {
    settings = mergeDefaults({
      ...settings,
      convHeaderOpacity: 36,
      convHeaderBlur: 14,
      navStripOpacity: 30,
      navStripBlur: 10,
      chatlistHeaderOpacity: 30,
      chatlistHeaderBlur: 10,
      composeFooterOpacity: 0,
      composeFooterBlur: 0,
      composeBoxOpacity: 55,
      composeBoxBlur: 14,
      chatCardOpacity: 38,
      floatingCards: true,
      zenUiMode: true,
      glassRim: true,
      sidebarTintOpacity: Math.max(settings.sidebarTintOpacity || 0, 16),
    });
    await renderSettings();
    await applyAndNotify();
  });

  // One-click 0% transparent structural bars
  g("zeroBarsBtn")?.addEventListener("click", async () => {
    settings = mergeDefaults({
      ...settings,
      navStripOpacity: 0,
      navStripBlur: 0,
      chatlistHeaderOpacity: 0,
      chatlistHeaderBlur: 0,
      convHeaderOpacity: 0,
      convHeaderBlur: 0,
      composeFooterOpacity: 0,
      composeFooterBlur: 0,
    });
    await renderSettings();
    await applyAndNotify();
  });

  // Actions
  g("applyBtn").addEventListener("click", applyAndNotify);
  g("revertBtn").addEventListener("click", async () => {
    if (!initialSettingsSnapshot) return;
    clearTimeout(autoSaveTimer);
    for (const id of collectWpMediaIds(settings.globalWallpaper)) {
      if (!collectWpMediaIds(initialSettingsSnapshot.globalWallpaper).includes(id)) replacedMediaIds.add(id);
    }
    for (const id of collectWpMediaIds(settings.sidebarWallpaper)) {
      if (!collectWpMediaIds(initialSettingsSnapshot.sidebarWallpaper).includes(id)) replacedMediaIds.add(id);
    }
    settings = mergeDefaults(JSON.parse(JSON.stringify(initialSettingsSnapshot)));
    await renderSettings();
    await saveSettings({ cleanupReplaced: true });
    await notifyWhatsAppTabs({ type: "SETTINGS_UPDATED" });
    setStatusPill("Reverted", "saved");
  });
  g("resetAllBtn").addEventListener("click", async () => {
    clearTimeout(autoSaveTimer);
    for (const id of collectWpMediaIds(settings.globalWallpaper)) replacedMediaIds.add(id);
    for (const id of collectWpMediaIds(settings.sidebarWallpaper)) replacedMediaIds.add(id);
    settings = mergeDefaults();
    await renderSettings();
    await applyAndNotify();
  });

  // Per-chat search & quick customize
  g("chatSearchInput").addEventListener("input", renderChatList);
  g("editActiveChatBtn").addEventListener("click", async () => {
    if (!activeTabId) return;
    try {
      await chrome.tabs.sendMessage(activeTabId, { type: "OPEN_CHAT_MODAL" });
      window.close();
    } catch (e) {
      waWarn("Failed to open modal:", e);
    }
  });

  // System tab tools
  g("cleanupMediaBtn").addEventListener("click", async () => {
    const removedCount = await cleanupOrphanMedia(settings, chatSettings);
    await refreshStorageStats();
    setStatusPill(`Cleaned ${removedCount}`, "saved");
  });
  g("exportThemeBtn").addEventListener("click", exportThemeJson);
  g("importThemeBtn").addEventListener("click", () => g("importThemeFile").click());
  g("importThemeFile").addEventListener("change", importThemeJson);
  g("runDiagBtn").addEventListener("click", runTabDiagnostic);
  g("refreshResBtn")?.addEventListener("click", () => { refreshStorageStats(); refreshLiveResources(); });
  g("resourceStrip")?.addEventListener("click", () => {
    document.querySelector('.tab[data-tab="tools"]')?.click();
    refreshLiveResources();
  });
}

// ---------------------------------------------------------------------------
// WALLPAPER UPLOADS IN POPUP
// ---------------------------------------------------------------------------
async function handlePopupUpload(target, kind, inputEl) {
  const file = inputEl.files?.[0];
  inputEl.value = "";
  if (!file) return;

  const isGlobal = target === "global";
  const previewId = isGlobal ? "global-wp-preview" : "sidebar-wp-preview";
  const placeholderId = isGlobal ? "global-wp-placeholder" : "sidebar-wp-placeholder";
  const slot = isGlobal ? "previewGlobal" : "previewSidebar";

  const previewEl = g(previewId);
  if (previewEl) previewEl.innerHTML = `<span>${kind === "image" ? "Optimizing image…" : "Loading video…"}</span>`;
  setStatusPill("Processing…", "preview");

  try {
    const processed = await processWallpaperFile(file, kind);
    const mediaId = generateMediaId(target);
    await saveMediaPayload(mediaId, processed);

    for (const id of collectWpMediaIds(isGlobal ? settings.globalWallpaper : settings.sidebarWallpaper)) {
      replacedMediaIds.add(id);
    }

    if (isGlobal) {
      settings.globalWallpaper = {
        mediaId,
        type: kind,
        blur: getBool("globalWpBlur"),
        thumb: processed.thumbDataUrl || null,
      };
    } else {
      settings.sidebarWallpaper = {
        mediaId,
        type: kind,
        thumb: processed.thumbDataUrl || null,
      };
    }

    await renderWallpaperPreview(previewId, placeholderId, slot, isGlobal ? settings.globalWallpaper : settings.sidebarWallpaper);
    await applyAndNotify();
    if (processed.optimized && file.size > 0) {
      const savedPct = Math.max(1, Math.round((1 - processed.byteLength / file.size) * 100));
      setStatusPill(`Saved (${savedPct}% smaller)`, "saved");
    }
  } catch (e) {
    waError("Popup upload failed:", e);
    setStatusPill("Upload failed", "error");
    await renderSettings();
  }
}

async function handlePopupRemoveWp(target) {
  const isGlobal = target === "global";
  for (const id of collectWpMediaIds(isGlobal ? settings.globalWallpaper : settings.sidebarWallpaper)) {
    replacedMediaIds.add(id);
  }

  if (isGlobal) {
    settings.globalWallpaper = null;
    await renderWallpaperPreview("global-wp-preview", "global-wp-placeholder", "previewGlobal", null);
  } else {
    settings.sidebarWallpaper = null;
    await renderWallpaperPreview("sidebar-wp-preview", "sidebar-wp-placeholder", "previewSidebar", null);
  }
  renderSlideshowEditor();
  await applyAndNotify();
}

// ---------------------------------------------------------------------------
// PER-CHAT LIST
// ---------------------------------------------------------------------------
async function findWhatsAppTab() {
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (activeTab?.id && activeTab.url?.startsWith("https://web.whatsapp.com")) {
    return activeTab;
  }
  const waTabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
  return waTabs.find((t) => t.active) || waTabs[0] || null;
}

async function loadCurrentChat() {
  const label = g("currentChatLabel");
  const editBtn = g("editActiveChatBtn");
  try {
    const tab = await findWhatsAppTab();
    if (!tab?.id) throw new Error("Not on WhatsApp Web");
    activeTabId = tab.id;
    const res = await chrome.tabs.sendMessage(tab.id, { type: "GET_CURRENT_CHAT" });
    const name = res?.chatName || null;
    label.textContent = name || "No chat open";
    if (editBtn) editBtn.disabled = !name;
  } catch {
    activeTabId = null;
    label.textContent = "Open WhatsApp Web first";
    if (editBtn) editBtn.disabled = true;
  }
}

function renderChatList() {
  const container = g("chat-list-container");
  if (!container) return;

  const query = (g("chatSearchInput")?.value || "").trim().toLowerCase();
  const entries = Object.entries(chatSettings).filter(([name]) =>
    !query || name.toLowerCase().includes(query)
  );

  if (!entries.length) {
    container.innerHTML = query
      ? `<div class="empty-msg">No saved chats matching "${query.replace(/</g, "&lt;")}".</div>`
      : `<div class="empty-msg">
           No per-chat themes saved yet.<br>
           <span class="hint">Open a chat and click Customize above</span>
         </div>`;
    return;
  }

  container.innerHTML = "";
  entries.forEach(([chatName, cs], idx) => {
    const item = document.createElement("div");
    item.className = "chat-item";

    const header = document.createElement("div");
    header.className = "chat-item-header";

    const hasWp = Boolean(
      (cs.wallpaperType === "slideshow" && Array.isArray(cs.wallpaperSlides) && cs.wallpaperSlides.length > 0) ||
      ((cs.wallpaperType === "image" || cs.wallpaperType === "video") && (cs.wallpaperMediaId || cs.wallpaperData))
    );
    let thumb;
    if (hasWp && cs.wallpaperThumb) {
      thumb = document.createElement("img");
      thumb.src = cs.wallpaperThumb;
    } else if (hasWp && cs.wallpaperType === "slideshow" && cs.wallpaperSlides?.[0]?.thumb) {
      thumb = document.createElement("img");
      thumb.src = cs.wallpaperSlides[0].thumb;
    } else if (hasWp && cs.wallpaperType === "image" && cs.wallpaperData) {
      thumb = document.createElement("img");
      thumb.src = cs.wallpaperData;
    } else {
      thumb = document.createElement("div");
      thumb.style.cssText = "display:flex;align-items:center;justify-content:center;font-size:17px;";
      thumb.textContent = hasWp ? (cs.wallpaperType === "video" ? "🎬" : cs.wallpaperType === "slideshow" ? "🎞" : "📷") : "💬";
    }
    thumb.className = "chat-item-thumb";

    // Lazily populate image thumbnail if legacy item lacked precomputed thumb
    if (hasWp && cs.wallpaperType === "image" && !cs.wallpaperThumb && !cs.wallpaperData && cs.wallpaperMediaId) {
      urlManager.resolveUrl(`chatThumb_${idx}`, { mediaId: cs.wallpaperMediaId, type: "image" }).then((u) => {
        if (u && thumb.parentNode) {
          const img = document.createElement("img");
          img.src = u;
          img.className = "chat-item-thumb";
          thumb.replaceWith(img);
        }
      }).catch(() => {});
    }

    const name = document.createElement("div");
    name.className = "chat-item-name";
    name.textContent = chatName;

    const del = document.createElement("button");
    del.className = "chat-item-del";
    del.title = "Delete all settings for this chat";
    del.textContent = "✕";
    del.addEventListener("click", async () => {
      const removedIds = [];
      if (chatSettings[chatName]?.wallpaperMediaId) removedIds.push(chatSettings[chatName].wallpaperMediaId);
      if (Array.isArray(chatSettings[chatName]?.wallpaperSlides)) {
        for (const sl of chatSettings[chatName].wallpaperSlides) if (sl?.mediaId) removedIds.push(sl.mediaId);
      }
      delete chatSettings[chatName];
      await saveChatSettings();
      if (removedIds.length) {
        const refs = collectReferencedMediaIds(settings, chatSettings);
        const unused = removedIds.filter((id) => !refs.has(id));
        if (unused.length) await deleteMediaKeys(unused);
      }
      await notifyWhatsAppTabs({ type: "SETTINGS_UPDATED" });
      renderChatList();
      refreshStorageStats();
    });

    header.append(thumb, name, del);

    const tags = document.createElement("div");
    tags.className = "chat-item-tags";

    if (hasWp) {
      const t = document.createElement("span");
      t.className = "tag wp";
      t.textContent = cs.wallpaperType === "video"
        ? "🎬 Video WP"
        : cs.wallpaperType === "slideshow"
          ? `🎞 ${cs.wallpaperSlides?.length || 0} slides`
          : "📷 Image WP";
      tags.appendChild(t);
    }
    if (cs.weatherEffect && cs.weatherEffect !== "inherit") {
      const t = document.createElement("span");
      t.className = "tag fx";
      t.textContent = cs.weatherEffect === "snow" ? "❄️ Snow" : cs.weatherEffect === "rain" ? "🌧️ Rain" : cs.weatherEffect === "sakura" ? "🌸 Sakura" : "FX Off";
      tags.appendChild(t);
    }
    if (cs.wallpaperBlur) {
      const t = document.createElement("span");
      t.className = "tag blur";
      t.textContent = "✨ Blur";
      tags.appendChild(t);
    }
    if (cs.wallpaperTintOpacity > 0) {
      const t = document.createElement("span");
      t.className = "tag";
      t.textContent = `🌑 Dim ${cs.wallpaperTintOpacity}%`;
      tags.appendChild(t);
    }
    if (cs.overrideOutBubble && cs.outBubbleColor) {
      const safeOut = normalizeHex(cs.outBubbleColor, "#144d37");
      const t = document.createElement("span");
      t.className = "tag out";
      t.style.cssText = `color:${safeOut};border-color:${safeOut};background:${hexToRgba(safeOut, 0.15)};`;
      t.textContent = `↑ ${Math.round(cs.outBubbleOpacity ?? 100)}%${cs.blurOutBubble ? " blur" : ""}`;
      tags.appendChild(t);
    }
    if (cs.overrideInBubble && cs.inBubbleColor) {
      const safeIn = normalizeHex(cs.inBubbleColor, "#242626");
      const t = document.createElement("span");
      t.className = "tag in";
      t.style.cssText = `color:${safeIn};border-color:${safeIn};background:${hexToRgba(safeIn, 0.15)};`;
      t.textContent = `↓ ${Math.round(cs.inBubbleOpacity ?? 100)}%${cs.blurInBubble ? " blur" : ""}`;
      tags.appendChild(t);
    }

    item.append(header, tags);
    container.appendChild(item);
  });
}

// ---------------------------------------------------------------------------
// SYSTEM TOOLS: STORAGE, BACKUP, DIAGNOSTICS
// ---------------------------------------------------------------------------
async function refreshStorageStats() {
  const box = g("storageStatsBox");
  try {
    const { bytesInUse, mediaCount, mediaBytes, settingsBytes, orphanCount, orphanBytes } =
      await getStorageBreakdown(settings, chatSettings);
    const chatsCount = Object.keys(chatSettings).length;
    const usedText = bytesInUse != null ? formatBytes(bytesInUse) : "Unavailable";
    if (box) {
      const orphanNote = orphanCount > 0 ? ` • ${orphanCount} orphan (${formatBytes(orphanBytes)})` : " • 0 orphans";
      box.textContent = `Disk used: ${usedText} (${mediaCount} media: ${formatBytes(mediaBytes ?? 0)}, settings: ${formatBytes(settingsBytes ?? 0)})${orphanNote} • ${chatsCount} custom chat(s)`;
    }
    if (g("resStripDisk")) g("resStripDisk").textContent = bytesInUse != null ? formatBytes(bytesInUse) : "—";
    if (g("resDiskVal")) g("resDiskVal").textContent = usedText;
    if (g("resDiskSub")) {
      g("resDiskSub").textContent = orphanCount > 0
        ? `${mediaCount} media • ${orphanCount} orphan (${formatBytes(orphanBytes)})`
        : `${mediaCount} media • ${formatBytes(settingsBytes ?? 0)} cfg`;
    }
  } catch {
    if (box) box.textContent = "Unable to inspect storage.";
  }
}

async function refreshLiveResources() {
  try {
    const tab = await findWhatsAppTab();
    if (!tab?.id) {
      if (g("resStripRam")) g("resStripRam").textContent = "Idle";
      if (g("resStripCpu")) g("resStripCpu").textContent = "0ms";
      if (g("resStripGpu")) g("resStripGpu").textContent = "Off";
      if (g("resRamVal")) g("resRamVal").textContent = "Tab closed";
      if (g("resCpuVal")) g("resCpuVal").textContent = "0 ms";
      if (g("resGpuVal")) { g("resGpuVal").textContent = "Off"; g("resGpuVal").className = "res-val"; }
      return;
    }
    const diag = await chrome.tabs.sendMessage(tab.id, { type: "RUN_DIAGNOSTIC" });
    const r = diag?.resources;
    if (!r) return;

    const ramStr = `~${formatBytes(r.estMediaRamBytes || 0)}`;
    const cpuStr = r.activeFxCanvases > 0 ? `${r.fxFrameMs.toFixed(1)}ms` : `${(r.lastBatchMs || 0).toFixed(1)}ms`;
    const gpuTier = r.gpuLoadTier || "Low";
    const tierCls = gpuTier === "High" ? "tier-high" : gpuTier === "Medium" ? "tier-med" : "";

    if (g("resStripRam")) g("resStripRam").textContent = ramStr;
    if (g("resStripCpu")) g("resStripCpu").textContent = r.activeFxCanvases > 0 ? `${r.fxFrameMs.toFixed(1)}ms` : "Idle";
    if (g("resStripGpu")) g("resStripGpu").textContent = gpuTier;

    if (g("resRamVal")) g("resRamVal").textContent = ramStr;
    if (g("resRamSub")) {
      const heapNote = r.tabJsHeapBytes ? ` • Tab JS ${formatBytes(r.tabJsHeapBytes)}` : "";
      g("resRamSub").textContent = `Blobs ${formatBytes(r.blobCacheBytes || 0)}${heapNote}`;
    }
    if (g("resCpuVal")) {
      g("resCpuVal").textContent = r.activeFxCanvases > 0
        ? `${r.fxFrameMs.toFixed(1)}ms (${r.fxCpuPctOfFrameBudget}%)`
        : `${(r.lastBatchMs || 0).toFixed(1)}ms batch`;
    }
    if (g("resCpuSub")) {
      g("resCpuSub").textContent = r.activeFxCanvases > 0
        ? `of 16.7ms 60Hz budget • ${r.activeFxCanvases} FX`
        : `FX idle • 0ms frame cost`;
    }
    if (g("resGpuVal")) {
      g("resGpuVal").textContent = gpuTier;
      g("resGpuVal").className = `res-val ${tierCls}`.trim();
    }
    if (g("resGpuSub")) {
      g("resGpuSub").textContent = `${r.blurEnabledCount} blurs • ${r.activeVideos} vid (${r.pooledVideos} pool) • ${r.slideLayersCount} slide`;
    }
  } catch {
    if (g("resStripRam")) g("resStripRam").textContent = "—";
    if (g("resStripCpu")) g("resStripCpu").textContent = "—";
    if (g("resStripGpu")) g("resStripGpu").textContent = "—";
  }
}

function exportThemeJson() {
  const exportObj = { ...settings };
  delete exportObj.globalWallpaper;
  delete exportObj.sidebarWallpaper;
  const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "whatsapp-theme-preset.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importThemeJson(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const sanitized = sanitizeThemeSettings(parsed);
    settings = mergeDefaults({ ...settings, ...sanitized });
    await renderSettings();
    await applyAndNotify();
    setStatusPill(`Imported ${Object.keys(sanitized).length} keys ✓`, "saved");
  } catch (err) {
    waError("Import failed:", err);
    setStatusPill("Invalid JSON", "error");
  }
}

async function runTabDiagnostic() {
  const out = g("diagOutput");
  if (!out) return;
  out.style.display = "block";
  out.textContent = "Inspecting active tab…";
  try {
    const tab = await findWhatsAppTab();
    if (!tab?.id) {
      out.textContent = "Open https://web.whatsapp.com/ first.";
      return;
    }
    const diag = await chrome.tabs.sendMessage(tab.id, { type: "RUN_DIAGNOSTIC" });
    out.textContent = JSON.stringify(diag, null, 2);
  } catch (e) {
    out.textContent = `Could not reach content script: ${e?.message || e}\nRefresh WhatsApp Web and try again.`;
  }
}

// ---------------------------------------------------------------------------
// DOM HELPERS
// ---------------------------------------------------------------------------
function g(id) { return document.getElementById(id); }
function getVal(id) { return g(id)?.value ?? ""; }
function getBool(id) { return g(id)?.checked ?? false; }
function val(id, v) { if (g(id)) g(id).value = v; }
function chk(id, v) { if (g(id)) g(id).checked = Boolean(v); }
function rng(id, v, labelId) {
  val(id, v);
  if (labelId && g(labelId)) g(labelId).textContent = String(v);
}
