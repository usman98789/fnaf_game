import type { G } from '../core/types';
import { Closeup, type CloseupOpts } from '../nikki/closeup';
import { CREDITS_TEXT, POLAROIDS } from '../data/dialogue';
import { readMeta, writeMeta, clearSave } from '../core/save';
import { saveSettings } from '../core/settings';

const $ = (id: string): HTMLElement => document.getElementById(id)!;

export class UI {
  currentObjective = '';
  private closeup = new Closeup();
  private subTimer: number | null = null;
  private fadeTarget = 1;
  private fadeSpeed = 1;
  private fadeVal = 1;
  private grainTimer = 0;
  onMenuAction: ((action: string, arg?: number) => void) | null = null;
  private reducedGore = false;

  constructor() {
    $('warnok').addEventListener('click', () => this.onMenuAction?.('warnok'));
    $('mi-new').addEventListener('click', () => this.onMenuAction?.('new'));
    $('mi-continue').addEventListener('click', () => this.onMenuAction?.('continue'));
    $('mi-night').addEventListener('click', () => this.onMenuAction?.('nightselect'));
    $('mi-gallery').addEventListener('click', () => this.onMenuAction?.('gallery'));
    $('mi-settings').addEventListener('click', () => this.onMenuAction?.('settings'));
    $('ns-back').addEventListener('click', () => this.onMenuAction?.('backmenu'));
    $('g-back').addEventListener('click', () => this.onMenuAction?.('backmenu'));
    $('s-back').addEventListener('click', () => this.onMenuAction?.('backsettings'));
    $('p-resume').addEventListener('click', () => this.onMenuAction?.('resume'));
    $('p-settings').addEventListener('click', () => this.onMenuAction?.('pausesettings'));
    $('p-quit').addEventListener('click', () => this.onMenuAction?.('quit'));
  }

  setReducedGore(v: boolean): void {
    this.reducedGore = v;
  }

  // ---------- HUD ----------

  subtitle(who: string, text: string): void {
    const el = $('subtitles');
    const cls = who === 'nikki' ? 'nikki' : who === 'rep' ? 'rep' : who === 'note' ? 'note' : 'bear';
    const label = who && who !== 'note' ? `<span class="who">${who.toUpperCase()}&nbsp;&nbsp;</span>` : '';
    el.innerHTML = `${label}<span class="${cls}">${text}</span>`;
    if (this.subTimer !== null) clearTimeout(this.subTimer);
    this.subTimer = window.setTimeout(() => {
      el.innerHTML = '';
    }, Math.max(2200, text.length * 60));
  }

  prompt(text: string): void {
    $('prompt').textContent = text;
  }

  holdProgress(frac: number): void {
    const bar = $('holdbar');
    if (frac < 0) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'block';
    $('holdfill').style.width = `${Math.min(100, frac * 100)}%`;
  }

  objective(text: string): void {
    this.currentObjective = text;
    const el = $('objective');
    el.textContent = text ? `— ${text} —` : '';
    el.style.opacity = text ? '1' : '0';
    if (text) {
      setTimeout(() => {
        el.style.opacity = '0.35';
      }, 4000);
    }
  }

  noiseRing(v: number): void {
    ($('noisering') as HTMLElement).style.borderColor = `rgba(255,120,80,${Math.min(0.8, v)})`;
  }

  tension(v: number): void {
    // accessibility toggle: subtle screen-edge glow tracks instability
    $('vignette').style.background = `radial-gradient(ellipse at center, transparent 55%, rgba(${20 + v * 90},0,0,${0.55 + v * 0.2}) 100%)`;
  }

  dim(v: number): void {
    $('dim').style.opacity = `${v}`;
  }

  hud(on: boolean): void {
    $('hud').style.display = on ? 'block' : 'none';
  }

  // ---------- fade ----------

  fadeTo(target: number, seconds: number): void {
    this.fadeTarget = target;
    this.fadeSpeed = seconds > 0 ? Math.abs(target - this.fadeVal) / seconds : 1000;
  }

