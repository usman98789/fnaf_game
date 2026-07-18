import { describe, expect, it } from 'vitest';
import { clampCheckpoint, deserialize, serialize } from '../src/core/save';
import { defaultSave } from '../src/core/types';

describe('save round-trip (plan 4.9 — every payload field)', () => {
  it('round-trips a full save', () => {
    const s = defaultSave();
    s.night = 4;
    s.phase = 2;
    s.D = 55;
    s.J = 42;
    s.polaroids = ['p1', 'p5', 'p8'];
    s.stayHuntUsed = true;
    s.unlockedStay = true;
    s.persistentProps = { photo_down_2: '1' };
    const rt = deserialize(serialize(s));
    expect(rt).toEqual(s);
  });
  it('survives corrupt JSON with defaults', () => {
    expect(deserialize('{"night": "zebra"')).toEqual(defaultSave());
    expect(deserialize('null').night).toBe(0);
  });
  it('filters non-string polaroids', () => {
    const rt = deserialize('{"polaroids": ["p1", 42, null, "p2"]}');
    expect(rt.polaroids).toEqual(['p1', 'p2']);
  });
});

describe('checkpoint fairness clamp (plan 4.9)', () => {
  it('clamps J<=60 and D>=50 so no save is near-unwinnable', () => {
    const s = { ...defaultSave(), J: 95, D: 10 };
    const c = clampCheckpoint(s);
    expect(c.J).toBe(60);
    expect(c.D).toBe(50);
  });
  it('leaves healthy meters alone', () => {
    const s = { ...defaultSave(), J: 20, D: 80 };
    const c = clampCheckpoint(s);
    expect(c.J).toBe(20);
    expect(c.D).toBe(80);
  });
});
