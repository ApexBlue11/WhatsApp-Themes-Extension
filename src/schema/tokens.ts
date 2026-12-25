export type StylePackId =
  | 'floating-glass'
  | 'imessage-pill'
  | 'antigravity-zen'
  | 'editorial-minimal'
  | 'retro-terminal';

export type FxMode =
  | 'off'
  | 'snow'
  | 'rain'
  | 'sakura'
  | 'autumn'
  | 'fireflies'
  | 'aurora'
  | 'bokeh'
  | 'rain-glass';

export type SoundMode = 'off' | 'rain' | 'fireplace' | 'wind';
export type SceneId = 'manual' | 'morning' | 'day' | 'sunset' | 'night';
export type WeatherSync = 'none' | 'live' | 'clear' | 'rain' | 'snow' | 'spring' | 'autumn';
export type FitMode = 'cover' | 'auto-trim';
export type DiffScope = 'style' | 'media' | 'fx' | 'audio' | 'ux' | 'rules' | 'all';

export interface ThemeTokens {
  accent: string;
  incomingBg: string;
  incomingAlpha: number;
  incomingText: string;
  outgoingBg: string;
  outgoingAlpha: number;
  outgoingText: string;
  navBg: string;
  navAlpha: number;
  navBlur: number;
  headerBg: string;
  headerAlpha: number;
  headerBlur: number;
  composeBg: string;
  composeAlpha: number;
  composeBlur: number;
  sidebarBg: string;
  sidebarAlpha: number;
  sidebarBlur: number;
  cardBg: string;
  cardAlpha: number;
  bubbleRadius: number;
  cardRadius: number;
  composeRadius: number;
  fontFamily: string;
  fontSize: number;
  msgSpacing: number;
  glassBorderAlpha: number;
  specularSheen: number;
  wcagAutoContrast: boolean;
  parallaxStrength: number;
  animationSpeed: number;
}

export interface MediaSurfaceConfig {
  mode: 'none' | 'image' | 'video' | 'slideshow';
  mediaId: string | null;
  videoId: string | null;
  posterId: string | null;
  slides: string[];
  intervalSec: number;
  transitionMs: number;
  shuffle: boolean;
  fit: FitMode;
  zoom: number; // 100..200
  blurOverscan: boolean;
  pauseWhenHidden: boolean;
  dim: number; // 0..0.85
  blur: number; // 0..24
}

export interface FxSettings {
  mode: FxMode;
  sidebarMode: 'auto' | 'off' | FxMode;
  density: number; // 0.2..2.0
  speed: number; // 0.3..2.2
  fpsCap: number; // 15..60
  capAccumulation: number; // 0..1
  dripChance: number; // 0..1
  composeAtmosphere: boolean;
  keywordBursts: boolean;
  enterPulse: boolean;
  typingWave: boolean;
  chatEnterAnim: boolean;
  preferWorker: boolean;
  autoMatchWallpaper: boolean;
  autoRotateMinutes: number; // 0 = off
}

export interface AudioSettings {
  mode: SoundMode;
  volume: number; // 0..1
  autoDuck: boolean;
}

export interface SceneSettings {
  activeScene: SceneId;
  autoTimeOfDay: boolean;
  weatherSync: WeatherSync;
  favorites: SceneId[];
}

export interface UxSettings {
  focusMode: boolean;
  privacyBlur: boolean;
  splashEnabled: boolean;
  splashStyle: 'aurora' | 'minimal' | 'off';
  showUnreadGlow: boolean;
}

export interface ChatOverride {
  label?: string;
  tokens?: Partial<ThemeTokens>;
  media?: Partial<MediaSurfaceConfig>;
  fxMode?: 'inherit' | FxMode;
  updatedAt: number;
}

export type RuleMatchType = 'groups' | 'favorites' | 'regex' | 'contains';

export interface ChatRule {
  id: string;
  name: string;
  enabled: boolean;
  matchType: RuleMatchType;
  pattern: string;
  priority: number;
  tokens?: Partial<ThemeTokens>;
  fxMode?: 'inherit' | FxMode;
  media?: Partial<MediaSurfaceConfig>;
}

export interface MediaMeta {
  id: string;
  name: string;
  mime: string;
  size: number;
  kind: 'image' | 'video';
  width: number;
  height: number;
  createdAt: number;
  storage: 'opfs' | 'idb';
}

export interface ChameleonSettings {
  enabled: boolean;
  strength: number; // 0..1
  source: 'chat' | 'sidebar';
  tintFx: boolean;
}

