// 100% procedural Web Audio (plan §7). AudioContext is gesture-gated (created on the
// content-warning click), suspends with pause, and sequenced content is scheduled with a
// small lookahead so it survives pause/tab-throttling.

type JingleVariant = 'clean' | 'dark' | 'hum' | 'credits';

// The Jingle motif (plan §7): music-box, C major, ~110 BPM.
const MOTIF = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 523.25, 698.46, 659.25, 587.33, 523.25];

export class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfx!: GainNode;
  private droneNodes: { gain: GainNode; filter: BiquadFilterNode; src: AudioBufferSourceNode } | null = null;
  private humPanner: PannerNode | null = null;
  private humGain: GainNode | null = null;
  private humTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private noiseBuf: AudioBuffer | null = null;

  get ready(): boolean {
    return this.ctx !== null;
  }

  init(): void {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.music = this.ctx.createGain();
    this.music.connect(this.master);
    this.sfx = this.ctx.createGain();
    this.sfx.connect(this.master);
    // shared noise buffer (2s brown-ish noise)
    const len = this.ctx.sampleRate * 2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
  }

  setVolumes(masterV: number, musicV: number, sfxV: number): void {
    if (!this.ctx) return;
    this.master.gain.value = masterV;
    this.music.gain.value = musicV;
    this.sfx.gain.value = sfxV;
  }

  suspend(): void {
    void this.ctx?.suspend();
  }
  resume(): void {
    void this.ctx?.resume();
  }

  listenerAt(x: number, y: number, z: number, fx: number, fz: number): void {
    if (!this.ctx) return;
    const l = this.ctx.listener;
    if (l.positionX) {
      l.positionX.value = x;
      l.positionY.value = y;
      l.positionZ.value = z;
      l.forwardX.value = fx;
      l.forwardY.value = 0;
      l.forwardZ.value = fz;
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    }
  }

  // ---- music-box note ----
  private note(freq: number, t: number, dur: number, gain: number, dest: AudioNode, detune = 0): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    for (const [mult, g] of [
      [1, 1],
      [2.01, 0.28],
      [3.98, 0.12],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      o.detune.value = detune + (mult > 1 ? 6 : 0);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(gain * g, t + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(env);
      env.connect(dest);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  // The One Wish Willow jingle. clean = cheerful; dark = flattened, slow, detuned.
  jingle(variant: JingleVariant = 'clean', gain = 0.5): number {
    if (!this.ctx) return 0;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.05;
    const slow = variant === 'dark' ? 2 : variant === 'credits' ? 1.6 : 1;
    const step = 0.33 * slow;
    let motif = MOTIF;
    if (variant === 'dark') {
      // flatten the major 3rds (E5 -> Eb5)
      motif = MOTIF.map((f) => (Math.abs(f - 659.25) < 1 ? 622.25 : f));
    }
    motif.forEach((f, i) => {
      const detune = variant === 'dark' ? -35 + Math.random() * 14 : variant === 'credits' ? -18 + i * 1.6 : 0;
      this.note(f, t0 + i * step, 1.2, gain, this.music, detune);
    });
    return motif.length * step + 1.2;
  }

  snap(): void {
    if (!this.ctx || !this.noiseBuf) return;
    const ctx = this.ctx;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2400;
    f.Q.value = 0.6;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(1.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    s.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    s.start(t, Math.random());
    s.stop(t + 0.12);
  }

  // Nikki's positional hum — the player's radar. Call humAt() each frame with her position.
  humStart(): void {
    if (!this.ctx || this.humTimer !== null) return;
    const ctx = this.ctx;
    this.humPanner = ctx.createPanner();
    this.humPanner.panningModel = 'HRTF';
    this.humPanner.distanceModel = 'inverse';
    this.humPanner.refDistance = 1.5;
    this.humPanner.rolloffFactor = 1.4;
    this.humGain = ctx.createGain();
    this.humGain.gain.value = 0.16;
    this.humPanner.connect(this.humGain);
    this.humGain.connect(this.music);
    let idx = 0;
    let nextAt = ctx.currentTime + 0.2;
    this.humTimer = window.setInterval(() => {
      if (!this.ctx || !this.humPanner) return;
      // lookahead scheduling: keep ~1 note queued
      while (nextAt < this.ctx.currentTime + 0.45) {
        const f = MOTIF[idx % MOTIF.length] / 2; // an octave down, closed-mouth
        const wrong = Math.random() < 0.09 ? 0.94 : 1; // occasional wrong note
        this.note(f * wrong, nextAt, 0.9, 0.5, this.humPanner, -10 + Math.random() * 8);
        nextAt += 0.62 + Math.random() * 0.1;
        idx++;
        if (idx % MOTIF.length === 0) nextAt += 1.4;
      }
    }, 120);
  }

  humStop(): void {
    if (this.humTimer !== null) {
      clearInterval(this.humTimer);
      this.humTimer = null;
    }
    this.humGain?.gain.setTargetAtTime(0, this.ctx?.currentTime ?? 0, 0.2);
    this.humPanner = null;
  }

  humAt(x: number, y: number, z: number): void {
    if (!this.humPanner || !this.ctx) return;
    this.humPanner.positionX.value = x;
    this.humPanner.positionY.value = y;
    this.humPanner.positionZ.value = z;
  }

  // Score bed: filtered noise drone + two slow-beating low sines. Intensity 0..1 follows J.
  droneStart(): void {
    if (!this.ctx || this.droneNodes || !this.noiseBuf) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 120;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.music);
    src.start();
    for (const f of [55, 55.7]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = 0.05;
      o.connect(og);
      og.connect(gain);
      o.start();
    }
    this.droneNodes = { gain, filter, src };
    gain.gain.setTargetAtTime(0.24, ctx.currentTime, 2);
  }

  droneIntensity(v: number): void {
    if (!this.droneNodes || !this.ctx) return;
    this.droneNodes.filter.frequency.setTargetAtTime(120 + v * 500, this.ctx.currentTime, 1.2);
    this.droneNodes.gain.gain.setTargetAtTime(0.18 + v * 0.22, this.ctx.currentTime, 1.2);
  }

  droneStop(fade = 1.5): void {
    if (!this.droneNodes || !this.ctx) return;
    const d = this.droneNodes;
    this.droneNodes = null;
    d.gain.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3);
    const src = d.src;
    setTimeout(() => src.stop(), fade * 1000 + 500);
  }

  // Film-accurate stinger: pitch-rise -> dead silence -> descending bass BOOM (plan §7).
  stinger(onSilence?: () => void): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(980, t + 2);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 700;
    f.Q.value = 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 1.9);
    g.gain.setValueAtTime(0.0001, t + 2.0); // hard cut: dead silence
    o.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    o.start(t);
    o.stop(t + 2.05);
    if (onSilence) setTimeout(onSilence, 2000);
    // BOOM after 0.8s of silence
    const bt = t + 2.8;
    const b = ctx.createOscillator();
    b.type = 'sine';
    b.frequency.setValueAtTime(82, bt);
    b.frequency.exponentialRampToValueAtTime(28, bt + 1.6);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.9, bt);
    bg.gain.exponentialRampToValueAtTime(0.001, bt + 1.8);
    b.connect(bg);
    bg.connect(this.sfx);
    b.start(bt);
    b.stop(bt + 2);
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.5, bt);
      ng.gain.exponentialRampToValueAtTime(0.001, bt + 0.5);
      n.connect(ng);
      ng.connect(this.sfx);
      n.start(bt, 0.5);
      n.stop(bt + 0.6);
    }
  }

  private noiseHit(freq: number, dur: number, gain: number, when = 0, q = 1.2): void {
    if (!this.ctx || !this.noiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.05);
  }

  footstep(run = false): void {
    this.noiseHit(run ? 300 : 220, 0.09, run ? 0.5 : 0.28);
  }
  nikkiStep(): void {
    this.noiseHit(180, 0.12, 0.2);
  }
  doorCreak(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(180 + Math.random() * 80, t);
    o.frequency.linearRampToValueAtTime(120 + Math.random() * 60, t + 0.7);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    o.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    o.start(t);
    o.stop(t + 0.9);
  }
  knock(times = 3): void {
    for (let i = 0; i < times; i++) this.noiseHit(140, 0.14, 0.9, i * 0.42, 2);
  }
  tapeRip(slow = false): void {
    this.noiseHit(slow ? 1200 : 2000, slow ? 0.5 : 0.28, slow ? 0.25 : 0.7, 0, 0.7);
  }
  drawer(): void {
    this.noiseHit(400, 0.2, 0.3);
  }
  horn(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    for (const freq of [349, 352.5]) {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = freq;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 700; // muffled, exterior
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.03);
      g.gain.setValueAtTime(0.2, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
      o.connect(f);
      f.connect(g);
      g.connect(this.sfx);
      o.start(t);
      o.stop(t + 0.7);
    }
    this.noiseHit(250, 0.22, 0.32, 0.4, 0.8); // the wet impact underneath
  }
  heartbeatStart(bpmStart = 70): void {
    if (this.heartbeatTimer !== null) return;
    let bpm = bpmStart;
    const tick = () => {
      this.thump();
      setTimeout(() => this.thump(0.6), 180);
      bpm = Math.max(26, bpm - 1.3);
      this.heartbeatTimer = window.setTimeout(tick, 60000 / bpm);
    };
    tick();
  }
  private thump(g = 1): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(58, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.14);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.5 * g, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(og);
    og.connect(this.sfx);
    o.start(t);
    o.stop(t + 0.2);
  }
  heartbeatStop(): void {
    if (this.heartbeatTimer !== null) {
      clearTimeout(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // Whisper-shaped noise per syllable — Nikki's voice under subtitles.
  whisper(syllables = 4, pitch = 1800): void {
    for (let i = 0; i < syllables; i++) {
      this.noiseHit(pitch + Math.random() * 600, 0.16, 0.14, i * 0.21, 3);
    }
  }
  // Inharmonic shriek cluster.
  shriek(dur = 1.1): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    for (const base of [620, 933, 1497, 2210]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(base * (0.9 + Math.random() * 0.2), t);
      o.frequency.exponentialRampToValueAtTime(base * 1.8, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g);
      g.connect(this.sfx);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
  }
  // Low sawtooth mumble bursts — the hotline rep ("phone voice").
  phoneVoice(syllables = 6): number {
    if (!this.ctx) return 0;
    const ctx = this.ctx;
    let when = 0;
    for (let i = 0; i < syllables; i++) {
      const t = ctx.currentTime + when;
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 95 + Math.random() * 45;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 500 + Math.random() * 900;
      f.Q.value = 4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(f);
      f.connect(g);
      g.connect(this.sfx);
      o.start(t);
      o.stop(t + 0.18);
      when += 0.13 + Math.random() * 0.09;
    }
    return when;
  }
  phoneRing(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    for (const dt of [0, 0.05]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = 440 + dt * 800;
      const g = ctx.createGain();
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.001, t);
      for (let i = 0; i < 8; i++) {
        g.gain.setValueAtTime(0.12, t + i * 0.12);
        g.gain.setValueAtTime(0.001, t + i * 0.12 + 0.07);
      }
      o.connect(g);
      g.connect(this.sfx);
      o.start(t);
      o.stop(t + 1.1);
    }
  }
  cashAvalanche(): void {
    // phone-filtered paper avalanche: dense mid noise taps
    for (let i = 0; i < 26; i++) this.noiseHit(700 + Math.random() * 900, 0.1, 0.1, i * 0.07, 2);
  }
  swallow(): void {
    this.noiseHit(500, 0.3, 0.2, 0, 3);
  }
  retch(): void {
    this.noiseHit(320, 0.4, 0.35, 0, 1.5);
    this.noiseHit(450, 0.3, 0.25, 0.35, 2);
  }
  breaker(): void {
    this.noiseHit(90, 0.5, 0.7, 0, 0.5);
  }
  tvStatic(dur = 1.2): void {
    this.noiseHit(3000, dur, 0.15, 0, 0.3);
  }
  gunshot(): void {
    if (!this.ctx || !this.noiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(1.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    n.connect(g);
    g.connect(this.sfx);
    n.start(t, 0.2);
    n.stop(t + 0.5);
    this.thump(2);
  }
  // Smother audio: the jingle at 1.6x + shriek layered.
  smother(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.02;
    MOTIF.forEach((f, i) => this.note(f * 1.0, t0 + i * 0.14, 0.5, 0.5, this.sfx, -25));
    this.shriek(1.3);
  }
}
