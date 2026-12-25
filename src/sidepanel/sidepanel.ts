import {
  ALL_FX_MODES,
  CONTROL_SCHEMA,
  ChatRule,
  DEFAULT_STATE,
  FX_LABELS,
  FxMode,
  MediaMeta,
  RuleMatchType,
  STYLE_PACKS,
  STORAGE_KEYS,
  SceneId,
  SoundMode,
  StudioState,
  StylePackId,
  ThemeTokens,
  WeatherSync,
  makeId,
  sanitizeState,
} from '../schema/tokens';
import { SCENE_PRESETS } from '../core/scenes';
import { formatBytes } from '../core/telemetry';

let state: StudioState = structuredClone(DEFAULT_STATE);
let diag: Record<string, unknown> | null = null;
let statusMsg = 'Ready';
let activeTab = 'style';
let connState: 'connected' | 'no-tab' | 'stale-tab' = 'no-tab';
let reconnectTimer: ReturnType<typeof setInterval> | null = null;
let lastBundlePreview: { name: string; preview: string[]; mediaCount: number } | null = null;
let persistTimer: ReturnType<typeof setTimeout> | null = null;
let previewTimer: ReturnType<typeof setTimeout> | null = null;
let localSeq = 0;
let pendingSyncCount = 0;
let syncChain: Promise<void> = Promise.resolve();

function setStatus(msg: string): void {
  statusMsg = msg;
  const el = document.getElementById('statusBar');
  if (el) el.textContent = msg;
}

function escHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) =>
    ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;',
  );
}

async function getWaTab(): Promise<chrome.tabs.Tab | null> {
  try {
    const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
    return tabs.find((t) => t.active) || tabs[0] || null;
  } catch {
    return null;
  }
}

