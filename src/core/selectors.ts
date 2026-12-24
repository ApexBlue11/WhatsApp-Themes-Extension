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
  { key: 'navRail', label: 'Left Nav Rail', critical: false, candidates: ['header[data-testid="chatlist-header-rail"]', '[data-testid="navbar-rail"]', 'div[role="tablist"]', '#app nav', '[data-wa-role="nav-rail"]'] },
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

  probe(): SelectorReport {
    const regions: RegionProbeResult[] = [];
    let totalScore = 0;
    let criticalScore = 0;
    let criticalCount = 0;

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
      if (spec.critical) {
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
    const safeMode = criticalConfidence < 0.45;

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
