import { MediaMeta, STORAGE_KEYS, StudioState, makeId } from '../schema/tokens';

const IDB_NAME = 'wa-studio-vault-v2';
const IDB_VERSION = 1;
const STORE_BLOBS = 'blobs';
const STORE_THUMBS = 'thumbs';
const OPFS_DIR_NAME = 'wa-studio-media';

interface ChunkSession {
  id: string;
  name: string;
  mime: string;
  kind: 'image' | 'video';
  width: number;
  height: number;
  totalChunks: number;
  chunks: Array<Uint8Array | null>;
  createdAt: number;
}

export interface VaultStats {
  backend: 'opfs' | 'idb';
  opfsAvailable: boolean;
  fileCount: number;
  totalBlobBytes: number;
  blobUrlCacheCount: number;
  blobUrlCacheBytes: number;
  storageLocalBytes: number;
  storageQuotaBytes: number;
  storageUsageBytes: number;
  base64Leaks: number;
}

export class BinaryVault {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private opfsDirPromise: Promise<FileSystemDirectoryHandle | null> | null = null;
  private urlCache = new Map<string, { url: string; bytes: number; mime: string; lastUsed: number }>();
  private uploadSessions = new Map<string, ChunkSession>();
  private activeBackend: 'opfs' | 'idb' = 'idb';