  update(dt: number): void {
    if (this.fadeVal !== this.fadeTarget) {
      const dir = Math.sign(this.fadeTarget - this.fadeVal);
      this.fadeVal += dir * this.fadeSpeed * dt;
      if ((dir > 0 && this.fadeVal >= this.fadeTarget) || (dir < 0 && this.fadeVal <= this.fadeTarget)) {
        this.fadeVal = this.fadeTarget;
      }
      $('fade').style.opacity = `${this.fadeVal}`;
    }
    this.closeup.update(dt);
    this.grainTimer += dt;
    if (this.grainTimer > 0.09) {
      this.grainTimer = 0;
      const g = $('grain');
      g.style.transform = `translate(${(Math.random() - 0.5) * 6}px, ${(Math.random() - 0.5) * 6}px)`;
    }
  }

  // ---------- closeup ----------

  closeupShow(stage: number, opts: CloseupOpts = {}): void {
    this.closeup.show(stage, opts, this.reducedGore);
  }
  closeupHide(): void {
    this.closeup.hide();
  }

  // ---------- screens ----------

  private allScreens = ['warning', 'menu', 'nightselect', 'gallery', 'settings', 'pause', 'nightcard', 'failcard', 'credits'];

  showScreen(id: string | null): void {
    for (const s of this.allScreens) $(s).classList.toggle('on', s === id);
  }

  showMenu(g: G): void {
    const meta = readMeta();
    ($('mi-continue') as HTMLElement).style.display = g.save.night > 0 || g.save.phase > 0 ? 'block' : 'none';
    ($('mi-night') as HTMLElement).style.display = meta.creditsSeen ? 'block' : 'none';
    this.showScreen('menu');
  }

  nightCard(num: string, title: string, note = ''): void {
    $('nc-num').textContent = num;
    $('nc-name').textContent = title;
    $('nc-note').textContent = note;
    this.showScreen('nightcard');
  }
  hideNightCard(): void {
    this.showScreen(null);
  }

  failCard(text: string): void {
    $('failtext').textContent = text;
    this.showScreen('failcard');
  }
  hideFailCard(): void {
    this.showScreen(null);
  }

  showPause(g: G): void {
    $('pauseobjective').textContent = this.currentObjective || '';
    this.showScreen('pause');
    void g;
  }

  buildNightSelect(g: G, onPick: (n: number) => void): void {
    const list = $('nightlist');
    list.innerHTML = '';
    const names = ['PROLOGUE — ONE WISH', 'NIGHT 1 — SOMETHING BEHIND YOU', 'NIGHT 2 — HONEYMOON', 'NIGHT 3 — STAY', 'NIGHT 4 — CUSTOMER SERVICE', 'NIGHT 5 — TIL DEATH'];
    names.forEach((n, i) => {
      const b = document.createElement('button');
      b.className = 'mi';
      b.textContent = n;
      b.addEventListener('click', () => onPick(i));
      list.appendChild(b);
    });
    this.showScreen('nightselect');
    void g;
  }

  buildGallery(g: G): void {
    const meta = readMeta();
    const found = new Set([...g.save.polaroids, ...meta.polaroidsAll]);
    const body = $('gallerybody');
    body.innerHTML = '';
    const head = document.createElement('div');
    head.style.color = '#7d7460';
    head.style.marginBottom = '8px';
    head.textContent =
      found.size === 0
        ? 'Polaroids you find in the house appear here — with what she wrote on the backs.'
        : `${found.size} / 11 found. The backs are in her handwriting.`;
    body.appendChild(head);
    for (const p of POLAROIDS) {
      const div = document.createElement('div');
      const has = found.has(p.id);
      div.className = `pol${has ? '' : ' locked'}`;
      div.innerHTML = `<div class="pn">POLAROID ${p.id.toUpperCase()} — NIGHT ${p.night}</div><div class="pb">${
        has ? p.back : '(not found)'
      }</div>`;
      body.appendChild(div);
    }
    if (found.size >= 11) {
      const fin = document.createElement('div');
      fin.className = 'pol';
      fin.innerHTML = `<div class="pn">ALL ELEVEN</div><div class="pb">you found every one. she knows you were looking for her. it helped. it helps. — n</div>`;
      body.appendChild(fin);
    }
    this.showScreen('gallery');
  }

