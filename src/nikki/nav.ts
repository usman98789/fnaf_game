import type { WaypointDef } from '../data/floorplan';

// A* over the hand-authored waypoint graph. `blocked` filters edges (locked doors).
export function astar(
  nodes: Map<string, WaypointDef>,
  start: string,
  goal: string,
  blocked?: (a: string, b: string) => boolean
): string[] {
  if (start === goal) return [start];
  const open = new Set<string>([start]);
  const came = new Map<string, string>();
  const gScore = new Map<string, number>([[start, 0]]);
  const h = (id: string): number => {
    const a = nodes.get(id)!;
    const b = nodes.get(goal)!;
    return Math.hypot(a.x - b.x, a.z - b.z);
  };
  const fScore = new Map<string, number>([[start, h(start)]]);

  while (open.size) {
    let cur = '';
    let best = Infinity;
    for (const id of open) {
      const f = fScore.get(id) ?? Infinity;
      if (f < best) {
        best = f;
        cur = id;
      }
    }
    if (cur === goal) {
      const path = [cur];
      while (came.has(cur)) {
        cur = came.get(cur)!;
        path.unshift(cur);
      }
      return path;
    }
    open.delete(cur);
    const node = nodes.get(cur);
    if (!node) break;
    for (const nb of node.edges) {
      if (!nodes.has(nb)) continue;
      if (blocked && blocked(cur, nb)) continue;
      const b = nodes.get(nb)!;
      const tentative = (gScore.get(cur) ?? Infinity) + Math.hypot(node.x - b.x, node.z - b.z);
      if (tentative < (gScore.get(nb) ?? Infinity)) {
        came.set(nb, cur);
        gScore.set(nb, tentative);
        fScore.set(nb, tentative + h(nb));
        open.add(nb);
      }
    }
  }
  return [];
}
