import * as THREE from 'three';
import { Input } from './core/input';
import { mulberry32 } from './core/rng';
import { defaultSave, type G } from './core/types';
import { loadSettings } from './core/settings';
import { readSave, writeSave, clearSave } from './core/save';
import { AudioEngine } from './audio/engine';
import { World } from './world/house';
import { Player } from './player/controller';
import { Interactor } from './player/interactor';
import { Nikki } from './nikki/brain';
import { Sequencer } from './systems/sequencer';
import { NightManager } from './systems/night';
import { Director } from './systems/director';
import { PhoneSystem } from './systems/phone';
import { UI } from './ui/ui';
import { buildNights } from './data/nights';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(78, 16 / 9, 0.05, 60);

const settings = loadSettings();
const audio = new AudioEngine();
const input = new Input(canvas);
const world = new World(scene);
const ui = new UI();
const player = new Player(input, world, audio, settings, camera);
const nikki = new Nikki(scene);
const seq = new Sequencer();
const director = new Director();
const phone = new PhoneSystem();

const g: G = {
  renderer,
  scene,
  camera,
  app: 'menu',
  paused: false,
  sim: 0,
  flags: new Map(),
  rng: mulberry32(20250515),
  input,
  settings,
  save: readSave() ?? defaultSave(),
  audio,
  world,
  player,
  interactor: new Interactor(),
  nikki,
  seq,
  night: null as unknown as NightManager,
  director,
  phone,
  ui,
  debug: new URLSearchParams(location.search).has('debug') || import.meta.env.DEV,
};
const night = new NightManager(() => g);
night.nights = buildNights();
g.night = night;

// static interactables that scripts/brain toggle
world.register({ id: 'nikki', obj: nikki.model.group, verb: 'REASSURE HER', hold: 0, enabled: false, distance: 2.4, onDone: () => {} });
world.register({ id: 'bed', obj: world.props.get('bed')!, verb: 'GO TO BED', hold: 1.5, enabled: false, distance: 2.2, onDone: () => {} });
world.register({
  id: 'breaker_prop',
  obj: world.props.get('breaker_box')!,
  verb: 'RESET THE BREAKER',
  hold: 2,
  enabled: false,
  distance: 1.8,
  onDone: (gg) => {
    gg.audio.breaker();
    gg.world.setRoomLight('living', true);
    gg.world.setRoomLight('kitchen', true);
    gg.flags.delete('breakerOff');
    gg.world.enable('breaker_prop', false);
  },
});
for (const spot of world.hidingSpots) {
  const obj = world.props.get(spot.id === 'wardrobe' ? 'wardrobe' : 'closet_shelf')!;
  world.register({
    id: `hide_${spot.id}`,
    obj,
    verb: 'HIDE',
    hold: 0,
    enabled: true,
    distance: 1.6,
    onDone: (gg) => {
      if (gg.player.hidden) return;
      gg.nikki.sawEnterHide = gg.nikki.seesPlayer(gg);
      gg.player.hidden = spot.id;
      gg.ui.prompt('');
      gg.ui.subtitle('', '(hold your breath. [E] to come out.)');
    },
  });
}

function applySettings(): void {
  camera.fov = settings.fov;
  camera.updateProjectionMatrix();
  audio.setVolumes(settings.volMaster, settings.volMusic, settings.volSfx);
  renderer.toneMappingExposure = settings.brightness;
  ui.setReducedGore(settings.reducedGore);
  document.getElementById('subtitles')!.style.display = settings.subtitles ? 'block' : 'none';
  canvas.classList.toggle('retro', settings.retroFilter);
  resize();
}

function resize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (settings.retroFilter) {
    const rh = 270;
    const rw = Math.round((rh * w) / h);
    renderer.setSize(rw, rh, false);
  } else {
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
    renderer.setSize(w, h, false);
  }
}
window.addEventListener('resize', resize);

// ---------------- menu / app-state wiring ----------------

let settingsFrom: 'menu' | 'pause' = 'menu';

function startPlaying(n: number, phase = 0): void {
  g.app = 'playing';
  g.paused = false;
  ui.showScreen(null);
  ui.hud(true);
  ui.objective('');
  input.lock();
  audio.resume();
  night.startNight(n, phase);
}

function toMenu(): void {
  g.app = 'menu';
  g.paused = false;
  seq.abort();
  director.stop();
  audio.humStop();
  audio.droneStop();
  audio.heartbeatStop();
  ui.closeupHide();
  ui.hud(false);
  ui.fadeTo(0, 0.5);
  phone.close(g);
  input.unlock();
  nikki.setPresent(false);
  ui.showMenu(g);
}

