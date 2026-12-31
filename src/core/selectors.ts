export type RegionKey =
  | 'app'
  | 'navRail'
  | 'sidebar'
  | 'chatListHeader'
  | 'chatList'
  | 'chatRow'
  | 'main'
  | 'chatHeader'
  | 'chatTitle'
  | 'msgContainer'
  | 'msgIn'
  | 'msgOut'
  | 'msgText'
  | 'composeFooter'
  | 'composePill'
  | 'composeInput'
  | 'sendBtn'
  | 'typingIndicator';

export interface RegionSpec {
  key: RegionKey;
  label: string;
  critical: boolean;
  candidates: string[];
}

export interface RegionProbeResult {
  key: RegionKey;
  label: string;
  critical: boolean;
  matched: boolean;
  selector: string | null;
  count: number;
  confidence: number; // 0..1
}

export interface SelectorReport {
  overallConfidence: number; // 0..1
  criticalConfidence: number; // 0..1
  safeMode: boolean;
  regions: RegionProbeResult[];
  timestamp: number;
}

export const REGION_SPECS: RegionSpec[] = [
  { key: 'app', label: 'App Shell', critical: true, candidates: ['#app .two', '#app > div > div', '[data-testid="app-wrapper"]', '#app'] },
  { key: 'navRail', label: 'Left Nav Rail', critical: false, candidates: ['[data-wa-studio-nav="1"]', 'header[data-testid="chatlist-header-rail"]', '[data-testid="navbar-rail"]', '[data-testid="chatlist-nav"]', '#app nav', '[data-wa-role="nav-rail"]'] },
  { key: 'sidebar', label: 'Chat Sidebar', critical: true, candidates: ['#side', '[data-testid="chatlist-panel"]', 'aside'] },
  { key: 'chatListHeader', label: 'Sidebar Header', critical: false, candidates: ['[data-wa-studio-clh="1"]', '[data-testid="chat-list-header"]', '#side > header', '#side header'] },
  { key: 'chatList', label: 'Chat List', critical: false, candidates: ['#pane-side', '[data-testid="chat-list"]', '[aria-label="Chat list"]'] },
  { key: 'chatRow', label: 'Chat Rows', critical: false, candidates: ['[data-testid="cell-frame-container"]', '#pane-side [role="listitem"]', '#pane-side [role="row"]', '#pane-side .chat-row'] },
  { key: 'main', label: 'Chat Pane (#main)', critical: true, candidates: ['#main', '[data-testid="conversation-panel-wrapper"]'] },
  { key: 'chatHeader', label: 'Chat Header', critical: true, candidates: ['#main > header', '[data-testid="conversation-header"]', '#main header'] },
  { key: 'chatTitle', label: 'Chat Title', critical: false, candidates: ['#main header [data-testid="conversation-info-header-chat-title"]', '#main header span[title]', '#main header h2', '#main header span[dir="auto"]'] },
  { key: 'msgContainer', label: 'Message Scroller', critical: true, candidates: ['#main [data-testid="conversation-panel-messages"]', '#main .copyable-area [role="application"]', '#main [data-scroll-area="messages"]', '#main [tabindex="-1"][role="region"]', '#main .copyable-area'] },
  { key: 'msgIn', label: 'Incoming Bubbles', critical: false, candidates: ['#main .message-in', '#main [data-wa-studio-bubble="in"]', '#main [data-testid="msg-container"].message-in', '#main [data-id^="false_"]', '#main [data-msg-dir="in"]'] },
  { key: 'msgOut', label: 'Outgoing Bubbles', critical: false, candidates: ['#main .message-out', '#main [data-wa-studio-bubble="out"]', '#main [data-testid="msg-container"].message-out', '#main [data-id^="true_"]', '#main [data-msg-dir="out"]'] },
  { key: 'msgText', label: 'Message Text', critical: false, candidates: ['.selectable-text.copyable-text', '[data-testid="msg-text"]', '.message-text'] },
  { key: 'composeFooter', label: 'Compose Footer', critical: true, candidates: ['#main > footer', '[data-testid="compose-box"]', '#main footer'] },
  { key: 'composePill', label: 'Compose Capsule', critical: false, candidates: ['[data-wa-studio-compose-pill="1"]', '#main footer [data-testid="conversation-compose-box-input"]', '#main footer > div', '#main footer .lexical-rich-text-input'] },
  { key: 'composeInput', label: 'Message Input', critical: false, candidates: ['#main footer [contenteditable="true"]', '[data-testid="conversation-compose-box-input"][contenteditable="true"]', '#main footer textarea'] },
  { key: 'sendBtn', label: 'Send Button', critical: false, candidates: ['#main footer [data-testid="compose-btn-send"]', '#main footer button[aria-label="Send"]', '#main footer span[data-icon="send"]'] },
  { key: 'typingIndicator', label: 'Typing Indicator', critical: false, candidates: ['[data-testid="typing-indicator"]', '#main header span[title="typing…"]', '#main header [data-status="typing"]'] },
];

