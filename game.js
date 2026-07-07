/* ============================================================
   FNAF Fan Tribute — game logic
   A love letter to Five Nights at Freddy's (Scott Cawthon).
   All code, art and audio here are original.
   ============================================================ */
'use strict';

(() => {
  const W = 1280, H = 720;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let DPR = 1;

  /* ---------- constants ---------- */

  const HOUR_LEN = 60;             // real seconds per in-game hour
  const NIGHT_HOURS = 6;           // 12AM -> 6AM
  const POWER_BAR_SEC = 6.4;       // seconds for one usage bar to eat 1% power
  const FOXY_RUN_TIME = 1.9;

  const CAMS = [
    { id: '1A', name: 'SHOW STAGE' },
    { id: '1B', name: 'DINING AREA' },
    { id: '5',  name: 'BACKSTAGE' },
    { id: '1C', name: 'PIRATE COVE' },
    { id: '2A', name: 'WEST HALL' },
    { id: '2B', name: 'W. HALL CORNER' },
    { id: '3',  name: 'SUPPLY CLOSET' },
    { id: '4A', name: 'EAST HALL' },
    { id: '4B', name: 'E. HALL CORNER' },
    { id: '6',  name: 'KITCHEN' },
    { id: '7',  name: 'RESTROOMS' },
  ];
  const CAM_NAME = Object.fromEntries(CAMS.map(c => [c.id, c.name]));
  const CAM_TO_ROOM = {
    '1A': 'stage', '1B': 'dining', '1C': 'cove', '2A': 'whall', '2B': 'wcorner',
    '3': 'closet', '4A': 'ehall', '4B': 'ecorner', '5': 'backstage',
    '6': 'kitchen', '7': 'restrooms',
  };

  // camera map buttons (relative to map panel origin)
  const MAP_BTNS = {
    '1A': [128, 8, 64, 40],
    '1B': [108, 56, 104, 58],
    '5':  [34, 64, 62, 42],
    '1C': [40, 120, 64, 36],
    '3':  [78, 166, 40, 46],
    '2A': [128, 164, 36, 64],
    '2B': [128, 232, 36, 34],
    '4A': [216, 164, 36, 64],
    '4B': [216, 232, 36, 34],
    '6':  [262, 168, 66, 48],
    '7':  [262, 106, 66, 40],
  };
  const MAP_X = W - 372, MAP_Y = H - 320, MAP_W = 348, MAP_H = 288;

  const BONNIE_MOVES = {
    stage: ['dining'],
    dining: ['backstage', 'whall', 'whall'],
    backstage: ['dining', 'whall'],
    whall: ['wcorner', 'closet', 'dining'],
    closet: ['whall'],
    wcorner: ['ldoor', 'ldoor', 'whall'],
  };
  const CHICA_MOVES = {
    stage: ['dining'],
    dining: ['restrooms', 'kitchen', 'ehall'],
    restrooms: ['kitchen', 'ehall', 'dining'],
    kitchen: ['ehall', 'restrooms'],
    ehall: ['ecorner', 'ecorner', 'kitchen'],
    ecorner: ['rdoor', 'rdoor', 'ehall'],
  };
  const FREDDY_PATH = ['stage', 'dining', 'restrooms', 'kitchen', 'ehall', 'ecorner'];

  // AI difficulty per night: [Freddy, Bonnie, Chica, Foxy]
  const NIGHT_AI = {
    1: [0, 0, 0, 0],
    2: [0, 3, 1, 1],
    3: [1, 0, 5, 2],
    4: [2, 2, 4, 6],
    5: [3, 5, 7, 5],
    6: [4, 10, 12, 16],
  };

  // rough distance (in rooms) from the office, for sound volume
  const DIST = {
    stage: 4, dining: 3, backstage: 4, cove: 3, whall: 2, closet: 3,
    wcorner: 1, ehall: 2, ecorner: 1, restrooms: 3, kitchen: 3,
    ldoor: 0, rdoor: 0, office: 0,
  };

  const PHONE_TEXT =
    "Uh, hello? Hello, hello! Welcome to your first night at Freddy " +
    "Fazbear's Pizza. Quick heads-up: the characters here get a bit... " +
    "restless at night, so keep an eye on those cameras. If something " +
    "gets close to your office, shut the door -- but easy on the power, " +
    "everything you use drains it, and if it runs out, well... " +
    "Oh, and glance at Pirate Cove now and then. That one hates being " +
    "ignored. You'll be fine! Talk to you tomorrow.";

  /* ---------- state ---------- */

  const G = {
    state: 'menu',   // menu | night | jump | over | win | custom | how
    night: 1, isCustom: false, customAI: [10, 10, 10, 10],
    save: { unlocked: 1 },
    muted: false,
    warp: 1,

    t: 0, hour: 0, paused: false,
    power: 100, usage: 1, powerOut: false,
    po: { phase: 0, t: 0, wait: 3, dur1: 12, dur2: 5 },

    pan: 0.5, mouse: { x: W / 2, y: H / 2 }, mouseIn: false,
    dragging: false, dragX: 0, inStrip: false,
    monitorUp: false, monitorAnim: 0, cam: '1A',

    doorL: { closed: false, anim: 0, light: false },
    doorR: { closed: false, anim: 0, light: false },

    freddy: { name: 'freddy', room: 'stage', timer: 0, interval: 3.02, ai: 0, inOffice: false, officeT: 0, forceAt: 0, graceT: 0, side: null },
    bonnie: { name: 'bonnie', room: 'stage', timer: 0, interval: 4.97, ai: 0, inOffice: false, officeT: 0, forceAt: 0, graceT: 0, side: null },
    chica:  { name: 'chica',  room: 'stage', timer: 0, interval: 4.98, ai: 0, inOffice: false, officeT: 0, forceAt: 0, graceT: 0, side: null },
    foxy: { stage: 0, timer: 0, interval: 5.01, ai: 0, blockedUntil: 0, running: false, runT: 0, knocks: 0 },

    staticBurst: 0, flash: 0, shake: 0,
    creakT: 8, kitchenT: 4,
    phone: { started: false, active: false, t: 0, chars: 0 },
    jump: { who: 'freddy', t: 0 },
    winT: 0, overT: 0, diedHour: 0, menuT: 0,
    uiRects: [],
  };

  /* ---------- utils ---------- */

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const approach = (v, target, amt) =>
    v < target ? Math.min(target, v + amt) : Math.max(target, v - amt);
  const hourStr = (h) => (h === 0 ? '12 AM' : `${h} AM`);
  const viewedRoom = () => (G.monitorUp ? CAM_TO_ROOM[G.cam] : null);

  function wrapText(text, width) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > width) { lines.push(cur.trim()); cur = w; }
      else cur += ' ' + w;
    }
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }
  const PHONE_LINES = wrapText(PHONE_TEXT, 56);
  const PHONE_LEN = PHONE_TEXT.length;

  /* ---------- persistence ---------- */

  const SAVE_KEY = 'fnaf_tribute_v1';
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && typeof s.unlocked === 'number') G.save.unlocked = clamp(s.unlocked, 1, 7);
        if (s && typeof s.muted === 'boolean') { G.muted = s.muted; AudioKit.setMuted(s.muted); }
        if (s && Array.isArray(s.customAI)) G.customAI = s.customAI.map(v => clamp(v | 0, 0, 20));
      }
    } catch (e) { /* storage unavailable */ }
  }
  function saveSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        unlocked: G.save.unlocked, muted: G.muted, customAI: G.customAI,
      }));
    } catch (e) { /* storage unavailable */ }
  }

  /* ---------- flow ---------- */

  function resetAnimatronic(a) {
    a.room = 'stage'; a.timer = rand(-2, 0); a.inOffice = false;
    a.officeT = 0; a.forceAt = 0; a.graceT = 0; a.side = null;
  }

  function startNight(n, custom = false) {
    G.night = n; G.isCustom = custom;
    const ai = custom ? G.customAI : NIGHT_AI[clamp(n, 1, 6)];
    G.state = 'night';
    G.t = 0; G.hour = 0; G.paused = false;
    G.power = 100; G.usage = 1; G.powerOut = false;
    G.po = { phase: 0, t: 0, wait: rand(2, 4), dur1: rand(10, 17), dur2: rand(3, 8) };
    G.pan = 0.5;
    G.monitorUp = false; G.monitorAnim = 0; G.cam = '1A';
    G.doorL = { closed: false, anim: 0, light: false };
    G.doorR = { closed: false, anim: 0, light: false };
    resetAnimatronic(G.freddy); G.freddy.ai = ai[0];
    resetAnimatronic(G.bonnie); G.bonnie.ai = ai[1];
    resetAnimatronic(G.chica);  G.chica.ai = ai[2];
    G.foxy = { stage: 0, timer: rand(-2, 0), interval: 5.01, ai: ai[3], blockedUntil: 0, running: false, runT: 0, knocks: 0 };
    G.staticBurst = 0.6; G.flash = 0; G.shake = 0;
    G.creakT = rand(8, 16); G.kitchenT = rand(3, 6);
    G.phone = { started: false, active: false, t: 0, chars: 0 };
    AudioKit.ensure();
    AudioKit.tvStatic(false);
    AudioKit.musicBox(false);
    AudioKit.ambience(true);
  }

  function stopAllLoops() {
    AudioKit.ambience(false);
    AudioKit.lightLoop('L', false);
    AudioKit.lightLoop('R', false);
    AudioKit.musicBox(false);
    AudioKit.tvStatic(false);
  }

  function winNight() {
    G.state = 'win'; G.winT = 0;
    stopAllLoops();
    AudioKit.chime();
    if (!G.isCustom) {
      G.save.unlocked = clamp(Math.max(G.save.unlocked, G.night + 1), 1, 7);
      saveSave();
    }
  }

  function die(who) {
    if (G.state !== 'night') return;
    G.state = 'jump';
    G.jump = { who, t: 0 };
    G.diedHour = G.hour;
    G.monitorUp = false; G.monitorAnim = 0;
    G.shake = 1;
    stopAllLoops();
    AudioKit.scream();
  }

  function toMenu() {
    G.state = 'menu';
    stopAllLoops();
  }

  /* ---------- animatronic logic ---------- */

  function opportunity(a, dt) {
    a.timer += dt;
    if (a.timer >= a.interval) { a.timer -= a.interval; return true; }
    return false;
  }
  const aiRoll = (a) => Math.random() * 20 < a.ai;

  function afterMove(a, prev) {
    const d = DIST[a.room] != null ? DIST[a.room] : 3;
    AudioKit.step(0.1 + 0.38 * (1 - Math.min(d, 4) / 4));
    const vr = viewedRoom();
    if (vr && (vr === prev || vr === a.room)) G.staticBurst = Math.max(G.staticBurst, 0.8);
    if (a.room === 'ldoor' || a.room === 'rdoor') AudioKit.breath();
  }

  function enterOffice(a, side) {
    a.inOffice = true; a.room = 'office'; a.side = side;
    a.officeT = 0; a.graceT = 0; a.forceAt = rand(6, 12);
    const D = side === 'L' ? G.doorL : G.doorR;
    D.light = false;
    AudioKit.lightLoop(side, false);
    AudioKit.breath();
    G.flash = Math.max(G.flash, 0.25);
  }

  function updateBonnie(dt) {
    const b = G.bonnie;
    if (b.inOffice) return;
    if (!opportunity(b, dt) || !aiRoll(b)) return;
    if (b.room === 'ldoor') {
      if (G.doorL.closed) {
        b.room = 'dining'; b.timer = -3;
        AudioKit.knock(0.5);
      } else enterOffice(b, 'L');
    } else {
      const prev = b.room;
      b.room = choice(BONNIE_MOVES[b.room] || ['dining']);
      afterMove(b, prev);
    }
  }

  function updateChica(dt) {
    const c = G.chica;
    if (c.inOffice) return;
    if (!opportunity(c, dt) || !aiRoll(c)) return;
    if (c.room === 'rdoor') {
      if (G.doorR.closed) {
        c.room = 'restrooms'; c.timer = -3;
        AudioKit.knock(0.5);
      } else enterOffice(c, 'R');
    } else {
      const prev = c.room;
      c.room = choice(CHICA_MOVES[c.room] || ['dining']);
      afterMove(c, prev);
    }
  }

  function updateFreddy(dt) {
    const f = G.freddy;
    if (f.inOffice) return;
    if (!opportunity(f, dt)) return;
    if (viewedRoom() === f.room) return;           // being watched: stalled
    if (!aiRoll(f)) return;
    if (f.room === 'stage' && (G.bonnie.room === 'stage' || G.chica.room === 'stage')) return;
    if (f.room === 'ecorner') {
      if (G.doorR.closed) {
        f.room = 'ehall'; f.timer = -3;
        AudioKit.laugh();
      } else if (G.monitorUp) {
        enterOffice(f, 'R');
        AudioKit.laugh();
      }
      // door open + monitor down: he waits in the dark
    } else {
      const prev = f.room;
      const i = FREDDY_PATH.indexOf(f.room);
      f.room = FREDDY_PATH[Math.min(i + 1, FREDDY_PATH.length - 1)];
      AudioKit.laugh();
      afterMove(f, prev);
    }
  }

  function updateFoxy(dt) {
    const fx = G.foxy;
    if (fx.running) {
      fx.runT += dt;
      if (fx.runT >= FOXY_RUN_TIME) {
        fx.running = false;
        if (G.doorL.closed) {
          AudioKit.foxyBang();
          G.shake = Math.max(G.shake, 0.8);
          G.power = Math.max(0, G.power - (1 + 5 * fx.knocks));
          fx.knocks++;
          fx.stage = Math.random() < 0.5 ? 0 : 1;
          fx.timer = 0;
          fx.blockedUntil = G.t + rand(4, 10);
        } else {
          die('foxy');
        }
      }
      return;
    }
    if (G.monitorUp) return;                 // camera up: he won't move
    if (G.t < fx.blockedUntil) return;       // shy after the monitor dropped
    fx.timer += dt;
    if (fx.timer >= fx.interval) {
      fx.timer -= fx.interval;
      if (Math.random() * 20 < fx.ai) {
        fx.stage++;
        AudioKit.creak();
        if (fx.stage >= 4) {
          fx.running = true; fx.runT = 0;
          AudioKit.foxyRun();
        }
      }
    }
  }

  function updateIntruders(dt) {
    for (const a of [G.freddy, G.bonnie, G.chica]) {
      if (!a.inOffice) continue;
      a.officeT += dt;
      if (!G.monitorUp) {
        a.graceT += dt;
        if (a.graceT > 1.1) return die(a.name);
      } else if (a.officeT > a.forceAt) {
        return die(a.name);       // he pulls the monitor down himself
      }
    }
  }

  /* ---------- power out ---------- */

  function startPowerOut() {
    G.powerOut = true;
    G.po = { phase: 0, t: 0, wait: rand(2, 4), dur1: rand(10, 17), dur2: rand(3, 8) };
    G.monitorUp = false; G.monitorAnim = 0;
    G.doorL.closed = false; G.doorR.closed = false;
    G.doorL.light = false; G.doorR.light = false;
    G.usage = 0;
    AudioKit.powerDown();
    AudioKit.ambience(false);
    AudioKit.lightLoop('L', false);
    AudioKit.lightLoop('R', false);
    AudioKit.doorOpen();
  }

  function updatePowerOut(dt) {
    const p = G.po;
    p.t += dt;
    if (p.phase === 0 && p.t > p.wait) {
      p.phase = 1; p.t = 0;
      AudioKit.musicBox(true);
    } else if (p.phase === 1 && p.t > p.dur1) {
      p.phase = 2; p.t = 0;
      AudioKit.musicBox(false);
    } else if (p.phase === 2 && p.t > p.dur2) {
      die('freddy');
    }
  }

  /* ---------- hourly difficulty bumps ---------- */

  const bumpAI = (a, n) => { a.ai = clamp(a.ai + n, 0, 20); };
  function onHour(h) {
    if (h === 2) bumpAI(G.bonnie, 1);
    if (h === 3 || h === 4) {
      bumpAI(G.bonnie, 1); bumpAI(G.chica, 1); bumpAI(G.foxy, 1);
    }
  }

  /* ---------- phone call ---------- */

  function updatePhone(dt) {
    const ph = G.phone;
    if (G.night === 1 && !G.isCustom && !ph.started && G.t > 1.2) {
      ph.started = true; ph.active = true; ph.t = 0; ph.chars = 0;
      AudioKit.phoneRing();
    }
    if (!ph.active) return;
    ph.t += dt;
    if (ph.t > 4.6) {
      const target = clamp(Math.floor((ph.t - 4.6) / 0.045), 0, PHONE_LEN);
      if (target > ph.chars && target % 3 === 0) AudioKit.typeTick();
      ph.chars = target;
      if (ph.chars >= PHONE_LEN && ph.t > 4.6 + PHONE_LEN * 0.045 + 6) ph.active = false;
    }
  }

  /* ---------- ambient events ---------- */

  function ambientEvents(dt) {
    G.creakT -= dt;
    if (G.creakT <= 0) {
      G.creakT = rand(9, 22);
      if (!G.powerOut) AudioKit.creak();
    }
    if (G.freddy.room === 'kitchen' || G.chica.room === 'kitchen') {
      G.kitchenT -= dt;
      if (G.kitchenT <= 0) {
        G.kitchenT = rand(2.5, 6);
        AudioKit.clang(G.monitorUp && G.cam === '6' ? 0.4 : 0.14);
      }
    }
  }

  /* ---------- night update ---------- */

  function updateNight(dt) {
    if (G.paused) return;
    dt *= G.warp;
    G.t += dt;
    AudioKit.update();

    const hour = Math.floor(G.t / HOUR_LEN);
    while (G.hour < hour && G.hour < NIGHT_HOURS) { G.hour++; onHour(G.hour); }
    if (G.t >= NIGHT_HOURS * HOUR_LEN) return winNight();

    updatePhone(dt);

    // edge / key panning (only with the monitor down)
    if (!G.monitorUp) {
      if (keys.has('ArrowLeft'))  G.pan = clamp(G.pan - dt * 0.85, 0, 1);
      if (keys.has('ArrowRight')) G.pan = clamp(G.pan + dt * 0.85, 0, 1);
      if (G.mouseIn && !G.dragging) {
        const mx = G.mouse.x;
        if (mx < 210) G.pan = clamp(G.pan - dt * 1.35 * (1 - mx / 210), 0, 1);
        if (mx > W - 210) G.pan = clamp(G.pan + dt * 1.35 * (1 - (W - mx) / 210), 0, 1);
      }
    }

    if (!G.powerOut) {
      G.usage = 1 + (G.doorL.closed ? 1 : 0) + (G.doorR.closed ? 1 : 0) +
        (G.doorL.light ? 1 : 0) + (G.doorR.light ? 1 : 0) + (G.monitorUp ? 1 : 0);
      G.power -= (G.usage * dt / POWER_BAR_SEC) * (1 + (G.night - 1) * 0.045);
      if (G.power <= 0) {
        G.power = 0;
        startPowerOut();
      } else {
        updateBonnie(dt); if (G.state !== 'night') return;
        updateChica(dt);  if (G.state !== 'night') return;
        updateFreddy(dt); if (G.state !== 'night') return;
        updateFoxy(dt);   if (G.state !== 'night') return;
        updateIntruders(dt); if (G.state !== 'night') return;
      }
    } else {
      updatePowerOut(dt);
      if (G.state !== 'night') return;
    }

    G.doorL.anim = approach(G.doorL.anim, G.doorL.closed ? 1 : 0, dt * 5);
    G.doorR.anim = approach(G.doorR.anim, G.doorR.closed ? 1 : 0, dt * 5);
    G.monitorAnim = approach(G.monitorAnim, G.monitorUp ? 1 : 0, dt * 7);

    G.staticBurst = Math.max(0, G.staticBurst - dt * 2.2);
    G.flash = Math.max(0, G.flash - dt * 2.5);
    G.shake = Math.max(0, G.shake - dt * 2);

    ambientEvents(dt);
  }

  /* ---------- interactions ---------- */

  const sideBlocked = (side) =>
    [G.freddy, G.bonnie, G.chica].some(a => a.inOffice && a.side === side);

  function toggleMonitor() {
    if (G.state !== 'night' || G.paused || G.powerOut) return;
    G.monitorUp = !G.monitorUp;
    if (G.monitorUp) {
      AudioKit.camUp();
      G.doorL.light = false; G.doorR.light = false;
      AudioKit.lightLoop('L', false);
      AudioKit.lightLoop('R', false);
      G.staticBurst = Math.max(G.staticBurst, 0.5);
    } else {
      AudioKit.camDown();
      G.foxy.blockedUntil = G.t + rand(1, 7);
      G.staticBurst = Math.max(G.staticBurst, 0.3);
    }
  }

  function pressDoor(side) {
    if (G.state !== 'night' || G.paused || G.monitorUp) return;
    if (G.powerOut || sideBlocked(side)) { AudioKit.buzzErr(); return; }
    const D = side === 'L' ? G.doorL : G.doorR;
    D.closed = !D.closed;
    if (D.closed) AudioKit.doorClose(); else AudioKit.doorOpen();
  }

  function pressLight(side) {
    if (G.state !== 'night' || G.paused || G.monitorUp) return;
    if (G.powerOut || sideBlocked(side)) { AudioKit.buzzErr(); return; }
    const D = side === 'L' ? G.doorL : G.doorR;
    D.light = !D.light;
    AudioKit.lightLoop(side, D.light);
    AudioKit.uiClick();
  }

  const inStripZone = (p) => p.y > 660 && p.x > 430 && p.x < 850;

  function officeClick(p) {
    if (inStripZone(p)) { toggleMonitor(); return; }
    if (G.monitorUp) return;
    const panX = G.pan * (Art.SCENE_W - W);
    const sx = p.x + panX, sy = p.y;
    for (const side of ['L', 'R']) {
      const b = side === 'L' ? Art.OFF.btnL : Art.OFF.btnR;
      if (sx >= b.x && sx <= b.x + b.w) {
        if (sy >= b.doorY && sy <= b.doorY + b.h) { pressDoor(side); return; }
        if (sy >= b.lightY && sy <= b.lightY + b.h) { pressLight(side); return; }
      }
    }
  }

  /* ---------- UI actions ---------- */

  function uiAction(id) {
    const [scope, verb, arg] = id.split(':');
    if (scope === 'menu') {
      AudioKit.uiClick();
      if (verb === 'new') startNight(1);
      else if (verb === 'continue') startNight(Math.min(G.save.unlocked, 6));
      else if (verb === 'night') startNight(parseInt(arg, 10));
      else if (verb === 'custom') G.state = 'custom';
      else if (verb === 'how') G.state = 'how';
      else if (verb === 'mute') {
        G.muted = !G.muted; AudioKit.setMuted(G.muted); saveSave();
      }
    } else if (scope === 'how' && verb === 'back') { AudioKit.uiClick(); G.state = 'menu'; }
    else if (scope === 'cust') {
      AudioKit.uiClick();
      if (verb === 'back') G.state = 'menu';
      else if (verb === 'start') startNight(7, true);
      else if (verb === 'max') G.customAI = [20, 20, 20, 20];
      else if (verb === 'minus') G.customAI[+arg] = clamp(G.customAI[+arg] - 1, 0, 20);
      else if (verb === 'plus') G.customAI[+arg] = clamp(G.customAI[+arg] + 1, 0, 20);
      if (verb === 'start' || verb === 'back') saveSave();
    } else if (scope === 'cam') {
      if (verb !== G.cam) {
        G.cam = verb;
        AudioKit.blip();
        G.staticBurst = Math.max(G.staticBurst, 0.55);
      }
    } else if (scope === 'phone') {
      G.phone.active = false;
      AudioKit.uiClick();
    }
  }

  /* ---------- post-processing assets ---------- */

  const noiseFrames = [];
  (function buildNoise() {
    for (let n = 0; n < 12; n++) {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 180;
      const cc = c.getContext('2d');
      const img = cc.createImageData(320, 180);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      cc.putImageData(img, 0, 0);
      noiseFrames.push(c);
    }
  })();

  const scanCanvas = (() => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const cc = c.getContext('2d');
    cc.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < H; y += 3) cc.fillRect(0, y, W, 1);
    return c;
  })();

  const vigCanvas = (() => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const cc = c.getContext('2d');
    const g = cc.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.85);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.6)');
    cc.fillStyle = g; cc.fillRect(0, 0, W, H);
    return c;
  })();

  function postFX(tNow) {
    let a = 0.05;
    if (G.state === 'menu') a = 0.11;
    else if (G.state === 'night') a = G.monitorAnim > 0.5 ? 0.13 : 0.045;
    else if (G.state === 'jump') a = 0.16;
    else if (G.state === 'over') a = 0.2 + Math.random() * 0.08;
    else if (G.state === 'custom' || G.state === 'how') a = 0.07;
    a += G.staticBurst * 0.32;

    ctx.globalAlpha = clamp(a, 0, 0.75);
    ctx.drawImage(noiseFrames[(Math.random() * noiseFrames.length) | 0], 0, 0, W, H);
    ctx.globalAlpha = 1;

    // rolling band
    const by = ((tNow * 130) % (H + 260)) - 130;
    const bg = ctx.createLinearGradient(0, by - 70, 0, by + 70);
    bg.addColorStop(0, 'rgba(255,255,255,0)');
    bg.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    bg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, by - 70, W, 140);

    ctx.globalAlpha = 0.55;
    ctx.drawImage(scanCanvas, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(vigCanvas, 0, 0);

    if (G.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${G.flash * 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  /* ---------- render: night ---------- */

  function renderCamView(anim) {
    const e = anim * anim * (3 - 2 * anim);
    ctx.save();
    ctx.translate(0, H * (1 - e));
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const panOsc = Math.sin(G.t * 0.42) * 22;
    ctx.save();
    ctx.translate(panOsc, 0);
    Art.drawRoom(ctx, G.cam, G, G.t);
    ctx.restore();

    // cam HUD
    if (Math.floor(G.t * 2) % 2 === 0) {
      ctx.fillStyle = '#d33';
      ctx.beginPath(); ctx.arc(46, 46, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(235,235,240,0.92)';
    ctx.font = 'bold 30px "Courier New",monospace';
    ctx.textAlign = 'left';
    ctx.fillText('REC', 66, 56);
    ctx.font = 'bold 26px "Courier New",monospace';
    ctx.fillText(`CAM ${G.cam}`, 34, 100);
    ctx.font = '20px "Courier New",monospace';
    ctx.fillStyle = 'rgba(235,235,240,0.7)';
    ctx.fillText(CAM_NAME[G.cam], 34, 128);

    // map panel
    ctx.fillStyle = 'rgba(8,8,14,0.82)';
    Art.rr(ctx, MAP_X, MAP_Y, MAP_W, MAP_H, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(160,160,190,0.25)'; ctx.lineWidth = 2;
    Art.rr(ctx, MAP_X, MAP_Y, MAP_W, MAP_H, 10); ctx.stroke();
    // office marker
    ctx.fillStyle = '#20202c';
    ctx.fillRect(MAP_X + 168, MAP_Y + 232, 44, 36);
    ctx.fillStyle = 'rgba(220,220,230,0.5)';
    ctx.font = '11px Arial'; ctx.textAlign = 'center';
    ctx.fillText('YOU', MAP_X + 190, MAP_Y + 254);
    for (const [id, r] of Object.entries(MAP_BTNS)) {
      const x = MAP_X + r[0], y = MAP_Y + r[1];
      const active = id === G.cam;
      const blink = active && Math.floor(G.t * 3) % 2 === 0;
      ctx.fillStyle = active ? (blink ? '#3d7a44' : '#2d5a34') : '#23232e';
      Art.rr(ctx, x, y, r[2], r[3], 5); ctx.fill();
      ctx.strokeStyle = active ? '#79c283' : 'rgba(170,170,200,0.35)';
      ctx.lineWidth = active ? 2.5 : 1.5;
      Art.rr(ctx, x, y, r[2], r[3], 5); ctx.stroke();
      ctx.fillStyle = active ? '#d7f2da' : 'rgba(210,210,225,0.75)';
      ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
      ctx.fillText(id, x + r[2] / 2, y + r[3] / 2 + 5);
      G.uiRects.push({ id: 'cam:' + id, x, y, w: r[2], h: r[3] });
    }
    // tablet frame
    ctx.strokeStyle = 'rgba(30,30,38,0.95)'; ctx.lineWidth = 26;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.strokeStyle = 'rgba(90,90,110,0.5)'; ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.restore();
    ctx.restore();
  }

  function renderHUD() {
    // power
    if (!G.powerOut) {
      ctx.textAlign = 'left';
      ctx.font = 'bold 24px "Courier New",monospace';
      ctx.fillStyle = G.power < 20 ? 'rgba(255,110,110,0.95)' : 'rgba(230,230,235,0.9)';
      ctx.fillText(`POWER LEFT: ${Math.max(0, Math.ceil(G.power))}%`, 26, H - 56);
      ctx.font = 'bold 20px "Courier New",monospace';
      ctx.fillStyle = 'rgba(230,230,235,0.75)';
      ctx.fillText('USAGE:', 26, H - 26);
      for (let i = 0; i < Math.min(5, G.usage); i++) {
        ctx.fillStyle = i < 2 ? '#6fd36f' : i < 3 ? '#ddd05a' : '#e05a5a';
        ctx.fillRect(118 + i * 22, H - 42, 16, 20);
      }
      // monitor strip
      const pulse = 0.4 + 0.2 * Math.sin(G.t * 3.2);
      ctx.fillStyle = `rgba(255,255,255,${pulse})`;
      ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
      ctx.fillText(G.monitorUp ? '▼   CAMERA   ▼' : '▲   CAMERA   ▲', W / 2, H - 18);
      ctx.strokeStyle = `rgba(255,255,255,${pulse * 0.7})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 200, H - 44, 400, 36);
    }
    // clock
    ctx.textAlign = 'right';
    ctx.font = 'bold 34px "Courier New",monospace';
    ctx.fillStyle = 'rgba(235,235,240,0.92)';
    ctx.fillText(hourStr(G.hour), W - 28, 52);
    ctx.font = '20px "Courier New",monospace';
    ctx.fillStyle = 'rgba(235,235,240,0.6)';
    ctx.fillText(G.isCustom ? 'Custom Night' : `Night ${G.night}`, W - 28, 80);
  }

  function renderPhone() {
    const ph = G.phone;
    if (!ph.active) return;
    const bx = 24, by = 92, bw = 560;
    const shown = [];
    let left = ph.chars;
    for (const line of PHONE_LINES) {
      if (left <= 0) break;
      shown.push(line.slice(0, left));
      left -= line.length + 1;
    }
    const bh = 56 + PHONE_LINES.length * 21;
    ctx.fillStyle = 'rgba(6,6,12,0.78)';
    Art.rr(ctx, bx, by, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(160,160,190,0.3)'; ctx.lineWidth = 2;
    Art.rr(ctx, bx, by, bw, bh, 10); ctx.stroke();
    ctx.fillStyle = 'rgba(140,200,140,0.9)';
    ctx.font = 'bold 16px "Courier New",monospace';
    ctx.textAlign = 'left';
    const ringing = ph.t < 4.6;
    ctx.fillText(ringing ? '☎ INCOMING CALL...' : '☎ PHONE (recorded message)', bx + 16, by + 26);
    ctx.fillStyle = 'rgba(225,225,230,0.85)';
    ctx.font = '15px "Courier New",monospace';
    shown.forEach((l, i) => ctx.fillText(l, bx + 16, by + 52 + i * 21));
    // dismiss button
    ctx.fillStyle = 'rgba(200,90,90,0.85)';
    ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center';
    ctx.fillText('✕', bx + bw - 20, by + 26);
    G.uiRects.push({ id: 'phone:x', x: bx + bw - 36, y: by + 6, w: 32, h: 32 });
  }

  function renderIntro() {
    if (G.t > 4.2) return;
    const a = G.t < 3 ? 1 : (4.2 - G.t) / 1.2;
    ctx.fillStyle = `rgba(0,0,0,${a * 0.55})`;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgba(235,235,240,${a})`;
    ctx.font = 'bold 58px "Courier New",monospace';
    ctx.textAlign = 'center';
    ctx.fillText('12:00 AM', W / 2, H / 2 - 16);
    ctx.font = '30px "Courier New",monospace';
    ctx.fillStyle = `rgba(235,235,240,${a * 0.75})`;
    ctx.fillText(G.isCustom ? 'Custom Night' : `Night ${G.night}`, W / 2, H / 2 + 34);
  }

  function renderNight() {
    if (G.monitorAnim < 0.999) Art.drawOffice(ctx, G, G.t);
    if (G.monitorAnim > 0.001 && !G.powerOut) renderCamView(G.monitorAnim);
    renderHUD();
    renderPhone();
    renderIntro();
  }

  /* ---------- render: jumpscare / game over / win ---------- */

  function renderJump() {
    const j = G.jump;
    const p = clamp(j.t / 0.8, 0, 1);
    const e = p * p;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    if (j.t < 1.0) {
      const s = 130 + e * 310;
      const jx = W / 2 + rand(-1, 1) * 26 * (0.3 + e);
      const jy = H / 2 + 60 + rand(-1, 1) * 22 * (0.3 + e);
      const opts = { jaw: 0.85 + 0.15 * Math.sin(j.t * 55), eyes: 'glow', tilt: rand(-0.06, 0.06) };
      if (j.who === 'foxy') opts.patchUp = true;
      Art.drawChar(ctx, j.who, jx, jy, s, opts);
    }
  }

  function renderOver() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(200,200,205,0.9)';
    ctx.font = 'bold 84px "Courier New",monospace';
    ctx.fillText('GAME OVER', W / 2, H / 2 - 30);
    ctx.font = '24px "Courier New",monospace';
    ctx.fillStyle = 'rgba(200,200,205,0.6)';
    ctx.fillText(
      `${G.jump.who.toUpperCase()} got you at ${hourStr(G.diedHour)} on ${G.isCustom ? 'the Custom Night' : 'Night ' + G.night}.`,
      W / 2, H / 2 + 26);
    if (G.overT > 0.8) {
      ctx.fillStyle = `rgba(200,200,205,${0.4 + 0.2 * Math.sin(G.overT * 4)})`;
      ctx.font = '22px "Courier New",monospace';
      ctx.fillText('click to continue', W / 2, H / 2 + 90);
    }
  }

  function renderPaycheck() {
    const cx = W / 2, cy = H / 2 + 100;
    const cw = 560, ch = 220;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.015);
    Art.rr(ctx, -cw / 2, -ch / 2, cw, ch, 6);
    ctx.fillStyle = '#ddd5b8'; ctx.fill();
    ctx.strokeStyle = '#8a8264'; ctx.lineWidth = 3;
    Art.rr(ctx, -cw / 2, -ch / 2, cw, ch, 6); ctx.stroke();
    ctx.fillStyle = '#3c3626'; ctx.textAlign = 'left';
    if (G.isCustom) {
      ctx.font = 'bold 26px Georgia,serif';
      ctx.textAlign = 'center';
      ctx.fillText('NOTICE OF TERMINATION', 0, -ch / 2 + 46);
      ctx.font = '18px Georgia,serif';
      ctx.fillText('Reason: tampering with the animatronics.', 0, -ch / 2 + 92);
      ctx.fillText('(also: odor)', 0, -ch / 2 + 120);
      ctx.font = 'italic 18px Georgia,serif';
      ctx.fillText('— Fazbear Entertainment', 0, -ch / 2 + 168);
    } else {
      ctx.font = 'bold 22px Georgia,serif';
      ctx.fillText("FREDDY FAZBEAR'S PIZZA", -cw / 2 + 24, -ch / 2 + 40);
      ctx.font = '16px Georgia,serif';
      ctx.fillText('PAY TO THE ORDER OF:  Mike Schmidt', -cw / 2 + 24, -ch / 2 + 84);
      ctx.font = 'bold 34px Georgia,serif';
      ctx.fillText(G.night === 5 ? '$120.50' : '$127.00', cw / 2 - 190, -ch / 2 + 90);
      ctx.font = '15px Georgia,serif';
      ctx.fillText(G.night === 5 ? 'one week — night watch' : 'incl. overtime', -cw / 2 + 24, -ch / 2 + 116);
      ctx.font = 'italic 15px Georgia,serif';
      ctx.fillText('memo: do not discuss the animatronics', -cw / 2 + 24, -ch / 2 + 168);
    }
    ctx.restore();
  }

  function renderWin() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    const showSix = G.winT > 0.9;
    ctx.fillStyle = 'rgba(240,240,245,0.95)';
    ctx.font = 'bold 110px "Courier New",monospace';
    ctx.fillText(showSix ? '6:00 AM' : '5:59 AM', W / 2, 200);
    if (showSix) {
      ctx.font = 'bold 34px "Courier New",monospace';
      ctx.fillStyle = 'rgba(240,240,245,0.8)';
      ctx.fillText(G.isCustom ? 'CUSTOM NIGHT COMPLETE' : `NIGHT ${G.night} COMPLETE`, W / 2, 268);
      const showCheck = G.night === 5 || G.night === 6 || G.isCustom;
      if (G.winT > 1.6 && showCheck) renderPaycheck();
      if (G.winT > 1.6) {
        ctx.fillStyle = `rgba(240,240,245,${0.4 + 0.2 * Math.sin(G.winT * 4)})`;
        ctx.font = '22px "Courier New",monospace';
        ctx.fillText(
          !G.isCustom && G.night < 6 ? 'click for the next night' : 'click to continue',
          W / 2, H - 60);
      }
    }
  }

  /* ---------- render: menus ---------- */

  function menuItem(label, x, y, id, size = 26) {
    ctx.font = `bold ${size}px "Courier New",monospace`;
    ctx.textAlign = 'left';
    const w = ctx.measureText(label).width;
    const hover = G.mouse.x >= x - 10 && G.mouse.x <= x + w + 40 &&
      G.mouse.y >= y - size && G.mouse.y <= y + 10;
    ctx.fillStyle = hover ? '#fff' : 'rgba(200,200,205,0.75)';
    ctx.fillText((hover ? '>> ' : '   ') + label, x, y);
    G.uiRects.push({ id, x: x - 10, y: y - size, w: w + 60, h: size + 14 });
  }

  function renderMenu() {
    G.menuT += 1 / 60;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    // flickering freddy
    const alt = Math.floor(G.menuT * 7) % 23 === 0;
    const a = 0.55 + Math.random() * 0.2;
    ctx.save();
    ctx.globalAlpha = a;
    Art.drawChar(ctx, 'freddy', 950, 350, 240, { eyes: alt ? 'glow' : 'black', jaw: alt ? 0.35 : 0.05 });
    ctx.restore();

    ctx.fillStyle = 'rgba(230,230,235,0.95)';
    ctx.textAlign = 'left';
    ctx.font = '900 74px Arial, sans-serif';
    ctx.fillText('FIVE', 90, 150);
    ctx.fillText('NIGHTS', 90, 224);
    ctx.fillText('AT', 90, 298);
    ctx.fillText("FREDDY'S", 90, 372);
    // stars for progress
    const stars = (G.save.unlocked >= 6 ? 1 : 0) + (G.save.unlocked >= 7 ? 1 : 0);
    if (stars > 0) {
      ctx.fillStyle = '#e8d75a';
      ctx.font = '30px Arial';
      ctx.fillText('★'.repeat(stars), 92, 410);
    }

    let y = 470;
    if (G.save.unlocked > 1) { menuItem(`CONTINUE — NIGHT ${Math.min(G.save.unlocked, 6)}`, 90, y, 'menu:continue'); y += 44; }
    menuItem('NEW GAME', 90, y, 'menu:new'); y += 44;
    if (G.save.unlocked >= 7) { menuItem('CUSTOM NIGHT', 90, y, 'menu:custom'); y += 44; }
    menuItem('HOW TO PLAY', 90, y, 'menu:how'); y += 44;
    menuItem(`SOUND: ${G.muted ? 'OFF' : 'ON'}`, 90, y, 'menu:mute'); y += 52;

    // night chips
    ctx.font = '18px "Courier New",monospace';
    ctx.fillStyle = 'rgba(200,200,205,0.55)';
    ctx.fillText('NIGHT SELECT:', 90, y);
    const maxN = Math.min(G.save.unlocked, 6);
    for (let n = 1; n <= 6; n++) {
      const cx2 = 90 + (n - 1) * 52, cy2 = y + 16;
      const open = n <= maxN;
      ctx.fillStyle = open ? 'rgba(60,60,74,0.9)' : 'rgba(28,28,34,0.9)';
      Art.rr(ctx, cx2, cy2, 42, 42, 6); ctx.fill();
      ctx.strokeStyle = open ? 'rgba(210,210,225,0.5)' : 'rgba(210,210,225,0.12)';
      ctx.lineWidth = 2;
      Art.rr(ctx, cx2, cy2, 42, 42, 6); ctx.stroke();
      ctx.fillStyle = open ? 'rgba(235,235,240,0.9)' : 'rgba(235,235,240,0.2)';
      ctx.font = 'bold 22px "Courier New",monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(n), cx2 + 21, cy2 + 29);
      ctx.textAlign = 'left';
      if (open) G.uiRects.push({ id: `menu:night:${n}`, x: cx2, y: cy2, w: 42, h: 42 });
    }

    ctx.fillStyle = 'rgba(150,150,160,0.5)';
    ctx.font = '14px "Courier New",monospace';
    ctx.fillText('A non-commercial fan tribute to Scott Cawthon\'s Five Nights at Freddy\'s.', 24, H - 40);
    ctx.fillText('All code, art & audio are original and generated procedurally.', 24, H - 20);
    ctx.textAlign = 'right';
    ctx.fillText('v1.0', W - 20, H - 20);
  }

  function renderHow() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(235,235,240,0.95)';
    ctx.font = 'bold 44px "Courier New",monospace';
    ctx.fillText('HOW TO PLAY', 90, 96);
    const lines = [
      ['CONTROLS', true],
      ['· Move the mouse to the screen edges (or ←/→, or drag) to look around.', false],
      ['· Bottom bar or SPACE — raise / lower the camera monitor.', false],
      ['· Q / E — left / right door.   A / D — left / right light.', false],
      ['· M — mute.   P — pause.', false],
      ['', false],
      ['SURVIVAL', true],
      ['· You are the night guard, 12 AM to 6 AM. The characters roam.', false],
      ['· Bonnie favors the LEFT door, Chica the RIGHT. Check the door', false],
      ['  lights — if someone is standing there, shut the door.', false],
      ['· Doors, lights and cameras all drain POWER. At 0% you sit in the', false],
      ['  dark... and Freddy likes the dark.', false],
      ['· Watch Pirate Cove (CAM 1C). If Foxy leaves, slam the LEFT door.', false],
      ['· Freddy advances while you watch the cameras. Viewing his room', false],
      ['  stalls him. Never let him linger at the East Hall corner.', false],
      ['· Doors stay useless once someone is inside. Do not let them in.', false],
    ];
    let y = 150;
    for (const [l, head] of lines) {
      ctx.font = head ? 'bold 24px "Courier New",monospace' : '19px "Courier New",monospace';
      ctx.fillStyle = head ? 'rgba(230,200,120,0.9)' : 'rgba(220,220,228,0.82)';
      ctx.fillText(l, 90, y);
      y += head ? 34 : 28;
    }
    menuItem('BACK', 90, H - 50, 'how:back');
  }

  function renderCustom() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(235,235,240,0.95)';
    ctx.font = 'bold 44px "Courier New",monospace';
    ctx.fillText('CUSTOM NIGHT', W / 2, 90);
    ctx.font = '19px "Courier New",monospace';
    ctx.fillStyle = 'rgba(200,200,210,0.6)';
    ctx.fillText('Set each character\'s A.I. level.  0 = dormant, 20 = nightmare.', W / 2, 128);

    const names = ['FREDDY', 'BONNIE', 'CHICA', 'FOXY'];
    const whos = ['freddy', 'bonnie', 'chica', 'foxy'];
    for (let i = 0; i < 4; i++) {
      const cx = 250 + i * 260, cy = 300;
      Art.drawChar(ctx, whos[i], cx, cy, 62, {});
      ctx.fillStyle = 'rgba(225,225,232,0.9)';
      ctx.font = 'bold 24px "Courier New",monospace';
      ctx.fillText(names[i], cx, cy + 130);
      ctx.font = 'bold 46px "Courier New",monospace';
      ctx.fillText(String(G.customAI[i]), cx, cy + 190);
      for (const [sym, id, dx] of [['−', `cust:minus:${i}`, -84], ['+', `cust:plus:${i}`, 40]]) {
        Art.rr(ctx, cx + dx, cy + 152, 44, 44, 8);
        ctx.fillStyle = 'rgba(52,52,66,0.95)'; ctx.fill();
        ctx.strokeStyle = 'rgba(210,210,230,0.4)'; ctx.lineWidth = 2;
        Art.rr(ctx, cx + dx, cy + 152, 44, 44, 8); ctx.stroke();
        ctx.fillStyle = '#eee';
        ctx.font = 'bold 30px Arial';
        ctx.fillText(sym, cx + dx + 22, cy + 184);
        G.uiRects.push({ id, x: cx + dx, y: cy + 152, w: 44, h: 44 });
      }
    }
    ctx.textAlign = 'left';
    menuItem('START NIGHT', 90, H - 110, 'cust:start', 30);
    menuItem('GOLDEN MODE (ALL 20)', 90, H - 62, 'cust:max', 20);
    menuItem('BACK', W - 260, H - 62, 'cust:back', 20);
  }

  function renderPause() {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(235,235,240,0.9)';
    ctx.font = 'bold 52px "Courier New",monospace';
    ctx.fillText('PAUSED', W / 2, H / 2 - 10);
    ctx.font = '22px "Courier New",monospace';
    ctx.fillStyle = 'rgba(235,235,240,0.6)';
    ctx.fillText('press P or click to resume', W / 2, H / 2 + 40);
  }

  /* ---------- main loop ---------- */

  let last = performance.now();
  let elapsed = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;

    if (G.state === 'night') updateNight(dt);
    else if (G.state === 'jump') {
      G.jump.t += dt;
      G.shake = 0.8;
      if (G.jump.t > 1.25) { G.state = 'over'; G.overT = 0; G.shake = 0; AudioKit.tvStatic(true); }
    } else if (G.state === 'over') G.overT += dt;
    else if (G.state === 'win') G.winT += dt;

    render();
    requestAnimationFrame(frame);
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (G.shake > 0.01) {
      ctx.translate(rand(-9, 9) * G.shake, rand(-9, 9) * G.shake);
    }
    G.uiRects.length = 0;
    switch (G.state) {
      case 'menu': renderMenu(); break;
      case 'night': renderNight(); break;
      case 'jump': renderJump(); break;
      case 'over': renderOver(); break;
      case 'win': renderWin(); break;
      case 'custom': renderCustom(); break;
      case 'how': renderHow(); break;
    }
    postFX(elapsed);
    if (G.paused && G.state === 'night') renderPause();
    ctx.restore();
  }

  /* ---------- input ---------- */

  const keys = new Set();

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - r.left) / r.width) * W, 0, W),
      y: clamp(((e.clientY - r.top) / r.height) * H, 0, H),
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(e);
    G.mouseIn = true;
    if (G.dragging && G.state === 'night' && !G.monitorUp && !G.paused) {
      const dx = p.x - G.dragX;
      G.pan = clamp(G.pan - dx / (Art.SCENE_W - W) * 1.6, 0, 1);
    }
    G.dragX = p.x;
    G.mouse = p;
    // hover strip: edge-triggered monitor flip
    if (G.state === 'night' && !G.paused && e.pointerType !== 'touch') {
      const inS = inStripZone(p);
      if (inS && !G.inStrip) toggleMonitor();
      G.inStrip = inS;
    }
  });
  canvas.addEventListener('pointerleave', () => { G.mouseIn = false; G.inStrip = false; });
  canvas.addEventListener('pointerup', () => { G.dragging = false; });

  canvas.addEventListener('pointerdown', (e) => {
    AudioKit.ensure();
    const p = toLogical(e);
    G.mouse = p; G.mouseIn = true;
    if (G.paused && G.state === 'night') { G.paused = false; AudioKit.resume(); return; }
    // generic UI rects (menus, cam map, phone)
    for (let i = G.uiRects.length - 1; i >= 0; i--) {
      const r = G.uiRects[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        uiAction(r.id);
        return;
      }
    }
    if (G.state === 'night') {
      if (e.pointerType === 'touch' && inStripZone(p)) { toggleMonitor(); return; }
      officeClick(p);
      if (!G.monitorUp) { G.dragging = true; G.dragX = p.x; }
    } else if (G.state === 'over') {
      if (G.overT > 0.5) toMenu();
    } else if (G.state === 'win') {
      if (G.winT > 1.4) {
        if (G.isCustom || G.night >= 6) toMenu();
        else startNight(G.night + 1);
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    AudioKit.ensure();
    keys.add(e.key);
    const k = e.key.toLowerCase();
    if (G.state === 'night') {
      if (G.paused) { if (k === 'p' || k === 'escape') { G.paused = false; AudioKit.resume(); } return; }
      if (e.key === ' ' || k === 's') toggleMonitor();
      else if (k === 'q') pressDoor('L');
      else if (k === 'e') pressDoor('R');
      else if (k === 'a') pressLight('L');
      else if (k === 'd') pressLight('R');
      else if (k === 'p' || k === 'escape') { G.paused = true; AudioKit.suspend(); }
      else if (k === 'enter' && G.phone.active) G.phone.active = false;
    } else if (G.state === 'over' && G.overT > 0.5 && (e.key === ' ' || k === 'enter')) toMenu();
    else if (G.state === 'win' && G.winT > 1.4 && (e.key === ' ' || k === 'enter')) {
      if (G.isCustom || G.night >= 6) toMenu(); else startNight(G.night + 1);
    } else if ((G.state === 'how' || G.state === 'custom') && k === 'escape') G.state = 'menu';
    if (k === 'm') { G.muted = !G.muted; AudioKit.setMuted(G.muted); saveSave(); }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && G.state === 'night' && !G.paused) {
      G.paused = true;
      AudioKit.suspend();
    }
  });

  /* ---------- sizing ---------- */

  function resize() {
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = `${Math.floor(W * scale)}px`;
    canvas.style.height = `${Math.floor(H * scale)}px`;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * DPR;
    canvas.height = H * DPR;
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- debug hooks (open with #debug) ---------- */

  if (location.hash.includes('debug')) {
    window.FNAF = {
      G, startNight, winNight, die,
      warp: (x) => { G.warp = x; },
      hour: (h) => { G.t = h * HOUR_LEN; G.hour = h; },
      power: (p) => { G.power = p; },
      place: (who, room) => { G[who].room = room; },
      foxyStage: (s) => { G.foxy.stage = s; },
      unlockAll: () => { G.save.unlocked = 7; saveSave(); },
    };
  }

  /* ---------- boot ---------- */

  loadSave();
  requestAnimationFrame(frame);
})();