export interface StudioState {
  version: 2;
  enabled: boolean;
  pack: StylePackId;
  tokens: ThemeTokens;
  chameleon: ChameleonSettings;
  media: {
    chat: MediaSurfaceConfig;
    sidebar: MediaSurfaceConfig;
  };
  fx: FxSettings;
  audio: AudioSettings;
  scenes: SceneSettings;
  ux: UxSettings;
  rules: ChatRule[];
  chats: Record<string, ChatOverride>;
  selectorOverrides: Record<string, string>;
  updatedAt: number;
}

export interface StylePackDefinition {
  id: StylePackId;
  name: string;
  tagline: string;
  preview: [string, string, string];
  tokens: Partial<ThemeTokens>;
  cssFlavor: string;
}

export const ALL_FX_MODES: FxMode[] = [
  'off',
  'snow',
  'rain',
  'sakura',
  'autumn',
  'fireflies',
  'aurora',
  'bokeh',
  'rain-glass',
];

export const FX_LABELS: Record<FxMode, string> = {
  off: 'Off',
  snow: 'Snow',
  rain: 'Rain',
  sakura: 'Sakura',
  autumn: 'Autumn',
  fireflies: 'Fireflies',
  aurora: 'Aurora',
  bokeh: 'Bokeh',
  'rain-glass': 'Rain Glass',
};

