import { describe, expect, it } from 'vitest';
import { astar } from '../src/nikki/nav';
import { WAYPOINTS, type WaypointDef } from '../src/data/floorplan';

const nodes = new Map<string, WaypointDef>(WAYPOINTS.map((w) => [w.id, w]));

describe('A* over the house waypoint graph', () => {
  it('finds a path across the house', () => {
    const path = astar(nodes, 'kitchen_counter', 'bed_side');
    expect(path[0]).toBe('kitchen_counter');
    expect(path[path.length - 1]).toBe('bed_side');
    expect(path.length).toBeGreaterThan(3);
  });
  it('every waypoint is reachable from the living room', () => {
    for (const id of nodes.keys()) {
      const path = astar(nodes, 'living_c', id);
      expect(path.length, `living_c -> ${id}`).toBeGreaterThan(0);
    }
  });
  it('edges are symmetric enough for return paths', () => {
    for (const id of nodes.keys()) {
      const back = astar(nodes, id, 'living_c');
      expect(back.length, `${id} -> living_c`).toBeGreaterThan(0);
    }
  });
  it('respects blocked edges (locked doors)', () => {
    const blocked = (a: string, b: string): boolean =>
      (a === 'grandma_c' && b === 'hall_c') || (a === 'hall_c' && b === 'grandma_c');
    const path = astar(nodes, 'living_c', 'grandma_c', blocked);
    expect(path).toEqual([]);
  });
  it('trivial path is itself', () => {
    expect(astar(nodes, 'hall_c', 'hall_c')).toEqual(['hall_c']);
  });
});
