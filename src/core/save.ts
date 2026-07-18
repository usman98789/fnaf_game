import { defaultSave, type MetaData, type SaveData } from './types';

const SAVE_KEY = 'stay_save_v1';
const META_KEY = 'stay_meta_v1';

// Checkpoint fairness clamp (plan 4.9): no save can be near-unwinnable.
export function clampCheckpoint(s: SaveData): SaveData {
  return { ...s, J: Math.min(s.J, 60), D: Math.max(s.D, 50) };
}

export function serialize(s: SaveData): string {
  return JSON.stringify(s);
}

export function deserialize(raw: string): SaveData {
  const d = defaultSave();
  try {
    const p = JSON.parse(raw) as Partial<SaveData>;
    return {
      night: typeof p.night === 'number' ? p.night : d.night,
      phase: typeof p.phase === 'number' ? p.phase : d.phase,
      D: typeof p.D === 'number' ? p.D : d.D,
      J: typeof p.J === 'number' ? p.J : d.J,
      polaroids: Array.isArray(p.polaroids) ? p.polaroids.filter((x) => typeof x === 'string') : [],
      stayHuntUsed: !!p.stayHuntUsed,
      unlockedStay: !!p.unlockedStay,
      persistentProps:
        p.persistentProps && typeof p.persistentProps === 'object'
          ? (p.persistentProps as Record<string, string>)
          : {},
    };
  } catch {
    return d;
  }
}

export function writeSave(s: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, serialize(clampCheckpoint(s)));
  } catch {
    /* storage unavailable — play session-only */
  }
}

export function readSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? deserialize(raw) : null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* noop */
  }
}

export function readMeta(): MetaData {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<MetaData>;
      return {
        creditsSeen: !!p.creditsSeen,
        polaroidsAll: Array.isArray(p.polaroidsAll) ? p.polaroidsAll : [],
      };
    }
  } catch {
    /* fallthrough */
  }
  return { creditsSeen: false, polaroidsAll: [] };
}

export function writeMeta(m: MetaData): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(m));
  } catch {
    /* noop */
  }
}
