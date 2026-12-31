import { CONTROL_SCHEMA, STYLE_PACKS, StudioState, ThemeTokens } from '../schema/tokens';
import { hexToRgba } from './palette';
import { EffectiveConfig } from './store';

const STYLE_ID = 'wa-studio-compiled-css';

export function buildThemeCss(state: StudioState, effective: EffectiveConfig): string {
  if (!state.enabled) return '';
  const t: ThemeTokens = effective.tokens;
  const pack = STYLE_PACKS[state.pack] ?? STYLE_PACKS['floating-glass'];
  const animScale = Math.max(0.25, Math.min(2, t.animationSpeed || 1));

  const navBg = hexToRgba(t.navBg, t.navAlpha);
  const headerBg = hexToRgba(t.headerBg, t.headerAlpha);
  const sidebarBg = hexToRgba(t.sidebarBg, t.sidebarAlpha);
  const composeBg = hexToRgba(t.composeBg, t.composeAlpha);
  const cardBg = hexToRgba(t.cardBg, t.cardAlpha);
  const msgInBg = hexToRgba(t.incomingBg, t.incomingAlpha);
  const msgOutBg = hexToRgba(t.outgoingBg, t.outgoingAlpha);
  const glassBorder = `rgba(255, 255, 255, ${t.glassBorderAlpha.toFixed(3)})`;
  const sheenAlpha = t.specularSheen.toFixed(3);
  const accentSoft = hexToRgba(t.accent, 0.24);
  const accentGlow = hexToRgba(t.accent, 0.42);
  const hasChatMedia = effective.chatMedia.mode !== 'none';
  const navBackdrop = t.navBlur > 0 ? `blur(${t.navBlur}px) saturate(145%)` : 'none';
  const headerBackdrop = t.headerBlur > 0 ? `blur(${t.headerBlur}px) saturate(145%)` : 'none';
  const sidebarBackdrop = t.sidebarBlur > 0 ? `blur(${t.sidebarBlur}px) saturate(135%)` : 'none';
  const composeBackdrop = t.composeBlur > 0 ? `blur(${t.composeBlur}px) saturate(155%)` : 'none';
  const navBorderRight = t.navAlpha <= 0.01 && t.navBlur === 0 ? '0 none transparent' : `1px solid ${glassBorder}`;

  const packExtra =
    pack.cssFlavor === 'terminal'
      ? `
        #main::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
          background: repeating-linear-gradient(
            to bottom,
            rgba(57, 255, 136, 0.025) 0px,
            rgba(57, 255, 136, 0.025) 1px,
            transparent 1px,
            transparent 3px
          );
        }
        #main .message-in > div,
        #main .message-out > div,
        #main [data-wa-studio-bubble="in"],
        #main [data-wa-studio-bubble="out"] {
          border: 1px solid rgba(57, 255, 136, 0.35) !important;
          box-shadow: 0 0 12px rgba(57, 255, 136, 0.08) !important;
        }
      `
      : pack.cssFlavor === 'pill'
      ? `
        #main .message-in > div, #main [data-wa-studio-bubble="in"] { border-bottom-left-radius: 6px !important; }
        #main .message-out > div, #main [data-wa-studio-bubble="out"] { border-bottom-right-radius: 6px !important; }
      `
      : pack.cssFlavor === 'editorial'
      ? `
        #main .selectable-text, #main .message-text {
          letter-spacing: 0.01em !important;
          line-height: 1.52 !important;
        }
      `
      : pack.cssFlavor === 'zen'
      ? `
        #side, #main {
          letter-spacing: -0.005em;
        }
        #main .message-in > div,
        #main .message-out > div,
        #main [data-wa-studio-bubble="in"],
        #main [data-wa-studio-bubble="out"] {
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.14) !important;
        }
      `
      : '';

  const schemaVars = CONTROL_SCHEMA.map((c) => {
    const raw = t[c.key];
    if (c.type === 'range' && c.unit === 'px') return `    ${c.cssVar}: ${raw}px;`;
    if (c.type === 'boolean') return `    ${c.cssVar}: ${raw ? 1 : 0};`;
    return `    ${c.cssVar}: ${raw};`;
  }).join('\n');

  return `
@layer wa-studio {
  :root {
${schemaVars}
    --wa-studio-accent-soft: ${accentSoft};
    --wa-studio-accent-glow: ${accentGlow};
    --wa-studio-sheen-x: 50%;
    --wa-studio-sheen-y: 50%;
    --wa-studio-font: ${t.fontFamily};
    --wa-studio-anim-ms: ${Math.round(280 / animScale)}ms;
    --wa-studio-glass-border: ${glassBorder};
    --wa-studio-msg-in-bg: ${msgInBg};
    --wa-studio-msg-out-bg: ${msgOutBg};
    --wa-studio-msg-in-fg: ${t.incomingText};
    --wa-studio-msg-out-fg: ${t.outgoingText};
  }

  /* Local WDS surface token overrides (never stomp global native modals/dialogs) */
  #app, #side, #main, #pane-side, [data-wa-studio-nav="1"], [data-wa-studio-clh="1"], [data-wa-studio-side-col="1"], [data-wa-studio-empty="1"], [data-wa-studio-promo="1"], [data-wa-studio-side-host="1"], [data-testid="intro-panel"] {
    --background-default: transparent !important;
    --background-default-hover: rgba(255, 255, 255, 0.06) !important;
    --panel-background: transparent !important;
    --panel-background-deep: transparent !important;
    --panel-header-background: transparent !important;
    --conversation-panel-background: transparent !important;
    --compose-panel-background: transparent !important;
    --rich-text-panel-background: transparent !important;
    --chat-background: transparent !important;
    --WDS-surface-default: transparent !important;
    --WDS-surface-default-RGB: 0, 0, 0 !important;
    --WDS-surface-default-alt: transparent !important;
    --WDS-surface-elevated-default: rgba(255, 255, 255, 0.05) !important;
    --WDS-surface-elevated-emphasized: transparent !important;
    --WDS-surface-emphasized: transparent !important;
    --WDS-components-surface-nav-bar: transparent !important;
    --WDS-systems-chat-background-wallpaper: transparent !important;
    --WDS-systems-chat-background-wallpaper-RGB: 0, 0, 0 !important;
    --WDS-systems-chat-surface-tray: transparent !important;
    --WDS-systems-chat-surface-composer: transparent !important;
    --WDS-systems-bubble-surface-incoming: ${msgInBg} !important;
    --WDS-systems-bubble-surface-outgoing: ${msgOutBg} !important;
    --WDS-systems-bubble-surface-overlay: rgba(8, 12, 18, 0.28) !important;
    --WDS-systems-bubble-outline: transparent !important;
    --WDS-background-default: transparent !important;
    --WDS-background-wash-plain: transparent !important;
    --WDS-background-wash-plain-RGB: 0, 0, 0 !important;
    --WDS-background-wash-inset: transparent !important;
    --WDS-background-wash-inset-RGB: 0, 0, 0 !important;
    --WDS-lines-divider: transparent !important;
    --WDS-lines-outline-deemphasized: transparent !important;
    --WDS-lines-outline-default: transparent !important;
    --navbar-background: transparent !important;
    --intro-background: transparent !important;
    --startup-background: transparent !important;
    --conversation-panel-border: transparent !important;
    --WDS-persistent-activity-indicator: ${t.accent} !important;
    --incoming-background: ${msgInBg} !important;
    --incoming-background-deemphasized: ${msgInBg} !important;
    --outgoing-background: ${msgOutBg} !important;
    --outgoing-background-deemphasized: ${msgOutBg} !important;
    --compose-input-background: transparent !important;
    --compose-input-border: transparent !important;
    --border-list: transparent !important;
    --border-panel: transparent !important;
    font-family: var(--wa-studio-font);
  }

  html, body, #app {
    background: #060910 !important;
  }

  [data-wa-studio-side-host="1"],
  [data-wa-studio-side-col="1"],
  #app .two {
    background: transparent !important;
    background-color: transparent !important;
  }

  /* Left Navigation Rail — WA Web 2026 renamed it data-testid="chatlist-header", so target structural tag strictly! */
  [data-wa-studio-nav="1"],
  header[data-testid="chatlist-header-rail"],
  [data-testid="navbar-rail"],
  [data-testid="chatlist-nav"],
  #app nav,
  [data-wa-role="nav-rail"] {
    --WDS-components-surface-nav-bar: transparent !important;
    --WDS-surface-emphasized: transparent !important;
    --navbar-background: transparent !important;
    --WDS-surface-default: transparent !important;
    --WDS-background-wash-plain: transparent !important;
    --WDS-background-wash-inset: transparent !important;
    background: ${navBg} !important;
    background-color: ${navBg} !important;
    background-image: none !important;
    backdrop-filter: ${navBackdrop} !important;
    -webkit-backdrop-filter: ${navBackdrop} !important;
    border-right: ${navBorderRight} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: background-color 240ms ease, backdrop-filter 240ms ease;
  }
  [data-wa-studio-nav="1"] > div,
  [data-wa-studio-nav="1"] > div > div,
  [data-wa-studio-nav="1"] > header,
  [data-wa-studio-nav="1"] > nav,
  [data-wa-studio-nav="1"] div:not([role="button"]):not([aria-selected="true"]):not([aria-pressed="true"]):not(.rail-ico) {
    --WDS-components-surface-nav-bar: transparent !important;
    --WDS-surface-emphasized: transparent !important;
    --navbar-background: transparent !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }
  /* Avoid double-painting nested header inside outer tagged nav rail wrapper */
  [data-wa-studio-nav="1"] header[data-testid="chatlist-header-rail"],
  [data-wa-studio-nav="1"] [data-testid="navbar-rail"],
  [data-wa-studio-nav="1"] [data-testid="chatlist-nav"] {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border-right: 0 none transparent !important;
  }

  /* Sidebar Container — NEVER force position/overflow overrides on inner WA children!
     isolation: isolate puts media (z:-2) and FX (z:-1) strictly behind EVERY child element. */
  #side, [data-testid="chatlist-panel"] {
    position: relative !important;
    isolation: isolate;
    background: ${sidebarBg} !important;
    background-color: ${sidebarBg} !important;
    backdrop-filter: ${sidebarBackdrop} !important;
    -webkit-backdrop-filter: ${sidebarBackdrop} !important;
    border-right: 1px solid ${glassBorder} !important;
    transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1),
                min-width 260ms cubic-bezier(0.22, 1, 0.36, 1),
                opacity 220ms ease,
                transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
                background-color 320ms ease;
  }

  /* "WhatsApp" Top Sidebar Header — lives OUTSIDE #side at y=0..64 in WA Web 2026! */
  [data-wa-studio-clh="1"],
  [data-testid="chat-list-header"],
  #side > header,
  #side header {
    background: ${headerBg} !important;
    background-color: ${headerBg} !important;
    backdrop-filter: ${headerBackdrop} !important;
    -webkit-backdrop-filter: ${headerBackdrop} !important;
    border-bottom: 1px solid ${glassBorder} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: background-color 240ms ease;
  }
  [data-wa-studio-clh="1"] header,
  [data-wa-studio-clh="1"] div:not([role="button"]):not([role="menu"]),
  [data-testid="chat-list-header"] div:not([role="button"]):not([role="menu"]),
  #side > header div:not([role="button"]):not([role="menu"]) {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  /* Keep inner chat list, search, filter pills row & promo wrappers transparent WITHOUT altering position/height/z-index! */
  #pane-side,
  [data-testid="chat-list"],
  [data-testid="chat_list_filters_row"],
  #side > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas):not(header),
  #side > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas):not(header) > div,
  #pane-side > div,
  [data-wa-studio-promo="1"],
  [data-wa-studio-promo="1"] > div,
  [data-wa-studio-promo="1"] > div > div {
    background-color: transparent !important;
    background-image: none !important;
  }

  /* Single clean frosted search capsule inside #side */
  #side div:has(> [contenteditable="true"]):not(#pane-side *):not(:has(div > [contenteditable="true"])),
  #side div:has(> input[type="text"]):not(:has(div > input[type="text"])) {
    background-color: rgba(255, 255, 255, 0.08) !important;
    border: 1px solid rgba(255, 255, 255, 0.10) !important;
    border-radius: 12px !important;
    box-shadow: none !important;
  }
  #side [role="textbox"],
  #side input[type="text"] {
    background-color: transparent !important;
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
    box-shadow: none !important;
  }

  /* Empty welcome home stage (when no chat is open) — blends seamlessly instead of flat #161717 */
  [data-wa-studio-empty="1"] {
    position: relative !important;
    isolation: isolate;
    overflow: hidden !important;
    background: ${hasChatMedia ? 'transparent' : hexToRgba(t.incomingBg, 0.25)} !important;
    background-color: ${hasChatMedia ? 'transparent' : hexToRgba(t.incomingBg, 0.25)} !important;
  }
  [data-wa-studio-empty="1"] > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas) {
    background-color: transparent !important;
  }

  /* Virtual-list safe wrappers: NEVER force position/height overrides on [role="listitem"] or [role="row"]!
     Keep outer & intermediate wrappers completely transparent and borderless so nested DOMs NEVER double-border. */
  #pane-side [role="listitem"]:has([data-testid="cell-frame-container"]),
  #pane-side [role="row"]:has([data-testid="cell-frame-container"]),
  #pane-side [role="listitem"] > div:has([data-testid="cell-frame-container"]),
  #pane-side [role="row"] > div:has([data-testid="cell-frame-container"]),
  #pane-side [role="listitem"]:has([role="row"]),
  #pane-side [aria-selected="true"]:has([data-testid="cell-frame-container"]),
  #pane-side [aria-selected="true"]:has([role="row"]),
  #pane-side [aria-selected="true"]:has([role="gridcell"]) {
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    margin: 0 !important;
  }

  /* Add gentle horizontal/vertical breathing room on virtualized outer row without breaking translateY() */
  #pane-side [role="listitem"]:has([data-testid="cell-frame-container"]),
  #pane-side [role="listitem"]:has([role="row"]):not(:has([data-testid="cell-frame-container"])),
  #pane-side [role="row"]:has([data-testid="cell-frame-container"]):not([role="listitem"] [role="row"]) {
    padding: 3px 8px !important;
    box-sizing: border-box !important;
  }

  /* Single leaf Floating Sidebar Chat Card — ONE clean border, ZERO fogged sheen when idle */
  #pane-side [data-testid="cell-frame-container"],
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])),
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="listitem"])),
  #pane-side .chat-row:not(:has([data-testid="cell-frame-container"])) {
    box-sizing: border-box !important;
    border-radius: var(--wa-studio-card-radius) !important;
    background-color: ${cardBg} !important;
    background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.045), transparent 55%) !important;
    border: 1px solid ${glassBorder} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
                background-color 220ms ease,
                border-color 220ms ease;
  }

  /* Margins only when card is NOT already padded by a virtualized outer row wrapper */
  #pane-side > [data-testid="cell-frame-container"],
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])),
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])):not([role="listitem"] [role="row"]),
  #pane-side > .chat-row {
    margin: 3px 8px !important;
    width: calc(100% - 16px) !important;
  }

  /* Nested cell-frame-container (or row without cell-frame-container) inside a padded virtual row fills slot cleanly */
  #pane-side [role="listitem"] [data-testid="cell-frame-container"],
  #pane-side [role="row"] [data-testid="cell-frame-container"],
  #pane-side [role="listitem"] [role="row"]:not(:has([data-testid="cell-frame-container"])) {
    margin: 0 !important;
    width: 100% !important;
  }

  /* Single-border cleanup: kill nested inner borders/shadows/outlines/backgrounds */
  #pane-side [data-testid="cell-frame-container"] > div,
  #pane-side [data-testid="cell-frame-container"] > div > div,
  #pane-side [data-testid="cell-frame-container"] > div > div > div,
  #pane-side [role="gridcell"],
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])) > div,
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])) > div > div,
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])) > div,
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])) > div > div,
  #pane-side .chat-row > div {
    background: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
  }

  #pane-side [data-testid="cell-frame-container"]:hover,
  #pane-side [role="listitem"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])):hover,
  #pane-side [role="row"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="listitem"])):hover,
  #pane-side .chat-row:not(:has([data-testid="cell-frame-container"])):hover {
    border-color: ${accentGlow} !important;
    background-image: radial-gradient(
      200px circle at var(--wa-studio-card-x, 50%) var(--wa-studio-card-y, 50%),
      rgba(255, 255, 255, ${(t.specularSheen * 0.65).toFixed(3)}),
      transparent 68%
    ), linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent 55%) !important;
    transform: translateX(2px);
  }

  #pane-side [aria-selected="true"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])):not(:has([role="gridcell"])),
  #pane-side [aria-selected="true"] [data-testid="cell-frame-container"],
  #pane-side .selected:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])),
  #pane-side .selected [data-testid="cell-frame-container"],
  #pane-side [data-active="true"]:not(:has([data-testid="cell-frame-container"])):not(:has([role="row"])) {
    border-color: ${t.accent} !important;
    background-color: ${hexToRgba(t.accent, 0.16)} !important;
    box-shadow: 0 0 0 1px ${hexToRgba(t.accent, 0.18)}, 0 6px 18px rgba(0, 0, 0, 0.18) !important;
  }

  /* Main Conversation Stage */
  #main, [data-testid="conversation-panel-wrapper"] {
    position: relative !important;
    overflow: hidden !important;
    background: ${hasChatMedia ? 'transparent' : hexToRgba(t.incomingBg, 0.35)} !important;
    background-color: ${hasChatMedia ? 'transparent' : hexToRgba(t.incomingBg, 0.35)} !important;
    isolation: isolate;
  }

  /* Keep #side header & #main header crisp and non-wrapping without disturbing child layout */
  #main > header,
  [data-testid="conversation-header"],
  #main header {
    background: ${headerBg} !important;
    background-color: ${headerBg} !important;
    backdrop-filter: ${headerBackdrop} !important;
    -webkit-backdrop-filter: ${headerBackdrop} !important;
    border-bottom: 1px solid ${glassBorder} !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    transition: background-color 240ms ease;
  }
  #main > header div:not([role="button"]):not([role="menu"]),
  [data-testid="conversation-header"] div:not([role="button"]):not([role="menu"]) {
    background-color: transparent !important;
    background-image: none !important;
  }

  #main > div:not(.wa-studio-media-layer):not(.wa-studio-fx-canvas):not(header):not(footer),
  #main [data-testid="conversation-panel-file-drop-surface"],
  #main [data-testid="conversation-panel-body"],
  #main [data-testid="conversation-panel-messages"],
  #main [role="application"],
  #main .copyable-area,
  #main [data-scroll-area="messages"],
  #main [data-wa-studio-backdrop="1"] {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  /* Strip WhatsApp's native tile doodle overlay (including newer WDS nesting & runtime-tagged layers) */
  #main [data-testid="conversation-background-default_chat_wallpaper"],
  #main [data-testid*="chat-background"],
  #main [data-asset-chat-background-dark],
  #main [data-asset-chat-background-light],
  #main [data-asset-chat-background],
  #main [data-testid="chat-background"],
  #main [data-wa-studio-doodle="1"],
  #main div[style*="chat-background"],
  #main [data-testid="conversation-panel-body"] > div[style*="background-image"],
  #main [data-testid="conversation-panel-body"] > div > div[style*="background-image"],
  #main [data-testid="conversation-panel-messages"] > div[style*="background-image"],
  #main .copyable-area > div[style*="background-image"],
  #main > div[style*="background-image"] {
    opacity: 0 !important;
    background-image: none !important;
    background-color: transparent !important;
    -webkit-mask-image: none !important;
    mask-image: none !important;
  }

  /* Message Bubbles — structural tagger ([data-wa-studio-bubble]) + classic CSS fallback!
     overflow: visible guarantees scroll-locked snow/petal caps above bubbles are NEVER clipped. */
  #main .message-in,
  #main .message-out,
  #main [data-msg-dir="in"],
  #main [data-msg-dir="out"],
  #main [data-wa-studio-msg="in"],
  #main [data-wa-studio-msg="out"] {
    margin-top: ${t.msgSpacing}px !important;
    margin-bottom: ${t.msgSpacing}px !important;
    position: relative !important;
    overflow: visible !important;
  }
  #main [data-wa-studio-msg-wrap="1"],
  #main [role="row"]:has([data-wa-studio-bubble]),
  #main [role="row"]:has(.message-in),
  #main [role="row"]:has(.message-out) {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    overflow: visible !important;
  }

  #main [data-wa-studio-bubble="in"],
  #main .message-in > div:not(:has([data-wa-studio-bubble])),
  #main [data-msg-dir="in"] > div:not(:has([data-wa-studio-bubble])) {
    background-color: ${msgInBg} !important;
    background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.055), transparent 48%) !important;
    color: ${t.incomingText} !important;
    border-radius: var(--wa-studio-bubble-radius) !important;
    border: 1px solid ${glassBorder} !important;
    backdrop-filter: blur(12px) saturate(135%) !important;
    -webkit-backdrop-filter: blur(12px) saturate(135%) !important;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16) !important;
    outline: 0 none transparent !important;
    font-family: var(--wa-studio-font) !important;
    font-size: var(--wa-studio-font-size) !important;
    position: relative !important;
    overflow: visible !important;
    transition: background-color 320ms ease, color 280ms ease, border-color 260ms ease, border-radius 220ms ease;
  }

  #main [data-wa-studio-bubble="out"],
  #main .message-out > div:not(:has([data-wa-studio-bubble])),
  #main [data-msg-dir="out"] > div:not(:has([data-wa-studio-bubble])) {
    background-color: ${msgOutBg} !important;
    background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.07), transparent 48%) !important;
    color: ${t.outgoingText} !important;
    border-radius: var(--wa-studio-bubble-radius) !important;
    border: 1px solid ${hexToRgba(t.accent, Math.min(0.45, t.glassBorderAlpha + 0.12))} !important;
    backdrop-filter: blur(12px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(12px) saturate(140%) !important;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.18) !important;
    outline: 0 none transparent !important;
    font-family: var(--wa-studio-font) !important;
    font-size: var(--wa-studio-font-size) !important;
    position: relative !important;
    overflow: visible !important;
    transition: background-color 320ms ease, color 280ms ease, border-color 260ms ease, border-radius 220ms ease;
  }

  /* Hide WhatsApp's sharp SVG bubble tails so glass rounded corners look crisp */
  #main [data-testid="tail-out"],
  #main [data-testid="tail-in"],
  #main [data-icon="tail-out"],
  #main [data-icon="tail-in"] {
    opacity: 0 !important;
  }

  /* Kill inner bubble shadow/border artifacts without touching quoted-message accent bars */
  #main [data-wa-studio-bubble] > div:not([data-testid="quoted-message"]):not(.quoted-mention):not(.wa-studio-cap),
  #main .message-in > div > div:not([data-wa-studio-bubble]):not([data-testid="quoted-message"]),
  #main .message-out > div > div:not([data-wa-studio-bubble]):not([data-testid="quoted-message"]) {
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    background-color: transparent !important;
  }

  #main [data-wa-studio-bubble="in"] .selectable-text,
  #main [data-wa-studio-bubble="in"] .message-text,
  #main .message-in .selectable-text,
  #main .message-in .message-text {
    color: ${t.incomingText} !important;
    font-size: var(--wa-studio-font-size) !important;
  }

  #main [data-wa-studio-bubble="out"] .selectable-text,
  #main [data-wa-studio-bubble="out"] .message-text,
  #main .message-out .selectable-text,
  #main .message-out .message-text {
    color: ${t.outgoingText} !important;
    font-size: var(--wa-studio-font-size) !important;
  }

  /* Compose Footer & Floating Pill — guaranteed ZERO double borders */
  #main > footer,
  [data-testid="compose-box"],
  #main footer {
    box-sizing: border-box !important;
    position: relative !important;
    z-index: 6 !important;
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    padding: 8px 14px 12px !important;
  }

  #main [data-wa-studio-compose-pill="1"],
  #main footer > div:not(.wa-studio-fx-frame):not(.wa-studio-cap):not(:has([data-wa-studio-compose-pill])) {
    box-sizing: border-box !important;
    background: ${composeBg} !important;
    background-color: ${composeBg} !important;
    backdrop-filter: ${composeBackdrop} !important;
    -webkit-backdrop-filter: ${composeBackdrop} !important;
    border-radius: var(--wa-studio-compose-radius) !important;
    border: 1px solid ${glassBorder} !important;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28) !important;
    outline: 0 none transparent !important;
    position: relative !important;
    isolation: isolate;
    overflow: visible !important;
    transition: background-color 320ms ease, border-color 220ms ease, box-shadow 220ms ease;
  }
  #main footer > div:has([data-wa-studio-compose-pill]),
  #main footer [data-testid="compose-box"],
  #main footer [data-testid="compose-box"] > div,
  #main footer .copyable-area {
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
  }

  #main [data-wa-studio-compose-pill="1"] > :not(.wa-studio-fx-frame):not(.wa-studio-cap),
  #main footer > div:not(:has([data-wa-studio-compose-pill])) > :not(.wa-studio-fx-frame):not(.wa-studio-cap) {
    position: relative;
    z-index: 2;
  }

  #main [data-wa-studio-compose-pill="1"]:focus-within,
  #main footer > div:not(:has([data-wa-studio-compose-pill])):focus-within {
    border-color: ${hexToRgba(t.accent, 0.62)} !important;
    box-shadow: 0 0 0 2px ${hexToRgba(t.accent, 0.16)}, 0 10px 30px rgba(0, 0, 0, 0.30) !important;
  }

  /* Strip ALL nested borders/outlines inside compose capsule (excluding WA Studio FX frame, its descendants & caps!) */
  #main [data-wa-studio-compose-pill="1"] > div:not(.wa-studio-fx-frame):not(.wa-studio-cap),
  #main [data-wa-studio-compose-pill="1"] > div:not(.wa-studio-fx-frame):not(.wa-studio-cap) div,
  #main footer > div:not(:has([data-wa-studio-compose-pill])) > div:not(.wa-studio-fx-frame):not(.wa-studio-cap),
  #main footer > div:not(:has([data-wa-studio-compose-pill])) > div:not(.wa-studio-fx-frame):not(.wa-studio-cap) div,
  #main footer [contenteditable="true"],
  #main footer [data-testid="conversation-compose-box-input"],
  #main footer input,
  #main footer textarea {
    background: transparent !important;
    background-color: transparent !important;
    border: 0 none transparent !important;
    box-shadow: none !important;
    outline: 0 none transparent !important;
    color: ${t.incomingText} !important;
    font-family: var(--wa-studio-font) !important;
  }

  /* Unread badge subtle glow */
  ${state.ux.showUnreadGlow ? `
  #pane-side [data-testid="icon-unread-count"],
  #pane-side .unread-badge {
    background: ${t.accent} !important;
    color: #061014 !important;
    box-shadow: 0 0 12px ${accentGlow} !important;
  }` : ''}

  /* Media Compositor Layers — ALWAYS behind FX (z:-1) and ALL WA UI (z:auto/0+) inside isolation: isolate */
  .wa-studio-media-layer {
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    overflow: hidden;
  }

  .wa-studio-media-stage {
    position: absolute;
    inset: -6%;
    width: 112%;
    height: 112%;
    transform-origin: center center;
    will-change: transform;
  }

  .wa-studio-media-img,
  .wa-studio-media-video,
  .wa-studio-media-overscan {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
    transform-origin: center center;
    user-select: none;
    pointer-events: none;
  }

  .wa-studio-media-overscan {
    filter: blur(28px) saturate(130%) brightness(0.75);
    transform: scale(1.16);
    opacity: 0.92;
  }

  .wa-studio-media-dim {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
  }

  /* FX Canvas Layer — strictly behind ALL WA UI (z:-1) inside isolation: isolate */
  .wa-studio-fx-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    pointer-events: none;
  }
  .wa-studio-fx-canvas[data-fx-mode="rain-glass"] {
    backdrop-filter: blur(3px) saturate(112%);
    -webkit-backdrop-filter: blur(3px) saturate(112%);
  }

  /* Sleek thin dark-glass scrollbars */
  #pane-side::-webkit-scrollbar,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar,
  #main [data-scroll-area="messages"]::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  #pane-side::-webkit-scrollbar-track,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar-track,
  #main [data-scroll-area="messages"]::-webkit-scrollbar-track {
    background: transparent;
  }
  #pane-side::-webkit-scrollbar-thumb,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar-thumb,
  #main [data-scroll-area="messages"]::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.18);
    border-radius: 999px;
  }
  #pane-side::-webkit-scrollbar-thumb:hover,
  #main [data-testid="conversation-panel-messages"]::-webkit-scrollbar-thumb:hover,
  #main [data-scroll-area="messages"]::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.34);
  }

  /* Scroll-locked Resting Caps (inside bubbles / cards / compose pill -> 0px scroll drift, ZERO border/outline!) */
  .wa-studio-cap,
  .wa-studio-cap > *,
  .wa-studio-cap svg {
    position: absolute;
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
    box-shadow: none !important;
    background: transparent !important;
    background-color: transparent !important;
  }
  .wa-studio-cap {
    left: 6%;
    right: 6%;
    top: -8px;
    height: 14px;
    pointer-events: none;
    z-index: 5;
    overflow: visible;
  }

  .wa-studio-cap svg {
    position: relative;
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.25));
  }

  .wa-studio-cap-compose {
    left: 2%;
    right: 2%;
    top: -10px;
    height: 16px;
  }

  /* Animated Compose-Bar Interior Atmosphere Frames (clipped inside rounded capsule corners!) */
  .wa-studio-fx-frame {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
    opacity: var(--wa-studio-fx-frame-opacity, 0.92);
    transition: opacity 320ms ease;
  }
  .wa-studio-fx-frame > div,
  .wa-studio-fx-frame svg,
  .wa-studio-fx-frame canvas {
    border: 0 none transparent !important;
    outline: 0 none transparent !important;
  }
  .wa-studio-proc-canvas {
    position: absolute;
    top: 0;
    height: 100%;
    width: 220px;
    max-width: 42%;
    pointer-events: none;
  }
  .wa-studio-proc-l { left: 0; }
  .wa-studio-proc-r { right: 0; transform: scaleX(-1); }

  @keyframes waStudioMicroBubble {
    0% { transform: translateY(0) scale(0.7); opacity: 0; }
    25% { opacity: 0.72; }
    100% { transform: translateY(-16px) scale(1.1); opacity: 0; }
  }
  .wa-studio-bubble-dot {
    position: absolute;
    bottom: 2px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.55);
    background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.75), rgba(255,255,255,0.08));
    animation: waStudioMicroBubble 3.2s ease-in infinite;
    pointer-events: none;
  }
  .wa-studio-fx-frame svg {
    position: absolute;
    pointer-events: none;
    display: block;
  }

  /* 1. SNOW — Crystalline hoarfrost corner dendrites + sparkling ice dust + soft frosted bevel */
  .wa-studio-frame-snow {
    box-shadow: inset 0 1px 0 rgba(232, 244, 255, 0.34), inset 0 0 18px rgba(190, 224, 255, 0.14);
  }
  .wa-studio-frost-edge-l,
  .wa-studio-frost-edge-r {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 34%;
    max-width: 240px;
    pointer-events: none;
  }
  .wa-studio-frost-edge-l {
    left: 0;
    background:
      radial-gradient(ellipse at 0% 10%, rgba(232, 244, 255, 0.24), transparent 62%),
      radial-gradient(ellipse at 0% 92%, rgba(206, 232, 255, 0.20), transparent 58%);
    backdrop-filter: blur(2.2px) saturate(110%);
    -webkit-backdrop-filter: blur(2.2px) saturate(110%);
    mask-image: linear-gradient(to right, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
    -webkit-mask-image: linear-gradient(to right, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
  }
  .wa-studio-frost-edge-r {
    right: 0;
    background:
      radial-gradient(ellipse at 100% 12%, rgba(232, 244, 255, 0.24), transparent 62%),
      radial-gradient(ellipse at 100% 90%, rgba(206, 232, 255, 0.20), transparent 58%);
    backdrop-filter: blur(2.2px) saturate(110%);
    -webkit-backdrop-filter: blur(2.2px) saturate(110%);
    mask-image: linear-gradient(to left, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
    -webkit-mask-image: linear-gradient(to left, #000 0%, rgba(0,0,0,0.45) 48%, transparent 100%);
  }
  @keyframes waStudioFrostSparkle {
    0%, 100% { opacity: 0.48; }
    50% { opacity: 0.95; }
  }
  .wa-studio-frost-svg {
    top: 0;
    height: 100%;
    width: 170px;
    animation: waStudioFrostSparkle 5.2s ease-in-out infinite;
  }
  .wa-studio-frost-svg-l { left: 0; }
  .wa-studio-frost-svg-r { right: 0; transform: scaleX(-1); animation-delay: 2.1s; }

  /* 2. RAIN & 3. RAIN-GLASS — Misty condensation corners + blurred sloshing bottom water pool! */
  @keyframes waStudioSloshA {
    0% { transform: translateX(0%); }
    50% { transform: translateX(-25%); }
    100% { transform: translateX(-50%); }
  }
  @keyframes waStudioSloshB {
    0% { transform: translateX(-50%); }
    50% { transform: translateX(-22%); }
    100% { transform: translateX(0%); }
  }
  @keyframes waStudioSloshKick {
    0% { transform: translateY(0) scaleY(1); }
    28% { transform: translateY(-4px) scaleY(1.38); }
    62% { transform: translateY(2px) scaleY(0.86); }
    100% { transform: translateY(0) scaleY(1); }
  }
  .wa-studio-frame-rain {
    box-shadow: inset 0 1px 0 rgba(186, 230, 253, 0.25), inset 0 -10px 20px rgba(56, 189, 248, 0.14);
  }
  .wa-studio-frame-rain-glass {
    box-shadow: inset 0 1px 0 rgba(219, 234, 254, 0.34), inset 0 0 22px rgba(148, 197, 255, 0.18);
  }
  .wa-studio-condense-l,
  .wa-studio-condense-r {
    position: absolute;
    inset: 0;
    width: 30%;
    max-width: 210px;
    pointer-events: none;
    backdrop-filter: blur(3.5px) brightness(1.06);
    -webkit-backdrop-filter: blur(3.5px) brightness(1.06);
  }
  .wa-studio-condense-l {
    left: 0;
    background: radial-gradient(ellipse at 0% 50%, rgba(186, 230, 253, 0.18), transparent 72%);
    mask-image: linear-gradient(to right, #000 0%, transparent 100%);
    -webkit-mask-image: linear-gradient(to right, #000 0%, transparent 100%);
  }
  .wa-studio-condense-r {
    right: 0;
    left: auto;
    background: radial-gradient(ellipse at 100% 50%, rgba(186, 230, 253, 0.18), transparent 72%);
    mask-image: linear-gradient(to left, #000 0%, transparent 100%);
    -webkit-mask-image: linear-gradient(to left, #000 0%, transparent 100%);
  }
  .wa-studio-water-pool {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--wa-studio-water-h, 15px);
    overflow: hidden;
    backdrop-filter: blur(3px) saturate(140%);
    -webkit-backdrop-filter: blur(3px) saturate(140%);
    background: linear-gradient(to top, var(--wa-studio-fx-water-deep, rgba(30, 120, 195, 0.28)), var(--wa-studio-fx-water-top, rgba(186, 230, 253, 0.08)));
    transform-origin: bottom center;
    box-shadow: inset 0 1px 0 rgba(236, 248, 255, 0.32);
  }
  .wa-studio-water-pool.kick {
    animation: waStudioSloshKick 720ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .wa-studio-wave {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 200%;
    height: 18px;
  }
  .wa-studio-wave-a { animation: waStudioSloshA 5.8s linear infinite; opacity: 0.78; }
  .wa-studio-wave-b { animation: waStudioSloshB 8.2s linear infinite; opacity: 0.50; }
  .wa-studio-glass-glint {
    position: absolute;
    inset: 0;
    background: linear-gradient(118deg, transparent 22%, rgba(224,242,254,0.12) 28%, transparent 34%, transparent 66%, rgba(224,242,254,0.09) 72%, transparent 78%);
  }

  /* 4. SAKURA — Blush corner glow + delicate cherry blossom branch sprigs + tucked petals */
  .wa-studio-frame-sakura {
    box-shadow: inset 0 1px 0 rgba(255, 214, 231, 0.34), inset 0 0 22px rgba(255, 168, 204, 0.14);
    background:
      radial-gradient(ellipse at 0% 85%, rgba(255, 179, 210, 0.18), transparent 44%),
      radial-gradient(ellipse at 100% 18%, rgba(255, 198, 224, 0.20), transparent 42%);
  }
  .wa-studio-sprig-l { left: 0; bottom: 0; height: 100%; width: 140px; }
  .wa-studio-sprig-r { right: 0; top: 0; height: 100%; width: 150px; }

  /* 5. AUTUMN — Warm amber/crimson corner wash + delicate maple/twig silhouettes */
  .wa-studio-frame-autumn {
    box-shadow: inset 0 1px 0 rgba(251, 191, 36, 0.28), inset 0 0 22px rgba(234, 88, 12, 0.15);
    background:
      radial-gradient(ellipse at 0% 88%, rgba(249, 115, 22, 0.20), transparent 45%),
      radial-gradient(ellipse at 100% 20%, rgba(220, 38, 38, 0.16), transparent 42%);
  }

  /* 6. FIREFLIES — Twilight emerald/gold glow + pulsing corner orbs */
  @keyframes waStudioFireflyOrb {
    0%, 100% { transform: scale(0.8); opacity: 0.28; }
    50% { transform: scale(1.22); opacity: 0.92; }
  }
  .wa-studio-frame-fireflies {
    box-shadow: inset 0 0 24px rgba(253, 230, 138, 0.11), inset 0 1px 0 rgba(167, 243, 208, 0.20);
    background:
      radial-gradient(ellipse at 0% 50%, rgba(20, 83, 45, 0.24), transparent 45%),
      radial-gradient(ellipse at 100% 50%, rgba(253, 224, 71, 0.12), transparent 45%);
  }
  .wa-studio-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(1px);
    animation: waStudioFireflyOrb 3.4s ease-in-out infinite;
  }

  /* 7. AURORA — Shifting boreal prism edge wash around inner glass bevel */
  @keyframes waStudioAuroraEdge {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .wa-studio-frame-aurora {
    box-shadow: inset 0 1px 0 var(--wa-studio-fx-accent-soft, rgba(94, 234, 212, 0.42)), inset 0 -1px 0 var(--wa-studio-fx-sec-soft, rgba(129, 140, 248, 0.32));
    background: linear-gradient(100deg, var(--wa-studio-fx-accent-soft, rgba(45, 212, 191, 0.22)), transparent 26%, transparent 70%, var(--wa-studio-fx-sec-soft, rgba(129, 140, 248, 0.26)), rgba(244, 114, 182, 0.16));
    background-size: 220% 100%;
    animation: waStudioAuroraEdge 9s ease-in-out infinite;
  }

  /* 8. BOKEH — Soft out-of-focus pastel/amber light leak orbs tucked inside corners */
  @keyframes waStudioBokehDrift {
    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.42; }
    50% { transform: translate(8px, -4px) scale(1.12); opacity: 0.68; }
  }
  .wa-studio-frame-bokeh {
    box-shadow: inset 0 1px 0 rgba(255, 244, 214, 0.24);
  }
  .wa-studio-bokeh-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(10px);
    animation: waStudioBokehDrift 7.5s ease-in-out infinite;
  }

  /* Animated rare bubble micro-physics (Snow roof-slide, Rain drips, Sakura/Autumn shed, Firefly/Aurora/Bokeh sparks!) */
  @keyframes waStudioDripFall {
    0% { transform: translateY(0) scaleY(0.8); opacity: 0.9; }
    22% { transform: translateY(4px) scaleY(1.25); opacity: 0.92; }
    100% { transform: translateY(56px) scaleY(0.95); opacity: 0; }
  }
  @keyframes waStudioSnowSlide {
    0% { transform: translate(0, 0) scale(1, 0.85); opacity: 0.95; }
    28% { transform: translate(7px, 8px) scale(0.92, 1.05); opacity: 0.95; }
    68% { transform: translate(14px, 34px) scale(0.75, 0.85); opacity: 0.72; }
    100% { transform: translate(19px, 60px) scale(0.4, 0.4); opacity: 0; }
  }
  @keyframes waStudioSnowPuff {
    0% { transform: translate(0, 0) scale(0.8); opacity: 0.9; }
    100% { transform: translate(var(--dx, 14px), 44px) scale(0.25); opacity: 0; }
  }
  @keyframes waStudioPetalShed {
    0% { transform: translate(0, 0) rotate(0deg); opacity: 0.95; }
    35% { transform: translate(16px, 18px) rotate(68deg); opacity: 0.9; }
    70% { transform: translate(-8px, 38px) rotate(145deg); opacity: 0.72; }
    100% { transform: translate(14px, 64px) rotate(220deg); opacity: 0; }
  }
  @keyframes waStudioLeafShed {
    0% { transform: translate(0, 0) rotate(-10deg); opacity: 0.95; }
    33% { transform: translate(-15px, 20px) rotate(42deg); opacity: 0.92; }
    66% { transform: translate(12px, 42px) rotate(-32deg); opacity: 0.78; }
    100% { transform: translate(-6px, 68px) rotate(24deg); opacity: 0; }
  }
  @keyframes waStudioSparkRise {
    0% { transform: translate(0, 0) scale(0.4); opacity: 0; }
    24% { transform: translate(4px, -10px) scale(1.1); opacity: 0.95; }
    100% { transform: translate(-8px, -46px) scale(0.35); opacity: 0; }
  }
  .wa-studio-drip {
    position: absolute;
    bottom: -4px;
    width: 4.5px;
    height: 7.5px;
    border-radius: 50% 50% 60% 60%;
    pointer-events: none;
    z-index: 6;
    animation: waStudioDripFall 1.15s cubic-bezier(0.32, 0, 0.72, 0.45) forwards;
  }
  .wa-studio-drip-rain { background: radial-gradient(circle at 35% 30%, #f0f9ff, #7dd3fc 70%, rgba(14,165,233,0.4)); }
  .wa-studio-drip-snow { background: radial-gradient(circle at 35% 30%, #ffffff, #dbeafe 80%); }
  .wa-studio-snow-clump {
    position: absolute;
    top: -4px;
    width: 12px;
    height: 6px;
    border-radius: 6px 6px 4px 4px;
    background: linear-gradient(to bottom, #ffffff, #dbeafe);
    box-shadow: 0 2px 6px rgba(219, 234, 254, 0.55);
    pointer-events: none;
    z-index: 6;
    animation: waStudioSnowSlide 1.35s cubic-bezier(0.36, 0, 0.72, 0.55) forwards;
  }
  .wa-studio-snow-puff {
    position: absolute;
    top: 2px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: rgba(241, 248, 255, 0.92);
    pointer-events: none;
    z-index: 6;
    animation: waStudioSnowPuff 1.2s ease-out forwards;
  }
  .wa-studio-shed-petal {
    position: absolute;
    top: -4px;
    width: 8px;
    height: 6px;
    border-radius: 65% 20% 65% 35%;
    background: linear-gradient(135deg, #fff0f6, #ffadd0);
    pointer-events: none;
    z-index: 6;
    animation: waStudioPetalShed 2.2s ease-in-out forwards;
  }
  .wa-studio-shed-leaf {
    position: absolute;
    top: -4px;
    width: 9px;
    height: 7px;
    border-radius: 75% 15% 75% 15%;
    background: linear-gradient(135deg, #fbbf24, #dc2626);
    pointer-events: none;
    z-index: 6;
    animation: waStudioLeafShed 2.4s ease-in-out forwards;
  }
  .wa-studio-shed-spark {
    position: absolute;
    top: 2px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 6;
    animation: waStudioSparkRise 1.75s ease-out forwards;
  }
  .wa-studio-spark-firefly { background: radial-gradient(circle, #fef08a, rgba(253, 224, 71, 0)); box-shadow: 0 0 8px #fde047; }
  .wa-studio-spark-aurora { background: radial-gradient(circle, #e0f2fe, #5eead4 45%, rgba(129,140,248,0)); border-radius: 2px; transform: rotate(45deg); }
  .wa-studio-spark-bokeh { width: 12px; height: 12px; background: radial-gradient(circle, rgba(254,240,138,0.65), rgba(255,255,255,0)); filter: blur(1.5px); }

  /* Micro-Delight Animations */
  @keyframes waStudioChatEnter {
    from { opacity: 0.25; transform: translateY(10px) scale(0.992); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes waStudioSendPulse {
    0% { box-shadow: 0 0 0 0 ${accentGlow}, 0 8px 28px rgba(0,0,0,0.28); }
    50% { box-shadow: 0 0 0 10px rgba(56,217,169,0), 0 0 28px ${accentGlow}; }
    100% { box-shadow: 0 0 0 0 rgba(56,217,169,0), 0 8px 28px rgba(0,0,0,0.28); }
  }
  @keyframes waStudioTypingWave {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.55; }
    30% { transform: translateY(-4px); opacity: 1; }
  }
  @keyframes waStudioMsgPop {
    0% { opacity: 0; transform: translateY(8px) scale(0.96); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  ${state.fx.chatEnterAnim ? `
  .wa-studio-chat-enter #main [data-testid="conversation-panel-messages"],
  .wa-studio-chat-enter #main [data-scroll-area="messages"] {
    animation: waStudioChatEnter var(--wa-studio-anim-ms) cubic-bezier(0.22, 1, 0.36, 1) both;
  }` : ''}
  .wa-studio-send-pulse {
    animation: waStudioSendPulse 520ms cubic-bezier(0.22, 1, 0.36, 1) !important;
  }
  .wa-studio-msg-pop {
    animation: waStudioMsgPop 260ms cubic-bezier(0.22, 1, 0.36, 1) both !important;
  }
  ${state.fx.typingWave ? `
  [data-testid="typing-indicator"],
  #main header [data-status="typing"],
  .wa-studio-typing-wave {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: ${t.accent} !important;
  }
  .wa-studio-typing-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: ${t.accent};
    display: inline-block;
    animation: waStudioTypingWave 1.15s infinite ease-in-out;
  }
  .wa-studio-typing-dot:nth-child(2) { animation-delay: 0.14s; }
  .wa-studio-typing-dot:nth-child(3) { animation-delay: 0.28s; }` : ''}

  /* Zen Focus Mode — collapses sidebar AND its parent column/grid track so #main fills 100% with zero black void! */
  html.wa-studio-focus #side,
  html.wa-studio-focus [data-testid="chatlist-panel"],
  html.wa-studio-focus [data-wa-studio-side-col="1"] {
    display: none !important;
    width: 0 !important;
    min-width: 0 !important;
    max-width: 0 !important;
    flex: 0 0 0 !important;
    opacity: 0 !important;
    padding: 0 !important;
    margin: 0 !important;
    border: 0 none transparent !important;
    overflow: hidden !important;
    pointer-events: none !important;
  }
  html.wa-studio-focus [data-wa-studio-grid="1"] {
    grid-template-columns: minmax(60px, auto) 1fr !important;
  }
  html.wa-studio-focus [data-wa-studio-grid="1"]:not(:has([data-wa-studio-nav="1"])) {
    grid-template-columns: 1fr !important;
  }
  html.wa-studio-focus #main,
  html.wa-studio-focus [data-wa-studio-empty="1"] {
    flex: 1 1 auto !important;
    max-width: 100% !important;
  }

  /* Privacy Blur Mode — blurs names, avatars & previews until hovered */
  html.wa-studio-privacy #pane-side [data-testid="cell-frame-title"],
  html.wa-studio-privacy #pane-side .chat-title,
  html.wa-studio-privacy #pane-side .chat-preview,
  html.wa-studio-privacy #pane-side [data-testid="last-msg-status"],
  html.wa-studio-privacy #pane-side img,
  html.wa-studio-privacy #main header span[title],
  html.wa-studio-privacy #main header [data-testid="conversation-info-header-chat-title"],
  html.wa-studio-privacy #main header span[dir="auto"],
  html.wa-studio-privacy #main header h2,
  html.wa-studio-privacy #main header img,
  html.wa-studio-privacy #main [data-testid="author"],
  html.wa-studio-privacy #main [data-testid="quoted-mention"],
  html.wa-studio-privacy #main [data-testid="quoted-message"] span[dir="auto"],
  html.wa-studio-privacy #main .selectable-text,
  html.wa-studio-privacy #main .message-text {
    filter: blur(7px) !important;
    transition: filter 160ms ease !important;
  }
  html.wa-studio-privacy #pane-side [data-testid="cell-frame-container"]:hover *,
  html.wa-studio-privacy #pane-side [role="listitem"]:hover *,
  html.wa-studio-privacy #pane-side [role="row"]:hover *,
  html.wa-studio-privacy #pane-side .chat-row:hover *,
  html.wa-studio-privacy #main header:hover *,
  html.wa-studio-privacy #main [data-wa-studio-bubble]:hover *,
  html.wa-studio-privacy #main [data-wa-studio-msg]:hover *,
  html.wa-studio-privacy #main .message-in:hover *,
  html.wa-studio-privacy #main .message-out:hover *,
  html.wa-studio-privacy #main [data-msg-dir]:hover * {
    filter: none !important;
  }

  ${packExtra}
}
`;
}

