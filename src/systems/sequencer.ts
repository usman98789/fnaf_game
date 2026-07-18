import type { G } from '../core/types';

// The setpiece engine (plan §4.11). All scripted content is data: a step list.
// Runs on sim time (pause-safe). Nikki is owned by scripts via nikki-steps; the
// director is suppressed while a script runs.

export type Step =
  | { t: 'wait'; s: number }
  | { t: 'do'; fn: (g: G) => void }
  | { t: 'until'; fn: (g: G) => boolean; timeout?: number }
  | { t: 'sub'; who: string; text: string; hold?: number }
  | { t: 'fade'; to: number; s: number }
  | { t: 'lock'; move?: boolean }
  | { t: 'unlock' }
  | { t: 'lookAt'; x: number; y: number; z: number; s: number }
  | { t: 'campath'; pts: [number, number, number][]; s: number; look?: [number, number, number] }
  | { t: 'closeup'; stage: number; s: number; tears?: boolean; smile?: number }
  | { t: 'checkpoint' }
  | { t: 'objective'; text: string };

export const S = {
  wait: (s: number): Step => ({ t: 'wait', s }),
  do: (fn: (g: G) => void): Step => ({ t: 'do', fn }),
  until: (fn: (g: G) => boolean, timeout?: number): Step => ({ t: 'until', fn, timeout }),
  sub: (who: string, text: string, hold?: number): Step => ({ t: 'sub', who, text, hold }),
  fade: (to: number, s: number): Step => ({ t: 'fade', to, s }),
  lock: (move = false): Step => ({ t: 'lock', move }),
  unlock: (): Step => ({ t: 'unlock' }),
  lookAt: (x: number, y: number, z: number, s: number): Step => ({ t: 'lookAt', x, y, z, s }),
  campath: (pts: [number, number, number][], s: number, look?: [number, number, number]): Step => ({
    t: 'campath',
    pts,
    s,
    look,
  }),
  closeup: (stage: number, s: number, tears = false, smile = 0.6): Step => ({ t: 'closeup', stage, s, tears, smile }),
  checkpoint: (): Step => ({ t: 'checkpoint' }),
  objective: (text: string): Step => ({ t: 'objective', text }),
};

interface Active {
  steps: Step[];
  idx: number;
  elapsed: number;
  onDone: (() => void) | null;
  // per-step scratch
  camFrom?: { yaw: number; pitch: number; px: number; py: number; pz: number };
}

export class Sequencer {
  private active: Active | null = null;

  get busy(): boolean {
    return this.active !== null;
  }

  run(steps: Step[], onDone?: () => void): void {
    this.active = { steps, idx: 0, elapsed: 0, onDone: onDone ?? null };
  }

  abort(): void {
    this.active = null;
  }

  update(g: G, dt: number): void {
    const a = this.active;
    if (!a) return;
    if (a.idx >= a.steps.length) {
      this.active = null;
      a.onDone?.();
      return;
    }
    const step = a.steps[a.idx];
    const advance = (): void => {
      a.idx++;
      a.elapsed = 0;
      a.camFrom = undefined;
    };
    switch (step.t) {
      case 'wait':
        a.elapsed += dt;
        if (a.elapsed >= step.s) advance();
        break;
      case 'do':
        step.fn(g);
        advance();
        break;
      case 'until':
        a.elapsed += dt;
        if (step.fn(g) || (step.timeout !== undefined && a.elapsed >= step.timeout)) advance();
        break;
      case 'sub': {
        if (a.elapsed === 0) g.ui.subtitle(step.who, step.text);
        a.elapsed += dt;
        const hold = step.hold ?? Math.max(1.6, step.text.length * 0.055);
        if (a.elapsed >= hold) {
          advance();
        }
        break;
      }
      case 'fade':
        if (a.elapsed === 0) g.ui.fadeTo(step.to, step.s);
        a.elapsed += dt;
        if (a.elapsed >= step.s) advance();
        break;
      case 'lock':
        g.player.inputLocked = true;
        if (step.move) g.player.moveLocked = true;
        advance();
        break;
      case 'unlock':
        g.player.inputLocked = false;
        g.player.moveLocked = false;
        advance();
        break;
      case 'lookAt': {
        if (!a.camFrom) {
          a.camFrom = { yaw: g.player.yaw, pitch: g.player.pitch, px: 0, py: 0, pz: 0 };
        }
        a.elapsed += dt;
        const k = Math.min(1, a.elapsed / step.s);
        const e = k * k * (3 - 2 * k);
        const dx = step.x - g.player.pos.x;
        const dz = step.z - g.player.pos.z;
        const targetYaw = Math.atan2(-dx, -dz);
        const dy = step.y - 1.7;
        const targetPitch = Math.atan2(dy, Math.hypot(dx, dz));
        g.player.yaw = lerpAngle(a.camFrom.yaw, targetYaw, e);
        g.player.pitch = a.camFrom.pitch + (targetPitch - a.camFrom.pitch) * e;
        if (k >= 1) advance();
        break;
      }
      case 'campath': {
        // Direct camera drive (finale): overrides the player transform.
        a.elapsed += dt;
        const k = Math.min(1, a.elapsed / step.s);
        const pts = step.pts;
        const seg = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1)));
        const lk = k * (pts.length - 1) - seg;
        const p0 = pts[seg];
        const p1 = pts[seg + 1];
        const x = p0[0] + (p1[0] - p0[0]) * lk;
        const y = p0[1] + (p1[1] - p0[1]) * lk;
        const z = p0[2] + (p1[2] - p0[2]) * lk;
        g.player.pos.set(x, 0, z);
        g.camera.position.set(x, y, z);
        if (step.look) {
          g.camera.lookAt(step.look[0], step.look[1], step.look[2]);
          // keep player yaw in sync so control handoff isn't jarring
          g.player.yaw = Math.atan2(-(step.look[0] - x), -(step.look[2] - z));
          g.player.pitch = 0;
        }
        if (k >= 1) advance();
        break;
      }
      case 'closeup':
        if (a.elapsed === 0) g.ui.closeupShow(step.stage, { tears: step.tears, smile: step.smile });
        a.elapsed += dt;
        if (a.elapsed >= step.s) {
          g.ui.closeupHide();
          advance();
        }
        break;
      case 'checkpoint':
        g.night.saveCheckpoint();
        advance();
        break;
      case 'objective':
        g.ui.objective(step.text);
        advance();
        break;
    }
  }
}

export function lerpAngle(a: number, b: number, t: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
