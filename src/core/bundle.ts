import {
  MediaMeta,
  StudioState,
  collectReferencedMediaIds,
  sanitizeState,
} from '../schema/tokens';
import { vault } from './storage';

export interface WaThemeBundle {
  format: 'wa-studio-theme';
  schemaVersion: 2;
  name: string;
  author: string;
  description: string;
  exportedAt: string;
  preview: [string, string, string];
  state: StudioState;
  media?: Array<{
    meta: MediaMeta;
    dataBase64: string;
  }>;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function exportThemeBundle(
  state: StudioState,
  options: { name?: string; author?: string; description?: string; includeMedia?: boolean } = {},
): Promise<WaThemeBundle> {
  const bundle: WaThemeBundle = {
    format: 'wa-studio-theme',
    schemaVersion: 2,
    name: (options.name || `WA Studio Theme (${state.pack})`).slice(0, 80),
    author: (options.author || 'WA Studio User').slice(0, 60),
    description: (options.description || 'Portable WA Studio theme bundle').slice(0, 240),
    exportedAt: new Date().toISOString(),
    preview: [state.tokens.incomingBg, state.tokens.outgoingBg, state.tokens.accent],
    state: structuredClone(state),
  };

  if (options.includeMedia) {
    const refs = collectReferencedMediaIds(state);
    const metaMap = await vault.getMetaMap();
    const packed: NonNullable<WaThemeBundle['media']> = [];
    for (const id of refs) {
      const meta = metaMap[id];
      const blob = await vault.getBlob(id);
      if (!meta || !blob) continue;
      // Guard against huge video packs exploding bundle JSON > 40 MB
      if (blob.size > 15 * 1024 * 1024) continue;
      const buf = new Uint8Array(await blob.arrayBuffer());
      packed.push({ meta, dataBase64: bytesToBase64(buf) });
    }
    bundle.media = packed;
  }

  return bundle;
}

export async function importThemeBundle(rawInput: string | WaThemeBundle): Promise<{
  ok: boolean;
  error?: string;
  state?: StudioState;
  mediaImported: number;
  name?: string;
  preview?: [string, string, string];
}> {
  let parsed: unknown;
  try {
    parsed = typeof rawInput === 'string' ? JSON.parse(rawInput) : rawInput;
  } catch {
    return { ok: false, error: 'Invalid JSON in .watheme bundle.', mediaImported: 0 };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Bundle root must be an object.', mediaImported: 0 };
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.format !== 'wa-studio-theme' || obj.schemaVersion !== 2 || !obj.state || typeof obj.state !== 'object') {
    return { ok: false, error: 'Unsupported bundle format or schemaVersion (expected wa-studio-theme v2).', mediaImported: 0 };
  }

  let mediaImported = 0;
  if (Array.isArray(obj.media)) {
    for (const item of obj.media) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as { meta?: MediaMeta; dataBase64?: string };
      if (!rec.meta?.id || typeof rec.dataBase64 !== 'string') continue;
      try {
        const bytes = base64ToBytes(rec.dataBase64);
        const blob = new Blob([bytes as unknown as BlobPart], { type: rec.meta.mime || 'image/png' });
        await vault.storeBlob(blob, {
          id: rec.meta.id,
          name: rec.meta.name || rec.meta.id,
          kind: rec.meta.kind === 'video' ? 'video' : 'image',
          width: rec.meta.width,
          height: rec.meta.height,
        });
        mediaImported++;
      } catch {
        // skip corrupted media entry
      }
    }
  }

  const sanitized = sanitizeState(obj.state);
  const preview = Array.isArray(obj.preview) && obj.preview.length === 3
    ? (obj.preview as [string, string, string])
    : ([sanitized.tokens.incomingBg, sanitized.tokens.outgoingBg, sanitized.tokens.accent] as [string, string, string]);

  return {
    ok: true,
    state: sanitized,
    mediaImported,
    name: typeof obj.name === 'string' ? obj.name : 'Imported Theme',
    preview,
  };
}