export const STYLE_PACKS: Record<StylePackId, StylePackDefinition> = {
  'floating-glass': {
    id: 'floating-glass',
    name: 'Floating Glass',
    tagline: 'Translucent obsidian glass cards with soft rim light',
    preview: ['#0d1826', '#16354d', '#38d9a9'],
    cssFlavor: 'glass',
    tokens: {
      accent: '#38d9a9',
      incomingBg: '#121926',
      incomingAlpha: 0.56,
      incomingText: '#eef4ff',
      outgoingBg: '#123d46',
      outgoingAlpha: 0.62,
      outgoingText: '#ecfff9',
      navBg: '#0a0f18',
      navAlpha: 0.28,
      navBlur: 18,
      headerBg: '#0a111c',
      headerAlpha: 0.28,
      headerBlur: 18,
      composeBg: '#0c1420',
      composeAlpha: 0.44,
      composeBlur: 20,
      sidebarBg: '#0a0f18',
      sidebarAlpha: 0.34,
      sidebarBlur: 16,
      cardBg: '#131d2d',
      cardAlpha: 0.34,
      bubbleRadius: 18,
      cardRadius: 14,
      composeRadius: 24,
      fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
      fontSize: 14,
      msgSpacing: 5,
      glassBorderAlpha: 0.14,
      specularSheen: 0.18,
    },
  },
  'imessage-pill': {
    id: 'imessage-pill',
    name: 'iMessage Pill',
    tagline: 'Plump sky-blue capsules and airy rounded typography',
    preview: ['#0b1220', '#1d4ed8', '#60a5fa'],
    cssFlavor: 'pill',
    tokens: {
      accent: '#3b82f6',
      incomingBg: '#1f2937',
      incomingAlpha: 0.84,
      incomingText: '#f8fafc',
      outgoingBg: '#2563eb',
      outgoingAlpha: 0.92,
      outgoingText: '#ffffff',
      navBg: '#0f172a',
      navAlpha: 0.48,
      navBlur: 22,
      headerBg: '#0f172a',
      headerAlpha: 0.52,
      headerBlur: 24,
      composeBg: '#111827',
      composeAlpha: 0.68,
      composeBlur: 24,
      sidebarBg: '#0b1120',
      sidebarAlpha: 0.56,
      sidebarBlur: 18,
      cardBg: '#1e293b',
      cardAlpha: 0.46,
      bubbleRadius: 22,
      cardRadius: 18,
      composeRadius: 28,
      fontFamily: '"SF Pro Text", "Inter", system-ui, -apple-system, sans-serif',
      fontSize: 14.5,
      msgSpacing: 4,
      glassBorderAlpha: 0.10,
      specularSheen: 0.12,
    },
  },
  'antigravity-zen': {
    id: 'antigravity-zen',
    name: 'Antigravity Zen',
    tagline: 'Ultra-clean graphite minimalism inspired by modern AI chats',
    preview: ['#0c0e14', '#161b26', '#7aa2f7'],
    cssFlavor: 'zen',
    tokens: {
      accent: '#7aa2f7',
      incomingBg: '#141720',
      incomingAlpha: 0.72,
      incomingText: '#e6ecff',
      outgoingBg: '#1d2740',
      outgoingAlpha: 0.78,
      outgoingText: '#f0f5ff',
      navBg: '#0b0d12',
      navAlpha: 0.22,
      navBlur: 14,
      headerBg: '#0b0d12',
      headerAlpha: 0.20,
      headerBlur: 14,
      composeBg: '#12151e',
      composeAlpha: 0.66,
      composeBlur: 22,
      sidebarBg: '#0b0d12',
      sidebarAlpha: 0.30,
      sidebarBlur: 14,
      cardBg: '#161a24',
      cardAlpha: 0.28,
      bubbleRadius: 16,
      cardRadius: 12,
      composeRadius: 20,
      fontFamily: '"Plus Jakarta Sans", "Inter", "Segoe UI", system-ui, sans-serif',
      fontSize: 14,
      msgSpacing: 7,
      glassBorderAlpha: 0.08,
      specularSheen: 0.14,
    },
  },
  'editorial-minimal': {
    id: 'editorial-minimal',
    name: 'Editorial Minimal',
    tagline: 'Warm paper ink tones with crisp serif reading rhythm',
    preview: ['#1a1714', '#2a241f', '#e7b57d'],
    cssFlavor: 'editorial',
    tokens: {
      accent: '#e7b57d',
      incomingBg: '#231f1b',
      incomingAlpha: 0.80,
      incomingText: '#f5efe6',
      outgoingBg: '#3f3023',
      outgoingAlpha: 0.84,
      outgoingText: '#fff6ea',
      navBg: '#181411',
      navAlpha: 0.40,
      navBlur: 12,
      headerBg: '#181411',
      headerAlpha: 0.36,
      headerBlur: 14,
      composeBg: '#201b17',
      composeAlpha: 0.66,
      composeBlur: 16,
      sidebarBg: '#161310',
      sidebarAlpha: 0.48,
      sidebarBlur: 12,
      cardBg: '#26201b',
      cardAlpha: 0.32,
      bubbleRadius: 8,
      cardRadius: 8,
      composeRadius: 12,
      fontFamily: '"Georgia", "Iowan Old Style", "Times New Roman", serif',
      fontSize: 15,
      msgSpacing: 8,
      glassBorderAlpha: 0.11,
      specularSheen: 0.06,
    },
  },
  'retro-terminal': {
    id: 'retro-terminal',
    name: 'Retro Terminal',
    tagline: 'Phosphor-green monospace frames with sharp scanline poise',
    preview: ['#041008', '#0a2414', '#39ff88'],
    cssFlavor: 'terminal',
    tokens: {
      accent: '#39ff88',
      incomingBg: '#06140c',
      incomingAlpha: 0.86,
      incomingText: '#b8ffd2',
      outgoingBg: '#0c2918',
      outgoingAlpha: 0.88,
      outgoingText: '#e6fff0',
      navBg: '#030b06',
      navAlpha: 0.62,
      navBlur: 8,
      headerBg: '#030c07',
      headerAlpha: 0.58,
      headerBlur: 8,
      composeBg: '#041109',
      composeAlpha: 0.78,
      composeBlur: 10,
      sidebarBg: '#030b06',
      sidebarAlpha: 0.64,
      sidebarBlur: 8,
      cardBg: '#081e11',
      cardAlpha: 0.44,
      bubbleRadius: 4,
      cardRadius: 4,
      composeRadius: 6,
      fontFamily: '"JetBrains Mono", "Cascadia Code", "Consolas", monospace',
      fontSize: 13.5,
      msgSpacing: 6,
      glassBorderAlpha: 0.28,
      specularSheen: 0.08,
    },
  },
};

export const DEFAULT_MEDIA_SURFACE: MediaSurfaceConfig = {
  mode: 'none',
  mediaId: null,
  videoId: null,
  posterId: null,
  slides: [],
  intervalSec: 12,
  transitionMs: 900,
  shuffle: false,
  fit: 'auto-trim',
  zoom: 100,
  blurOverscan: true,
  pauseWhenHidden: true,
  dim: 0.18,
  blur: 0,
};