export class SelectorRegistry {
  private overrides: Record<string, string> = {};
  private lastReport: SelectorReport | null = null;

  setOverrides(overrides: Record<string, string>): void {
    this.overrides = { ...overrides };
  }

  getSpec(key: RegionKey): RegionSpec | undefined {
    return REGION_SPECS.find((s) => s.key === key);
  }

  query(key: RegionKey): Element | null {
    const spec = this.getSpec(key);
    if (!spec) return null;
    const override = this.overrides[key];
    if (override) {
      try {
        const el = document.querySelector(override);
        if (el) return el;
      } catch {
        // invalid custom selector
      }
    }
    for (const sel of spec.candidates) {
      try {
        const el = document.querySelector(sel);
        if (el) return el;
      } catch {
        // skip
      }
    }
    return null;
  }

  queryAll(key: RegionKey): Element[] {
    const spec = this.getSpec(key);
    if (!spec) return [];
    const override = this.overrides[key];
    if (override) {
      try {
        const els = Array.from(document.querySelectorAll(override));
        if (els.length) return els;
      } catch {
        // invalid override
      }
    }
    for (const sel of spec.candidates) {
      try {
        const els = Array.from(document.querySelectorAll(sel));
        if (els.length) return els;
      } catch {
        // skip
      }
    }
    return [];
  }

  getSelectorFor(key: RegionKey): string {
    const spec = this.getSpec(key);
    if (!spec) return '';
    const override = this.overrides[key];
    if (override) return override;
    for (const sel of spec.candidates) {
      try {
        if (document.querySelector(sel)) return sel;
      } catch {
        // skip
      }
    }
    return spec.candidates[0];
  }

