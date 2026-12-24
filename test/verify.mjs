import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHROME_PATH = process.env.CHROME_PATH || 'C:\\Users\\Surya\\.cache\\puppeteer\\chrome\\win64-149.0.7827.22\\chrome-win64\\chrome.exe';
const EXT_DIR = path.resolve(__dirname, '..');
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || path.join(os.tmpdir(), 'wa-themes-e2e-shots');

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

// Authentic 2026 WhatsApp Web DOM & WDS Token Harness:
// - 3-column layout where NavRail (<div>), #side wrapper (<div>), and #main are siblings
// - Uses live WDS CSS variables (--WDS-surface-default, --WDS-components-surface-nav-bar,
//   --WDS-systems-chat-surface-tray, --WDS-systems-chat-surface-composer, --WDS-background-wash-plain)
// - Deeply nested <div> chatlist header (no data-testid), search bar, filter pills, "Get WhatsApp for Windows" banner
const MOCK_WHATSAPP_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>WhatsApp Web Test Harness</title>
  <style>
    :root {
      --WDS-surface-default: #161717;
      --WDS-surface-elevated-default: #202c33;
      --WDS-surface-elevated-emphasized: #242b2f;
      --WDS-background-wash-plain: #161717;
      --WDS-background-wash-inset: #161717;
      --WDS-components-surface-nav-bar: #1D1F1F;
      --WDS-systems-chat-surface-tray: #161717;
      --WDS-systems-chat-surface-composer: #242626;
      --WDS-systems-chat-background-wallpaper: #161717;
      --WDS-systems-bubble-surface-outgoing: #144D37;
      --WDS-systems-bubble-surface-incoming: #242626;
      --WDS-systems-bubble-surface-overlay: rgba(255, 255, 255, 0.08);
      --WDS-lines-divider: rgba(255, 255, 255, 0.14);
      --WDS-lines-outline-deemphasized: rgba(255, 255, 255, 0.22);
      --WDS-lines-outline-default: rgba(255, 255, 255, 0.28);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--WDS-surface-default); color: #e9edef; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; height: 100vh; overflow: hidden; }
    #app { width: 100%; height: 100vh; display: flex; }
    .app-three-col { display: flex; width: 100%; height: 100%; }

    /* Left Nav Rail as a <div> with 2026 WDS class .xdwp13e and nested surface */
    .nav-rail, .xdwp13e { width: 64px; height: 100%; background-color: var(--WDS-components-surface-nav-bar); border-right: 1px solid rgba(255,255,255,0.06); display: flex; flex-direction: column; align-items: center; padding: 14px 0; flex-shrink: 0; }
    .nav-rail > div { background-color: var(--WDS-components-surface-nav-bar); width: 100%; display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .nav-btn { width: 38px; height: 38px; border-radius: 50%; background: transparent; border: none; color: #aebac1; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; }

    .side-col-wrap { width: 360px; height: 100%; flex-shrink: 0; display: flex; }
    #side { flex: 1; height: 100%; background-color: var(--WDS-surface-default); display: flex; flex-direction: column; border-right: 1px solid rgba(255,255,255,0.08); min-width: 0; }

    /* Chatlist header as nested <div> without data-testid */
    .clh-outer { height: 59px; background-color: var(--WDS-surface-default); padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; }
    .clh-inner { display: flex; align-items: center; justify-content: space-between; width: 100%; background-color: var(--WDS-background-wash-plain); }
    .search-wrap { padding: 8px 12px; background-color: var(--WDS-surface-default); }
    .search-wrap > div { background-color: var(--WDS-background-wash-inset); padding: 2px; border-radius: 10px; }
    .search-box { width: 100%; padding: 7px 12px; border-radius: 8px; background: #242626; color: #e9edef; border: none; font-size: 13px; }
    .filter-row { display: flex; gap: 6px; padding: 4px 12px 8px; background-color: var(--WDS-surface-default); }
    .filter-pill { padding: 4px 11px; border-radius: 999px; font-size: 12px; background: rgba(255,255,255,0.06); color: #8696a0; }
    .filter-pill.active { background: #103529; color: #21c063; }

    #pane-side { flex: 1; overflow-y: auto; background-color: var(--WDS-surface-default); }
    [role="listitem"] { display: flex; padding: 10px 14px; cursor: pointer; background-color: var(--WDS-surface-default); border-bottom: 1px solid rgba(255,255,255,0.05); }
    [role="listitem"] > div { display: flex; align-items: center; gap: 12px; width: 100%; background-color: var(--WDS-surface-default); }
    .avatar { width: 44px; height: 44px; border-radius: 50%; background: #00a884; color: #fff; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .chat-meta { flex: 1; min-width: 0; }
    .chat-name { font-size: 15px; font-weight: 500; color: #e9edef; }
    .chat-last { font-size: 12.5px; color: #8696a0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .get-app-banner { padding: 10px 14px; background-color: var(--WDS-surface-elevated-default); border-top: 1px solid rgba(255,255,255,0.06); display: flex; justify-content: center; }
    .get-app-banner > div { background-color: var(--WDS-surface-elevated-default); padding: 4px; border-radius: 999px; }
    .get-app-btn { padding: 8px 16px; border-radius: 999px; background: #1daa61; color: #0a0a0a; font-weight: 600; font-size: 13px; border: none; cursor: pointer; display: inline-flex; align-items: center; }

    #main { flex: 1; height: 100%; display: flex; flex-direction: column; position: relative; background-color: var(--WDS-systems-chat-background-wallpaper); }
    [data-asset-chat-background-dark] {
      position: absolute; inset: 0; pointer-events: none;
      background-color: var(--WDS-systems-chat-background-wallpaper);
      background-image: radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px);
      background-size: 20px 20px;
    }
    #main header {
      height: 59px; background-color: var(--WDS-surface-default); padding: 10px 18px;
      display: flex; align-items: center; justify-content: space-between; z-index: 2; position: relative;
    }
    #main header > div { background-color: var(--WDS-surface-default); }
    .header-left { display: flex; align-items: center; gap: 12px; }
    .header-title-wrap { display: flex; flex-direction: column; }
    .header-status { font-size: 12px; color: #8696a0; }
    [data-testid="conversation-panel-body"] {
      flex: 1; overflow-y: auto; padding: 20px 36px; display: flex; flex-direction: column; gap: 10px; position: relative; z-index: 1;
    }
    .msg-row { display: flex; width: 100%; }
    .message-out { justify-content: flex-end; }
    .message-in { justify-content: flex-start; }
    ._amk6 {
      position: relative; max-width: 65%; padding: 8px 12px; border-radius: 9px;
      color: #e9edef; font-size: 14px; line-height: 1.4;
    }
    .message-out ._amk6 { background-color: var(--WDS-systems-bubble-surface-outgoing); }
    .message-in ._amk6 { background-color: var(--WDS-systems-bubble-surface-incoming); }
    .tail-svg { position: absolute; top: 0; width: 8px; height: 13px; }
    [data-testid="tail-out"] { right: -7px; color: var(--WDS-systems-bubble-surface-outgoing); }
    [data-testid="tail-in"] { left: -7px; color: var(--WDS-systems-bubble-surface-incoming); }

    footer { height: 62px; background-color: var(--WDS-systems-chat-surface-tray); padding: 10px 16px; display: flex; align-items: center; gap: 10px; z-index: 2; position: relative; }
    footer > div { flex: 1; background-color: var(--WDS-systems-chat-surface-tray); display: flex; align-items: center; }
    .compose-pill, .xk7ee7b { flex: 1; background-color: var(--WDS-systems-chat-surface-composer); border-radius: 22px; padding: 9px 14px; }
    .compose-pill > div { background: transparent; width: 100%; }
    .compose-input { width: 100%; outline: none; color: #e9edef; font-size: 14px; }

    [role="menu"] {
      position: fixed; top: 56px; right: 20px; width: 230px; background: var(--WDS-surface-default);
      border-radius: 8px; padding: 6px 0; box-shadow: 0 8px 24px rgba(0,0,0,0.45); z-index: 9999;
    }
    .wa-menu-item {
      width: 100%; padding: 10px 18px; text-align: left; background: none; border: none;
      color: #d1d7db; font-size: 14px; cursor: pointer;
    }
    .wa-menu-item:hover { background: #182229; }
  </style>
</head>
<body>
  <div id="app">
    <div data-testid="wa-web-loading-screen" style="margin:auto;color:#8696a0;font-size:15px;">Loading WhatsApp Web…</div>
  </div>
  <script>
    const CHATS = {
      "Alice Johnson": [
        { dir: "in", text: "Hey! How does the new glass theme look?" },
        { dir: "out", text: "Super smooth! Testing per-chat video wallpaper & WDS transparency." },
        { dir: "in", text: "Awesome, check if nav strip, header, and footer all go 0% transparent." }
      ],
      "Bob Smith": [
        { dir: "in", text: "Yo, checking global fallback theme!" },
        { dir: "out", text: "Looks great on Bob's chat too." }
      ],
      "Charlie": [
        { dir: "in", text: "Third chat sharing global wallpaper!" },
        { dir: "out", text: "Zero reload flicker when switching from Bob to Charlie." }
      ]
    };

    function renderBubbleHTML(m, idx) {
      const cls = m.dir === "out" ? "message-out" : "message-in";
      const tailTestId = m.dir === "out" ? "tail-out" : "tail-in";
      return \`
        <div class="msg-row \${cls}" data-testid="msg-container" data-msg-idx="\${idx}">
          <div class="_amk6">
            <span data-testid="\${tailTestId}" class="tail-svg">▲</span>
            <div class="copyable-text"><span>\${m.text}</span></div>
            <span data-testid="msg-meta" style="font-size:10px;color:#aebac1;margin-left:8px;">19:4\${idx % 10}</span>
          </div>
        </div>\`;
    }

    window.switchTestChat = function(name) {
      const titleEl = document.querySelector('#main header [role="button"] span[dir="auto"]');
      if (titleEl) titleEl.textContent = name;
      document.querySelectorAll('[role="listitem"]').forEach((c) => {
        c.setAttribute('aria-selected', c.dataset.chat === name ? 'true' : 'false');
      });
      const body = document.querySelector('[data-testid="conversation-panel-body"]');
      if (body) {
        body.innerHTML = (CHATS[name] || []).map(renderBubbleHTML).join('');
      }
    };

    window.openTestMenu = function() {
      document.querySelector('[role="menu"]')?.remove();
      const menu = document.createElement('div');
      menu.setAttribute('role', 'menu');
      menu.innerHTML = \`
        <div>
          <button role="menuitem" class="wa-menu-item">Contact info</button>
          <button role="menuitem" class="wa-menu-item">Select messages</button>
          <button role="menuitem" class="wa-menu-item">Close chat</button>
        </div>\`;
      document.body.appendChild(menu);
    };

    window.appendBurstBubbles = function(count) {
      const body = document.querySelector('[data-testid="conversation-panel-body"]');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const dir = i % 2 === 0 ? 'out' : 'in';
        const wrap = document.createElement('div');
        wrap.className = 'msg-row ' + (dir === 'out' ? 'message-out' : 'message-in');
        wrap.setAttribute('data-testid', 'msg-container');
        wrap.innerHTML = \`<div class="_amk6"><span data-testid="tail-\${dir}" class="tail-svg">▲</span><div class="copyable-text"><span>Burst message #\${i}</span></div></div>\`;
        frag.appendChild(wrap);
      }
      body.appendChild(frag);
    };

    window.appendMessage = function(dir, text) {
      const body = document.querySelector('[data-testid="conversation-panel-body"]');
      if (!body) return;
      const wrap = document.createElement('div');
      wrap.className = 'msg-row ' + (dir === 'out' ? 'message-out' : 'message-in');
      wrap.setAttribute('data-testid', 'msg-container');
      wrap.innerHTML = \`<div class="_amk6"><span data-testid="tail-\${dir}" class="tail-svg">▲</span><div class="copyable-text"><span>\${text}</span></div></div>\`;
      body.appendChild(wrap);
      return wrap;
    };

    window.setTestTyping = function(inHeader, inCard) {
      const hdrStatus = document.querySelector('#main header .header-status');
      if (hdrStatus) hdrStatus.textContent = inHeader ? 'typing...' : 'online';
      const card = document.querySelector('#pane-side [role="listitem"][data-chat="Alice Johnson"] .chat-last');
      if (card) card.textContent = inCard ? 'typing...' : CHATS['Alice Johnson'][CHATS['Alice Johnson'].length - 1].text;
    };

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') document.querySelector('[role="menu"]')?.remove();
    });

    window.__mountMockWorkspace = function() {
      if (window.__mockMounted) return;
      window.__mockMounted = true;
      const app = document.getElementById('app');
      app.innerHTML = \`
        <div class="app-three-col">
          <div class="nav-rail xdwp13e">
            <div>
              <button class="nav-btn" aria-selected="true" title="Chats">💬</button>
              <button class="nav-btn" title="Status">⭕</button>
              <button class="nav-btn" title="Channels">📢</button>
              <button class="nav-btn" title="Communities">👥</button>
            </div>
          </div>
          <div class="side-col-wrap">
            <div id="side">
              <div class="clh-outer">
                <div class="clh-inner">
                  <div style="font-weight:700;font-size:18px;">WhatsApp</div>
                  <div><button id="new-chat-btn" class="nav-btn">＋</button></div>
                </div>
              </div>
              <div class="search-wrap">
                <div><input class="search-box" type="text" placeholder="Search or start a new chat"></div>
              </div>
              <div class="filter-row">
                <span class="filter-pill active">All</span>
                <span class="filter-pill">Unread</span>
                <span class="filter-pill">Favourites</span>
                <span class="filter-pill">Groups</span>
              </div>
              <div id="pane-side">
                <div role="list">
                  \${Object.keys(CHATS).map((name, idx) => \`
                    <div role="listitem" data-chat="\${name}" aria-selected="\${idx === 0 ? 'true' : 'false'}">
                      <div data-testid="cell-frame-container" style="display:flex;align-items:center;gap:12px;width:100%;box-shadow:inset 0 -1px var(--WDS-lines-divider);">
                        <div class="avatar">\${name[0]}</div>
                        <div class="chat-meta">
                          <div class="chat-name" dir="auto">\${name}</div>
                          <div class="chat-last">\${CHATS[name][CHATS[name].length - 1].text}</div>
                        </div>
                      </div>
                    </div>\`).join('')}
                </div>
              </div>
              <div class="get-app-banner">
                <div><div class="get-app-btn" role="button" tabindex="0">Get WhatsApp for Windows</div></div>
              </div>
            </div>
          </div>

          <div id="main">
            <div data-asset-chat-background-dark="1"></div>
            <header>
              <div class="header-left" role="button">
                <div class="avatar">A</div>
                <div class="header-title-wrap">
                  <span dir="auto" style="font-weight:600;font-size:15px;">Alice Johnson</span>
                  <span class="header-status" dir="auto">online</span>
                </div>
              </div>
              <button id="wa-menu-btn" class="nav-btn" title="Menu">⋮</button>
            </header>
            <div data-testid="conversation-panel-body"></div>
            <footer>
              <div>
                <div class="compose-pill xk7ee7b" data-testid="compose-box">
                  <div data-testid="compose-box-inner" style="box-shadow:inset 0 0 0 1px var(--WDS-lines-outline-deemphasized);border-radius:14px;"><div>
                    <div class="compose-input" data-testid="conversation-compose-box-input" contenteditable="true" role="textbox">Type a message</div>
                  </div></div>
                </div>
              </div>
            </footer>
          </div>
        </div>\`;

      document.querySelectorAll('[role="listitem"]').forEach((el) => {
        el.addEventListener('click', () => window.switchTestChat(el.dataset.chat));
      });
      document.getElementById('wa-menu-btn').addEventListener('click', window.openTestMenu);
      window.switchTestChat('Alice Johnson');
    };
    setTimeout(window.__mountMockWorkspace, 2500);
  </script>
</body>
</html>`;

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id) {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          if (msg.error) entry.reject(new Error(`${msg.error.message} (${msg.error.code})`));
          else entry.resolve(msg.result);
        }
      } else if (msg.method) {
        const key = `${msg.sessionId || ''}:${msg.method}`;
        const set = this.listeners.get(key);
        if (set) {
          for (const fn of set) fn(msg.params, msg.sessionId);
        }
      }
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }

  on(method, fn, sessionId = '*') {
    const key = `${sessionId}:${method}`;
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key).add(fn);
    return () => this.listeners.get(key)?.delete(fn);
  }

  close() {
    this.ws.close();
  }
}

async function evalInSession(cdp, sessionId, expression) {
  const res = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  }, sessionId);
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Eval failed');
  }
  return res.result?.value;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeoutMs = 8000, label = 'condition') {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await fn();
    if (val) return val;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function run() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wa-themes-e2e-'));
  const debugPort = 19222 + Math.floor(Math.random() * 500);

  console.log('Launching Chrome for Testing with extension:', EXT_DIR);
  const chrome = spawn(CHROME_PATH, [
    `--remote-debugging-port=${debugPort}`,
    '--remote-allow-origins=*',
    `--user-data-dir=${userDataDir}`,
    `--load-extension=${EXT_DIR}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1280,820',
    '--headless=new',
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  let cdp = null;
  const consoleErrors = [];

  try {
    const versionInfo = await waitFor(async () => {
      try {
        const res = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
        if (res.ok) return await res.json();
      } catch {}
      return null;
    }, 15000, 'CDP endpoint');

    cdp = new CDPClient(versionInfo.webSocketDebuggerUrl);
    await cdp.connect();

    const extId = await waitFor(async () => {
      const { targetInfos } = await cdp.send('Target.getTargets');
      for (const t of targetInfos) {
        const m = t.url?.match(/^chrome-extension:\/\/([a-p]{32})\/background\.js$/);
        if (m) return m[1];
      }
      return null;
    }, 8000, 'extension service worker (background.js)');
    console.log('Loaded Extension ID:', extId);

    const { targetId: waTargetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId: waSession } = await cdp.send('Target.attachToTarget', { targetId: waTargetId, flatten: true });
    await cdp.send('Page.enable', {}, waSession);
    await cdp.send('Runtime.enable', {}, waSession);
    await cdp.send('DOM.enable', {}, waSession);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280, height: 820, deviceScaleFactor: 1, mobile: false,
    }, waSession);

    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error' || p.type === 'warning') {
        const msg = p.args.map((a) => a.value || a.description).join(' ');
        if (p.type === 'error') consoleErrors.push(`[WA] ${msg}`);
        else console.log(`[WA WARN] ${msg}`);
      }
    }, waSession);
    cdp.on('Runtime.exceptionThrown', (p) => {
      consoleErrors.push(`[WA Exception] ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`);
    }, waSession);

    await cdp.send('Fetch.enable', {
      patterns: [{ urlPattern: 'https://web.whatsapp.com/*', requestStage: 'Request' }],
    }, waSession);

    cdp.on('Fetch.requestPaused', async (params) => {
      await cdp.send('Fetch.fulfillRequest', {
        requestId: params.requestId,
        responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }],
        body: Buffer.from(MOCK_WHATSAPP_HTML, 'utf8').toString('base64'),
      }, waSession);
    }, waSession);

    await cdp.send('Page.navigate', { url: 'https://web.whatsapp.com/' }, waSession);

    // 0. Verify animated document_start startup splash mounts immediately while loading screen is hidden
    const splashMounted = await waitFor(async () => {
      return evalInSession(cdp, waSession, `
        (() => {
          const splash = document.getElementById('wa-theme-startup-splash');
          const nativeLoading = document.querySelector('[data-testid="wa-web-loading-screen"]');
          if (!splash || !nativeLoading) return null;
          return {
            splashVisible: getComputedStyle(splash).opacity !== '0',
            nativeHidden: getComputedStyle(nativeLoading).opacity === '0' || getComputedStyle(nativeLoading).visibility === 'hidden',
          };
        })()
      `);
    }, 4000, 'document_start animated startup splash');
    assert.equal(splashMounted.splashVisible, true, 'Startup splash must be visible during load');
    assert.equal(splashMounted.nativeHidden, true, 'Default WA loading screen must be hidden under startup splash');
    await sleep(180);
    const splashDbg = await evalInSession(cdp, waSession, `
      ({
        splashExists: Boolean(document.getElementById('wa-theme-startup-splash')),
        splashOpacity: document.getElementById('wa-theme-startup-splash') ? getComputedStyle(document.getElementById('wa-theme-startup-splash')).opacity : null,
      })
    `);
    assert.equal(splashDbg.splashExists, true, 'Startup splash must remain mounted before workspace is ready');
    assert.equal(splashDbg.splashOpacity, '1', 'Startup splash must be at full opacity before dismissal');
    const { data: splashShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'wa-startup-splash.png'), Buffer.from(splashShot, 'base64'));
    console.log('PASS: Animated document_start startup splash mounted while suppressing default WA loading screen!');

    // Mount workspace now and verify animated startup splash exits cleanly!
    await evalInSession(cdp, waSession, `window.__mountMockWorkspace()`);

    await waitFor(async () => {
      return evalInSession(cdp, waSession, `
        (() => {
          const out = document.querySelector('.message-out ._amk6');
          const style = document.getElementById('wa-theme-global-style');
          const splash = document.getElementById('wa-theme-startup-splash');
          return Boolean(out && style && out.dataset.waThemeBg === '1' && !splash);
        })()
      `);
    }, 8000, 'deferred 2026 WDS WhatsApp DOM, content script init, and startup splash dismissal');
    console.log('PASS: Deferred 2026 WDS DOM mounted, content.js v2 stamped initial bubbles, and startup splash dismissed cleanly!');

    const { targetId: popupTargetId } = await cdp.send('Target.createTarget', {
      url: `chrome-extension://${extId}/popup.html`,
    });
    const { sessionId: popupSession } = await cdp.send('Target.attachToTarget', {
      targetId: popupTargetId, flatten: true,
    });
    await cdp.send('Page.enable', {}, popupSession);
    await cdp.send('Runtime.enable', {}, popupSession);
    await cdp.send('DOM.enable', {}, popupSession);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 400, height: 640, deviceScaleFactor: 1, mobile: false,
    }, popupSession);

    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        consoleErrors.push(`[Popup] ${p.args.map((a) => a.value || a.description).join(' ')}`);
      }
    }, popupSession);
    cdp.on('Runtime.exceptionThrown', (p) => {
      consoleErrors.push(`[Popup Exception] ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`);
    }, popupSession);

    await waitFor(async () => evalInSession(cdp, popupSession, `document.body?.dataset.waReady === '1' && document.getElementById('currentChatLabel')?.textContent === 'Alice Johnson'`), 5000, 'popup ready & detects Alice Johnson');

    const unitAndToggleCheck = await evalInSession(cdp, popupSession, `
      (() => {
        const labels = Array.from(document.querySelectorAll('.range-label')).map(el => el.textContent.trim());
        const bad = labels.filter(t => /%%|pxpx/.test(t));
        const wideToggles = Array.from(document.querySelectorAll('.toggle')).filter(el => el.getBoundingClientRect().width > 48).length;
        const mainEl = document.querySelector('.popup-main');
        const tabsOverflow = [];
        for (const tabBtn of document.querySelectorAll('.tab')) {
          tabBtn.click();
          if (mainEl && mainEl.scrollWidth > mainEl.clientWidth + 1) {
            tabsOverflow.push({ tab: tabBtn.dataset.tab, sw: mainEl.scrollWidth, cw: mainEl.clientWidth });
          }
        }
        document.querySelector('.tab[data-tab="theme"]')?.click();
        return { labelsCount: labels.length, bad, wideToggles, tabsOverflow };
      })()
    `);
    assert.equal(unitAndToggleCheck.bad.length, 0);
    assert.equal(unitAndToggleCheck.wideToggles, 0);
    assert.deepEqual(unitAndToggleCheck.tabsOverflow, [], 'No popup tab should overflow horizontally!');
    console.log('PASS: Popup UI layout verified (' + unitAndToggleCheck.labelsCount + ' clean unit labels, 0 stretched toggles, 0 horizontal overflow across all 5 tabs)');

    // 0b. Unit-verify WCAG contrast solver, sanitizeThemeSettings, and LRU inflight invalidation leak fix
    const sharedUnitRes = await evalInSession(cdp, popupSession, `
      (async () => {
        const skyMode = computeContrastMode('#60a5fa', 90, '#101820');
        const darkMode = computeContrastMode('#144d37', 100, '#101820');
        const sanitized = sanitizeThemeSettings({
          outBubbleOpacity: 999,
          fontFamily: 'Arial; background:url(javascript:alert(1))',
          weatherEffect: 'tornado',
          globalWallpaper: { mediaId: 'injected' },
          composeBoxBlur: '14',
        });
        const mgr = createSlotUrlManager(2);
        const testData = 'data:text/plain;base64,aGVsbG8=';
        const p = mgr.resolveMedia('t', { data: testData });
        mgr.invalidateKey('inline:' + testData.slice(0, 64) + ':' + testData.length);
        const r = await p;
        return { skyMode, darkMode, sanitized, staleEntry: r, activeAfterInvalidate: mgr.activeCount() };
      })()
    `);
    assert.equal(sharedUnitRes.skyMode, 'dark', 'WCAG contrast MUST pick dark text for #60a5fa at 90%!');
    assert.equal(sharedUnitRes.darkMode, '', 'Dark green #144d37 must stay light text!');
    assert.equal(sharedUnitRes.sanitized.outBubbleOpacity, 100);
    assert.equal(sharedUnitRes.sanitized.fontFamily, '');
    assert.equal(sharedUnitRes.sanitized.weatherEffect, 'off');
    assert.equal(sharedUnitRes.sanitized.globalWallpaper, undefined);
    assert.equal(sharedUnitRes.sanitized.composeBoxBlur, 14);
    assert.equal(sharedUnitRes.staleEntry, null, 'In-flight invalidated URL must NOT commit stale entry!');
    assert.equal(sharedUnitRes.activeAfterInvalidate, 0, 'In-flight invalidated URL must NOT leak in cache!');
    console.log('PASS: Shared-utils hardened checks passed (WCAG #60a5fa->dark, JSON sanitizer, LRU inflight invalidation guard)!');

    // 1. Test 0% transparency on Nav Strip (<div>), Chatlist Header (nested <div>), Conversation Header, and Compose Footer
    //    when a sidebar wallpaper is active in a 3-column layout!
    await evalInSession(cdp, popupSession, `
      (async () => {
        const c = document.createElement('canvas');
        c.width = 900; c.height = 1200;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(700, 500, 40, 700, 500, 700);
        g.addColorStop(0, '#67e8f9');
        g.addColorStop(0.4, '#0284c7');
        g.addColorStop(1, '#090d16');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 900, 1200);
        const blob = await new Promise(r => c.toBlob(r, 'image/png'));
        const file = new File([blob], 'planet.png', { type: 'image/png' });
        const dt = new DataTransfer();
        dt.items.add(file);
        const inpSide = document.getElementById('wa-sidebar-file-img');
        inpSide.files = dt.files;
        inpSide.dispatchEvent(new Event('change', { bubbles: true }));

        // Also upload global chat wallpaper
        const c2 = document.createElement('canvas');
        c2.width = 2800; c2.height = 1800;
        const ctx2 = c2.getContext('2d');
        const g2 = ctx2.createLinearGradient(0, 0, 2800, 1800);
        g2.addColorStop(0, '#0f172a');
        g2.addColorStop(0.5, '#1e3a8a');
        g2.addColorStop(1, '#064e3b');
        ctx2.fillStyle = g2;
        ctx2.fillRect(0, 0, 2800, 1800);
        const blob2 = await new Promise(r => c2.toBlob(r, 'image/png'));
        const file2 = new File([blob2], 'chat-bg.png', { type: 'image/png' });
        const dt2 = new DataTransfer();
        dt2.items.add(file2);
        const inpG = document.getElementById('wa-global-file-img');
        inpG.files = dt2.files;
        inpG.dispatchEvent(new Event('change', { bubbles: true }));
      })()
    `);
    await waitFor(async () => evalInSession(cdp, waSession, `
      Boolean(document.querySelector('#wa-theme-sidebar-media .wa-wp-media') && document.querySelector('#wa-theme-bg-overlay .wa-wp-media'))
    `), 8000, 'sidebar + global wallpapers mounted');

    // Set Nav Strip, Chatlist Header, Conv Header, and Compose Footer to 0% opacity, AND give Compose Box translucent blur!
    await evalInSession(cdp, popupSession, `
      (async () => {
        document.querySelector('[data-preset="antigravity-zen"]').click();
        await new Promise(r => setTimeout(r, 150));
        for (const id of ['navStripOpacity', 'chatlistHeaderOpacity', 'convHeaderOpacity', 'composeFooterOpacity']) {
          const el = document.getElementById(id);
          el.value = '0';
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
        const boxCol = document.getElementById('composeBoxColor');
        boxCol.value = '#0f172a';
        boxCol.dispatchEvent(new Event('input', { bubbles: true }));
        const boxOp = document.getElementById('composeBoxOpacity');
        boxOp.value = '42';
        boxOp.dispatchEvent(new Event('input', { bubbles: true }));
        const boxBlur = document.getElementById('composeBoxBlur');
        boxBlur.value = '14';
        boxBlur.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('applyBtn').click();
      })()
    `);

    const transparencyCheck = await waitFor(async () => {
      return evalInSession(cdp, waSession, `
        (() => {
          const nav = document.querySelector('[data-wa-theme-nav="1"]');
          const navInner = nav?.querySelector('div');
          const clh = document.querySelector('[data-wa-theme-clh="1"]');
          const clhInner = clh?.querySelector('.clh-inner');
          const convHdr = document.querySelector('#main header');
          const footer = document.querySelector('#main footer');
          const composeBox = document.querySelector('[data-wa-theme-compose-box="1"]');
          const promo = document.querySelector('[data-wa-theme-promo="1"]');
          const sbMedia = document.getElementById('wa-theme-sidebar-media');
          const mainEl = document.getElementById('main');
          if (!nav || !clh || !convHdr || !footer || !composeBox || !promo || !sbMedia || !mainEl) return null;

          const navBg = getComputedStyle(nav).backgroundColor;
          const navInnerBg = getComputedStyle(navInner).backgroundColor;
          const clhBg = getComputedStyle(clh).backgroundColor;
          const clhInnerBg = getComputedStyle(clhInner).backgroundColor;
          const convBg = getComputedStyle(convHdr).backgroundColor;
          const footerBg = getComputedStyle(footer).backgroundColor;
          const promoBg = getComputedStyle(promo).backgroundColor;
          const composeStyle = getComputedStyle(composeBox);
          const composeBg = composeStyle.backgroundColor;
          const composeFilter = composeStyle.backdropFilter || composeStyle.webkitBackdropFilter || '';

          const navRect = nav.getBoundingClientRect();
          const sbRect = sbMedia.getBoundingClientRect();
          const mainRect = mainEl.getBoundingClientRect();

          // Check single-border invariant: no nested double margins/borders on chat cards or inner compose wrappers
          const cardOuter = document.querySelector('#pane-side [role="listitem"]');
          const cardInner = document.querySelector('#pane-side [data-testid="cell-frame-container"]');
          const composeInner = document.querySelector('[data-testid="compose-box-inner"]');
          const cardInnerSt = cardInner ? getComputedStyle(cardInner) : null;
          const compInnerSt = composeInner ? getComputedStyle(composeInner) : null;
          const noDoubleCardBorder = Boolean(cardOuter && cardInnerSt && cardInnerSt.marginTop === '0px' && cardInnerSt.borderTopWidth === '0px' && cardInnerSt.boxShadow === 'none');
          const noDoubleComposeBorder = Boolean(compInnerSt && compInnerSt.borderTopWidth === '0px' && compInnerSt.boxShadow === 'none' && (compInnerSt.outlineWidth === '0px' || compInnerSt.outlineStyle === 'none'));

          const isFullyTransparent = (c) => c === 'transparent' || /^rgba\\(\\d+,\\s*\\d+,\\s*\\d+,\\s*0(\\.0+)?\\)$/.test(c);
          const allZero = [navBg, navInnerBg, clhBg, clhInnerBg, convBg, footerBg, promoBg].every(isFullyTransparent);
          const composeMatches = /rgba\\(15,\\s*23,\\s*42,\\s*0\\.42/.test(composeBg) && composeFilter.includes('blur(14px)');
          const state = {
            navBg, navInnerBg, clhBg, clhInnerBg, convBg, footerBg, promoBg, composeBg, composeFilter,
            cardInner: cardInnerSt ? { mt: cardInnerSt.marginTop, btw: cardInnerSt.borderTopWidth, bs: cardInnerSt.boxShadow } : null,
            compInner: compInnerSt ? { btw: compInnerSt.borderTopWidth, bs: compInnerSt.boxShadow, ow: compInnerSt.outlineWidth } : null,
            noDoubleCardBorder, noDoubleComposeBorder, allZero, composeMatches,
            coversNavRail: sbRect.left <= navRect.left + 1,
            boundedBeforeMain: sbRect.right <= mainRect.left + 2,
            sbWidth: Math.round(sbRect.width),
          };
          window.__lastTransparencyState = state;
          if (!allZero || !composeMatches || !noDoubleCardBorder || !noDoubleComposeBorder) return null;
          return state;
        })()
      `);
    }, 6000, '0% transparency on nav (.xdwp13e), promo, header, footer + independent frosted .xk7ee7b compose box').catch(async (err) => {
      console.error('TRANSPARENCY DEBUG:', JSON.stringify(await evalInSession(cdp, waSession, `window.__lastTransparencyState`)));
      throw err;
    });
    assert.equal(transparencyCheck.coversNavRail, true, 'Sidebar wallpaper must span behind Left Nav Strip too!');
    assert.equal(transparencyCheck.boundedBeforeMain, true, 'Sidebar wallpaper must NOT bleed into #main!');
    assert.equal(transparencyCheck.noDoubleCardBorder, true, 'Chat cards must NOT have nested inner card margins/borders/divider shadows!');
    assert.equal(transparencyCheck.noDoubleComposeBorder, true, 'Compose box must NOT have nested inner borders/outlines!');
    console.log('PASS: Antigravity Zen + 0% transparency on Nav Strip (.xdwp13e), Chatlist Header, Promo bar, and Compose Footer, single-border Compose Pill (.xk7ee7b) & Chat Cards verified!');

    // Capture full Antigravity Zen WA + compact Style/Glass popup screenshots!
    await sleep(250);
    const { data: waShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'wa-antigravity-zen.png'), Buffer.from(waShot, 'base64'));
    const { data: zenPopupShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, popupSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'popup-zen.png'), Buffer.from(zenPopupShot, 'base64'));

    await evalInSession(cdp, popupSession, `document.querySelector('[data-tab="glass"]').click()`);
    await sleep(120);
    const { data: glassPopupShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, popupSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'popup-glass.png'), Buffer.from(glassPopupShot, 'base64'));

    // 1b. Test typing indicator animations, Enter send pulse, and send/receive bubble pop!
    await evalInSession(cdp, waSession, `window.setTestTyping(true, true)`);
    const typingOnCount = await waitFor(async () => {
      return evalInSession(cdp, waSession, `
        (() => {
          const nodes = document.querySelectorAll('[data-wa-typing="1"]');
          return nodes.length >= 2 ? nodes.length : null;
        })()
      `);
    }, 3000, 'typing indicator tags in header & sidebar card');
    assert.ok(typingOnCount >= 2, 'Expected both header & sidebar typing indicator to receive data-wa-typing="1"');

    await evalInSession(cdp, waSession, `window.setTestTyping(false, false)`);
    await waitFor(async () => evalInSession(cdp, waSession, `document.querySelectorAll('[data-wa-typing="1"]').length === 0`), 3000, 'typing indicators cleared');

    await evalInSession(cdp, waSession, `
      (() => {
        const inp = document.querySelector('[data-testid="conversation-compose-box-input"]');
        inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        window.__sawPulseImmediate = Boolean(document.querySelector('[data-wa-theme-compose-box="1"]')?.classList.contains('wa-compose-send-pulse'));
        window.appendMessage('out', 'Sent with pulse + spring pop!');
        window.appendMessage('in', 'Received with incoming pop!');
      })()
    `);
    const animCheck = await waitFor(async () => {
      return evalInSession(cdp, waSession, `
        (() => {
          const box = document.querySelector('[data-wa-theme-compose-box="1"]');
          const outPop = document.querySelectorAll('.message-out[data-wa-pop="out"]').length;
          const inPop = document.querySelectorAll('.message-in[data-wa-pop="in"]').length;
          const state = {
            sawPulseImmediate: window.__sawPulseImmediate,
            pulseNow: Boolean(box?.classList.contains('wa-compose-send-pulse')),
            outPop,
            inPop,
            totalOut: document.querySelectorAll('.message-out').length,
            totalIn: document.querySelectorAll('.message-in').length,
            stampedOut: Array.from(document.querySelectorAll('.message-out')).map(e => ({ pop: e.dataset.waPop || null, bg: e.querySelector('._amk6')?.dataset.waThemeBg || null })),
          };
          window.__lastAnimState = state;
          if ((state.sawPulseImmediate || state.pulseNow) && outPop >= 1 && inPop >= 1) {
            return state;
          }
          return null;
        })()
      `);
    }, 3000, 'send pulse + outgoing/incoming bubble pop attributes').catch(async (err) => {
      const lastState = await evalInSession(cdp, waSession, `window.__lastAnimState`);
      console.error('ANIM DEBUG ON TIMEOUT:', JSON.stringify(lastState));
      throw err;
    });
    assert.equal(animCheck.sawPulseImmediate || animCheck.pulseNow, true);
    console.log('PASS: Live animations verified — typing indicators (2 locations toggled cleanly), Enter send pulse, and outgoing/incoming bubble pop!');

    const queryDiag = () => evalInSession(cdp, popupSession, `
      (async () => {
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        return chrome.tabs.sendMessage(tabs[0].id, { type: 'RUN_DIAGNOSTIC' });
      })()
    `);

    // 1c. Test Atmosphere Weather FX v3 (Scroll-locked DOM snow caps + sidebar FX + Rain + Off teardown)
    await cdp.send('Page.bringToFront', {}, waSession);
    await waitFor(async () => evalInSession(cdp, waSession, `!document.hidden`), 2000, 'waSession foreground for weather rAF');

    await evalInSession(cdp, popupSession, `
      (() => {
        document.querySelector('[data-tab="fx"]').click();
        document.querySelector('#weatherSegGroup .weather-pill[data-weather="snow"]').click();
        document.querySelector('#sidebarWeatherSegGroup .weather-pill[data-sb-weather="snow"]').click();
        const dripEl = document.getElementById('weatherDripRate');
        dripEl.value = '95';
        dripEl.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('applyBtn').click();
      })()
    `);
    await sleep(140);
    const { data: fxPopupShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, popupSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'popup-fx.png'), Buffer.from(fxPopupShot, 'base64'));

    const snowDiag = await waitFor(async () => {
      const diag = await queryDiag();
      const d = diag?.weather;
      const sb = diag?.sidebarWeather;
      if (!d?.running || d.effect !== 'snow' || d.domCaps < 2 || d.activeDrips < 1) return null;
      if (!sb?.running || sb.effect !== 'snow' || sb.domCaps < 1) return null;
      return { d, sb };
    }, 6000, 'scroll-locked DOM snow caps on chat bubbles + compose + sidebar cards + bubble drip');

    // Critical anti-teleport verification: scroll conversation panel and verify cap stays pixel-locked to its bubble!
    await evalInSession(cdp, waSession, `window.appendBurstBubbles(18)`);
    await sleep(250);
    const scrollLockCheck = await evalInSession(cdp, waSession, `
      (() => {
        const panel = document.querySelector('[data-testid="conversation-panel-body"]');
        const cap = panel.querySelector('.wa-weather-cap[data-wa-cap="snow"]');
        const bubble = cap?.parentElement;
        if (!panel || !cap || !bubble) return null;
        panel.scrollTop = 0;
        const beforeDelta = cap.getBoundingClientRect().bottom - bubble.getBoundingClientRect().top;
        panel.scrollTop = 180;
        const afterDelta1 = cap.getBoundingClientRect().bottom - bubble.getBoundingClientRect().top;
        panel.scrollTop = 420;
        const afterDelta2 = cap.getBoundingClientRect().bottom - bubble.getBoundingClientRect().top;
        return {
          beforeDelta: Number(beforeDelta.toFixed(2)),
          afterDelta1: Number(afterDelta1.toFixed(2)),
          afterDelta2: Number(afterDelta2.toFixed(2)),
          drift: Number(Math.max(Math.abs(afterDelta1 - beforeDelta), Math.abs(afterDelta2 - beforeDelta)).toFixed(2)),
          scrollMoved: panel.scrollTop,
          insideBubble: bubble.contains(cap),
        };
      })()
    `);
    assert.ok(scrollLockCheck && scrollLockCheck.insideBubble, 'Snow cap must be DOM child inside scrolling bubble!');
    assert.ok(scrollLockCheck.drift <= 0.5, `Snow cap drifted ${scrollLockCheck.drift}px during scroll!`);
    console.log('PASS: Scroll-locked DOM snow caps (drift=' + scrollLockCheck.drift + 'px!) + sidebar Snow FX verified!', JSON.stringify({ chat: snowDiag.d, sidebar: snowDiag.sb, scrollLockCheck }));

    // Verify diffed settings fast-path: changing weatherDensity ONLY triggers 'weather' scope (zero CSS/bubble repaint!)
    await evalInSession(cdp, popupSession, `
      (() => {
        const dens = document.getElementById('weatherDensity');
        dens.value = '70';
        dens.dispatchEvent(new Event('input', { bubbles: true }));
      })()
    `);
    const weatherDiffScope = await waitFor(async () => {
      const diag = await queryDiag();
      return diag?.perf?.lastDiffScope === 'weather' ? diag.perf : null;
    }, 3000, 'settings-diff weather-only fast path').catch(async (err) => {
      console.error('DIFF DEBUG ON TIMEOUT:', JSON.stringify((await queryDiag())?.perf));
      throw err;
    });
    console.log('PASS: Diffed settings fast-path confirmed (weatherDensity -> lastDiffScope="weather", zero bubble/CSS thrash)!', JSON.stringify(weatherDiffScope));

    // Trigger Send-Pulse Snow Puff
    await evalInSession(cdp, waSession, `
      document.querySelector('[data-testid="conversation-compose-box-input"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    `);

    const { data: snowShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'wa-snow-bubbles.png'), Buffer.from(snowShot, 'base64'));

    await evalInSession(cdp, popupSession, `
      (() => {
        document.querySelector('#weatherSegGroup .weather-pill[data-weather="rain"]').click();
        document.querySelector('#sidebarWeatherSegGroup .weather-pill[data-sb-weather="rain"]').click();
        document.getElementById('applyBtn').click();
      })()
    `);
    const rainDiag = await waitFor(async () => {
      const diag = await queryDiag();
      const d = diag?.weather;
      const sb = diag?.sidebarWeather;
      return d?.running && d.effect === 'rain' && d.particles >= 20 && d.activeDrips >= 1 && sb?.effect === 'rain' && sb.running ? { d, sb } : null;
    }, 5000, 'rain particles + sidebar rain + occasional bubble drip');
    console.log('PASS: Chat + Sidebar Rain FX active with occasional upper-bubble drips:', JSON.stringify(rainDiag));

    const { data: rainShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'wa-rain-bubbles.png'), Buffer.from(rainShot, 'base64'));

    // Sakura petal FX (chat + sidebar + scroll-locked resting petal caps + zero overflow on 5-pill row)
    await evalInSession(cdp, popupSession, `
      (() => {
        document.querySelector('#weatherSegGroup .weather-pill[data-weather="sakura"]').click();
        document.querySelector('#sidebarWeatherSegGroup .weather-pill[data-sb-weather="sakura"]').click();
        document.getElementById('applyBtn').click();
      })()
    `);
    const sakuraDiag = await waitFor(async () => {
      const diag = await queryDiag();
      const d = diag?.weather;
      const sb = diag?.sidebarWeather;
      return d?.running && d.effect === 'sakura' && d.particles >= 12 && d.domCaps >= 2 && sb?.effect === 'sakura' && sb.running ? { d, sb } : null;
    }, 5000, 'chat + sidebar sakura petals & resting petal caps');
    const fxOverflow = await evalInSession(cdp, popupSession, `({ sw: document.querySelector('.popup-main').scrollWidth, cw: document.querySelector('.popup-main').clientWidth })`);
    assert.ok(fxOverflow.sw <= fxOverflow.cw, `FX tab horizontal overflow with Sakura 5-pill row: ${fxOverflow.sw} > ${fxOverflow.cw}`);
    await evalInSession(cdp, waSession, `
      document.querySelector('[data-testid="conversation-compose-box-input"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    `);
    await sleep(160);
    const { data: sakuraShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'wa-sakura-bubbles.png'), Buffer.from(sakuraShot, 'base64'));
    const { data: fxSakuraPopup } = await cdp.send('Page.captureScreenshot', { format: 'png' }, popupSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'popup-fx-sakura.png'), Buffer.from(fxSakuraPopup, 'base64'));
    console.log('PASS: Chat + Sidebar Sakura FX active with scroll-locked resting petal caps & 0 overflow:', JSON.stringify(sakuraDiag));

    await evalInSession(cdp, popupSession, `
      (() => {
        document.querySelector('#weatherSegGroup .weather-pill[data-weather="off"]').click();
        document.querySelector('#sidebarWeatherSegGroup .weather-pill[data-sb-weather="off"]').click();
        document.getElementById('applyBtn').click();
        document.querySelector('[data-tab="theme"]').click();
      })()
    `);
    await waitFor(async () => {
      const diag = await queryDiag();
      const hasAnyCanvas = await evalInSession(cdp, waSession, `Boolean(document.getElementById('wa-theme-weather-canvas') || document.getElementById('wa-theme-sidebar-weather-canvas') || document.querySelector('.wa-weather-cap'))`);
      return !hasAnyCanvas && !diag?.weather?.running && !diag?.sidebarWeather?.running;
    }, 3000, 'weather canvases & DOM caps torn down when set to Off');
    console.log('PASS: Chat + Sidebar Weather FX canvases and DOM caps completely removed when toggled Off!');
    await sleep(420); // Let popup auto-save settle before direct storage write in slideshow test

    // 1d. Test Global + Sidebar Slideshow (smooth dual-layer crossfade) & Per-Chat Weather FX Override (Rain vs Snow!)
    await evalInSession(cdp, popupSession, `
      (async () => {
        const mkSlide = async (name, c1, c2) => {
          const cv = new OffscreenCanvas(320, 200);
          const ctx = cv.getContext('2d');
          const g = ctx.createLinearGradient(0, 0, 320, 200);
          g.addColorStop(0, c1);
          g.addColorStop(1, c2);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 320, 200);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 28px sans-serif';
          ctx.fillText(name, 20, 110);
          const blob = await cv.convertToBlob({ type: 'image/png' });
          const dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
          const id = 'wa_media_e2e_slide_' + name + '_' + Date.now().toString(36);
          await chrome.storage.local.set({ [id]: { type: 'image', dataUrl, byteLength: dataUrl.length, savedAt: Date.now() } });
          return { mediaId: id, thumb: dataUrl, name: name + '.png' };
        };
        const g1 = await mkSlide('G1', '#0f172a', '#06b6d4');
        const g2 = await mkSlide('G2', '#3b0764', '#ec4899');
        const s1 = await mkSlide('S1', '#052e16', '#10b981');
        const s2 = await mkSlide('S2', '#172554', '#38bdf8');
        const res = await chrome.storage.local.get(['globalSettings', 'chatWallpapers']);
        const gs = res.globalSettings || {};
        gs.globalWallpaper = { type: 'slideshow', slides: [g1, g2], intervalSec: 25, transitionMs: 800, order: 'sequential', blur: false, thumb: g1.thumb };
        gs.sidebarWallpaper = { type: 'slideshow', slides: [s1, s2], intervalSec: 25, transitionMs: 900, order: 'sequential', thumb: s1.thumb };
        gs.weatherEffect = 'snow';
        gs.sidebarWeatherEffect = 'rain';
        const cw = res.chatWallpapers || {};
        cw['Bob Smith'] = { weatherEffect: 'rain', weatherDensity: 60, weatherDripRate: 50, weatherBubbleFX: true, updatedAt: Date.now() };
        await chrome.storage.local.set({ globalSettings: gs, chatWallpapers: cw });
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        await chrome.tabs.sendMessage(tabs[0].id, { type: 'SETTINGS_UPDATED' });
      })()
    `);

    const slideReady = await waitFor(async () => {
      const diag = await queryDiag();
      return diag?.chatSlideshow?.count === 2 && diag?.sidebarSlideshow?.count === 2 && diag?.chatSlideshow?.frontOpacity === '1' && diag?.sidebarSlideshow?.frontOpacity === '1' ? diag : null;
    }, 5000, 'global + sidebar slideshows mounted').catch(async (err) => {
      console.error('SLIDE DIAG ON TIMEOUT:', JSON.stringify(await queryDiag(), null, 2));
      throw err;
    });
    assert.ok(slideReady.chatSlideshow.transitionCss.includes('opacity'), 'Chat slideshow must animate opacity crossfade!');
    assert.ok(slideReady.sidebarSlideshow.transitionCss.includes('opacity'), 'Sidebar slideshow must animate opacity crossfade!');

    // Advance both slideshows and verify smooth dual-layer swap (0 -> 1)
    const advRes = await evalInSession(cdp, popupSession, `
      (async () => {
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        const c = await chrome.tabs.sendMessage(tabs[0].id, { type: 'ADVANCE_SLIDESHOW', target: 'chat' });
        const s = await chrome.tabs.sendMessage(tabs[0].id, { type: 'ADVANCE_SLIDESHOW', target: 'sidebar' });
        return { c, s };
      })()
    `);
    assert.equal(advRes.c.ok, true);
    assert.equal(advRes.c.state.index, 1);
    assert.equal(advRes.s.ok, true);
    assert.equal(advRes.s.state.index, 1);

    // Switch Alice (inherits global Snow) -> Bob (per-chat Rain override!) while Sidebar stays Rain!
    await cdp.send('Page.bringToFront', {}, waSession);
    await evalInSession(cdp, waSession, `window.switchTestChat('Bob Smith')`);
    const bobFxCheck = await waitFor(async () => {
      const diag = await queryDiag();
      return diag?.currentChatName === 'Bob Smith' && diag?.weather?.effect === 'rain' && diag?.sidebarWeather?.effect === 'rain' ? diag : null;
    }, 6000, 'Bob Smith per-chat Rain override + sidebar Rain');

    await evalInSession(cdp, waSession, `window.switchTestChat('Alice Johnson')`);
    const aliceFxCheck = await waitFor(async () => {
      const diag = await queryDiag();
      return diag?.currentChatName === 'Alice Johnson' && diag?.weather?.effect === 'snow' && diag?.sidebarWeather?.effect === 'rain' ? diag : null;
    }, 6000, 'Alice Johnson inherits Snow while sidebar stays Rain').catch(async (err) => {
      console.error('ALICE FX DEBUG:', JSON.stringify(await queryDiag(), null, 2));
      throw err;
    });
    console.log('PASS: Global + Sidebar crossfade slideshows (0->1) & per-chat FX (Alice=snow, Bob=rain, Sidebar=rain) verified!', JSON.stringify({ bobFx: bobFxCheck.weather.effect, aliceFx: aliceFxCheck.weather.effect, sidebarFx: aliceFxCheck.sidebarWeather.effect }));

    // Capture Glass tab showing new Slideshow editor card + reset weather Off & clear slideshow overrides cleanly for next tests
    await evalInSession(cdp, popupSession, `
      (async () => {
        const res = await chrome.storage.local.get(['globalSettings', 'chatWallpapers']);
        const gs = res.globalSettings || {};
        gs.weatherEffect = 'off';
        gs.sidebarWeatherEffect = 'off';
        delete (res.chatWallpapers || {})['Bob Smith'];
        await chrome.storage.local.set({ globalSettings: gs, chatWallpapers: res.chatWallpapers || {} });
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        await chrome.tabs.sendMessage(tabs[0].id, { type: 'SETTINGS_UPDATED' });
        location.reload();
      })()
    `);
    await waitFor(async () => evalInSession(cdp, popupSession, `document.body.dataset.waReady === '1'`), 4000, 'popup reloaded with slideshows');
    await evalInSession(cdp, popupSession, `document.querySelector('[data-tab="glass"]').click()`);
    await sleep(160);
    const { data: glassSlideShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, popupSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'popup-glass.png'), Buffer.from(glassSlideShot, 'base64'));
    const glassOverflow = await evalInSession(cdp, popupSession, `({ sw: document.querySelector('.popup-main').scrollWidth, cw: document.querySelector('.popup-main').clientWidth })`);
    assert.ok(glassOverflow.sw <= glassOverflow.cw, `Glass tab horizontal overflow with slideshow card: ${glassOverflow.sw} > ${glassOverflow.cw}`);
    await evalInSession(cdp, popupSession, `document.querySelector('[data-tab="theme"]').click()`);
    await sleep(80);

    // 1e. Test Smart Auto-Trim of baked-in pillarbox (left/right) & letterbox (top/bottom) bars + manual Zoom!
    await evalInSession(cdp, popupSession, `
      (async () => {
        const mkPillarboxed = async () => {
          const cv = new OffscreenCanvas(400, 600);
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#000000'; // Baked-in black pillarbox bars!
          ctx.fillRect(0, 0, 400, 600);
          const g = ctx.createLinearGradient(50, 0, 350, 600);
          g.addColorStop(0, '#0ea5e9');
          g.addColorStop(1, '#10b981');
          ctx.fillStyle = g;
          ctx.fillRect(50, 0, 300, 600); // 12.5% left & right black bars
          const blob = await cv.convertToBlob({ type: 'image/png' });
          const dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
          const id = 'wa_media_e2e_pillar_' + Date.now().toString(36);
          await chrome.storage.local.set({ [id]: { type: 'image', dataUrl, byteLength: dataUrl.length, savedAt: Date.now() } });
          return id;
        };
        const mkLetterboxed = async () => {
          const cv = new OffscreenCanvas(600, 400);
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#1f2937'; // Baked-in dark grey letterbox bars!
          ctx.fillRect(0, 0, 600, 400);
          const g = ctx.createLinearGradient(0, 60, 600, 340);
          g.addColorStop(0, '#6366f1');
          g.addColorStop(1, '#ec4899');
          ctx.fillStyle = g;
          ctx.fillRect(0, 60, 600, 280); // 15% top & bottom grey bars
          const blob = await cv.convertToBlob({ type: 'image/png' });
          const dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
          const id = 'wa_media_e2e_letter_' + Date.now().toString(36);
          await chrome.storage.local.set({ [id]: { type: 'image', dataUrl, byteLength: dataUrl.length, savedAt: Date.now() } });
          return id;
        };
        const sbId = await mkPillarboxed();
        const chId = await mkLetterboxed();
        const res = await chrome.storage.local.get(['globalSettings']);
        const gs = res.globalSettings || {};
        gs.autoCropWallpaperBars = true;
        gs.sidebarBgZoom = 100;
        gs.chatBgZoom = 100;
        gs.sidebarWallpaper = { type: 'image', mediaId: sbId };
        gs.globalWallpaper = { type: 'image', mediaId: chId, blur: false };
        await chrome.storage.local.set({ globalSettings: gs });
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        await chrome.tabs.sendMessage(tabs[0].id, { type: 'SETTINGS_UPDATED' });
      })()
    `);

    const fitDiag = await waitFor(async () => {
      const diag = await queryDiag();
      const ch = diag?.wallpaperFit?.chat;
      const sb = diag?.wallpaperFit?.sidebar;
      return ch?.barsDetected && sb?.barsDetected && ch.scale > 1.35 && sb.scale > 1.01 ? diag.wallpaperFit : null;
    }, 5000, 'smart auto-trim detects pillarbox (sidebar) & letterbox (chat) bars').catch(async (err) => {
      console.error('FIT DIAG ON TIMEOUT:', JSON.stringify((await queryDiag())?.wallpaperFit, null, 2));
      throw err;
    });
    assert.ok(fitDiag.sidebar.bars.left >= 0.1 && fitDiag.sidebar.bars.right >= 0.1, `Expected sidebar left/right bars detected, got ${JSON.stringify(fitDiag.sidebar.bars)}`);
    assert.ok(fitDiag.chat.bars.top >= 0.12 && fitDiag.chat.bars.bottom >= 0.12, `Expected chat top/bottom bars detected, got ${JSON.stringify(fitDiag.chat.bars)}`);
    await cdp.send('Page.bringToFront', {}, waSession);
    await sleep(200);
    const { data: fitShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'wa-autofit-bars.png'), Buffer.from(fitShot, 'base64'));
    console.log('PASS: Smart auto-trim cropped sidebar pillarbox & chat letterbox bars completely!', JSON.stringify(fitDiag));

    // Verify manual Zoom slider scales cleanly on top of auto-trim
    await evalInSession(cdp, popupSession, `
      (async () => {
        const res = await chrome.storage.local.get(['globalSettings']);
        res.globalSettings.sidebarBgZoom = 120;
        await chrome.storage.local.set({ globalSettings: res.globalSettings });
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        await chrome.tabs.sendMessage(tabs[0].id, { type: 'SETTINGS_UPDATED' });
      })()
    `);
    const zoomDiag = await waitFor(async () => {
      const diag = await queryDiag();
      const sb = diag?.wallpaperFit?.sidebar;
      return sb && sb.scale > fitDiag.sidebar.scale * 1.15 ? sb : null;
    }, 4000, 'manual sidebar zoom multiplies cover fill scale');
    console.log('PASS: Manual sidebar zoom (120%) multiplied auto-trim scale cleanly:', fitDiag.sidebar.scale, '->', zoomDiag.scale);

    // Also verify zero false crop on pure gradient image (with no baked bars)
    await evalInSession(cdp, popupSession, `
      (async () => {
        const cv = new OffscreenCanvas(400, 300);
        const ctx = cv.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 400, 300);
        g.addColorStop(0, '#0f172a');
        g.addColorStop(1, '#065f46');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 400, 300);
        const blob = await cv.convertToBlob({ type: 'image/png' });
        const dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
        const id = 'wa_media_e2e_clean_' + Date.now().toString(36);
        await chrome.storage.local.set({ [id]: { type: 'image', dataUrl, byteLength: dataUrl.length, savedAt: Date.now() } });
        const res = await chrome.storage.local.get(['globalSettings']);
        res.globalSettings.globalWallpaper = { type: 'image', mediaId: id, blur: false };
        res.globalSettings.sidebarBgZoom = 100;
        await chrome.storage.local.set({ globalSettings: res.globalSettings });
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        await chrome.tabs.sendMessage(tabs[0].id, { type: 'SETTINGS_UPDATED' });
      })()
    `);
    const cleanDiag = await waitFor(async () => {
      const diag = await queryDiag();
      return diag?.wallpaperFit?.chat?.mediaKey?.includes('wa_media_e2e_clean_') ? diag.wallpaperFit.chat : null;
    }, 4000, 'clean gradient wallpaper mounted');
    assert.equal(cleanDiag.barsDetected, false, 'Clean gradient wallpaper must NOT trigger false bar crop!');
    console.log('PASS: Zero false crop on clean gradient wallpaper!');

    // 2. Test Hide "Get WhatsApp for Windows" banner & Auto-Contrast on light lavender bubbles
    await evalInSession(cdp, popupSession, `
      (() => {
        const hideChk = document.getElementById('hideGetAppBanner');
        hideChk.checked = true;
        hideChk.dispatchEvent(new Event('change', { bubbles: true }));

        const outCol = document.getElementById('outBubbleColor');
        outCol.value = '#60a5fa'; // Medium sky blue (previously FAILED lum>0.42 contrast check!)
        outCol.dispatchEvent(new Event('input', { bubbles: true }));

        const outOp = document.getElementById('outBubbleOpacity');
        outOp.value = '90';
        outOp.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('applyBtn').click();
      })()
    `);

    const contrastAndBannerCheck = await waitFor(async () => {
      return evalInSession(cdp, waSession, `
        (() => {
          const banner = document.querySelector('[data-wa-theme-promo="1"]');
          const outText = document.querySelector('.message-out ._amk6 .copyable-text');
          const outMeta = document.querySelector('.message-out ._amk6 [data-testid="msg-meta"]');
          const outBg = document.querySelector('.message-out ._amk6');
          if (!banner || !outText || !outBg || !outMeta) return null;
          const bannerHidden = getComputedStyle(banner).display === 'none';
          const textCol = getComputedStyle(outText).color;
          const metaCol = getComputedStyle(outMeta).color;
          if (bannerHidden && outBg.dataset.waContrast === 'dark' && textCol === 'rgb(17, 27, 33)' && metaCol.includes('17, 27, 33')) {
            return { bannerHidden, textCol, metaCol, contrast: outBg.dataset.waContrast };
          }
          return null;
        })()
      `);
    }, 5000, 'banner hidden & WCAG dark contrast on sky-blue bubble + timestamp');
    assert.equal(contrastAndBannerCheck.bannerHidden, true);
    console.log('PASS: Banner hidden & WCAG autoTextContrast switched #60a5fa sky-blue bubble text + msg-meta timestamp to dark!', JSON.stringify(contrastAndBannerCheck));

    // 3. Test Instant Video Wallpaper Pool + Poster Layer + Zero-Delay Switch Back!
    const videoSetup = await evalInSession(cdp, popupSession, `
      (async () => {
        // Generate a real 4-frame VP8 WebM using WebCodecs VideoEncoder (secure context)
        const W = 160, H = 120;
        const chunks = [];
        const enc = new VideoEncoder({
          output: (chunk) => {
            const buf = new Uint8Array(chunk.byteLength);
            chunk.copyTo(buf);
            chunks.push({ buf, tsMs: Math.round(chunk.timestamp / 1000), key: chunk.type === 'key' });
          },
          error: (e) => console.error(e)
        });
        enc.configure({ codec: 'vp8', width: W, height: H, bitrate: 200_000, framerate: 10 });
        const canvas = new OffscreenCanvas(W, H);
        const ctx = canvas.getContext('2d');
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#065f46' : '#0284c7';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#f472b6';
          ctx.fillRect(10 + i * 14, 20, 60, 80);
          const frame = new VideoFrame(canvas, { timestamp: i * 100_000 });
          enc.encode(frame, { keyFrame: i === 0 });
          frame.close();
        }
        await enc.flush();

        const u8 = (arr) => new Uint8Array(arr);
        const str = (s) => new TextEncoder().encode(s);
        const cat = (...parts) => {
          const total = parts.reduce((a, b) => a + b.length, 0);
          const out = new Uint8Array(total);
          let off = 0;
          for (const p of parts) { out.set(p, off); off += p.length; }
          return out;
        };
        const vint = (n) => {
          if (n < 0x7f) return u8([0x80 | n]);
          if (n < 0x3fff) return u8([0x40 | (n >> 8), n & 0xff]);
          return u8([0x20 | (n >> 16), (n >> 8) & 0xff, n & 0xff]);
        };
        const el = (idBytes, payload) => cat(u8(idBytes), vint(payload.length), payload);
        const uintPayload = (n) => {
          if (n === 0) return u8([0]);
          const bytes = [];
          while (n > 0) { bytes.unshift(n & 0xff); n >>= 8; }
          return u8(bytes);
        };
        const ebml = el([0x1A,0x45,0xDF,0xA3], cat(
          el([0x42,0x86], uintPayload(1)), el([0x42,0xF7], uintPayload(1)),
          el([0x42,0xF2], uintPayload(4)), el([0x42,0xF3], uintPayload(8)),
          el([0x42,0x82], str('webm')), el([0x42,0x87], uintPayload(2)), el([0x42,0x85], uintPayload(2))
        ));
        const info = el([0x15,0x49,0xA9,0x66], cat(
          el([0x2A,0xD7,0xB1], uintPayload(1000000)),
          el([0x4D,0x80], str('wa-test')), el([0x57,0x41], str('wa-test'))
        ));
        const tracks = el([0x16,0x54,0xAE,0x6B], el([0xAE], cat(
          el([0xD7], uintPayload(1)), el([0x73,0xC5], uintPayload(1)),
          el([0x83], uintPayload(1)), el([0x86], str('V_VP8')),
          el([0xE0], cat(el([0xB0], uintPayload(W)), el([0xBA], uintPayload(H))))
        )));
        const blocks = chunks.map((ch) => el([0xA3], cat(u8([0x81, (ch.tsMs >> 8) & 0xff, ch.tsMs & 0xff, ch.key ? 0x80 : 0x00]), ch.buf)));
        const cluster = el([0x1F,0x43,0xB6,0x75], cat(el([0xE7], uintPayload(0)), ...blocks));
        const webm = cat(ebml, el([0x18,0x53,0x80,0x67], cat(info, tracks, cluster)));

        const blob = new Blob([webm], { type: 'video/webm' });
        const reader = new FileReader();
        const dataUrl = await new Promise(res => { reader.onload = () => res(reader.result); reader.readAsDataURL(blob); });
        return { dataUrl, size: blob.size };
      })()
    `);

    // Bring WhatsApp Web tab to foreground (just like a real user clicking the 3-dot menu!)
    await cdp.send('Page.bringToFront', {}, waSession);
    await waitFor(async () => evalInSession(cdp, waSession, `!document.hidden`), 2000, 'waSession visible');

    await evalInSession(cdp, waSession, `document.getElementById('wa-menu-btn').click()`);
    await waitFor(async () => evalInSession(cdp, waSession, `Boolean(document.getElementById('wa-theme-menu-item'))`), 3000, 'menu item');
    await evalInSession(cdp, waSession, `document.getElementById('wa-theme-menu-item').click()`);
    await waitFor(async () => evalInSession(cdp, waSession, `Boolean(document.getElementById('wa-theme-modal'))`), 3000, 'modal');

    await evalInSession(cdp, waSession, `
      (async () => {
        const res = await fetch(${JSON.stringify(videoSetup.dataUrl)});
        const blob = await res.blob();
        const file = new File([blob], 'chat-loop.webm', { type: 'video/webm' });
        const dt = new DataTransfer();
        dt.items.add(file);
        const inp = document.getElementById('wa-file-vid');
        inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      })()
    `);
    await waitFor(async () => evalInSession(cdp, waSession, `Boolean(document.querySelector('#wa-modal-preview video'))`), 5000, 'modal video preview');
    await sleep(140);
    const { data: modalShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'wa-chat-modal-v2.png'), Buffer.from(modalShot, 'base64'));
    await evalInSession(cdp, waSession, `document.getElementById('wa-save-chat').click()`);
    await waitFor(async () => evalInSession(cdp, waSession, `Boolean(document.querySelector('#wa-theme-bg-overlay video'))`), 5000, 'Alice video wallpaper active');

    // Verify visibilitychange pauses video & slideshows when WA tab is hidden and resumes when visible!
    await cdp.send('Page.bringToFront', {}, popupSession);
    await waitFor(async () => {
      const pausedState = await evalInSession(cdp, waSession, `document.hidden && document.querySelector('#wa-theme-bg-overlay video')?.paused === true`);
      if (!pausedState) return false;
      const d = await queryDiag();
      return d?.sidebarSlideshow?.paused === true && d?.sidebarSlideshow?.running === false;
    }, 3000, 'video + slideshow paused when tab hidden');
    await cdp.send('Page.bringToFront', {}, waSession);
    await waitFor(async () => {
      const resumedState = await evalInSession(cdp, waSession, `!document.hidden && document.querySelector('#wa-theme-bg-overlay video')?.paused === false`);
      if (!resumedState) return false;
      const d = await queryDiag();
      return d?.sidebarSlideshow?.paused === false && d?.sidebarSlideshow?.running === true;
    }, 3000, 'video + slideshow resumed when tab visible');
    console.log('PASS: Video wallpaper + sidebar slideshow automatically paused when hidden and resumed when visible!');

    // Verify self-healing recovery if Chrome/WhatsApp unexpectedly pauses an active wallpaper video!
    await evalInSession(cdp, waSession, `document.querySelector('#wa-theme-bg-overlay video').pause()`);
    await waitFor(async () => evalInSession(cdp, waSession, `document.querySelector('#wa-theme-bg-overlay video')?.paused === false`), 2000, 'unexpected pause self-healed');
    console.log('PASS: Unexpected external video pause self-healed automatically!');

    // Save reference to Alice's decoded <video> element and verify poster exists
    const aliceVideoInfo = await evalInSession(cdp, waSession, `
      (() => {
        const v = document.querySelector('#wa-theme-bg-overlay video');
        window.__aliceVideoEl = v;
        return {
          hasPoster: Boolean(document.querySelector('#wa-theme-bg-overlay .wa-wp-poster')),
          readyState: v?.readyState,
        };
      })()
    `);
    assert.equal(aliceVideoInfo.hasPoster, true, 'Video wallpaper should render instant poster layer!');

    // Switch to Bob Smith (image global wallpaper) -> Alice's video should be parked in pool!
    await evalInSession(cdp, waSession, `window.switchTestChat('Bob Smith')`);
    await waitFor(async () => evalInSession(cdp, waSession, `!document.querySelector('#wa-theme-bg-overlay video')`), 4000, 'switched to Bob');

    const midDiag = await evalInSession(cdp, popupSession, `
      (async () => {
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        return chrome.tabs.sendMessage(tabs[0].id, { type: 'RUN_DIAGNOSTIC' });
      })()
    `);
    assert.equal(midDiag.pooledVideos, 1, 'Alice video should be parked warm in videoPool!');

    // Now switch BACK to Alice Johnson and measure mount time + verify exact <video> DOM node reuse!
    const tSwitchStart = Date.now();
    await evalInSession(cdp, waSession, `window.switchTestChat('Alice Johnson')`);
    const reusedSameVideo = await waitFor(async () => {
      return evalInSession(cdp, waSession, `
        (() => {
          const v = document.querySelector('#wa-theme-bg-overlay video');
          if (!v) return null;
          return v === window.__aliceVideoEl ? 'REUSED' : 'NEW';
        })()
      `);
    }, 3000, 'instant switch back to Alice video');
    const switchMs = Date.now() - tSwitchStart;
    assert.equal(reusedSameVideo, 'REUSED', 'Switching back to Alice MUST reuse warm pooled <video> element!');
    console.log('PASS: Instant video pool reused warm <video> element with poster layer in ' + switchMs + 'ms (pooledVideos was 1)!');

    // 4. Test 200-bubble burst performance & live pop animation
    await evalInSession(cdp, waSession, `window.appendBurstBubbles(200)`);
    await waitFor(async () => evalInSession(cdp, waSession, `
      document.querySelectorAll('[data-testid="msg-container"]').length >= 202 &&
      document.querySelectorAll('[data-wa-theme-bg="1"]').length >= 202
    `), 6000, '200 burst bubbles stamped');

    const finalDiag = await evalInSession(cdp, popupSession, `
      (async () => {
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        return chrome.tabs.sendMessage(tabs[0].id, { type: 'RUN_DIAGNOSTIC' });
      })()
    `);
    assert.equal(finalDiag.selectorsMatched.navStrip, true);
    assert.equal(finalDiag.selectorsMatched.chatlistHeader, true);
    assert.equal(finalDiag.selectorsMatched.composeFooter, true);
    assert.equal(finalDiag.selectorsMatched.composeBox, true);
    assert.equal(finalDiag.selectorsMatched.promoBanner, true);
    assert.equal(finalDiag.selectorsMatched.chatCardsCount, 3, 'Diagnostic must count outer chat cards only (3, not nested 6)!');
    assert.ok(finalDiag.lastBatchMs < 200);
    console.log('PASS: Full diagnostics healthy (' + finalDiag.lastBatchMs + 'ms batch for 200 bubbles):', JSON.stringify(finalDiag));

    const { data: popupShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, popupSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'popup-theme-v2.png'), Buffer.from(popupShot, 'base64'));

    // Verify Live Resource Monitor strip + System tab breakdown + 0 overflow
    await evalInSession(cdp, popupSession, `document.getElementById('resourceStrip').click()`);
    const resCheck = await waitFor(async () => {
      return evalInSession(cdp, popupSession, `
        (() => {
          const active = document.getElementById('tab-tools')?.classList.contains('active');
          const disk = document.getElementById('resDiskVal')?.textContent || '';
          const ram = document.getElementById('resRamVal')?.textContent || '';
          const cpu = document.getElementById('resCpuVal')?.textContent || '';
          const gpu = document.getElementById('resGpuVal')?.textContent || '';
          const stripDisk = document.getElementById('resStripDisk')?.textContent || '';
          if (!active || !disk || disk === '—' || ram === '—' || cpu === '—' || gpu === '—') return null;
          return {
            disk, ram, cpu, gpu, stripDisk,
            sw: document.querySelector('.popup-main').scrollWidth,
            cw: document.querySelector('.popup-main').clientWidth,
            resources: null,
          };
        })()
      `);
    }, 5000, 'live resource strip + System tab monitor populated');
    assert.ok(resCheck.sw <= resCheck.cw, `System tab horizontal overflow with resource monitor: ${resCheck.sw} > ${resCheck.cw}`);
    assert.ok(finalDiag.resources && typeof finalDiag.resources.blobCacheBytes === 'number' && finalDiag.resources.gpuLoadTier, 'Diagnostic must include resources telemetry!');
    await sleep(120);
    const { data: sysShot } = await cdp.send('Page.captureScreenshot', { format: 'png' }, popupSession);
    fs.writeFileSync(path.join(SCREENSHOT_DIR, 'popup-system-res.png'), Buffer.from(sysShot, 'base64'));
    console.log('PASS: Live resource strip + System monitor verified:', JSON.stringify(resCheck));

    assert.equal(consoleErrors.length, 0, `Unexpected browser console errors:\n${consoleErrors.join('\n')}`);
    console.log('ALL 2026 WDS + VIDEO POOL + VISUAL POLISH E2E TESTS PASSED!');
  } catch (err) {
    if (consoleErrors.length) console.error('Captured console errors:', consoleErrors);
    throw err;
  } finally {
    if (cdp) cdp.close();
    chrome.kill();
    await sleep(400);
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
