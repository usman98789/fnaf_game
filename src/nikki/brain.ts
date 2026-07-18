import * as THREE from 'three';
import { NikkiModel, type Stage } from './model';
import { astar } from './nav';
import { applyJ, decayD, decayJ, gainD } from '../systems/meters';
import { flag, setFlag, type G } from '../core/types';
import { BARKS, FAIL_CARDS } from '../data/dialogue';
import { S } from '../systems/sequencer';

export type NikkiState = 'away' | 'scripted' | 'doting' | 'clingy' | 'shadow' | 'statue' | 'catch';

export interface NikkiNightCfg {
  walkSpeed: number;
  catchSpeed: number;
  stayDuration: number;
  dDecay: number;
  jBetrayal: number;
  stage: Stage;
  anchors: string[];
}

const DEFAULT_CFG: NikkiNightCfg = {
  walkSpeed: 1.0,
  catchSpeed: 3.8,
  stayDuration: 45,
  dDecay: 0.4,
  jBetrayal: 35,
  stage: 0,
  anchors: ['kitchen_c', 'couch', 'living_c', 'landline'],
};

export class Nikki {
  model = new NikkiModel();
  state: NikkiState = 'away';
  cfg: NikkiNightCfg = { ...DEFAULT_CFG };
  private path: string[] = [];
  private pathI = 0;
  private repathIn = 0;
  private anchorIdleIn = 4;
  callState: { level: number; timer: number } | null = null;
  private statueTimer = 0;
  private stayUsesLeft = 3;
  private stayCooldown = 0;
  private catchTimer = 0;
  private telegraph = 0; // >0 while snap telegraph runs
  private shadowStare = 0;
  private shadowTimer = 0;
  private betrayalCd = 0;
  private mealTimer = -1;
  private apologizeUsed = false;
  private smothering = false;
  private humOn = false;
  private failIdx = 0;
  sawEnterHide = false;
  onCallPhone = false; // hotline in progress (N4)

  constructor(scene: THREE.Scene) {
    this.model.group.visible = false;
    scene.add(this.model.group);
  }

  get pos(): THREE.Vector3 {
    return this.model.group.position;
  }

  // ---------- script API ----------

  setPresent(on: boolean): void {
    this.model.group.visible = on;
    if (!on) this.state = 'away';
  }

  setNightCfg(cfg: Partial<NikkiNightCfg>, g: G): void {
    this.cfg = { ...DEFAULT_CFG, ...cfg };
    this.model.setStage(this.cfg.stage, false, g.settings.reducedGore);
    this.stayUsesLeft = 3;
    this.stayCooldown = 0;
    this.apologizeUsed = false;
    this.callState = null;
    this.mealTimer = -1;
  }

  setStage(s: Stage, g: G, sarah = false): void {
    this.cfg.stage = s;
    this.model.setStage(s, sarah, g.settings.reducedGore);
  }

  teleportToNode(g: G, nodeId: string, facePlayer = true): void {
    const n = g.world.waypoints.get(nodeId);
    if (!n) return;
    this.pos.set(n.x, 0, n.z);
    this.path = [];
    if (facePlayer) this.facePlayer(g);
  }

  placeAt(x: number, z: number, ry = 0): void {
    this.pos.set(x, 0, z);
    this.model.group.rotation.y = ry;
    this.path = [];
  }

  setState(s: NikkiState): void {
    this.state = s;
    if (s === 'statue') this.model.gait = 'statue';
    if (s === 'catch') this.model.gait = 'glide';
  }

  scriptedWalkTo(g: G, nodeId: string): boolean {
    // returns true when arrived; call from S.until
    if (this.path.length === 0 || this.path[this.path.length - 1] !== nodeId) {
      this.computePath(g, nodeId);
    }
    return this.path.length === 0 || this.pathI >= this.path.length;
  }

  facePlayer(g: G): void {
    const d = g.player.pos.clone().sub(this.pos);
    this.model.group.rotation.y = Math.atan2(d.x, d.z);
  }

  // ---------- queries ----------

  canCall(): boolean {
    return (this.state === 'doting' || this.state === 'clingy') && !this.callState && this.model.group.visible;
  }
  canShadow(): boolean {
    return this.state === 'doting' && !this.callState && this.model.group.visible;
  }

