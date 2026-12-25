import {
  ChatRule,
  DiffScope,
  DEFAULT_STATE,
  FxMode,
  MediaSurfaceConfig,
  STYLE_PACKS,
  STORAGE_KEYS,
  StudioState,
  StylePackId,
  ThemeTokens,
  sanitizeState,
} from '../schema/tokens';
import { ChatIdentity } from './identity';
import { ExtractedPalette, applyChameleonPalette, ensureReadableText, getCompatibleFxForPalette } from './palette';
import { SCENE_PRESETS, resolveTimeOfDayScene, resolveWeatherFx } from './scenes';
import { loadState, saveState } from './storage';

const MAX_HISTORY = 50;

export interface EffectiveConfig {
  tokens: ThemeTokens;
  chatMedia: MediaSurfaceConfig;
  sidebarMedia: MediaSurfaceConfig;
  chatFx: FxMode;
  sidebarFx: FxMode;
  matchedRule: ChatRule | null;
  activeSceneResolved: string;
  chameleonActive: boolean;
}

type StoreListener = (state: StudioState, scope: DiffScope) => void;

export class StudioStore {
  private state: StudioState = structuredClone(DEFAULT_STATE);
  private past: StudioState[] = [];
  private future: StudioState[] = [];
  private listeners = new Set<StoreListener>();
  private snapshotA: StudioState | null = null;
  private persistTimer: ReturnType<typeof setTimeout> | null = null;
  private chameleonPalette: ExtractedPalette | null = null;
  private autoRotateIdx = 0;

  async init(): Promise<StudioState> {
    const saved = await loadState();
    if (saved) {
      this.state = sanitizeState(saved);
    }
    try {
      const snap = await chrome.storage.local.get(STORAGE_KEYS.SNAPSHOT_A);
      if (snap[STORAGE_KEYS.SNAPSHOT_A]) {
        this.snapshotA = sanitizeState(snap[STORAGE_KEYS.SNAPSHOT_A]);
      }
    } catch {
      // ignore
    }
    return this.state;
  }

  getState(): StudioState {
    return this.state;
  }

  getHistoryInfo(): { undoCount: number; redoCount: number; hasSnapshotA: boolean } {
    return {
      undoCount: this.past.length,
      redoCount: this.future.length,
      hasSnapshotA: Boolean(this.snapshotA),
    };
  }

  setChameleonPalette(palette: ExtractedPalette | null): void {
    const prev = this.chameleonPalette;
    this.chameleonPalette = palette;
    if (palette && prev) {
      const dh = Math.abs(palette.hue - prev.hue);
      const hueDiff = Math.min(dh, 360 - dh);
      if (hueDiff > 25) this.autoRotateIdx = 0;
    } else if (palette && !prev) {
      this.autoRotateIdx = 0;
    }
  }

  stepAutoRotateFx(): FxMode {
    this.autoRotateIdx = (this.autoRotateIdx + 1) % 8;
    const pool = getCompatibleFxForPalette(this.chameleonPalette);
    return pool[this.autoRotateIdx % pool.length];
  }

  getAutoRotateIdx(): number {
    return this.autoRotateIdx;
  }

  getChameleonPalette(): ExtractedPalette | null {
    return this.chameleonPalette;
  }

