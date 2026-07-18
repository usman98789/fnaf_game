import * as THREE from 'three';
import type { G } from '../core/types';
import type { Interactable } from '../world/house';

// Nearest enabled interactable inside range + view cone; E taps or holds (radial fill).
export class Interactor {
  current: Interactable | null = null;
  holdT = 0;
  holding = false;

  update(g: G, dt: number): void {
    const p = g.player;
    if (p.inputLocked || p.hidden) {
      this.setCurrent(g, null);
      return;
    }
    const fwd = p.forward();
    const eye = new THREE.Vector3(p.pos.x, 1.6, p.pos.z);
    let best: Interactable | null = null;
    let bestScore = -Infinity;
    for (const i of g.world.interactables.values()) {
      if (!i.enabled) continue;
      const wp = new THREE.Vector3();
      i.obj.getWorldPosition(wp);
      const to = wp.clone().sub(eye);
      const dist = to.length();
      if (dist > i.distance) continue;
      const dot = to.normalize().dot(fwd);
      if (dot < 0.72) continue;
      const score = dot * 2 - dist * 0.3;
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    this.setCurrent(g, best);

    if (!best) {
      this.holdT = 0;
      this.holding = false;
      return;
    }
    if (best.hold > 0) {
      if (g.input.down('KeyE')) {
        this.holding = true;
        this.holdT += dt;
        g.ui.holdProgress(this.holdT / best.hold);
        if (this.holdT >= best.hold) {
          this.holdT = 0;
          this.holding = false;
          g.ui.holdProgress(-1);
          best.onDone(g);
        }
      } else {
        if (this.holding) g.ui.holdProgress(-1);
        this.holding = false;
        this.holdT = 0;
      }
    } else if (g.input.hit('KeyE')) {
      best.onDone(g);
    }
  }

  private setCurrent(g: G, i: Interactable | null): void {
    if (this.current !== i) {
      this.current = i;
      g.ui.prompt(i ? `[E] ${i.verb}` : '');
      if (!i) g.ui.holdProgress(-1);
    }
  }
}
