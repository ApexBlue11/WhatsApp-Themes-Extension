# WhatsApp Themes v3.3

> **High-performance glassmorphism themes, Antigravity Zen UI, multi-image crossfade slideshows (global, per-chat & sidebar), smart full-bleed auto-trim bar cropping & zoom, scroll-locked Snow/Rain/Sakura Weather FX (per-chat & sidebar), live resource monitor, startup splash, and instant-cached video wallpapers for WhatsApp Web.**

[![Download ZIP](https://img.shields.io/badge/Download-ZIP-orange?style=for-the-badge&logo=github)](https://github.com/ApexBlue11/WhatsApp-Themes-Extension/archive/refs/heads/main.zip)
[![Download Installer](https://img.shields.io/badge/Download-Installer.bat-blue?style=for-the-badge&logo=windows)](https://github.com/ApexBlue11/WhatsApp-Themes-Extension/raw/main/install.bat?download=)

## ⚡ Windows Easy Install (Anti-Virus Safe)

To install without downloading any executables or triggering Antivirus/SmartScreen blocks, open **PowerShell** and run:

```powershell
irm -useb https://raw.githubusercontent.com/ApexBlue11/WhatsApp-Themes-Extension/main/install.ps1 | iex
```

## What's New in v3.3.0

- **Live Resource Monitor & Strip:** A compact strip right below the popup tabs shows live **Disk (`chrome.storage.local`)**, **Est. Media RAM** (Blob cache + canvas buffers + decoded slide layers), **FX / DOM Cost** (`ms` / `%` of `16.7ms` 60Hz budget), and **GPU Layer Load** (`Low / Medium / High`). Clicking the strip opens **System → Live Resource Monitor** for the full breakdown (plus a reminder to use Chrome's **Shift+Esc** for exact OS-level CPU%/GPU%).
- **Safe Automatic Orphan Cleanup:** Replaced/deleted media is removed immediately on save/reset/delete, and stale unreferenced `wa_media_*` orphans (`>10 min` old) are now automatically swept by `background.js` on Chrome startup and extension update.

## What's New in v3.2.0

- **Sakura Cherry-Blossom FX (`🌸 Sakura`):** Available globally, per chat, and independently for the Sidebar (`Off / Snow / Rain / Sakura`). Renders pre-rendered notched blush & rose petal sprites with 3D tumbling breeze physics, scroll-locked SVG resting petal caps along message bubbles/typing pill/chat cards, gentle drifting petal detachments, and an Enter-key blossom burst.

## What's New in v3.1.0

- **Smart Full-Bleed Cover & Auto-Trim Empty Bars:**
  - Automatically detects and crops baked-in neutral black, near-black, grey, white, or transparent letterbox/pillarbox bars non-destructively at runtime (`detectSolidBarsFromImageData` + exact `computeCoverFillTransform` math) so images always fill the entire sidebar and chat pane without empty margins — including existing uploaded wallpapers.
  - Enforces full-bleed `cover` rules across single images, slideshow `<img>` layers, and video wallpapers with dynamic blur overscan (`1 + blurPx * 0.014`) and `ResizeObserver` updates on window resize.
  - Adds **Zoom (`100%–200%`)** sliders for global Chat BG, Sidebar BG, and per-chat wallpapers (plus an **Auto-trim empty bars** toggle in the `Glass` tab) for fine-tuning textured or decorative frames.

## What's New in v3.0.0

- **Image Slideshows (Global, Per-Chat & Sidebar):**
  - Import up to **30 images** via **multi-select** or **folder picker** (`webkitdirectory`) for global Chat BG, Sidebar BG, or any individual chat — alongside single Image and Video wallpaper modes.
  - **Smooth dual-layer crossfade** (`opacity` transition with `img.decode()` preloading before fading so slides never flash blank), editable **interval** (`3–300s`), **fade duration** (`0.3–3.0s`), and **sequential / shuffle** order.
  - Compresses large images to WebP (`maxDim: 1920`, `quality: 0.84`, `96px` thumbs), stores slides under split `wa_media_*` keys, decodes only **2 active layers** at once, remembers the last slide per chat/sidebar, and automatically pauses/resumes timers & preloading (preserving remaining slide time) when hidden or unfocused — following the same **System** power toggles as video wallpapers and Weather FX.
- **Zero-Lag Scroll-Locked Snow & Rain FX:**
  - Snow caps, rain rim sheens, and hanging droplets are mounted as GPU-composited DOM/SVG layers inside each scrolling message bubble, typing capsule, and sidebar chat card — **0px scroll lag and 0px teleporting** while scrolling.
  - Sky particles, free-falling teardrops, ripples, and splashes run on lightweight `<canvas>` layers (`~0.6ms/frame` chat, `~0.15ms/frame` sidebar).
- **Per-Chat & Sidebar Weather FX:**
  - Set Weather FX **globally**, **per chat** (`Inherit`, `Off`, `Snow`, `Rain` with optional intensity, snow pile, drip rate, and bubble-cap overrides inside the chat modal), and independently for the **Sidebar** (`Inherit`, `Off`, `Snow`, `Rain`, intensity, and card accumulation).

## Features

- **Curated 1-Click Presets**: *Antigravity Zen* (featured), *WhatsApp Default*, *Midnight*, *Emerald*, *AMOLED*, *Oceanic*, and *Warm Dusk*.
- **Compact 5-Tab Popup UI**: `Style` (with **live mini-chat preview** strip, side-by-side Sent/Received bubble cards, custom emerald progress sliders & typography), `Glass` (side-by-side Chat & Sidebar wallpaper pickers + 6-pill `Surfaces & Bars` switcher with `Glassify` and `0% Bars` shortcuts), `FX`, `Chats`, and `System`.
- **2026 WDS Full Transparency & Single-Border Cleanup**:
  - Overrides live WhatsApp Web StyleX tokens (`.xdwp13e` nav rail, `.xk7ee7b` compose capsule, tray, headers, and elevated promo wrappers) so `0%` opacity cleanly reveals wallpapers across every structural bar.
  - Eliminates nested double borders and native divider hairlines on floating chat cards, search bar, and the `"Type a message"` capsule.
  - Independent **Typing Area (Compose Pill)** colour, opacity, and backdrop blur controls.
- **Per-Chat Themes & Obsidian Glass Modal**: Independent image/video wallpapers, dim/tint overlays, and Sent/Received bubble overrides via `⋮` → `Chat Wallpaper & Theme` (instant `requestAnimationFrame` menu injection) or the popup **Chats** tab.
- **Startup Splash & Live Animations**:
  - `document_start` animated startup reveal (`Aurora Glass`, `Minimal`, or `Off`) using zero-blur radial-gradient aurora orbs and subtle starlight dots while suppressing WhatsApp's flat loading screen.
  - Smooth chat-open transitions, outgoing/incoming bubble pop-ins, Enter-key send pulse, and a 3-dot cyan/teal **typing indicator wave** in both the header and sidebar.
- **Atmosphere Weather FX (`Off` / `Snow` / `Rain` / `Sakura` — Chat, Per-Chat & Sidebar)**:
  - Pre-rendered bokeh snow sprites, scroll-locked SVG snowdrift caps hugging the rounded shoulders of the typing pill, message bubbles, and sidebar chat cards, plus **Send-Pulse Snow Puff** on `Enter`.
  - 2-layer parallax slanted rain (alpha-bucketed strokes), wet rim glints, expanding elliptical splash ripples, and occasional scroll-locked hanging teardrop drips off higher messages (adjustable drip rate, intensity, and pile thickness).
  - Auto-pauses when hidden/unfocused or in Low-GPU mode; completely removes canvases and DOM caps when toggled `Off`.
- **Readability & Optical Polish**:
  - Real alpha-composited **WCAG 2.1 contrast-ratio solver** that darkens message text, timestamps (`[data-testid="msg-meta"]`), and checkmarks/icons on bright bubbles, plus subtle top-edge specular sheen and rounded quoted-reply framing in Zen UI mode.
- **Performance, Storage & Safety**:
  - Split `wa_media_*` storage so theme saves never rewrite large media blobs; automatic v1→v2 migration and WebP image optimization with compression savings status.
  - 128px/480px video poster layers, 4-slot warm `<video>` DOM pool with hover/idle pre-warming, LRU Blob `ObjectURL` cache with invalidation-epoch race guard, and automatic pause/resume + unexpected-pause self-healing watchdog.
  - Diffed settings fast-path (`applySettingsDiff` with order-independent comparison and serialized apply chain), fast-skip scoped observers, cached structural refs, and `requestAnimationFrame` read-then-write bubble batching.
  - Theme JSON export/import with strict schema sanitization (`sanitizeThemeSettings`), orphan cache cleanup, and built-in **Diagnostics**.

## Install

### Easy Windows Install

1. Download or clone this repository.
2. Run `install.bat` and choose where to copy the extension files.
3. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select that folder.

### Manual Install

1. Download or clone this repository.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select this repository folder (`WhatsApp-Themes-Extension`).
5. Open `https://web.whatsapp.com/`.

## How Wallpapers Are Rendered

Both chat and sidebar wallpapers (image and video) inject dedicated elements at `z-index: -1` inside `isolation: isolate` containers behind WhatsApp's UI, which is made transparent via targeted WDS token overrides. This avoids breaking popovers or colliding with `background-image: none !important` resets.

## Troubleshooting & Diagnostics

- **Nothing applies after updating:** reload the extension card in `chrome://extensions` and refresh open WhatsApp Web tabs.
- **Selector or performance check:** use **System → Run Check** in the popup, or open DevTools on WhatsApp Web, switch the console context to **WhatsApp Themes**, and run `waThemesDiagnostic()` or `waThemesDebugBubbles()`.
- **Verbose logs:** set `DEBUG = true` in `content.js` and `WA_DEBUG = true` in `shared-utils.js`.

## Development & Verification

Main files:

- `manifest.json` — MV3 manifest (`v3.3.0`), permissions, `document_start` splash + `document_idle` content scripts
- `startup.js` — zero-blur animated startup splash screen
- `shared-utils.js` — defaults, presets, WCAG 2.1 contrast solver, schema sanitizer, image/video/slideshow optimizer (`WA_SLIDESHOW_MAX_IMAGES = 30`), split storage & LRU URL manager (`maxCache = 24`)
- `content.js` — WDS transparency/single-border engine, diffed settings fast-path, scoped observers, dual-layer crossfade slideshow controller, video pool, animations, dual scroll-locked Weather FX v3 engine, and glass per-chat modal
- `popup.html` / `popup.css` / `popup.js` — compact 5-tab settings UI with live mini-chat preview
- `background.js` — MV3 service worker handling `onInstalled` v1→v2 migration
- `test/verify.mjs` — automated Chrome for Testing E2E verification suite (excluded from end-user installs by `install.ps1`)

Run syntax checks:

```powershell
node --check shared-utils.js; node --check startup.js; node --check content.js; node --check popup.js; node --check background.js; node --check test/verify.mjs
```

Run the automated E2E harness (requires Chrome for Testing path configured in `test/verify.mjs`):

```powershell
node test/verify.mjs
```