  tagStructuralRegions(): { navRail: Element | null; emptyStage: Element | null } {
    const sideEl = this.query('sidebar');
    const mainEl = this.query('main');

    // 1. Structurally tag the leftmost vertical icon rail (live WA Web 2026 gave it data-testid="chatlist-header"!)
    // Always identify it by narrow tall left-edge geometry first so we never collide with the "WhatsApp" top header.
    let navCandidate: Element | null =
      document.querySelector('header[data-testid="chatlist-header-rail"], [data-testid="navbar-rail"], [data-testid="chatlist-nav"], #app nav');
    if (navCandidate) {
      let col: Element = navCandidate;
      while (
        col.parentElement &&
        col.parentElement !== document.body &&
        col.parentElement !== document.documentElement &&
        col.parentElement.id !== 'app' &&
        col.parentElement.children.length === 1 &&
        (!sideEl || !col.parentElement.contains(sideEl)) &&
        (!mainEl || !col.parentElement.contains(mainEl))
      ) {
        const pr = col.parentElement.getBoundingClientRect();
        if (pr.width > 120) break;
        col = col.parentElement;
      }
      navCandidate = col;
    }
    if (!navCandidate && sideEl) {
      const sideRect = sideEl.getBoundingClientRect();
      const appEl = document.querySelector('#app') || document.body;
      let best: { el: Element; score: number } | null = null;
      appEl.querySelectorAll('header, nav, div, aside').forEach((el) => {
        if (el === sideEl || el.contains(sideEl) || sideEl.contains(el)) return;
        if (mainEl && (el === mainEl || el.contains(mainEl) || mainEl.contains(el))) return;
        const r = el.getBoundingClientRect();
        if (
          r.width >= 36 &&
          r.width <= 112 &&
          r.height >= Math.max(220, window.innerHeight * 0.5) &&
          r.right <= sideRect.left + 16 &&
          r.left <= Math.max(40, sideRect.left + 8)
        ) {
          const tagBonus = el.tagName === 'HEADER' || el.tagName === 'NAV' ? 20 : 0;
          const btnBonus = el.querySelectorAll('button, [role="button"]').length >= 2 ? 25 : 0;
          const score = r.height - Math.abs(r.width - 64) * 2 + tagBonus + btnBonus;
          if (!best || score > best.score) best = { el, score };
        }
      });
      if (best) {
        let col: Element = (best as { el: Element; score: number }).el;
        while (
          col.parentElement &&
          col.parentElement !== document.body &&
          col.parentElement !== document.documentElement &&
          col.parentElement.id !== 'app' &&
          col.parentElement.children.length === 1 &&
          !col.parentElement.contains(sideEl) &&
          col.parentElement.getBoundingClientRect().width <= 120
        ) {
          col = col.parentElement;
        }
        navCandidate = col;
      }
    }
    if (navCandidate) {
      document.querySelectorAll('[data-wa-studio-nav="1"]').forEach((el) => {
        if (el !== navCandidate) el.removeAttribute('data-wa-studio-nav');
      });
      navCandidate.setAttribute('data-wa-studio-nav', '1');
    } else if (!document.documentElement.classList.contains('wa-studio-focus')) {
      document.querySelectorAll('[data-wa-studio-nav="1"]').forEach((el) => el.removeAttribute('data-wa-studio-nav'));
    }

    // 1a. Structurally tag the "WhatsApp" top sidebar header (lives OUTSIDE #side at y=0..64 in WA Web 2026!)
    let clhCandidate: Element | null = document.querySelector('[data-testid="chat-list-header"], #side > header');
    if (!clhCandidate && sideEl) {
      const sideRect = sideEl.getBoundingClientRect();
      const navRight = navCandidate ? navCandidate.getBoundingClientRect().right : sideRect.left;
      const scope = sideEl.parentElement && (!mainEl || !sideEl.parentElement.contains(mainEl))
        ? sideEl.parentElement
        : (document.querySelector('#app') || document.body);
      let best: { el: Element; score: number } | null = null;
      scope.querySelectorAll('header, div').forEach((el) => {
        if (el === sideEl || el.contains(sideEl) || sideEl.contains(el)) return;
        if (navCandidate && (el === navCandidate || el.contains(navCandidate) || navCandidate.contains(el))) return;
        if (mainEl && (el === mainEl || el.contains(mainEl) || mainEl.contains(el))) return;
        const r = el.getBoundingClientRect();
        if (
          r.top <= 16 &&
          r.height >= 36 &&
          r.height <= 96 &&
          r.left >= navRight - 8 &&
          r.left <= sideRect.left + 20 &&
          r.width >= Math.max(200, sideRect.width * 0.7) &&
          r.width <= sideRect.width + 24
        ) {
          const isOuter = el.parentElement === sideEl.parentElement ? 30 : 0;
          const isHdr = el.tagName === 'HEADER' ? 20 : 0;
          const score = isOuter + isHdr + r.height;
          if (!best || score > best.score) best = { el, score };
        }
      });
      if (best) clhCandidate = (best as { el: Element; score: number }).el;
    }
    document.querySelectorAll('[data-wa-studio-clh="1"]').forEach((el) => {
      if (el !== clhCandidate) el.removeAttribute('data-wa-studio-clh');
    });
    if (clhCandidate) clhCandidate.setAttribute('data-wa-studio-clh', '1');

    // 1c. Tag the real floating rounded compose pill inside #main footer (5 levels deep in WA Web 2026!)
    let composePill: Element | null = null;
    if (mainEl) {
      const footer = mainEl.querySelector('footer');
      const input = footer?.querySelector('[data-testid="conversation-compose-box-input"], [contenteditable="true"], textarea');
      if (footer && input) {
        const footerRect = footer.getBoundingClientRect();
        let cur: Element | null = input.parentElement;
        while (cur && cur !== footer) {
          const cs = getComputedStyle(cur);
          const rad = parseFloat(cs.borderRadius) || 0;
          const bg = cs.backgroundColor;
          const r = cur.getBoundingClientRect();
          if (
            r.width >= 160 &&
            r.height >= 32 &&
            r.height <= Math.max(96, footerRect.height + 8) &&
            (rad >= 14 || !isTransparentColor(bg))
          ) {
            composePill = cur;
            break;
          }
          cur = cur.parentElement;
        }
        if (!composePill) {
          composePill = footer.querySelector(':scope > div:not(.wa-studio-fx-frame):not(.wa-studio-cap)');
        }
      }
    }
    document.querySelectorAll('[data-wa-studio-compose-pill="1"]').forEach((el) => {
      if (el !== composePill) el.removeAttribute('data-wa-studio-compose-pill');
    });
    if (composePill) composePill.setAttribute('data-wa-studio-compose-pill', '1');

    // 1b. Structurally tag "Get WhatsApp for Windows" promo banner so it never stays an opaque slab
    let promoCandidate: Element | null = null;
    if (sideEl) {
      const paneSide = this.query('chatList');
      const scopes = [sideEl, sideEl.parentElement, document.querySelector('#app')].filter(Boolean) as Element[];
      for (const scope of scopes) {
        if (promoCandidate) break;
        const els = scope.querySelectorAll('a, button, [role="button"], span');
        for (const el of els) {
          if (paneSide && paneSide.contains(el)) continue;
          if (mainEl && mainEl.contains(el)) continue;
          if (navCandidate && navCandidate.contains(el)) continue;
          const txt = (el.textContent || '').trim();
          if (txt.length > 80 || !/^(Get|Download)\s+WhatsApp/i.test(txt)) continue;
          let cur: Element | null = el;
          const sideW = sideEl.getBoundingClientRect().width || 460;
          while (cur && cur.parentElement) {
            const p: Element = cur.parentElement;
            if (p === sideEl) {
              if (cur !== paneSide) promoCandidate = cur;
              break;
            }
            const r = cur.getBoundingClientRect();
            const pr = p.getBoundingClientRect();
            if (pr.height > 120 && r.height > 28 && r.height <= 96 && r.width <= sideW + 48 && (!paneSide || !cur.contains(paneSide))) {
              promoCandidate = cur;
            }
            if (p === document.body || p === document.documentElement) break;
            cur = p;
          }
          if (promoCandidate) break;
        }
      }
    }
    document.querySelectorAll('[data-wa-studio-promo="1"]').forEach((el) => {
      if (el !== promoCandidate) el.removeAttribute('data-wa-studio-promo');
    });
    if (promoCandidate) promoCandidate.setAttribute('data-wa-studio-promo', '1');

    // 2. When no chat is open (#main absent), tag the welcome/empty center stage (live WA Web 2026 uses [data-testid="intro-panel"])
    let emptyCandidate: Element | null = null;
    if (!mainEl && sideEl) {
      emptyCandidate = document.querySelector('[data-testid="intro-panel"], [data-testid="drawer-middle"] section');
      if (!emptyCandidate) {
        const sideRect = sideEl.getBoundingClientRect();
        const sideWrap =
          sideEl.parentElement &&
          sideEl.parentElement !== document.body &&
          sideEl.parentElement.getBoundingClientRect().width <= sideRect.width + 24
            ? sideEl.parentElement
            : sideEl;
        const parent = sideWrap.parentElement;
        if (parent) {
          let bestW = 0;
          for (const sib of Array.from(parent.children)) {
            if (sib === sideWrap || sib === sideEl || sib === navCandidate || sib.contains(sideEl)) continue;
            // Never misclassify a renamed/broken <main> chat pane (or any pane with a compose box/messages) as the welcome screen!
            if (
              sib.tagName === 'MAIN' ||
              sib.querySelector('footer, [contenteditable="true"], .message-in, .message-out, [data-msg-dir]')
            ) {
              continue;
            }
            const r = sib.getBoundingClientRect();
            if (r.left >= sideRect.right - 12 && r.width >= 200 && r.height >= 260 && r.width > bestW) {
              bestW = r.width;
              emptyCandidate = sib;
            }
          }
        }
      }
    }
    document.querySelectorAll('[data-wa-studio-empty="1"]').forEach((el) => {
      if (el !== emptyCandidate) el.removeAttribute('data-wa-studio-empty');
    });
    if (emptyCandidate) emptyCandidate.setAttribute('data-wa-studio-empty', '1');

    // 3. Tag dedicated sidebar column wrapper & shared grid parent so Zen Focus Mode collapses the full track cleanly
    let sideCol: Element | null = null;
    let gridParent: Element | null = null;
    const stageEl = mainEl || emptyCandidate;
    if (sideEl && stageEl) {
      let cur: Element | null = sideEl;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const p: Element | null = cur.parentElement;
        if (!p) break;
        if (p.contains(stageEl)) {
          if (cur !== sideEl && !cur.contains(stageEl) && (!navCandidate || !cur.contains(navCandidate))) {
            sideCol = cur;
          }
          if (getComputedStyle(p).display.includes('grid')) {
            gridParent = p;
          }
          break;
        }
        cur = p;
      }
      // Also detect grid wrapper one level up if stageEl sits in a sibling flex wrapper
      if (!gridParent && sideEl.parentElement && getComputedStyle(sideEl.parentElement).display.includes('grid')) {
        gridParent = sideEl.parentElement;
      }
    }
    if (!document.documentElement.classList.contains('wa-studio-focus')) {
      document.querySelectorAll('[data-wa-studio-side-col="1"]').forEach((el) => {
        if (el !== sideCol) el.removeAttribute('data-wa-studio-side-col');
      });
      if (sideCol) sideCol.setAttribute('data-wa-studio-side-col', '1');
      document.querySelectorAll('[data-wa-studio-grid="1"]').forEach((el) => {
        if (el !== gridParent) el.removeAttribute('data-wa-studio-grid');
      });
      if (gridParent) gridParent.setAttribute('data-wa-studio-grid', '1');
    }