export const DEFAULT_TOKENS: ThemeTokens = {
  accent: '#38d9a9',
  incomingBg: '#121926',
  incomingAlpha: 0.56,
  incomingText: '#eef4ff',
  outgoingBg: '#123d46',
  outgoingAlpha: 0.62,
  outgoingText: '#ecfff9',
  navBg: '#0a0f18',
  navAlpha: 0.28,
  navBlur: 18,
  headerBg: '#0a111c',
  headerAlpha: 0.28,
  headerBlur: 18,
  composeBg: '#0c1420',
  composeAlpha: 0.44,
  composeBlur: 20,
  sidebarBg: '#0a0f18',
  sidebarAlpha: 0.34,
  sidebarBlur: 16,
  cardBg: '#131d2d',
  cardAlpha: 0.34,
  bubbleRadius: 18,
  cardRadius: 14,
  composeRadius: 24,
  fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
  fontSize: 14,
  msgSpacing: 5,
  glassBorderAlpha: 0.14,
  specularSheen: 0.18,
  wcagAutoContrast: true,
  parallaxStrength: 0.45,
  animationSpeed: 1,
};

export const DEFAULT_STATE: StudioState = {
  version: 2,
  enabled: true,
  pack: 'floating-glass',
  tokens: { ...DEFAULT_TOKENS },
  chameleon: {
    enabled: false,
    strength: 0.72,
    source: 'chat',
    tintFx: true,
  },
  media: {
    chat: { ...DEFAULT_MEDIA_SURFACE, slides: [] },
    sidebar: { ...DEFAULT_MEDIA_SURFACE, slides: [] },
  },
  fx: {
    mode: 'aurora',
    sidebarMode: 'auto',
    density: 1.0,
    speed: 1.0,
    fpsCap: 60,
    capAccumulation: 0.75,
    dripChance: 0.35,
    composeAtmosphere: true,
    keywordBursts: true,
    enterPulse: true,
    typingWave: true,
    chatEnterAnim: true,
    preferWorker: true,
    autoMatchWallpaper: false,
    autoRotateMinutes: 0,
  },
  audio: {
    mode: 'off',
    volume: 0.35,
    autoDuck: true,
  },
  scenes: {
    activeScene: 'manual',
    autoTimeOfDay: false,
    weatherSync: 'none',
    favorites: ['morning', 'day', 'sunset', 'night'],
  },
  ux: {
    focusMode: false,
    privacyBlur: false,
    splashEnabled: true,
    splashStyle: 'aurora',
    showUnreadGlow: true,
  },
  rules: [],
  chats: {},
  selectorOverrides: {},
  updatedAt: 0,
};