  distToPlayer(g: G): number {
    return this.pos.distanceTo(g.player.pos);
  }

  seesPlayer(g: G): boolean {
    if (!this.model.group.visible || this.state === 'away') return false;
    if (g.player.hidden) return false;
    const d = this.distToPlayer(g);
    const room = g.world.roomAt(g.player.pos.x, g.player.pos.z);
    const lit = room ? g.world.isRoomLit(room.id) : false;
    const range = lit ? 9 : 5;
    if (d > range) return false;
    const fwd = new THREE.Vector3(Math.sin(this.model.group.rotation.y), 0, Math.cos(this.model.group.rotation.y));
    const to = g.player.pos.clone().sub(this.pos).setY(0).normalize();
    if (fwd.dot(to) < 0.35 && d > 1.6) return false; // ~100° cone
    return !g.world.losBlocked(this.pos.x, this.pos.z, g.player.pos.x, g.player.pos.z);
  }

  playerSeesHer(g: G, coneDot = 0.82): boolean {
    if (!this.model.group.visible) return false;
    const d = this.distToPlayer(g);
    if (d > 14) return false;
    const fwd = g.player.forward().setY(0).normalize();
    const to = this.pos.clone().sub(g.player.pos).setY(0).normalize();
    if (fwd.dot(to) < coneDot) return false;
    return !g.world.losBlocked(g.player.pos.x, g.player.pos.z, this.pos.x, this.pos.z);
  }

  // ---------- behaviors ----------

  startCall(g: G, window: number): void {
    if (!this.canCall()) return;
    this.callState = { level: 1, timer: window };
    g.ui.subtitle('nikki', pick(g, BARKS.call1));
    g.audio.whisper(3, 1500);
  }

  offerMeal(g: G): void {
    this.mealTimer = 60;
    this.computePath(g, g.world.nearestWaypoint(g.player.pos.x, g.player.pos.z).id);
    this.state = 'clingy';
    g.ui.subtitle('nikki', 'I made you something. Come find me. I’m holding it.');
  }

  goShadow(g: G): void {
    // relocate to a dark corner with LOS, only while unobserved (plan: never witnessed)
    if (this.playerSeesHer(g, 0.55)) return;
    const corners = g.world.cornerWaypoints().filter((w) => {
      const d = Math.hypot(w.x - g.player.pos.x, w.z - g.player.pos.z);
      return d > 3 && d < 12 && !g.world.losBlocked(w.x, w.z, g.player.pos.x, g.player.pos.z);
    });
    if (!corners.length) return;
    const c = corners[Math.floor(g.rng() * corners.length)];
    this.pos.set(c.x, 0, c.z);
    this.path = [];
    this.facePlayer(g);
    this.setState('shadow');
    this.shadowStare = 0;
    this.shadowTimer = 25;
    if (this.humOn) this.setHum(g, false); // silence — the radar goes quiet
  }

  tryStay(g: G): void {
    if (!g.save.unlockedStay || !this.model.group.visible || this.state === 'scripted' || this.state === 'away') return;
    if (this.state === 'catch') {
      if (!g.save.stayHuntUsed && this.telegraph <= 0) {
        g.save.stayHuntUsed = true;
        this.catchTimer += 4; // the frozen moment
        const wasState = this.state;
        this.setState('statue');
        this.statueTimer = 4;
        g.audio.jingle('dark', 0.3);
        g.ui.subtitle('nikki', 'it only works once. —n');
        setTimeout(() => {
          if (this.state === 'statue') {
            this.setState(wasState);
            this.model.gait = 'glide';
          }
        }, 4000);
      } else {
        g.ui.subtitle('nikki', pick(g, BARKS.stayGiggle));
      }
      return;
    }
    if (this.stayCooldown > 0 || this.stayUsesLeft <= 0) {
      g.ui.subtitle('bear', this.stayUsesLeft <= 0 ? '(not again. not tonight.)' : '(not yet. the word is still wet.)');
      return;
    }
    if (this.distToPlayer(g) > 5 || g.world.losBlocked(this.pos.x, this.pos.z, g.player.pos.x, g.player.pos.z)) return;
    this.stayUsesLeft--;
    this.stayCooldown = 90;
    this.setState('statue');
    this.statueTimer = this.cfg.stayDuration;
    this.callState = null;
    this.path = [];
    g.audio.whisper(1, 900);
    g.ui.subtitle('bear', '“Stay.”');
    setTimeout(() => g.ui.subtitle('nikki', 'Okay. Okay! Watch me. Watch how good I am at this.'), 1600);
  }