    return { navRail: navCandidate, emptyStage: emptyCandidate };
  }

  // Shared host for sidebar wallpaper so ONE seamless wallpaper spans BOTH the left nav rail AND #side!
  findSidebarWallpaperTarget(sideEl: HTMLElement | null): {
    container: HTMLElement | null;
    mode: 'exact' | 'bounded';
    navRail: HTMLElement | null;
  } {
    if (!sideEl) return { container: null, mode: 'exact', navRail: null };
    const navEl = document.querySelector('[data-wa-studio-nav="1"]') as HTMLElement | null;
    const mainEl = this.query('main');

    if (navEl && navEl !== sideEl && !sideEl.contains(navEl) && !navEl.contains(sideEl)) {
      const anc = new Set<Element>();
      let cur: Element | null = navEl;
      while (cur) { anc.add(cur); cur = cur.parentElement; }
      cur = sideEl;
      let common: HTMLElement | null = null;
      while (cur) {
        if (anc.has(cur)) { common = cur as HTMLElement; break; }
        cur = cur.parentElement;
      }
      if (common && common !== document.body && common !== document.documentElement) {
        const cr = common.getBoundingClientRect();
        const sr = sideEl.getBoundingClientRect();
        const hasMain = Boolean(mainEl && common.contains(mainEl));
        const mode: 'exact' | 'bounded' = !hasMain && cr.width > 0 && cr.width <= sr.width + 140 ? 'exact' : 'bounded';
        return { container: common, mode, navRail: navEl };
      }
    }
    return { container: sideEl, mode: 'exact', navRail: navEl };
  }

  probe(): SelectorReport {
    this.tagStructuralRegions();
    const regions: RegionProbeResult[] = [];
    let totalScore = 0;
    let criticalScore = 0;
    let criticalCount = 0;
    const hasOpenChat = Boolean(this.query('main'));
    const isWelcomeScreen = !hasOpenChat && Boolean(document.querySelector('[data-wa-studio-empty="1"]'));

    for (const spec of REGION_SPECS) {
      const override = this.overrides[spec.key];
      const candidates = override ? [override, ...spec.candidates] : spec.candidates;
      let matchedSel: string | null = null;
      let count = 0;
      let rankBonus = 0;

      for (let i = 0; i < candidates.length; i++) {
        try {
          const found = document.querySelectorAll(candidates[i]);
          if (found.length > 0) {
            matchedSel = candidates[i];
            count = found.length;
            rankBonus = Math.max(0.65, 1 - i * 0.1);
            break;
          }
        } catch {
          // ignore
        }
      }

      const confidence = matchedSel ? Number(rankBonus.toFixed(2)) : 0;
      totalScore += confidence;
      // Don't trigger Safe Mode on WhatsApp's welcome screen where #main isn't mounted yet
      const isActiveCritical = spec.critical && (!isWelcomeScreen || spec.key === 'app' || spec.key === 'sidebar');
      if (isActiveCritical) {
        criticalScore += confidence;
        criticalCount++;
      }

      regions.push({
        key: spec.key,
        label: spec.label,
        critical: spec.critical,
        matched: Boolean(matchedSel),
        selector: matchedSel,
        count,
        confidence,
      });
    }

    const overallConfidence = Number((totalScore / Math.max(1, REGION_SPECS.length)).toFixed(2));
    const criticalConfidence = Number((criticalScore / Math.max(1, criticalCount)).toFixed(2));
    const safeMode = criticalCount > 0 && criticalConfidence < 0.45;

    this.lastReport = {
      overallConfidence,
      criticalConfidence,
      safeMode,
      regions,
      timestamp: Date.now(),
    };
    return this.lastReport;
  }

  getLastReport(): SelectorReport | null {
    return this.lastReport;
  }
}