  subscribe(fn: StoreListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(scope: DiffScope): void {
    for (const fn of this.listeners) {
      try {
        fn(this.state, scope);
      } catch {
        // isolate listener error
      }
    }
  }

  private schedulePersist(): void {
    if (this.persistTimer) clearTimeout(this.persistTimer);
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null;
      void saveState(this.state);
    }, 60);
  }

  async flushPersist(): Promise<void> {
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
      this.persistTimer = null;
    }
    await saveState(this.state);
  }

  commit(
    updater: (draft: StudioState) => void,
    options: { scope?: DiffScope; recordHistory?: boolean; immediatePersist?: boolean } = {},
  ): StudioState {
    const { scope = 'all', recordHistory = true, immediatePersist = false } = options;
    if (recordHistory) {
      this.past.push(structuredClone(this.state));
      if (this.past.length > MAX_HISTORY) this.past.shift();
      this.future = [];
    }
    const next = structuredClone(this.state);
    updater(next);
    next.updatedAt = Date.now();
    this.state = sanitizeState(next);
    if (immediatePersist) {
      if (this.persistTimer) {
        clearTimeout(this.persistTimer);
        this.persistTimer = null;
      }
      void saveState(this.state);
    } else {
      this.schedulePersist();
    }
    this.emit(scope);
    return this.state;
  }

  applyExternalState(raw: unknown, scope: DiffScope = 'all', recordHistory = false): StudioState {
    if (recordHistory) {
      this.past.push(structuredClone(this.state));
      if (this.past.length > MAX_HISTORY) this.past.shift();
      this.future = [];
    }
    this.state = sanitizeState(raw);
    this.emit(scope);
    return this.state;
  }

  applyStylePack(packId: StylePackId): StudioState {
    const pack = STYLE_PACKS[packId];
    if (!pack) return this.state;
    return this.commit(
      (d) => {
        d.pack = packId;
        d.tokens = { ...d.tokens, ...pack.tokens };
      },
      { scope: 'style', immediatePersist: true },
    );
  }

  undo(): boolean {
    const prev = this.past.pop();
    if (!prev) return false;
    this.future.push(structuredClone(this.state));
    this.state = sanitizeState(prev);
    this.state.updatedAt = Date.now();
    void saveState(this.state);
    this.emit('all');
    return true;
  }

  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.past.push(structuredClone(this.state));
    this.state = sanitizeState(next);
    this.state.updatedAt = Date.now();
    void saveState(this.state);
    this.emit('all');
    return true;
  }

  async saveSnapshotA(overrideState?: StudioState): Promise<void> {
    this.snapshotA = structuredClone(overrideState ?? this.state);
    try {
      await chrome.storage.local.set({ [STORAGE_KEYS.SNAPSHOT_A]: this.snapshotA });
    } catch {
      // ignore
    }
  }

  getSnapshotA(): StudioState | null {
    return this.snapshotA;
  }

  matchRule(identity: ChatIdentity): ChatRule | null {
    if (!identity.id) return null;
    const enabled = this.state.rules
      .filter((r) => r.enabled)
      .sort((a, b) => b.priority - a.priority);

    for (const rule of enabled) {
      if (rule.matchType === 'groups' && identity.isGroup) return rule;
      if (rule.matchType === 'favorites' && identity.isFavorite) return rule;
      if (rule.matchType === 'contains' && rule.pattern.trim()) {
        const hay = `${identity.displayName} ${identity.id}`.toLowerCase();
        if (hay.includes(rule.pattern.trim().toLowerCase())) return rule;
      }
      if (rule.matchType === 'regex' && rule.pattern.trim()) {
        try {
          const re = new RegExp(rule.pattern.trim(), 'i');
          if (re.test(identity.displayName) || re.test(identity.id)) return rule;
        } catch {
          // ignore malformed regex
        }
      }
    }
    return null;
  }

  resolveEffective(identity: ChatIdentity, customState?: StudioState): EffectiveConfig {
    const st = customState ?? this.state;
    let tokens: ThemeTokens = { ...st.tokens };
    let chatMedia: MediaSurfaceConfig = { ...st.media.chat, slides: [...st.media.chat.slides] };
    const sidebarMedia: MediaSurfaceConfig = { ...st.media.sidebar, slides: [...st.media.sidebar.slides] };
    let chatFx: FxMode = st.fx.mode;
    let activeSceneResolved = 'manual';

    // 1. Time-of-Day / explicit scene preset
    const sceneId = st.scenes.autoTimeOfDay ? resolveTimeOfDayScene() : st.scenes.activeScene;
    if (sceneId !== 'manual' && SCENE_PRESETS[sceneId]) {
      const preset = SCENE_PRESETS[sceneId];
      tokens = { ...tokens, ...preset.tokens };
      activeSceneResolved = sceneId;
      if (st.scenes.autoTimeOfDay && st.fx.mode === 'aurora') {
        chatFx = preset.defaultFx;
      }
    }

    // 2. Weather/season sync FX
    const weatherFx = resolveWeatherFx(st.scenes.weatherSync);
    if (weatherFx) {
      chatFx = weatherFx;
    } else if (st.fx.autoMatchWallpaper || st.fx.autoRotateMinutes > 0) {
      const compat = getCompatibleFxForPalette(this.chameleonPalette);
      if (st.fx.autoMatchWallpaper && this.chameleonPalette) {
        chatFx = compat[this.autoRotateIdx % compat.length];
      } else if (st.fx.autoRotateMinutes > 0 && this.autoRotateIdx > 0) {
        chatFx = compat[this.autoRotateIdx % compat.length];
      }
    }

    // 3. Rule-based chat groups (Groups / Favorites / Contains / Regex)
    const matchedRule = identity.id ? this.matchRuleFromState(st, identity) : null;
    if (matchedRule) {
      if (matchedRule.tokens) tokens = { ...tokens, ...matchedRule.tokens };
      if (matchedRule.media) chatMedia = { ...chatMedia, ...matchedRule.media };
      if (matchedRule.fxMode && matchedRule.fxMode !== 'inherit') chatFx = matchedRule.fxMode;
    }

    // 4. Per-chat explicit override (keyed by stable chat ID)
    const chatOv = identity.id ? st.chats[identity.id] : undefined;
    if (chatOv) {
      if (chatOv.tokens) tokens = { ...tokens, ...chatOv.tokens };
      if (chatOv.media) chatMedia = { ...chatMedia, ...chatOv.media };
      if (chatOv.fxMode && chatOv.fxMode !== 'inherit') chatFx = chatOv.fxMode;
    }

    // 5. Chameleon palette extracted from active wallpaper/slide
    let chameleonActive = false;
    if (st.chameleon.enabled && this.chameleonPalette) {
      tokens = applyChameleonPalette(tokens, this.chameleonPalette, st.chameleon.strength);
      chameleonActive = true;
    }

    // 6. WCAG 2.1 automatic contrast enforcement on bubble text
    if (tokens.wcagAutoContrast) {
      tokens.incomingText = ensureReadableText(tokens.incomingText, tokens.incomingBg, 4.5);
      tokens.outgoingText = ensureReadableText(tokens.outgoingText, tokens.outgoingBg, 4.5);
    }

    const sidebarFx: FxMode =
      st.fx.sidebarMode === 'auto' ? chatFx : st.fx.sidebarMode;

    return {
      tokens,
      chatMedia,
      sidebarMedia,
      chatFx,
      sidebarFx,
      matchedRule,
      activeSceneResolved,
      chameleonActive,
    };
  }

  private matchRuleFromState(st: StudioState, identity: ChatIdentity): ChatRule | null {
    const enabled = st.rules.filter((r) => r.enabled).sort((a, b) => b.priority - a.priority);
    for (const rule of enabled) {
      if (rule.matchType === 'groups' && identity.isGroup) return rule;
      if (rule.matchType === 'favorites' && identity.isFavorite) return rule;
      if (rule.matchType === 'contains' && rule.pattern.trim()) {
        const hay = `${identity.displayName} ${identity.id}`.toLowerCase();
        if (hay.includes(rule.pattern.trim().toLowerCase())) return rule;
      }
      if (rule.matchType === 'regex' && rule.pattern.trim()) {
        try {
          if (new RegExp(rule.pattern.trim(), 'i').test(identity.displayName) || new RegExp(rule.pattern.trim(), 'i').test(identity.id)) {
            return rule;
          }
        } catch {
          // skip
        }
      }
    }
    return null;
  }
}

export const store = new StudioStore();
