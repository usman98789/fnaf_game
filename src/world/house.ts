import * as THREE from 'three';
import { makeTextures, type TexKit } from './textures';
import {
  WALLS,
  DOORS,
  ROOMS,
  WINDOWS,
  WAYPOINTS,
  FURNITURE,
  NO_COLLIDE,
  WALL_H,
  type RoomDef,
  type WaypointDef,
} from '../data/floorplan';
import type { G } from '../core/types';

export interface AABB {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

export interface Door {
  id: string;
  group: THREE.Group;
  open: boolean;
  angle: number;
  targetAngle: number;
  locked: boolean;
  taped: boolean;
  lockable: boolean;
  lockedInside: boolean;
  x: number;
  z: number;
  dir: 'ns' | 'ew';
  width: number;
  collider: AABB;
}

export interface Interactable {
  id: string;
  obj: THREE.Object3D;
  verb: string;
  hold: number;
  enabled: boolean;
  distance: number;
  onDone: (g: G) => void;
}

export interface HidingSpot {
  id: string;
  enter: THREE.Vector3; // where the player stands to enter
  view: THREE.Vector3; // camera position while hidden
  lookZ: number;
}

const DOOR_EDGE: Record<string, string> = {
  'kitchen_c|hall_w': 'door_kitchen',
  'grandma_c|hall_c': 'door_grandma',
  'bath_c|hall_e': 'door_bath',
  'utility_c|hall_e2': 'door_utility',
  'closet_c|hall_w': 'door_closet',
  'bedroom_door|hall_e': 'door_bedroom',
};

export class World {
  scene: THREE.Scene;
  tex: TexKit;
  colliders: AABB[] = [];
  doors = new Map<string, Door>();
  interactables = new Map<string, Interactable>();
  roomLights = new Map<string, { light: THREE.PointLight; on: boolean; base: number }>();
  props = new Map<string, THREE.Object3D>();
  hidingSpots: HidingSpot[] = [];
  waypoints = new Map<string, WaypointDef>();
  ambient: THREE.AmbientLight;
  hemi: THREE.HemisphereLight;
  windowMats: THREE.MeshBasicMaterial[] = [];
  photoMeshes: THREE.Mesh[] = [];
  carGroup: THREE.Group;
  carLight: THREE.PointLight;
  daylight: 'day' | 'dusk' | 'night' = 'night';

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.tex = makeTextures();
    for (const w of WAYPOINTS) this.waypoints.set(w.id, w);

    scene.background = new THREE.Color('#05060a');
    scene.fog = new THREE.FogExp2('#05060a', 0.055);

    this.ambient = new THREE.AmbientLight('#404050', 0.5);
    scene.add(this.ambient);
    this.hemi = new THREE.HemisphereLight('#2a2c38', '#1a140e', 0.35);
    scene.add(this.hemi);

    this.buildFloorsAndCeiling();
    this.buildWalls();
    this.buildDoors();
    this.buildWindows();
    this.buildFurniture();
    this.buildLights();
    this.buildDecor();
    this.carGroup = this.buildCar();
    this.carLight = new THREE.PointLight('#cfd8ff', 0, 10);
    this.carLight.position.set(5.2, 1, 12.8);
    scene.add(this.carLight);

    this.hidingSpots = [
      { id: 'wardrobe', enter: new THREE.Vector3(8.6, 0, 7.3), view: new THREE.Vector3(8.5, 1.45, 6.55), lookZ: 9 },
      { id: 'closet', enter: new THREE.Vector3(1.6, 0, 5.1), view: new THREE.Vector3(0.45, 1.45, 5.1), lookZ: 5.1 },
    ];
  }

  // ---------- construction ----------

  private mat(t: THREE.Texture, rx: number, ry: number): THREE.MeshLambertMaterial {
    const tex = t.clone();
    tex.needsUpdate = true;
    tex.repeat.set(rx, ry);
    return new THREE.MeshLambertMaterial({ map: tex });
  }