export function buildRobustSelector(el: Element): string {
  if (el.id) return `#${CSS.escape(el.id)}`;
  const testId = el.getAttribute('data-testid');
  if (testId) return `[data-testid="${CSS.escape(testId)}"]`;
  const parts: string[] = [];
  let cur: Element | null = el;
  for (let i = 0; i < 4 && cur && cur !== document.body; i++) {
    let seg = cur.tagName.toLowerCase();
    if (cur.id) {
      parts.unshift(`#${CSS.escape(cur.id)}`);
      break;
    }
    const cls = Array.from(cur.classList)
      .filter((c) => !c.startsWith('wa-studio') && c.length < 32)
      .slice(0, 2);
    if (cls.length) seg += '.' + cls.map((c) => CSS.escape(c)).join('.');
    parts.unshift(seg);
    cur = cur.parentElement;
  }
  return parts.join(' > ');
}

// Hash-free structural bubble detector & tagger (works across legacy WA Web & WDS 2025/2026 DOMs!)
function isTransparentColor(bg: string): boolean {
  if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') return true;
  const m = bg.match(/rgba\(\s*\d+,\s*\d+,\s*\d+,\s*([0-9.]+)\s*\)/);
  return Boolean(m && Number(m[1]) <= 0.04);
}

function findPaintedBubbleEl(msgEl: Element): HTMLElement | null {
  // Prefer already-tagged direct bubble inside this message if still connected
  const tagged = msgEl.querySelector(':scope > [data-wa-studio-bubble]') as HTMLElement | null;
  if (tagged) return tagged;
  if (msgEl.getAttribute('data-wa-studio-bubble')) return msgEl as HTMLElement;

  // Classic direct child match: #main .message-in > div / .message-out > div / [data-msg-dir] > div
  const isClassic =
    msgEl.classList.contains('message-in') ||
    msgEl.classList.contains('message-out') ||
    msgEl.hasAttribute('data-msg-dir');

  // Walk upward from message text node to locate the exact painted WA bubble card (ignoring quotes/buttons!)
  const textNode = msgEl.querySelector('.copyable-text, [data-pre-plain-text], [data-testid="msg-text"], .selectable-text');
  if (textNode) {
    let cur: HTMLElement | null = textNode.parentElement;
    let painted: HTMLElement | null = null;
    while (cur && cur !== msgEl.parentElement) {
      if (
        !cur.closest('[data-testid="quoted-message"], .quoted-mention, .wa-studio-cap, .wa-studio-fx-frame') &&
        !cur.matches('button, [role="button"], span[data-icon]')
      ) {
        const bg = getComputedStyle(cur).backgroundColor;
        if (!isTransparentColor(bg)) {
          painted = cur;
        }
      }
      if (cur === msgEl) break;
      cur = cur.parentElement;
    }
    if (painted) return painted;
  }

  // Fallback for live WA Web 2026 [data-testid="msg-container"] (painted bubble is a DIRECT child DIV at z-index:200!)
  const msgContainer = (msgEl.matches('[data-testid="msg-container"]')
    ? msgEl
    : msgEl.querySelector('[data-testid="msg-container"]')) as HTMLElement | null;
  if (msgContainer) {
    if (!isTransparentColor(getComputedStyle(msgContainer).backgroundColor)) return msgContainer;
    // Check direct child DIVs FIRST (avoids picking quoted-message or floating circular forward-media buttons!)
    const directPainted = Array.from(msgContainer.children).find((el) => {
      if (el.tagName !== 'DIV' || el.matches('.wa-studio-cap, [data-testid="quoted-message"]')) return false;
      const cs = getComputedStyle(el);
      if (cs.position === 'absolute') return false;
      const r = el.getBoundingClientRect();
      return r.width >= 28 && r.height >= 18 && !isTransparentColor(cs.backgroundColor);
    }) as HTMLElement | undefined;
    if (directPainted) return directPainted;
    const inner = Array.from(msgContainer.querySelectorAll('div')).find((d) => {
      if (d.closest('[data-testid="quoted-message"], .wa-studio-cap')) return false;
      const cs = getComputedStyle(d);
      if (cs.position === 'absolute') return false;
      const r = d.getBoundingClientRect();
      return r.width >= 28 && r.height >= 20 && !isTransparentColor(cs.backgroundColor);
    }) as HTMLElement | undefined;
    if (inner) return inner;
    return msgContainer;
  }

  if (isClassic) {
    const firstDiv = msgEl.querySelector(':scope > div') as HTMLElement | null;
    if (firstDiv) return firstDiv;
  }

  // Last resort: widest direct non-transparent div child
  const firstChild = msgEl.querySelector(':scope > div') as HTMLElement | null;
  return firstChild || (msgEl as HTMLElement);
}