  // ---------- main update ----------

  update(g: G, dt: number): void {
    this.stayCooldown = Math.max(0, this.stayCooldown - dt);
    this.betrayalCd = Math.max(0, this.betrayalCd - dt);
    if (!this.model.group.visible || this.state === 'away') {
      this.setHum(g, false);
      return;
    }

    // head always tracks (never disable)
    this.model.lookAt(g.camera.position);
    this.model.update(dt);
    g.audio.humAt(this.pos.x, 1.4, this.pos.z);

    if (this.state === 'scripted') {
      this.moveAlong(g, dt, this.cfg.walkSpeed, false);
      return;
    }

    // meters
    g.save.D = decayD(g.save.D, this.cfg.dDecay, dt);
    g.save.J = decayJ(g.save.J, g.save.D, dt);
    g.ui.tension(g.save.J / 100);
    g.audio.droneIntensity(g.save.J / 100);

    // perception: witnessed betrayal
    if (this.betrayalCd <= 0 && this.seesPlayer(g) && (flag(g, 'secretActive') || flag(g, 'carryingBetrayal'))) {
      this.betrayalCd = 10;
      g.save.J = applyJ(g.save.J, this.cfg.jBetrayal);
      g.ui.subtitle('nikki', pick(g, BARKS.betrayal));
      g.audio.whisper(4, 2000);
      if (this.onCallPhone || flag(g, 'onCall')) setFlag(g, 'callWitnessed');
    }
    // hearing: the hotline call
    if (flag(g, 'onCall') && !flag(g, 'callWitnessed')) {
      if (this.distToPlayer(g) < 6 && !g.world.losBlocked(this.pos.x, this.pos.z, g.player.pos.x, g.player.pos.z)) {
        setFlag(g, 'callWitnessed');
        g.save.J = applyJ(g.save.J, 45);
        g.ui.subtitle('nikki', 'Who are you talking to, Bear?');
      }
    }
    // hearing: asleep on the couch (N3 morning)
    if (flag(g, 'nikkiAsleep') && g.player.lastNoise > 0) {
      const since = g.sim - g.player.lastNoise;
      if (since < 0.4 && this.distToPlayer(g) < g.player.lastNoiseRadius * 1.5) {
        setFlag(g, 'wokeNikki');
      }
    }

    // snap: J maxed → telegraph → catch (never instant; plan 4.3 fairness)
    if (g.save.J >= 100 && this.state !== 'catch' && this.telegraph <= 0 && !this.smothering) {
      this.telegraph = 1.8;
      this.path = [];
      this.facePlayer(g);
      g.audio.shriek(1.7);
      g.ui.subtitle('nikki', 'You were going to leave. You were going to LEAVE—');
    }
    if (this.telegraph > 0) {
      this.telegraph -= dt;
      if (this.telegraph <= 0) this.startCatch(g);
      return;
    }

    // attention call escalation
    if (this.callState) {
      this.callState.timer -= dt;
      if (this.callState.timer <= 0) {
        this.callState.level++;
        if (this.callState.level === 2) {
          this.callState.timer = 12;
          g.ui.subtitle('nikki', pick(g, BARKS.call2));
          g.audio.shriek(0.5);
        } else if (this.callState.level === 3) {
          this.callState.timer = 10;
          g.ui.subtitle('', pick(g, BARKS.call3));
          this.setHum(g, false);
          this.state = 'clingy';
        } else {
          this.callState = null;
          g.save.J = applyJ(g.save.J, 15);
        }
      }
    }

    // meal window
    if (this.mealTimer > 0) {
      this.mealTimer -= dt;
      if (this.mealTimer <= 0) {
        g.save.J = applyJ(g.save.J, 10);
        g.ui.subtitle('nikki', pick(g, BARKS.mealIgnored));
        g.world.enable('nikki', false);
        this.state = 'doting';
      }
    }

    this.updateInteractable(g);

    switch (this.state) {
      case 'doting': {
        this.setHum(g, true);
        this.anchorIdleIn -= dt;
        if (this.path.length === 0 && this.anchorIdleIn <= 0) {
          this.anchorIdleIn = 6 + g.rng() * 10;
          // low D: she shadows the player room-to-room instead of anchoring
          const target =
            g.save.D < 40 || g.save.J >= 70
              ? g.world.nearestWaypoint(g.player.pos.x, g.player.pos.z).id
              : this.cfg.anchors[Math.floor(g.rng() * this.cfg.anchors.length)];
          this.computePath(g, target);
        }
        this.moveAlong(g, dt, this.cfg.walkSpeed, true);
        break;
      }
      case 'clingy': {
        this.setHum(g, this.callState?.level !== 3);
        this.repathIn -= dt;
        if (this.repathIn <= 0) {
          this.repathIn = 1.2;
          if (this.distToPlayer(g) > 2.2) {
            this.computePath(g, g.world.nearestWaypoint(g.player.pos.x, g.player.pos.z).id);
          } else {
            this.path = [];
            this.facePlayer(g);
          }
        }
        this.moveAlong(g, dt, this.cfg.walkSpeed * 1.15, true);
        break;
      }
      case 'shadow': {
        this.shadowTimer -= dt;
        const stared = this.playerSeesHer(g, 0.965);
        if (stared) this.shadowStare += dt;
        if (this.shadowStare > 4) {
          // broken-guarantee rule (plan 4.3): from N3, once per night, the stare inverts
          if (g.director.guaranteeBreaksLeft > 0 && g.rng() < 0.35 + g.save.J / 250) {
            g.director.guaranteeBreaksLeft--;
            this.setState('clingy');
            this.model.gait = 'walk';
            g.ui.subtitle('nikki', 'You SEE me. You’re finally looking RIGHT AT ME.');
            g.audio.whisper(5, 2400);
            this.computePath(g, g.world.nearestWaypoint(g.player.pos.x, g.player.pos.z).id);
          } else {
            // despawn — sometimes taking the light with her
            const room = g.world.roomAt(this.pos.x, this.pos.z);
            if (room && g.rng() < 0.3) g.world.setRoomLight(room.id, false);
            this.vanishToAnchor(g);
          }
          break;
        }
        if (this.shadowTimer <= 0) this.vanishToAnchor(g);
        break;
      }
      case 'statue': {
        this.setHum(g, true);
        this.statueTimer -= dt;
        this.model.gait = 'statue';
        if (this.statueTimer <= 0) {
          // expiry: relocate out-of-view near player + J (charged once, here only)
          g.save.J = applyJ(g.save.J, 10);
          if (g.save.night >= 5) g.ui.subtitle('nikki', pick(g, BARKS.stayGiggle));
          else g.ui.subtitle('nikki', pick(g, BARKS.stayExpire));
          this.relocateBehindPlayer(g);
          this.setState('doting');
          this.model.gait = 'idle';
        }
        break;
      }
      case 'catch': {
        this.setHum(g, false);
        this.catchTimer -= dt;
        this.repathIn -= dt;
        if (g.player.hidden) {
          if (this.sawEnterHide) {
            const spot = g.world.hidingSpots.find((h) => h.id === g.player.hidden)!;
            if (this.pos.distanceTo(spot.enter) > 0.9) {
              this.pathToPoint(g, spot.enter.x, spot.enter.z);
            } else {
              this.smother(g);
              return;
            }
          } else {
            // searches one wrong spot, then breaks off
            const wrong = g.world.hidingSpots.find((h) => h.id !== g.player.hidden)!;
            if (this.pos.distanceTo(wrong.enter) > 0.9) {
              this.pathToPoint(g, wrong.enter.x, wrong.enter.z);
            } else {
              this.endCatch(g);
              return;
            }
          }
        } else if (this.repathIn <= 0) {
          this.repathIn = 0.5;
          this.pathToPoint(g, g.player.pos.x, g.player.pos.z);
        }
        this.moveAlong(g, dt, this.cfg.catchSpeed, false, true);
        if (!g.player.hidden && this.distToPlayer(g) < 0.8) {
          this.smother(g);
          return;
        }
        if (this.catchTimer <= 0) this.endCatch(g);
        break;
      }
      default:
        break;
    }
  }

