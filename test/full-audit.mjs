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
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'wa-studio-full-audit-'));

const MOCK_WA_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>WhatsApp</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #app { width: 100%; height: 100%; overflow: hidden; background: #161717; color: #e9edef; font-family: system-ui, sans-serif; }
  #app .two { display: grid; grid-template-columns: 60px 310px 1fr; width: 100%; height: 100%; }
  .nav-wrap { width: 60px; height: 100%; background: #1e2226; }
  header[data-testid="chatlist-header-rail"] { width: 60px; height: 100%; background: #202c33; display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 16px 0; }
  #side { background: #111b21; display: flex; flex-direction: column; height: 100%; }
  #side > header { height: 56px; padding: 0 14px; background: #202c33; display: flex; align-items: center; justify-content: space-between; font-weight: 700; }
  #pane-side { flex: 1; overflow-y: auto; padding: 6px; }
  .chat-row { display: flex; align-items: center; gap: 10px; padding: 10px; cursor: pointer; }
  .unread-badge { background: #00a884; color: #111; font-size: 11px; font-weight: 700; padding: 2px 6px; border-radius: 999px; }
  .promo { height: 42px; background: #202c33; display: flex; align-items: center; justify-content: center; font-size: 12px; }
  #main { display: flex; flex-direction: column; height: 100%; position: relative; background: #0b141a; }
  #main > header { height: 56px; padding: 0 16px; background: #202c33; display: flex; align-items: center; gap: 12px; }
  .slab { flex: 1; display: flex; flex-direction: column; position: relative; background: #161717; overflow: hidden; }
  .doodle { position: absolute; inset: 0; background-image: radial-gradient(circle, rgba(255,255,255,0.2) 2px, transparent 2px); background-size: 26px 26px; pointer-events: none; }
  [data-testid="conversation-panel-messages"] { position: relative; z-index: 1; flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
  [role="row"] { overflow: hidden; display: flex; flex-direction: column; }
  .m-in { align-self: flex-start; max-width: 66%; }
  .m-out { align-self: flex-end; max-width: 66%; }
  .paint-in { background: #202c33 !important; padding: 10px 14px; }
  .paint-out { background: #005c4b !important; padding: 10px 14px; }
  #main > footer { background: #202c33; padding: 8px 14px; }
  #main footer > div { background: #2a3942; padding: 8px 14px; display: flex; align-items: center; gap: 8px; }
  #main footer [contenteditable="true"] { flex: 1; min-height: 22px; outline: none; }
</style>
</head>
<body>
<div id="app">
  <div class="two">
    <div class="nav-wrap"><header data-testid="chatlist-header-rail"><div>💬</div><div>📞</div><div>⚙</div></header></div>
    <aside id="side">
      <header data-testid="chatlist-header"><span>WhatsApp</span></header>
      <div id="pane-side" data-testid="chat-list">
        <div class="chat-row" role="listitem" data-testid="cell-frame-container" data-chat-id="jid:111@c.us" data-is-favorite="true" aria-selected="true">
          <div><div class="chat-title" data-testid="cell-frame-title"><span title="Alice">Alice</span></div><div class="chat-preview">Hey there</div></div>
          <span class="unread-badge" data-testid="icon-unread-count">2</span>
        </div>
        <div class="chat-row" role="listitem" data-testid="cell-frame-container" data-chat-id="jid:999@g.us" data-is-group="true">
          <div><div class="chat-title" data-testid="cell-frame-title"><span title="Work Group">Work Group</span></div><div class="chat-preview">Standup</div></div>
        </div>
      </div>
      <div class="promo"><span>Get WhatsApp for Windows</span></div>
    </aside>
    <main id="main" data-chat-id="jid:111@c.us">
      <header data-testid="conversation-header">
        <div>
          <span data-testid="conversation-info-header-chat-title" title="Alice" style="font-weight:700;">Alice</span>
          <span data-testid="typing-indicator" style="font-size:11px;display:block;">typing <i class="wa-studio-typing-dot"></i><i class="wa-studio-typing-dot"></i><i class="wa-studio-typing-dot"></i></span>
        </div>
      </header>
      <div class="slab">
        <div class="doodle" data-testid="conversation-background-default_chat_wallpaper"></div>
        <div data-testid="conversation-panel-messages" role="region" tabindex="-1">
          <div role="row"><div class="m-in" data-id="false_111@c.us_1"><div class="paint-in"><span data-icon="tail-in">◣</span><span class="selectable-text copyable-text">Hello incoming!</span><button class="reaction-btn" aria-label="React ❤️">❤️</button></div></div></div>
          <div role="row"><div class="m-out" data-id="true_111@c.us_2"><div class="paint-out"><span data-icon="tail-out">◢</span><span class="selectable-text copyable-text">Hello outgoing!</span></div></div></div>
          <div role="row"><div class="m-in" data-id="false_111@c.us_3"><div class="paint-in"><span data-icon="tail-in">◣</span><span class="selectable-text copyable-text">Second incoming bubble</span></div></div></div>
        </div>
      </div>
      <footer data-testid="compose-box">
        <div>
          <div data-testid="conversation-compose-box-input"><div id="wa-input" contenteditable="true"></div></div>
          <button data-testid="compose-btn-send" style="background:transparent;border:0;color:#38d9a9;">Send</button>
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
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        const arr = this.listeners.get(msg.method);
        if (arr) for (const fn of arr) fn(msg.params, msg.sessionId);
      }
    });
  }
  on(m, fn) { if (!this.listeners.has(m)) this.listeners.set(m, []); this.listeners.get(m).push(fn); }
  send(method, params = {}, sessionId = undefined) {
    const id = ++this.seq;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  close() { try { this.ws.close(); } catch {} }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function evalIn(cdp, sid, expr) {
  const res = await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sid);
  if (res.exceptionDetails) throw new Error(`Eval error: ${res.exceptionDetails.text} ${res.exceptionDetails.exception?.description || ''}`);
  return res.result?.value;
}

const audit = [];
function check(group, name, ok, detail = '') {
  audit.push({ group, name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} [${group}] ${name}${detail ? ` — ${detail}` : ''}`);
}

const args = [
  `--user-data-dir=${path.join(TMP_DIR, 'profile')}`,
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

let proc, cdp;
const consoleErrors = [];

try {
  proc = spawn(CHROME, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const to = setTimeout(() => reject(new Error('WS timeout')), 15000);
    proc.stderr.on('data', (d) => {
      buf += String(d);
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s\r\n]+)/);
      if (m) { clearTimeout(to); resolve(m[1]); }
    });
  });

  cdp = new CdpClient(wsUrl);
  await cdp.ready;

  let extId = '', swTargetId = '';
  for (let i = 0; i < 40; i++) {
    const { targetInfos } = await cdp.send('Target.getTargets');
    const sw = targetInfos.find((t) => /^chrome-extension:\/\/([a-p]{32})\/.*background\.js$/.test(t.url));
    if (sw) { extId = sw.url.match(/^chrome-extension:\/\/([a-p]{32})\//)[1]; swTargetId = sw.targetId; break; }
    await wait(200);
  }
  assert.ok(extId, 'SW started');
  const { sessionId: swSid } = await cdp.send('Target.attachToTarget', { targetId: swTargetId, flatten: true });
  await cdp.send('Runtime.enable', {}, swSid);

  cdp.on('Runtime.consoleAPICalled', (p, sid) => {
    if (p.type === 'error') {
      const txt = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      if (!/favicon|ERR_NAME_NOT_RESOLVED|Failed to fetch|net::ERR/i.test(txt)) consoleErrors.push(`[${sid}] ${txt}`);
    }
  });
  cdp.on('Runtime.exceptionThrown', (p, sid) => {
    consoleErrors.push(`[${sid}] ${p.exceptionDetails?.text || 'exception'} ${p.exceptionDetails?.exception?.description || ''}`);
  });

  // Open WA Web tab
  const { targetId: waId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId: waSid } = await cdp.send('Target.attachToTarget', { targetId: waId, flatten: true });
  await cdp.send('Runtime.enable', {}, waSid);
  await cdp.send('Page.enable', {}, waSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 820, deviceScaleFactor: 1, mobile: false }, waSid);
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
  await wait(1200);

  const sendWa = (msg) => evalIn(cdp, swSid, `(async () => {
    const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
    return await chrome.tabs.sendMessage(tabs[0].id, ${JSON.stringify(msg)});
  })()`);
  const getDiag = () => sendWa({ type: 'GET_DIAGNOSTIC' });

  // Synthesize 2 real PNG files & 1 tiny valid WebM/SVG for file input uploads
  const makePng = async (c1, c2, name) => {
    const bytes = await evalIn(cdp, waSid, `(async () => {
      const c = document.createElement('canvas'); c.width = 480; c.height = 320;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0,0,480,320);
      g.addColorStop(0, ${JSON.stringify(c1)}); g.addColorStop(1, ${JSON.stringify(c2)});
      ctx.fillStyle = g; ctx.fillRect(0,0,480,320);
      const b = await new Promise(r => c.toBlob(r, 'image/png'));
      return Array.from(new Uint8Array(await b.arrayBuffer()));
    })()`);
    const p = path.join(TMP_DIR, name);
    fs.writeFileSync(p, Buffer.from(bytes));
    return p;
  };
  const pngWarm = await makePng('#ff5a36', '#fbbf24', 'warm.png');
  const pngCool = await makePng('#0ea5e9', '#1d4ed8', 'cool.png');
  const pngPink = await makePng('#f472b6', '#fda4af', 'pink.png');

  // Open Side Panel tab
  const { targetId: spId } = await cdp.send('Target.createTarget', { url: `chrome-extension://${extId}/${EXT_PREFIX}sidepanel.html` });
  const { sessionId: spSid } = await cdp.send('Target.attachToTarget', { targetId: spId, flatten: true });
  await cdp.send('Runtime.enable', {}, spSid);
  await cdp.send('DOM.enable', {}, spSid);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 820, deviceScaleFactor: 1, mobile: false }, spSid);
  await wait(800);

  const clickTab = async (name) => {
    await evalIn(cdp, spSid, `document.querySelector('.tab[data-tab="${name}"]').click();`);
    await wait(160);
  };
  const setCtrl = async (key, val) => {
    const info = await evalIn(cdp, spSid, `(() => {
      const el = document.querySelector('[data-ctrl="${key}"]');
      if (!el) return { found: false };
      if (el.type === 'checkbox') {
        el.checked = ${JSON.stringify(Boolean(val))};
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (el.tagName === 'SELECT') {
        el.value = ${JSON.stringify(String(val))};
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        el.value = ${JSON.stringify(String(val))};
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return { found: true, type: el.type || el.tagName, value: el.type === 'checkbox' ? el.checked : el.value };
    })()`);
    return info;
  };
  const uploadViaInput = async (selector, files) => {
    const { root } = await cdp.send('DOM.getDocument', {}, spSid);
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector }, spSid);
    assert.ok(nodeId, `Missing input ${selector}`);
    await cdp.send('DOM.setFileInputFiles', { nodeId, files }, spSid);
    await wait(700);
  };

  // ==================== 1. HEADER ====================
  const chipTxt = await evalIn(cdp, spSid, `document.getElementById('activeChatChip').textContent`);
  check('Header', 'Connected chat chip', chipTxt.includes('Alice'), chipTxt);

  await evalIn(cdp, spSid, `(() => { const m = document.getElementById('spMaster'); m.checked = false; m.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await wait(300);
  const masterOff = await evalIn(cdp, waSid, `!document.documentElement.classList.contains('wa-studio-enabled') && !document.querySelector('.wa-studio-cap')`);
  check('Header', 'Master toggle OFF disables theme & caps', masterOff);
  await evalIn(cdp, spSid, `(() => { const m = document.getElementById('spMaster'); m.checked = true; m.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await wait(300);
  const masterOn = await evalIn(cdp, waSid, `document.documentElement.classList.contains('wa-studio-enabled') && document.querySelectorAll('.wa-studio-cap').length >= 3`);
  check('Header', 'Master toggle ON re-enables theme & caps', masterOn);

  await evalIn(cdp, spSid, `document.getElementById('btnCompare').click()`);
  await wait(200);
  const cmpOpen = await evalIn(cdp, waSid, `Boolean(document.querySelector('[data-wa-studio-compare="true"]'))`);
  await evalIn(cdp, spSid, `document.getElementById('btnCompare').click()`);
  await wait(160);
  const cmpClosed = await evalIn(cdp, waSid, `!document.querySelector('[data-wa-studio-compare="true"]')`);
  check('Header', 'A/B Compare button opens & closes', cmpOpen && cmpClosed, `open=${cmpOpen}, closed=${cmpClosed}`);

  // ==================== 2. STYLE TAB (5 packs + Chameleon + ALL 29 schema controls!) ====================
  await clickTab('style');
  for (const pk of ['floating-glass', 'imessage-pill', 'antigravity-zen', 'editorial-minimal', 'retro-terminal']) {
    await evalIn(cdp, spSid, `document.querySelector('#pane-style [data-pack="${pk}"]').click();`);
    await wait(200);
    const curPack = await evalIn(cdp, waSid, `document.documentElement.dataset.waStudioPack`);
    check('Style', `Pack button: ${pk}`, curPack === pk, curPack);
  }
  await evalIn(cdp, spSid, `document.getElementById('btnUndo').click()`);
  await wait(220);
  const afterUndo = await evalIn(cdp, waSid, `document.documentElement.dataset.waStudioPack`);
  await evalIn(cdp, spSid, `document.getElementById('btnRedo').click()`);
  await wait(220);
  const afterRedo = await evalIn(cdp, waSid, `document.documentElement.dataset.waStudioPack`);
  check('Header', 'Undo & Redo buttons revert & reapply pack', afterUndo === 'editorial-minimal' && afterRedo === 'retro-terminal', `undo=${afterUndo}, redo=${afterRedo}`);

  // Test all 29 CONTROL_SCHEMA controls INDIVIDUALLY!
  await evalIn(cdp, spSid, `document.querySelector('#pane-style [data-pack="floating-glass"]').click();`);
  await wait(220);
  const tokenExpect = [
    ['accent', '#ff3366', '--wa-studio-accent', '#ff3366'],
    ['navBg', '#112233', '--wa-studio-nav-bg', '#112233'],
    ['navAlpha', 0, '--wa-studio-nav-alpha', '0'],
    ['navBlur', 0, '--wa-studio-nav-blur', '0px'],
    ['headerBg', '#223344', '--wa-studio-header-bg', '#223344'],
    ['headerAlpha', 0.15, '--wa-studio-header-alpha', '0.15'],
    ['headerBlur', 8, '--wa-studio-header-blur', '8px'],
    ['sidebarBg', '#1a2b3c', '--wa-studio-sidebar-bg', '#1a2b3c'],
    ['sidebarAlpha', 0.25, '--wa-studio-sidebar-alpha', '0.25'],
    ['sidebarBlur', 6, '--wa-studio-sidebar-blur', '6px'],
    ['cardBg', '#202838', '--wa-studio-card-bg', '#202838'],
    ['cardAlpha', 0.41, '--wa-studio-card-alpha', '0.41'],
    ['composeBg', '#151925', '--wa-studio-compose-bg', '#151925'],
    ['composeAlpha', 0.53, '--wa-studio-compose-alpha', '0.53'],
    ['composeBlur', 11, '--wa-studio-compose-blur', '11px'],
    ['incomingBg', '#101820', '--wa-studio-in-bg-raw', '#101820'],
    ['incomingAlpha', 0.48, '--wa-studio-in-alpha', '0.48'],
    ['outgoingBg', '#1e3a8a', '--wa-studio-out-bg-raw', '#1e3a8a'],
    ['outgoingAlpha', 0.72, '--wa-studio-out-alpha', '0.72'],
    ['bubbleRadius', 24, '--wa-studio-bubble-radius', '24px'],
    ['cardRadius', 18, '--wa-studio-card-radius', '18px'],
    ['composeRadius', 30, '--wa-studio-compose-radius', '30px'],
    ['fontSize', 16.5, '--wa-studio-font-size', '16.5px'],
    ['msgSpacing', 12, '--wa-studio-msg-spacing', '12px'],
    ['glassBorderAlpha', 0.32, '--wa-studio-border-alpha', '0.32'],
    ['specularSheen', 0.44, '--wa-studio-sheen-alpha', '0.44'],
    ['parallaxStrength', 1.15, '--wa-studio-parallax-strength', '1.15'],
    ['animationSpeed', 1.5, '--wa-studio-anim-speed', '1.5'],
    ['wcagAutoContrast', false, '--wa-studio-wcag', '0'],
  ];
  for (const [k, v] of tokenExpect) {
    const r = await setCtrl(`token.${k}`, v);
    if (!r.found) check('Style', `token.${k}`, false, 'CONTROL MISSING');
  }
  await wait(650);
  const actualVars = await evalIn(cdp, waSid, `(() => {
    const cs = getComputedStyle(document.documentElement);
    const out = {};
    for (const [k, v, cssVar] of ${JSON.stringify(tokenExpect)}) out[cssVar] = cs.getPropertyValue(cssVar).trim();
    out._navBg = getComputedStyle(document.querySelector('.nav-wrap')).backgroundColor;
    out._outBg = getComputedStyle(document.querySelector('.paint-out')).backgroundColor;
    out._outRad = getComputedStyle(document.querySelector('.paint-out')).borderTopLeftRadius;
    return out;
  })()`);
  for (const [k, v, cssVar, exp] of tokenExpect) {
    check('Style', `token.${k} (${cssVar})`, actualVars[cssVar] === exp, `got=${actualVars[cssVar]} exp=${exp}`);
  }
  check('Style', 'Computed 0% nav clear & bubble paint', /0(\.0+)?\)/.test(actualVars._navBg) && actualVars._outBg.includes('30, 58, 138') && actualVars._outRad === '24px', `nav=${actualVars._navBg}, out=${actualVars._outBg}, rad=${actualVars._outRad}`);

  // Chameleon checkboxes & strength slider
  await evalIn(cdp, spSid, `(() => {
    const card = Array.from(document.querySelectorAll('#pane-style .card')).find(c => c.textContent.includes('Chameleon'));
    const cbs = card.querySelectorAll('input[type="checkbox"]');
    cbs[0].checked = true; cbs[0].dispatchEvent(new Event('change', { bubbles: true }));
    cbs[1].checked = false; cbs[1].dispatchEvent(new Event('change', { bubbles: true }));
    cbs[2].checked = true; cbs[2].dispatchEvent(new Event('change', { bubbles: true }));
    const rng = card.querySelector('input[type="range"]');
    rng.value = '0.85'; rng.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await wait(550);
  const chamDiag = await getDiag();
  check('Style', 'Chameleon toggles + strength slider', chamDiag.state.chameleon.enabled === true && chamDiag.state.chameleon.tintFx === false && chamDiag.state.fx.autoMatchWallpaper === true && chamDiag.state.chameleon.strength === 0.85, JSON.stringify({ cham: chamDiag.state.chameleon, autoMatch: chamDiag.state.fx.autoMatchWallpaper }));
  // Reset autoMatch off so later FX chip tests stay deterministic
  await evalIn(cdp, spSid, `(() => {
    const card = Array.from(document.querySelectorAll('#pane-style .card')).find(c => c.textContent.includes('Chameleon'));
    const cbs = card.querySelectorAll('input[type="checkbox"]');
    cbs[0].checked = false; cbs[0].dispatchEvent(new Event('change', { bubbles: true }));
    cbs[1].checked = true; cbs[1].dispatchEvent(new Event('change', { bubbles: true }));
    cbs[2].checked = false; cbs[2].dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await wait(300);

  // ==================== 3. MEDIA TAB (chat + sidebar uploads, slideshow, ALL sliders, vault buttons) ====================
  await clickTab('media');
  // Single image upload to chat
  await uploadViaInput('input[data-file-picker="chat"]', [pngWarm]);
  let md = await getDiag();
  check('Media', 'Chat single image Pick Files upload', md.state.media.chat.mode === 'image' && md.media.chat.frontOpacity === '1', `mode=${md.state.media.chat.mode}, op=${md.media.chat.frontOpacity}`);

  // Multi-image slideshow upload to chat
  await uploadViaInput('input[data-file-picker="chat"]', [pngWarm, pngCool, pngPink]);
  md = await getDiag();
  check('Media', 'Chat multi-image slideshow upload', md.state.media.chat.mode === 'slideshow' && md.state.media.chat.slides.length === 3, `slides=${md.state.media.chat.slides.length}`);

  // Folder input upload to sidebar (use a real folder path for webkitdirectory!)
  const sbFolder = path.join(TMP_DIR, 'sb_folder');
  fs.mkdirSync(sbFolder, { recursive: true });
  fs.copyFileSync(pngCool, path.join(sbFolder, 'cool.png'));
  fs.copyFileSync(pngPink, path.join(sbFolder, 'pink.png'));
  await uploadViaInput('input[data-folder-picker="sidebar"]', [sbFolder]);
  md = await getDiag();
  check('Media', 'Sidebar folder/multi slideshow upload', md.state.media.sidebar.mode === 'slideshow' && md.state.media.sidebar.slides.length === 2, `slides=${md.state.media.sidebar.slides.length}`);

  // Next Slide buttons (chat & sidebar)
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-media button')).filter(b => b.textContent === 'Next Slide').forEach(b => b.click());`);
  await wait(450);
  md = await getDiag();
  check('Media', 'Next Slide buttons advance chat & sidebar', md.media.chat.slideIndex === 1 && md.media.sidebar.slideIndex === 1, `chat=${md.media.chat.slideIndex}, side=${md.media.sidebar.slideIndex}`);

  // ALL Media sliders, selects, checkboxes on BOTH chat & sidebar
  for (const s of ['chat', 'sidebar']) {
    await setCtrl(`media.${s}.fit`, 'cover');
    await setCtrl(`media.${s}.zoom`, 128);
    await setCtrl(`media.${s}.dim`, 0.44);
    await setCtrl(`media.${s}.blur`, 5);
    await setCtrl(`media.${s}.intervalSec`, 18);
    await setCtrl(`media.${s}.transitionMs`, 450);
    await setCtrl(`media.${s}.shuffle`, true);
    await setCtrl(`media.${s}.blurOverscan`, false);
    await setCtrl(`media.${s}.pauseWhenHidden`, false);
  }
  await wait(700);
  md = await getDiag();
  for (const s of ['chat', 'sidebar']) {
    const c = md.state.media[s];
    check('Media', `All 9 controls on ${s}`, c.fit === 'cover' && c.zoom === 128 && c.dim === 0.44 && c.blur === 5 && c.intervalSec === 18 && c.transitionMs === 450 && c.shuffle === true && c.blurOverscan === false && c.pauseWhenHidden === false, JSON.stringify({ fit: c.fit, zoom: c.zoom, dim: c.dim, blur: c.blur, int: c.intervalSec, tr: c.transitionMs, shuf: c.shuffle, ov: c.blurOverscan, pwh: c.pauseWhenHidden }));
  }

  // Vault quick-apply buttons: Chat & Side & Delete
  const vaultCountBefore = (await getDiag()).mediaList.length;
  await evalIn(cdp, spSid, `document.querySelector('#pane-media .media-item button[title="Apply to Chat Background"]')?.click();`);
  await wait(300);
  await evalIn(cdp, spSid, `document.querySelector('#pane-media .media-item button[title="Apply to Sidebar Background"]')?.click();`);
  await wait(350);
  md = await getDiag();
  check('Media', 'Vault quick-apply Chat & Side buttons', md.state.media.chat.mode === 'image' && md.state.media.sidebar.mode === 'image');

  await evalIn(cdp, spSid, `document.querySelector('#pane-media .media-item .btn-danger')?.click();`);
  await wait(350);
  const vaultCountAfter = (await getDiag()).mediaList.length;
  check('Media', 'Vault asset delete (×) button', vaultCountAfter === vaultCountBefore - 1, `${vaultCountBefore} -> ${vaultCountAfter}`);

  // Mode dropdown switch + Clear Surface buttons
  await setCtrl('media.chat.mode', 'none');
  await wait(250);
  md = await getDiag();
  check('Media', 'Mode dropdown -> none clears chat surface', md.state.media.chat.mode === 'none' && md.media.chat.mode === 'none');
  // Clear Surface buttons (click chat then fresh sidebar button after DOM re-render)
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-media button')).filter(b => b.textContent === 'Clear Surface')[0]?.click();`);
  await wait(250);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-media button')).filter(b => b.textContent === 'Clear Surface')[1]?.click();`);
  await wait(300);
  md = await getDiag();
  check('Media', 'Clear Surface buttons clear both surfaces', md.state.media.chat.mode === 'none' && md.state.media.sidebar.mode === 'none', `chat=${md.state.media.chat.mode}, side=${md.state.media.sidebar.mode}`);

  // ==================== 4. FX TAB (9 chips, selects, 5 sliders, 7 toggles, 2 buttons, Audio) ====================
  await clickTab('fx');
  for (const fx of ['off', 'snow', 'rain', 'sakura', 'autumn', 'fireflies', 'aurora', 'bokeh', 'rain-glass']) {
    await evalIn(cdp, spSid, `document.querySelector('#pane-fx [data-fx="${fx}"]').click();`);
    await wait(220);
    const cur = (await getDiag()).effective.chatFx;
    check('FX', `Mode chip: ${fx}`, cur === fx, cur);
  }
  await evalIn(cdp, spSid, `document.querySelector('#pane-fx [data-fx="snow"]').click();`);
  await wait(200);

  // Sidebar FX select & Per-chat FX override select
  await evalIn(cdp, spSid, `(() => {
    const rows = Array.from(document.querySelectorAll('#pane-fx .row'));
    const sbSel = rows.find(r => r.textContent.includes('Sidebar FX')).querySelector('select');
    sbSel.value = 'fireflies'; sbSel.dispatchEvent(new Event('change', { bubbles: true }));
    const chSel = rows.find(r => r.textContent.includes('This Chat FX')).querySelector('select');
    chSel.value = 'sakura'; chSel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await wait(350);
  let fxd = await getDiag();
  check('FX', 'Sidebar FX & This Chat FX selects', fxd.effective.sidebarFx === 'fireflies' && fxd.effective.chatFx === 'sakura', `side=${fxd.effective.sidebarFx}, chat=${fxd.effective.chatFx}`);
  // Reset per-chat back to inherit
  await evalIn(cdp, spSid, `(() => {
    const chSel = Array.from(document.querySelectorAll('#pane-fx .row')).find(r => r.textContent.includes('This Chat FX')).querySelector('select');
    chSel.value = 'inherit'; chSel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await wait(200);

  // All 5 FX sliders + 7 FX checkboxes + Auto-rotate select
  await setCtrl('fx.density', 1.6);
  await setCtrl('fx.speed', 1.4);
  await setCtrl('fx.fpsCap', 30);
  await setCtrl('fx.capAccumulation', 0.2);
  await setCtrl('fx.dripChance', 0.8);
  await wait(450);
  const path20 = await evalIn(cdp, waSid, `document.querySelector('.wa-studio-cap-bubble svg path')?.getAttribute('d') || ''`);
  await setCtrl('fx.capAccumulation', 1.0);
  await setCtrl('fx.composeAtmosphere', false);
  await setCtrl('fx.preferWorker', false);
  await setCtrl('fx.keywordBursts', false);
  await setCtrl('fx.enterPulse', false);
  await setCtrl('fx.typingWave', false);
  await setCtrl('fx.chatEnterAnim', false);
  await setCtrl('fx.autoMatchWallpaper', true);
  await evalIn(cdp, spSid, `(() => {
    const rs = Array.from(document.querySelectorAll('#pane-fx .row')).find(r => r.textContent.includes('Auto-rotate')).querySelector('select');
    rs.value = '10'; rs.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await wait(600);
  fxd = await getDiag();
  const path100 = await evalIn(cdp, waSid, `document.querySelector('.wa-studio-cap-bubble svg path')?.getAttribute('d') || ''`);
  const frameGone = await evalIn(cdp, waSid, `!document.querySelector('.wa-studio-fx-frame')`);
  const fxOk = fxd.state.fx.density === 1.6 && fxd.state.fx.speed === 1.4 && fxd.state.fx.fpsCap === 30 &&
    fxd.state.fx.capAccumulation === 1 && fxd.state.fx.dripChance === 0.8 &&
    fxd.state.fx.composeAtmosphere === false && fxd.state.fx.preferWorker === false &&
    fxd.state.fx.keywordBursts === false && fxd.state.fx.enterPulse === false &&
    fxd.state.fx.typingWave === false && fxd.state.fx.chatEnterAnim === false &&
    fxd.state.fx.autoMatchWallpaper === true && fxd.state.fx.autoRotateMinutes === 10 &&
    path20 !== path100 && frameGone;
  check('FX', 'All 5 FX sliders, 7 checkboxes, auto-rotate & live cap SVG resize', fxOk, JSON.stringify({ fx: fxd.state.fx, capDiff: path20 !== path100, frameGone }));

  // Restore defaults for burst & mood buttons
  await setCtrl('fx.composeAtmosphere', true);
  await setCtrl('fx.keywordBursts', true);
  await setCtrl('fx.preferWorker', true);
  await setCtrl('fx.autoMatchWallpaper', false);
  await wait(300);
  const b0 = (await getDiag()).fx.burstCount;
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-fx button')).find(b => b.textContent.includes('Test Celebratory Burst')).click();`);
  await wait(250);
  const b1 = (await getDiag()).fx.burstCount;
  check('FX', 'Test Celebratory Burst button', b1 > b0, `${b0} -> ${b1}`);

  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-fx button')).find(b => b.textContent.includes('Switch to Next Fitting FX')).click();`);
  await wait(250);
  const moodStatus = await evalIn(cdp, spSid, `document.getElementById('statusBar').textContent`);
  check('FX', 'Switch to Next Fitting FX button', moodStatus.includes('Switched mood FX'), moodStatus);

  // Audio card: scope explicitly to the Ambient Audio card!
  for (const m of ['Rain', 'Fireplace', 'Wind', 'Off']) {
    await evalIn(cdp, spSid, `(() => {
      const card = Array.from(document.querySelectorAll('#pane-fx .card')).find(c => c.textContent.includes('Ambient Audio'));
      Array.from(card.querySelectorAll('button')).find(b => b.textContent === '${m}').click();
    })()`);
    await wait(160);
    const ad = (await getDiag()).audio;
    check('Audio', `Soundscape button: ${m}`, m === 'Off' ? !ad.active : (ad.active && ad.mode === m.toLowerCase()), JSON.stringify(ad));
  }
  await setCtrl('audio.volume', 0.65);
  await setCtrl('audio.autoDuck', false);
  await wait(500);
  const audSt = (await getDiag()).state.audio;
  check('Audio', 'Volume slider & Auto-duck checkbox', audSt.volume === 0.65 && audSt.autoDuck === false, JSON.stringify(audSt));

  // ==================== 5. SCENES TAB (5 presets, autoTimeOfDay, weather select, 4 UX toggles, 4 buttons) ====================
  await clickTab('scenes');
  for (const label of ['Morning', 'Day', 'Sunset', 'Night', 'Manual']) {
    await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-scenes button')).find(b => b.textContent.startsWith('${label}')).click();`);
    await wait(200);
    const sc = (await getDiag()).state.scenes.activeScene;
    check('Scenes', `Preset button: ${label}`, sc === label.toLowerCase(), sc);
  }
  await evalIn(cdp, spSid, `(() => {
    const cb = Array.from(document.querySelectorAll('#pane-scenes .row')).find(r => r.textContent.includes('Auto Time-of-Day')).querySelector('input');
    cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true }));
    const ws = Array.from(document.querySelectorAll('#pane-scenes .row')).find(r => r.textContent.includes('Weather / Season')).querySelector('select');
    ws.value = 'rain'; ws.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await wait(300);
  const scD = await getDiag();
  check('Scenes', 'Auto Time-of-Day & Weather select (rain)', scD.state.scenes.autoTimeOfDay === true && scD.effective.chatFx === 'rain', `fx=${scD.effective.chatFx}`);

  // All 4 UX toggles
  await evalIn(cdp, spSid, `(() => {
    const rows = Array.from(document.querySelectorAll('#pane-scenes .row'));
    const set = (lbl, v) => { const c = rows.find(r => r.textContent.includes(lbl)).querySelector('input'); c.checked = v; c.dispatchEvent(new Event('change', { bubbles: true })); };
    set('Zen Focus', true); set('Privacy Blur', true); set('Unread badge', false); set('Startup splash', false);
  })()`);
  await wait(300);
  const uxD = await getDiag();
  const uxCls = await evalIn(cdp, waSid, `({ focus: document.documentElement.classList.contains('wa-studio-focus'), privacy: document.documentElement.classList.contains('wa-studio-privacy') })`);
  check('Scenes', 'All 4 UX toggles', uxCls.focus && uxCls.privacy && uxD.state.ux.showUnreadGlow === false && uxD.state.ux.splashEnabled === false, JSON.stringify({ ...uxCls, unread: uxD.state.ux.showUnreadGlow, splash: uxD.state.ux.splashEnabled }));
  // Reset focus/privacy back off
  await evalIn(cdp, spSid, `(() => {
    const rows = Array.from(document.querySelectorAll('#pane-scenes .row'));
    const set = (lbl, v) => { const c = rows.find(r => r.textContent.includes(lbl)).querySelector('input'); c.checked = v; c.dispatchEvent(new Event('change', { bubbles: true })); };
    set('Zen Focus', false); set('Privacy Blur', false); set('Unread badge', true); set('Startup splash', true);
  })()`);
  await wait(200);

  // 4 Action buttons: Ctrl+K Palette, Point & Paint, Save Snapshot A, A/B Compare
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-scenes button')).find(b => b.textContent.includes('Ctrl+K')).click();`);
  await wait(200);
  const palOpen = await evalIn(cdp, waSid, `Boolean(document.querySelector('[data-wa-studio-palette="true"]'))`);
  await evalIn(cdp, waSid, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-scenes button')).find(b => b.textContent.includes('Point & Paint')).click();`);
  await wait(200);
  const inspOpen = await evalIn(cdp, waSid, `Boolean(document.querySelector('.was-inspect-banner'))`);
  await evalIn(cdp, waSid, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-scenes button')).find(b => b.textContent.includes('Save Snapshot A')).click();`);
  await wait(200);
  const hasSnap = (await getDiag()).history.hasSnapshotA;
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-scenes button')).find(b => b.textContent.includes('A/B Compare')).click();`);
  await wait(200);
  const cmpAct = await evalIn(cdp, waSid, `Boolean(document.querySelector('[data-wa-studio-compare="true"]'))`);
  await evalIn(cdp, waSid, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
  check('Scenes', 'Action buttons (Palette, Point & Paint, Snapshot A, Compare)', palOpen && inspOpen && hasSnap && cmpAct, JSON.stringify({ palOpen, inspOpen, hasSnap, cmpAct }));

  // ==================== 6. RULES TAB (Add + Match + Remove) ====================
  await clickTab('rules');
  await evalIn(cdp, spSid, `(() => {
    const inputs = document.querySelectorAll('#pane-rules input[type="text"]');
    const selects = document.querySelectorAll('#pane-rules select');
    inputs[0].value = 'Fav Sakura';
    selects[0].value = 'favorites';
    selects[1].value = 'sakura';
    document.querySelector('#pane-rules .btn-primary').click();
  })()`);
  await wait(300);
  const rAdded = (await getDiag()).state.rules.length;
  await evalIn(cdp, spSid, `document.querySelector('#pane-rules .btn-danger')?.click();`);
  await wait(250);
  const rRemoved = (await getDiag()).state.rules.length;
  check('Rules', 'Add & Remove Rule buttons', rAdded === 1 && rRemoved === 0, `added=${rAdded}, afterRemove=${rRemoved}`);

  // ==================== 7. SYSTEM TAB (Sweep, Clear, Highlight, Scan, Bundle Export/Import) ====================
  await clickTab('system');
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-system button')).find(b => b.textContent === 'Highlight Regions').click();`);
  await wait(200);
  const hlN = await evalIn(cdp, waSid, `document.querySelectorAll('.was-hl-box').length`);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-system button')).find(b => b.textContent === 'Refresh Scan').click();`);
  await wait(250);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-system button')).find(b => b.textContent === 'Download .watheme').click();`);
  await wait(450);
  const bunLen = await evalIn(cdp, spSid, `document.querySelector('textarea.bundle-box').value.length`);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-system button')).find(b => b.textContent === 'Import Textarea JSON').click();`);
  await wait(450);
  const bunStat = await evalIn(cdp, spSid, `document.getElementById('statusBar').textContent`);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-system button')).find(b => b.textContent === 'Sweep Orphans').click();`);
  await wait(300);
  const swStat = await evalIn(cdp, spSid, `document.getElementById('statusBar').textContent`);
  await evalIn(cdp, spSid, `Array.from(document.querySelectorAll('#pane-system button')).find(b => b.textContent === 'Clear Media Vault').click();`);
  await wait(300);
  const vaultZero = (await getDiag()).mediaList.length;
  check('System', 'Highlight, Refresh Scan, Export, Import, Sweep, Clear Vault', hlN >= 6 && bunLen > 100 && bunStat.includes('Imported') && swStat.includes('Swept') && vaultZero === 0, JSON.stringify({ hlN, bunLen, bunStat, swStat, vaultZero }));

  await cdp.send('Target.closeTarget', { targetId: spId });

  // ==================== 8. QUICK POPUP (ALL buttons!) ====================
  const { targetId: popId } = await cdp.send('Target.createTarget', { url: `chrome-extension://${extId}/${EXT_PREFIX}popup.html` });
  const { sessionId: popSid } = await cdp.send('Target.attachToTarget', { targetId: popId, flatten: true });
  await cdp.send('Runtime.enable', {}, popSid);
  await wait(450);

  for (const s of ['morning', 'day', 'sunset', 'night']) {
    await evalIn(cdp, popSid, `document.querySelector('#sceneGrid [data-scene="${s}"]').click();`);
    await wait(160);
    const cur = (await getDiag()).state.scenes.activeScene;
    check('Popup', `Scene chip: ${s}`, cur === s, cur);
  }
  for (const fx of ['off', 'snow', 'rain', 'sakura', 'autumn', 'fireflies', 'aurora', 'bokeh', 'rain-glass']) {
    await evalIn(cdp, popSid, `document.querySelector('#fxGrid [data-fx="${fx}"]').click();`);
    await wait(160);
    const cur = (await getDiag()).state.fx.mode;
    check('Popup', `FX chip: ${fx}`, cur === fx, cur);
  }
  await evalIn(cdp, popSid, `document.getElementById('btnPrivacy').click(); document.getElementById('btnFocus').click(); document.getElementById('btnChameleon').click();`);
  await wait(300);
  const pTogs = (await getDiag()).state;
  check('Popup', 'Privacy / Focus / Chameleon toggles', pTogs.ux.privacyBlur && pTogs.ux.focusMode && pTogs.chameleon.enabled);
  await evalIn(cdp, popSid, `document.getElementById('masterToggle').click();`);
  await wait(220);
  const pMasterOff = !(await getDiag()).state.enabled;
  await evalIn(cdp, popSid, `document.getElementById('masterToggle').click();`);
  await wait(220);
  const pMasterOn = (await getDiag()).state.enabled;
  check('Popup', 'Master toggle OFF -> ON', pMasterOff && pMasterOn);
  await evalIn(cdp, popSid, `document.getElementById('btnPalette').click();`);
  await wait(200);
  const pPal = await evalIn(cdp, waSid, `Boolean(document.querySelector('[data-wa-studio-palette="true"]'))`);
  await evalIn(cdp, waSid, `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
  await evalIn(cdp, popSid, `document.getElementById('btnInspect').click();`);
  await wait(200);
  const pInsp = await evalIn(cdp, waSid, `Boolean(document.querySelector('.was-inspect-banner'))`);
  check('Popup', 'Palette & Point & Paint launch buttons', pPal && pInsp);
  await cdp.send('Target.closeTarget', { targetId: popId });

  // ==================== 9. CHROME EXTENSION ERROR VIEWER ====================
  const { targetId: errId } = await cdp.send('Target.createTarget', { url: `chrome://extensions/?errors=${extId}` });
  const { sessionId: errSid } = await cdp.send('Target.attachToTarget', { targetId: errId, flatten: true });
  await cdp.send('Runtime.enable', {}, errSid);
  await wait(350);
  const extErrs = await evalIn(cdp, errSid, `(async () => {
    const info = await new Promise((res, rej) => chrome.developerPrivate.getExtensionInfo(${JSON.stringify(extId)}, (x) => chrome.runtime.lastError ? rej(chrome.runtime.lastError) : res(x)));
    return { runtime: (info?.runtimeErrors || []).map(e => e.message), manifest: (info?.manifestErrors || []).map(e => e.message) };
  })()`);
  check('ChromeErrors', 'Zero runtime & manifest errors', extErrs.runtime.length === 0 && extErrs.manifest.length === 0, JSON.stringify(extErrs));
  await cdp.send('Target.closeTarget', { targetId: errId });

  const failed = audit.filter((a) => !a.ok);
  console.log(`\nFULL UI AUDIT SUMMARY: ${audit.length - failed.length}/${audit.length} passed, consoleErrors=${consoleErrors.length}`);
  if (consoleErrors.length) console.log('CONSOLE ERRORS:', consoleErrors);
  if (failed.length || consoleErrors.length) process.exitCode = 1;
} finally {
  if (cdp) cdp.close();
  if (proc) { try { proc.kill('SIGTERM'); } catch {} }
  await wait(250);
  try { fs.rmSync(TMP_DIR, { recursive: true, force: true }); } catch {}
}