ui.onMenuAction = (action) => {
  switch (action) {
    case 'warnok':
      audio.init();
      applySettings();
      audio.resume();
      ui.showMenu(g);
      ui.fadeTo(0, 1.5);
      break;
    case 'new':
      clearSave();
      g.save = defaultSave();
      startPlaying(0, 0);
      break;
    case 'continue':
      startPlaying(g.save.night, g.save.phase);
      break;
    case 'nightselect':
      ui.buildNightSelect(g, (n) => {
        g.save.J = 0;
        g.save.D = 70;
        if (n >= 4) g.save.unlockedStay = true;
        startPlaying(n, 0);
      });
      break;
    case 'gallery':
      ui.buildGallery(g);
      break;
    case 'settings':
      settingsFrom = 'menu';
      ui.buildSettings(g);
      break;
    case 'pausesettings':
      settingsFrom = 'pause';
      ui.buildSettings(g);
      break;
    case 'backsettings':
      if (settingsFrom === 'pause') ui.showPause(g);
      else ui.showMenu(g);
      break;
    case 'backmenu':
      ui.showMenu(g);
      break;
    case 'applysettings':
      applySettings();
      break;
    case 'resume':
      g.paused = false;
      ui.showScreen(null);
      input.lock();
      audio.resume();
      break;
    case 'quit':
      writeSave(g.save);
      toMenu();
      break;
    case 'creditsdone':
      toMenu();
      break;
  }
};

// Esc (or any unexpected pointer-lock loss) opens the pause menu (plan §4.1)
input.onUnexpectedUnlock = () => {
  if (g.app === 'playing' && !g.paused) {
    g.paused = true;
    audio.suspend();
    ui.showPause(g);
  }
};

window.addEventListener('visibilitychange', () => {
  if (document.hidden && g.app === 'playing') writeSave(g.save);
});
// keep Tab from stealing focus; Escape fallback when pointer lock isn't held
window.addEventListener('keydown', (e) => {
  if (e.code === 'Tab') e.preventDefault();
  // Real browsers consume Esc to exit pointer lock (handled via onUnexpectedUnlock);
  // this keydown only arrives when the lock was never held or Esc didn't release it.
  if (e.code === 'Escape' && g.app === 'playing' && !g.paused) {
    input.unlock();
    g.paused = true;
    audio.suspend();
    ui.showPause(g);
  }
});

// ---------------- main loop ----------------

let last = performance.now();
let noiseRingT = 0;

function loop(now: number): void {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  ui.update(dt);

  if (g.app === 'playing' && !g.paused) {
    g.sim += dt;
    input.wantLock = true;

    // overlay (phone/journal) freezes player control but not the world
    player.overlayLock = !!phone.open;

    phone.update(g, dt);
    seq.update(g, dt);
    director.update(g, dt);
    nikki.update(g, dt);
    player.update(dt, g.sim);
    world.update(dt);
    if (!phone.open) g.interactor.update(g, dt);

    // hidden: E to come out
    if (player.hidden && input.hit('KeyE') && !seq.busy) {
      player.hidden = null;
    }
    // STAY
    if (input.hit('KeyQ') && !seq.busy && !phone.open) nikki.tryStay(g);
    // journal
    if (input.hit('Tab') && !phone.open && !seq.busy) phone.openJournal(g);

    // audio listener follows the camera
    const f = player.forward();
    audio.listenerAt(camera.position.x, camera.position.y, camera.position.z, f.x, f.z);

    // exposure dip when she's close and unseen (plan §6)
    if (nikki.model.group.visible && nikki.state !== 'away' && !nikki.playerSeesHer(g, 0.6)) {
      const d = nikki.distToPlayer(g);
      ui.dim(d < 4 ? 0.3 * (1 - d / 4) : 0);
    } else {
      ui.dim(0);
    }
    // tension edge glow (accessibility)
    if (settings.tensionIndicators) ui.tension(g.save.J / 100);
    else ui.tension(0);
    // noise ring decay
    if (g.sim - player.lastNoise < 0.3) noiseRingT = Math.min(1, player.lastNoiseRadius / 7);
    noiseRingT = Math.max(0, noiseRingT - dt * 1.5);
    ui.noiseRing(noiseRingT * 0.7);
  }

  renderer.render(scene, camera);
  input.endFrame();
}
requestAnimationFrame(loop);

// ---------------- boot ----------------

world.setDaylight('night');
world.setRoomLight('hallway', true);
camera.position.set(7.5, 1.6, 5);
camera.lookAt(2, 1.4, 5);
ui.showScreen('warning');

// ---------------- debug API (?debug=1; API ships, UI doesn't — plan §10) ----------------

if (g.debug) {
  (window as unknown as Record<string, unknown>).__debug = {
    g,
    startNight: (n: number, p = 0) => startPlaying(n, p),
    advancePhase: () => night.advancePhase(),
    setMeters: (D: number, J: number) => {
      g.save.D = D;
      g.save.J = J;
    },
    teleport: (x: number, z: number) => player.teleport(x, z),
    state: () => ({
      app: g.app,
      night: g.save.night,
      phase: g.save.phase,
      nikki: nikki.state,
      D: g.save.D,
      J: g.save.J,
      seqBusy: seq.busy,
      flags: [...g.flags.keys()],
    }),
    warnOk: () => ui.onMenuAction?.('warnok'),
    newGame: () => ui.onMenuAction?.('new'),
  };
}