function detectBubbleDir(msgEl: Element, panelCenterX: number): 'in' | 'out' | null {
  if (msgEl.classList.contains('message-out') || msgEl.getAttribute('data-msg-dir') === 'out') return 'out';
  if (msgEl.classList.contains('message-in') || msgEl.getAttribute('data-msg-dir') === 'in') return 'in';

  const dataId =
    msgEl.getAttribute('data-id') ||
    msgEl.closest('[data-id]')?.getAttribute('data-id') ||
    msgEl.querySelector('[data-id]')?.getAttribute('data-id') ||
    '';
  if (dataId.startsWith('true_')) return 'out';
  if (dataId.startsWith('false_')) return 'in';

  if (
    msgEl.querySelector('[data-testid="tail-out"], [data-icon="tail-out"], [data-icon="msg-check"], [data-icon="msg-dblcheck"], [data-icon="msg-dblcheck-ack"], [data-icon="msg-time"], [aria-label="You:"], [aria-label*="Delivered"], [aria-label*="Read"], [aria-label*="Sent"]')
  ) return 'out';
  if (msgEl.querySelector('[data-testid="tail-in"], [data-icon="tail-in"]')) return 'in';

  if (panelCenterX > 0) {
    const r = msgEl.getBoundingClientRect();
    if (r.width > 0) {
      return r.left + r.width / 2 >= panelCenterX ? 'out' : 'in';
    }
  }
  return null;
}

