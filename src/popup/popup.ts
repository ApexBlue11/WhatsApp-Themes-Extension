import { ALL_FX_MODES, DEFAULT_STATE, FX_LABELS, STORAGE_KEYS, StudioState, sanitizeState } from '../schema/tokens';
import { formatBytes } from '../core/telemetry';

let state: StudioState = structuredClone(DEFAULT_STATE);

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

async function persistAndSync(): Promise<void> {
  state.updatedAt = Date.now();
  // Send SET_STATE FIRST so content.ts records Undo/Redo history & persists cleanly
  const ack = await sendToWa({ type: 'SET_STATE', state, scope: 'all', recordHistory: true });
  if (!ack?.ok) {
    await chrome.storage.local.set({ [STORAGE_KEYS.STATE]: state });
  }
  render();
}

function render(): void {
  const master = document.getElementById('masterToggle') as HTMLInputElement;
  master.checked = state.enabled;

  const sceneGrid = document.getElementById('sceneGrid')!;
  sceneGrid.innerHTML = '';
  for (const s of ['morning', 'day', 'sunset', 'night'] as const) {
    const btn = document.createElement('button');
    btn.className = `chip${state.scenes.activeScene === s ? ' active' : ''}`;
    btn.dataset.scene = s;
    btn.textContent = s[0].toUpperCase() + s.slice(1);
    btn.onclick = () => {
      state.scenes.activeScene = state.scenes.activeScene === s ? 'manual' : s;
      state.scenes.autoTimeOfDay = false;
      void persistAndSync();
    };
    sceneGrid.appendChild(btn);
  }

  const fxGrid = document.getElementById('fxGrid')!;
  fxGrid.innerHTML = '';
  for (const fx of ALL_FX_MODES) {
    const btn = document.createElement('button');
    btn.className = `chip${state.fx.mode === fx ? ' active' : ''}`;
    btn.dataset.fx = fx;
    btn.textContent = FX_LABELS[fx];
    btn.onclick = () => {
      state.fx.mode = fx;
      void persistAndSync();
    };
    fxGrid.appendChild(btn);
  }

  document.getElementById('btnPrivacy')!.classList.toggle('active', state.ux.privacyBlur);
  document.getElementById('btnFocus')!.classList.toggle('active', state.ux.focusMode);
  document.getElementById('btnChameleon')!.classList.toggle('active', state.chameleon.enabled);
}

async function refreshDiagnostics(): Promise<void> {
  const res = await sendToWa({ type: 'GET_DIAGNOSTIC' });
  const chatLbl = document.getElementById('chatLabel')!;
  const resText = document.getElementById('resText')!;
  if (!res || !res.ok) {
    chatLbl.textContent = 'Open WhatsApp Web tab';
    resText.textContent = 'Storage standby · open web.whatsapp.com';
    return;
  }
  const chat = res.chat as { displayName?: string; kind?: string } | undefined;
  chatLbl.textContent = chat?.displayName ? `Chat: ${chat.displayName}` : 'No active chat';
  const tel = res.telemetry as {
    vault?: { backend?: string; totalBlobBytes?: number; fileCount?: number };
    fxFrameMs?: number;
    gpuLoadTier?: string;
  } | undefined;
  if (tel?.vault) {
    resText.textContent = `${(tel.vault.backend || 'vault').toUpperCase()} ${formatBytes(tel.vault.totalBlobBytes || 0)} (${tel.vault.fileCount || 0}) · ${tel.fxFrameMs ?? 0}ms · ${tel.gpuLoadTier || 'Idle'}`;
  }
}

async function init(): Promise<void> {
  const res = await chrome.storage.local.get(STORAGE_KEYS.STATE);
  if (res[STORAGE_KEYS.STATE]) state = sanitizeState(res[STORAGE_KEYS.STATE]);
  render();

  (document.getElementById('masterToggle') as HTMLInputElement).onchange = (e) => {
    state.enabled = (e.target as HTMLInputElement).checked;
    void persistAndSync();
  };
  document.getElementById('btnPrivacy')!.onclick = () => {
    state.ux.privacyBlur = !state.ux.privacyBlur;
    void persistAndSync();
  };
  document.getElementById('btnFocus')!.onclick = () => {
    state.ux.focusMode = !state.ux.focusMode;
    void persistAndSync();
  };
  document.getElementById('btnChameleon')!.onclick = () => {
    state.chameleon.enabled = !state.chameleon.enabled;
    void persistAndSync();
  };
  document.getElementById('btnPalette')!.onclick = () => {
    void sendToWa({ type: 'OPEN_PALETTE' });
  };
  document.getElementById('btnInspect')!.onclick = () => {
    void sendToWa({ type: 'TOGGLE_INSPECTOR', force: true });
  };
  document.getElementById('btnOpenStudio')!.onclick = async () => {
    const [cur] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (cur?.windowId !== undefined && chrome.sidePanel?.open) {
      try {
        await chrome.sidePanel.open({ windowId: cur.windowId });
      } catch {
        await chrome.runtime.sendMessage({ type: 'WA_STUDIO_OPEN_SIDEPANEL', windowId: cur.windowId });
      }
      window.close();
    } else {
      await chrome.runtime.sendMessage({ type: 'WA_STUDIO_OPEN_SIDEPANEL' });
    }
  };

  void refreshDiagnostics();
}

void init();
