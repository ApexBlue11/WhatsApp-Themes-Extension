import { FxMode, SceneId, ThemeTokens, WeatherSync } from '../schema/tokens';

export interface ScenePreset {
  id: Exclude<SceneId, 'manual'>;
  name: string;
  hours: string;
  accent: string;
  tokens: Partial<ThemeTokens>;
  defaultFx: FxMode;
}

export const SCENE_PRESETS: Record<Exclude<SceneId, 'manual'>, ScenePreset> = {
  morning: {
    id: 'morning',
    name: 'Morning',
    hours: '05:00–10:00',
    accent: '#fbbf24',
    defaultFx: 'bokeh',
    tokens: {
      accent: '#fbbf24',
      incomingBg: '#1c2430',
      incomingAlpha: 0.62,
      outgoingBg: '#2e2a1e',
      outgoingAlpha: 0.66,
      navBg: '#151c28',
      headerBg: '#151c28',
      sidebarBg: '#141b26',
      composeBg: '#1a222f',
      cardBg: '#232c3b',
    },
  },
  day: {
    id: 'day',
    name: 'Daylight',
    hours: '10:00–17:00',
    accent: '#38bdf8',
    defaultFx: 'off',
    tokens: {
      accent: '#38bdf8',
      incomingBg: '#13202d',
      incomingAlpha: 0.66,
      outgoingBg: '#0f3649',
      outgoingAlpha: 0.70,
      navBg: '#0c1824',
      headerBg: '#0c1824',
      sidebarBg: '#0c1824',
      composeBg: '#10202e',
      cardBg: '#182b3d',
    },
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    hours: '17:00–20:00',
    accent: '#fb7185',
    defaultFx: 'fireflies',
    tokens: {
      accent: '#fb7185',
      incomingBg: '#211420',
      incomingAlpha: 0.62,
      outgoingBg: '#3e1d2c',
      outgoingAlpha: 0.68,
      navBg: '#180f18',
      headerBg: '#180f18',
      sidebarBg: '#160d16',
      composeBg: '#211320',
      cardBg: '#2d1828',
    },
  },
  night: {
    id: 'night',
    name: 'Night',
    hours: '20:00–05:00',
    accent: '#38d9a9',
    defaultFx: 'aurora',
    tokens: {
      accent: '#38d9a9',
      incomingBg: '#0d1422',
      incomingAlpha: 0.62,
      outgoingBg: '#0d3138',
      outgoingAlpha: 0.66,
      navBg: '#070b14',
      headerBg: '#070b14',
      sidebarBg: '#070b14',
      composeBg: '#0a101d',
      cardBg: '#101829',
    },
  },
};

export function resolveTimeOfDayScene(hour = new Date().getHours()): Exclude<SceneId, 'manual'> {
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'night';
}

let liveWeatherFx: FxMode | null = null;

// WMO weather code -> WA Studio FX mode (used by optional Open-Meteo local weather sync)
export function mapWmoCodeToFx(code: number, month = new Date().getMonth()): FxMode {
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 45 && code <= 48) return 'rain-glass';
  if (month >= 2 && month <= 4) return 'sakura';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'bokeh';
}

export function setLiveWeatherFx(fx: FxMode | null): void {
  liveWeatherFx = fx;
}

export async function fetchLocalWeatherFx(lat?: number, lon?: number): Promise<{ ok: boolean; fx?: FxMode; code?: number; error?: string }> {
  try {
    let la = lat;
    let lo = lon;
    if (la === undefined || lo === undefined) {
      if (!navigator.geolocation) return { ok: false, error: 'Geolocation unavailable' };
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 6000 }),
      );
      la = pos.coords.latitude;
      lo = pos.coords.longitude;
    }
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&current=weather_code`;
    const res = await fetch(url);
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = (await res.json()) as { current?: { weather_code?: number } };
    const code = Number(data?.current?.weather_code ?? 0);
    const fx = mapWmoCodeToFx(code);
    liveWeatherFx = fx;
    return { ok: true, fx, code };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export function resolveWeatherFx(sync: WeatherSync): FxMode | null {
  switch (sync) {
    case 'live': return liveWeatherFx;
    case 'rain': return 'rain';
    case 'snow': return 'snow';
    case 'spring': return 'sakura';
    case 'autumn': return 'autumn';
    case 'clear': return 'bokeh';
    default: return null;
  }
}
