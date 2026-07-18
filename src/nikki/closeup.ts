// Full-screen 2D face overlay (plan §6): every sub-0.5m face beat renders here,
// never the 3D model. High-res canvas face with animated jitter and per-stage art.

export interface CloseupOpts {
  tears?: boolean;
  smile?: number; // 0..1 how wide
}

export class Closeup {
  private el = document.getElementById('closeup') as HTMLDivElement;
  private canvas = document.getElementById('closeupcanvas') as HTMLCanvasElement;
  private ctx = this.canvas.getContext('2d')!;
  active = false;
  private stage = 0;
  private opts: CloseupOpts = {};
  private t = 0;
  private reducedGore = false;

  show(stage: number, opts: CloseupOpts = {}, reducedGore = false): void {
    this.active = true;
    this.stage = stage;
    this.opts = opts;
    this.reducedGore = reducedGore;
    this.t = 0;
    this.el.style.opacity = '1';
    this.canvas.width = 480;
    this.canvas.height = 300;
  }

  hide(): void {
    if (!this.active) return;
    this.active = false;
    this.el.style.opacity = '0';
  }

  update(dt: number): void {
    if (!this.active) return;
    this.t += dt;
    const c = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const jx = (Math.random() - 0.5) * (2 + this.stage * 2);
    const jy = (Math.random() - 0.5) * (2 + this.stage * 2);
    // background: darkness
    c.fillStyle = '#050304';
    c.fillRect(0, 0, W, H);
    const cx = W / 2 + jx;
    const cy = H / 2 - 8 + jy;
    const s = this.stage;
    // face fills most of the frame
    const skin = ['#d9bfae', '#d0b2a2', '#c4a49a', '#b8968e'][Math.min(3, s)];
    c.fillStyle = skin;
    c.beginPath();
    c.ellipse(cx, cy, 150, 195, 0, 0, 7);
    c.fill();
    // hair frames the face
    c.fillStyle = s >= 3 ? '#170f0d' : '#241a18';
    c.beginPath();
    c.ellipse(cx, cy - 60, 175, 165, 0, Math.PI, 0);
    c.fill();
    c.fillRect(cx - 175, cy - 60, 42, 240);
    c.fillRect(cx + 133, cy - 60, 42, 240);
    // eyes — too wide open, pupils fixed on the viewer
    const flick = Math.random() < 0.02 ? 3 : 0;
    for (const ex of [-52, 52]) {
      c.fillStyle = '#f2ece2';
      c.beginPath();
      c.ellipse(cx + ex, cy - 30, 30, 20 + s * 2, 0, 0, 7);
      c.fill();
      c.fillStyle = '#1a1013';
      c.beginPath();
      c.arc(cx + ex + flick, cy - 30, 9, 0, 7);
      c.fill();
      if (s >= 1) {
        c.strokeStyle = 'rgba(90,40,50,0.6)';
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(cx + ex, cy - 30, 33, 24, 0, 0, 7);
        c.stroke();
      }
    }
    // dark sockets
    if (s >= 1) {
      c.fillStyle = 'rgba(70,40,55,0.28)';
      for (const ex of [-52, 52]) {
        c.beginPath();
        c.ellipse(cx + ex, cy - 14, 30, 10, 0, 0, 7);
        c.fill();
      }
    }
    // tears
    if (this.opts.tears) {
      c.strokeStyle = 'rgba(190,210,230,0.55)';
      c.lineWidth = 3;
      for (const ex of [-52, 52]) {
        c.beginPath();
        c.moveTo(cx + ex, cy - 8);
        c.lineTo(cx + ex + (ex > 0 ? 6 : -6), cy + 60 + Math.sin(this.t * 3) * 4);
        c.stroke();
      }
    }
    // the smile
    const smileW = 40 + (this.opts.smile ?? 0.6) * 36 + s * 8;
    const wobble = Math.sin(this.t * (6 + s * 3)) * (2 + s);
    c.strokeStyle = s >= 2 && !this.reducedGore ? '#5a161c' : '#8a3a44';
    c.lineWidth = 8;
    c.beginPath();
    c.arc(cx, cy + 50 + wobble * 0.3, smileW, 0.3, Math.PI - 0.3);
    c.stroke();
    // corners pulled too far
    c.beginPath();
    c.moveTo(cx - smileW * 0.92, cy + 70);
    c.lineTo(cx - smileW * 1.15, cy + 52 + wobble);
    c.moveTo(cx + smileW * 0.92, cy + 70);
    c.lineTo(cx + smileW * 1.15, cy + 52 + wobble);
    c.stroke();
    // wounds / blood by stage
    if (s >= 2 && !this.reducedGore) {
      c.strokeStyle = '#701a1e';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(cx - 30, cy - 110);
      c.lineTo(cx + 6, cy - 82);
      c.moveTo(cx + 66, cy - 6);
      c.lineTo(cx + 88, cy + 22);
      c.stroke();
    }
    if (s >= 3 && !this.reducedGore) {
      c.fillStyle = 'rgba(112,20,26,0.42)';
      c.fillRect(cx - 150, cy + 100, 300, 60);
    }
    // exposure flicker
    if (Math.random() < 0.06) {
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.fillRect(0, 0, W, H);
    }
    // vignette
    const grad = c.createRadialGradient(cx, cy, 80, cx, cy, 320);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.85)');
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
  }
}