export interface ControlDescriptor {
  key: keyof ThemeTokens;
  label: string;
  type: 'color' | 'range' | 'boolean';
  group: 'surface' | 'bubble';
  cssVar: string;
  diffScope: DiffScope;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

// Single source of truth driving validation bounds, CSS variables, diff scope, and Side Panel controls
export const CONTROL_SCHEMA: ControlDescriptor[] = [
  { key: 'accent', label: 'Accent', type: 'color', group: 'surface', cssVar: '--wa-studio-accent', diffScope: 'style' },
  { key: 'navBg', label: 'Nav tint', type: 'color', group: 'surface', cssVar: '--wa-studio-nav-bg', diffScope: 'style' },
  { key: 'navAlpha', label: 'Nav opacity', type: 'range', group: 'surface', cssVar: '--wa-studio-nav-alpha', diffScope: 'style', min: 0, max: 1, step: 0.01, unit: '%' },
  { key: 'navBlur', label: 'Nav blur', type: 'range', group: 'surface', cssVar: '--wa-studio-nav-blur', diffScope: 'style', min: 0, max: 40, step: 1, unit: 'px' },
  { key: 'headerBg', label: 'Header tint', type: 'color', group: 'surface', cssVar: '--wa-studio-header-bg', diffScope: 'style' },
  { key: 'headerAlpha', label: 'Header opacity', type: 'range', group: 'surface', cssVar: '--wa-studio-header-alpha', diffScope: 'style', min: 0, max: 1, step: 0.01, unit: '%' },
  { key: 'headerBlur', label: 'Header blur', type: 'range', group: 'surface', cssVar: '--wa-studio-header-blur', diffScope: 'style', min: 0, max: 40, step: 1, unit: 'px' },
  { key: 'sidebarBg', label: 'Sidebar tint', type: 'color', group: 'surface', cssVar: '--wa-studio-sidebar-bg', diffScope: 'style' },
  { key: 'sidebarAlpha', label: 'Sidebar opacity', type: 'range', group: 'surface', cssVar: '--wa-studio-sidebar-alpha', diffScope: 'style', min: 0, max: 1, step: 0.01, unit: '%' },
  { key: 'sidebarBlur', label: 'Sidebar blur', type: 'range', group: 'surface', cssVar: '--wa-studio-sidebar-blur', diffScope: 'style', min: 0, max: 40, step: 1, unit: 'px' },
  { key: 'cardBg', label: 'Card tint', type: 'color', group: 'surface', cssVar: '--wa-studio-card-bg', diffScope: 'style' },
  { key: 'cardAlpha', label: 'Card opacity', type: 'range', group: 'surface', cssVar: '--wa-studio-card-alpha', diffScope: 'style', min: 0, max: 1, step: 0.01, unit: '%' },
  { key: 'composeBg', label: 'Compose tint', type: 'color', group: 'surface', cssVar: '--wa-studio-compose-bg', diffScope: 'style' },
  { key: 'composeAlpha', label: 'Compose alpha', type: 'range', group: 'surface', cssVar: '--wa-studio-compose-alpha', diffScope: 'style', min: 0, max: 1, step: 0.01, unit: '%' },
  { key: 'composeBlur', label: 'Compose blur', type: 'range', group: 'surface', cssVar: '--wa-studio-compose-blur', diffScope: 'style', min: 0, max: 40, step: 1, unit: 'px' },
  { key: 'incomingBg', label: 'Incoming bg', type: 'color', group: 'bubble', cssVar: '--wa-studio-in-bg-raw', diffScope: 'style' },
  { key: 'incomingAlpha', label: 'Incoming alpha', type: 'range', group: 'bubble', cssVar: '--wa-studio-in-alpha', diffScope: 'style', min: 0, max: 1, step: 0.01, unit: '%' },
  { key: 'outgoingBg', label: 'Outgoing bg', type: 'color', group: 'bubble', cssVar: '--wa-studio-out-bg-raw', diffScope: 'style' },
  { key: 'outgoingAlpha', label: 'Outgoing alpha', type: 'range', group: 'bubble', cssVar: '--wa-studio-out-alpha', diffScope: 'style', min: 0, max: 1, step: 0.01, unit: '%' },
  { key: 'bubbleRadius', label: 'Bubble radius', type: 'range', group: 'bubble', cssVar: '--wa-studio-bubble-radius', diffScope: 'style', min: 2, max: 28, step: 1, unit: 'px' },
  { key: 'cardRadius', label: 'Card radius', type: 'range', group: 'bubble', cssVar: '--wa-studio-card-radius', diffScope: 'style', min: 0, max: 24, step: 1, unit: 'px' },
  { key: 'composeRadius', label: 'Compose radius', type: 'range', group: 'bubble', cssVar: '--wa-studio-compose-radius', diffScope: 'style', min: 4, max: 32, step: 1, unit: 'px' },
  { key: 'fontSize', label: 'Font size', type: 'range', group: 'bubble', cssVar: '--wa-studio-font-size', diffScope: 'style', min: 11, max: 20, step: 0.5, unit: 'px' },
  { key: 'msgSpacing', label: 'Msg spacing', type: 'range', group: 'bubble', cssVar: '--wa-studio-msg-spacing', diffScope: 'style', min: 1, max: 18, step: 1, unit: 'px' },
  { key: 'glassBorderAlpha', label: 'Glass border', type: 'range', group: 'bubble', cssVar: '--wa-studio-border-alpha', diffScope: 'style', min: 0, max: 0.6, step: 0.01, unit: '%' },
  { key: 'specularSheen', label: 'Specular sheen', type: 'range', group: 'bubble', cssVar: '--wa-studio-sheen-alpha', diffScope: 'style', min: 0, max: 0.6, step: 0.01, unit: '%' },
  { key: 'parallaxStrength', label: 'Parallax depth', type: 'range', group: 'bubble', cssVar: '--wa-studio-parallax-strength', diffScope: 'media', min: 0, max: 1.5, step: 0.05, unit: '' },
  { key: 'animationSpeed', label: 'Anim speed', type: 'range', group: 'bubble', cssVar: '--wa-studio-anim-speed', diffScope: 'fx', min: 0.25, max: 2.0, step: 0.05, unit: 'x' },
  { key: 'wcagAutoContrast', label: 'WCAG 2.1 auto contrast', type: 'boolean', group: 'bubble', cssVar: '--wa-studio-wcag', diffScope: 'style' },
];

export const TOKEN_BOUNDS = Object.fromEntries(
  CONTROL_SCHEMA.filter((c) => c.type === 'range').map((c) => [c.key, { min: c.min!, max: c.max!, step: c.step! }]),
) as Record<string, { min: number; max: number; step: number }>;

export const STORAGE_KEYS = {
  STATE: 'wa_studio_state_v2',
  MEDIA_META: 'wa_studio_media_meta_v2',
  SNAPSHOT_A: 'wa_studio_snapshot_a_v2',
  LAST_ORPHAN_SWEEP: 'wa_studio_last_sweep_v2',
} as const;

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function isValidHexColor(v: unknown): v is string {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim());
}