  buildSettings(g: G): void {
    const body = $('settingsbody');
    body.innerHTML = '';
    const s = g.settings;
    const rows: [string, () => string, () => void][] = [
      ['MOUSE SENSITIVITY', () => s.sensitivity.toFixed(2), () => (s.sensitivity = s.sensitivity >= 2 ? 0.5 : s.sensitivity + 0.25)],
      ['INVERT Y', () => (s.invertY ? 'ON' : 'OFF'), () => (s.invertY = !s.invertY)],
      ['FOV', () => `${s.fov}`, () => (s.fov = s.fov >= 90 ? 70 : s.fov + 5)],
      ['MASTER VOLUME', () => `${Math.round(s.volMaster * 100)}%`, () => (s.volMaster = s.volMaster >= 1 ? 0 : +(s.volMaster + 0.1).toFixed(1))],
      ['MUSIC VOLUME', () => `${Math.round(s.volMusic * 100)}%`, () => (s.volMusic = s.volMusic >= 1 ? 0 : +(s.volMusic + 0.1).toFixed(1))],
      ['SFX VOLUME', () => `${Math.round(s.volSfx * 100)}%`, () => (s.volSfx = s.volSfx >= 1 ? 0 : +(s.volSfx + 0.1).toFixed(1))],
      ['BRIGHTNESS', () => s.brightness.toFixed(1), () => (s.brightness = s.brightness >= 1.4 ? 0.6 : +(s.brightness + 0.2).toFixed(1))],
      ['SUBTITLES', () => (s.subtitles ? 'ON' : 'OFF'), () => (s.subtitles = !s.subtitles)],
      ['RETRO FILTER', () => (s.retroFilter ? 'ON' : 'OFF'), () => (s.retroFilter = !s.retroFilter)],
      ['REDUCED GORE', () => (s.reducedGore ? 'ON' : 'OFF'), () => (s.reducedGore = !s.reducedGore)],
      ['SKIP DISTRESSING SCENES', () => (s.skipDistressing ? 'ON' : 'OFF'), () => (s.skipDistressing = !s.skipDistressing)],
      ['HEAD BOB', () => (s.headBob ? 'ON' : 'OFF'), () => (s.headBob = !s.headBob)],
      ['TENSION INDICATORS', () => (s.tensionIndicators ? 'ON' : 'OFF'), () => (s.tensionIndicators = !s.tensionIndicators)],
    ];
    for (const [label, get, cycle] of rows) {
      const row = document.createElement('div');
      row.className = 'settingrow';
      const l = document.createElement('span');
      l.textContent = label;
      const v = document.createElement('span');
      v.className = 'val';
      v.textContent = get();
      v.addEventListener('click', () => {
        cycle();
        v.textContent = get();
        saveSettings(s);
        this.onMenuAction?.('applysettings');
      });
      row.appendChild(l);
      row.appendChild(v);
      body.appendChild(row);
    }
    this.showScreen('settings');
  }

  showCredits(g: G): void {
    // meta: remember completion + polaroids across runs
    const meta = readMeta();
    meta.creditsSeen = true;
    meta.polaroidsAll = [...new Set([...meta.polaroidsAll, ...g.save.polaroids])];
    writeMeta(meta);
    clearSave();
    g.save.night = 0;
    g.save.phase = 0;
    g.app = 'credits';
    g.input.unlock();
    this.hud(false);
    const roll = $('creditsroll');
    roll.innerHTML = '';
    this.showScreen('credits');
    this.fadeTo(0, 2);
    let i = 0;
    g.audio.jingle('credits', 0.4);
    const interval = setInterval(() => {
      if (i < CREDITS_TEXT.length) {
        const line = document.createElement('div');
        line.textContent = CREDITS_TEXT[i];
        if (i === 0) {
          line.style.fontSize = '40px';
          line.style.letterSpacing = '14px';
          line.style.color = '#e8b56b';
        }
        roll.appendChild(line);
        i++;
        if (i % 6 === 0) g.audio.jingle('credits', 0.25);
      } else {
        clearInterval(interval);
        g.audio.jingle('clean', 0.35); // the clean jingle, one last time
        const back = document.createElement('button');
        back.className = 'mi';
        back.style.marginTop = '30px';
        back.textContent = 'RETURN';
        back.addEventListener('click', () => this.onMenuAction?.('creditsdone'));
        roll.appendChild(back);
      }
    }, 900);
  }
}