export class ThemeCompiler {
  private styleEl: HTMLStyleElement | null = null;
  private lastCss = '';

  apply(state: StudioState, effective: EffectiveConfig): void {
    document.documentElement.classList.toggle('wa-studio-enabled', state.enabled);
    document.documentElement.classList.toggle('wa-studio-focus', state.enabled && state.ux.focusMode);
    document.documentElement.classList.toggle('wa-studio-privacy', state.enabled && state.ux.privacyBlur);
    document.documentElement.dataset.waStudioPack = state.pack;

    const css = buildThemeCss(state, effective);
    if (css === this.lastCss && this.styleEl?.isConnected) return;
    this.lastCss = css;

    if (!this.styleEl) {
      this.styleEl = document.createElement('style');
      this.styleEl.id = STYLE_ID;
      this.styleEl.dataset.waStudio = 'true';
    }
    this.styleEl.textContent = css;
    if (!this.styleEl.isConnected) {
      (document.head || document.documentElement).appendChild(this.styleEl);
    }
  }

  // Unbeatable inline !important safety sync for real live WA Web 2026 bubbles (beats unlayered WA !important rules too!)
  syncInlineBubbleStyles(tokens: ThemeTokens, enabled: boolean): void {
    const bubbles = document.querySelectorAll('#main [data-wa-studio-bubble="in"], #main [data-wa-studio-bubble="out"]');
    if (!enabled) {
      bubbles.forEach((node) => {
        const el = node as HTMLElement;
        for (const p of ['background-color', 'border-radius', 'border', 'backdrop-filter', '-webkit-backdrop-filter', 'overflow']) {
          el.style.removeProperty(p);
        }
      });
      return;
    }
    const inBg = hexToRgba(tokens.incomingBg, tokens.incomingAlpha);
    const outBg = hexToRgba(tokens.outgoingBg, tokens.outgoingAlpha);
    const inBorder = `1px solid rgba(255, 255, 255, ${tokens.glassBorderAlpha.toFixed(3)})`;
    const outBorder = `1px solid ${hexToRgba(tokens.accent, Math.min(0.45, tokens.glassBorderAlpha + 0.12))}`;
    const rad = `${tokens.bubbleRadius}px`;
    bubbles.forEach((node) => {
      const el = node as HTMLElement;
      const isOut = el.getAttribute('data-wa-studio-bubble') === 'out';
      el.style.setProperty('background-color', isOut ? outBg : inBg, 'important');
      el.style.setProperty('border-radius', rad, 'important');
      el.style.setProperty('border', isOut ? outBorder : inBorder, 'important');
      el.style.setProperty('backdrop-filter', isOut ? 'blur(12px) saturate(140%)' : 'blur(12px) saturate(135%)', 'important');
      el.style.setProperty('-webkit-backdrop-filter', isOut ? 'blur(12px) saturate(140%)' : 'blur(12px) saturate(135%)', 'important');
      el.style.setProperty('overflow', 'visible', 'important');
    });
  }

