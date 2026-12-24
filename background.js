// background.js - Lightweight MV3 service worker (ephemeral, storage-backed).
importScripts('shared-utils.js');

async function runStartupMaintenance() {
  try {
    await migrateLegacyStorageIfNeeded();
    const { globalSettings, chatWallpapers } = await chrome.storage.local.get(['globalSettings', 'chatWallpapers']);
    // Safe 10-minute grace window so in-progress uploads in an open modal are never deleted.
    const removed = await cleanupOrphanMedia(globalSettings || {}, chatWallpapers || {}, {
      minAgeMs: 10 * 60 * 1000,
    });
    if (removed > 0) waLog('Auto-cleaned stale orphan media keys:', removed);
  } catch (err) {
    waError('Startup maintenance failed:', err);
  }
}

chrome.runtime.onInstalled.addListener(async (details) => {
  waLog('Extension installed/updated:', details?.reason);
  await runStartupMaintenance();
});

chrome.runtime.onStartup.addListener(async () => {
  waLog('Browser started - running safe orphan cleanup');
  await runStartupMaintenance();
});
