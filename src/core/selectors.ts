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
  { key: 'chatListHeader', label: 'Sidebar Header', critical: false, candidates: ['#side > header', '[data-testid="chatlist-header"]', '#side header'] },
  { key: 'chatList', label: 'Chat List', critical: false, candidates: ['#pane-side', '[data-testid="chat-list"]', '[aria-label="Chat list"]'] },
  { key: 'chatRow', label: 'Chat Rows', critical: false, candidates: ['[data-testid="cell-frame-container"]', '#pane-side [role="listitem"]', '#pane-side [role="row"]', '#pane-side .chat-row'] },
  { key: 'main', label: 'Chat Pane (#main)', critical: true, candidates: ['#main', '[data-testid="conversation-panel-wrapper"]'] },
  { key: 'chatHeader', label: 'Chat Header', critical: true, candidates: ['#main > header', '[data-testid="conversation-header"]', '#main header'] },
  { key: 'chatTitle', label: 'Chat Title', critical: false, candidates: ['#main header [data-testid="conversation-info-header-chat-title"]', '#main header span[title]', '#main header h2', '#main header span[dir="auto"]'] },
  { key: 'msgContainer', label: 'Message Scroller', critical: true, candidates: ['#main [data-testid="conversation-panel-messages"]', '#main .copyable-area [role="application"]', '#main [data-scroll-area="messages"]', '#main [tabindex="-1"][role="region"]', '#main .copyable-area'] },
  { key: 'msgIn', label: 'Incoming Bubbles', critical: false, candidates: ['#main .message-in', '#main [data-testid="msg-container"].message-in', '#main [data-msg-dir="in"]'] },
  { key: 'msgOut', label: 'Outgoing Bubbles', critical: false, candidates: ['#main .message-out', '#main [data-testid="msg-container"].message-out', '#main [data-msg-dir="out"]'] },
  { key: 'msgText', label: 'Message Text', critical: false, candidates: ['.selectable-text.copyable-text', '[data-testid="msg-text"]', '.message-text'] },
  { key: 'composeFooter', label: 'Compose Footer', critical: true, candidates: ['#main > footer', '[data-testid="compose-box"]', '#main footer'] },
  { key: 'composePill', label: 'Compose Capsule', critical: false, candidates: ['#main footer [data-testid="conversation-compose-box-input"]', '#main footer > div', '#main footer .lexical-rich-text-input'] },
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

    // 1. Structurally tag the leftmost vertical icon rail (44-88px wide, tall, directly left of #side)
    let navCandidate: Element | null =
      document.querySelector('header[data-testid="chatlist-header-rail"], [data-testid="navbar-rail"], [data-testid="chatlist-nav"], #app nav');
    if (!navCandidate && sideEl) {
      const sideRect = sideEl.getBoundingClientRect();
      const appEl = document.querySelector('#app') || document.body;
      let best: { el: Element; score: number } | null = null;
      appEl.querySelectorAll('header, nav, div, aside').forEach((el) => {
        if (el === sideEl || el.contains(sideEl) || sideEl.contains(el)) return;
        const r = el.getBoundingClientRect();
        if (r.width >= 40 && r.width <= 96 && r.height >= Math.max(260, window.innerHeight * 0.55) && r.right <= sideRect.left + 8 && r.left <= 24) {
          const tagBonus = el.tagName === 'HEADER' || el.tagName === 'NAV' ? 20 : 0;
          const score = r.height - Math.abs(r.width - 64) * 2 + tagBonus;
          if (!best || score > best.score) best = { el, score };
        }
      });
      if (best) navCandidate = (best as { el: Element; score: number }).el;
    }
    document.querySelectorAll('[data-wa-studio-nav="1"]').forEach((el) => {
      if (el !== navCandidate) el.removeAttribute('data-wa-studio-nav');
    });
    if (navCandidate) navCandidate.setAttribute('data-wa-studio-nav', '1');

    // 2. When no chat is open (#main absent), tag the welcome/empty center stage beside #side
    let emptyCandidate: Element | null = null;
    if (!mainEl && sideEl) {
      const sideRect = sideEl.getBoundingClientRect();
      const parent = sideEl.parentElement;
      if (parent) {
        let bestW = 0;
        for (const sib of Array.from(parent.children)) {
          if (sib === sideEl || sib === navCandidate || sib.contains(sideEl)) continue;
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

export const selectors = new SelectorRegistry();