  private buildFloorsAndCeiling(): void {
    for (const r of ROOMS) {
      if (r.id === 'backyard' || r.id === 'porch') continue;
      const g = new THREE.PlaneGeometry(r.x2 - r.x1, r.z2 - r.z1);
      const m = new THREE.Mesh(g, this.mat(this.tex[r.floor], (r.x2 - r.x1) / 2, (r.z2 - r.z1) / 2));
      m.rotation.x = -Math.PI / 2;
      m.position.set((r.x1 + r.x2) / 2, 0, (r.z1 + r.z2) / 2);
      this.scene.add(m);
    }
    // porch deck
    const porch = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), this.mat(this.tex.wood, 3, 1.5));
    porch.rotation.x = -Math.PI / 2;
    porch.position.set(4.5, 0.02, 11.1);
    this.scene.add(porch);
    // exterior ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshLambertMaterial({ color: '#101008' })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(7, -0.02, 5);
    this.scene.add(ground);
    // street
    const street = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), new THREE.MeshLambertMaterial({ color: '#15151a' }));
    street.rotation.x = -Math.PI / 2;
    street.position.set(7, -0.01, 14.5);
    this.scene.add(street);
    // ceiling over interior
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshLambertMaterial({ color: '#8a8272' }));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(7, WALL_H, 5);
    this.scene.add(ceil);
    // porch roof
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.4), new THREE.MeshLambertMaterial({ color: '#3a2f22' }));
    roof.rotation.x = Math.PI / 2;
    roof.position.set(4.5, WALL_H - 0.2, 11.2);
    this.scene.add(roof);
  }

  private buildWalls(): void {
    const t = 0.16;
    for (const w of WALLS) {
      const h = w.h ?? WALL_H;
      const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
      const geo = new THREE.BoxGeometry(len, h, t);
      const texKey = w.tex ?? 'wallpaper';
      const mesh = new THREE.Mesh(geo, this.mat(this.tex[texKey], len / 1.6, h / 1.6));
      mesh.position.set((w.x1 + w.x2) / 2, h / 2, (w.z1 + w.z2) / 2);
      mesh.rotation.y = Math.atan2(-(w.z2 - w.z1), w.x2 - w.x1);
      this.scene.add(mesh);
      const pad = t / 2;
      this.colliders.push({
        x1: Math.min(w.x1, w.x2) - pad,
        z1: Math.min(w.z1, w.z2) - pad,
        x2: Math.max(w.x1, w.x2) + pad,
        z2: Math.max(w.z1, w.z2) + pad,
      });
    }
  }

  private buildDoors(): void {
    for (const d of DOORS) {
      const group = new THREE.Group();
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(d.width, 2.15, 0.08),
        new THREE.MeshLambertMaterial({ color: '#5d442c' })
      );
      panel.position.set(d.width / 2, 2.15 / 2, 0);
      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 6, 6),
        new THREE.MeshLambertMaterial({ color: '#c8b878' })
      );
      knob.position.set(d.width - 0.12, 1.0, 0.07);
      group.add(panel, knob);
      // header above door
      const header = new THREE.Mesh(
        new THREE.BoxGeometry(d.width, WALL_H - 2.15, 0.16),
        new THREE.MeshLambertMaterial({ color: '#8a7a5c' })
      );
      if (d.dir === 'ew') {
        group.position.set(d.x - d.width / 2, 0, d.z);
        header.position.set(d.x, 2.15 + (WALL_H - 2.15) / 2, d.z);
      } else {
        group.position.set(d.x, 0, d.z - d.width / 2);
        group.rotation.y = -Math.PI / 2;
        header.position.set(d.x, 2.15 + (WALL_H - 2.15) / 2, d.z);
        header.rotation.y = Math.PI / 2;
      }
      this.scene.add(group, header);
      const collider: AABB =
        d.dir === 'ew'
          ? { x1: d.x - d.width / 2 - 0.05, z1: d.z - 0.09, x2: d.x + d.width / 2 + 0.05, z2: d.z + 0.09 }
          : { x1: d.x - 0.09, z1: d.z - d.width / 2 - 0.05, x2: d.x + 0.09, z2: d.z + d.width / 2 + 0.05 };
      const door: Door = {
        id: d.id,
        group,
        open: false,
        angle: 0,
        targetAngle: 0,
        locked: !!d.locked,
        taped: false,
        lockable: !!d.lockable,
        lockedInside: false,
        x: d.x,
        z: d.z,
        dir: d.dir,
        width: d.width,
        collider,
      };
      this.doors.set(d.id, door);
      this.register({
        id: d.id,
        obj: group,
        verb: 'OPEN',
        hold: 0,
        enabled: true,
        distance: 2.0,
        onDone: (g) => this.tryDoor(g, d.id),
      });
    }
  }

  private buildWindows(): void {
    for (const [x, y, z, w, h, ry] of WINDOWS) {
      const mat = new THREE.MeshBasicMaterial({ map: this.tex.night });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      this.scene.add(m);
      this.windowMats.push(mat);
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.15, h + 0.15, 0.06),
        new THREE.MeshLambertMaterial({ color: '#4a3a28' })
      );
      frame.position.set(x, y, z + (ry === 0 ? 0.02 : -0.02));
      this.scene.add(frame);
    }
  }

  private buildFurniture(): void {
    for (const [id, x, y, z, sx, sy, sz, color, rotY] of FURNITURE) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshLambertMaterial({ color }));
      m.position.set(x, y, z);
      if (rotY) m.rotation.y = rotY;
      m.name = id;
      this.scene.add(m);
      this.props.set(id, m);
      if (!NO_COLLIDE.has(id) && !rotY) {
        this.colliders.push({ x1: x - sx / 2, z1: z - sz / 2, x2: x + sx / 2, z2: z + sz / 2 });
      }
    }
  }

  private buildLights(): void {
    for (const r of ROOMS) {
      if (r.id === 'backyard') continue;
      const light = new THREE.PointLight('#e8b56b', 0, 8, 1.4);
      light.position.set(r.light[0], r.light[1], r.light[2]);
      this.scene.add(light);
      this.roomLights.set(r.id, { light, on: false, base: r.id === 'hallway' ? 1.0 : 1.4 });
      // switch prop near the room's light (not for porch/closet)
      if (r.id !== 'porch' && r.id !== 'closet') {
        const sw = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.14, 0.05),
          new THREE.MeshLambertMaterial({ color: '#cfc4b0' })
        );
        this.placeSwitch(r, sw);
        this.scene.add(sw);
        this.register({
          id: `switch_${r.id}`,
          obj: sw,
          verb: 'LIGHTS',
          hold: 0,
          enabled: true,
          distance: 1.8,
          onDone: (g) => {
            this.setRoomLight(r.id, !this.roomLights.get(r.id)!.on);
            g.audio.drawer();
          },
        });
      }
    }
  }

  private placeSwitch(r: RoomDef, sw: THREE.Mesh): void {
    // stick switches near each room's hallway-side wall
    const positions: Record<string, [number, number, number]> = {
      kitchen: [3.6, 1.3, 3.93],
      grandma: [6.3, 1.3, 3.93],
      bath: [9.9, 1.3, 3.93],
      utility: [12.6, 1.3, 3.93],
      hallway: [7.5, 1.3, 6.07],
      living: [4.9, 1.3, 6.07],
      bedroom: [10.6, 1.3, 6.07],
    };
    const p = positions[r.id] ?? [r.light[0], 1.3, r.light[2]];
    sw.position.set(p[0], p[1], p[2]);
  }

  private buildDecor(): void {
    // hallway family photos (swappable in N5)
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.52),
        new THREE.MeshLambertMaterial({ map: this.tex.photo(i + 1, false) })
      );
      m.position.set(2.5 + i * 2.6, 1.6, 4.09);
      this.scene.add(m);
      this.photoMeshes.push(m);
    }
    // kitchen calendar
    const cal = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.5),
      new THREE.MeshLambertMaterial({ map: this.tex.calendar })
    );
    cal.position.set(3.2, 1.55, 0.1);
    this.scene.add(cal);
    // grave cross
    const cross = new THREE.Group();
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), new THREE.MeshLambertMaterial({ color: '#7a6a52' }));
    v.position.y = 0.25;
    const hbar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.06), new THREE.MeshLambertMaterial({ color: '#7a6a52' }));
    hbar.position.y = 0.36;
    cross.add(v, hbar);
    cross.position.set(3, 0, -1.9);
    cross.visible = false;
    this.scene.add(cross);
    this.props.set('grave_cross', cross);

    // tape X on the front door (hidden by default)
    const tape = new THREE.Group();
    for (const rot of [0.6, -0.6, 0.2, -0.2]) {
      const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(1.3, 0.09),
        new THREE.MeshLambertMaterial({ color: '#6a6a5a' })
      );
      strip.rotation.z = rot;
      strip.position.set(0, 1.1 + rot * 0.3, 0.06);
      tape.add(strip);
    }
    const front = this.doors.get('door_front')!;
    tape.position.set(front.width / 2, 0, 0);
    tape.visible = false;
    front.group.add(tape);
    this.props.set('tape_front', tape);

    // carpet stain (door-statue aftermath)
    const stain = new THREE.Mesh(
      new THREE.CircleGeometry(0.4, 12),
      new THREE.MeshLambertMaterial({ color: '#3d3524', transparent: true, opacity: 0.85 })
    );
    stain.rotation.x = -Math.PI / 2;
    stain.position.set(4.2, 0.012, 8.9);
    stain.visible = false;
    this.scene.add(stain);
    this.props.set('stain_carpet', stain);

    // Sandy memorial: candles around the cat bowl
    const memorial = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const c = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.035, 0.12, 6),
        new THREE.MeshLambertMaterial({ color: '#d8ccae', emissive: '#8a5a20', emissiveIntensity: 0.7 })
      );
      c.position.set(0.5 + Math.cos(a) * 0.5, 0.06, 2.6 + Math.sin(a) * 0.5);
      memorial.add(c);
    }
    const mlight = new THREE.PointLight('#e8a050', 0.9, 3);
    mlight.position.set(0.5, 0.5, 2.6);
    memorial.add(mlight);
    memorial.visible = false;
    this.scene.add(memorial);
    this.props.set('memorial', memorial);

    // the altar (N5): seated silhouette in the armchair + candles
    const altar = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.0, 8), new THREE.MeshLambertMaterial({ color: '#1a1216' }));
    body.position.set(0.8, 0.95, 6.9);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshLambertMaterial({ color: '#2a2024' }));
    head.position.set(0.8, 1.6, 6.9);
    const hair = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 8), new THREE.MeshLambertMaterial({ color: '#151015' }));
    hair.position.set(0.8, 1.5, 6.98);
    altar.add(body, head, hair);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const c = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.035, 0.14, 6),
        new THREE.MeshLambertMaterial({ color: '#d8ccae', emissive: '#a04828', emissiveIntensity: 0.8 })
      );
      c.position.set(0.8 + Math.cos(a) * 0.85, 0.07, 6.9 + Math.sin(a) * 0.85);
      altar.add(c);
    }
    const alight = new THREE.PointLight('#d06838', 1.1, 4.5);
    alight.position.set(0.8, 1.0, 6.9);
    altar.add(alight);
    altar.visible = false;
    this.scene.add(altar);
    this.props.set('altar', altar);

    // willow box prop factory locations
    this.props.set('willow_porch', this.smallBox(5.9, 0.66, 10.6, '#c8b090', false));
    this.props.set('willow_spare1', this.smallBox(8.4, 1.06, 1.0, '#c8b090', false));
    this.props.set('willow_spare2', this.smallBox(8.2, 1.06, 1.15, '#c8b090', false));
    this.props.set('lunchbox', this.smallBox(2.0, 0.98, 0.4, '#8a3a3a', false));
    this.props.set('cell_phone', this.smallBox(8.6, 0.84, 9.35, '#202028', false));
    this.props.set('boxcutter', this.smallBox(12.3, 1.24, 3.45, '#a8a294', false));
    this.props.set('grandma_key', this.smallBox(1.2, 0.94, 0.6, '#c8b878', false));
    this.props.set('pills', this.smallBox(11.5, 0.94, 0.55, '#d88030', false));
  }

  private smallBox(x: number, y: number, z: number, color: string, visible: boolean): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.18), new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.visible = visible;
    this.scene.add(m);
    return m;
  }

  private buildCar(): THREE.Group {
    const car = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 4.2), new THREE.MeshLambertMaterial({ color: '#3a4a5a' }));
    body.position.y = 0.45;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 2.2), new THREE.MeshLambertMaterial({ color: '#2a3644' }));
    cabin.position.set(0, 0.95, -0.2);
    car.add(body, cabin);
    car.position.set(5.2, 0, 13.5);
    car.visible = false;
    this.scene.add(car);
    return car;
  }

  // ---------- runtime ----------

  register(i: Interactable): void {
    this.interactables.set(i.id, i);
  }

  enable(id: string, on: boolean, verb?: string, hold?: number, onDone?: (g: G) => void): void {
    const i = this.interactables.get(id);
    if (!i) return;
    i.enabled = on;
    if (verb !== undefined) i.verb = verb;
    if (hold !== undefined) i.hold = hold;
    if (onDone) i.onDone = onDone;
  }

  // Add a small interactable prop at a position (used by night scripts for polaroids, notes…)
  addPropInteractable(
    id: string,
    pos: [number, number, number],
    verb: string,
    hold: number,
    onDone: (g: G) => void,
    kind: 'polaroid' | 'note' | 'box' = 'note'
  ): void {
    let obj: THREE.Object3D;
    if (kind === 'polaroid') {
      obj = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.24), new THREE.MeshLambertMaterial({ map: this.tex.polaroid }));
      obj.rotation.x = -Math.PI / 2 + 0.2;
    } else if (kind === 'note') {
      obj = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), new THREE.MeshLambertMaterial({ color: '#d8ccae' }));
      obj.rotation.x = -Math.PI / 2;
    } else {
      obj = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.18), new THREE.MeshLambertMaterial({ color: '#c8b090' }));
    }
    obj.position.set(pos[0], pos[1], pos[2]);
    this.scene.add(obj);
    this.props.set(id, obj);
    this.register({ id, obj, verb, hold, enabled: true, distance: 2.0, onDone });
  }

  removeInteractable(id: string): void {
    this.interactables.delete(id);
    const p = this.props.get(id);
    if (p) {
      this.scene.remove(p);
      this.props.delete(id);
    }
  }

  showProp(id: string, on: boolean): void {
    const p = this.props.get(id);
    if (p) p.visible = on;
  }

  tryDoor(g: G, id: string): void {
    const d = this.doors.get(id)!;
    if (d.taped) {
      g.ui.subtitle('bear', "It's taped shut. Layers of it.");
      g.audio.drawer();
      return;
    }
    if (d.lockedInside) {
      g.ui.subtitle('bear', 'Locked.');
      return;
    }
    if (d.locked) {
      g.audio.drawer();
      g.ui.subtitle('bear', id === 'door_back' ? "Locked. It always is. The frame rattles." : 'Locked.');
      return;
    }
    d.open = !d.open;
    d.targetAngle = d.open ? Math.PI / 2 : 0;
    g.audio.doorCreak();
  }

  openDoorSilent(id: string, open: boolean): void {
    const d = this.doors.get(id);
    if (!d) return;
    d.open = open;
    d.targetAngle = open ? Math.PI / 2 : 0;
  }

  doorForEdge(a: string, b: string): Door | null {
    const key1 = `${a}|${b}`;
    const key2 = `${b}|${a}`;
    const id = DOOR_EDGE[key1] ?? DOOR_EDGE[key2];
    return id ? (this.doors.get(id) ?? null) : null;
  }

  update(dt: number): void {
    for (const d of this.doors.values()) {
      const diff = d.targetAngle - d.angle;
      if (Math.abs(diff) > 0.001) {
        d.angle += diff * Math.min(1, dt * 4);
        d.group.rotation.y = (d.dir === 'ns' ? -Math.PI / 2 : 0) + d.angle;
      }
    }
  }

  activeColliders(): AABB[] {
    const out = this.colliders.slice();
    for (const d of this.doors.values()) {
      if (!d.open) out.push(d.collider);
    }
    return out;
  }

  roomAt(x: number, z: number): RoomDef | null {
    for (const r of ROOMS) {
      if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) return r;
    }
    return null;
  }

  setRoomLight(id: string, on: boolean): void {
    const r = this.roomLights.get(id);
    if (!r) return;
    r.on = on;
    r.light.intensity = on ? r.base : 0;
  }

  isRoomLit(id: string): boolean {
    return this.roomLights.get(id)?.on ?? false;
  }

  allLights(on: boolean): void {
    for (const id of this.roomLights.keys()) {
      if (id === 'porch' || id === 'backyard') continue;
      this.setRoomLight(id, on);
    }
  }

  setDaylight(mode: 'day' | 'dusk' | 'night'): void {
    this.daylight = mode;
    const bg = mode === 'day' ? '#8a7a5c' : mode === 'dusk' ? '#2a1e28' : '#05060a';
    (this.scene.background as THREE.Color).set(bg);
    (this.scene.fog as THREE.FogExp2).color.set(bg);
    (this.scene.fog as THREE.FogExp2).density = mode === 'day' ? 0.02 : mode === 'dusk' ? 0.04 : 0.055;
    this.ambient.intensity = mode === 'day' ? 1.15 : mode === 'dusk' ? 0.65 : 0.5;
    this.ambient.color.set(mode === 'day' ? '#c8b89a' : mode === 'dusk' ? '#6a5060' : '#404050');
    this.hemi.intensity = mode === 'day' ? 0.8 : 0.35;
    for (const m of this.windowMats) {
      m.color.set(mode === 'day' ? '#d8c8a0' : mode === 'dusk' ? '#7a5068' : '#ffffff');
      m.map = mode === 'night' ? this.tex.night : null;
      m.needsUpdate = true;
    }
  }

  swapPhotosToNikki(): void {
    this.photoMeshes.forEach((m, i) => {
      (m.material as THREE.MeshLambertMaterial).map = this.tex.photo(i + 7, true);
      (m.material as THREE.MeshLambertMaterial).needsUpdate = true;
    });
  }

  photoFaceDown(idx: number): void {
    const m = this.photoMeshes[idx % this.photoMeshes.length];
    if (m) m.rotation.z = Math.PI + 0.08;
  }

  // 2D segment vs active colliders — line of sight
  losBlocked(x1: number, z1: number, x2: number, z2: number): boolean {
    for (const c of this.activeColliders()) {
      if (segIntersectsAABB(x1, z1, x2, z2, c)) return true;
    }
    return false;
  }

  nearestWaypoint(x: number, z: number): WaypointDef {
    let best: WaypointDef | null = null;
    let bd = Infinity;
    for (const w of this.waypoints.values()) {
      const d = (w.x - x) ** 2 + (w.z - z) ** 2;
      if (d < bd) {
        bd = d;
        best = w;
      }
    }
    return best!;
  }

  cornerWaypoints(): WaypointDef[] {
    return [...this.waypoints.values()].filter((w) => w.corner);
  }
}

export function segIntersectsAABB(x1: number, z1: number, x2: number, z2: number, box: AABB): boolean {
  // Liang–Barsky style clip
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const p = [-dx, dx, -dz, dz];
  const q = [x1 - box.x1, box.x2 - x1, z1 - box.z1, box.z2 - z1];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const r = q[i] / p[i];
      if (p[i] < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return true;
}
