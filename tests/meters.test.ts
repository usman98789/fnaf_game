import { describe, expect, it } from 'vitest';
import { applyJ, decayD, decayJ, gainD } from '../src/systems/meters';

describe('J fairness caps (plan 4.3)', () => {
  it('never crosses 100 from below 70 in one event', () => {
    expect(applyJ(60, 45)).toBe(99);
    expect(applyJ(0, 500)).toBe(99);
    expect(applyJ(69.9, 45)).toBe(99);
  });
  it('can reach 100 from 70+', () => {
    expect(applyJ(70, 45)).toBe(100);
    expect(applyJ(99, 1)).toBe(100);
  });
  it('handles negative amounts as reductions', () => {
    expect(applyJ(50, -20)).toBe(30);
    expect(applyJ(10, -20)).toBe(0);
  });
});

describe('J decay gated on D (plan 4.3)', () => {
  it('decays only while D > 60', () => {
    expect(decayJ(50, 70, 10)).toBeCloseTo(48);
    expect(decayJ(50, 60, 10)).toBe(50);
    expect(decayJ(50, 30, 10)).toBe(50);
  });
  it('never goes below 0', () => {
    expect(decayJ(1, 100, 100)).toBe(0);
  });
});

describe('D decay and gain', () => {
  it('decays at the given rate and floors at 0', () => {
    expect(decayD(50, 0.5, 10)).toBe(45);
    expect(decayD(1, 0.5, 100)).toBe(0);
  });
  it('caps at 100', () => {
    expect(gainD(95, 25)).toBe(100);
  });
});