export function sanitizeTokens(raw: unknown, fallback: ThemeTokens = DEFAULT_TOKENS): ThemeTokens {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: ThemeTokens = { ...fallback };
  const rec = out as unknown as Record<string, unknown>;
  for (const ctrl of CONTROL_SCHEMA) {
    const val = src[ctrl.key];
    if (ctrl.type === 'color' && isValidHexColor(val)) {
      rec[ctrl.key] = val.trim().toLowerCase();
    } else if (ctrl.type === 'range' && typeof val === 'number' && Number.isFinite(val)) {
      rec[ctrl.key] = clamp(val, ctrl.min!, ctrl.max!);
    } else if (ctrl.type === 'boolean' && typeof val === 'boolean') {
      rec[ctrl.key] = val;
    }
  }
  for (const extraColor of ['incomingText', 'outgoingText'] as const) {
    if (isValidHexColor(src[extraColor])) out[extraColor] = (src[extraColor] as string).trim().toLowerCase();
  }
  if (typeof src.fontFamily === 'string' && src.fontFamily.trim().length > 0 && src.fontFamily.length <= 220) {
    out.fontFamily = src.fontFamily.trim();
  }
  return out;
}

export function sanitizeMediaSurface(raw: unknown, fallback: MediaSurfaceConfig = DEFAULT_MEDIA_SURFACE): MediaSurfaceConfig {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const mode = src.mode === 'image' || src.mode === 'video' || src.mode === 'slideshow' || src.mode === 'none'
    ? src.mode
    : fallback.mode;
  const slides = Array.isArray(src.slides)
    ? src.slides.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 128).slice(0, 500)
    : [...fallback.slides];
  return {
    mode,
    mediaId: typeof src.mediaId === 'string' ? src.mediaId : fallback.mediaId,
    videoId: typeof src.videoId === 'string' ? src.videoId : fallback.videoId,
    posterId: typeof src.posterId === 'string' ? src.posterId : fallback.posterId,
    slides,
    intervalSec: typeof src.intervalSec === 'number' ? clamp(src.intervalSec, 2, 3600) : fallback.intervalSec,
    transitionMs: typeof src.transitionMs === 'number' ? clamp(src.transitionMs, 0, 4000) : fallback.transitionMs,
    shuffle: typeof src.shuffle === 'boolean' ? src.shuffle : fallback.shuffle,
    fit: src.fit === 'cover' || src.fit === 'auto-trim' ? src.fit : fallback.fit,
    zoom: typeof src.zoom === 'number' ? clamp(src.zoom, 100, 200) : fallback.zoom,
    blurOverscan: typeof src.blurOverscan === 'boolean' ? src.blurOverscan : fallback.blurOverscan,
    pauseWhenHidden: typeof src.pauseWhenHidden === 'boolean' ? src.pauseWhenHidden : fallback.pauseWhenHidden,
    dim: typeof src.dim === 'number' ? clamp(src.dim, 0, 0.85) : fallback.dim,
    blur: typeof src.blur === 'number' ? clamp(src.blur, 0, 24) : fallback.blur,
  };
}

