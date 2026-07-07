/* ============================================================
   FNAF Fan Tribute — procedural audio engine (WebAudio only)
   All sounds are synthesized at runtime; there are no audio files.
   ============================================================ */
'use strict';

const AudioKit = (() => {
  let ctx = null, master = null;
  let muted = false;
  let noiseBuf = null;
  const live = {};                       // named looping sounds
  const mb = { on: false, next: 0, i: 0 }; // music box scheduler

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { ctx = null; return false; }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.85;
    master.connect(ctx.destination);
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  const now = () => (ctx ? ctx.currentTime : 0);
  function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.85; }
  function isMuted() { return muted; }
  function suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }
  function resume()  { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); }

  /* ---------- primitive builders ---------- */

  function tone({ f = 440, f1 = null, type = 'sine', at = 0, dur = 0.2, vol = 0.2, a = 0.005, lp = 0, dest = null } = {}) {
    if (!ctx) return;
    const t0 = now() + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(1, f), t0);
    if (f1 != null) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let head = o;
    if (lp > 0) {
      const fl = ctx.createBiquadFilter();
      fl.type = 'lowpass'; fl.frequency.value = lp;
      o.connect(fl); head = fl;
    }
    head.connect(g); g.connect(dest || master);
    o.start(t0); o.stop(t0 + dur + 0.08);
  }

  function noiseHit({ at = 0, dur = 0.3, vol = 0.3, type = 'lowpass', f = 1000, f1 = null, q = 0.8 } = {}) {
    if (!ctx) return;
    const t0 = now() + at;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = type; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q;
    if (f1 != null) fl.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(master);
    s.start(t0); s.stop(t0 + dur + 0.1);
  }

  function startLoop(name, build) { if (!ctx || live[name]) return; live[name] = build(); }
  function stopLoop(name) {
    const L = live[name]; if (!L) return;
    try { L.stop(); } catch (e) { /* already stopped */ }
    delete live[name];
  }

  function distCurve(k) {
    const n = 256, c = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      c[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
    }
    return c;
  }

  /* ---------- ambience loops ---------- */

  function ambience(on) {
    if (!ctx) return;
    if (!on) { stopLoop('amb'); return; }
    startLoop('amb', () => {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
      g.gain.linearRampToValueAtTime(1, now() + 1.2);
      // office fan
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 330; f.Q.value = 1.3;
      const fg = ctx.createGain(); fg.gain.value = 0.05;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 14;
      const lg = ctx.createGain(); lg.gain.value = 0.016;
      lfo.connect(lg); lg.connect(fg.gain);
      s.connect(f); f.connect(fg); fg.connect(g);
      // low room rumble
      const s2 = ctx.createBufferSource(); s2.buffer = noiseBuf; s2.loop = true;
      const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 110;
      const g2 = ctx.createGain(); g2.gain.value = 0.06;
      s2.connect(f2); f2.connect(g2); g2.connect(g);
      // mains hum
      const h = ctx.createOscillator(); h.type = 'sine'; h.frequency.value = 55;
      const hg = ctx.createGain(); hg.gain.value = 0.016;
      h.connect(hg); hg.connect(g);
      s.start(); s2.start(); lfo.start(); h.start();
      return { stop() {
        g.gain.cancelScheduledValues(now());
        g.gain.setValueAtTime(g.gain.value, now());
        g.gain.linearRampToValueAtTime(0, now() + 0.4);
        setTimeout(() => { try { s.stop(); s2.stop(); lfo.stop(); h.stop(); } catch (e) {} }, 600);
      } };
    });
  }

  function lightLoop(side, on) {
    const name = 'buzz' + side;
    if (!ctx) return;
    if (!on) { stopLoop(name); return; }
    startLoop(name, () => {
      const g = ctx.createGain(); g.gain.value = 0.014; g.connect(master);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 119;
      const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900;
      o.connect(fl); fl.connect(g);
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2400; f2.Q.value = 2;
      const g2 = ctx.createGain(); g2.gain.value = 0.006;
      s.connect(f2); f2.connect(g2); g2.connect(master);
      o.start(); s.start();
      return { stop() { try { o.stop(); s.stop(); } catch (e) {} } };
    });
  }

  function tvStatic(on) {
    if (!ctx) return;
    if (!on) { stopLoop('tv'); return; }
    startLoop('tv', () => {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 800;
      const g = ctx.createGain(); g.gain.value = 0.045;
      s.connect(f); f.connect(g); g.connect(master);
      s.start();
      return { stop() { try { s.stop(); } catch (e) {} } };
    });
  }

  /* ---------- one-shots ---------- */

  function uiClick()   { tone({ f: 900, f1: 500, type: 'square', dur: 0.05, vol: 0.08 }); }
  function blip()      { tone({ f: 1400, f1: 520, type: 'square', dur: 0.07, vol: 0.14 }); }
  function camUp()     { noiseHit({ dur: 0.14, vol: 0.14, type: 'highpass', f: 500, f1: 2400 }); blip(); }
  function camDown()   { noiseHit({ dur: 0.12, vol: 0.12, type: 'highpass', f: 2200, f1: 400 }); tone({ f: 700, f1: 260, type: 'square', dur: 0.07, vol: 0.1 }); }
  function doorClose() { noiseHit({ dur: 0.13, vol: 0.4, f: 750 }); tone({ f: 58, type: 'square', dur: 0.22, vol: 0.5, lp: 220 }); tone({ at: 0.05, f: 42, dur: 0.25, vol: 0.4 }); }
  function doorOpen()  { noiseHit({ dur: 0.22, vol: 0.2, type: 'bandpass', f: 500, f1: 900, q: 1.5 }); tone({ at: 0.1, f: 90, f1: 45, dur: 0.18, vol: 0.2, lp: 300 }); }
  function buzzErr()   { tone({ f: 110, type: 'square', dur: 0.16, vol: 0.16, lp: 700 }); tone({ at: 0.2, f: 110, type: 'square', dur: 0.16, vol: 0.16, lp: 700 }); }
  function powerDown() { tone({ f: 260, f1: 28, type: 'sawtooth', dur: 0.9, vol: 0.22, lp: 500 }); noiseHit({ dur: 0.5, vol: 0.12, f: 400, f1: 60 }); }

  function step(vol) {
    const v = Math.max(0.02, Math.min(0.6, vol));
    tone({ f: 78, f1: 48, dur: 0.16, vol: v, lp: 200 });
    noiseHit({ dur: 0.08, vol: v * 0.5, f: 240 });
  }
  function knock(vol) {
    const v = Math.max(0.05, Math.min(0.7, vol));
    tone({ f: 95, f1: 60, dur: 0.12, vol: v, lp: 400 });
    tone({ at: 0.17, f: 85, f1: 55, dur: 0.12, vol: v, lp: 400 });
    noiseHit({ dur: 0.06, vol: v * 0.6, f: 600 });
    noiseHit({ at: 0.17, dur: 0.06, vol: v * 0.6, f: 600 });
  }
  function foxyRun() {
    for (let i = 0; i < 10; i++) {
      tone({ at: i * 0.155, f: 95, f1: 55, dur: 0.1, vol: 0.16 + i * 0.03, lp: 300 });
      noiseHit({ at: i * 0.155, dur: 0.05, vol: 0.08 + i * 0.02, f: 500 });
    }
  }
  function foxyBang() {
    noiseHit({ dur: 0.3, vol: 0.5, f: 420 });
    tone({ f: 62, dur: 0.3, vol: 0.55, lp: 250 });
    tone({ at: 0.2, f: 58, dur: 0.28, vol: 0.45, lp: 250 });
    tone({ at: 0.4, f: 52, dur: 0.26, vol: 0.35, lp: 250 });
    tone({ f: 640, type: 'square', dur: 0.5, vol: 0.05, lp: 1200 });
  }
  function breath() {
    noiseHit({ dur: 0.55, vol: 0.11, type: 'bandpass', f: 950, f1: 480, q: 2.2 });
    noiseHit({ at: 0.6, dur: 0.4, vol: 0.07, type: 'bandpass', f: 700, f1: 380, q: 2.2 });
  }
  function laugh() {
    // deep, slowed-down chuckle
    for (let i = 0; i < 3; i++) {
      tone({ at: i * 0.3, f: 155 - i * 22, f1: 95 - i * 14, type: 'sawtooth', dur: 0.24, vol: 0.2, lp: 420 });
      tone({ at: i * 0.3, f: 78 - i * 10, dur: 0.24, vol: 0.14, lp: 250 });
    }
  }
  function creak() {
    tone({ f: 190, f1: 115, type: 'sawtooth', dur: 0.7, vol: 0.028, lp: 620 });
  }
  function clang(vol) {
    if (!ctx) return;
    const v = Math.max(0.03, Math.min(0.5, vol));
    const t0 = now();
    const car = ctx.createOscillator(); car.frequency.value = 620 + Math.random() * 400;
    const mod = ctx.createOscillator(); mod.frequency.value = 1130;
    const mg = ctx.createGain(); mg.gain.setValueAtTime(500, t0);
    mg.gain.exponentialRampToValueAtTime(1, t0 + 0.4);
    mod.connect(mg); mg.connect(car.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(v, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    car.connect(g); g.connect(master);
    car.start(t0); mod.start(t0); car.stop(t0 + 0.6); mod.stop(t0 + 0.6);
    noiseHit({ dur: 0.05, vol: v * 0.5, type: 'highpass', f: 2600 });
  }

  function scream() {
    if (!ensure()) return;
    const t0 = now();
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(760, t0);
    o.frequency.exponentialRampToValueAtTime(285, t0 + 0.95);
    const o2 = ctx.createOscillator(); o2.type = 'square';
    o2.frequency.setValueAtTime(917, t0);
    o2.frequency.exponentialRampToValueAtTime(343, t0 + 0.95);
    const am = ctx.createOscillator(); am.frequency.value = 27;
    const amg = ctx.createGain(); amg.gain.value = 0.28;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.5, t0 + 0.03);
    g.gain.setValueAtTime(0.5, t0 + 0.78);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.05);
    am.connect(amg); amg.connect(g.gain);
    const ws = ctx.createWaveShaper(); ws.curve = distCurve(24);
    o.connect(ws); o2.connect(ws); ws.connect(g); g.connect(master);
    noiseHit({ dur: 1.0, vol: 0.32, type: 'highpass', f: 900 });
    o.start(t0); o2.start(t0); am.start(t0);
    o.stop(t0 + 1.1); o2.stop(t0 + 1.1); am.stop(t0 + 1.1);
  }

  /* ---------- music box (power-out) ---------- */

  const midi2f = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // Original eerie waltz-arpeggio, music-box register (0 = rest).
  const MB_NOTES = [
    81, 76, 72, 76, 81, 76, 72, 76,
    79, 76, 71, 76, 79, 76, 71, 76,
    77, 74, 69, 74, 77, 74, 69, 74,
    76, 72, 69, 72, 76, 72, 69, 64,
  ];
  function mbNote(f, t0) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 1.003;
    const o3 = ctx.createOscillator(); o3.type = 'sine'; o3.frequency.value = f * 4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.1, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.0001, t0);
    g3.gain.linearRampToValueAtTime(0.016, t0 + 0.005);
    g3.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    o.connect(g); o2.connect(g); o3.connect(g3);
    g.connect(master); g3.connect(master);
    o.start(t0); o2.start(t0); o3.start(t0);
    o.stop(t0 + 0.6); o2.stop(t0 + 0.6); o3.stop(t0 + 0.25);
  }
  function musicBox(on) {
    mb.on = on && !!ctx;
    if (mb.on) { mb.next = now() + 0.15; mb.i = 0; }
  }
  function update() {
    if (!ctx || !mb.on) return;
    while (mb.next < now() + 0.35) {
      const m = MB_NOTES[mb.i % MB_NOTES.length];
      if (m) {
        mbNote(midi2f(m), mb.next);
        if (mb.i % 8 === 0) mbNote(midi2f(m) / 2, mb.next);
      }
      mb.i++;
      mb.next += 0.21;
    }
  }

  /* ---------- jingles ---------- */

  function bell(f, at, vol) {
    tone({ f, at, dur: 0.9, vol, type: 'sine' });
    tone({ f: f * 2.76, at, dur: 0.35, vol: vol * 0.3, type: 'sine' });
  }
  function chime() {
    // clock chime + bright wake-up arpeggio
    const seq = [659.25, 523.25, 587.33, 392];
    seq.forEach((f, i) => bell(f, i * 0.5, 0.16));
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone({ f, at: 2.4 + i * 0.11, dur: 0.5, vol: 0.1, type: 'triangle' }));
    bell(164.8, 3.1, 0.18);
    bell(164.8, 3.9, 0.18);
  }
  function phoneRing() {
    if (!ctx) return;
    for (const start of [0, 2.4]) {
      for (let i = 0; i < 26; i++) {
        tone({ at: start + i * 0.052, f: 462, dur: 0.045, vol: 0.055, type: 'sine' });
        tone({ at: start + i * 0.052, f: 502, dur: 0.045, vol: 0.045, type: 'sine' });
      }
    }
  }
  function typeTick() { noiseHit({ dur: 0.018, vol: 0.05, type: 'highpass', f: 3200 }); }

  return {
    ensure, setMuted, isMuted, suspend, resume, update,
    ambience, lightLoop, tvStatic,
    uiClick, blip, camUp, camDown, doorClose, doorOpen, buzzErr, powerDown,
    step, knock, foxyRun, foxyBang, breath, laugh, creak, clang, scream,
    musicBox, chime, phoneRing, typeTick,
  };
})();
