// =============================================================================
// WhatsApp Themes v2 - startup.js (runs at document_start)
// Replaces WhatsApp's flat loading screen with an animated glass startup reveal
// and smoothly dissolves as soon as the workspace or QR screen is ready.
// =============================================================================
(() => {
  if (document.getElementById('wa-theme-startup-splash')) return;

  let dismissed = false;
  let splashEl = null;
  let styleEl = null;
  let observer = null;

  function dismissSplash() {
    if (dismissed) return;
    dismissed = true;
    observer?.disconnect();
    observer = null;

    if (!splashEl) {
      styleEl?.remove();
      return;
    }
    splashEl.classList.add('wa-splash-exit');
    setTimeout(() => {
      splashEl?.remove();
      styleEl?.remove();
      splashEl = null;
      styleEl = null;
    }, 440);
  }

  function mountSplash(mode) {
    if (dismissed || mode === 'off') return;
    if (document.getElementById('wa-theme-startup-splash')) return;

    styleEl = document.createElement('style');
    styleEl.id = 'wa-theme-startup-style';
    styleEl.textContent = `
      html { background-color: #090d16 !important; }
      [data-testid="wa-web-loading-screen"] { opacity: 0 !important; pointer-events: none !important; }
      @keyframes waSplashOrbA {
        0%, 100% { transform: translate(-18%, -14%) scale(1); opacity: 0.55; }
        50% { transform: translate(12%, 10%) scale(1.16); opacity: 0.85; }
      }
      @keyframes waSplashOrbB {
        0%, 100% { transform: translate(20%, 18%) scale(1.05); opacity: 0.45; }
        50% { transform: translate(-14%, -10%) scale(0.92); opacity: 0.75; }
      }
      @keyframes waSplashRingSpin {
        to { transform: rotate(360deg); }
      }
      @keyframes waSplashPulse {
        0%, 100% { transform: scale(0.96); box-shadow: 0 0 24px rgba(0, 168, 132, 0.25); }
        50% { transform: scale(1.03); box-shadow: 0 0 42px rgba(56, 189, 248, 0.4); }
      }
      @keyframes waSplashBar {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(220%); }
      }
      #wa-theme-startup-splash {
        position: fixed; inset: 0; z-index: 2147483640;
        background:
          radial-gradient(circle at 20% 25%, rgba(255, 255, 255, 0.06) 0 1px, transparent 1.6px),
          radial-gradient(circle at 78% 18%, rgba(186, 230, 253, 0.09) 0 1.2px, transparent 1.8px),
          radial-gradient(circle at 68% 72%, rgba(0, 217, 171, 0.07) 0 1px, transparent 1.6px),
          radial-gradient(circle at 50% 45%, #111c29 0%, #060a10 100%);
        background-size: 280px 260px, 340px 300px, 320px 320px, 100% 100%;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        overflow: hidden; pointer-events: none;
        font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
        color: #f0f6fc;
        transition: opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1),
                    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1),
                    filter 0.42s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #wa-theme-startup-splash.wa-splash-exit {
        opacity: 0;
        transform: scale(1.03);
        filter: blur(10px);
      }
      .wa-sp-orb {
        position: absolute; width: 620px; height: 620px; border-radius: 50%;
        pointer-events: none; will-change: transform, opacity;
      }
      .wa-sp-orb.a {
        background: radial-gradient(circle, rgba(0, 217, 171, 0.30) 0%, rgba(0, 168, 132, 0.11) 36%, transparent 68%);
        animation: waSplashOrbA 4.5s ease-in-out infinite;
      }
      .wa-sp-orb.b {
        background: radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, rgba(14, 165, 233, 0.09) 38%, transparent 70%);
        animation: waSplashOrbB 5.2s ease-in-out infinite;
      }
      .wa-sp-core {
        position: relative; width: 82px; height: 82px; border-radius: 26px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(18px);
        display: flex; align-items: center; justify-content: center;
        animation: waSplashPulse 2.4s ease-in-out infinite;
        margin-bottom: 22px;
      }
      .wa-sp-ring {
        position: absolute; inset: -8px; border-radius: 32px;
        border: 1.5px solid transparent;
        border-top-color: rgba(0, 217, 171, 0.75);
        border-right-color: rgba(56, 189, 248, 0.55);
        animation: waSplashRingSpin 2.2s linear infinite;
      }
      .wa-sp-title { font-size: 16px; font-weight: 600; letter-spacing: 0.3px; opacity: 0.94; }
      .wa-sp-sub { font-size: 12px; color: rgba(226, 232, 240, 0.6); margin-top: 5px; }
      .wa-sp-track {
        width: 160px; height: 3px; border-radius: 99px; margin-top: 18px;
        background: rgba(255, 255, 255, 0.09); overflow: hidden;
      }
      .wa-sp-bar {
        width: 45%; height: 100%; border-radius: 99px;
        background: linear-gradient(90deg, #00a884, #38bdf8);
        animation: waSplashBar 1.25s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      #wa-theme-startup-splash.is-minimal .wa-sp-orb,
      #wa-theme-startup-splash.is-minimal .wa-sp-ring { display: none; }
    `;

    splashEl = document.createElement('div');
    splashEl.id = 'wa-theme-startup-splash';
    if (mode === 'minimal') splashEl.classList.add('is-minimal');
    splashEl.innerHTML = `
      <div class="wa-sp-orb a"></div>
      <div class="wa-sp-orb b"></div>
      <div class="wa-sp-core">
        <div class="wa-sp-ring"></div>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <path d="M12 2C6.48 2 2 6.26 2 11.52c0 1.97.63 3.8 1.71 5.3L2.4 21.6l4.98-1.28A10.25 10.25 0 0 0 12 21.04c5.52 0 10-4.26 10-9.52S17.52 2 12 2Z" stroke="#00d9ab" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="9" cy="11.5" r="1.2" fill="#38bdf8"/>
          <circle cx="12" cy="11.5" r="1.2" fill="#00d9ab"/>
          <circle cx="15" cy="11.5" r="1.2" fill="#38bdf8"/>
        </svg>
      </div>
      <div class="wa-sp-title">WhatsApp</div>
      <div class="wa-sp-sub">Preparing glass workspace…</div>
      <div class="wa-sp-track"><div class="wa-sp-bar"></div></div>
    `;

    const root = document.documentElement || document.body;
    root.appendChild(styleEl);
    root.appendChild(splashEl);
  }

  let themeReady = false;

  function isWorkspaceReady() {
    return Boolean(
      document.querySelector('#pane-side [role="listitem"], #pane-side [role="row"], [data-testid="cell-frame-container"]') ||
      document.querySelector('[data-testid="link-device-qr-code"], canvas[aria-label*="QR"], [data-ref]')
    );
  }

  function checkDismiss() {
    if (isWorkspaceReady()) {
      setTimeout(dismissSplash, themeReady ? 90 : 220);
      return true;
    }
    if (themeReady && !document.querySelector('[data-testid="wa-web-loading-screen"]') && document.querySelector('#pane-side, #main')) {
      setTimeout(dismissSplash, 90);
      return true;
    }
    return false;
  }

  chrome.storage.local.get('globalSettings', (res) => {
    const gs = res?.globalSettings || {};
    if (gs.enabled === false || gs.startupAnimation === 'off' || gs.performanceMode) {
      return;
    }
    const mode = gs.startupAnimation || 'aurora';
    if (isWorkspaceReady()) return;

    mountSplash(mode);

    observer = new MutationObserver(() => {
      checkDismiss();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });

    window.addEventListener('wa-theme-ready', () => {
      themeReady = true;
      checkDismiss();
    }, { once: true });

    // Safety fallback so startup splash never blocks the page
    setTimeout(dismissSplash, 6500);
  });
})();
