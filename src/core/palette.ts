import { FxMode, ThemeTokens, clamp } from '../schema/tokens';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ExtractedPalette {
  dominant: string;
  accent: string;
  surface: string;
  secondary: string;
  brightness: number; // 0..1
  hue: number; // 0..360
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16) || 0,
      g: parseInt(clean[1] + clean[1], 16) || 0,
      b: parseInt(clean[2] + clean[2], 16) || 0,
    };
  }
  return {
    r: parseInt(clean.slice(0, 2), 16) || 0,
    g: parseInt(clean.slice(2, 4), 16) || 0,
    b: parseInt(clean.slice(4, 6), 16) || 0,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const h = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function mixHex(a: string, b: string, t: number): string {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  const k = clamp(t, 0, 1);
  return rgbToHex({
    r: ra.r + (rb.r - ra.r) * k,
    g: ra.g + (rb.g - ra.g) * k,
    b: ra.b + (rb.b - ra.b) * k,
  });
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

export function rgbToHsl({ r, g, b }: RGB): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      default:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }
  return { h: h * 360, s, l };
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 1);
  const ln = clamp(l, 0, 1);
  if (sn === 0) {
    const v = ln * 255;
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return {
    r: hue2rgb(hn + 1 / 3) * 255,
    g: hue2rgb(hn) * 255,
    b: hue2rgb(hn - 1 / 3) * 255,
  };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

export function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export function ensureReadableText(preferredText: string, bgHex: string, minRatio = 4.5): string {
  if (contrastRatio(preferredText, bgHex) >= minRatio) return preferredText;
  const whiteRatio = contrastRatio('#f8fafc', bgHex);
  const darkRatio = contrastRatio('#0b1018', bgHex);
  if (whiteRatio >= darkRatio && whiteRatio >= minRatio) return '#f8fafc';
  if (darkRatio >= minRatio) return '#0b1018';
  return whiteRatio >= darkRatio ? '#ffffff' : '#000000';
}

export function extractPaletteFromSource(
  source: CanvasImageSource,
  width: number,
  height: number,
): ExtractedPalette | null {
  try {
    const sampleSize = 48;
    const canvas = document.createElement('canvas');
    canvas.width = sampleSize;
    canvas.height = sampleSize;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, Math.max(1, width), Math.max(1, height), 0, 0, sampleSize, sampleSize);
    const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

    // 12-bucket hue histogram + average luminance
    const buckets = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0, sat: 0 }));
    let avgR = 0, avgG = 0, avgB = 0, lumSum = 0, count = 0;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 180) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      avgR += r; avgG += g; avgB += b;
      const hsl = rgbToHsl({ r, g, b });
      lumSum += hsl.l;
      count++;
      const bi = Math.floor(((hsl.h % 360) + 360) % 360 / 30) % 12;
      const weight = 0.2 + hsl.s * 2.4 * (1 - Math.abs(hsl.l - 0.5) * 1.1);
      buckets[bi].w += Math.max(0.05, weight);
      buckets[bi].r += r * Math.max(0.05, weight);
      buckets[bi].g += g * Math.max(0.05, weight);
      buckets[bi].b += b * Math.max(0.05, weight);
      buckets[bi].sat += hsl.s * Math.max(0.05, weight);
    }
    if (count === 0) return null;

    const sorted = buckets
      .map((bk, idx) => ({ ...bk, idx }))
      .filter((bk) => bk.w > 0)
      .sort((a, b) => b.w - a.w);

    const top = sorted[0];
    const domRgb: RGB = { r: top.r / top.w, g: top.g / top.w, b: top.b / top.w };
    const domHsl = rgbToHsl(domRgb);

    // Vibrant accent from dominant hue
    const accentRgb = hslToRgb(domHsl.h, clamp(Math.max(domHsl.s, 0.58), 0.48, 0.88), 0.60);
    // Deep harmonious glass surface
    const surfaceRgb = hslToRgb(domHsl.h, clamp(domHsl.s * 0.45, 0.16, 0.42), 0.10);
    // Secondary bucket far enough in hue
    const alt = sorted.find((b) => Math.abs(b.idx - top.idx) >= 2 && Math.abs(b.idx - top.idx) <= 10) || top;
    const altRgb = hslToRgb(rgbToHsl({ r: alt.r / alt.w, g: alt.g / alt.w, b: alt.b / alt.w }).h, clamp(Math.max(domHsl.s * 0.5, 0.30), 0.25, 0.62), 0.22);

    return {
      dominant: rgbToHex(domRgb),
      accent: rgbToHex(accentRgb),
      surface: rgbToHex(surfaceRgb),
      secondary: rgbToHex(altRgb),
      brightness: lumSum / count,
      hue: Math.round(domHsl.h),
    };
  } catch {
    return null;
  }
}

