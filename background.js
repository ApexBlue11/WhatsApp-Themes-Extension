// background.js - Lightweight MV3 service worker (ephemeral, storage-backed).
importScripts('shared-utils.js');

chrome.runtime.onInstalled.addListener(async (details) => {
  waLog('Extension installed/updated:', details?.reason);
  try {
    await migrateLegacyStorageIfNeeded();
  } catch (err) {
    waError('Migration during onInstalled failed:', err);
  }
});
