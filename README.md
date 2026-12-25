# WA Studio (v2.0.0)

Next-generation **greenfield Chrome MV3 rewrite** of *WhatsApp Themes Extension* — built from scratch in modular TypeScript with esbuild, binary `OPFS` + `IndexedDB` media storage, an off-thread `OffscreenCanvas` **WebGL2** FX worker, a persistent **Side Panel Studio**, **Chameleon Mode** wallpaper-driven auto-theming, procedural compose-bar atmospheres, **Point & Paint**, and a `Ctrl+K` Command Palette.

> **Legacy History Preserved:** The previous classic v3.3.0 JavaScript build remains intact in git history at tag [`legacy-v3.3.0`](../../tree/legacy-v3.3.0).

---

## Install (Load Unpacked in Chrome)

1. Clone or download this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select either the **repository root** folder or **`dist/`** (both manifests work).
4. Open [web.whatsapp.com](https://web.whatsapp.com).

## Rebuild From Source

```bash
npm ci
npm run check   # tsc --noEmit && node build.mjs -> dist/
npm run verify  # Runs the 40-check Chrome 149 E2E verification suite
```

---

## Key Features

### Architecture & Storage
- **Binary-first `OPFS` + `IndexedDB` Vault (`src/core/storage.ts`)**: Stores raw `Blob`/`File` images, videos, and 100+ slide collections directly on disk (`0` base64 bloat in `chrome.storage.local`), with warm `<video>` pooling (up to 4) and automatic stale-orphan sweeping.
- **Single Declarative `CONTROL_SCHEMA` (`src/schema/tokens.ts`)**: One typed schema drives validation bounds, `@layer wa-studio` CSS variable emission, diff scopes, and auto-generated Side Panel controls.
- **Reactive Store + 50-Step Undo/Redo (`src/core/store.ts`)**: Live undo/redo history, rule-based chat groups (*Groups*, *Favorites*, substring, regex), and Snapshot A comparison.
- **Stable Chat IDs (`src/core/identity.ts`)**: Keys per-chat themes/FX off JID / `data-id` / phone / avatar hash before falling back to display name, so renaming a contact never loses customization.
- **Self-Healing Selector Registry (`src/core/selectors.ts`)**: Zero hardcoded StyleX hashes; confidence-scored semantic selectors with a **Safe Mode** banner, visual region highlighter, and 1-click recalibrator.

### Visuals, Shaders & Weather FX
- **5 Curated Style Packs**: *Floating Glass*, *iMessage Pill*, *Antigravity Zen*, *Editorial Minimal*, and *Retro Terminal*.
- **Off-thread `OffscreenCanvas` WebGL2 FX Worker (`src/core/fx-worker.ts`, `src/core/fx-renderer.ts`)**: Automatic main-thread fallback if host CSP blocks blob workers.
  - **Aurora**: Multi-filament `fbm()` boreal silk GLSL shader with twinkling starlight.
  - **Rain Glass**: Live WebGL2 wallpaper-refraction GLSL shader distorting the active wallpaper behind edge-feathered sliding drops and jittered mist beads.
  - **Snow, Rain, Sakura, Autumn Leaves, Fireflies, Bokeh**: 3-depth volumetric snow puffs, tapered gradient rain streaks, curling notched cherry-blossom petals, tumbling leaves, and glowing orbs.
- **Procedural Compose-Bar Atmospheres & Bubble Micro-Physics (`src/core/fx-engine.ts`)**:
  - **Snow**: Recursive 60°-branched dendritic hoarfrost `<canvas>` corners + sparkling ice dust, gradient-shaded powdery snowdrifts, and occasional roof-slide snow clumps breaking into mini flakes.
  - **Rain / Rain Glass**: Procedural 3D convex condensation beads, asynchronous dual-wave blurred sloshing water pool with rising micro-bubbles and wave-surge kick on Enter, plus occasional bubble drips.
  - **Sakura & Autumn**: Tucked dark-plum twigs with 5-petal layered blossoms / 5-lobed serrated maple leaves, notched resting caps, and occasional fluttering petals/leaves.
  - **Fireflies, Aurora & Bokeh**: Harmonized corner glow orbs, prism edge wash, and rising sparkles.
- **Scroll-Locked Caps (`drift = 0.00px`)**: Resting bubble/compose caps live directly inside scrolling DOM nodes so scrolling never lags or teleports.
- **Chameleon Mode (`src/core/palette.ts`)**: Extracts dominant/accent/secondary palettes from the active wallpaper or slideshow slide and smoothly morphs bubbles, glass rims, **Weather FX particles/shaders**, and compose-bar atmospheres in real time (`chameleon.tintFx`).
- **Symmetric High-Confidence Smart Fit (`src/core/media.ts`)**: Always preserves untouched centered default `cover` (`translate(0%, 0%) scale(1)`) on clean and moody dark artwork; auto-trim only activates for real **symmetric opposite-side** near-black/charcoal/white matte bars or transparent padding. Supports manual `Zoom (100–200%)`, blur overscan, and mouse + scroll parallax depth.
- **Independent Per-Chat & Sidebar FX/Slideshows**: Mix any FX or slideshow per chat and independently in the sidebar; auto-pauses when the tab is hidden or unfocused.
- **Optional Procedural Web Audio (`src/core/audio.ts`)**: Muted by default (*Rain*, *Fireplace*, *Wind*), with instant capture-phase auto-ducking on active `<audio>`/`<video>` voice notes and hidden-tab pause.
- **Time-of-Day Scenes & Optional Open-Meteo Live Weather (`src/core/scenes.ts`)**: *Morning*, *Daylight*, *Sunset*, *Night* presets + manual or WMO-mapped live weather sync.

### UX Surfaces & Hotkeys
- **Micro Quick-Popup (`src/popup/`)**: Master toggle, 4 favorite scenes, 9 FX pills, Privacy Blur, Focus, Chameleon, live OPFS/frame-cost pill, and `Open Studio`.
- **Persistent Chrome Side Panel (`src/sidepanel/`)**: Stays open beside WhatsApp Web with 6 tabs (*Style*, *Media*, *FX*, *Scenes*, *Rules*, *System*), Undo/Redo, A/B Split-Screen Compare Curtain, `webkitdirectory` folder importer, and `.watheme` bundle export/import (with embedded media blobs and preview card).
- **In-Page `Ctrl+K` Command Palette (`src/core/ui-overlay.ts`)**: Fuzzy search & instant actions (including *"Apply Sakura to Favorites"*, *"Export Scene (.watheme)"*, and *"Reset this chat"*).
- **Direct-Manipulation "Point & Paint"**: Click any WhatsApp surface to tweak tint/opacity/blur or pin a selector override in a floating glass popover.
- **Drag-and-Drop Everywhere**: Drop 1 file onto `#main` for a per-chat wallpaper/video, multiple files or a folder onto `#main` or `#side` for instant crossfade slideshows (recursive `webkitGetAsEntry()` traversal).
- **Keyboard Shortcuts**:
  - `Ctrl+K` — Command Palette
  - `Alt+Shift+P` — Toggle Privacy Blur Mode (hover to unblur)
  - `Alt+Shift+F` — Toggle Zen Focus Mode (collapsible sidebar)
  - `Esc` — Close palette / inspector / compare curtain

---

## Project Structure

```text
src/
  schema/tokens.ts        # Single typed schema, CONTROL_SCHEMA, 5 style packs
  core/
    storage.ts            # OPFS + IndexedDB binary vault & orphan sweeper
    selectors.ts          # Confidence-scored selector registry
    identity.ts           # Stable JID / data-id / phone / avatar-hash chat keys
    store.ts              # Reactive store, 50-step Undo/Redo, rules, snapshots
    palette.ts            # Chameleon palette extraction & WCAG 2.1 contrast
    scenes.ts             # Time-of-Day scenes & Open-Meteo WMO mapping
    theme-compiler.ts     # @layer wa-studio CSS, packs, blur/focus, atmospheres
    media.ts              # Image/video pool/slideshow compositor, smart fit, parallax
    fx-renderer.ts        # WebGL2 Aurora & Rain-Glass shaders + 2D particles
    fx-worker.ts          # OffscreenCanvas Web Worker host
    fx-engine.ts          # Worker/fallback manager, procedural canvases, caps, drips
    audio.ts              # Procedural Web Audio ambient soundscapes
    bundle.ts             # Portable .watheme export/import
    telemetry.ts          # Honest OPFS/IDB, Blob RAM, frame ms & GPU load tier
    ui-overlay.ts         # Ctrl+K, Point & Paint, Drag-Drop, A/B curtain, Safe Mode
  startup.ts              # Animated document_start startup splash
  content.ts              # Thin orchestrator
  background.ts           # MV3 service worker (sidePanel behavior & maintenance)
  popup/                  # Micro Quick-Popup
  sidepanel/              # Persistent Side Panel Studio
dist/                     # Ready-to-load unpacked MV3 extension bundle
test/verify.mjs           # 40-check Chrome 149 E2E verification suite
```

## License & Notes
- Exact OS-level CPU%/GPU% remain sandboxed by Chromium; the System Monitor reports honest OPFS/IDB bytes, Blob URL cache RAM, canvas buffer bytes, `fxFrameMs`, `%` of 60Hz frame budget, and links to Chrome's `Shift+Esc` Task Manager.
- Verified **`40/40 passed` (`0` console errors)** via `node test/verify.mjs` against a realistic CDP-intercepted mock of `https://web.whatsapp.com/*`. Live `web.whatsapp.com` CSP/DOM updates may occasionally trigger Safe Mode recalibration or automatic main-thread FX fallback.