  private updateInteractable(g: G): void {
    // one dynamic interactable on Nikki: ritual / meal / apologize by context
    const i = g.world.interactables.get('nikki');
    if (!i) return;
    if (this.state === 'scripted' || this.state === 'away' || this.state === 'catch' || this.state === 'shadow' || g.seq.busy) {
      i.enabled = false;
      return;
    }
    if (this.mealTimer > 0 && this.distToPlayer(g) < 2.4) {
      i.enabled = true;
      i.verb = 'EAT WHAT SHE MADE';
      i.hold = 2.5;
      i.onDone = (gg) => this.finishMeal(gg);
      return;
    }
    if (this.callState || this.state === 'clingy') {
      i.enabled = true;
      i.verb = 'REASSURE HER';
      i.hold = 0;
      i.onDone = (gg) => this.ritual(gg);
      return;
    }
    if (g.save.J >= 70 && !this.apologizeUsed) {
      i.enabled = true;
      i.verb = 'APOLOGIZE';
      i.hold = 5;
      i.onDone = (gg) => {
        this.apologizeUsed = true;
        gg.save.J = Math.max(0, gg.save.J - 20);
        gg.ui.subtitle('nikki', pick(gg, BARKS.apologize));
        gg.save.D = gainD(gg.save.D, 10);
      };
      return;
    }
    i.enabled = false;
  }

