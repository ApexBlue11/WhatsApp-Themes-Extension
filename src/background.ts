import { STORAGE_KEYS } from './schema/tokens';

// MV3 Service Worker: configures Side Panel behavior, tracks startup maintenance, relays open requests
chrome.runtime.onInstalled.addListener(() => {
  try {
    void chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: false });
  } catch {
    // older Chrome builds
  }
});

chrome.runtime.onStartup.addListener(() => {
  // Flag content script to run safe >10min orphan sweep on next WA Web mount
  void chrome.storage.local.set({ [STORAGE_KEYS.LAST_ORPHAN_SWEEP]: 0 });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  if (msg.type === 'WA_STUDIO_OPEN_SIDEPANEL') {
    const winId = msg.windowId ?? sender.tab?.windowId;
    if (chrome.sidePanel?.open && typeof winId === 'number') {
      chrome.sidePanel
        .open({ windowId: winId })
        .then(() => sendResponse({ ok: true }))
        .catch((err) => sendResponse({ ok: false, error: String(err) }));
      return true;
    }
    sendResponse({ ok: false, error: 'sidePanel API unavailable' });
    return false;
  }

  return false;
});