export function applyChameleonPalette(
  tokens: ThemeTokens,
  palette: ExtractedPalette,
  strength: number,
): ThemeTokens {
  const k = clamp(strength, 0, 1);
  if (k <= 0.01) return tokens;
  const incomingBg = mixHex(tokens.incomingBg, palette.surface, k * 0.85);
  const outgoingBg = mixHex(tokens.outgoingBg, palette.secondary, k * 0.9);
  const accent = mixHex(tokens.accent, palette.accent, k * 0.92);
  return {
    ...tokens,
    accent,
    incomingBg,
    outgoingBg,
    navBg: mixHex(tokens.navBg, palette.surface, k * 0.8),
    headerBg: mixHex(tokens.headerBg, palette.surface, k * 0.8),
    sidebarBg: mixHex(tokens.sidebarBg, palette.surface, k * 0.78),
    composeBg: mixHex(tokens.composeBg, palette.surface, k * 0.82),
    cardBg: mixHex(tokens.cardBg, palette.secondary, k * 0.55),
    incomingText: tokens.wcagAutoContrast ? ensureReadableText(tokens.incomingText, incomingBg) : tokens.incomingText,
    outgoingText: tokens.wcagAutoContrast ? ensureReadableText(tokens.outgoingText, outgoingBg) : tokens.outgoingText,
  };
}

// Suggests compatible weather FX moods ordered by best visual match to the active wallpaper palette
export function getCompatibleFxForPalette(palette: ExtractedPalette | null): FxMode[] {
  if (!palette) return ['aurora', 'snow', 'rain-glass', 'fireflies', 'sakura', 'autumn', 'bokeh', 'rain'];
  const { hue, brightness } = palette;
  const domHsl = rgbToHsl(hexToRgb(palette.dominant));
  if (domHsl.s < 0.16) {
    return brightness >= 0.45 ? ['snow', 'rain-glass', 'bokeh'] : ['rain-glass', 'rain', 'aurora'];
  }
  if (hue >= 305 && hue <= 352) return ['sakura', 'bokeh', 'fireflies'];
  if (hue >= 12 && hue <= 48) return brightness < 0.62 ? ['autumn', 'fireflies', 'bokeh'] : ['bokeh', 'autumn', 'fireflies'];
  if (hue >= 38 && hue <= 62) return ['bokeh', 'fireflies', 'autumn'];
  if (hue >= 180 && hue <= 235) return brightness >= 0.50 ? ['snow', 'aurora', 'rain-glass'] : ['rain-glass', 'rain', 'aurora'];
  if (hue >= 235 && hue <= 305) return ['aurora', 'fireflies', 'rain-glass'];
  if (hue >= 75 && hue <= 180) return brightness < 0.45 ? ['fireflies', 'aurora', 'rain-glass'] : ['bokeh', 'fireflies', 'sakura'];
  return ['aurora', 'fireflies', 'bokeh'];
}

export function suggestFxForPalette(palette: ExtractedPalette | null): FxMode {
  return getCompatibleFxForPalette(palette)[0];
}