  private getDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_BLOBS)) {
          db.createObjectStore(STORE_BLOBS);
        }
        if (!db.objectStoreNames.contains(STORE_THUMBS)) {
          db.createObjectStore(STORE_THUMBS);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return this.dbPromise;
  }

  private async getOpfsDir(): Promise<FileSystemDirectoryHandle | null> {
    if (this.opfsDirPromise) return this.opfsDirPromise;
    this.opfsDirPromise = (async () => {
      try {
        if (!navigator.storage?.getDirectory) return null;
        const root = await navigator.storage.getDirectory();
        const dir = await root.getDirectoryHandle(OPFS_DIR_NAME, { create: true });
        this.activeBackend = 'opfs';
        return dir;
      } catch {
        this.activeBackend = 'idb';
        return null;
      }
    })();
    return this.opfsDirPromise;
  }

  private async opfsWrite(id: string, blob: Blob): Promise<boolean> {
    const dir = await this.getOpfsDir();
    if (!dir) return false;
    try {
      const fileHandle = await dir.getFileHandle(id, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    } catch {
      return false;
    }
  }

  private async opfsRead(id: string): Promise<Blob | null> {
    const dir = await this.getOpfsDir();
    if (!dir) return null;
    try {
      const fileHandle = await dir.getFileHandle(id);
      const file = await fileHandle.getFile();
      return file.size > 0 ? file : null;
    } catch {
      return null;
    }
  }

  private async opfsDelete(id: string): Promise<void> {
    const dir = await this.getOpfsDir();
    if (!dir) return;
    try {
      await dir.removeEntry(id);
    } catch {
      // ignore if missing
    }
  }

  private async opfsList(): Promise<string[]> {
    const dir = await this.getOpfsDir();
    if (!dir) return [];
    const names: string[] = [];
    try {
      const entries = (dir as unknown as { keys: () => AsyncIterable<string> }).keys?.();
      if (entries) {
        for await (const k of entries) names.push(k);
      }
    } catch {
      // ignore
    }
    return names;
  }

  private async idbPut(store: string, key: string, value: unknown): Promise<void> {
    const db = await this.getDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  private async idbGet<T>(store: string, key: string): Promise<T | null> {
    const db = await this.getDb();
    return new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => reject(req.error);
    });
  }

  private async idbDelete(store: string, key: string): Promise<void> {
    const db = await this.getDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  private async idbKeys(store: string): Promise<string[]> {
    const db = await this.getDb();
    return new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAllKeys();
      req.onsuccess = () => resolve((req.result as IDBValidKey[]).map(String));
      req.onerror = () => reject(req.error);
    });
  }

  async getMetaMap(): Promise<Record<string, MediaMeta>> {
    try {
      const res = await chrome.storage.local.get(STORAGE_KEYS.MEDIA_META);
      const map = res[STORAGE_KEYS.MEDIA_META];
      return map && typeof map === 'object' ? (map as Record<string, MediaMeta>) : {};
    } catch {
      return {};
    }
  }

  private async saveMetaMap(map: Record<string, MediaMeta>): Promise<void> {
    try {
      await chrome.storage.local.set({ [STORAGE_KEYS.MEDIA_META]: map });
    } catch {
      // ignore
    }
  }

  async storeBlob(
    blob: Blob,
    info: { id?: string; name: string; kind: 'image' | 'video'; width?: number; height?: number },
  ): Promise<MediaMeta> {
    const id = info.id || makeId(info.kind === 'video' ? 'vid' : 'img');
    const mime = blob.type || (info.kind === 'video' ? 'video/mp4' : 'image/png');
    const typedBlob = blob.type === mime ? blob : new Blob([blob], { type: mime });

    let storage: 'opfs' | 'idb' = 'idb';
    const wroteOpfs = await this.opfsWrite(id, typedBlob);
    if (wroteOpfs) {
      storage = 'opfs';
      // Keep IDB copy clean if OPFS owns it, avoiding double disk cost
      await this.idbDelete(STORE_BLOBS, id).catch(() => undefined);
    } else {
      await this.idbPut(STORE_BLOBS, id, typedBlob);
      storage = 'idb';
    }

    let width = info.width || 0;
    let height = info.height || 0;
    if ((!width || !height) && info.kind === 'image' && typeof createImageBitmap === 'function') {
      try {
        const bmp = await createImageBitmap(typedBlob);
        width = bmp.width;
        height = bmp.height;
        await this.generateAndStoreThumb(id, bmp);
        bmp.close();
      } catch {
        // non-decodable synthetic blob in tests is okay
      }
    }

    const meta: MediaMeta = {
      id,
      name: info.name.slice(0, 120),
      mime,
      size: typedBlob.size,
      kind: info.kind,
      width,
      height,
      createdAt: Date.now(),
      storage,
    };

    const map = await this.getMetaMap();
    map[id] = meta;
    await this.saveMetaMap(map);
    return meta;
  }

  private async generateAndStoreThumb(id: string, bmp: ImageBitmap): Promise<void> {
    try {
      const scale = Math.min(1, 96 / Math.max(bmp.width, bmp.height, 1));
      const w = Math.max(1, Math.round(bmp.width * scale));
      const h = Math.max(1, Math.round(bmp.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(bmp, 0, 0, w, h);
      const thumbUrl = canvas.toDataURL('image/jpeg', 0.72);
      // Store thumbnails inside IndexedDB so chrome.storage.local stays 0% base64!
      await this.idbPut(STORE_THUMBS, id, thumbUrl);
    } catch {
      // ignore
    }
  }

  async getThumb(id: string): Promise<string | null> {
    return this.idbGet<string>(STORE_THUMBS, id).catch(() => null);
  }

  async getBlob(id: string): Promise<Blob | null> {
    const map = await this.getMetaMap();
    const meta = map[id];
    let blob: Blob | null = await this.opfsRead(id);
    if (!blob) {
      blob = await this.idbGet<Blob>(STORE_BLOBS, id).catch(() => null);
    }
    if (!blob) return null;
    if (meta?.mime && blob.type !== meta.mime) {
      return new Blob([blob], { type: meta.mime });
    }
    return blob;
  }

  async getObjectUrl(id: string): Promise<string | null> {
    const existing = this.urlCache.get(id);
    if (existing) {
      existing.lastUsed = Date.now();
      return existing.url;
    }
    const blob = await this.getBlob(id);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    this.urlCache.set(id, { url, bytes: blob.size, mime: blob.type, lastUsed: Date.now() });
    this.trimUrlCache(24);
    return url;
  }

  private trimUrlCache(maxEntries: number): void {
    if (this.urlCache.size <= maxEntries) return;
    const entries = [...this.urlCache.entries()].sort((a, b) => a[1].lastUsed - b[1].lastUsed);
    const excess = entries.length - maxEntries;
    for (let i = 0; i < excess; i++) {
      const [id, entry] = entries[i];
      URL.revokeObjectURL(entry.url);
      this.urlCache.delete(id);
    }
  }

  releaseObjectUrl(id: string): void {
    const entry = this.urlCache.get(id);
    if (entry) {
      URL.revokeObjectURL(entry.url);
      this.urlCache.delete(id);
    }
  }

  async deleteBlob(id: string): Promise<void> {
    this.releaseObjectUrl(id);
    await this.opfsDelete(id);
    await this.idbDelete(STORE_BLOBS, id).catch(() => undefined);
    await this.idbDelete(STORE_THUMBS, id).catch(() => undefined);
    const map = await this.getMetaMap();
    if (id in map) {
      delete map[id];
      await this.saveMetaMap(map);
    }
  }

  async listMeta(): Promise<MediaMeta[]> {
    const map = await this.getMetaMap();
    return Object.values(map).sort((a, b) => b.createdAt - a.createdAt);
  }

  async clearAllMedia(): Promise<number> {
    const map = await this.getMetaMap();
    const ids = new Set<string>([
      ...Object.keys(map),
      ...(await this.opfsList()),
      ...(await this.idbKeys(STORE_BLOBS).catch(() => [])),
    ]);
    for (const id of ids) {
      this.releaseObjectUrl(id);
      await this.opfsDelete(id);
      await this.idbDelete(STORE_BLOBS, id).catch(() => undefined);
      await this.idbDelete(STORE_THUMBS, id).catch(() => undefined);
    }
    await this.saveMetaMap({});
    return ids.size;
  }

  async sweepOrphans(referencedIds: Set<string>, minAgeMs = 10 * 60 * 1000): Promise<{ removed: number; freedBytes: number }> {
    const now = Date.now();
    const map = await this.getMetaMap();
    const opfsIds = await this.opfsList();
    const idbIds = await this.idbKeys(STORE_BLOBS).catch(() => []);
    const allIds = new Set<string>([...Object.keys(map), ...opfsIds, ...idbIds]);

    let removed = 0;
    let freedBytes = 0;
    for (const id of allIds) {
      if (referencedIds.has(id)) continue;
      const meta = map[id];
      if (meta && now - meta.createdAt < minAgeMs) continue;
      const size = meta?.size ?? (await this.getBlob(id))?.size ?? 0;
      await this.deleteBlob(id);
      removed++;
      freedBytes += size;
    }
    return { removed, freedBytes };
  }

  // Chunked binary upload receiver for cross-origin Side Panel -> WA Web OPFS/IDB vault
  beginUpload(payload: { uploadId: string; name: string; mime: string; kind: 'image' | 'video'; width?: number; height?: number; totalChunks: number }): void {
    this.uploadSessions.set(payload.uploadId, {
      id: makeId(payload.kind === 'video' ? 'vid' : 'img'),
      name: payload.name,
      mime: payload.mime,
      kind: payload.kind,
      width: payload.width || 0,
      height: payload.height || 0,
      totalChunks: Math.max(1, payload.totalChunks),
      chunks: new Array(Math.max(1, payload.totalChunks)).fill(null),
      createdAt: Date.now(),
    });
  }

  appendUploadChunk(uploadId: string, index: number, bytes: string | number[] | Uint8Array): boolean {
    const s = this.uploadSessions.get(uploadId);
    if (!s || index < 0 || index >= s.totalChunks) return false;
    if (typeof bytes === 'string') {
      try {
        const bin = atob(bytes);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        s.chunks[index] = arr;
      } catch {
        return false;
      }
    } else {
      s.chunks[index] = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    }
    return true;
  }

  async commitUpload(uploadId: string): Promise<MediaMeta | null> {
    const s = this.uploadSessions.get(uploadId);
    if (!s) return null;
    this.uploadSessions.delete(uploadId);
    const parts: BlobPart[] = [];
    for (const chunk of s.chunks) {
      if (!chunk) return null;
      parts.push(chunk as unknown as BlobPart);
    }
    const blob = new Blob(parts, { type: s.mime });
    return this.storeBlob(blob, {
      id: s.id,
      name: s.name,
      kind: s.kind,
      width: s.width,
      height: s.height,
    });
  }

  async getStats(): Promise<VaultStats> {
    const opfsDir = await this.getOpfsDir();
    const map = await this.getMetaMap();
    const metas = Object.values(map);
    const totalBlobBytes = metas.reduce((acc, m) => acc + (m.size || 0), 0);
    let blobUrlCacheBytes = 0;
    for (const e of this.urlCache.values()) blobUrlCacheBytes += e.bytes;

    let storageLocalBytes = 0;
    let base64Leaks = 0;
    try {
      const all = await chrome.storage.local.get(null);
      const serialized = JSON.stringify(all);
      storageLocalBytes = new Blob([serialized]).size;
      // Detect any large embedded data: URI accidentally stored in chrome.storage.local
      const matches = serialized.match(/data:[a-zA-Z0-9/+.-]+;base64,[A-Za-z0-9+/=]{1024,}/g);
      base64Leaks = matches ? matches.length : 0;
    } catch {
      // ignore
    }

    let storageQuotaBytes = 0;
    let storageUsageBytes = 0;
    try {
      const est = await navigator.storage?.estimate?.();
      storageQuotaBytes = est?.quota || 0;
      storageUsageBytes = est?.usage || 0;
    } catch {
      // ignore
    }

    return {
      backend: opfsDir ? 'opfs' : this.activeBackend,
      opfsAvailable: Boolean(opfsDir),
      fileCount: metas.length,
      totalBlobBytes,
      blobUrlCacheCount: this.urlCache.size,
      blobUrlCacheBytes,
      storageLocalBytes,
      storageQuotaBytes,
      storageUsageBytes,
      base64Leaks,
    };
  }
}

export async function loadState(): Promise<StudioState | null> {
  try {
    const res = await chrome.storage.local.get(STORAGE_KEYS.STATE);
    return (res[STORAGE_KEYS.STATE] as StudioState) ?? null;
  } catch {
    return null;
  }
}

export async function saveState(state: StudioState): Promise<void> {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.STATE]: state });
  } catch {
    // ignore
  }
}

export const vault = new BinaryVault();
