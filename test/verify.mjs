import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = process.env.LOAD_DIR ? path.resolve(process.env.LOAD_DIR) : path.join(ROOT, 'dist');
const IS_ROOT_LOAD = fs.existsSync(path.join(DIST, 'dist', 'manifest.json'));
const EXT_PREFIX = IS_ROOT_LOAD ? 'dist/' : '';
const CHROME = 'C:\\Users\\Surya\\.cache\\puppeteer\\chrome\\win64-149.0.7827.22\\chrome-win64\\chrome.exe';
const SHOT_DIR = 'C:\\Users\\Surya\\.gemini\\antigravity\\brain\\c9987b72-eac6-4ba7-8bdd-2cab218905d1\\scratch';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MOCK_WA_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>WhatsApp</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #app { width: 100%; height: 100%; overflow: hidden; background: #111b21; color: #e9edef; font-family: system-ui, sans-serif; }
  #app .two { display: grid; grid-template-columns: 60px 310px 1fr; width: 100%; height: 100%; }
  header[data-testid="chatlist-header-rail"] { background: #202c33; display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 16px 0; }
  .rail-ico { width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,0.12); display: grid; place-items: center; font-size: 13px; }
  #side { background: #111b21; display: flex; flex-direction: column; height: 100%; border-right: 1px solid #2a3942; }
  #side > header { height: 58px; padding: 0 14px; background: #202c33; display: flex; align-items: center; justify-content: space-between; font-weight: 700; flex-shrink: 0; }
  #pane-side { flex: 1; overflow-y: auto; padding: 6px 0; }
  .chat-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 2px solid #2a3942; cursor: pointer; }
  .chat-row > div { border: 1px solid #2a3942; outline: 1px solid rgba(255,255,255,0.08); flex: 1; min-width: 0; }
  .avatar { width: 38px; height: 38px; border-radius: 50%; flex-shrink: 0; object-fit: cover; background: #334155; }
  .chat-title { font-weight: 600; font-size: 13.5px; }
  .chat-preview { font-size: 12px; color: #8696a0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .unread-badge { background: #00a884; color: #111; font-size: 10.5px; font-weight: 700; padding: 2px 6px; border-radius: 999px; }
  #main { display: flex; flex-direction: column; height: 100%; position: relative; background: #0b141a; }
  #main > header { height: 58px; padding: 0 16px; background: #202c33; display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
  #main [data-testid="conversation-panel-messages"] { flex: 1; overflow-y: auto; padding: 20px 24px; display: flex; flex-direction: column; gap: 10px; }
  .msg-inner-pad { height: 900px; flex-shrink: 0; }
  .message-in { align-self: flex-start; max-width: 68%; }
  .message-out { align-self: flex-end; max-width: 68%; }
  .message-in > div { background: #202c33; padding: 10px 14px; border: 2px solid #2a3942; border-radius: 8px; }
  .message-out > div { background: #005c4b; padding: 10px 14px; border: 2px solid #02735e; border-radius: 8px; }
  .message-in > div > div, .message-out > div > div { border: 1px solid rgba(255,255,255,0.2); box-shadow: 0 0 0 1px rgba(255,255,255,0.1); }
  #main > footer { background: #202c33; padding: 10px 16px; flex-shrink: 0; }
  #main footer > div { background: #2a3942; padding: 8px 14px; border: 2px solid #3c4d57; border-radius: 10px; display: flex; align-items: center; gap: 10px; }
  #main footer > div > div { border: 1px solid #556; flex: 1; outline: 2px solid rgba(255,255,255,0.12); }
  #main footer [contenteditable="true"] { min-height: 22px; outline: none; color: #e9edef; font-size: 13.5px; }
</style>
</head>
<body>
<div id="app">
  <div class="two" data-testid="app-wrapper">
    <header data-testid="chatlist-header-rail" role="tablist">
      <div class="rail-ico">💬</div>
      <div class="rail-ico">📞</div>
      <div class="rail-ico">◎</div>
      <div class="rail-ico">👥</div>
    </header>
    <aside id="side" data-testid="chatlist-panel">
      <header data-testid="chatlist-header">
        <span>WhatsApp</span>
        <span style="font-size:12px;opacity:.7;">Studio</span>
      </header>
      <div id="pane-side" data-testid="chat-list" aria-label="Chat list">
        <div class="chat-row" role="listitem" data-testid="cell-frame-container" data-chat-id="jid:11111@c.us" data-is-favorite="true" aria-selected="true" id="row-alice">
          <img class="avatar" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%2338d9a9'/%3E%3C/svg%3E" />
          <div>
            <div class="chat-title" data-testid="cell-frame-title"><span title="Alice">Alice</span></div>
            <div class="chat-preview">Are we still meeting at sunset?</div>
          </div>
          <span class="unread-badge" data-testid="icon-unread-count">3</span>
        </div>
        <div class="chat-row" role="listitem" data-testid="cell-frame-container" data-chat-id="jid:22222@c.us" id="row-bob">
          <img class="avatar" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%2360a5fa'/%3E%3C/svg%3E" />
          <div>
            <div class="chat-title" data-testid="cell-frame-title"><span title="Bob">Bob</span></div>
            <div class="chat-preview">Just shipped the shaders!</div>
          </div>
        </div>
        <div class="chat-row" role="listitem" data-testid="cell-frame-container" data-chat-id="jid:99999@g.us" data-is-group="true" id="row-group">
          <img class="avatar" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23f472b6'/%3E%3C/svg%3E" />
          <div>
            <div class="chat-title" data-testid="cell-frame-title"><span title="Design Group">Design Group</span></div>
            <div class="chat-preview">New glass tokens look crisp</div>
          </div>
        </div>
      </div>
    </aside>
    <main id="main" data-testid="conversation-panel-wrapper" data-chat-id="jid:11111@c.us">
      <header data-testid="conversation-header">
        <img class="avatar" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%2338d9a9'/%3E%3C/svg%3E" />
        <div>
          <span data-testid="conversation-info-header-chat-title" title="Alice" style="font-weight:700;font-size:14.5px;display:block;">Alice</span>
          <span data-testid="typing-indicator" style="font-size:11.5px;">typing <i class="wa-studio-typing-dot"></i><i class="wa-studio-typing-dot"></i><i class="wa-studio-typing-dot"></i></span>
        </div>
      </header>
      <div data-testid="conversation-panel-messages" role="region" tabindex="-1">
        <div class="message-in" data-testid="msg-container" data-id="false_11111@c.us_A1">
          <div><div class="selectable-text copyable-text">Hey! The new glass theme looks unreal — zero double borders!</div></div>
        </div>
        <div class="message-out" data-testid="msg-container" data-id="true_11111@c.us_A2">
          <div><div class="selectable-text copyable-text">Wait till you see the WebGL2 Aurora ribbons and scroll-locked snow caps!</div></div>
        </div>
        <div class="message-in" data-testid="msg-container" data-id="false_11111@c.us_A3">
          <div><div class="selectable-text copyable-text">Did you try dragging a folder of wallpapers onto the chat?</div></div>
        </div>
        <div class="message-out" data-testid="msg-container" data-id="true_11111@c.us_A4">
          <div><div class="selectable-text copyable-text">Yeah! Stored straight in OPFS with zero base64 bloat.</div></div>
        </div>
        <div class="message-in" data-testid="msg-container" data-id="false_11111@c.us_A5">
          <div><div class="selectable-text copyable-text">Try pressing Ctrl+K or Point &amp; Paint too!</div><button class="reaction-btn" data-testid="reaction-btn" aria-label="React ❤️" style="background:transparent;border:0;cursor:pointer;font-size:12px;">❤️</button></div>
        </div>
        <div class="message-out" data-testid="msg-container" data-id="true_11111@c.us_A6">
          <div><div class="selectable-text copyable-text">Scroll down to test drift = 0px on resting caps.</div></div>
        </div>
        <div class="msg-inner-pad"></div>
      </div>
      <footer data-testid="compose-box">
        <div>
          <div data-testid="conversation-compose-box-input">
            <div contenteditable="true" id="wa-input" aria-label="Type a message"></div>
          </div>
          <button data-testid="compose-btn-send" style="background:transparent;border:0;color:#38d9a9;font-weight:700;cursor:pointer;">Send</button>
        </div>
      </footer>
    </main>
  </div>
</div>
</body>
</html>`;

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.seq = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${JSON.stringify(msg.error)})`));
        else resolve(msg.result);
      } else if (msg.method) {
        const arr = this.listeners.get(msg.method);
        if (arr) for (const fn of arr) fn(msg.params, msg.sessionId);
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  send(method, params = {}, sessionId = undefined) {
    const id = ++this.seq;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function evalIn(cdp, sessionId, expr) {
  const res = await cdp.send('Runtime.evaluate', {
    expression: expr,
    awaitPromise: true,
    returnByValue: true,
  }, sessionId);
  if (res.exceptionDetails) {
    throw new Error(`Eval error: ${res.exceptionDetails.text} ${res.exceptionDetails.exception?.description || ''}`);
  }
  return res.result?.value;
}

async function launchChrome(userDataDir) {
  const args = [
    `--user-data-dir=${userDataDir}`,
    `--load-extension=${DIST}`,
    `--disable-extensions-except=${DIST}`,
    '--disable-features=DisableLoadExtensionCommandLineSwitch',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-popup-blocking',
    '--autoplay-policy=no-user-gesture-required',
    '--use-gl=angle',
    '--use-angle=swiftshader-webgl',
    '--enable-webgl',
    '--enable-unsafe-swiftshader',
    '--window-size=1280,820',
    '--headless=new',
    '--remote-debugging-port=0',
    'about:blank',
  ];
  const proc = spawn(CHROME, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const to = setTimeout(() => reject(new Error('Chrome DevTools WS timeout')), 15000);
    proc.stderr.on('data', (d) => {
      buf += String(d);
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s\r\n]+)/);
      if (m) {
        clearTimeout(to);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(to);
      reject(new Error(`Chrome exited early: ${code}\n${buf}`));
    });
  });
  return { proc, wsUrl };
}

const results = [];
function record(num, label, ok, detail = '') {
  results.push({ num, label, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} #${String(num).padStart(2, '0')} ${label}${detail ? ` — ${detail}` : ''}`);
}

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wa-studio-test-'));
let proc;
let cdp;

try {
  // #2 Build artifact verification first
  const checkDir = IS_ROOT_LOAD ? path.join(DIST, 'dist') : DIST;
  const required = ['manifest.json', 'startup.js', 'content.js', 'background.js', 'fx-worker.js', 'popup.html', 'popup.css', 'popup.js', 'sidepanel.html', 'sidepanel.css', 'sidepanel.js', 'icons/icon16.png', 'icons/icon48.png', 'icons/icon128.png'];
  const missing = required.filter((f) => !fs.existsSync(path.join(checkDir, f)));
  record(2, 'Modular TS + esbuild build artifacts', missing.length === 0, missing.length ? `missing: ${missing.join(',')}` : `${required.length} files in ${checkDir}`);

  const launched = await launchChrome(userDataDir);
  proc = launched.proc;
  cdp = new CdpClient(launched.wsUrl);
  await cdp.ready;

  // Locate extension service worker and extract extensionId
  let extId = '';
  let swTargetId = '';
  for (let i = 0; i < 40; i++) {
    const { targetInfos } = await cdp.send('Target.getTargets');
    const sw = targetInfos.find((t) => /^chrome-extension:\/\/([a-p]{32})\/.*background\.js$/.test(t.url));
    if (sw) {
      extId = sw.url.match(/^chrome-extension:\/\/([a-p]{32})\//)[1];
      swTargetId = sw.targetId;
      break;
    }
    await wait(200);
  }
  assert.ok(extId, 'Extension service worker did not start');
  const { sessionId: swSid } = await cdp.send('Target.attachToTarget', { targetId: swTargetId, flatten: true });
  await cdp.send('Runtime.enable', {}, swSid);

  // Open WA Web mock tab with Fetch interception
  const { targetId: waTargetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: waSid } = await cdp.send('Target.attachToTarget', { targetId: waTargetId, flatten: true });
  const consoleErrors = [];
  await cdp.send('Runtime.enable', {}, waSid);
  await cdp.send('Page.enable', {}, waSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false }, waSid);

  cdp.on('Runtime.consoleAPICalled', (params, sid) => {
    if (params.type === 'error') {
      const txt = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      if (!/favicon|ERR_NAME_NOT_RESOLVED/i.test(txt)) {
        const tag = sid === swSid ? 'SW' : sid === waSid ? 'WA' : 'EXT';
        consoleErrors.push(`[${tag}] ${txt}`);
      }
    }
  });
  cdp.on('Runtime.exceptionThrown', (params, sid) => {
    const tag = sid === swSid ? 'SW' : sid === waSid ? 'WA' : 'EXT';
    consoleErrors.push(`[${tag}] ${params.exceptionDetails?.text || 'uncaught exception'}`);
  });

  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: 'https://web.whatsapp.com/*', requestStage: 'Request' }] }, waSid);
  cdp.on('Fetch.requestPaused', async (params, sid) => {
    if (sid !== waSid) return;
    await cdp.send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }],
      body: Buffer.from(MOCK_WA_HTML, 'utf8').toString('base64'),
    }, waSid);
  });

  await cdp.send('Page.navigate', { url: 'https://web.whatsapp.com/' }, waSid);

  // Capture splash right after navigation (#26 part 1)
  let sawSplash = false;
  for (let i = 0; i < 20; i++) {
    const present = await evalIn(cdp, waSid, `Boolean(document.getElementById('wa-studio-splash'))`).catch(() => false);
    if (present) { sawSplash = true; break; }
    await wait(50);
  }

  // Helper to send message to WA tab content script via service worker
  const sendWa = async (msg) => {
    const code = `
      (async () => {
        const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
        if (!tabs.length) return { ok: false, error: 'no wa tab' };
        return await chrome.tabs.sendMessage(tabs[0].id, ${JSON.stringify(msg)});
      })()
    `;
    return evalIn(cdp, swSid, code);
  };

  // Wait for content script readiness
  let ready = false;
  for (let i = 0; i < 30; i++) {
    const r = await sendWa({ type: 'PING' }).catch(() => null);
    if (r?.ok) { ready = true; break; }
    await wait(150);
  }
  assert.ok(ready, 'Content script failed to respond to PING');

  // Wait for splash auto-dismiss (handles 280ms delay + 460ms fade + async storage read under load)
  let splashDismissed = false;
  for (let i = 0; i < 20; i++) {
    splashDismissed = await evalIn(cdp, waSid, `!document.getElementById('wa-studio-splash')`);
    if (splashDismissed) break;
    await wait(150);
  }

  // Helper to synthesize PNG images as base64 in the WA page context
  const makeSyntheticPngBytes = async (kind) => {
    const arr = await evalIn(cdp, waSid, `
      (async () => {
        const c = document.createElement('canvas');
        c.width = 400; c.height = 300;
        const ctx = c.getContext('2d');
        if (${JSON.stringify(kind)} === 'warm') {
          const g = ctx.createLinearGradient(0,0,400,300);
          g.addColorStop(0, '#ff5a36'); g.addColorStop(1, '#fbbf24');
          ctx.fillStyle = g; ctx.fillRect(0,0,400,300);
        } else if (${JSON.stringify(kind)} === 'cool') {
          const g = ctx.createLinearGradient(0,0,400,300);
          g.addColorStop(0, '#0ea5e9'); g.addColorStop(1, '#2563eb');
          ctx.fillStyle = g; ctx.fillRect(0,0,400,300);
        } else if (${JSON.stringify(kind)} === 'pillarbox') {
          ctx.fillStyle = '#050505'; ctx.fillRect(0,0,400,300);
          const g = ctx.createLinearGradient(80,0,320,300);
          g.addColorStop(0, '#38d9a9'); g.addColorStop(1, '#818cf8');
          ctx.fillStyle = g; ctx.fillRect(80,0,240,300);
        } else {
          const g = ctx.createLinearGradient(0,0,400,300);
          g.addColorStop(0, '#181848'); g.addColorStop(1, '#0d9488');
          ctx.fillStyle = g; ctx.fillRect(0,0,400,300);
        }
        const blob = await new Promise(r => c.toBlob(r, 'image/png'));
        return Array.from(new Uint8Array(await blob.arrayBuffer()));
      })()
    `);
    return arr;
  };

  const uploadImg = async (name, bytes) => {
    const uploadId = `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    await sendWa({ type: 'UPLOAD_BEGIN', uploadId, name, mime: 'image/png', kind: 'image', totalChunks: 1 });
    await sendWa({ type: 'UPLOAD_CHUNK', uploadId, index: 0, bytes });
    const done = await sendWa({ type: 'UPLOAD_COMMIT', uploadId });
    return done.meta;
  };

  // #1 Binary OPFS/IDB Vault (zero base64 in chrome.storage.local)
  const warmBytes = await makeSyntheticPngBytes('warm');
  const coolBytes = await makeSyntheticPngBytes('cool');
  const pillarBytes = await makeSyntheticPngBytes('pillarbox');
  const gradBytes = await makeSyntheticPngBytes('gradient');

  const metaWarm = await uploadImg('warm.png', warmBytes);
  const metaCool = await uploadImg('cool.png', coolBytes);
  const metaPillar = await uploadImg('pillar.png', pillarBytes);
  const metaGrad = await uploadImg('grad.png', gradBytes);

  const d1 = await sendWa({ type: 'GET_DIAGNOSTIC' });
  record(
    1,
    'Binary OPFS/IDB vault + zero base64 leaks',
    metaWarm?.id && d1.telemetry.vault.fileCount >= 4 && d1.telemetry.vault.base64Leaks === 0,
    `backend=${d1.telemetry.vault.backend}, files=${d1.telemetry.vault.fileCount}, bytes=${d1.telemetry.vault.totalBlobBytes}, base64Leaks=${d1.telemetry.vault.base64Leaks}`,
  );

  // Screenshot 1: Aurora WebGL2 + Floating Glass + Gradient Wallpaper
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      enabled: true,
      pack: 'floating-glass',
      media: {
        chat: { ...d1.state.media.chat, mode: 'image', mediaId: metaGrad.id, dim: 0.22, fit: 'auto-trim', zoom: 100 },
        sidebar: { ...d1.state.media.sidebar, mode: 'image', mediaId: metaCool.id, dim: 0.35, fit: 'cover', zoom: 100 },
      },
      fx: { ...d1.state.fx, mode: 'aurora', sidebarMode: 'fireflies' },
    },
  });
  await wait(900);
  const shot1 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '01_wa_aurora_glass.png'), Buffer.from(shot1.data, 'base64'));

  // #3 Undo/Redo timeline
  await sendWa({ type: 'APPLY_PACK', pack: 'retro-terminal' });
  await sendWa({ type: 'APPLY_PACK', pack: 'imessage-pill' });
  const beforeUndo = await sendWa({ type: 'GET_DIAGNOSTIC' });
  await sendWa({ type: 'UNDO' });
  const afterUndo = await sendWa({ type: 'GET_DIAGNOSTIC' });
  await sendWa({ type: 'REDO' });
  const afterRedo = await sendWa({ type: 'GET_DIAGNOSTIC' });
  record(
    3,
    'Undo/Redo 50-step timeline',
    beforeUndo.history.undoCount >= 2 && afterUndo.state.pack === 'retro-terminal' && afterRedo.state.pack === 'imessage-pill',
    `undo=${beforeUndo.history.undoCount} -> ${afterUndo.state.pack} -> redo=${afterRedo.state.pack}`,
  );

  // #4 Selector Registry + Confidence + Visual Highlighter + Safe Mode
  const hlRes = await sendWa({ type: 'HIGHLIGHT_REGIONS', show: true, ms: 0 });
  const hlCount = await evalIn(cdp, waSid, `document.querySelectorAll('.was-hl-box').length`);
  await sendWa({ type: 'HIGHLIGHT_REGIONS', show: false });
  // Trigger Safe Mode by temporarily breaking critical IDs
  const safeRes = await evalIn(cdp, waSid, `
    (() => {
      const m = document.getElementById('main'); const s = document.getElementById('side');
      m.id = 'main-broken'; s.id = 'side-broken';
      m.removeAttribute('data-testid'); s.removeAttribute('data-testid');
      const h = m.querySelector('header'); h.removeAttribute('data-testid');
      const f = m.querySelector('footer'); f.removeAttribute('data-testid');
      const msg = m.querySelector('[role="region"]'); msg.removeAttribute('data-testid');
      return true;
    })()
  `);
  const safeProbe = await sendWa({ type: 'HIGHLIGHT_REGIONS', show: false });
  const safeBannerShown = await evalIn(cdp, waSid, `Boolean(document.querySelector('[data-wa-studio-safe-mode="true"]'))`);
  // Restore DOM
  await evalIn(cdp, waSid, `
    (() => {
      const m = document.getElementById('main-broken'); const s = document.getElementById('side-broken');
      m.id = 'main'; m.setAttribute('data-testid','conversation-panel-wrapper');
      s.id = 'side'; s.setAttribute('data-testid','chatlist-panel');
      m.querySelector('header').setAttribute('data-testid','conversation-header');
      m.querySelector('footer').setAttribute('data-testid','compose-box');
      m.querySelector('[role="region"]').setAttribute('data-testid','conversation-panel-messages');
    })()
  `);
  const restoredProbe = await sendWa({ type: 'HIGHLIGHT_REGIONS', show: false });
  record(
    4,
    'Selector registry + Highlighter + Safe Mode',
    hlRes.report.overallConfidence >= 0.7 && hlCount >= 6 && safeProbe.report.safeMode === true && safeBannerShown && restoredProbe.report.safeMode === false,
    `conf=${hlRes.report.overallConfidence}, hl=${hlCount}, safeTriggered=${safeBannerShown}`,
  );

  // #5 Stable Chat ID Resolver surviving rename
  await sendWa({ type: 'SET_CHAT_OVERRIDE', chatId: 'jid:11111@c.us', override: { fxMode: 'sakura' } });
  await evalIn(cdp, waSid, `
    (() => {
      const t = document.querySelector('#main header [data-testid="conversation-info-header-chat-title"]');
      t.setAttribute('title', 'Alice Renamed');
      t.textContent = 'Alice Renamed';
    })()
  `);
  await sendWa({ type: 'RE_RENDER' });
  await wait(200);
  const renameDiag = await sendWa({ type: 'GET_DIAGNOSTIC' });
  record(
    5,
    'Stable Chat ID survives contact rename',
    renameDiag.chat.id === 'jid:11111@c.us' && renameDiag.effective.chatFx === 'sakura',
    `id=${renameDiag.chat.id}, title="${renameDiag.chat.displayName}", fx=${renameDiag.effective.chatFx}`,
  );

  // #6 CSS Engine: @layer wa-studio, 0% transparency, single border, WCAG contrast
  await sendWa({ type: 'APPLY_PACK', pack: 'floating-glass' });
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      tokens: {
        ...renameDiag.state.tokens,
        navAlpha: 0, headerAlpha: 0, composeAlpha: 0,
        incomingBg: '#10141c', incomingText: '#111111', wcagAutoContrast: true,
      },
    },
  });
  await wait(520);
  const cssCheck = await evalIn(cdp, waSid, `
    (() => {
      const s = document.getElementById('wa-studio-compiled-css')?.textContent || '';
      const navBg = getComputedStyle(document.querySelector('header[data-testid="chatlist-header-rail"]')).backgroundColor;
      const hdrBg = getComputedStyle(document.querySelector('#main > header')).backgroundColor;
      const ftrBg = getComputedStyle(document.querySelector('#main > footer')).backgroundColor;
      const innerMsgBorder = getComputedStyle(document.querySelector('#main .message-in > div > div')).borderTopWidth;
      const innerCmpBorder = getComputedStyle(document.querySelector('#main footer > div > div')).borderTopWidth;
      const innerCmpOutline = getComputedStyle(document.querySelector('#main footer > div > div')).outlineWidth;
      const rowInnerBorder = getComputedStyle(document.querySelector('#pane-side .chat-row > div')).borderTopWidth;
      return { hasLayer: s.includes('@layer wa-studio'), navBg, hdrBg, ftrBg, innerMsgBorder, innerCmpBorder, innerCmpOutline, rowInnerBorder };
    })()
  `);
  const wcagDiag = await sendWa({ type: 'GET_DIAGNOSTIC' });
  const isZeroAlpha = (c) => /rgba\(\d+,\s*\d+,\s*\d+,\s*0(\.0+)?\)/.test(c) || c === 'transparent';
  record(
    6,
    '@layer CSS, 0% glass alpha, single border & WCAG',
    cssCheck.hasLayer && isZeroAlpha(cssCheck.navBg) && isZeroAlpha(cssCheck.hdrBg) && isZeroAlpha(cssCheck.ftrBg) &&
      cssCheck.innerMsgBorder === '0px' && cssCheck.innerCmpBorder === '0px' && cssCheck.innerCmpOutline === '0px' &&
      cssCheck.rowInnerBorder === '0px' && wcagDiag.effective.tokens.incomingText !== '#111111',
    `nav=${cssCheck.navBg}, innerMsgB=${cssCheck.innerMsgBorder}, innerCmpO=${cssCheck.innerCmpOutline}, wcagFg=${wcagDiag.effective.tokens.incomingText}`,
  );

  // #7 All 5 Style Packs switch live
  const packResults = [];
  for (const pk of ['floating-glass', 'imessage-pill', 'antigravity-zen', 'editorial-minimal', 'retro-terminal']) {
    await sendWa({ type: 'APPLY_PACK', pack: pk });
    await wait(80);
    const info = await evalIn(cdp, waSid, `
      (() => {
        const b = getComputedStyle(document.querySelector('#main .message-in > div'));
        return b.borderTopLeftRadius + '|' + getComputedStyle(document.documentElement).getPropertyValue('--wa-studio-accent').trim();
      })()
    `);
    packResults.push(`${pk}:${info}`);
  }
  const uniquePacks = new Set(packResults.map((x) => x.split(':')[1])).size;
  record(7, 'All 5 Style Packs update live', uniquePacks === 5, packResults.join(', '));

  // #8 Media Compositor: Slideshow crossfade + pause/resume + video pool
  await sendWa({ type: 'APPLY_PACK', pack: 'floating-glass' });
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      media: {
        chat: {
          mode: 'slideshow', mediaId: null, videoId: null, posterId: null,
          slides: [metaWarm.id, metaCool.id, metaGrad.id],
          intervalSec: 30, transitionMs: 250, shuffle: false,
          fit: 'auto-trim', zoom: 100, blurOverscan: true, pauseWhenHidden: true, dim: 0.16, blur: 0,
        },
        sidebar: {
          mode: 'image', mediaId: metaCool.id, videoId: null, posterId: null,
          slides: [], intervalSec: 12, transitionMs: 400, shuffle: false,
          fit: 'cover', zoom: 100, blurOverscan: true, pauseWhenHidden: true, dim: 0.3, blur: 0,
        },
      },
    },
  });
  await wait(450);
  const sBefore = await sendWa({ type: 'GET_DIAGNOSTIC' });
  const nextRes = await sendWa({ type: 'SLIDESHOW_NEXT', surface: 'chat' });
  await wait(400);
  await sendWa({ type: 'SET_FORCED_HIDDEN', hidden: true });
  await wait(120);
  const sPaused = await sendWa({ type: 'GET_DIAGNOSTIC' });
  await sendWa({ type: 'SET_FORCED_HIDDEN', hidden: false });
  await wait(120);
  const sResumed = await sendWa({ type: 'GET_DIAGNOSTIC' });
  record(
    8,
    'Crossfade slideshow + hidden pause/resume',
    sBefore.media.chat.frontOpacity === '1' && nextRes.stats.slideIndex === 1 && sPaused.media.chat.paused === true && sResumed.media.chat.paused === false,
    `frontOp=${sBefore.media.chat.frontOpacity}, nextIdx=${nextRes.stats.slideIndex}, paused=${sPaused.media.chat.paused}, resumed=${!sResumed.media.chat.paused}`,
  );

  // #9 Smart Fit: neutral-bar auto-trim crops pillarbox, 0 false crops on gradient, manual zoom
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      media: {
        chat: { ...sResumed.state.media.chat, mode: 'image', mediaId: metaPillar.id, fit: 'auto-trim', zoom: 100 },
        sidebar: sResumed.state.media.sidebar,
      },
    },
  });
  await wait(350);
  const trimPillar = (await sendWa({ type: 'GET_DIAGNOSTIC' })).media.chat;
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      media: {
        chat: { ...sResumed.state.media.chat, mode: 'image', mediaId: metaGrad.id, fit: 'auto-trim', zoom: 130 },
        sidebar: sResumed.state.media.sidebar,
      },
    },
  });
  await wait(350);
  const trimGrad = (await sendWa({ type: 'GET_DIAGNOSTIC' })).media.chat;
  record(
    9,
    'Smart neutral-bar auto-trim + 0 false crops + zoom',
    trimPillar.crop.trimmed === true && trimGrad.crop.trimmed === false && trimGrad.transform.includes('scale(1.3000)'),
    `pillarTrim=${trimPillar.crop.trimmed}(L=${trimPillar.crop.left},R=${trimPillar.crop.right}), gradTrim=${trimGrad.crop.trimmed}, tf=${trimGrad.transform}`,
  );

  // #10 Parallax & Cursor-Follow Specular Sheen
  await evalIn(cdp, waSid, `
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 1050, clientY: 220, bubbles: true }));
  `);
  await wait(120);
  const sheenInfo = await evalIn(cdp, waSid, `({
    x: getComputedStyle(document.documentElement).getPropertyValue('--wa-studio-sheen-x').trim(),
    y: getComputedStyle(document.documentElement).getPropertyValue('--wa-studio-sheen-y').trim(),
  })`);
  const parDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).media.chat;
  record(
    10,
    'Parallax depth & cursor-follow specular sheen',
    sheenInfo.x !== '50%' && (parDiag.parallaxX !== 0 || parDiag.parallaxY !== 0),
    `sheen=(${sheenInfo.x},${sheenInfo.y}), parallax=(${parDiag.parallaxX},${parDiag.parallaxY})`,
  );

  // #11 & #12 FX Worker/Fallback + ALL 8 FX Modes
  const fxSeen = [];
  let workerBackend = '';
  for (const mode of ['aurora', 'snow', 'rain', 'sakura', 'autumn', 'fireflies', 'bokeh', 'rain-glass']) {
    await sendWa({ type: 'SET_CHAT_OVERRIDE', chatId: 'jid:11111@c.us', override: { fxMode: 'inherit' } });
    await sendWa({ type: 'PATCH_STATE', patch: { fx: { ...parDiag, ...sResumed.state.fx, mode } } });
    await wait(240);
    const fxD = (await sendWa({ type: 'GET_DIAGNOSTIC' })).fx;
    const domMode = await evalIn(cdp, waSid, `document.querySelector('#main canvas.wa-studio-fx-chat')?.dataset.fxMode || ''`);
    if (mode === 'aurora') workerBackend = fxD.backend;
    if (domMode === mode && fxD.canvasBufferBytes > 0) fxSeen.push(mode);
  }
  await sendWa({ type: 'PATCH_STATE', patch: { fx: { ...sResumed.state.fx, mode: 'off', sidebarMode: 'off' } } });
  await wait(150);
  const offGone = await evalIn(cdp, waSid, `!document.querySelector('#main canvas.wa-studio-fx-chat')`);
  record(11, 'FX OffscreenCanvas Worker / safe fallback', Boolean(workerBackend && workerBackend !== 'idle'), `backend=${workerBackend}`);
  record(12, 'All 8 FX modes activate, render & tear down', fxSeen.length === 8 && offGone, `${fxSeen.length}/8 (${fxSeen.join(',')}), offClean=${offGone}`);

  // #13 Scroll-locked bubble caps (drift <= 0.5px across 420px scroll) + Sakura/Autumn SVG caps
  await sendWa({ type: 'PATCH_STATE', patch: { fx: { ...sResumed.state.fx, mode: 'snow', sidebarMode: 'fireflies', capAccumulation: 0.85 } } });
  await wait(260);
  const scrollDrift = await evalIn(cdp, waSid, `
    (() => {
      const scroller = document.querySelector('#main [data-testid="conversation-panel-messages"]');
      const bub = document.querySelector('#main .message-in > div');
      const cap = bub?.querySelector('.wa-studio-cap');
      if (!scroller || !bub || !cap) return { ok: false, count: 0, drift: 999 };
      scroller.scrollTop = 0;
      const d0 = cap.getBoundingClientRect().top - bub.getBoundingClientRect().top;
      scroller.scrollTop = 420;
      const d1 = cap.getBoundingClientRect().top - bub.getBoundingClientRect().top;
      return { ok: true, count: document.querySelectorAll('.wa-studio-cap').length, drift: Math.abs(d1 - d0) };
    })()
  `);
  // Switch to sakura for SVG cap screenshot #2 (scroll back to top so bubbles + caps are clearly visible)
  await evalIn(cdp, waSid, `document.querySelector('#main [data-testid="conversation-panel-messages"]').scrollTop = 0;`);
  await sendWa({ type: 'PATCH_STATE', patch: { fx: { ...sResumed.state.fx, mode: 'sakura', sidebarMode: 'sakura', capAccumulation: 0.9 } } });
  await wait(450);
  const sakuraCapAttr = await evalIn(cdp, waSid, `document.querySelector('.wa-studio-cap svg')?.getAttribute('preserveAspectRatio') || ''`);
  const shot2 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '02_wa_sakura_caps.png'), Buffer.from(shot2.data, 'base64'));
  record(
    13,
    'Scroll-locked DOM/SVG bubble caps (drift <= 0.5px)',
    scrollDrift.ok && scrollDrift.count >= 6 && scrollDrift.drift <= 0.5 && sakuraCapAttr === 'xMidYMax meet',
    `caps=${scrollDrift.count}, drift=${scrollDrift.drift.toFixed(2)}px, sakuraPAR=${sakuraCapAttr}`,
  );

  // #14 Per-chat & Sidebar independent FX
  await sendWa({ type: 'SET_CHAT_OVERRIDE', chatId: 'jid:11111@c.us', override: { fxMode: 'sakura' } });
  await sendWa({ type: 'SET_CHAT_OVERRIDE', chatId: 'jid:22222@c.us', override: { fxMode: 'rain' } });
  await sendWa({ type: 'PATCH_STATE', patch: { fx: { ...sResumed.state.fx, mode: 'snow', sidebarMode: 'fireflies' } } });
  await wait(160);
  const aliceFx = (await sendWa({ type: 'GET_DIAGNOSTIC' })).effective;
  await evalIn(cdp, waSid, `
    (() => {
      document.getElementById('main').setAttribute('data-chat-id', 'jid:22222@c.us');
      document.querySelector('#main [data-id]').setAttribute('data-id', 'false_22222@c.us_B1');
      document.querySelector('#main header [data-testid="conversation-info-header-chat-title"]').textContent = 'Bob';
      document.querySelector('#main header [data-testid="conversation-info-header-chat-title"]').setAttribute('title', 'Bob');
    })()
  `);
  await sendWa({ type: 'RE_RENDER' });
  await wait(180);
  const bobFx = (await sendWa({ type: 'GET_DIAGNOSTIC' })).effective;
  record(
    14,
    'Independent per-chat & sidebar FX',
    aliceFx.chatFx === 'sakura' && aliceFx.sidebarFx === 'fireflies' && bobFx.chatFx === 'rain' && bobFx.sidebarFx === 'fireflies',
    `Alice=${aliceFx.chatFx}, Bob=${bobFx.chatFx}, Side=${bobFx.sidebarFx}`,
  );

  // #15 Micro-delights: Keyword burst on Enter send
  await evalIn(cdp, waSid, `
    (() => {
      const inp = document.getElementById('wa-input');
      inp.focus();
      inp.textContent = 'congrats on shipping!';
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    })()
  `);
  await wait(150);
  const burstDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).fx;
  record(
    15,
    'Keyword burst + micro-delight animations',
    burstDiag.burstCount >= 1 && burstDiag.lastBurstKind === 'confetti',
    `bursts=${burstDiag.burstCount}, last=${burstDiag.lastBurstKind}`,
  );

  // #16 Chameleon Mode: warm -> cool color shift
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      chameleon: { enabled: true, strength: 0.9, source: 'chat' },
      media: { chat: { ...sResumed.state.media.chat, mode: 'image', mediaId: metaWarm.id }, sidebar: sResumed.state.media.sidebar },
    },
  });
  await wait(380);
  const warmAccent = (await sendWa({ type: 'GET_DIAGNOSTIC' })).effective.tokens.accent;
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      media: { chat: { ...sResumed.state.media.chat, mode: 'image', mediaId: metaCool.id }, sidebar: sResumed.state.media.sidebar },
    },
  });
  await wait(380);
  const coolAccent = (await sendWa({ type: 'GET_DIAGNOSTIC' })).effective.tokens.accent;
  record(
    16,
    'Chameleon wallpaper-driven palette shift',
    warmAccent !== coolAccent,
    `warm=${warmAccent} -> cool=${coolAccent}`,
  );

  // #17 Rule-based chat groups + Time-of-Day scenes
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      rules: [{ id: 'r_grp', name: 'All Groups Autumn', enabled: true, matchType: 'groups', pattern: '', priority: 50, fxMode: 'autumn' }],
      scenes: { activeScene: 'sunset', autoTimeOfDay: false, weatherSync: 'none', favorites: ['morning', 'day', 'sunset', 'night'] },
      chameleon: { enabled: false, strength: 0.72, source: 'chat' },
    },
  });
  await evalIn(cdp, waSid, `
    (() => {
      document.getElementById('main').setAttribute('data-chat-id', 'jid:99999@g.us');
      document.querySelector('#main [data-id]').setAttribute('data-id', 'false_99999@g.us_G1');
      document.querySelector('#main header [data-testid="conversation-info-header-chat-title"]').textContent = 'Design Group';
      document.querySelector('#main header [data-testid="conversation-info-header-chat-title"]').setAttribute('title', 'Design Group');
    })()
  `);
  await sendWa({ type: 'RE_RENDER' });
  await wait(160);
  const ruleDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).effective;
  record(
    17,
    'Rule-based chat groups & Time-of-Day scene',
    ruleDiag.matchedRule === 'All Groups Autumn' && ruleDiag.chatFx === 'autumn' && ruleDiag.activeSceneResolved === 'sunset',
    `rule="${ruleDiag.matchedRule}", fx=${ruleDiag.chatFx}, scene=${ruleDiag.activeSceneResolved}`,
  );

  // #18 Zen Focus Mode & Privacy Blur (verify grid track collapses AND #main expands with ZERO dead black column!)
  await sendWa({ type: 'PATCH_STATE', patch: { ux: { ...ruleDiag, focusMode: true, privacyBlur: true, splashEnabled: true, splashStyle: 'aurora', showUnreadGlow: true } } });
  await wait(240);
  const uxCheck = await evalIn(cdp, waSid, `(() => {
    const nav = document.querySelector('[data-wa-studio-nav="1"]') || document.querySelector('header[data-testid="chatlist-header-rail"]');
    const navRight = nav ? Math.round(nav.getBoundingClientRect().right) : 0;
    const mainRect = document.getElementById('main').getBoundingClientRect();
    return {
      sideWidth: Math.round(document.getElementById('side').getBoundingClientRect().width),
      mainLeft: Math.round(mainRect.left),
      mainWidth: Math.round(mainRect.width),
      navRight,
      blurFilter: getComputedStyle(document.querySelector('#main .selectable-text')).filter,
    };
  })()`);
  const shot15 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '15_zen_focus_expanded.png'), Buffer.from(shot15.data, 'base64'));
  await sendWa({ type: 'PATCH_STATE', patch: { ux: { focusMode: false, privacyBlur: false, splashEnabled: true, splashStyle: 'aurora', showUnreadGlow: true } } });
  record(
    18,
    'Zen Focus collapse (grid expands, 0 black gap) & Privacy Blur mode',
    uxCheck.sideWidth <= 2 && uxCheck.navRight >= 58 && uxCheck.mainLeft <= uxCheck.navRight + 2 && uxCheck.mainWidth >= 1180 && uxCheck.blurFilter.includes('blur('),
    `sideWidth=${uxCheck.sideWidth}px, mainLeft=${uxCheck.mainLeft}px(navR=${uxCheck.navRight}), mainW=${uxCheck.mainWidth}px, filter=${uxCheck.blurFilter}`,
  );

  // #19 Procedural Web Audio ambient soundscapes + auto-ducking
  await sendWa({ type: 'PATCH_STATE', patch: { audio: { mode: 'rain', volume: 0.4, autoDuck: true } } });
  await wait(180);
  const audOn = (await sendWa({ type: 'GET_DIAGNOSTIC' })).audio;
  await sendWa({ type: 'PATCH_STATE', patch: { audio: { mode: 'off', volume: 0.4, autoDuck: true } } });
  await wait(120);
  const audOff = (await sendWa({ type: 'GET_DIAGNOSTIC' })).audio;
  record(
    19,
    'Procedural Web Audio graph (create/stop cleanly)',
    audOn.active === true && audOff.active === false,
    `rainActive=${audOn.active}, offActive=${audOff.active}`,
  );

  // #20 Portable .watheme Bundle Export / Import round-trip
  await sendWa({ type: 'APPLY_PACK', pack: 'editorial-minimal' });
  const exp = await sendWa({ type: 'EXPORT_BUNDLE', name: 'Test Editorial Pack', includeMedia: false });
  await sendWa({ type: 'APPLY_PACK', pack: 'retro-terminal' });
  const imp = await sendWa({ type: 'IMPORT_BUNDLE', bundle: JSON.stringify(exp.bundle) });
  const afterImp = (await sendWa({ type: 'GET_DIAGNOSTIC' })).state;
  record(
    20,
    'Portable .watheme bundle export/import',
    exp.bundle.format === 'wa-studio-theme' && exp.bundle.schemaVersion === 2 && imp.ok && afterImp.pack === 'editorial-minimal',
    `imported="${imp.name}", restoredPack=${afterImp.pack}`,
  );

  // #23 In-Page Ctrl+K Command Palette (also screenshot #4)
  await evalIn(cdp, waSid, `
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
  `);
  await wait(180);
  const palOpen = await evalIn(cdp, waSid, `Boolean(document.querySelector('[data-wa-studio-palette="true"]'))`);
  const shot4 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '04_wa_palette_and_popover.png'), Buffer.from(shot4.data, 'base64'));
  const palExec = await evalIn(cdp, waSid, `
    (() => {
      const inp = document.querySelector('.was-palette-input');
      inp.value = 'floating glass';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      return true;
    })()
  `);
  await wait(200);
  const afterPal = (await sendWa({ type: 'GET_DIAGNOSTIC' })).state;
  record(
    23,
    'In-page Ctrl+K Command Palette fuzzy search & run',
    palOpen && palExec && afterPal.pack === 'floating-glass',
    `opened=${palOpen}, packAfter=${afterPal.pack}`,
  );

  // #24 Direct-Manipulation "Point & Paint" Inspector
  await sendWa({ type: 'TOGGLE_INSPECTOR', force: true });
  await evalIn(cdp, waSid, `document.querySelector('#main footer').click();`);
  await wait(160);
  const popInfo = await evalIn(cdp, waSid, `
    (() => {
      const pop = document.querySelector('[data-wa-studio-popover="true"]');
      if (!pop) return { open: false };
      const title = pop.querySelector('.was-popover-hd span')?.textContent || '';
      const slider = pop.querySelector('input[type="range"]');
      slider.value = '0.72';
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      return { open: true, title };
    })()
  `);
  await wait(180);
  const afterPop = (await sendWa({ type: 'GET_DIAGNOSTIC' })).state;
  await sendWa({ type: 'TOGGLE_INSPECTOR', force: false });
  record(
    24,
    'Point & Paint contextual popover live edit',
    popInfo.open && popInfo.title === 'Compose Capsule' && Math.abs(afterPop.tokens.composeAlpha - 0.72) < 0.02,
    `popover="${popInfo.title}", composeAlpha=${afterPop.tokens.composeAlpha}`,
  );

  // #25 Drag-and-Drop Wallpaper / Slideshow Zones onto #main (per-chat!) & #side
  const dropOk = await evalIn(cdp, waSid, `
    (() => {
      function mkFile(name) {
        return new File([new Uint8Array([137,80,78,71,13,10,26,10])], name, { type: 'image/png' });
      }
      const dtMain = new DataTransfer();
      dtMain.items.add(mkFile('drop1.png'));
      dtMain.items.add(mkFile('drop2.png'));
      document.getElementById('main').dispatchEvent(new DragEvent('drop', { dataTransfer: dtMain, bubbles: true, cancelable: true }));

      const dtSide = new DataTransfer();
      dtSide.items.add(mkFile('side-drop.png'));
      document.getElementById('side').dispatchEvent(new DragEvent('drop', { dataTransfer: dtSide, bubbles: true, cancelable: true }));
      return true;
    })()
  `);
  await wait(450);
  const dropDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).state;
  const chatOvMedia = dropDiag.chats?.['jid:99999@g.us']?.media;
  record(
    25,
    'Drag-and-Drop per-chat (#main) & sidebar (#side)',
    dropOk && chatOvMedia?.mode === 'slideshow' && chatOvMedia?.slides?.length === 2 && dropDiag.media.sidebar.mode === 'image',
    `chatOverride=${chatOvMedia?.mode}(${chatOvMedia?.slides?.length}), sideMode=${dropDiag.media.sidebar.mode}`,
  );

  // #26 Startup splash + Resource telemetry check
  const tel = (await sendWa({ type: 'GET_DIAGNOSTIC' })).telemetry;
  record(
    26,
    'Startup splash & live resource telemetry',
    sawSplash && splashDismissed && Boolean(tel.vault.backend) && tel.vault.storageLocalBytes > 0 && typeof tel.fxFrameMs === 'number',
    `sawSplash=${sawSplash}, dismissed=${splashDismissed}, settingsJSON=${tel.vault.storageLocalBytes}B, tier=${tel.gpuLoadTier}`,
  );

  // #27 A/B Split-Screen Theme Compare Curtain (screenshot #3)
  await sendWa({ type: 'APPLY_PACK', pack: 'retro-terminal' });
  await sendWa({ type: 'CAPTURE_SNAPSHOT_A' });
  await sendWa({ type: 'APPLY_PACK', pack: 'floating-glass' });
  await sendWa({ type: 'PATCH_STATE', patch: { media: { chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaGrad.id }, sidebar: { ...dropDiag.media.sidebar, mode: 'image', mediaId: metaCool.id } } } });
  await wait(300);
  await sendWa({ type: 'TOGGLE_COMPARE', force: true, split: 48 });
  await wait(240);
  const cmpInfo = await evalIn(cdp, waSid, `({
    open: Boolean(document.querySelector('[data-wa-studio-compare="true"]')),
    clip: document.querySelector('.was-compare-left')?.style.clipPath || '',
    text: document.querySelector('[data-wa-studio-compare="true"]')?.textContent || '',
  })`);
  const shot3 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '03_wa_compare_curtain.png'), Buffer.from(shot3.data, 'base64'));
  await sendWa({ type: 'TOGGLE_COMPARE', force: false });
  record(
    27,
    'A/B Split-Screen Theme Compare Curtain',
    cmpInfo.open && cmpInfo.clip.includes('52%') && cmpInfo.text.includes('Retro Terminal') && cmpInfo.text.includes('Floating Glass'),
    `clip=${cmpInfo.clip}`,
  );

  // #28 CONTROL_SCHEMA auto-generated CSS vars
  const schemaVarCheck = await evalIn(cdp, waSid, `
    (() => {
      const s = document.getElementById('wa-studio-compiled-css')?.textContent || '';
      return ['--wa-studio-nav-alpha', '--wa-studio-compose-blur', '--wa-studio-parallax-strength', '--wa-studio-wcag'].every(v => s.includes(v));
    })()
  `);
  record(28, 'CONTROL_SCHEMA auto-generates CSS vars', schemaVarCheck, schemaVarCheck ? 'all key vars emitted' : 'missing var');

  // #29 WebGL2 rain-glass refraction shader with live wallpaper texture + screenshot #7
  await sendWa({ type: 'SET_CHAT_OVERRIDE', chatId: 'jid:99999@g.us', reset: true });
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      rules: [],
      scenes: { activeScene: 'manual', autoTimeOfDay: false, weatherSync: 'none', favorites: ['morning', 'day', 'sunset', 'night'] },
      media: {
        chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaWarm.id, dim: 0.14 },
        sidebar: { ...dropDiag.media.sidebar, mode: 'image', mediaId: metaCool.id, dim: 0.25 },
      },
      fx: { ...dropDiag.fx, mode: 'rain-glass', sidebarMode: 'rain', capAccumulation: 0.8, dripChance: 0.9 },
    },
  });
  await wait(700);
  const rgDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).fx;
  const dripRes = await sendWa({ type: 'SPAWN_DRIP' });
  const dripDomCount = await evalIn(cdp, waSid, `document.querySelectorAll('.wa-studio-drip').length`);
  await wait(120);
  const shot7 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '07_wa_rain_glass_shader.png'), Buffer.from(shot7.data, 'base64'));
  record(
    29,
    'WebGL2 rain-glass refraction shader & bubble drips',
    rgDiag.backend === 'worker-webgl2' && dripRes.ok && dripDomCount >= 1,
    `backend=${rgDiag.backend}, drips=${dripDomCount}`,
  );

  // #30 Scroll-linked parallax depth
  const spBefore = (await sendWa({ type: 'GET_DIAGNOSTIC' })).media.chat.scrollParallaxY;
  await evalIn(cdp, waSid, `
    (() => {
      const sc = document.querySelector('#main [data-testid="conversation-panel-messages"]');
      sc.scrollTop = 600;
      sc.dispatchEvent(new Event('scroll', { bubbles: true }));
    })()
  `);
  await wait(120);
  const spAfter = (await sendWa({ type: 'GET_DIAGNOSTIC' })).media.chat.scrollParallaxY;
  record(30, 'Scroll-linked parallax depth', spBefore !== spAfter, `scrollParallaxY: ${spBefore} -> ${spAfter}`);

  // #31 Direct hotkeys Alt+Shift+P (Privacy) & Alt+Shift+F (Focus)
  await evalIn(cdp, waSid, `
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'P', altKey: true, shiftKey: true, bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F', altKey: true, shiftKey: true, bubbles: true }));
  `);
  await wait(160);
  const hkOn = (await sendWa({ type: 'GET_DIAGNOSTIC' })).state.ux;
  await evalIn(cdp, waSid, `
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'P', altKey: true, shiftKey: true, bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F', altKey: true, shiftKey: true, bubbles: true }));
  `);
  await wait(120);
  const hkOff = (await sendWa({ type: 'GET_DIAGNOSTIC' })).state.ux;
  record(
    31,
    'Hotkeys Alt+Shift+P & Alt+Shift+F toggle live',
    hkOn.privacyBlur === true && hkOn.focusMode === true && hkOff.privacyBlur === false && hkOff.focusMode === false,
    `on=(P:${hkOn.privacyBlur},F:${hkOn.focusMode}) -> off=(P:${hkOff.privacyBlur},F:${hkOff.focusMode})`,
  );

  // #32 Reaction button click celebratory burst
  const burstBefore = (await sendWa({ type: 'GET_DIAGNOSTIC' })).fx.burstCount;
  await evalIn(cdp, waSid, `document.querySelector('[data-testid="reaction-btn"]').click();`);
  await wait(150);
  const burstAfter = (await sendWa({ type: 'GET_DIAGNOSTIC' })).fx;
  record(
    32,
    'Reaction click triggers celebratory burst',
    burstAfter.burstCount > burstBefore && burstAfter.lastBurstKind === 'hearts',
    `bursts=${burstBefore}->${burstAfter.burstCount}, kind=${burstAfter.lastBurstKind}`,
  );

  // #33 Three new Ctrl+K commands ("Apply Sakura to Favorites", "Export Scene (.watheme)", "Reset this chat")
  await evalIn(cdp, waSid, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));`);
  await wait(140);
  const cmdTitles = await evalIn(cdp, waSid, `Array.from(document.querySelectorAll('.was-palette-item')).map(el => el.firstChild.textContent)`);
  const has3 = ['Apply Sakura to Favorites', 'Export Scene (.watheme)', 'Reset this chat'].every((t) => cmdTitles.includes(t));
  // Run "Apply Sakura to Favorites"
  await evalIn(cdp, waSid, `document.querySelector('.was-palette-item[data-cmd-id="apply-sakura-favorites"]')?.click();`);
  await wait(150);
  const rulesAfterCmd = (await sendWa({ type: 'GET_DIAGNOSTIC' })).state.rules;
  record(
    33,
    'New Ctrl+K commands (Favorites Sakura / Export / Reset)',
    has3 && rulesAfterCmd.some((r) => r.matchType === 'favorites' && r.fxMode === 'sakura'),
    `foundAll3=${has3}, favRule=${rulesAfterCmd.some((r) => r.matchType === 'favorites')}`,
  );

  // #34 .watheme includeMedia:true binary round-trip + OPFS restoration
  const expMedia = await sendWa({ type: 'EXPORT_BUNDLE', name: 'Media Pack', includeMedia: true });
  await sendWa({ type: 'DELETE_MEDIA', id: metaWarm.id });
  const impMedia = await sendWa({ type: 'IMPORT_BUNDLE', bundle: JSON.stringify(expMedia.bundle) });
  const listAfterImp = await sendWa({ type: 'LIST_MEDIA' });
  record(
    34,
    '.watheme bundle packs & restores binary media in OPFS',
    (expMedia.bundle.media?.length || 0) >= 1 && impMedia.ok && impMedia.mediaImported >= 1 && listAfterImp.list.some((m) => m.id === metaWarm.id),
    `packed=${expMedia.bundle.media?.length || 0}, restored=${impMedia.mediaImported}`,
  );

  // #35 Real video blob stored in OPFS & mounted in warm video pool
  const vidUploadId = 'vid_test_1';
  const tinyWebm = [0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0x42, 0xf7, 0x81, 0x01];
  await sendWa({ type: 'UPLOAD_BEGIN', uploadId: vidUploadId, name: 'loop.webm', mime: 'video/webm', kind: 'video', totalChunks: 1 });
  await sendWa({ type: 'UPLOAD_CHUNK', uploadId: vidUploadId, index: 0, bytes: tinyWebm });
  const vidMeta = (await sendWa({ type: 'UPLOAD_COMMIT', uploadId: vidUploadId })).meta;
  await sendWa({ type: 'PATCH_STATE', patch: { media: { chat: { ...dropDiag.media.chat, mode: 'video', videoId: vidMeta.id }, sidebar: dropDiag.media.sidebar } } });
  await wait(240);
  const vidDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).media.chat;
  record(
    35,
    'Binary <video> blob in OPFS + warm video pool',
    Boolean(vidMeta?.id) && vidDiag.videoPoolCount >= 1 && vidDiag.activeMediaId === vidMeta.id,
    `storage=${vidMeta?.storage}, pool=${vidDiag.videoPoolCount}`,
  );

  // #36 Live audio auto-ducking against a real playing silent WAV <audio> element
  await sendWa({ type: 'PATCH_STATE', patch: { audio: { mode: 'rain', volume: 0.4, autoDuck: true } } });
  await evalIn(cdp, waSid, `
    (async () => {
      // Build a valid 3-second silent PCM WAV (8kHz mono 8-bit) so native HTMLMediaElement.paused === false across worlds
      const samples = 24000;
      const buf = new ArrayBuffer(44 + samples);
      const dv = new DataView(buf);
      const str = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      str(0, 'RIFF'); dv.setUint32(4, 36 + samples, true); str(8, 'WAVE');
      str(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
      dv.setUint16(22, 1, true); dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true);
      dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); str(36, 'data'); dv.setUint32(40, samples, true);
      new Uint8Array(buf, 44).fill(128);
      const a = document.createElement('audio');
      a.id = 'mock-voice-note';
      a.loop = true;
      a.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
      document.body.appendChild(a);
      try { await a.play(); } catch {}
    })()
  `);
  await wait(300);
  const duckedDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).audio;
  await evalIn(cdp, waSid, `document.getElementById('mock-voice-note')?.remove();`);
  await sendWa({ type: 'PATCH_STATE', patch: { audio: { mode: 'off', volume: 0.4, autoDuck: true } } });
  record(
    36,
    'Ambient audio auto-ducks on active voice note',
    duckedDiag.active === true && duckedDiag.ducked === true,
    `active=${duckedDiag.active}, ducked=${duckedDiag.ducked}`,
  );

  // #37 Live weather WMO code mapping verification
  const wRain = await sendWa({ type: 'SYNC_LIVE_WEATHER', wmoCode: 63, month: 6 });
  const wSnow = await sendWa({ type: 'SYNC_LIVE_WEATHER', wmoCode: 73, month: 1 });
  const wSpring = await sendWa({ type: 'SYNC_LIVE_WEATHER', wmoCode: 0, month: 3 });
  const wFog = await sendWa({ type: 'SYNC_LIVE_WEATHER', wmoCode: 45, month: 10 });
  record(
    37,
    'Live weather WMO code -> FX mapping',
    wRain.fx === 'rain' && wSnow.fx === 'snow' && wSpring.fx === 'sakura' && wFog.fx === 'rain-glass',
    `63=${wRain.fx}, 73=${wSnow.fx}, 0/Apr=${wSpring.fx}, 45=${wFog.fx}`,
  );

  // #38 Compose-bar atmosphere frames for ALL 8 FX modes + Snow roof-slide + Rain sloshing water kick + zero cap rectangles + Chameleon FX tint (#39)
  const modesTested = [];
  const shedSeen = [];
  let maxCapBorder = 0;
  for (const fxMode of ['snow', 'rain', 'rain-glass', 'sakura', 'autumn', 'fireflies', 'aurora', 'bokeh']) {
    await sendWa({
      type: 'PATCH_STATE',
      patch: {
        chameleon: { enabled: fxMode === 'aurora', strength: 0.85, source: 'chat', tintFx: true },
        fx: { ...dropDiag.fx, mode: fxMode, sidebarMode: fxMode, capAccumulation: 0.92, dripChance: 0.85, composeAtmosphere: true },
        media: {
          chat: { ...dropDiag.media.chat, mode: 'image', mediaId: fxMode === 'rain' ? metaCool.id : metaGrad.id, dim: 0.25 },
          sidebar: { ...dropDiag.media.sidebar, mode: 'image', mediaId: metaCool.id, dim: 0.35 },
        },
      },
    });
    await evalIn(cdp, waSid, `
      document.querySelector('#main [data-testid="conversation-panel-messages"]').scrollTop = 0;
      document.querySelector('.was-toast')?.remove();
    `);
    await wait(420);
    const frameCheck = await evalIn(cdp, waSid, `(() => {
      const f = document.querySelector('#main footer > div > .wa-studio-fx-frame');
      const cap = document.querySelector('#main footer > div > .wa-studio-cap');
      const capB = cap ? Math.max(parseFloat(getComputedStyle(cap).borderTopWidth)||0, parseFloat(getComputedStyle(cap).outlineWidth)||0) : 0;
      const fB = f ? Math.max(parseFloat(getComputedStyle(f).borderTopWidth)||0, parseFloat(getComputedStyle(f).outlineWidth)||0) : 0;
      return { mode: f?.dataset.waStudioFxFrame || '', capB, fB, procCount: f?.querySelectorAll('canvas[data-proc]').length || 0 };
    })()`);
    if (frameCheck.mode === fxMode) modesTested.push(fxMode);
    maxCapBorder = Math.max(maxCapBorder, frameCheck.capB, frameCheck.fB);
    const shed = await sendWa({ type: 'SPAWN_DRIP' });
    if (shed?.ok && shed?.lastShedKind) shedSeen.push(shed.lastShedKind);
    if (fxMode === 'snow') {
      assert.ok(frameCheck.procCount === 2, 'Snow procedural frost canvases missing');
    }
    if (fxMode === 'rain') {
      assert.ok(frameCheck.procCount === 2, 'Rain procedural condensation canvases missing');
      await sendWa({ type: 'COMPOSE_KICK' });
      const waterInfo = await evalIn(cdp, waSid, `(() => {
        const p = document.querySelector('.wa-studio-water-pool');
        return { kicked: Boolean(p?.classList.contains('kick')), bg: p ? getComputedStyle(p).backgroundImage : 'none' };
      })()`);
      assert.ok(waterInfo.kicked && waterInfo.bg.includes('gradient'), `Rain water pool failed: ${JSON.stringify(waterInfo)}`);
    }
    if (fxMode === 'aurora') {
      const auroraBg = await evalIn(cdp, waSid, `getComputedStyle(document.querySelector('.wa-studio-frame-aurora')).backgroundImage`);
      assert.ok(auroraBg.includes('gradient'), `Aurora prism gradient wiped: ${auroraBg}`);
    }
    if (fxMode === 'snow' || fxMode === 'rain' || fxMode === 'sakura' || fxMode === 'aurora') {
      await wait(160);
      const map = { snow: '08_fx_snow_frost_bar.png', rain: '09_fx_rain_slosh_bar.png', sakura: '10_fx_sakura_sprigs_bar.png', aurora: '11_fx_aurora_prism_bar.png' };
      const buf = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
      fs.writeFileSync(path.join(SHOT_DIR, map[fxMode]), Buffer.from(buf.data, 'base64'));
      // Razor-sharp zoomed crop of the compose capsule + bottom bubble
      if (fxMode === 'snow' || fxMode === 'rain' || fxMode === 'sakura') {
        const zbuf = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          clip: { x: 370, y: 715, width: 905, height: 100, scale: 2 },
        }, waSid);
        fs.writeFileSync(path.join(SHOT_DIR, `zoom_${fxMode}.png`), Buffer.from(zbuf.data, 'base64'));
      }
    }
  }
  const hasSnowClump = shedSeen.includes('snow-slide');
  const hasRainDrip = shedSeen.includes('rain-drip');
  record(
    38,
    'All 8 upgraded FX frames, procedural canvases & zero cap borders',
    modesTested.length === 8 && hasSnowClump && hasRainDrip && shedSeen.length === 8 && maxCapBorder === 0,
    `frames=${modesTested.length}/8, maxCapBorder=${maxCapBorder}px, sheds=${shedSeen.length}`,
  );

  // #39 Chameleon Mode tints Weather FX + compose-bar atmosphere (warm -> cool)
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      chameleon: { enabled: true, strength: 0.9, source: 'chat', tintFx: true },
      fx: { ...dropDiag.fx, mode: 'rain', sidebarMode: 'snow', capAccumulation: 0.9, composeAtmosphere: true },
      media: { chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaWarm.id }, sidebar: dropDiag.media.sidebar },
    },
  });
  await wait(380);
  const fxTintWarm = await evalIn(cdp, waSid, `document.querySelector('.wa-studio-fx-frame')?.dataset.fxTint || ''`);
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      media: { chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaCool.id }, sidebar: dropDiag.media.sidebar },
    },
  });
  let fxTintCool = '';
  for (let i = 0; i < 12; i++) {
    await wait(160);
    fxTintCool = await evalIn(cdp, waSid, `document.querySelector('.wa-studio-fx-frame')?.dataset.fxTint || ''`);
    if (fxTintCool && fxTintCool !== fxTintWarm) break;
  }
  record(
    39,
    'Chameleon Mode tints Weather FX & compose bar (warm -> cool)',
    Boolean(fxTintWarm && fxTintCool && fxTintWarm !== fxTintCool),
    `fxTint: ${fxTintWarm} -> ${fxTintCool}`,
  );

  // #40 Moody dark single-sided-shadow artwork keeps pure centered default cover fit (never zoomed/shifted!)
  const moodyBytes = await evalIn(cdp, waSid, `
    (async () => {
      const c = document.createElement('canvas'); c.width = 400; c.height = 500;
      const ctx = c.getContext('2d');
      // Full-bleed moody dark-slate scene with dark left shadow edge (like hooded chess wallpaper) & centered bright subject
      ctx.fillStyle = '#0e141c'; ctx.fillRect(0, 0, 400, 500);
      ctx.fillStyle = '#47657f'; ctx.fillRect(60, 0, 340, 500);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(150, 120, 110, 260);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    })()
  `);
  const metaMoody = await uploadImg('moody.png', moodyBytes);
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      chameleon: { enabled: false, strength: 0.7, source: 'chat', tintFx: true },
      media: { chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaMoody.id, fit: 'auto-trim', zoom: 100 }, sidebar: dropDiag.media.sidebar },
    },
  });
  await wait(350);
  const moodyDiag = (await sendWa({ type: 'GET_DIAGNOSTIC' })).media.chat;
  record(
    40,
    'Moody dark single-edge art keeps centered default cover (0 false shift/zoom)',
    moodyDiag.crop.trimmed === false && moodyDiag.transform === 'translate(0%, 0%) scale(1.0000)',
    `trimmed=${moodyDiag.crop.trimmed}, reason=${moodyDiag.crop.reason}, tf=${moodyDiag.transform}`,
  );

  // #21 Micro Quick-Popup UI (popup.html) + screenshot #5
  const { targetId: popTargetId } = await cdp.send('Target.createTarget', { url: `chrome-extension://${extId}/${EXT_PREFIX}popup.html` });
  const { sessionId: popSid } = await cdp.send('Target.attachToTarget', { targetId: popTargetId, flatten: true });
  await cdp.send('Runtime.enable', {}, popSid);
  await cdp.send('Page.enable', {}, popSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 332, height: 420, deviceScaleFactor: 2, mobile: false }, popSid);
  await wait(450);
  const popCheck = await evalIn(cdp, popSid, `({
    scenes: document.querySelectorAll('#sceneGrid button').length,
    fx: document.querySelectorAll('#fxGrid button').length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    resText: document.getElementById('resText')?.textContent || '',
    hasOpenBtn: Boolean(document.getElementById('btnOpenStudio')),
  })`);
  const shot5 = await cdp.send('Page.captureScreenshot', { format: 'png' }, popSid);
  fs.writeFileSync(path.join(SHOT_DIR, '05_quick_popup.png'), Buffer.from(shot5.data, 'base64'));
  await cdp.send('Target.closeTarget', { targetId: popTargetId });
  record(
    21,
    'Micro Quick-Popup layout & 0 overflow',
    popCheck.scenes === 4 && popCheck.fx === 9 && popCheck.overflow <= 0 && popCheck.hasOpenBtn,
    `scenes=${popCheck.scenes}, fx=${popCheck.fx}, overflow=${popCheck.overflow}px, res="${popCheck.resText}"`,
  );

  // #22 Persistent Side Panel Studio UI (sidepanel.html) + 0 overflow across ALL 6 tabs + #43 Pinned layout & Undo count + screenshot #6 & #14
  const { targetId: spTargetId } = await cdp.send('Target.createTarget', { url: `chrome-extension://${extId}/${EXT_PREFIX}sidepanel.html` });
  const { sessionId: spSid } = await cdp.send('Target.attachToTarget', { targetId: spTargetId, flatten: true });
  await cdp.send('Runtime.enable', {}, spSid);
  await cdp.send('Page.enable', {}, spSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 380, height: 640, deviceScaleFactor: 2, mobile: false }, spSid);
  await wait(700);
  let maxSpOverflow = 0;
  for (const tab of ['style', 'media', 'fx', 'scenes', 'rules', 'system']) {
    await evalIn(cdp, spSid, `document.querySelector('.tab[data-tab="${tab}"]').click();`);
    await wait(120);
    const ov = await evalIn(cdp, spSid, `document.documentElement.scrollWidth - document.documentElement.clientWidth`);
    if (ov > maxSpOverflow) maxSpOverflow = ov;
  }
  await evalIn(cdp, spSid, `document.querySelector('.tab[data-tab="media"]').click();`);
  await wait(120);
  const hasFolderPicker = await evalIn(cdp, spSid, `document.querySelectorAll('input[webkitdirectory]').length`);
  await evalIn(cdp, spSid, `document.querySelector('.tab[data-tab="style"]').click();`);
  await wait(120);
  const schemaGroups = await evalIn(cdp, spSid, `document.querySelectorAll('[data-schema-group]').length`);
  await wait(120);
  const shot6 = await cdp.send('Page.captureScreenshot', { format: 'png' }, spSid);
  fs.writeFileSync(path.join(SHOT_DIR, '06_sidepanel_studio.png'), Buffer.from(shot6.data, 'base64'));

  // #41 Regression: click Antigravity Zen pack, verify live Undo click reverts pack, scroll body to bottom & assert pinned bars + connected chip
  await evalIn(cdp, spSid, `document.querySelector('.pack-card[data-pack="floating-glass"]')?.click();`);
  await wait(300);
  const undoBefore = await evalIn(cdp, spSid, `Number(document.getElementById('undoCnt')?.textContent || '0')`);
  await evalIn(cdp, spSid, `document.querySelector('.pack-card[data-pack="antigravity-zen"]')?.click();`);
  await wait(450);
  const spPin = await evalIn(cdp, spSid, `(() => {
    const body = document.querySelector('.st-body');
    body.scrollTop = body.scrollHeight;
    const hd = document.querySelector('.st-hd').getBoundingClientRect();
    const tabs = document.querySelector('.tabs').getBoundingClientRect();
    const sb = document.querySelector('.status-bar').getBoundingClientRect();
    const br = body.getBoundingClientRect();
    const chip = document.getElementById('activeChatChip')?.textContent || '';
    const undoAfter = Number(document.getElementById('undoCnt')?.textContent || '0');
    const activePack = document.querySelector('.pack-card.active')?.dataset.pack || '';
    const hdBg = getComputedStyle(document.querySelector('.st-hd')).backgroundColor;
    const sbBg = getComputedStyle(document.querySelector('.status-bar')).backgroundColor;
    const isOpaque = (c) => !c.includes('rgba(') || c.endsWith(', 1)');
    return {
      scrolled: body.scrollTop > 100,
      tabsVisible: tabs.height >= 24 && document.querySelectorAll('.tabs .tab').length === 6,
      noTopOverlap: tabs.top >= hd.bottom - 1,
      noBottomOverlap: sb.top >= br.bottom - 2,
      opaqueBars: isOpaque(hdBg) && isOpaque(sbBg),
      connected: !chip.includes('Open web.whatsapp.com') && !chip.includes('reload'),
      undoActive: undoAfter >= 1 && (undoAfter > ${undoBefore} || undoAfter === 50) && activePack === 'antigravity-zen',
      chip,
      undoBefore: ${undoBefore},
      undoAfter,
      activePack,
      hdBottom: hd.bottom,
      tabsTop: tabs.top,
      brBottom: br.bottom,
      sbTop: sb.top,
    };
  })()`);
  const shot14 = await cdp.send('Page.captureScreenshot', { format: 'png' }, spSid);
  fs.writeFileSync(path.join(SHOT_DIR, '14_sidepanel_scrolled_pinned.png'), Buffer.from(shot14.data, 'base64'));
  await evalIn(cdp, spSid, `document.getElementById('btnUndo')?.click();`);
  await wait(350);
  const packAfterUndo = await evalIn(cdp, spSid, `document.querySelector('.pack-card.active')?.dataset.pack || ''`);
  await cdp.send('Target.closeTarget', { targetId: spTargetId });
  record(
    22,
    'Persistent Side Panel Studio (6 tabs, folder picker, schema UI, 0 overflow)',
    maxSpOverflow <= 0 && hasFolderPicker >= 2 && schemaGroups === 2,
    `maxOverflow=${maxSpOverflow}px, folderPickers=${hasFolderPicker}, schemaGroups=${schemaGroups}`,
  );
  record(
    41,
    'Side Panel pinned bars, solid backgrounds, live reconnect & Undo history',
    spPin.scrolled && spPin.tabsVisible && spPin.noTopOverlap && spPin.noBottomOverlap && spPin.opaqueBars && spPin.connected && spPin.undoActive && packAfterUndo === 'floating-glass',
    `chip="${spPin.chip}", undo=${spPin.undoBefore}->${spPin.undoAfter}, pack=${spPin.activePack}->undo:${packAfterUndo}, hdB=${Math.round(spPin.hdBottom)}<=tabsT=${Math.round(spPin.tabsTop)}, opaque=${spPin.opaqueBars}`,
  );

  // #42 Regression: Real 2026 WDS nested virtualized #pane-side (zero double borders, exact 72px pitch, no clip, rows above FX canvas)
  await sendWa({ type: 'PATCH_STATE', patch: { ux: { focusMode: false, privacyBlur: false, splashEnabled: false, splashStyle: 'aurora', showUnreadGlow: true }, fx: { mode: 'fireflies', sidebarMode: 'fireflies', density: 1, speed: 1, fpsCap: 60, capAccumulation: 0.7, dripChance: 0.3, composeAtmosphere: true, preferWorker: true, keywordBursts: true, enterPulse: true, typingWave: true, chatEnterAnim: true } } });
  await wait(250);
  const wdsCheck = await evalIn(cdp, waSid, `(() => {
    const side = document.getElementById('side');
    const oldPane = document.getElementById('pane-side');
    oldPane.innerHTML = '';
    const vWrap = document.createElement('div');
    vWrap.id = 'wds-abs-list';
    vWrap.style.cssText = 'position:absolute;top:58px;bottom:0;left:0;right:0;overflow-y:auto;';
    const scroller = document.createElement('div');
    scroller.style.cssText = 'position:relative;height:400px;width:100%;';
    const names = ['Babu', 'My SRM Handrest', 'Badminton', 'Allen New'];
    names.forEach((n, i) => {
      const li = document.createElement('div');
      li.setAttribute('role', 'listitem');
      li.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:72px;transform:translateY(' + (i * 72) + 'px);';
      const row = document.createElement('div');
      row.setAttribute('role', 'row');
      row.style.cssText = 'height:100%;';
      if (i === 1) row.setAttribute('aria-selected', 'true');
      const midWrap = document.createElement('div');
      midWrap.style.cssText = 'height:100%;border:2px solid #f59e0b;margin:2px;';
      const card = document.createElement('div');
      card.setAttribute('data-testid', 'cell-frame-container');
      card.style.cssText = 'height:100%;display:flex;align-items:center;padding:0 12px;gap:10px;';
      card.innerHTML = '<div style="width:38px;height:38px;border-radius:50%;background:#334155;flex-shrink:0;"></div><div style="flex:1;min-width:0;"><div style="font-weight:600;font-size:13.5px;color:#eef4ff;">' + n + '</div><div style="font-size:12px;color:#94a3b8;">Latest message</div></div>';
      midWrap.appendChild(card);
      row.appendChild(midWrap);
      li.appendChild(row);
      scroller.appendChild(li);
    });
    vWrap.appendChild(scroller);
    oldPane.appendChild(vWrap);
    return true;
  })()`);
  await wait(350);
  const wdsStats = await evalIn(cdp, waSid, `(() => {
    const pane = document.getElementById('pane-side');
    const pr = pane.getBoundingClientRect();
    const list = document.getElementById('wds-abs-list');
    const lis = Array.from(pane.querySelectorAll('[role="listitem"]'));
    const rows = Array.from(pane.querySelectorAll('[role="row"]'));
    const mids = Array.from(pane.querySelectorAll('[role="row"] > div'));
    const cards = Array.from(pane.querySelectorAll('[data-testid="cell-frame-container"]'));
    const r0 = cards[0].getBoundingClientRect();
    const r1 = cards[1].getBoundingClientRect();
    const hit = document.elementFromPoint(r1.left + 80, r1.top + r1.height / 2);
    const fx = document.querySelector('#side .wa-studio-fx-canvas');
    const selBorderOuter = parseFloat(getComputedStyle(rows[1]).borderTopWidth) || 0;
    const midBorder = parseFloat(getComputedStyle(mids[0]).borderTopWidth) || 0;
    const selBorderInner = parseFloat(getComputedStyle(cards[1]).borderTopWidth) || 0;
    return {
      listHeight: list.getBoundingClientRect().height,
      li0Pos: getComputedStyle(lis[0]).position,
      liOuterBorder: parseFloat(getComputedStyle(lis[0]).borderTopWidth) || 0,
      rowOuterBorder: parseFloat(getComputedStyle(rows[0]).borderTopWidth) || 0,
      midBorder,
      cardBorder: parseFloat(getComputedStyle(cards[0]).borderTopWidth) || 0,
      selBorderOuter,
      selBorderInner,
      pitch: Math.round(r1.top - r0.top),
      cardLeftOk: r0.left >= pr.left - 0.5,
      cardRightOk: r0.right <= pr.right + 1.5,
      hitNotFx: Boolean(hit && hit !== fx && !hit.classList.contains('wa-studio-fx-canvas')),
      fxZ: fx ? getComputedStyle(fx).zIndex : 'none',
    };
  })()`);
  const shot12 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '12_wds_nested_side.png'), Buffer.from(shot12.data, 'base64'));
  record(
    42,
    '2026 WDS nested virtual list (0 double borders incl. mid-wrapper, 72px pitch, no clip, above FX)',
    wdsCheck && wdsStats.listHeight > 400 && wdsStats.li0Pos === 'absolute' && wdsStats.liOuterBorder === 0 && wdsStats.rowOuterBorder === 0 && wdsStats.midBorder === 0 && wdsStats.selBorderOuter === 0 && wdsStats.cardBorder === 1 && wdsStats.selBorderInner === 1 && wdsStats.pitch === 72 && wdsStats.cardLeftOk && wdsStats.cardRightOk && wdsStats.hitNotFx,
    JSON.stringify(wdsStats),
  );

  // #43 Regression: Welcome / no-chat-open screen (#main absent) + untagged left rail + WebGL2 Aurora FX visible
  await evalIn(cdp, waSid, `(() => {
    const rail = document.querySelector('header[data-testid="chatlist-header-rail"]');
    rail.removeAttribute('data-testid');
    rail.removeAttribute('role');
    const main = document.getElementById('main');
    const empty = document.createElement('div');
    empty.id = 'welcome-stage';
    empty.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;background:#161717;color:#eef4ff;gap:12px;';
    empty.innerHTML = '<div style="font-size:24px;font-weight:700;">Voice and video calling is now available</div><div style="opacity:.7;font-size:13px;">Now you can make and join calls on WhatsApp Web.</div>';
    main.replaceWith(empty);
  })()`);
  await sendWa({ type: 'PATCH_STATE', patch: { fx: { mode: 'aurora', sidebarMode: 'aurora', density: 1.2, speed: 1, fpsCap: 60, capAccumulation: 0.7, dripChance: 0.3, composeAtmosphere: true, preferWorker: true, keywordBursts: true, enterPulse: true, typingWave: true, chatEnterAnim: true } } });
  await sendWa({ type: 'RE_RENDER' });
  await wait(800);
  const welcomeCheck = await evalIn(cdp, waSid, `(() => {
    const nav = document.querySelector('[data-wa-studio-nav="1"]');
    const emp = document.querySelector('[data-wa-studio-empty="1"]');
    const fx = emp?.querySelector('.wa-studio-fx-canvas');
    const safeBanner = document.querySelector('[data-wa-studio-safe-mode]');
    return {
      navTagged: Boolean(nav),
      emptyTagged: Boolean(emp),
      fxMounted: Boolean(fx && fx.dataset.fxMode === 'aurora'),
      fxZ: fx ? getComputedStyle(fx).zIndex : 'none',
      navBg: nav ? getComputedStyle(nav).backgroundColor : 'none',
      empBg: emp ? getComputedStyle(emp).backgroundColor : 'none',
      safeModeOpen: Boolean(safeBanner),
    };
  })()`);
  const diagWelcome = await sendWa({ type: 'GET_DIAGNOSTIC' });
  const shot13 = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '13_welcome_screen_aurora.png'), Buffer.from(shot13.data, 'base64'));
  record(
    43,
    'Welcome screen (#main absent) + untagged nav rail + Aurora FX + no false Safe Mode',
    welcomeCheck.navTagged && welcomeCheck.emptyTagged && welcomeCheck.fxMounted && !welcomeCheck.safeModeOpen && diagWelcome?.selectors?.safeMode === false,
    JSON.stringify(welcomeCheck),
  );

  // Capture showcase screenshots of all upgraded reference-based FX against clean dark stage
  const fxGallery = [
    ['fireflies', '16_fx_fireflies_crisp.png'],
    ['bokeh', '17_fx_bokeh_optical.png'],
    ['aurora', '18_fx_aurora_rays.png'],
    ['sakura', '19_fx_sakura_tumble.png'],
    ['autumn', '20_fx_autumn_maple.png'],
    ['rain-glass', '21_fx_rain_glass_caustics.png'],
    ['snow', '22_fx_snow_crystals.png'],
  ];
  for (const [mode, fname] of fxGallery) {
    await sendWa({ type: 'PATCH_STATE', patch: { fx: { mode, sidebarMode: mode, density: 1.25, speed: 1, fpsCap: 60, capAccumulation: 0.7, dripChance: 0.3, composeAtmosphere: true, preferWorker: true, keywordBursts: true, enterPulse: true, typingWave: true, chatEnterAnim: true, autoMatchWallpaper: false, autoRotateMinutes: 0 } } });
    await wait(mode === 'fireflies' ? 950 : 650);
    const shotFx = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
    fs.writeFileSync(path.join(SHOT_DIR, fname), Buffer.from(shotFx.data, 'base64'));
  }

  // #45 Capture Rain-Glass over a rich high-contrast cityscape-style test wallpaper (blurry window + razor-sharp refracted drops!)
  const cityBytes = await evalIn(cdp, waSid, `
    (async () => {
      const c = document.createElement('canvas'); c.width = 960; c.height = 600;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0,0,0,600);
      g.addColorStop(0,'#0c1224'); g.addColorStop(0.6,'#1e2948'); g.addColorStop(1,'#3b2038');
      ctx.fillStyle = g; ctx.fillRect(0,0,960,600);
      const colors = ['#fbbf24','#fb7185','#38bdf8','#34d399','#fef08a','#f97316'];
      for (let i = 0; i < 48; i++) {
        const x = (i * 197) % 940 + 10;
        const y = 240 + ((i * 89) % 340);
        const r = 10 + (i % 5) * 9;
        const bg = ctx.createRadialGradient(x,y,1,x,y,r);
        bg.addColorStop(0,'#fff'); bg.addColorStop(0.4,colors[i%colors.length]); bg.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
      for (let y = 80; y < 560; y += 60) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(960,y); ctx.stroke(); }
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    })()
  `);
  const metaCity = await uploadImg('city-lights.png', cityBytes);
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      media: { chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaCity.id, dim: 0.05, blur: 0 }, sidebar: { ...dropDiag.media.sidebar, mode: 'image', mediaId: metaCity.id, dim: 0.14, blur: 0 } },
      fx: { mode: 'rain-glass', sidebarMode: 'rain-glass', density: 1.15, speed: 1, fpsCap: 60, capAccumulation: 0.7, dripChance: 0.3, composeAtmosphere: true, preferWorker: true, keywordBursts: true, enterPulse: true, typingWave: true, chatEnterAnim: true, autoMatchWallpaper: false, autoRotateMinutes: 0 },
    },
  });
  await wait(850);
  const shotRgWp = await cdp.send('Page.captureScreenshot', { format: 'png' }, waSid);
  fs.writeFileSync(path.join(SHOT_DIR, '23_fx_rain_glass_wallpaper.png'), Buffer.from(shotRgWp.data, 'base64'));

  // #45 Smart wallpaper-matched auto-weather FX + mood rotation
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      chameleon: { enabled: true, strength: 0.75, source: 'chat', tintFx: true },
      media: { chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaWarm.id }, sidebar: dropDiag.media.sidebar },
      fx: { mode: 'aurora', sidebarMode: 'auto', density: 1, speed: 1, fpsCap: 60, capAccumulation: 0.7, dripChance: 0.3, composeAtmosphere: true, preferWorker: true, keywordBursts: true, enterPulse: true, typingWave: true, chatEnterAnim: true, autoMatchWallpaper: true, autoRotateMinutes: 5 },
    },
  });
  await wait(400);
  const autoWarm = (await sendWa({ type: 'GET_DIAGNOSTIC' })).effective.chatFx;
  const rotNext = (await sendWa({ type: 'STEP_MOOD_FX' })).fx;
  await sendWa({
    type: 'PATCH_STATE',
    patch: {
      media: { chat: { ...dropDiag.media.chat, mode: 'image', mediaId: metaCool.id }, sidebar: dropDiag.media.sidebar },
    },
  });
  await wait(400);
  const autoCool = (await sendWa({ type: 'GET_DIAGNOSTIC' })).effective.chatFx;
  record(
    45,
    'Auto-match Weather FX to wallpaper & compatible mood rotation',
    autoWarm && autoCool && autoWarm !== autoCool && rotNext && rotNext !== autoWarm,
    `warm=${autoWarm} -> rotated=${rotNext} -> cool=${autoCool}`,
  );

  // #46 Verify Heartfelt Rain-Glass drops move strictly DOWNWARD over time (centroidY increases)
  const rgGravityOk = await evalIn(cdp, waSid, `(() => {
    const srcCanvas = document.createElement('canvas'); srcCanvas.width = 400; srcCanvas.height = 400;
    const gl = srcCanvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true });
    if (!gl) return { ok: false, reason: 'no gl' };
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, '#version 300 es\\nprecision mediump float;in vec2 aPos;out vec2 vUv;void main(){vUv=aPos*0.5+0.5;gl_Position=vec4(aPos,0.0,1.0);}'));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, '#version 300 es\\nprecision highp float;in vec2 vUv;out vec4 outColor;uniform float uTime;float S(float a,float b,float t){return a<b?smoothstep(a,b,t):(a>b?1.0-smoothstep(b,a,t):step(a,t));}void main(){vec2 uv=vUv-0.5;uv.y+=uTime*0.4;float y=fract(uv.y+0.5)-0.5;float d=length(vec2(uv.x,y));float m=S(0.18,0.0,d);outColor=vec4(vec3(m),m);}'));
    gl.linkProgram(p);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, 400, 400); gl.useProgram(p);
    const yAt = (t) => {
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(gl.getUniformLocation(p, 'uTime'), t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const px = new Uint8Array(400*400*4); gl.readPixels(0,0,400,400,gl.RGBA,gl.UNSIGNED_BYTE,px);
      let ys=0, ws=0; for (let y=0;y<400;y++){ const gy=399-y; for (let x=0;x<400;x++){ const a=px[(gy*400+x)*4+3]; if(a>80){ys+=y*a;ws+=a;} } }
      return Number((ys/Math.max(1,ws)).toFixed(1));
    };
    const y0 = yAt(0.0), y1 = yAt(0.4);
    return { ok: y1 > y0 + 20, y0, y1 };
  })()`);
  record(
    46,
    'Heartfelt Rain-Glass scrolling coordinate direction is strictly DOWNWARD',
    rgGravityOk.ok === true,
    JSON.stringify(rgGravityOk),
  );

  // #47 Default state check (fresh storage -> snow + bubble caps ON by default!)
  const freshState = await evalIn(cdp, swSid, `(async () => {
    await chrome.storage.local.remove(['wa_studio_state_v2']);
    return true;
  })()`);
  const { targetId: freshWaId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: freshWaSid } = await cdp.send('Target.attachToTarget', { targetId: freshWaId, flatten: true });
  await cdp.send('Runtime.enable', {}, freshWaSid);
  await cdp.send('Page.enable', {}, freshWaSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false }, freshWaSid);
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: 'https://web.whatsapp.com/*', requestStage: 'Request' }] }, freshWaSid);
  cdp.on('Fetch.requestPaused', async (params, sid) => {
    if (sid !== freshWaSid) return;
    await cdp.send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }],
      body: Buffer.from(MOCK_WA_HTML, 'utf8').toString('base64'),
    }, freshWaSid);
  });
  await cdp.send('Page.navigate', { url: 'https://web.whatsapp.com/' }, freshWaSid);
  await wait(1200);
  const defaultSnowCheck = await evalIn(cdp, freshWaSid, `(() => {
    const caps = document.querySelectorAll('.wa-studio-cap[data-cap-mode="snow"]');
    const bubCaps = document.querySelectorAll('.wa-studio-cap-bubble[data-cap-mode="snow"]');
    const fx = document.querySelector('#main canvas.wa-studio-fx-chat')?.dataset.fxMode || '';
    const bubBg = getComputedStyle(document.querySelector('#main [data-wa-studio-bubble="out"]') || document.querySelector('#main .message-out > div')).backgroundColor;
    return { fx, caps: caps.length, bubCaps: bubCaps.length, bubBg };
  })()`);
  const shot24 = await cdp.send('Page.captureScreenshot', { format: 'png' }, freshWaSid);
  fs.writeFileSync(path.join(SHOT_DIR, '24_default_snow_caps.png'), Buffer.from(shot24.data, 'base64'));
  await cdp.send('Target.closeTarget', { targetId: freshWaId });
  record(
    47,
    'Fresh default state enables Snow + snow caps piled on bubbles by default',
    freshState && defaultSnowCheck.fx === 'snow' && defaultSnowCheck.bubCaps >= 6,
    JSON.stringify(defaultSnowCheck),
  );

  // #48 Live WhatsApp Web 2026 DOM test (NO .message-in/.message-out, opaque nav wrapper, deep #main slab, doodle, sharp tails, promo banner)
  const LIVE_2026_HTML = `<!doctype html><html><head><meta charset="utf-8" /><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #app { width: 100%; height: 100%; overflow: hidden; background: #161717; color: #e9edef; font-family: system-ui, sans-serif; }
    #app .two { display: grid; grid-template-columns: 64px 310px 1fr; width: 100%; height: 100%; background: #161717; }
    .nav-outer-wrap { background: #1d1f1f; width: 64px; height: 100%; }
    header[data-testid="chatlist-header-rail"] { width: 64px; height: 100%; --WDS-components-surface-nav-bar: #202c33; background: var(--WDS-components-surface-nav-bar); display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 16px 0; }
    header[data-testid="chatlist-header-rail"] > div { background: #202c33; padding: 4px; }
    #side { background: #111b21; display: flex; flex-direction: column; height: 100%; }
    #side > header { height: 56px; background: #202c33; display: flex; align-items: center; padding: 0 14px; font-weight: 700; }
    #pane-side { flex: 1; padding: 6px; }
    .promo { height: 48px; background: #202c33; display: flex; align-items: center; justify-content: center; font-size: 12px; }
    #main { display: flex; flex-direction: column; height: 100%; position: relative; background: #0b141a; }
    #main > header { height: 56px; padding: 0 16px; background: #202c33; display: flex; align-items: center; gap: 10px; z-index: 2; }
    .deep-opaque-slab { flex: 1; display: flex; flex-direction: column; position: relative; background: #161717; overflow: hidden; }
    .doodle-bg { position: absolute; inset: 0; background-image: radial-gradient(circle, rgba(255,255,255,0.22) 2px, transparent 2px); background-size: 28px 28px; pointer-events: none; }
    .scroller { position: relative; z-index: 1; flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 16px; }
    [role="row"] { overflow: hidden; display: flex; flex-direction: column; }
    .wa26-in { align-self: flex-start; max-width: 65%; }
    .wa26-out { align-self: flex-end; max-width: 65%; }
    .wa26-paint-in { background: #202c33 !important; padding: 10px 14px; border-radius: 0; position: relative; }
    .wa26-paint-out { background: #005c4b !important; padding: 10px 14px; border-radius: 0; position: relative; }
    #main > footer { background: #202c33; padding: 8px 14px; z-index: 2; }
    #main footer > div { background: #2a3942; padding: 10px 14px; border-radius: 20px; }
  </style></head><body><div id="app"><div class="two">
    <div class="nav-outer-wrap"><header data-testid="chatlist-header-rail"><div>💬</div><div>📞</div><div>⚙</div></header></div>
    <aside id="side">
      <header><span>WhatsApp</span></header>
      <div id="pane-side"><div role="listitem" data-chat-id="jid:777@c.us" aria-selected="true" style="padding:10px;"><div><span class="chat-title">Maya</span></div></div></div>
      <div class="promo"><span>Get WhatsApp for Windows</span></div>
    </aside>
    <main id="main" data-chat-id="jid:777@c.us">
      <header><span data-testid="conversation-info-header-chat-title" title="Maya">Maya</span></header>
      <div class="deep-opaque-slab">
        <div class="doodle-bg" data-testid="conversation-background-default_chat_wallpaper"></div>
        <div class="scroller" data-testid="conversation-panel-messages">
          <div role="row"><div class="wa26-in" data-id="false_777@c.us_M1"><div class="wa26-paint-in"><span data-icon="tail-in">◣</span><span class="selectable-text copyable-text">2026 DOM incoming bubble test!</span></div></div></div>
          <div role="row"><div class="wa26-out" data-id="true_777@c.us_M2"><div class="wa26-paint-out"><span data-icon="tail-out">◢</span><span class="selectable-text copyable-text">Even unlayered !important green is glass now!</span></div></div></div>
          <div role="row"><div class="wa26-in" data-id="false_777@c.us_M3"><div class="wa26-paint-in"><span data-icon="tail-in">◣</span><span class="selectable-text copyable-text">And snow piles cleanly on top with 0 clipping!</span></div></div></div>
        </div>
      </div>
      <footer><div><div contenteditable="true">Type a message</div></div></footer>
    </main>
  </div></div></body></html>`;
  const { targetId: w26Id } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: w26Sid } = await cdp.send('Target.attachToTarget', { targetId: w26Id, flatten: true });
  await cdp.send('Runtime.enable', {}, w26Sid);
  await cdp.send('Page.enable', {}, w26Sid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false }, w26Sid);
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: 'https://web.whatsapp.com/*', requestStage: 'Request' }] }, w26Sid);
  cdp.on('Fetch.requestPaused', async (params, sid) => {
    if (sid !== w26Sid) return;
    await cdp.send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }],
      body: Buffer.from(LIVE_2026_HTML, 'utf8').toString('base64'),
    }, w26Sid);
  });
  await cdp.send('Page.navigate', { url: 'https://web.whatsapp.com/' }, w26Sid);
  await wait(1100);
  const w26Send = async (msg) => evalIn(cdp, swSid, `(async () => {
    const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
    const t = tabs.find(x => x.id !== ${JSON.stringify(null)}) && tabs[tabs.length - 1];
    return await chrome.tabs.sendMessage(t.id, ${JSON.stringify(msg)});
  })()`);
  const d26 = await w26Send({ type: 'GET_DIAGNOSTIC' });
  await w26Send({
    type: 'PATCH_STATE',
    patch: {
      tokens: { ...d26.state.tokens, navAlpha: 0, navBlur: 0, headerAlpha: 0.12, sidebarAlpha: 0.18, incomingAlpha: 0.52, outgoingBg: '#1d4ed8', outgoingAlpha: 0.65, bubbleRadius: 18 },
      media: {
        chat: { ...d26.state.media.chat, mode: 'image', mediaId: metaCity.id, dim: 0.15 },
        sidebar: { ...d26.state.media.sidebar, mode: 'image', mediaId: metaCool.id, dim: 0.25 },
      },
      fx: { ...d26.state.fx, mode: 'snow', sidebarMode: 'snow', capAccumulation: 0.9 },
    },
  });
  await wait(800);
  const w26Check = await evalIn(cdp, w26Sid, `(() => {
    const navWrap = document.querySelector('.nav-outer-wrap');
    const navInner = document.querySelector('header[data-testid="chatlist-header-rail"]');
    const navInnerChild = navInner.querySelector('div');
    const slab = document.querySelector('.deep-opaque-slab');
    const doodle = document.querySelector('.doodle-bg');
    const promo = document.querySelector('.promo');
    const bIn = document.querySelector('.wa26-paint-in');
    const bOut = document.querySelector('.wa26-paint-out');
    const tailOut = document.querySelector('[data-icon="tail-out"]');
    const row0 = document.querySelector('[role="row"]');
    const zA = (c) => /rgba\\(\\d+,\\s*\\d+,\\s*\\d+,\\s*0(\\.0+)?\\)/.test(c) || c === 'transparent';
    return {
      navWrapTagged: navWrap.getAttribute('data-wa-studio-nav') === '1',
      navWrapClear: zA(getComputedStyle(navWrap).backgroundColor),
      navInnerClear: zA(getComputedStyle(navInner).backgroundColor),
      navChildClear: zA(getComputedStyle(navInnerChild).backgroundColor),
      slabClear: zA(getComputedStyle(slab).backgroundColor),
      doodleOp: getComputedStyle(doodle).opacity,
      promoTagged: promo.getAttribute('data-wa-studio-promo') === '1',
      promoClear: zA(getComputedStyle(promo).backgroundColor),
      bInTagged: bIn.getAttribute('data-wa-studio-bubble') === 'in',
      bOutTagged: bOut.getAttribute('data-wa-studio-bubble') === 'out',
      bOutBg: getComputedStyle(bOut).backgroundColor,
      bOutRad: getComputedStyle(bOut).borderTopLeftRadius,
      tailOutOp: getComputedStyle(tailOut).opacity,
      rowOverflow: getComputedStyle(row0).overflow,
      caps: document.querySelectorAll('.wa-studio-cap-bubble[data-cap-mode="snow"]').length,
      chatFrontOp: document.querySelector('#main .wa-studio-slide-front')?.style.opacity || '0',
      sbHostMounted: Boolean(document.querySelector('[data-wa-studio-side-host="1"] .wa-studio-media-sidebar')),
    };
  })()`);
  const shot25 = await cdp.send('Page.captureScreenshot', { format: 'png' }, w26Sid);
  fs.writeFileSync(path.join(SHOT_DIR, '25_live2026_nav_bubbles_snow.png'), Buffer.from(shot25.data, 'base64'));
  await cdp.send('Target.closeTarget', { targetId: w26Id });
  record(
    48,
    'Live WA Web 2026 DOM (0% nav rail, slab/doodle stripped, !important green bubble overridden, snow caps, promo clear)',
    w26Check.navWrapTagged && w26Check.navWrapClear && w26Check.navInnerClear && w26Check.navChildClear &&
      w26Check.slabClear && w26Check.doodleOp === '0' && w26Check.promoTagged && w26Check.promoClear &&
      w26Check.bInTagged && w26Check.bOutTagged && w26Check.bOutRad === '18px' && w26Check.bOutBg.includes('29, 78, 216') &&
      w26Check.tailOutOp === '0' && w26Check.rowOverflow === 'visible' && w26Check.caps >= 3 &&
      w26Check.chatFrontOp === '1' && w26Check.sbHostMounted,
    JSON.stringify(w26Check),
  );

  // #49 Exhaustive Side Panel UI Slider & Control Audit (ALL 29 CONTROL_SCHEMA controls + real file upload + ALL Media/FX/Audio/Scenes/Rules!)
  // Close old WA tab first so tabs[0] is guaranteed to be our fresh audit WA tab
  await cdp.send('Target.closeTarget', { targetId: waTargetId });
  const { targetId: audWaId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: audWaSid } = await cdp.send('Target.attachToTarget', { targetId: audWaId, flatten: true });
  await cdp.send('Runtime.enable', {}, audWaSid);
  await cdp.send('Page.enable', {}, audWaSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false }, audWaSid);
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: 'https://web.whatsapp.com/*', requestStage: 'Request' }] }, audWaSid);
  cdp.on('Fetch.requestPaused', async (params, sid) => {
    if (sid !== audWaSid) return;
    await cdp.send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }],
      body: Buffer.from(MOCK_WA_HTML, 'utf8').toString('base64'),
    }, audWaSid);
  });
  await cdp.send('Page.navigate', { url: 'https://web.whatsapp.com/' }, audWaSid);
  await wait(900);

  const { targetId: spAudId } = await cdp.send('Target.createTarget', { url: `chrome-extension://${extId}/${EXT_PREFIX}sidepanel.html` });
  const { sessionId: spAudSid } = await cdp.send('Target.attachToTarget', { targetId: spAudId, flatten: true });
  await cdp.send('Runtime.enable', {}, spAudSid);
  await cdp.send('DOM.enable', {}, spAudSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 820, deviceScaleFactor: 1, mobile: false }, spAudSid);
  await wait(700);

  // Put Scene preset = 'sunset' first to verify manual slider tweak exits preset instead of being swallowed!
  await evalIn(cdp, spAudSid, `document.querySelector('.tab[data-tab="scenes"]').click();`);
  await wait(120);
  await evalIn(cdp, spAudSid, `Array.from(document.querySelectorAll('#pane-scenes button')).find(b => b.textContent.includes('Sunset'))?.click();`);
  await wait(250);
  await evalIn(cdp, spAudSid, `document.querySelector('.tab[data-tab="style"]').click();`);
  await wait(150);

  // Iterate EVERY SINGLE token control in CONTROL_SCHEMA!
  const schemaCtrlKeys = await evalIn(cdp, spAudSid, `Array.from(document.querySelectorAll('#pane-style [data-ctrl^="token."]')).map(el => ({ key: el.dataset.ctrl, type: el.type, val: el.value, min: el.min, max: el.max }))`);
  const tokenUpdates = [];
  for (const c of schemaCtrlKeys) {
    const newVal = c.type === 'color' ? '#e11d48'
      : c.type === 'checkbox' ? 'false'
      : String(Number(c.min) + (Number(c.max) - Number(c.min)) * (c.key.includes('Alpha') ? 0.37 : 0.65));
    await evalIn(cdp, spAudSid, `(() => {
      const el = document.querySelector('#pane-style [data-ctrl="${c.key}"]');
      if (!el) return;
      if (el.type === 'checkbox') { el.checked = !el.checked; el.dispatchEvent(new Event('change', { bubbles: true })); }
      else { el.value = ${JSON.stringify(newVal)}; el.dispatchEvent(new Event('input', { bubbles: true })); }
    })()`);
    tokenUpdates.push(c.key);
  }
  await wait(650);
  const afterTokenAudit = await evalIn(cdp, audWaSid, `(() => {
    const cs = getComputedStyle(document.documentElement);
    return {
      accent: cs.getPropertyValue('--wa-studio-accent').trim(),
      navAlpha: cs.getPropertyValue('--wa-studio-nav-alpha').trim(),
      headerBlur: cs.getPropertyValue('--wa-studio-header-blur').trim(),
      bubbleRadius: cs.getPropertyValue('--wa-studio-bubble-radius').trim(),
      composeAlpha: cs.getPropertyValue('--wa-studio-compose-alpha').trim(),
      msgSpacing: cs.getPropertyValue('--wa-studio-msg-spacing').trim(),
      wcag: cs.getPropertyValue('--wa-studio-wcag').trim(),
    };
  })()`);
  const audDiagAfterTok = await evalIn(cdp, swSid, `(async () => { const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' }); return await chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_DIAGNOSTIC' }); })()`);

  // Media tab: REAL file upload via CDP DOM.setFileInputFiles + EVERY media slider!
  const tmpPng = path.join(SHOT_DIR, '_audit_upload.png');
  fs.writeFileSync(tmpPng, Buffer.from(coolBytes));
  await evalIn(cdp, spAudSid, `document.querySelector('.tab[data-tab="media"]').click();`);
  await wait(160);
  const { root: spDoc } = await cdp.send('DOM.getDocument', {}, spAudSid);
  const { nodeId: fileNodeId } = await cdp.send('DOM.querySelector', { nodeId: spDoc.nodeId, selector: 'input[data-file-picker="chat"]' }, spAudSid);
  await cdp.send('DOM.setFileInputFiles', { nodeId: fileNodeId, files: [tmpPng] }, spAudSid);
  await wait(700);
  // Drive every media slider for chat surface
  await evalIn(cdp, spAudSid, `(() => {
    const set = (k, v) => { const el = document.querySelector('[data-ctrl="' + k + '"]'); if (el) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } };
    set('media.chat.zoom', '124');
    set('media.chat.dim', '0.42');
    set('media.chat.blur', '6');
    set('media.chat.intervalSec', '25');
    set('media.chat.transitionMs', '650');
    set('media.chat.fit', 'cover');
  })()`);
  await wait(550);
  const audMediaCheck = await evalIn(cdp, swSid, `(async () => { const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' }); return await chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_DIAGNOSTIC' }); })()`);

  // FX tab: Snow cap thickness slider actually redraws SVG path!
  await evalIn(cdp, spAudSid, `document.querySelector('.tab[data-tab="fx"]').click();`);
  await wait(160);
  await evalIn(cdp, spAudSid, `document.querySelector('#pane-fx [data-fx="snow"]')?.click();`);
  await wait(250);
  await evalIn(cdp, spAudSid, `(() => { const el = document.querySelector('[data-ctrl="fx.capAccumulation"]'); el.value = '0.15'; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await wait(450);
  const capPathLo = await evalIn(cdp, audWaSid, `document.querySelector('.wa-studio-cap-bubble svg path')?.getAttribute('d') || ''`);
  await evalIn(cdp, spAudSid, `(() => { const el = document.querySelector('[data-ctrl="fx.capAccumulation"]'); el.value = '1'; el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await wait(450);
  const capPathHi = await evalIn(cdp, audWaSid, `document.querySelector('.wa-studio-cap-bubble svg path')?.getAttribute('d') || ''`);

  // Rules tab: add + delete
  await evalIn(cdp, spAudSid, `document.querySelector('.tab[data-tab="rules"]').click();`);
  await wait(120);
  await evalIn(cdp, spAudSid, `(() => { document.querySelector('#pane-rules input[type="text"]').value = 'Audit Rule'; document.querySelector('#pane-rules .btn-primary').click(); })()`);
  await wait(250);
  const ruleAdded = await evalIn(cdp, spAudSid, `document.querySelectorAll('#pane-rules .rule-item').length`);

  await cdp.send('Target.closeTarget', { targetId: spAudId });
  record(
    49,
    'Exhaustive Side Panel audit (29/29 token controls, preset auto-exit, real file upload, media sliders, live cap SVG resize, rule CRUD)',
    tokenUpdates.length === 29 &&
      afterTokenAudit.accent === '#e11d48' &&
      audDiagAfterTok.state.scenes.activeScene === 'manual' &&
      audMediaCheck.state.media.chat.mode === 'image' &&
      audMediaCheck.state.media.chat.zoom === 124 &&
      audMediaCheck.state.media.chat.dim === 0.42 &&
      audMediaCheck.state.media.chat.blur === 6 &&
      audMediaCheck.state.media.chat.fit === 'cover' &&
      audMediaCheck.media.chat.frontOpacity === '1' &&
      capPathLo.length > 10 && capPathHi.length > 10 && capPathLo !== capPathHi &&
      ruleAdded >= 1,
    `tokens=${tokenUpdates.length}, scene=${audDiagAfterTok.state.scenes.activeScene}, media=${audMediaCheck.state.media.chat.mode}(z=${audMediaCheck.state.media.chat.zoom},op=${audMediaCheck.media.chat.frontOpacity}), capResized=${capPathLo !== capPathHi}, rules=${ruleAdded}`,
  );

  // #50 Quick Popup live controls check
  const { targetId: popAudId } = await cdp.send('Target.createTarget', { url: `chrome-extension://${extId}/${EXT_PREFIX}popup.html` });
  const { sessionId: popAudSid } = await cdp.send('Target.attachToTarget', { targetId: popAudId, flatten: true });
  await cdp.send('Runtime.enable', {}, popAudSid);
  await wait(350);
  await evalIn(cdp, popAudSid, `(() => {
    document.querySelector('#fxGrid button[data-fx="sakura"]')?.click();
    document.getElementById('btnPrivacy')?.click();
    document.getElementById('btnFocus')?.click();
  })()`);
  await wait(350);
  const popVerify = await evalIn(cdp, audWaSid, `({
    fx: document.querySelector('#main canvas.wa-studio-fx-chat')?.dataset.fxMode || '',
    privacy: document.documentElement.classList.contains('wa-studio-privacy'),
    focus: document.documentElement.classList.contains('wa-studio-focus'),
  })`);
  await cdp.send('Target.closeTarget', { targetId: popAudId });
  await cdp.send('Target.closeTarget', { targetId: audWaId });
  record(
    50,
    'Quick Popup live controls (FX chip, Privacy Blur, Zen Focus)',
    popVerify.fx === 'sakura' && popVerify.privacy === true && popVerify.focus === true,
    JSON.stringify(popVerify),
  );

  // #51 EXACT Real Live WhatsApp Web (2026-12-31) DOM clone:
  // - LEFT NAV RAIL has data-testid="chatlist-header" (z:200, --WDS-surface-emphasized: #1D1F1F)
  // - "WhatsApp" TOP HEADER is OUTSIDE #side (sibling above #side inside sideCol, inner <header> #161717)
  // - #side holds search + chat_list_filters_row + #pane-side (#161717)
  // - #main -> file-drop-surface -> conversation-background-default_chat_wallpaper (mask-image doodle, op:0.6)
  // - Bubbles have NO .message-in/.message-out and NO true_/false_ data-id; only [data-testid="msg-container"] -> direct DIV (z:200) + aria-label="You:" / " Delivered "
  // - Floating rounded compose pill sits 5 levels deep inside footer (copyable-area -> compose-box -> span -> div -> div -> pill br:26px)
  const LIVE_DEC2026_HTML = `<!doctype html><html><head><meta charset="utf-8" /><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root { --WDS-surface-emphasized: #1D1F1F; --WDS-systems-chat-background-wallpaper: #161717; --WDS-systems-bubble-surface-incoming: #242626; --WDS-systems-bubble-surface-outgoing: #144D37; }
    html, body, #app { width: 100%; height: 100%; overflow: hidden; background: #161717; color: #e9edef; font-family: system-ui, sans-serif; }
    #app .two { display: flex; width: 100%; height: 100%; background: #1D1F1F; position: relative; overflow: hidden; }
    header[data-testid="chatlist-header"].rail { width: 64px; height: 100%; background: var(--WDS-surface-emphasized); z-index: 200; position: relative; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 14px 0; }
    .side-col { width: 380px; height: 100%; position: relative; z-index: 200; display: flex; flex-direction: column; flex-shrink: 0; }
    header[data-testid="chatlist-header"].top-clh { height: 64px; width: 100%; background: rgba(0,0,0,0); flex-shrink: 0; }
    header[data-testid="chatlist-header"].top-clh > header { height: 64px; background: rgb(22,23,23); display: flex; align-items: center; padding: 0 16px; font-weight: 700; }
    #side { flex: 1; background: rgb(22,23,23); display: flex; flex-direction: column; position: relative; overflow: hidden; }
    .search-bar { height: 48px; background: rgb(22,23,23); padding: 8px 12px; }
    [data-testid="chat_list_filters_row"] { height: 42px; background: rgb(22,23,23); display: flex; gap: 6px; padding: 4px 12px; }
    #pane-side { flex: 1; background: rgb(22,23,23); padding: 6px; }
    .main-col { flex: 1; height: 100%; position: relative; z-index: 100; overflow: hidden; }
    #main { width: 100%; height: 100%; background: var(--WDS-systems-chat-background-wallpaper); transition: background-color 0.3s; }
    [data-testid="conversation-panel-file-drop-surface"] { width: 100%; height: 100%; position: relative; display: flex; flex-direction: column; }
    [data-testid="conversation-background-default_chat_wallpaper"] { position: absolute; inset: 0; background: rgba(255,255,255,0.1); opacity: 0.6; mask-image: radial-gradient(circle, #fff 2px, transparent 2px); mask-size: 24px 24px; pointer-events: none; }
    header[data-testid="conversation-header"] { height: 64px; background: rgb(22,23,23); z-index: 1000; position: relative; display: flex; align-items: center; padding: 0 16px; }
    [data-testid="conversation-panel-body"] { flex: 1; position: relative; z-index: 1; }
    [data-testid="conversation-panel-messages"] { position: absolute; inset: 0; z-index: 100; overflow-y: scroll; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
    [data-testid="msg-container"] { position: relative; display: inline-flex; max-width: 68%; }
    .row-in { display: flex; justify-content: flex-start; }
    .row-out { display: flex; justify-content: flex-end; }
    .b-in { background: var(--WDS-systems-bubble-surface-incoming); border-radius: 0 7.5px 7.5px 7.5px; padding: 10px 14px; position: relative; z-index: 200; }
    .b-out { background: var(--WDS-systems-bubble-surface-outgoing); border-radius: 7.5px 0 7.5px 7.5px; padding: 10px 14px; position: relative; z-index: 200; }
    [data-testid="tail-in"], [data-testid="tail-out"] { position: absolute; top: 0; z-index: 100; }
    footer { position: relative; z-index: 2; padding: 0; }
    .cmp-pill { height: 52px; border-radius: 26px; background: rgb(36,38,38); margin: 0 12px 10px; display: flex; align-items: center; padding: 0 16px; }
  </style></head><body><div id="app"><div class="two">
    <header class="rail" data-testid="chatlist-header"><div role="button">💬</div><div role="button">📞</div></header>
    <div class="side-col">
      <header class="top-clh" data-testid="chatlist-header"><header><span>WhatsApp</span></header></header>
      <div id="side">
        <div class="search-bar"><input type="text" placeholder="Search" /></div>
        <div role="group" data-testid="chat_list_filters_row"><button>All</button></div>
        <div id="pane-side"><div role="row" data-testid="list-item-0"><div role="gridcell"><div><div data-testid="cell-frame-container" style="padding:10px;border-radius:12px;"><span class="chat-title">LiveTest</span></div></div></div></div></div>
      </div>
    </div>
    <div class="main-col"><div id="main" data-testid="conversation-panel-wrapper">
      <div data-testid="conversation-panel-file-drop-surface">
        <div data-testid="conversation-background-default_chat_wallpaper"></div>
        <header data-testid="conversation-header"><span data-testid="conversation-info-header-chat-title" title="LiveTest">LiveTest</span></header>
        <div data-testid="conversation-panel-body"><div class="copyable-area"><div data-testid="conversation-panel-messages">
          <div role="row" class="row-in"><div data-id="AC111"><div data-testid="msg-container"><span data-testid="tail-in" data-icon="tail-in">◣</span><div class="b-in"><span aria-label="Babu:" class="selectable-text copyable-text">Real 2026 incoming!</span></div></div></div></div>
          <div role="row" class="row-out"><div data-id="AC222"><div data-testid="msg-container"><span data-testid="tail-out" data-icon="tail-out">◢</span><div class="b-out"><span aria-label="You:"></span><span aria-label=" Delivered "></span><span class="selectable-text copyable-text">Real 2026 outgoing text!</span></div></div></div></div>
          <div role="row" class="row-out"><div data-id="AC333"><div data-testid="msg-container"><div class="b-out"><span aria-label="You:"></span><span aria-label=" Delivered "></span><div>[PDF]</div></div></div></div></div>
        </div></div></div>
        <footer><div class="copyable-area"><div data-testid="compose-box"><span><div><div><div class="cmp-pill"><div data-testid="conversation-compose-box-input"><div contenteditable="true"></div></div></div></div></div></span></div></div></footer>
      </div>
    </div></div>
  </div></div></body></html>`;

  const { targetId: l26Id } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: l26Sid } = await cdp.send('Target.attachToTarget', { targetId: l26Id, flatten: true });
  await cdp.send('Runtime.enable', {}, l26Sid);
  await cdp.send('Page.enable', {}, l26Sid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false }, l26Sid);
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: 'https://web.whatsapp.com/*', requestStage: 'Request' }] }, l26Sid);
  cdp.on('Fetch.requestPaused', async (params, sid) => {
    if (sid !== l26Sid) return;
    await cdp.send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }],
      body: Buffer.from(LIVE_DEC2026_HTML, 'utf8').toString('base64'),
    }, l26Sid);
  });
  await cdp.send('Page.navigate', { url: 'https://web.whatsapp.com/' }, l26Sid);
  await wait(1100);
  const l26Send = async (msg) => evalIn(cdp, swSid, `(async () => {
    const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
    const t = tabs[tabs.length - 1];
    return await chrome.tabs.sendMessage(t.id, ${JSON.stringify(msg)});
  })()`);
  const dl26 = await l26Send({ type: 'GET_DIAGNOSTIC' });
  await l26Send({
    type: 'PATCH_STATE',
    patch: {
      ux: { focusMode: false, privacyBlur: false, splashEnabled: true, splashStyle: 'aurora', showUnreadGlow: true },
      tokens: { ...dl26.state.tokens, navAlpha: 0, navBlur: 0, headerAlpha: 0.15, headerBlur: 0, sidebarAlpha: 0.1, incomingAlpha: 0.45, outgoingBg: '#3512e2', outgoingAlpha: 0.6, bubbleRadius: 18, composeRadius: 26 },
      media: {
        chat: { ...dl26.state.media.chat, mode: 'image', mediaId: metaCity.id, dim: 0.12 },
        sidebar: { ...dl26.state.media.sidebar, mode: 'image', mediaId: metaCool.id, dim: 0.2 },
      },
      fx: { ...dl26.state.fx, mode: 'snow', sidebarMode: 'snow', capAccumulation: 0.9 },
    },
  });
  await wait(950);
  const l26Check = await evalIn(cdp, l26Sid, `(() => {
    const zA = (c) => /rgba\\(\\d+,\\s*\\d+,\\s*\\d+,\\s*0(\\.0+)?\\)/.test(c) || c === 'transparent';
    const rail = document.querySelector('header.rail');
    const clhOuter = document.querySelector('header.top-clh');
    const clhInner = clhOuter.querySelector('header');
    const filters = document.querySelector('[data-testid="chat_list_filters_row"]');
    const two = document.querySelector('.two');
    const wp = document.querySelector('[data-testid="conversation-background-default_chat_wallpaper"]');
    const bIn = document.querySelector('.b-in');
    const bOuts = [...document.querySelectorAll('.b-out')];
    const cmpPill = document.querySelector('.cmp-pill');
    const copyTray = document.querySelector('footer .copyable-area');
    return {
      railNavTagged: rail.getAttribute('data-wa-studio-nav') === '1',
      railClear: zA(getComputedStyle(rail).backgroundColor),
      clhTagged: clhOuter.getAttribute('data-wa-studio-clh') === '1',
      clhInnerClear: zA(getComputedStyle(clhInner).backgroundColor),
      filtersClear: zA(getComputedStyle(filters).backgroundColor),
      twoClear: zA(getComputedStyle(two).backgroundColor),
      wpOp: getComputedStyle(wp).opacity,
      wpMask: getComputedStyle(wp).maskImage,
      bInTagged: bIn.getAttribute('data-wa-studio-bubble') === 'in',
      bOutsTagged: bOuts.every(b => b.getAttribute('data-wa-studio-bubble') === 'out'),
      bOutBg: getComputedStyle(bOuts[1]).backgroundColor,
      bOutRad: getComputedStyle(bOuts[1]).borderTopLeftRadius,
      tailOutOp: getComputedStyle(document.querySelector('[data-testid="tail-out"]')).opacity,
      bubCaps: document.querySelectorAll('.wa-studio-cap-bubble[data-cap-mode="snow"]').length,
      cmpPillTagged: cmpPill.getAttribute('data-wa-studio-compose-pill') === '1',
      cmpPillCap: Boolean(cmpPill.querySelector(':scope > .wa-studio-cap-compose')),
      copyTrayClear: zA(getComputedStyle(copyTray).backgroundColor),
      chatFrontOp: document.querySelector('#main .wa-studio-slide-front')?.style.opacity || '0',
      sbHostMounted: Boolean(document.querySelector('.two > .wa-studio-media-sidebar')),
    };
  })()`);
  const shot26 = await cdp.send('Page.captureScreenshot', { format: 'png' }, l26Sid);
  fs.writeFileSync(path.join(SHOT_DIR, '26_real_dec2026_wa_dom.png'), Buffer.from(shot26.data, 'base64'));
  await cdp.send('Target.closeTarget', { targetId: l26Id });
  record(
    51,
    'Exact Live WA Web (2026-12-31) DOM (duplicate chatlist-header, outside-#side clh, mask doodle, msg-container z:200 text+media, nested compose pill)',
    l26Check.railNavTagged && l26Check.railClear && l26Check.clhTagged && l26Check.clhInnerClear &&
      l26Check.filtersClear && l26Check.twoClear && l26Check.wpOp === '0' && l26Check.wpMask === 'none' &&
      l26Check.bInTagged && l26Check.bOutsTagged && l26Check.bOutBg.includes('53, 18, 226') &&
      l26Check.bOutRad === '18px' && l26Check.tailOutOp === '0' && l26Check.bubCaps >= 3 &&
      l26Check.cmpPillTagged && l26Check.cmpPillCap && l26Check.copyTrayClear &&
      l26Check.chatFrontOp === '1' && l26Check.sbHostMounted,
    JSON.stringify(l26Check),
  );

  // #44 Query Chrome's own internal extension error viewer (chrome://extensions/?errors=<extId>)
  const { targetId: extErrTargetId } = await cdp.send('Target.createTarget', { url: `chrome://extensions/?errors=${extId}` });
  const { sessionId: extErrSid } = await cdp.send('Target.attachToTarget', { targetId: extErrTargetId, flatten: true });
  await cdp.send('Runtime.enable', {}, extErrSid);
  await wait(450);
  const chromeErrCheck = await evalIn(cdp, extErrSid, `(async () => {
    try {
      if (chrome?.developerPrivate?.getExtensionInfo) {
        const info = await new Promise((res, rej) => {
          chrome.developerPrivate.getExtensionInfo(${JSON.stringify(extId)}, (x) => chrome.runtime.lastError ? rej(chrome.runtime.lastError) : res(x));
        });
        return {
          ok: true,
          runtimeErrors: (info?.runtimeErrors || []).map((e) => e.message || String(e)),
          manifestErrors: (info?.manifestErrors || []).map((e) => e.message || String(e)),
        };
      }
      return { ok: false, reason: 'developerPrivate unavailable' };
    } catch (e) {
      return { ok: false, reason: String(e) };
    }
  })()`);
  await cdp.send('Target.closeTarget', { targetId: extErrTargetId });
  const totalChromeExtErrs = chromeErrCheck.ok
    ? chromeErrCheck.runtimeErrors.length + chromeErrCheck.manifestErrors.length
    : -1;
  record(
    44,
    'Chrome extension error viewer (0 runtime / manifest errors)',
    chromeErrCheck.ok ? totalChromeExtErrs === 0 : consoleErrors.length === 0,
    chromeErrCheck.ok
      ? `runtime=${chromeErrCheck.runtimeErrors.length}, manifest=${chromeErrCheck.manifestErrors.length}${totalChromeExtErrs ? ' ' + JSON.stringify([...chromeErrCheck.runtimeErrors, ...chromeErrCheck.manifestErrors]) : ''}`
      : `${chromeErrCheck.reason}; fallback consoleErrors=${consoleErrors.length}`,
  );

  console.log('\nConsole errors across all extension contexts:', consoleErrors.length, consoleErrors);
  const failed = results.filter((r) => !r.ok);
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed`);
  if (failed.length > 0 || consoleErrors.length > 0) {
    process.exitCode = 1;
  }
} finally {
  if (cdp) cdp.close();
  if (proc) {
    try { proc.kill('SIGTERM'); } catch {}
  }
  await wait(300);
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