  updateSheenCoords(xPercent: number, yPercent: number): void {
    document.documentElement.style.setProperty('--wa-studio-sheen-x', `${xPercent.toFixed(1)}%`);
    document.documentElement.style.setProperty('--wa-studio-sheen-y', `${yPercent.toFixed(1)}%`);
  }

  triggerChatEnter(): void {
    const html = document.documentElement;
    html.classList.remove('wa-studio-chat-enter');
    void html.offsetWidth;
    html.classList.add('wa-studio-chat-enter');
    setTimeout(() => html.classList.remove('wa-studio-chat-enter'), 500);
  }

  triggerSendPulse(): void {
    const pill = document.querySelector('[data-wa-studio-compose-pill="1"]') || document.querySelector('#main footer > div');
    if (!pill) return;
    pill.classList.remove('wa-studio-send-pulse');
    void (pill as HTMLElement).offsetWidth;
    pill.classList.add('wa-studio-send-pulse');
    setTimeout(() => pill.classList.remove('wa-studio-send-pulse'), 560);
  }

  dispose(): void {
    this.styleEl?.remove();
    this.styleEl = null;
    this.lastCss = '';
    document.documentElement.classList.remove('wa-studio-enabled', 'wa-studio-focus', 'wa-studio-privacy', 'wa-studio-chat-enter');
  }
}

export const themeCompiler = new ThemeCompiler();
