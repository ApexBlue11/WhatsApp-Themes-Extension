import { STORAGE_KEYS, StudioState } from './schema/tokens';

// Animated document_start zero-blur aurora/minimal startup splash
(async function mountStartupSplash() {
  try {
    const res = await chrome.storage.local.get(STORAGE_KEYS.STATE);
    const state = res[STORAGE_KEYS.STATE] as Partial<StudioState> | undefined;
    if (state?.enabled === false) return;
    if (state?.ux?.splashEnabled === false || state?.ux?.splashStyle === 'off') return;

    const style = state?.ux?.splashStyle || 'aurora';
    const accent = state?.tokens?.accent || '#38d9a9';

    const splash = document.createElement('div');
    splash.id = 'wa-studio-splash';
    splash.dataset.style = style;
    splash.style.cssText = `
      position: fixed; inset: 0; z-index: 2147483647;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      background: ${style === 'minimal'
        ? '#080b12'
        : 'radial-gradient(ellipse at 28% 22%, rgba(56,217,169,0.22), transparent 52%), radial-gradient(ellipse at 76% 78%, rgba(122,162,247,0.24), transparent 56%), #060910'};
      color: #f1f5f9;
      font-family: "Inter", "Segoe UI", system-ui, sans-serif;
      opacity: 1; transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    `;

    const sEl = document.createElement('style');
    sEl.textContent = `
      @keyframes wasSplashPulse {
        0%, 100% { transform: scale(1); opacity: 0.92; }
        50% { transform: scale(1.06); opacity: 1; }
      }
      @keyframes wasSplashBar {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(160%); }
      }
    `;
    (document.head || document.documentElement).appendChild(sEl);

    splash.innerHTML = `
      <div style="width:64px;height:64px;border-radius:18px;display:flex;align-items:center;justify-content:center;
        background:linear-gradient(135deg, ${accent}, #6366f1);
        box-shadow:0 0 42px ${accent}55;font-size:26px;font-weight:800;letter-spacing:-0.04em;
        animation:wasSplashPulse 1.6s infinite ease-in-out;">W</div>
      <div style="margin-top:16px;font-size:18px;font-weight:700;letter-spacing:-0.02em;">WA Studio</div>
      <div style="margin-top:4px;font-size:11.5px;opacity:0.62;letter-spacing:0.06em;text-transform:uppercase;">Loading Studio Engine</div>
      <div style="margin-top:18px;width:140px;height:2px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden;position:relative;">
        <div style="position:absolute;inset:0;width:55%;background:${accent};border-radius:99px;animation:wasSplashBar 1.1s infinite ease-in-out;"></div>
      </div>
    `;

    const attach = () => {
      if (!document.getElementById('wa-studio-splash')) {
        (document.body || document.documentElement).appendChild(splash);
      }
    };
    attach();

    const dismiss = () => {
      const el = document.getElementById('wa-studio-splash');
      if (!el || el.dataset.dismissing === '1') return;
      el.dataset.dismissing = '1';
      el.style.opacity = '0';
      setTimeout(() => { el.remove(); sEl.remove(); }, 460);
    };

    // Dismiss smoothly once #app shell mounts or after max timeout
    const checkReady = () => {
      if (document.querySelector('#main, #pane-side, #side')) {
        setTimeout(dismiss, 280);
        return true;
      }
      return false;
    };

    if (!checkReady()) {
      const obs = new MutationObserver(() => {
        if (checkReady()) obs.disconnect();
      });
      obs.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(() => { obs.disconnect(); dismiss(); }, 2200);
    }
  } catch {
    // never block WA Web startup
  }
})();
