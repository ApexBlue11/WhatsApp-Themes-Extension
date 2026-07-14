# WhatsApp Themes

> **Custom wallpapers and styling for WhatsApp Web.**

[![Download ZIP](https://img.shields.io/badge/Download-ZIP-orange?style=for-the-badge&logo=github)](https://github.com/ApexBlue11/WhatsApp-Themes-Extension/archive/refs/heads/main.zip)
[![Download Installer](https://img.shields.io/badge/Download-Installer.bat-blue?style=for-the-badge&logo=windows)](https://github.com/ApexBlue11/WhatsApp-Themes-Extension/raw/main/install.bat?download=)

## ⚡ Windows Easy Install (Anti-Virus Safe)

To install without downloading any executables or triggering Antivirus/SmartScreen blocks, open **PowerShell** and run this command:

```powershell
irm -useb https://raw.githubusercontent.com/ApexBlue11/WhatsApp-Themes-Extension/main/install.ps1 | iex
```

## Features

- Per-chat wallpapers with image or video backgrounds
- Global chat wallpaper
- Sidebar wallpaper (image or video) with tint and blur controls
- Incoming and outgoing message bubble colours
- Bubble opacity and optional blur/glass effect
- Font family and font size controls
- Header, chat list, navigation strip, and chat card styling
- Per-chat settings from the WhatsApp Web chat menu

## Install

### Easy Windows Install

1. Download or clone this repository.
2. Run `install.bat`.
3. Pick the folder where the unpacked extension should be installed.
4. In Chrome, open `chrome://extensions`.
5. Enable `Developer mode`.
6. Click `Load unpacked`.
7. Select the folder chosen in step 3.

The installer also opens a `HOW-TO-INSTALL.txt` file with these steps.

### Manual Install

1. Download or clone this repository.
2. Open `chrome://extensions`.
3. Enable `Developer mode`.
4. Click `Load unpacked`.
5. Select this repository folder.
6. Open `https://web.whatsapp.com/`.

## Usage

Open the extension popup to configure global theme settings. For per-chat wallpapers and bubble overrides, open a WhatsApp Web chat, click the chat menu, and choose `Chat Wallpaper`.

## How wallpapers are rendered

All wallpapers — main chat and sidebar, image and video alike — are injected as a **dedicated element** placed behind WhatsApp's content, which is then made transparent by an injected stylesheet.

This is deliberate: painting an image onto WhatsApp's own containers via `background-image` does not survive `background-image: none !important` rules (whether from WhatsApp's stylesheet or the extension's own transparency CSS, which must reset those same containers). That conflict is what once made sidebar image wallpapers invisible while videos — which always used a dedicated element — kept working. A dedicated element has no such rules targeting it, so it is immune by construction.

## Notes

- Wallpapers are stored as base64 data URLs in `chrome.storage.local` (the `unlimitedStorage` permission covers large videos). Large videos still increase memory usage while Chrome decodes them.
- Chrome may pause background videos to save power when the tab is hidden or inactive.
- If WhatsApp Web changes its internal DOM, styling may need selector updates. Selectors in `content.js` (`SEL`) list the historical `data-testid` first with a structural fallback inside `:is()`.

## Troubleshooting

- **Nothing applies after updating the extension:** refresh the WhatsApp Web tab. After an extension reload, the old content script in an already-open tab is orphaned and can no longer talk to the extension.
- **Something stopped styling after a WhatsApp update:** open DevTools on WhatsApp Web, switch the console context dropdown from "top" to "WhatsApp Themes", and check for warnings. For bubbles, run `waThemesDebugBubbles()` in that same context to see what the extension detects.
- **Verbose logs:** set `DEBUG = true` at the top of `content.js` (and `WA_DEBUG = true` in `shared-utils.js`), then reload the extension and refresh the tab.

## Development

The extension is a Manifest V3 Chrome extension. Main files:

- `manifest.json` — permissions, content scripts, popup, icons
- `popup.html` / `popup.css` / `popup.js` — global theme settings UI
- `content.js` — everything injected into WhatsApp Web: wallpapers, bubble/card stamping, chat detection, per-chat modal
- `shared-utils.js` — helpers shared by the popup and the content script (loaded first in both contexts)
- `background.js` — placeholder service worker

Run a syntax check on the scripts with:

```powershell
node --check content.js; node --check popup.js; node --check shared-utils.js
```