export function tagMessageBubbles(mainEl: HTMLElement | null): number {
  if (!mainEl) return 0;
  const pRect = mainEl.getBoundingClientRect();
  const centerX = pRect.width > 0 ? pRect.left + pRect.width / 2 : 0;

  const rawNodes = mainEl.querySelectorAll(
    '.message-in, .message-out, [data-msg-dir="in"], [data-msg-dir="out"], [data-id^="false_"], [data-id^="true_"], [data-testid="msg-container"]',
  );
  const seenRoots = new Set<Element>();
  const roots: Element[] = [];

  rawNodes.forEach((node) => {
    if (node.closest('.wa-studio-media-layer, header, footer, [data-testid="quoted-message"]')) return;
    // Canonicalize to outermost message wrapper inside the row (prefer .message-in/.message-out/[data-msg-dir])
    let root: Element =
      node.closest('.message-in, .message-out, [data-msg-dir="in"], [data-msg-dir="out"]') ||
      node.closest('[data-id^="false_"], [data-id^="true_"]') ||
      node;
    if (!mainEl.contains(root)) root = node;
    if (seenRoots.has(root)) return;
    seenRoots.add(root);
    roots.push(root);
  });

  // Batch reads first to avoid layout thrashing on long chats
  const plan: Array<{ root: Element; bubble: HTMLElement; dir: 'in' | 'out' }> = [];
  for (const root of roots) {
    const dir = detectBubbleDir(root, centerX);
    if (!dir) continue;
    const bubble = findPaintedBubbleEl(root);
    if (!bubble || bubble.closest('.wa-studio-media-layer, header, footer')) continue;
    plan.push({ root, bubble, dir });
  }

  for (const { root, bubble, dir } of plan) {
    if (root.getAttribute('data-wa-studio-msg') !== dir) {
      root.setAttribute('data-wa-studio-msg', dir);
    }
    if (bubble.getAttribute('data-wa-studio-bubble') !== dir) {
      bubble.setAttribute('data-wa-studio-bubble', dir);
    }
    // Tag any intermediate wrappers between root and bubble (plus parent [role="row"]) so borders/bg strip cleanly
    let w: Element | null = bubble.parentElement;
    while (w && w !== mainEl) {
      if (w.getAttribute('data-wa-studio-msg-wrap') !== '1') {
        w.setAttribute('data-wa-studio-msg-wrap', '1');
      }
      if (w === root) break;
      w = w.parentElement;
    }
  }
  return plan.length;
}

export const selectors = new SelectorRegistry();