  private ritual(g: G): void {
    // forced eye contact: 2s close-up hold — the ritual IS the scare (plan 4.5)
    this.callState = null;
    this.path = [];
    this.facePlayer(g);
    const stage = this.cfg.stage;
    g.seq.run([
      S.lock(true),
      S.do((gg) => gg.audio.whisper(2, 1100)),
      S.closeup(stage, 2.1, stage >= 2, 0.5 + stage * 0.15),
      S.do((gg) => {
        gg.save.D = gainD(gg.save.D, 25);
        gg.ui.subtitle('nikki', pick(gg, BARKS.reassured));
      }),
      S.unlock(),
    ]);
  }

  private finishMeal(g: G): void {
    this.mealTimer = -1;
    g.save.D = gainD(g.save.D, 20);
    g.ui.subtitle('nikki', pick(g, BARKS.mealDone));
    g.world.enable('nikki', false);
    this.state = 'doting';
  }

  private vanishToAnchor(g: G): void {
    // only reposition unobserved — wait until the player looks away
    if (this.playerSeesHer(g, 0.5)) return;
    const a = this.cfg.anchors[Math.floor(g.rng() * this.cfg.anchors.length)];
    this.teleportToNode(g, a, false);
    this.setState('doting');
    this.model.gait = 'idle';
  }

  private relocateBehindPlayer(g: G): void {
    const corners = g.world.cornerWaypoints().filter((w) => {
      const to = new THREE.Vector3(w.x - g.player.pos.x, 0, w.z - g.player.pos.z);
      const fwd = g.player.forward().setY(0);
      return to.length() > 2.5 && to.normalize().dot(fwd.normalize()) < 0.1;
    });
    const c = corners.length ? corners[Math.floor(g.rng() * corners.length)] : g.world.cornerWaypoints()[0];
    this.pos.set(c.x, 0, c.z);
    this.path = [];
  }

  startCatch(g: G): void {
    this.setState('catch');
    this.catchTimer = 60;
    this.sawEnterHide = false;
    g.ui.subtitle('nikki', pick(g, BARKS.catchStart));
    g.audio.stinger();
  }

  forceEndCatch(g: G): void {
    if (this.state === 'catch') this.endCatch(g);
  }

  private endCatch(g: G): void {
    g.save.J = 60;
    this.setState('doting');
    this.model.gait = 'idle';
    g.ui.subtitle('nikki', pick(g, BARKS.catchBreak));
    // withdraw to a far corner, shaking — a breakthrough beat, not a victory lap
    const far = g.world.cornerWaypoints().sort((a, b) => {
      const da = (a.x - g.player.pos.x) ** 2 + (a.z - g.player.pos.z) ** 2;
      const db = (b.x - g.player.pos.x) ** 2 + (b.z - g.player.pos.z) ** 2;
      return db - da;
    })[0];
    this.pos.set(far.x, 0, far.z);
    this.path = [];
    this.anchorIdleIn = 30; // cooldown in the corner
  }

