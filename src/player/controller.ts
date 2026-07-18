import * as THREE from 'three';
import type { Input } from '../core/input';
import type { World } from '../world/house';
import type { AudioEngine } from '../audio/engine';
import type { Settings } from '../core/settings';

// First-person controller (plan §4.1): walk 2.2, sprint 3.4, crouch 1.1 m/s,
// eye 1.7m, r=0.3m capsule vs 2D AABBs, no jump.
export class Player {
  pos = new THREE.Vector3(4.2, 0, 8.5);
  yaw = Math.PI; // facing north initially
  pitch = 0;
  crouched = false;
  hidden: string | null = null; // hiding spot id
  inputLocked = true;
  moveLocked = false;
  overlayLock = false; // phone/journal open: world runs, controls don't
  lastNoise = 0; // world-time of last noise event
  lastNoiseRadius = 0;
  bobPhase = 0;
  speedNow = 0;
  private stepAcc = 0;

  constructor(
    private input: Input,
    private world: World,
    private audio: AudioEngine,
    private settings: Settings,
    public camera: THREE.PerspectiveCamera
  ) {}

  teleport(x: number, z: number, yaw?: number): void {
    this.pos.set(x, 0, z);
    if (yaw !== undefined) this.yaw = yaw;
  }

  emitNoise(radius: number, sim: number): void {
    this.lastNoise = sim;
    this.lastNoiseRadius = radius;
  }

  update(dt: number, sim: number): void {
    // look
    if (!this.inputLocked && !this.overlayLock) {
      const { dx, dy } = this.input.consumeMouse();
      const s = 0.0022 * this.settings.sensitivity;
      this.yaw -= dx * s;
      this.pitch -= dy * s * (this.settings.invertY ? -1 : 1);
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch));
    } else {
      this.input.consumeMouse();
    }

    // move
    let vx = 0;
    let vz = 0;
    if (!this.inputLocked && !this.moveLocked && !this.overlayLock && !this.hidden) {
      const f = (this.input.down('KeyW') ? 1 : 0) - (this.input.down('KeyS') ? 1 : 0);
      const r = (this.input.down('KeyD') ? 1 : 0) - (this.input.down('KeyA') ? 1 : 0);
      if (this.input.hit('KeyC')) this.crouched = !this.crouched;
      const sprint = this.input.down('ShiftLeft') && f > 0 && !this.crouched;
      const speed = this.crouched ? 1.1 : sprint ? 3.4 : 2.2;
      if (f !== 0 || r !== 0) {
        const len = Math.hypot(f, r);
        const sin = Math.sin(this.yaw);
        const cos = Math.cos(this.yaw);
        // forward is -Z in camera space rotated by yaw
        vx = ((-sin * f) / len + (-cos * r) / len) * speed;
        vz = ((-cos * f) / len + (sin * r) / len) * speed;
        this.speedNow = speed;
        // footstep audio + noise events
        this.stepAcc += speed * dt;
        const stride = this.crouched ? 1.1 : sprint ? 1.9 : 1.5;
        if (this.stepAcc > stride) {
          this.stepAcc = 0;
          this.audio.footstep(sprint);
          this.emitNoise(this.crouched ? 1.2 : sprint ? 7 : 3, sim);
        }
        this.bobPhase += dt * speed * 3.4;
      } else {
        this.speedNow = 0;
      }
    } else {
      this.speedNow = 0;
    }

    // collide-and-slide vs AABBs, axis-separated
    const R = 0.3;
    const cols = this.world.activeColliders();
    let nx = this.pos.x + vx * dt;
    if (!circleHits(nx, this.pos.z, R, cols)) this.pos.x = nx;
    let nz = this.pos.z + vz * dt;
    if (!circleHits(this.pos.x, nz, R, cols)) this.pos.z = nz;
    // world bounds
    this.pos.x = Math.max(-2, Math.min(16, this.pos.x));
    this.pos.z = Math.max(-3.6, Math.min(15.5, this.pos.z));

    // camera
    const eye = this.crouched ? 1.15 : 1.7;
    const bob = this.settings.headBob && this.speedNow > 0 ? Math.sin(this.bobPhase) * 0.03 : 0;
    if (this.hidden) {
      const spot = this.world.hidingSpots.find((h) => h.id === this.hidden);
      if (spot) {
        this.camera.position.copy(spot.view);
        this.camera.rotation.set(0, Math.atan2(0, 1), 0);
        const dir = new THREE.Vector3(0, 1.4, spot.lookZ).sub(spot.view);
        this.camera.lookAt(spot.view.clone().add(dir));
        // allow small peeking
        if (!this.inputLocked) {
          const { dx } = this.input.consumeMouse();
          this.camera.rotation.y -= dx * 0.0006;
        }
        return;
      }
    }
    this.camera.position.set(this.pos.x, eye + bob, this.pos.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  forward(): THREE.Vector3 {
    return new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch));
  }
}

export function circleHits(x: number, z: number, r: number, boxes: { x1: number; z1: number; x2: number; z2: number }[]): boolean {
  for (const b of boxes) {
    const cx = Math.max(b.x1, Math.min(x, b.x2));
    const cz = Math.max(b.z1, Math.min(z, b.z2));
    if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return true;
  }
  return false;
}