export function sanitizeState(raw: unknown): StudioState {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pack: StylePackId = typeof src.pack === 'string' && src.pack in STYLE_PACKS
    ? (src.pack as StylePackId)
    : DEFAULT_STATE.pack;

  const fxRaw = (src.fx && typeof src.fx === 'object' ? src.fx : {}) as Record<string, unknown>;
  const fxMode = ALL_FX_MODES.includes(fxRaw.mode as FxMode) ? (fxRaw.mode as FxMode) : DEFAULT_STATE.fx.mode;
  const sidebarMode = fxRaw.sidebarMode === 'auto' || ALL_FX_MODES.includes(fxRaw.sidebarMode as FxMode)
    ? (fxRaw.sidebarMode as 'auto' | FxMode)
    : DEFAULT_STATE.fx.sidebarMode;

  const audioRaw = (src.audio && typeof src.audio === 'object' ? src.audio : {}) as Record<string, unknown>;
  const soundMode: SoundMode = audioRaw.mode === 'rain' || audioRaw.mode === 'fireplace' || audioRaw.mode === 'wind' || audioRaw.mode === 'off'
    ? audioRaw.mode
    : 'off';

  const scenesRaw = (src.scenes && typeof src.scenes === 'object' ? src.scenes : {}) as Record<string, unknown>;
  const activeScene: SceneId = ['manual', 'morning', 'day', 'sunset', 'night'].includes(scenesRaw.activeScene as string)
    ? (scenesRaw.activeScene as SceneId)
    : 'manual';
  const weatherSync: WeatherSync = ['none', 'live', 'clear', 'rain', 'snow', 'spring', 'autumn'].includes(scenesRaw.weatherSync as string)
    ? (scenesRaw.weatherSync as WeatherSync)
    : 'none';

  const uxRaw = (src.ux && typeof src.ux === 'object' ? src.ux : {}) as Record<string, unknown>;
  const chamRaw = (src.chameleon && typeof src.chameleon === 'object' ? src.chameleon : {}) as Record<string, unknown>;
  const mediaRaw = (src.media && typeof src.media === 'object' ? src.media : {}) as Record<string, unknown>;

  const rules: ChatRule[] = Array.isArray(src.rules)
    ? src.rules
        .filter((r): r is Record<string, unknown> => !!r && typeof r === 'object')
        .slice(0, 100)
        .map((r, i) => ({
          id: typeof r.id === 'string' && r.id ? r.id : `rule-${i}`,
          name: typeof r.name === 'string' ? r.name.slice(0, 80) : `Rule ${i + 1}`,
          enabled: typeof r.enabled === 'boolean' ? r.enabled : true,
          matchType: (['groups', 'favorites', 'regex', 'contains'].includes(r.matchType as string)
            ? r.matchType
            : 'contains') as RuleMatchType,
          pattern: typeof r.pattern === 'string' ? r.pattern.slice(0, 200) : '',
          priority: typeof r.priority === 'number' ? clamp(r.priority, 0, 999) : 10,
          tokens: r.tokens && typeof r.tokens === 'object' ? (r.tokens as Partial<ThemeTokens>) : undefined,
          fxMode: r.fxMode === 'inherit' || ALL_FX_MODES.includes(r.fxMode as FxMode) ? (r.fxMode as 'inherit' | FxMode) : 'inherit',
          media: r.media && typeof r.media === 'object' ? (r.media as Partial<MediaSurfaceConfig>) : undefined,
        }))
    : [];

  const chats: Record<string, ChatOverride> = {};
  if (src.chats && typeof src.chats === 'object') {
    for (const [k, v] of Object.entries(src.chats as Record<string, unknown>)) {
      if (!v || typeof v !== 'object' || k.length > 256) continue;
      const ov = v as Record<string, unknown>;
      chats[k] = {
        label: typeof ov.label === 'string' ? ov.label.slice(0, 120) : undefined,
        tokens: ov.tokens && typeof ov.tokens === 'object' ? (ov.tokens as Partial<ThemeTokens>) : undefined,
        media: ov.media && typeof ov.media === 'object' ? (ov.media as Partial<MediaSurfaceConfig>) : undefined,
        fxMode: ov.fxMode === 'inherit' || ALL_FX_MODES.includes(ov.fxMode as FxMode) ? (ov.fxMode as 'inherit' | FxMode) : 'inherit',
        updatedAt: typeof ov.updatedAt === 'number' ? ov.updatedAt : Date.now(),
      };
    }
  }

  const selectorOverrides: Record<string, string> = {};
  if (src.selectorOverrides && typeof src.selectorOverrides === 'object') {
    for (const [k, v] of Object.entries(src.selectorOverrides as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim() && v.length <= 240) {
        selectorOverrides[k] = v.trim();
      }
    }
  }

  return {
    version: 2,
    enabled: typeof src.enabled === 'boolean' ? src.enabled : true,
    pack,
    tokens: sanitizeTokens(src.tokens, DEFAULT_TOKENS),
    chameleon: {
      enabled: typeof chamRaw.enabled === 'boolean' ? chamRaw.enabled : false,
      strength: typeof chamRaw.strength === 'number' ? clamp(chamRaw.strength, 0, 1) : 0.72,
      source: chamRaw.source === 'sidebar' ? 'sidebar' : 'chat',
      tintFx: typeof chamRaw.tintFx === 'boolean' ? chamRaw.tintFx : true,
    },
    media: {
      chat: sanitizeMediaSurface(mediaRaw.chat),
      sidebar: sanitizeMediaSurface(mediaRaw.sidebar),
    },
    fx: {
      mode: fxMode,
      sidebarMode,
      density: typeof fxRaw.density === 'number' ? clamp(fxRaw.density, 0.2, 2.0) : 1.0,
      speed: typeof fxRaw.speed === 'number' ? clamp(fxRaw.speed, 0.3, 2.2) : 1.0,
      fpsCap: typeof fxRaw.fpsCap === 'number' ? clamp(fxRaw.fpsCap, 15, 60) : 60,
      capAccumulation: typeof fxRaw.capAccumulation === 'number' ? clamp(fxRaw.capAccumulation, 0, 1) : 0.75,
      dripChance: typeof fxRaw.dripChance === 'number' ? clamp(fxRaw.dripChance, 0, 1) : 0.35,
      composeAtmosphere: typeof fxRaw.composeAtmosphere === 'boolean' ? fxRaw.composeAtmosphere : true,
      keywordBursts: typeof fxRaw.keywordBursts === 'boolean' ? fxRaw.keywordBursts : true,
      enterPulse: typeof fxRaw.enterPulse === 'boolean' ? fxRaw.enterPulse : true,
      typingWave: typeof fxRaw.typingWave === 'boolean' ? fxRaw.typingWave : true,
      chatEnterAnim: typeof fxRaw.chatEnterAnim === 'boolean' ? fxRaw.chatEnterAnim : true,
      preferWorker: typeof fxRaw.preferWorker === 'boolean' ? fxRaw.preferWorker : true,
      autoMatchWallpaper: typeof fxRaw.autoMatchWallpaper === 'boolean' ? fxRaw.autoMatchWallpaper : false,
      autoRotateMinutes: typeof fxRaw.autoRotateMinutes === 'number' ? clamp(fxRaw.autoRotateMinutes, 0, 120) : 0,
    },
    audio: {
      mode: soundMode,
      volume: typeof audioRaw.volume === 'number' ? clamp(audioRaw.volume, 0, 1) : 0.35,
      autoDuck: typeof audioRaw.autoDuck === 'boolean' ? audioRaw.autoDuck : true,
    },
    scenes: {
      activeScene,
      autoTimeOfDay: typeof scenesRaw.autoTimeOfDay === 'boolean' ? scenesRaw.autoTimeOfDay : false,
      weatherSync,
      favorites: Array.isArray(scenesRaw.favorites)
        ? (scenesRaw.favorites.filter((s): s is SceneId => ['morning', 'day', 'sunset', 'night'].includes(s as string)).slice(0, 4))
        : ['morning', 'day', 'sunset', 'night'],
    },
    ux: {
      focusMode: typeof uxRaw.focusMode === 'boolean' ? uxRaw.focusMode : false,
      privacyBlur: typeof uxRaw.privacyBlur === 'boolean' ? uxRaw.privacyBlur : false,
      splashEnabled: typeof uxRaw.splashEnabled === 'boolean' ? uxRaw.splashEnabled : true,
      splashStyle: uxRaw.splashStyle === 'minimal' || uxRaw.splashStyle === 'off' || uxRaw.splashStyle === 'aurora'
        ? uxRaw.splashStyle
        : 'aurora',
      showUnreadGlow: typeof uxRaw.showUnreadGlow === 'boolean' ? uxRaw.showUnreadGlow : true,
    },
    rules,
    chats,
    selectorOverrides,
    updatedAt: typeof src.updatedAt === 'number' ? src.updatedAt : Date.now(),
  };
}

export function collectReferencedMediaIds(state: StudioState): Set<string> {
  const refs = new Set<string>();
  const addSurf = (s?: Partial<MediaSurfaceConfig>) => {
    if (!s) return;
    if (s.mediaId) refs.add(s.mediaId);
    if (s.videoId) refs.add(s.videoId);
    if (s.posterId) refs.add(s.posterId);
    if (Array.isArray(s.slides)) {
      for (const id of s.slides) if (id) refs.add(id);
    }
  };
  addSurf(state.media.chat);
  addSurf(state.media.sidebar);
  for (const r of state.rules) addSurf(r.media);
  for (const c of Object.values(state.chats)) addSurf(c.media);
  return refs;
}

export function makeId(prefix = 'm'): string {
  const rnd = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now().toString(36)}_${rnd}`;
}