  smother(g: G): void {
    if (this.smothering) return;
    this.smothering = true;
    this.setState('scripted');
    this.path = [];
    const stage = this.cfg.stage;
    const line = FAIL_CARDS[this.failIdx % FAIL_CARDS.length];
    this.failIdx++;
    g.director.stop();
    g.seq.abort();
    g.seq.run([
      S.lock(true),
      S.do((gg) => {
        gg.audio.smother();
        gg.ui.closeupShow(stage, { smile: 1 });
      }),
      S.wait(1.2),
      S.do((gg) => {
        gg.ui.closeupHide();
        gg.ui.fadeTo(1, 0.15);
      }),
      S.wait(0.4),
      S.do((gg) => gg.ui.failCard(line)),
      S.wait(2.8),
      S.do((gg) => {
        gg.ui.hideFailCard();
        this.smothering = false;
        gg.night.retryFromCheckpoint();
      }),
    ]);
  }

  // ---------- movement ----------

  computePath(g: G, targetNode: string): void {
    const from = g.world.nearestWaypoint(this.pos.x, this.pos.z).id;
    const blocked = (a: string, b: string): boolean => {
      const d = g.world.doorForEdge(a, b);
      return !!d && (d.locked || d.taped || d.lockedInside);
    };
    this.path = astar(g.world.waypoints, from, targetNode, blocked);
    this.pathI = 0;
    // don't backtrack to the start node when the next one is directly reachable
    if (this.path.length > 1) {
      const n1 = g.world.waypoints.get(this.path[1])!;
      if (!g.world.losBlocked(this.pos.x, this.pos.z, n1.x, n1.z)) this.pathI = 1;
    }
  }

  private pathToPoint(g: G, x: number, z: number): void {
    this.computePath(g, g.world.nearestWaypoint(x, z).id);
  }

  private moveAlong(g: G, dt: number, speed: number, unobservedRule: boolean, isCatch = false): void {
    if (this.pathI >= this.path.length) {
      if (!isCatch && this.state !== 'statue') this.model.gait = 'idle';
      this.model.moving = false;
      return;
    }
    const node = g.world.waypoints.get(this.path[this.pathI])!;
    const tx = node.x;
    const tz = node.z;
    // arrival radius: generous mid-path (smooth corners), tight on the final node
    const isLast = this.pathI === this.path.length - 1;
    const arrive = isLast ? 0.25 : 0.45;
    const distNode = Math.hypot(node.x - this.pos.x, node.z - this.pos.z);
    if (distNode < arrive) {
      this.pathI++;
      return;
    }
    // door opening along the way — she opens doors and never closes them
    if (this.pathI + 1 <= this.path.length - 1) {
      const door = g.world.doorForEdge(this.path[Math.max(0, this.pathI - 1)], this.path[this.pathI]);
      if (door && !door.open && !door.locked && !door.taped && !door.lockedInside) {
        g.world.openDoorSilent(door.id, true);
        g.audio.doorCreak();
      }
    }
    // unobserved-movement rule: drift while watched (outside CATCH)
    let mult = 1;
    if (unobservedRule && this.playerSeesHer(g)) mult = 0.25;
    const d = new THREE.Vector3(tx - this.pos.x, 0, tz - this.pos.z);
    d.normalize();
    this.pos.addScaledVector(d, speed * mult * dt);
    this.model.group.rotation.y = Math.atan2(d.x, d.z) + (isCatch ? Math.PI : 0); // reverse-glide faces away
    this.model.gait = isCatch ? 'glide' : 'walk';
    this.model.moving = true;
  }

  private setHum(g: G, on: boolean): void {
    const want = on && !flag(g, 'humSuppressed');
    if (want === this.humOn) return;
    this.humOn = want;
    if (want) g.audio.humStart();
    else g.audio.humStop();
  }
}

function pick(g: G, arr: string[]): string {
  return arr[Math.floor(g.rng() * arr.length)];
}
