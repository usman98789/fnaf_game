export interface Settings {
  sensitivity: number; // 0.5..2
  invertY: boolean;
  fov: number; // 70..90
  volMaster: number; // 0..1
  volMusic: number;
  volSfx: number;
  brightness: number; // 0.6..1.4
  subtitles: boolean;
  retroFilter: boolean;
  reducedGore: boolean;
  skipDistressing: boolean;
  screenShake: boolean;
  headBob: boolean;
  tensionIndicators: boolean;
}

const KEY = 'stay_settings_v1';

export function defaultSettings(): Settings {
  return {
    sensitivity: 1,
    invertY: false,
    fov: 78,
    volMaster: 0.9,
    volMusic: 0.8,
    volSfx: 1,
    brightness: 1,
    subtitles: true,
    retroFilter: true,
    reducedGore: false,
    skipDistressing: false,
    screenShake: true,
    headBob: true,
    tensionIndicators: false,
  };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaultSettings(), ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    /* fallthrough */
  }
  return defaultSettings();
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* noop */
  }
}
