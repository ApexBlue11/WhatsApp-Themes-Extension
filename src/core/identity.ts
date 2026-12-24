import { selectors } from './selectors';

export interface ChatIdentity {
  id: string;
  kind: 'jid' | 'data-id' | 'phone' | 'avatar-hash' | 'title' | 'none';
  displayName: string;
  isGroup: boolean;
  isFavorite: boolean;
}

function stableHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function extractPhoneDigits(str: string): string | null {
  const m = str.match(/\+?\d[\d\s\-()]{7,18}\d/);
  if (!m) return null;
  const digits = m[0].replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function normalizeJid(raw: string): string | null {
  const m = raw.match(/([0-9a-zA-Z._-]+@(?:c\.us|g\.us|s\.whatsapp\.net|lid|newsletter))/);
  return m ? m[1] : null;
}

export function resolveChatIdentityFromMain(): ChatIdentity {
  const main = selectors.query('main');
  if (!main) {
    return { id: '', kind: 'none', displayName: '', isGroup: false, isFavorite: false };
  }

  const header = selectors.query('chatHeader');
  const titleEl = selectors.query('chatTitle');
  const displayName = (titleEl?.getAttribute('title') || titleEl?.textContent || '').trim();
  const isGroup =
    header?.getAttribute('data-is-group') === 'true' ||
    Boolean(main.getAttribute('data-chat-id')?.includes('@g.us')) ||
    Boolean(header?.querySelector('[data-icon="default-group"], [data-icon="group"]')) ||
    /\bgroup\b/i.test(header?.getAttribute('aria-label') || '') ||
    Boolean(displayName && /group|team|family|squad|devs|club/i.test(displayName));

  const isFavorite =
    header?.getAttribute('data-is-favorite') === 'true' ||
    Boolean(header?.querySelector('[data-icon="favorite"], [data-favorite="true"]'));

  // 1. Explicit JID anywhere on #main or header
  const jidSources = [
    main.getAttribute('data-chat-id'),
    main.getAttribute('data-jid'),
    main.getAttribute('data-id'),
    header?.getAttribute('data-chat-id'),
    header?.getAttribute('data-jid'),
    header?.getAttribute('data-id'),
  ];
  for (const s of jidSources) {
    if (!s) continue;
    const jid = normalizeJid(s);
    if (jid) {
      return { id: `jid:${jid}`, kind: 'jid', displayName: displayName || jid, isGroup: isGroup || jid.endsWith('@g.us'), isFavorite };
    }
  }

  // 2. First message data-id contains remote JID (e.g. "false_12345@c.us_ABCDEF")
  const msgWithId = main.querySelector('[data-id*="@"]');
  if (msgWithId) {
    const rawId = msgWithId.getAttribute('data-id') || '';
    const jid = normalizeJid(rawId);
    if (jid) {
      return { id: `jid:${jid}`, kind: 'jid', displayName: displayName || jid, isGroup: isGroup || jid.endsWith('@g.us'), isFavorite };
    }
    return { id: `data:${stableHash(rawId)}`, kind: 'data-id', displayName, isGroup, isFavorite };
  }

  // 3. Selected sidebar chat row metadata
  const activeRow =
    document.querySelector('#pane-side [aria-selected="true"]') ||
    document.querySelector('#pane-side .selected') ||
    document.querySelector('[data-testid="cell-frame-container"][data-active="true"]');
  if (activeRow) {
    const rowId = activeRow.getAttribute('data-chat-id') || activeRow.getAttribute('data-jid') || activeRow.getAttribute('data-id');
    if (rowId) {
      const jid = normalizeJid(rowId);
      if (jid) {
        return { id: `jid:${jid}`, kind: 'jid', displayName: displayName || jid, isGroup: isGroup || jid.endsWith('@g.us'), isFavorite };
      }
      return { id: `data:${rowId}`, kind: 'data-id', displayName, isGroup, isFavorite };
    }
  }

  // 4. Phone number from header / subtitle
  const headerText = header?.textContent || '';
  const phone = extractPhoneDigits(header?.getAttribute('data-phone') || displayName || headerText);
  if (phone) {
    return { id: `phone:${phone}`, kind: 'phone', displayName: displayName || phone, isGroup, isFavorite };
  }

  // 5. Header avatar src hash (survives contact renames!)
  const avatarImg = header?.querySelector('img[src]') as HTMLImageElement | null;
  if (avatarImg?.src && !avatarImg.src.startsWith('data:image/svg')) {
    const srcKey = avatarImg.src.split('?')[0];
    if (srcKey.length > 10) {
      return { id: `avatar:${stableHash(srcKey)}`, kind: 'avatar-hash', displayName, isGroup, isFavorite };
    }
  }

  // 6. Fallback to normalized display name
  if (displayName) {
    return { id: `title:${displayName.toLowerCase()}`, kind: 'title', displayName, isGroup, isFavorite };
  }
  return { id: '', kind: 'none', displayName: '', isGroup: false, isFavorite: false };
}

export function resolveChatRowIdentity(row: Element): ChatIdentity {
  const titleEl = row.querySelector('span[title], [data-testid="cell-frame-title"] span, .chat-title');
  const displayName = (titleEl?.getAttribute('title') || titleEl?.textContent || '').trim();
  const isGroup =
    row.getAttribute('data-is-group') === 'true' ||
    Boolean(row.getAttribute('data-chat-id')?.includes('@g.us')) ||
    Boolean(row.querySelector('[data-icon="default-group"], [data-icon="group"]'));
  const isFavorite =
    row.getAttribute('data-is-favorite') === 'true' ||
    Boolean(row.querySelector('[data-icon="favorite"], [data-favorite="true"]'));

  const idAttr = row.getAttribute('data-chat-id') || row.getAttribute('data-jid') || row.getAttribute('data-id');
  if (idAttr) {
    const jid = normalizeJid(idAttr);
    if (jid) return { id: `jid:${jid}`, kind: 'jid', displayName, isGroup: isGroup || jid.endsWith('@g.us'), isFavorite };
    return { id: `data:${idAttr}`, kind: 'data-id', displayName, isGroup, isFavorite };
  }

  const avatarImg = row.querySelector('img[src]') as HTMLImageElement | null;
  if (avatarImg?.src && !avatarImg.src.startsWith('data:image/svg')) {
    return { id: `avatar:${stableHash(avatarImg.src.split('?')[0])}`, kind: 'avatar-hash', displayName, isGroup, isFavorite };
  }

  if (displayName) {
    return { id: `title:${displayName.toLowerCase()}`, kind: 'title', displayName, isGroup, isFavorite };
  }
  return { id: '', kind: 'none', displayName: '', isGroup: false, isFavorite: false };
}
