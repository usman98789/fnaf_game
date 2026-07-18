import { describe, expect, it } from 'vitest';
import { segIntersectsAABB } from '../src/world/house';
import { circleHits } from '../src/player/controller';

describe('segment vs AABB (line of sight)', () => {
  const box = { x1: 4, z1: 4, x2: 6, z2: 6 };
  it('detects a crossing segment', () => {
    expect(segIntersectsAABB(0, 5, 10, 5, box)).toBe(true);
  });
  it('misses a segment that passes beside', () => {
    expect(segIntersectsAABB(0, 8, 10, 8, box)).toBe(false);
  });
  it('detects a segment ending inside', () => {
    expect(segIntersectsAABB(0, 0, 5, 5, box)).toBe(true);
  });
  it('misses a short segment before the box', () => {
    expect(segIntersectsAABB(0, 5, 2, 5, box)).toBe(false);
  });
});

describe('circle vs AABBs (player collision)', () => {
  const boxes = [{ x1: 0, z1: 0, x2: 1, z2: 10 }];
  it('hits when overlapping', () => {
    expect(circleHits(1.2, 5, 0.3, boxes)).toBe(true);
  });
  it('clear when away', () => {
    expect(circleHits(2, 5, 0.3, boxes)).toBe(false);
  });
});