async function sendToWa(msg: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const tab = await getWaTab();
  if (!tab?.id) return null;
  try {
    return (await chrome.tabs.sendMessage(tab.id, msg)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function flushTimers(): void {
  if (persistTimer) { clearTimeout(persistTimer); persistTimer = null; }
  if (previewTimer) { clearTimeout(previewTimer); previewTimer = null; }
}

function enqueueStateSync(snapshot: StudioState, recordHistory: boolean): Promise<void> {
  pendingSyncCount++;
  syncChain = syncChain.then(async () => {
    try {
      const ack = await sendToWa({ type: 'SET_STATE', state: snapshot, scope: 'all', recordHistory });
      if (!ack?.ok) {
        await chrome.storage.local.set({ [STORAGE_KEYS.STATE]: snapshot });
      }
    } finally {
      pendingSyncCount = Math.max(0, pendingSyncCount - 1);
    }
  }).catch(() => undefined);
  return syncChain;
}

async function commitAndSync(immediate = false): Promise<void> {
  localSeq++;
  // Guarantee strictly monotonic timestamp even for multiple clicks within the same millisecond!
  state.updatedAt = Math.max(Date.now(), (state.updatedAt || 0) + 1);
  const snapshot = structuredClone(state);
  if (immediate) {
    flushTimers();
    // Serialized SET_STATE prevents rapid toggles from racing or reverting via stale GET_DIAGNOSTIC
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

// Compact base64 chunked transfer from Side Panel -> WA Web tab OPFS/IDB vault (~4x smaller JSON than number[])
function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    bin += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(bin);
}

async function uploadFileToWaVault(file: File): Promise<MediaMeta | null> {
  const kind: 'image' | 'video' = file.type.startsWith('video/') ? 'video' : 'image';
  const buf = new Uint8Array(await file.arrayBuffer());
  const chunkSize = 256 * 1024;
  const totalChunks = Math.max(1, Math.ceil(buf.length / chunkSize));
  const uploadId = makeId('upl');

  const begin = await sendToWa({
    type: 'UPLOAD_BEGIN',
    uploadId,
    name: file.name || `${kind}-${Date.now()}`,
    mime: file.type || (kind === 'video' ? 'video/mp4' : 'image/png'),
    kind,
    totalChunks,
  });
  if (!begin?.ok) return null;

  for (let i = 0; i < totalChunks; i++) {
    const b64 = bytesToBase64(buf.subarray(i * chunkSize, (i + 1) * chunkSize));
    const ok = await sendToWa({ type: 'UPLOAD_CHUNK', uploadId, index: i, bytes: b64 });
    if (!ok?.ok) return null;
  }
  const done = await sendToWa({ type: 'UPLOAD_COMMIT', uploadId });
  return done?.ok ? (done.meta as MediaMeta) : null;
}

function makeSliderRow(
  label: string,
  value: number,
  min: number,
  max: number,
  step: number,
  fmt: (v: number) => string,
  onChange: (v: number) => void,
  ctrlKey?: string,
): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'row';
  const lbl = document.createElement('label');
  lbl.textContent = label;
  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  if (ctrlKey) input.dataset.ctrl = ctrlKey;
  const val = document.createElement('span');
  val.className = 'val';
  val.textContent = fmt(value);
  input.oninput = () => {
    const n = Number(input.value);
    val.textContent = fmt(n);
    onChange(n);
  };
  row.append(lbl, input, val);
  return row;
}

function makeColorRow(label: string, value: string, onChange: (v: string) => void, ctrlKey?: string): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'row';
  const lbl = document.createElement('label');
  lbl.textContent = label;
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;align-items:center;gap:6px;';
  const hex = document.createElement('span');
  hex.className = 'val';
  hex.textContent = value;
  hex.style.width = '58px';
  const input = document.createElement('input');
  input.type = 'color';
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

function makeCheckRow(label: string, checked: boolean, onChange: (v: boolean) => void, ctrlKey?: string): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'row';
  const lbl = document.createElement('label');
  lbl.textContent = label;
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = checked;
  cb.style.accentColor = '#38d9a9';
  if (ctrlKey) cb.dataset.ctrl = ctrlKey;
  cb.onchange = () => onChange(cb.checked);
  row.append(lbl, cb);
  return row;
}

function renderHeader(): void {
  (document.getElementById('spMaster') as HTMLInputElement).checked = state.enabled;
  const hist = (diag?.history as { undoCount?: number; redoCount?: number } | undefined) || {};
  document.getElementById('undoCnt')!.textContent = String(hist.undoCount || 0);
  document.getElementById('redoCnt')!.textContent = String(hist.redoCount || 0);
  const chip = document.getElementById('activeChatChip')!;
  const chat = diag?.chat as { displayName?: string; kind?: string } | undefined;
  if (connState === 'connected' && diag) {
    chip.textContent = chat?.displayName ? `${chat.displayName} (${chat.kind || 'id'})` : 'Connected · pick a chat';
    chip.style.color = '#38d9a9';
    chip.style.cursor = 'default';
    chip.title = '';
  } else if (connState === 'stale-tab') {
    chip.textContent = 'Click to reload WA tab';
    chip.style.color = '#fbbf24';
    chip.style.cursor = 'pointer';
    chip.title = 'Extension updated — click to refresh web.whatsapp.com';
  } else {
    chip.textContent = 'Open web.whatsapp.com';
    chip.style.color = '#94a3b8';
    chip.style.cursor = 'default';
    chip.title = '';
  }
}

function renderStylePane(): void {
  const el = document.getElementById('pane-style')!;
  el.innerHTML = '';

  // 5 Style Packs
  const packCard = document.createElement('div');
  packCard.className = 'card';
  packCard.innerHTML = '<div class="card-title">Style Packs (5 Curated Themes)</div>';
  const pg = document.createElement('div');
  pg.className = 'pack-grid';
  for (const id of Object.keys(STYLE_PACKS) as StylePackId[]) {
    const p = STYLE_PACKS[id];
    const btn = document.createElement('button');
    btn.className = `pack-card${state.pack === id ? ' active' : ''}`;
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

  // Chameleon Auto-Theming
  const chamCard = document.createElement('div');
  chamCard.className = 'card';
  chamCard.innerHTML = '<div class="card-title">Chameleon Wallpaper Palette</div>';
  chamCard.appendChild(makeCheckRow('Extract palette from wallpaper', state.chameleon.enabled, (v) => {
    state.chameleon.enabled = v;
    void commitAndSync(true);
  }));
  chamCard.appendChild(makeCheckRow('Chameleon tints Weather FX', state.chameleon.tintFx, (v) => {
    state.chameleon.tintFx = v;
    void commitAndSync(true);
  }));
  chamCard.appendChild(makeCheckRow('Auto-match FX to wallpaper mood', state.fx.autoMatchWallpaper, (v) => {
    state.fx.autoMatchWallpaper = v;
    void commitAndSync(true);
  }));
  chamCard.appendChild(makeSliderRow('Morph strength', state.chameleon.strength, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => {
    state.chameleon.strength = v;
    void commitAndSync(false);
  }));
  const pal = diag?.chameleonPalette as { dominant?: string; accent?: string; surface?: string } | null;
  if (pal?.accent) {
    const sw = document.createElement('div');
    sw.className = 'row';
    sw.innerHTML = `<span class="muted">Extracted swatches</span><span style="display:flex;gap:4px;">
      <i style="width:16px;height:16px;border-radius:4px;background:${pal.surface};border:1px solid #fff3"></i>
      <i style="width:16px;height:16px;border-radius:4px;background:${pal.dominant};border:1px solid #fff3"></i>
      <i style="width:16px;height:16px;border-radius:4px;background:${pal.accent};border:1px solid #fff3"></i>
    </span>`;
    chamCard.appendChild(sw);
  }
  el.appendChild(chamCard);

  // Auto-generated Glass Surfaces & Bubbles/Feel controls directly from declarative CONTROL_SCHEMA
  const patchTok = (k: keyof ThemeTokens, v: string | number | boolean) => {
    (state.tokens as unknown as Record<string, unknown>)[k] = v;
    // Manual slider/color tweak exits active Scene preset so presets never silently overwrite user edits!
    if (state.scenes.activeScene !== 'manual' || state.scenes.autoTimeOfDay) {
      state.scenes.activeScene = 'manual';
      state.scenes.autoTimeOfDay = false;
    }
    void commitAndSync(false);
  };
  const renderSchemaGroup = (group: 'surface' | 'bubble', title: string) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.schemaGroup = group;
    card.innerHTML = `<div class="card-title">${title}</div>`;
    for (const ctrl of CONTROL_SCHEMA.filter((c) => c.group === group)) {
      const cur = state.tokens[ctrl.key];
      const keyAttr = `token.${ctrl.key}`;
      if (ctrl.type === 'color') {
        card.appendChild(makeColorRow(ctrl.label, String(cur), (v) => patchTok(ctrl.key, v), keyAttr));
      } else if (ctrl.type === 'boolean') {
        card.appendChild(makeCheckRow(ctrl.label, Boolean(cur), (v) => patchTok(ctrl.key, v), keyAttr));
      } else {
        const fmt = (v: number) =>
          ctrl.unit === '%' ? `${Math.round(v * 100)}%`
            : ctrl.unit === 'px' ? `${v}px`
            : ctrl.unit === 'x' ? `${v.toFixed(2)}x`
            : v.toFixed(2);
        card.appendChild(makeSliderRow(ctrl.label, Number(cur), ctrl.min!, ctrl.max!, ctrl.step!, fmt, (v) => patchTok(ctrl.key, v), keyAttr));
      }
    }
    return card;
  };
  el.appendChild(renderSchemaGroup('surface', 'Glass Surfaces & Opacity'));
  el.appendChild(renderSchemaGroup('bubble', 'Bubbles, Contrast & Depth'));
}

function buildMediaSurfaceCard(surface: 'chat' | 'sidebar', title: string): HTMLDivElement {
  const cfg = state.media[surface];
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `<div class="card-title">${title}</div>`;

  const modeRow = document.createElement('div');
  modeRow.className = 'row';
  modeRow.innerHTML = '<label>Mode</label>';
  const modeSel = document.createElement('select');
  modeSel.dataset.ctrl = `media.${surface}.mode`;
  for (const m of ['none', 'image', 'video', 'slideshow'] as const) {
    const o = document.createElement('option');
    o.value = m; o.textContent = m; o.selected = cfg.mode === m;
    modeSel.appendChild(o);
  }
  modeSel.onchange = () => {
    state.media[surface].mode = modeSel.value as typeof cfg.mode;
    void commitAndSync(true);
    renderMediaPane();
  };
  modeRow.appendChild(modeSel);
  card.appendChild(modeRow);

  const handleBatchUpload = async (rawFiles: File[]) => {
    const files = rawFiles.filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
    if (!files.length) {
      setStatus('No supported image/video files selected.');
      return;
    }
    if (connState !== 'connected') {
      setStatus('Open & reload web.whatsapp.com before uploading wallpapers.');
      return;
    }
    setStatus(`Uploading ${files.length} file(s) into OPFS/IDB vault…`);
    const ids: string[] = [];
    let firstVid: string | null = null;
    for (const f of files) {
      const meta = await uploadFileToWaVault(f);
      if (meta) {
        if (meta.kind === 'video' && !firstVid) firstVid = meta.id;
        else ids.push(meta.id);
      }
    }
    const storedCount = ids.length + (firstVid ? 1 : 0);
    if (storedCount === 0) {
      setStatus('Upload failed — reload web.whatsapp.com and try again.');
      return;
    }
    const live = state.media[surface];
    if (firstVid && ids.length === 0) {
      live.mode = 'video';
      live.videoId = firstVid;
    } else if (ids.length === 1) {
      live.mode = 'image';
      live.mediaId = ids[0];
    } else if (ids.length > 1) {
      live.mode = 'slideshow';
      live.slides = ids;
    }
    await commitAndSync(true);
    renderMediaPane();
    setStatus(`Stored ${storedCount} asset(s) to ${surface} surface.`);
  };

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.multiple = true;
  fileInput.accept = 'image/*,video/*';
  fileInput.dataset.filePicker = surface;
  fileInput.style.display = 'none';
  fileInput.onchange = () => { void handleBatchUpload(Array.from(fileInput.files || [])); };

  const folderInput = document.createElement('input');
  folderInput.type = 'file';
  folderInput.multiple = true;
  folderInput.setAttribute('webkitdirectory', '');
  folderInput.accept = 'image/*,video/*';
  folderInput.dataset.folderPicker = surface;
  folderInput.style.display = 'none';
  folderInput.onchange = () => { void handleBatchUpload(Array.from(folderInput.files || [])); };

  const pickRow = document.createElement('div');
  pickRow.className = 'grid-2';
  const fBtn = document.createElement('button');
  fBtn.className = 'chip-btn';
  fBtn.textContent = 'Pick Files';
  fBtn.onclick = () => fileInput.click();
  const dirBtn = document.createElement('button');
  dirBtn.className = 'chip-btn';
  dirBtn.textContent = 'Import Folder';
  dirBtn.onclick = () => folderInput.click();
  pickRow.append(fBtn, dirBtn);
  card.append(fileInput, folderInput, pickRow);

  const fitRow = document.createElement('div');
  fitRow.className = 'row';
  fitRow.innerHTML = '<label>Fit mode</label>';
  const fitSel = document.createElement('select');
  fitSel.dataset.ctrl = `media.${surface}.fit`;
  for (const [val, txt] of [['auto-trim', 'Smart Auto-Trim'], ['cover', 'Full-Bleed Cover']] as const) {
    const o = document.createElement('option');
    o.value = val; o.textContent = txt; o.selected = cfg.fit === val;
    fitSel.appendChild(o);
  }
  fitSel.onchange = () => { state.media[surface].fit = fitSel.value as 'auto-trim' | 'cover'; void commitAndSync(true); };
  fitRow.appendChild(fitSel);
  card.appendChild(fitRow);

  card.append(
    makeSliderRow('Zoom', cfg.zoom, 100, 200, 2, (v) => `${v}%`, (v) => { state.media[surface].zoom = v; void commitAndSync(false); }, `media.${surface}.zoom`),
    makeSliderRow('Dim', cfg.dim, 0, 0.85, 0.02, (v) => `${Math.round(v * 100)}%`, (v) => { state.media[surface].dim = v; void commitAndSync(false); }, `media.${surface}.dim`),
    makeSliderRow('Blur', cfg.blur, 0, 24, 1, (v) => `${v}px`, (v) => { state.media[surface].blur = v; void commitAndSync(false); }, `media.${surface}.blur`),
    makeSliderRow('Interval (s)', cfg.intervalSec, 2, 120, 1, (v) => `${v}s`, (v) => { state.media[surface].intervalSec = v; void commitAndSync(false); }, `media.${surface}.intervalSec`),
    makeSliderRow('Crossfade (ms)', cfg.transitionMs, 0, 2500, 50, (v) => `${v}`, (v) => { state.media[surface].transitionMs = v; void commitAndSync(false); }, `media.${surface}.transitionMs`),
    makeCheckRow('Shuffle slides', cfg.shuffle, (v) => { state.media[surface].shuffle = v; void commitAndSync(true); }, `media.${surface}.shuffle`),
    makeCheckRow('Blur overscan', cfg.blurOverscan, (v) => { state.media[surface].blurOverscan = v; void commitAndSync(true); }, `media.${surface}.blurOverscan`),
    makeCheckRow('Pause when hidden', cfg.pauseWhenHidden, (v) => { state.media[surface].pauseWhenHidden = v; void commitAndSync(true); }, `media.${surface}.pauseWhenHidden`),
  );

  const btnRow = document.createElement('div');
  btnRow.className = 'grid-2';
  const nextBtn = document.createElement('button');
  nextBtn.className = 'chip-btn';
  nextBtn.textContent = 'Next Slide';
  nextBtn.onclick = () => { void sendToWa({ type: 'SLIDESHOW_NEXT', surface }); };
  const clearBtn = document.createElement('button');
  clearBtn.className = 'btn-danger';
  clearBtn.textContent = 'Clear Surface';
  clearBtn.onclick = () => {
    const live = state.media[surface];
    live.mode = 'none'; live.mediaId = null; live.videoId = null; live.slides = [];
    void commitAndSync(true); renderMediaPane();
  };
  btnRow.append(nextBtn, clearBtn);
  card.appendChild(btnRow);
  return card;
}

function renderMediaPane(): void {
  const el = document.getElementById('pane-media')!;
  el.innerHTML = '';
  const chat = diag?.chat as { id?: string; displayName?: string } | undefined;
  if (chat?.id && state.chats[chat.id]?.media) {
    const warn = document.createElement('div');
    warn.className = 'rule-item';
    warn.innerHTML = `<div class="muted" style="color:#fbbf24;">This chat (${escHtml(chat.displayName || chat.id)}) has its own wallpaper override.</div>`;
    const clr = document.createElement('button');
    clr.className = 'chip-btn';
    clr.textContent = 'Reset This Chat Wallpaper to Global';
    clr.onclick = () => {
      if (state.chats[chat.id!]) {
        delete state.chats[chat.id!].media;
        state.chats[chat.id!].updatedAt = Date.now();
      }
      void commitAndSync(true).then(() => renderMediaPane());
    };
    warn.appendChild(clr);
    el.appendChild(warn);
  }
  el.appendChild(buildMediaSurfaceCard('chat', 'Chat Background / Video / Slideshow'));
  el.appendChild(buildMediaSurfaceCard('sidebar', 'Sidebar Background / Slideshow'));

  const vCard = document.createElement('div');
  vCard.className = 'card';
  const list = (diag?.mediaList as MediaMeta[] | undefined) || [];
  vCard.innerHTML = `<div class="card-title">Binary Vault Assets (${list.length})</div>`;
  if (!list.length) {
    vCard.innerHTML += '<div class="muted">No files stored yet. Upload here or drag-and-drop images/videos directly onto WhatsApp Web!</div>';
  } else {
    for (const m of list.slice(0, 20)) {
      const row = document.createElement('div');
      row.className = 'media-item';
      row.innerHTML = `<span>${m.kind === 'video' ? '🎬' : '🖼'} ${escHtml(m.name)} (${formatBytes(m.size)} · ${m.storage.toUpperCase()})</span>`;
      const useChat = document.createElement('button');
      useChat.className = 'chip-btn';
      useChat.style.padding = '2px 5px';
      useChat.textContent = 'Chat';
      useChat.title = 'Apply to Chat Background';
      useChat.onclick = () => {
        if (m.kind === 'video') { state.media.chat.mode = 'video'; state.media.chat.videoId = m.id; }
        else { state.media.chat.mode = 'image'; state.media.chat.mediaId = m.id; }
        void commitAndSync(true).then(() => renderMediaPane());
      };
      const useSide = document.createElement('button');
      useSide.className = 'chip-btn';
      useSide.style.padding = '2px 5px';
      useSide.textContent = 'Side';
      useSide.title = 'Apply to Sidebar Background';
      useSide.onclick = () => {
        if (m.kind === 'video') { state.media.sidebar.mode = 'video'; state.media.sidebar.videoId = m.id; }
        else { state.media.sidebar.mode = 'image'; state.media.sidebar.mediaId = m.id; }
        void commitAndSync(true).then(() => renderMediaPane());
      };
      const del = document.createElement('button');
      del.className = 'btn-danger';
      del.style.padding = '2px 6px';
      del.textContent = '×';
      del.onclick = async () => {
        await sendToWa({ type: 'DELETE_MEDIA', id: m.id });
        await refreshDiag();
        renderMediaPane();
      };
      row.append(useChat, useSide, del);
      vCard.appendChild(row);
    }
  }
  el.appendChild(vCard);
}

function renderFxPane(): void {
  const el = document.getElementById('pane-fx')!;
  el.innerHTML = '';

  const fxCard = document.createElement('div');
  fxCard.className = 'card';
  fxCard.innerHTML = '<div class="card-title">Global Atmospheric FX &amp; GLSL Shaders</div>';
  const grid = document.createElement('div');
  grid.className = 'grid-3';
  for (const fx of ALL_FX_MODES) {
    const b = document.createElement('button');
    b.className = `chip-btn${state.fx.mode === fx ? ' active' : ''}`;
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

  const sideRow = document.createElement('div');
  sideRow.className = 'row';
  sideRow.innerHTML = '<label>Sidebar FX</label>';
  const sideSel = document.createElement('select');
  for (const m of ['auto', ...ALL_FX_MODES] as const) {
    const o = document.createElement('option');
    o.value = m; o.textContent = m === 'auto' ? 'Auto (Follow Chat)' : FX_LABELS[m];
    o.selected = state.fx.sidebarMode === m;
    sideSel.appendChild(o);
  }
  sideSel.onchange = () => { state.fx.sidebarMode = sideSel.value as typeof state.fx.sidebarMode; void commitAndSync(true); };
  sideRow.appendChild(sideSel);
  fxCard.appendChild(sideRow);

  // Per-chat FX override
  const chat = diag?.chat as { id?: string; displayName?: string } | undefined;
  const chatFxRow = document.createElement('div');
  chatFxRow.className = 'row';
  chatFxRow.innerHTML = `<label>This Chat FX</label>`;
  const chatFxSel = document.createElement('select');
  chatFxSel.disabled = !chat?.id;
  const curOv = chat?.id ? state.chats[chat.id]?.fxMode || 'inherit' : 'inherit';
  for (const m of ['inherit', ...ALL_FX_MODES] as const) {
    const o = document.createElement('option');
    o.value = m; o.textContent = m === 'inherit' ? 'Inherit Global' : FX_LABELS[m];
    o.selected = curOv === m;
    chatFxSel.appendChild(o);
  }
  chatFxSel.onchange = () => {
    if (!chat?.id) return;
    const fxVal = chatFxSel.value as FxMode | 'inherit';
    state.chats[chat.id] = {
      ...(state.chats[chat.id] || { updatedAt: Date.now() }),
      label: chat.displayName || state.chats[chat.id]?.label,
      fxMode: fxVal,
      updatedAt: Date.now(),
    };
    void commitAndSync(true);
    setStatus(`Set FX for ${chat.displayName || chat.id} -> ${fxVal}`);
  };
  chatFxRow.appendChild(chatFxSel);
  fxCard.appendChild(chatFxRow);

  fxCard.append(
    makeSliderRow('Density', state.fx.density, 0.2, 2.0, 0.1, (v) => `${v.toFixed(1)}×`, (v) => { state.fx.density = v; void commitAndSync(false); }, 'fx.density'),
    makeSliderRow('Speed', state.fx.speed, 0.3, 2.2, 0.1, (v) => `${v.toFixed(1)}×`, (v) => { state.fx.speed = v; void commitAndSync(false); }, 'fx.speed'),
    makeSliderRow('FPS cap', state.fx.fpsCap, 15, 60, 5, (v) => `${v}`, (v) => { state.fx.fpsCap = v; void commitAndSync(false); }, 'fx.fpsCap'),
    makeSliderRow('Cap / frost pile-up', state.fx.capAccumulation, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => { state.fx.capAccumulation = v; void commitAndSync(false); }, 'fx.capAccumulation'),
    makeSliderRow('Shed / drip rate', state.fx.dripChance, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => { state.fx.dripChance = v; void commitAndSync(false); }, 'fx.dripChance'),
    makeCheckRow('Auto-match FX to wallpaper', state.fx.autoMatchWallpaper, (v) => { state.fx.autoMatchWallpaper = v; void commitAndSync(true); }, 'fx.autoMatchWallpaper'),
    makeCheckRow('Compose bar edge FX', state.fx.composeAtmosphere, (v) => { state.fx.composeAtmosphere = v; void commitAndSync(true); }, 'fx.composeAtmosphere'),
    makeCheckRow('Off-thread Worker', state.fx.preferWorker, (v) => { state.fx.preferWorker = v; void commitAndSync(true); }, 'fx.preferWorker'),
    makeCheckRow('Keyword bursts', state.fx.keywordBursts, (v) => { state.fx.keywordBursts = v; void commitAndSync(true); }, 'fx.keywordBursts'),
    makeCheckRow('Enter send pulse', state.fx.enterPulse, (v) => { state.fx.enterPulse = v; void commitAndSync(true); }, 'fx.enterPulse'),
    makeCheckRow('Typing wave dots', state.fx.typingWave, (v) => { state.fx.typingWave = v; void commitAndSync(true); }, 'fx.typingWave'),
    makeCheckRow('Chat enter anim', state.fx.chatEnterAnim, (v) => { state.fx.chatEnterAnim = v; void commitAndSync(true); }, 'fx.chatEnterAnim'),
  );
  const rotRow = document.createElement('div');
  rotRow.className = 'row';
  rotRow.innerHTML = '<label>Auto-rotate mood FX</label>';
  const rotSel = document.createElement('select');
  for (const mins of [0, 2, 5, 10, 20, 30]) {
    const o = document.createElement('option');
    o.value = String(mins);
    o.textContent = mins === 0 ? 'Off' : `Every ${mins} min`;
    o.selected = state.fx.autoRotateMinutes === mins;
    rotSel.appendChild(o);
  }
  rotSel.onchange = () => { state.fx.autoRotateMinutes = Number(rotSel.value); void commitAndSync(true); };
  rotRow.appendChild(rotSel);
  fxCard.appendChild(rotRow);

  const burstBtn = document.createElement('button');
  burstBtn.className = 'btn-primary';
  burstBtn.textContent = 'Test Celebratory Burst';
  burstBtn.onclick = () => { void sendToWa({ type: 'TRIGGER_BURST', text: 'congrats' }); };
  const nextMoodBtn = document.createElement('button');
  nextMoodBtn.className = 'chip-btn';
  nextMoodBtn.textContent = 'Switch to Next Fitting FX';
  nextMoodBtn.onclick = async () => {
    const r = await sendToWa({ type: 'STEP_MOOD_FX' });
    if (r?.ok) setStatus(`Switched mood FX -> ${r.fx}`);
  };
  fxCard.append(burstBtn, nextMoodBtn);
  el.appendChild(fxCard);

  // Ambient Web Audio Soundscapes
  const audCard = document.createElement('div');
  audCard.className = 'card';
  audCard.innerHTML = '<div class="card-title">Procedural Ambient Audio</div>';
  const ag = document.createElement('div');
  ag.className = 'grid-2';
  for (const m of ['off', 'rain', 'fireplace', 'wind'] as SoundMode[]) {
    const b = document.createElement('button');
    b.className = `chip-btn${state.audio.mode === m ? ' active' : ''}`;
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
    makeSliderRow('Volume', state.audio.volume, 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`, (v) => { state.audio.volume = v; void commitAndSync(false); }, 'audio.volume'),
    makeCheckRow('Auto-duck on voice notes', state.audio.autoDuck, (v) => { state.audio.autoDuck = v; void commitAndSync(true); }, 'audio.autoDuck'),
  );
  el.appendChild(audCard);
}

function renderScenesPane(): void {
  const el = document.getElementById('pane-scenes')!;
  el.innerHTML = '';

  const sCard = document.createElement('div');
  sCard.className = 'card';
  sCard.innerHTML = '<div class="card-title">Time-of-Day &amp; Weather Sync</div>';
  sCard.appendChild(makeCheckRow('Auto Time-of-Day scene', state.scenes.autoTimeOfDay, (v) => {
    state.scenes.autoTimeOfDay = v;
    void commitAndSync(true);
  }));
  const sg = document.createElement('div');
  sg.className = 'grid-2';
  for (const id of ['manual', 'morning', 'day', 'sunset', 'night'] as SceneId[]) {
    const b = document.createElement('button');
    b.className = `chip-btn${state.scenes.activeScene === id ? ' active' : ''}`;
    b.textContent = id === 'manual' ? 'Manual' : `${SCENE_PRESETS[id].name} (${SCENE_PRESETS[id].hours})`;
    b.onclick = () => {
      state.scenes.activeScene = id;
      state.scenes.autoTimeOfDay = false;
      void commitAndSync(true);
      renderScenesPane();
    };
    sg.appendChild(b);
  }
  sCard.appendChild(sg);

  const wRow = document.createElement('div');
  wRow.className = 'row';
  wRow.innerHTML = '<label>Weather / Season</label>';
  const wSel = document.createElement('select');
  for (const w of ['none', 'live', 'clear', 'rain', 'snow', 'spring', 'autumn'] as WeatherSync[]) {
    const o = document.createElement('option');
    o.value = w;
    o.textContent = w === 'live' ? 'Live Local (Open-Meteo)' : w[0].toUpperCase() + w.slice(1);
    o.selected = state.scenes.weatherSync === w;
    wSel.appendChild(o);
  }
  wSel.onchange = async () => {
    state.scenes.weatherSync = wSel.value as WeatherSync;
    await commitAndSync(true);
    if (wSel.value === 'live') {
      const r = await sendToWa({ type: 'SYNC_LIVE_WEATHER' });
      setStatus(r?.ok ? `Live weather FX: ${r.fx}` : `Weather sync unavailable: ${r?.error || 'offline'}`);
    }
  };
  wRow.appendChild(wSel);
  sCard.appendChild(wRow);
  el.appendChild(sCard);

  const uCard = document.createElement('div');
  uCard.className = 'card';
  uCard.innerHTML = '<div class="card-title">UX Modes &amp; Startup Splash</div>';
  uCard.append(
    makeCheckRow('Zen Focus Mode (collapse sidebar)', state.ux.focusMode, (v) => { state.ux.focusMode = v; void commitAndSync(true); }),
    makeCheckRow('Privacy Blur (hover unblurs)', state.ux.privacyBlur, (v) => { state.ux.privacyBlur = v; void commitAndSync(true); }),
    makeCheckRow('Unread badge neon glow', state.ux.showUnreadGlow, (v) => { state.ux.showUnreadGlow = v; void commitAndSync(true); }),
    makeCheckRow('Startup splash animation', state.ux.splashEnabled, (v) => { state.ux.splashEnabled = v; void commitAndSync(true); }),
  );
  const actGrid = document.createElement('div');
  actGrid.className = 'grid-2';
  const palBtn = document.createElement('button');
  palBtn.className = 'chip-btn';
  palBtn.textContent = 'Ctrl+K Palette';
  palBtn.onclick = () => { void sendToWa({ type: 'OPEN_PALETTE' }); };
  const inspBtn = document.createElement('button');
  inspBtn.className = 'chip-btn';
  inspBtn.textContent = 'Point & Paint';
  inspBtn.onclick = () => { void sendToWa({ type: 'TOGGLE_INSPECTOR', force: true }); };
  const snapBtn = document.createElement('button');
  snapBtn.className = 'chip-btn';
  snapBtn.textContent = 'Save Snapshot A';
  snapBtn.onclick = () => { void sendToWa({ type: 'CAPTURE_SNAPSHOT_A' }); setStatus('Saved Snapshot A'); };
  const cmpBtn = document.createElement('button');
  cmpBtn.className = 'btn-primary';
  cmpBtn.textContent = 'A/B Compare';
  cmpBtn.onclick = () => { void sendToWa({ type: 'TOGGLE_COMPARE' }); };
  actGrid.append(palBtn, inspBtn, snapBtn, cmpBtn);
  uCard.appendChild(actGrid);
  el.appendChild(uCard);
}

function renderRulesPane(): void {
  const el = document.getElementById('pane-rules')!;
  el.innerHTML = '';

  const addCard = document.createElement('div');
  addCard.className = 'card';
  addCard.innerHTML = '<div class="card-title">Rule-Based Chat Groups</div>';
  const nameIn = document.createElement('input');
  nameIn.type = 'text'; nameIn.placeholder = 'Rule name (e.g. Work Groups)';
  const matchSel = document.createElement('select');
  for (const m of ['groups', 'favorites', 'contains', 'regex'] as RuleMatchType[]) {
    const o = document.createElement('option');
    o.value = m; o.textContent = m; matchSel.appendChild(o);
  }
  const patIn = document.createElement('input');
  patIn.type = 'text'; patIn.placeholder = 'Pattern (for contains / regex)';
  const fxSel = document.createElement('select');
  for (const m of ['inherit', ...ALL_FX_MODES] as const) {
    const o = document.createElement('option');
    o.value = m; o.textContent = m === 'inherit' ? 'FX: Inherit' : `FX: ${FX_LABELS[m]}`;
    fxSel.appendChild(o);
  }
  const addRow = document.createElement('div');
  addRow.className = 'row'; addRow.append(matchSel, fxSel);
  const addBtn = document.createElement('button');
  addBtn.className = 'btn-primary';
  addBtn.textContent = 'Add Rule';
  addBtn.onclick = () => {
    const rule: ChatRule = {
      id: makeId('rule'),
      name: nameIn.value.trim() || `${matchSel.value} rule`,
      enabled: true,
      matchType: matchSel.value as RuleMatchType,
      pattern: patIn.value.trim(),
      priority: 10 + state.rules.length,
      fxMode: fxSel.value as FxMode | 'inherit',
    };
    state.rules.push(rule);
    void commitAndSync(true);
    renderRulesPane();
  };
  addCard.append(nameIn, patIn, addRow, addBtn);
  el.appendChild(addCard);

  const listCard = document.createElement('div');
  listCard.className = 'card';
  listCard.innerHTML = `<div class="card-title">Active Rules (${state.rules.length})</div>`;
  if (!state.rules.length) {
    listCard.innerHTML += '<div class="muted">No rules yet. Match all Groups, Favorites, substrings, or regex patterns.</div>';
  }
  for (const r of state.rules) {
    const item = document.createElement('div');
    item.className = 'rule-item';
    item.innerHTML = `<div class="row"><strong>${escHtml(r.name)}</strong><span class="muted">${escHtml(r.matchType)}${r.pattern ? `: ${escHtml(r.pattern)}` : ''}</span></div>
      <div class="muted">FX: ${escHtml(r.fxMode || 'inherit')} · Priority: ${r.priority}</div>`;
    const del = document.createElement('button');
    del.className = 'btn-danger';
    del.textContent = 'Remove';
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

function renderSystemPane(): void {
  const el = document.getElementById('pane-system')!;
  el.innerHTML = '';

  const tel = diag?.telemetry as {
    vault?: { backend?: string; fileCount?: number; totalBlobBytes?: number; blobUrlCacheBytes?: number; storageLocalBytes?: number; base64Leaks?: number };
    canvasBufferBytes?: number;
    fxBackend?: string;
    fxFrameMs?: number;
    budgetPct60Hz?: number;
    gpuLoadTier?: string;
    jsHeapUsedBytes?: number | null;
    chromiumNote?: string;
  } | undefined;

  const monCard = document.createElement('div');
  monCard.className = 'card';
  monCard.innerHTML = '<div class="card-title">Live Resource Monitor</div>';
  const kv = document.createElement('div');
  kv.className = 'kv-grid';
  const items: Array<[string, string]> = [
    ['Vault Backend', (tel?.vault?.backend || '—').toUpperCase()],
    ['Vault Disk', formatBytes(tel?.vault?.totalBlobBytes || 0)],
    ['Files Stored', String(tel?.vault?.fileCount ?? 0)],
    ['Blob URL RAM', formatBytes(tel?.vault?.blobUrlCacheBytes || 0)],
    ['Settings JSON', formatBytes(tel?.vault?.storageLocalBytes || 0)],
    ['Base64 Leaks', String(tel?.vault?.base64Leaks ?? 0)],
    ['FX Backend', tel?.fxBackend || 'idle'],
    ['FX Frame Cost', `${tel?.fxFrameMs ?? 0} ms (${tel?.budgetPct60Hz ?? 0}%)`],
    ['Canvas Buffer', formatBytes(tel?.canvasBufferBytes || 0)],
    ['GPU Load Tier', tel?.gpuLoadTier || 'Idle'],
  ];
  for (const [k, v] of items) {
    const cell = document.createElement('div');
    cell.className = 'kv';
    cell.innerHTML = `<div class="kv-k">${k}</div><div class="kv-v">${v}</div>`;
    kv.appendChild(cell);
  }
  monCard.appendChild(kv);
  if (tel?.chromiumNote) {
    const note = document.createElement('div');
    note.className = 'muted';
    note.textContent = tel.chromiumNote;
    monCard.appendChild(note);
  }
  const mBtns = document.createElement('div');
  mBtns.className = 'grid-2';
  const sweepBtn = document.createElement('button');
  sweepBtn.className = 'chip-btn';
  sweepBtn.textContent = 'Sweep Orphans';
  sweepBtn.onclick = async () => {
    const r = await sendToWa({ type: 'SWEEP_ORPHANS', minAgeMs: 0 });
    setStatus(`Swept ${r?.removed ?? 0} orphan(s), freed ${formatBytes(Number(r?.freedBytes || 0))}`);
    await refreshDiag();
    renderSystemPane();
  };
  const clearBtn = document.createElement('button');
  clearBtn.className = 'btn-danger';
  clearBtn.textContent = 'Clear Media Vault';
  clearBtn.onclick = async () => {
    const r = await sendToWa({ type: 'CLEAR_MEDIA' });
    setStatus(`Cleared ${r?.removed ?? 0} vault file(s).`);
    await refreshDiag();
    renderSystemPane();
  };
  mBtns.append(sweepBtn, clearBtn);
  monCard.appendChild(mBtns);
  el.appendChild(monCard);

  // Selector Registry Confidence
  const selCard = document.createElement('div');
  selCard.className = 'card';
  const selRep = diag?.selectors as {
    overallConfidence?: number;
    criticalConfidence?: number;
    safeMode?: boolean;
    regions?: Array<{ key: string; label: string; matched: boolean; confidence: number; count: number }>;
  } | undefined;
  selCard.innerHTML = `<div class="card-title">Selectors · ${Math.round((selRep?.overallConfidence || 0) * 100)}% ${selRep?.safeMode ? '(SAFE MODE)' : '(Healthy)'}</div>`;
  const sb = document.createElement('div');
  sb.className = 'grid-2';
  const hlBtn = document.createElement('button');
  hlBtn.className = 'chip-btn';
  hlBtn.textContent = 'Highlight Regions';
  hlBtn.onclick = () => { void sendToWa({ type: 'HIGHLIGHT_REGIONS', show: true, ms: 4000 }); };
  const refBtn = document.createElement('button');
  refBtn.className = 'chip-btn';
  refBtn.textContent = 'Refresh Scan';
  refBtn.onclick = async () => { await refreshDiag(); renderSystemPane(); };
  sb.append(hlBtn, refBtn);
  selCard.appendChild(sb);
  for (const r of (selRep?.regions || []).slice(0, 10)) {
    const row = document.createElement('div');
    row.className = 'region-row';
    row.innerHTML = `<span>${r.label}</span><span class="${r.matched ? 'badge-ok' : 'badge-miss'}">${r.matched ? `${Math.round(r.confidence * 100)}% (${r.count})` : 'Missing'}</span>`;
    selCard.appendChild(row);
  }
  el.appendChild(selCard);

  // Portable .watheme Bundle Export / Import (with media toggle, file download/picker, and preview card)
  const bunCard = document.createElement('div');
  bunCard.className = 'card';
  bunCard.innerHTML = '<div class="card-title">Portable .watheme Bundle</div>';
  let includeMedia = true;
  bunCard.appendChild(makeCheckRow('Embed media blobs in bundle', includeMedia, (v) => { includeMedia = v; }));

  const previewHost = document.createElement('div');
  previewHost.dataset.bundlePreview = 'true';
  const showPreview = (name: string, preview: string[], mediaCount: number) => {
    lastBundlePreview = { name, preview, mediaCount };
    previewHost.className = 'rule-item';
    previewHost.innerHTML = `
      <div class="row">
        <strong>${escHtml(name)}</strong>
        <span style="display:flex;gap:3px;">${preview.map((c) => `<i style="width:14px;height:14px;border-radius:4px;background:${escHtml(c)};border:1px solid #fff3"></i>`).join('')}</span>
      </div>
      <div class="muted">${mediaCount} embedded media asset(s) restored to vault</div>`;
  };
  if (lastBundlePreview) {
    showPreview(lastBundlePreview.name, lastBundlePreview.preview, lastBundlePreview.mediaCount);
  }

  const ta = document.createElement('textarea');
  ta.className = 'bundle-box';
  ta.placeholder = 'Exported .watheme JSON appears here, or load/paste a .watheme file…';

  const fileIn = document.createElement('input');
  fileIn.type = 'file';
  fileIn.accept = '.watheme,.json,application/json';
  fileIn.style.display = 'none';
  fileIn.onchange = async () => {
    const f = fileIn.files?.[0];
    if (!f) return;
    ta.value = await f.text();
    const r = await sendToWa({ type: 'IMPORT_BUNDLE', bundle: ta.value });
    if (r?.ok) {
      showPreview(String(r.name || f.name), (r.preview as string[]) || ['#111', '#222', '#38d9a9'], Number(r.mediaImported || 0));
      setStatus(`Imported "${r.name}" (${r.mediaImported} media files)`);
      await refreshDiag();
      renderActiveTab();
    } else {
      setStatus(`Import failed: ${r?.error || 'invalid bundle'}`);
    }
  };

  const bBtns = document.createElement('div');
  bBtns.className = 'grid-2';
  const expBtn = document.createElement('button');
  expBtn.className = 'chip-btn';
  expBtn.textContent = 'Download .watheme';
  expBtn.onclick = async () => {
    const r = await sendToWa({ type: 'EXPORT_BUNDLE', includeMedia });
    if (r?.ok) {
      const json = JSON.stringify(r.bundle, null, 2);
      ta.value = json;
      const b = r.bundle as { name?: string; preview?: string[]; media?: unknown[] };
      showPreview(b.name || 'Exported Theme', b.preview || ['#111', '#222', '#38d9a9'], b.media?.length || 0);
      const blob = new Blob([json], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `wa-studio-${state.pack}.watheme`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      setStatus(`Downloaded .watheme (${b.media?.length || 0} media embedded)`);
    }
  };
  const pickBtn = document.createElement('button');
  pickBtn.className = 'chip-btn';
  pickBtn.textContent = 'Load .watheme File';
  pickBtn.onclick = () => fileIn.click();

  const impBtn = document.createElement('button');
  impBtn.className = 'btn-primary';
  impBtn.textContent = 'Import Textarea JSON';
  impBtn.onclick = async () => {
    const r = await sendToWa({ type: 'IMPORT_BUNDLE', bundle: ta.value });
    if (r?.ok) {
      showPreview(String(r.name || 'Imported'), (r.preview as string[]) || ['#111', '#222', '#38d9a9'], Number(r.mediaImported || 0));
      setStatus(`Imported "${r.name}" (${r.mediaImported} media files)`);
      await refreshDiag();
      renderActiveTab();
    } else {
      setStatus(`Import failed: ${r?.error || 'invalid bundle'}`);
    }
  };
  bBtns.append(expBtn, pickBtn);
  bunCard.append(fileIn, bBtns, ta, impBtn, previewHost);
  el.appendChild(bunCard);
}

function renderActiveTab(): void {
  renderHeader();
  if (activeTab === 'style') renderStylePane();
  else if (activeTab === 'media') renderMediaPane();
  else if (activeTab === 'fx') renderFxPane();
  else if (activeTab === 'scenes') renderScenesPane();
  else if (activeTab === 'rules') renderRulesPane();
  else if (activeTab === 'system') renderSystemPane();
}

async function refreshDiag(): Promise<void> {
  const mySeq = localSeq;
  const tab = await getWaTab();
  if (!tab?.id) {
    connState = 'no-tab';
    diag = null;
    renderHeader();
    return;
  }
  const res = await sendToWa({ type: 'GET_DIAGNOSTIC' });
  if (res?.ok) {
    connState = 'connected';
    diag = res;
    // Never roll back newer local edits with an older in-flight GET_DIAGNOSTIC snapshot!
    if (res.state && mySeq === localSeq && !persistTimer && !previewTimer) {
      state = sanitizeState(res.state);
    }
  } else {
    connState = 'stale-tab';
    diag = null;
  }
  renderHeader();
}

function ensureReconnectLoop(): void {
  if (reconnectTimer) return;
  reconnectTimer = setInterval(() => {
    if (connState !== 'connected') {
      void refreshDiag().then(() => {
        if (connState === 'connected') renderActiveTab();
      });
    }
  }, 2000);
}

function bindChrome(): void {
  document.getElementById('activeChatChip')!.onclick = async () => {
    if (connState !== 'stale-tab') return;
    const tab = await getWaTab();
    if (tab?.id) await chrome.tabs.reload(tab.id);
    setStatus('Reloading WhatsApp Web tab…');
  };
  document.getElementById('tabBar')!.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest('.tab') as HTMLElement | null;
    if (!btn?.dataset.tab) return;
    activeTab = btn.dataset.tab;
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === btn));
    document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${activeTab}`));
    renderActiveTab();
  });

  (document.getElementById('spMaster') as HTMLInputElement).onchange = (e) => {
    state.enabled = (e.target as HTMLInputElement).checked;
    void commitAndSync(true);
  };
  document.getElementById('btnUndo')!.onclick = async () => {
    await sendToWa({ type: 'UNDO' });
    await refreshDiag();
    renderActiveTab();
    setStatus('Undid last change');
  };
  document.getElementById('btnRedo')!.onclick = async () => {
    await sendToWa({ type: 'REDO' });
    await refreshDiag();
    renderActiveTab();
    setStatus('Redid change');
  };
  document.getElementById('btnCompare')!.onclick = async () => {
    await sendToWa({ type: 'TOGGLE_COMPARE' });
    setStatus('Toggled A/B Split Compare');
  };
}

async function init(): Promise<void> {
  const res = await chrome.storage.local.get(STORAGE_KEYS.STATE);
  if (res[STORAGE_KEYS.STATE]) state = sanitizeState(res[STORAGE_KEYS.STATE]);
  bindChrome();
  await refreshDiag();
  renderActiveTab();
  setStatus(statusMsg);
  ensureReconnectLoop();

  chrome.tabs?.onActivated?.addListener(() => { void refreshDiag(); });
  chrome.tabs?.onUpdated?.addListener((_id, info, tab) => {
    if (info.status === 'complete' && tab.url?.startsWith('https://web.whatsapp.com')) {
      void refreshDiag().then(() => renderActiveTab());
    }
  });

  // Flush any debounced slider changes before Side Panel closes or hides
  const flushOnClose = () => {
    if (persistTimer || previewTimer) {
      flushTimers();
      void sendToWa({ type: 'SET_STATE', state, scope: 'all', recordHistory: true });
      void chrome.storage.local.set({ [STORAGE_KEYS.STATE]: state });
    }
  };
  window.addEventListener('pagehide', flushOnClose);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushOnClose();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    const incoming = changes[STORAGE_KEYS.STATE]?.newValue as Partial<StudioState> | undefined;
    if (area === 'local' && incoming && !persistTimer && !previewTimer && pendingSyncCount === 0) {
      if (typeof incoming.updatedAt === 'number' && incoming.updatedAt <= state.updatedAt) return;
      state = sanitizeState(incoming);
      renderHeader();
    }
  });
}

void init();
