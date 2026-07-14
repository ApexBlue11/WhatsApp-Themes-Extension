// Shared helpers, loaded before popup.js (popup.html) and before content.js
// (manifest.json content_scripts order). Keep this file dependency-free.

// Set to true for verbose diagnostics from the shared helpers.
const WA_DEBUG = false;

function waLog(...args) {
  if (WA_DEBUG) console.log("[WA Themes]", ...args);
}

function waError(...args) {
  console.error("[WA Themes]", ...args);
}

function hexToRgba(hex, alpha) {
  hex = hex.replace("#", "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function base64ToBlob(dataUrl, fallbackMime = "video/mp4") {
  const parts = dataUrl.split(",");
  const mime = (parts[0].match(/:(.*?);/) || [])[1] || fallbackMime;
  const bstr = atob(parts[1]);
  const u8 = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) u8[i] = bstr.charCodeAt(i);
  return new Blob([u8], { type: mime });
}

async function readFileAsDataURL(file) {
  waLog("Reading file as data URL:", file?.name);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function notifyWhatsAppTabs(message = { type: "SETTINGS_UPDATED" }) {
  waLog("Notifying WhatsApp tabs");
  const tabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
  await Promise.allSettled(
    tabs.map(tab => chrome.tabs.sendMessage(tab.id, message))
  );
  waLog(`Notified ${tabs.length} tab(s)`);
  return tabs.length;
}
