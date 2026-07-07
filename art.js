/* ============================================================
   FNAF Fan Tribute — procedural vector art
   Characters, camera rooms and the office are all drawn in code.
   ============================================================ */
'use strict';

const Art = (() => {
  const W = 1280, H = 720;
  const SCENE_W = 2100;          // office scene width (pannable)
  const TAU = Math.PI * 2;

  /* ---------- small helpers ---------- */

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function fillRR(ctx, x, y, w, h, r, c) { rr(ctx, x, y, w, h, r); ctx.fillStyle = c; ctx.fill(); }
  function ell(ctx, x, y, rx, ry, c) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU);
    ctx.fillStyle = c; ctx.fill();
  }
  function poly(ctx, pts, c) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }
  function glowDot(ctx, x, y, r, color) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
    g.addColorStop(0, color);
    g.addColorStop(0.35, color.replace('1)', '0.35)'));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---------- character configs ---------- */

  const CHARS = {
    freddy: {
      fur: '#6f4c2c', dark: '#472f1b', muzzle: '#c8a071', belly: '#a3794f',
      ear: 'round', hat: true, brows: true, bow: '#241812', pupil: '#7fb2e0',
    },
    bonnie: {
      fur: '#6d55b0', dark: '#463579', muzzle: '#b7a6dd', belly: '#a493d0',
      ear: 'tall', bow: '#b03038', pupil: '#c85f8e', buck: true,
    },
    chica: {
      fur: '#ddba32', dark: '#96791c', muzzle: '#ddba32', belly: '#f0dd8d',
      ear: 'tuft', beak: '#e0862a', bib: true, pupil: '#b048c0',
    },
    foxy: {
      fur: '#a63c26', dark: '#6b2416', muzzle: '#d3a276', belly: '#c9803f',
      ear: 'point', patch: true, hook: true, sharp: true, pupil: '#e9c832',
    },
  };

  /* Draw an animatronic. (x,y) = head centre, s = head radius.
     opts: {body, jaw 0..1, eyes:'normal'|'black'|'glow', tilt, guitar, mic,
            cupcake, alpha, flip} */
  function drawChar(ctx, who, x, y, s, o = {}) {
    const c = CHARS[who];
    if (!c) return;
    const jaw = o.jaw || 0;
    ctx.save();
    ctx.translate(x, y);
    if (o.flip) ctx.scale(-1, 1);
    if (o.tilt) ctx.rotate(o.tilt);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;

    /* ----- body ----- */
    if (o.body) {
      // legs
      fillRR(ctx, -s * 0.62, s * 1.9, s * 0.46, s * 1.45, s * 0.18, c.dark);
      fillRR(ctx, s * 0.16, s * 1.9, s * 0.46, s * 1.45, s * 0.18, c.dark);
      ell(ctx, -s * 0.39, s * 3.35, s * 0.34, s * 0.16, c.dark);
      ell(ctx, s * 0.39, s * 3.35, s * 0.34, s * 0.16, c.dark);
      // arms
      ctx.save();
      ctx.translate(-s * 0.95, s * 1.05); ctx.rotate(0.25);
      fillRR(ctx, -s * 0.22, 0, s * 0.42, s * 1.35, s * 0.2, c.fur);
      ctx.restore();
      ctx.save();
      ctx.translate(s * 0.95, s * 1.05); ctx.rotate(-0.25);
      fillRR(ctx, -s * 0.2, 0, s * 0.42, s * 1.35, s * 0.2, c.fur);
      ctx.restore();
      // torso
      ell(ctx, 0, s * 1.62, s * 0.98, s * 1.08, c.fur);
      ell(ctx, 0, s * 1.7, s * 0.62, s * 0.78, c.belly);
      if (c.hook) {
        // foxy: torn chest + hook hand
        ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = s * 0.06;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(-s * 0.3 + i * s * 0.3, s * 1.2);
          ctx.lineTo(-s * 0.24 + i * s * 0.3, s * 1.7);
          ctx.stroke();
        }
        ctx.strokeStyle = '#b9bcc4'; ctx.lineWidth = s * 0.12;
        ctx.beginPath();
        ctx.arc(s * 1.28, s * 2.35, s * 0.28, -0.4, Math.PI * 1.15);
        ctx.stroke();
      }
      if (c.bib) {
        poly(ctx, [[-s * 0.62, s * 0.95], [s * 0.62, s * 0.95], [s * 0.42, s * 1.95], [-s * 0.42, s * 1.95]], '#e8e4da');
        if (s > 34) {
          ctx.fillStyle = '#c8a018';
          ctx.font = `bold ${Math.round(s * 0.26)}px "Courier New",monospace`;
          ctx.textAlign = 'center';
          ctx.fillText("LET'S", 0, s * 1.35);
          ctx.fillText('EAT!!', 0, s * 1.63);
        }
      }
      if (c.bow) {
        ell(ctx, 0, s * 1.06, s * 0.13, s * 0.13, c.bow);
        poly(ctx, [[-s * 0.42, s * 0.92], [-s * 0.06, s * 1.06], [-s * 0.42, s * 1.2]], c.bow);
        poly(ctx, [[s * 0.42, s * 0.92], [s * 0.06, s * 1.06], [s * 0.42, s * 1.2]], c.bow);
      }
      if (o.mic) {
        ctx.strokeStyle = '#555'; ctx.lineWidth = s * 0.07;
        ctx.beginPath(); ctx.moveTo(s * 1.22, s * 2.1); ctx.lineTo(s * 1.32, s * 1.7); ctx.stroke();
        ell(ctx, s * 1.35, s * 1.6, s * 0.16, s * 0.2, '#8f939c');
      }
      if (o.guitar) {
        ctx.save();
        ctx.translate(s * 0.15, s * 1.9); ctx.rotate(-0.5);
        ell(ctx, 0, 0, s * 0.55, s * 0.42, '#a5252c');
        ell(ctx, 0.18 * s, -0.1 * s, s * 0.16, s * 0.13, '#1c1c22');
        fillRR(ctx, s * 0.3, -s * 0.09, s * 1.5, s * 0.18, s * 0.05, '#553522');
        fillRR(ctx, s * 1.7, -s * 0.16, s * 0.3, s * 0.32, s * 0.06, '#a5252c');
        ctx.restore();
      }
      if (o.cupcake) {
        ctx.save();
        ctx.translate(s * 1.5, s * 1.55);
        fillRR(ctx, -s * 0.3, 0, s * 0.6, s * 0.4, s * 0.08, '#d0623a');
        ell(ctx, 0, -s * 0.05, s * 0.32, s * 0.24, '#d84f9a');
        glowDot(ctx, -s * 0.11, -s * 0.1, s * 0.05, 'rgba(255,255,255,1)');
        glowDot(ctx, s * 0.11, -s * 0.1, s * 0.05, 'rgba(255,255,255,1)');
        ctx.strokeStyle = '#ddd'; ctx.lineWidth = s * 0.04;
        ctx.beginPath(); ctx.moveTo(0, -s * 0.28); ctx.lineTo(0, -s * 0.45); ctx.stroke();
        ell(ctx, 0, -s * 0.5, s * 0.05, s * 0.09, '#ffb84a');
        ctx.restore();
      }
    }

    /* ----- ears ----- */
    if (c.ear === 'round') {
      ell(ctx, -s * 0.72, -s * 0.82, s * 0.34, s * 0.34, c.fur);
      ell(ctx, s * 0.72, -s * 0.82, s * 0.34, s * 0.34, c.fur);
      ell(ctx, -s * 0.72, -s * 0.82, s * 0.18, s * 0.18, c.dark);
      ell(ctx, s * 0.72, -s * 0.82, s * 0.18, s * 0.18, c.dark);
    } else if (c.ear === 'tall') {
      for (const sgn of [-1, 1]) {
        ctx.save();
        ctx.translate(sgn * s * 0.45, -s * 0.75);
        ctx.rotate(sgn * 0.12);
        fillRR(ctx, -s * 0.18, -s * 1.35, s * 0.36, s * 1.5, s * 0.18, c.fur);
        fillRR(ctx, -s * 0.09, -s * 1.2, s * 0.18, s * 1.1, s * 0.09, c.muzzle);
        ctx.restore();
      }
    } else if (c.ear === 'point') {
      for (const sgn of [-1, 1]) {
        poly(ctx, [
          [sgn * s * 0.35, -s * 0.72],
          [sgn * s * 1.0, -s * 1.45],
          [sgn * s * 0.95, -s * 0.55],
        ], c.fur);
        poly(ctx, [
          [sgn * s * 0.52, -s * 0.78],
          [sgn * s * 0.88, -s * 1.2],
          [sgn * s * 0.85, -s * 0.68],
        ], c.dark);
      }
    } else if (c.ear === 'tuft') {
      for (const dx of [-0.28, 0, 0.28]) {
        poly(ctx, [
          [s * (dx - 0.12), -s * 0.78],
          [s * dx, -s * 1.2],
          [s * (dx + 0.12), -s * 0.78],
        ], c.fur);
      }
    }

    /* ----- head ----- */
    ell(ctx, 0, 0, s, s * 0.92, c.fur);

    /* ----- muzzle / beak / jaw ----- */
    if (c.beak) {
      // chica
      poly(ctx, [[-s * 0.46, s * 0.22], [s * 0.46, s * 0.22], [0, s * 0.62]], c.beak);
      ell(ctx, 0, s * 0.24, s * 0.46, s * 0.14, c.beak);
      if (jaw > 0.05) {
        ell(ctx, 0, s * (0.52 + jaw * 0.42), s * 0.4, s * (0.1 + jaw * 0.22), '#8c4f16');
        ctx.fillStyle = '#e8e8e2';
        for (let i = -2; i <= 2; i++)
          ctx.fillRect(i * s * 0.14 - s * 0.045, s * (0.42 + jaw * 0.1), s * 0.09, s * 0.1);
        poly(ctx, [[-s * 0.4, s * (0.68 + jaw * 0.5)], [s * 0.4, s * (0.68 + jaw * 0.5)], [0, s * (0.95 + jaw * 0.5)]], c.beak);
      }
      ell(ctx, -s * 0.09, s * 0.18, s * 0.035, s * 0.045, '#5c3208');
      ell(ctx, s * 0.09, s * 0.18, s * 0.035, s * 0.045, '#5c3208');
    } else {
      const mw = c === CHARS.foxy ? 0.6 : 0.52, mh = c === CHARS.foxy ? 0.34 : 0.38;
      ell(ctx, 0, s * 0.42, s * mw, s * mh, c.muzzle);
      // nose
      ell(ctx, 0, s * 0.24, s * 0.13, s * 0.09, c.dark);
      if (jaw > 0.05) {
        // open jaw
        ell(ctx, 0, s * (0.62 + jaw * 0.5), s * mw * 0.92, s * (0.12 + jaw * 0.32), '#241017');
        ctx.fillStyle = '#e8e8e2';
        if (c.sharp) {
          for (let i = -3; i <= 3; i++) {
            poly(ctx, [
              [i * s * 0.15 - s * 0.055, s * (0.5 + jaw * 0.18)],
              [i * s * 0.15 + s * 0.055, s * (0.5 + jaw * 0.18)],
              [i * s * 0.15, s * (0.66 + jaw * 0.22)],
            ], '#e8e8e2');
            poly(ctx, [
              [i * s * 0.15 - s * 0.055, s * (0.78 + jaw * 0.62)],
              [i * s * 0.15 + s * 0.055, s * (0.78 + jaw * 0.62)],
              [i * s * 0.15, s * (0.62 + jaw * 0.58)],
            ], '#d8d8d0');
          }
        } else {
          for (let i = -2; i <= 2; i++)
            ctx.fillRect(i * s * 0.16 - s * 0.055, s * (0.5 + jaw * 0.16), s * 0.11, s * 0.11);
        }
      } else {
        ctx.strokeStyle = c.dark; ctx.lineWidth = Math.max(1, s * 0.045);
        ctx.beginPath();
        ctx.arc(0, s * 0.38, s * 0.34, 0.35, Math.PI - 0.35);
        ctx.stroke();
        if (c.buck) {
          ctx.fillStyle = '#e8e8e2';
          ctx.fillRect(-s * 0.11, s * 0.56, s * 0.1, s * 0.13);
          ctx.fillRect(s * 0.01, s * 0.56, s * 0.1, s * 0.13);
        }
      }
    }

    /* ----- eyes ----- */
    const eyes = o.eyes || 'normal';
    for (const sgn of [-1, 1]) {
      const ex = sgn * s * 0.42, ey = -s * 0.14;
      if (c.patch && sgn === 1 && !o.patchUp) {
        // foxy's eyepatch (down)
        ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = s * 0.05;
        ctx.beginPath(); ctx.moveTo(-s * 0.98, -s * 0.42); ctx.lineTo(s * 0.85, -s * 0.05); ctx.stroke();
        ell(ctx, ex, ey, s * 0.24, s * 0.26, '#111114');
        continue;
      }
      ell(ctx, ex, ey, s * 0.26, s * 0.28, c.dark);
      if (eyes === 'normal') {
        ell(ctx, ex, ey, s * 0.155, s * 0.17, '#e8e6df');
        ell(ctx, ex, ey, s * 0.075, s * 0.08, c.pupil);
        ell(ctx, ex, ey, s * 0.035, s * 0.04, '#111');
      } else if (eyes === 'black') {
        ell(ctx, ex, ey, s * 0.17, s * 0.19, '#050507');
        glowDot(ctx, ex, ey, s * 0.028, 'rgba(255,255,255,1)');
      } else if (eyes === 'glow') {
        glowDot(ctx, ex, ey, s * 0.07, 'rgba(255,255,240,1)');
      }
    }
    if (c.brows) {
      ctx.fillStyle = c.dark;
      ctx.save(); ctx.translate(-s * 0.42, -s * 0.5); ctx.rotate(0.18);
      ctx.fillRect(-s * 0.22, 0, s * 0.44, s * 0.09); ctx.restore();
      ctx.save(); ctx.translate(s * 0.42, -s * 0.5); ctx.rotate(-0.18);
      ctx.fillRect(-s * 0.22, 0, s * 0.44, s * 0.09); ctx.restore();
    }
    // freckle dots
    if (!c.beak) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++)
        ell(ctx, sgn * s * (0.3 + i * 0.09), s * (0.4 + (i % 2) * 0.07), s * 0.018, s * 0.018, 'rgba(0,0,0,0.35)');
    }

    /* ----- hat ----- */
    if (c.hat) {
      fillRR(ctx, -s * 0.38, -s * 1.34, s * 0.76, s * 0.6, s * 0.08, '#2b2733');
      ctx.fillStyle = '#3a3546';
      ctx.fillRect(-s * 0.38, -s * 0.95, s * 0.76, s * 0.12);
      ell(ctx, 0, -s * 0.78, s * 0.62, s * 0.13, '#2b2733');
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.78, s * 0.62, s * 0.13, 0, 0, TAU);
      ctx.stroke();
      rr(ctx, -s * 0.38, -s * 1.34, s * 0.76, s * 0.5, s * 0.08);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEndoHead(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    ell(ctx, 0, 0, s, s * 0.95, '#71757e');
    ell(ctx, 0, s * 0.05, s * 0.8, s * 0.75, '#565a63');
    ell(ctx, -s * 0.38, -s * 0.12, s * 0.22, s * 0.25, '#17171b');
    ell(ctx, s * 0.38, -s * 0.12, s * 0.22, s * 0.25, '#17171b');
    glowDot(ctx, -s * 0.38, -s * 0.12, s * 0.05, 'rgba(255,255,255,1)');
    glowDot(ctx, s * 0.38, -s * 0.12, s * 0.05, 'rgba(255,255,255,1)');
    fillRR(ctx, -s * 0.42, s * 0.42, s * 0.84, s * 0.3, s * 0.08, '#4a4e57');
    ctx.fillStyle = '#c9c9c2';
    for (let i = -3; i <= 3; i++)
      ctx.fillRect(i * s * 0.12 - s * 0.04, s * 0.44, s * 0.08, s * 0.12);
    ctx.restore();
  }

  /* ---------- room helpers ---------- */

  function wallRoom(ctx, wallTop, wallBot, withChecker = true) {
    const g = ctx.createLinearGradient(0, 0, 0, 500);
    g.addColorStop(0, wallTop); g.addColorStop(1, wallBot);
    ctx.fillStyle = g;
    ctx.fillRect(-60, 0, W + 120, 480);
    if (withChecker) {
      for (let x = -60; x < W + 60; x += 36) {
        const k = Math.floor(x / 36) % 2;
        ctx.fillStyle = k ? '#26262c' : '#0c0c10';
        ctx.fillRect(x, 408, 36, 34);
        ctx.fillStyle = k ? '#0c0c10' : '#26262c';
        ctx.fillRect(x, 442, 36, 34);
      }
    }
    // floor (perspective checker)
    ctx.fillStyle = '#0a0a0e';
    ctx.fillRect(-60, 476, W + 120, H - 476);
    for (let i = 0; i < 9; i++) {
      const t0 = i / 9, t1 = (i + 1) / 9;
      const y0 = 476 + 244 * t0 * t0, y1 = 476 + 244 * t1 * t1;
      const w0 = 90 * (0.35 + t0 * 1.5), w1 = 90 * (0.35 + t1 * 1.5);
      for (let cix = -9; cix <= 9; cix++) {
        if ((cix + i) % 2) continue;
        ctx.fillStyle = 'rgba(120,120,140,0.07)';
        ctx.beginPath();
        ctx.moveTo(640 + cix * w0, y0); ctx.lineTo(640 + (cix + 1) * w0, y0);
        ctx.lineTo(640 + (cix + 1) * w1, y1); ctx.lineTo(640 + cix * w1, y1);
        ctx.closePath(); ctx.fill();
      }
    }
  }

  function curtain(ctx, x0, x1, y0, y1, gap = 0) {
    // gap = half-width of the opening in the middle (px)
    const mid = (x0 + x1) / 2;
    const fold = 34;
    for (const side of [-1, 1]) {
      const from = side < 0 ? x0 : mid + gap;
      const to = side < 0 ? mid - gap : x1;
      if (to <= from) continue;
      for (let x = from; x < to; x += fold) {
        const w = Math.min(fold, to - x);
        const shade = (Math.floor(x / fold) % 2) ? '#4a2a66' : '#3a1f52';
        ctx.fillStyle = shade;
        ctx.fillRect(x, y0, w, y1 - y0);
      }
      // stars
      ctx.fillStyle = 'rgba(230,220,255,0.5)';
      for (let i = 0; i < 14; i++) {
        const sx = from + ((i * 73.7) % Math.max(1, to - from));
        const sy = y0 + ((i * 47.3) % (y1 - y0));
        ctx.fillRect(sx, sy, 3, 3);
      }
    }
    if (gap > 0) {
      ctx.fillStyle = '#07070a';
      ctx.fillRect(mid - gap, y0, gap * 2, y1 - y0);
    }
    // rod
    ctx.fillStyle = '#55555f';
    ctx.fillRect(x0 - 14, y0 - 10, x1 - x0 + 28, 8);
  }

  function hallway(ctx, mirror) {
    ctx.save();
    if (mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.fillStyle = '#101018'; ctx.fillRect(-60, 0, W + 120, H);
    // end wall with a far door
    ctx.fillStyle = '#20202c'; ctx.fillRect(500, 150, 300, 400);
    ctx.fillStyle = '#0a0a10'; ctx.fillRect(590, 260, 120, 290);
    ctx.strokeStyle = '#33333f'; ctx.lineWidth = 5;
    ctx.strokeRect(590, 260, 120, 290);
    // left wall
    poly(ctx, [[-60, 0], [500, 150], [500, 550], [-60, 720]], '#232330');
    // right wall
    poly(ctx, [[1340, 0], [800, 150], [800, 550], [1340, 720]], '#1a1a26');
    // baseboards
    ctx.strokeStyle = 'rgba(190,190,215,0.16)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-60, 690); ctx.lineTo(500, 542); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1340, 690); ctx.lineTo(800, 542); ctx.stroke();
    // floor
    poly(ctx, [[-60, 720], [500, 550], [800, 550], [1340, 720]], '#15151e');
    ctx.strokeStyle = 'rgba(150,150,180,0.14)'; ctx.lineWidth = 2;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-60 + i * 230, 720); ctx.lineTo(500 + i * 50, 550);
      ctx.stroke();
    }
    // ceiling
    poly(ctx, [[-60, 0], [500, 150], [800, 150], [1340, 0]], '#12121a');
    // ceiling light pools
    for (let i = 0; i < 3; i++) {
      const t = 0.3 + i * 0.24;
      const w2 = 150 * (1 - t * 0.55);
      ctx.fillStyle = 'rgba(205,210,190,0.16)';
      ctx.fillRect(640 - w2 / 2, 16 + 128 * t, w2, 9);
      const fg = ctx.createRadialGradient(640, 40 + 130 * t, 4, 640, 40 + 130 * t, 190 * (1 - t * 0.4));
      fg.addColorStop(0, 'rgba(200,205,185,0.06)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(340, 0, 600, 620);
    }
    // posters on left wall
    ctx.save();
    ctx.translate(150, 240); ctx.transform(1, 0.22, 0, 1, 0, 0);
    fillRR(ctx, 0, 0, 90, 120, 4, '#c9c2ae');
    fillRR(ctx, 110, 10, 90, 120, 4, '#b8c9ae');
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center';
    ctx.fillText('FAZBEAR', 45, 30);
    ctx.restore();
    ctx.restore();
  }

  /* ---------- character spots per room ---------- */

  const SPOTS = {
    dining: {
      bonnie: [360, 350, 58, { body: true, eyes: 'glow' }],
      chica: [830, 345, 58, { body: true, eyes: 'glow', jaw: 0.25 }],
      freddy: [615, 340, 60, { body: true, eyes: 'glow' }],
    },
    backstage: {
      bonnie: [340, 350, 100, { body: true, eyes: 'black', jaw: 0.1 }],
    },
    whall: {
      bonnie: [630, 370, 74, { body: true, eyes: 'glow' }],
    },
    closet: {
      bonnie: [560, 390, 155, { eyes: 'black', jaw: 0.15 }],
    },
    wcorner: {
      bonnie: [600, 390, 150, { eyes: 'black', jaw: 0.3, tilt: -0.08 }],
    },
    restrooms: {
      chica: [830, 360, 64, { body: true, eyes: 'glow', jaw: 0.35 }],
      freddy: [430, 355, 66, { body: true, eyes: 'glow' }],
    },
    ehall: {
      chica: [640, 370, 74, { body: true, eyes: 'glow', jaw: 0.3 }],
      freddy: [500, 365, 76, { body: true, eyes: 'glow' }],
    },
    ecorner: {
      chica: [560, 385, 140, { eyes: 'black', jaw: 0.45 }],
      freddy: [700, 395, 155, { eyes: 'glow', tilt: 0.06 }],
    },
  };

  function charsInRoom(G, room) {
    const out = [];
    for (const who of ['freddy', 'bonnie', 'chica']) {
      const a = G[who];
      if (a.room === room && !a.inOffice) out.push(who);
    }
    return out;
  }

  function drawSpots(ctx, G, room) {
    for (const who of charsInRoom(G, room)) {
      const spot = SPOTS[room] && SPOTS[room][who];
      if (spot) drawChar(ctx, who, spot[0], spot[1], spot[2], spot[3]);
    }
  }

  /* ---------- room renderers ---------- */

  const ROOMS = {};

  ROOMS['1A'] = (ctx, G, t) => { // Show Stage
    ctx.fillStyle = '#0a0a0e'; ctx.fillRect(-60, 0, W + 120, H);
    curtain(ctx, -60, W + 60, 60, 470);
    // stage floor
    poly(ctx, [[-60, 470], [W + 60, 470], [W + 60, 610], [-60, 610]], '#241d16');
    ctx.fillStyle = '#161210'; ctx.fillRect(-60, 610, W + 120, 130);
    ctx.strokeStyle = 'rgba(255,230,180,0.12)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-60, 474); ctx.lineTo(W + 60, 474); ctx.stroke();
    // string lights
    for (let i = 0; i < 16; i++) {
      const x = 30 + i * 82, y = 46 + Math.sin(i * 1.7) * 8;
      glowDot(ctx, x, y, 3, i % 2 ? 'rgba(255,190,120,1)' : 'rgba(160,200,255,1)');
    }
    const on = charsInRoom(G, 'stage');
    if (on.includes('bonnie')) drawChar(ctx, 'bonnie', 400, 285, 62, { body: true, guitar: true });
    if (on.includes('freddy')) drawChar(ctx, 'freddy', 645, 270, 66, { body: true, mic: true });
    if (on.includes('chica')) drawChar(ctx, 'chica', 880, 285, 62, { body: true, cupcake: true, jaw: 0.2 });
  };

  ROOMS['1B'] = (ctx, G, t) => { // Dining Area
    wallRoom(ctx, '#121218', '#1a1a24');
    // pennant banner
    for (let i = 0; i < 18; i++) {
      const x = i * 76, y = 70 + Math.sin(i * 0.9) * 10;
      poly(ctx, [[x, y], [x + 60, y - 6], [x + 34, y + 40]],
        ['#8c3a4a', '#3a6a8c', '#8c7a3a'][i % 3]);
    }
    ctx.strokeStyle = 'rgba(200,200,220,0.15)';
    ctx.beginPath(); ctx.moveTo(0, 70); ctx.quadraticCurveTo(640, 110, 1280, 70); ctx.stroke();
    drawSpots(ctx, G, 'dining');
    // party tables
    for (const [tx, ty, tw] of [[140, 500, 420], [720, 500, 420], [420, 600, 500]]) {
      poly(ctx, [[tx, ty], [tx + tw, ty], [tx + tw - 26, ty + 60], [tx + 26, ty + 60]], '#d8d4c8');
      ctx.fillStyle = '#1c1c24';
      ctx.fillRect(tx + 20, ty + 60, tw - 40, 14);
      for (let i = 0; i < 5; i++) {
        const hx = tx + 50 + i * (tw - 100) / 4;
        poly(ctx, [[hx - 10, ty + 6], [hx + 10, ty + 6], [hx, ty - 22]],
          ['#b04a5a', '#4a6ab0', '#b0964a', '#5aa04a'][i % 4]);
        ell(ctx, hx, ty - 24, 4, 4, '#ddd');
      }
    }
  };

  ROOMS['5'] = (ctx, G, t) => { // Backstage
    wallRoom(ctx, '#101014', '#16161c', false);
    // shelf with spare heads
    ctx.fillStyle = '#2a241e'; ctx.fillRect(560, 250, 640, 16);
    ctx.fillStyle = '#221d18'; ctx.fillRect(560, 266, 640, 8);
    drawChar(ctx, 'freddy', 660, 200, 44, { eyes: 'black' });
    drawChar(ctx, 'bonnie', 810, 205, 42, { eyes: 'black' });
    drawChar(ctx, 'chica', 950, 205, 42, { eyes: 'black', jaw: 0.2 });
    drawEndoHead(ctx, 1090, 205, 42);
    // work table with endoskeleton
    poly(ctx, [[640, 520], [1180, 520], [1150, 610], [670, 610]], '#3a3a42');
    ctx.fillStyle = '#26262c'; ctx.fillRect(680, 610, 440, 16);
    drawEndoHead(ctx, 900, 460, 55);
    fillRR(ctx, 830, 505, 140, 30, 8, '#565a63');
    drawSpots(ctx, G, 'backstage');
  };

  ROOMS['1C'] = (ctx, G, t) => { // Pirate Cove
    ctx.fillStyle = '#0a0a0e'; ctx.fillRect(-60, 0, W + 120, H);
    // cove stage
    poly(ctx, [[80, 520], [1200, 520], [1160, 620], [120, 620]], '#241d16');
    ctx.fillStyle = '#14100d'; ctx.fillRect(-60, 620, W + 120, 120);
    const st = G.foxy.stage;
    const sway = Math.sin(t * 0.8) * 4;
    if (st <= 0) {
      curtain(ctx, 240, 1040, 110, 522, 0);
    } else if (st === 1) {
      curtain(ctx, 240, 1040, 110, 522, 44 + sway);
      drawChar(ctx, 'foxy', 640, 330, 55, { eyes: 'glow', jaw: 0.15 });
    } else if (st === 2) {
      curtain(ctx, 240, 1040, 110, 522, 140 + sway);
      drawChar(ctx, 'foxy', 620, 330, 78, { body: true, eyes: 'glow', jaw: 0.45, tilt: -0.14 });
    } else {
      curtain(ctx, 240, 1040, 110, 522, 330);
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(400, 140, 480, 380);
    }
    // sign
    ctx.save();
    ctx.translate(410, 570); ctx.rotate(-0.05);
    fillRR(ctx, -150, -60, 300, 116, 8, '#b8ad96');
    ctx.fillStyle = '#5c4632';
    ctx.font = 'bold 34px "Courier New",monospace'; ctx.textAlign = 'center';
    ctx.fillText(st >= 3 ? 'IT\'S ME' : 'SORRY!', 0, -14);
    ctx.font = 'bold 22px "Courier New",monospace';
    ctx.fillText(st >= 3 ? '' : 'OUT OF ORDER', 0, 24);
    ctx.restore();
  };

  ROOMS['2A'] = (ctx, G, t) => { // West Hall
    hallway(ctx, false);
    drawSpots(ctx, G, 'whall');
    if (G.foxy.running) {
      const p = Math.min(1, G.foxy.runT / 1.9);
      const fx = 560 + p * 560, fy = 330 + p * 160, fs = 60 + p * 70;
      ctx.save(); ctx.globalAlpha = 0.35;
      drawChar(ctx, 'foxy', fx - 60, fy, fs, { body: true, eyes: 'glow', jaw: 0.8, tilt: 0.3 });
      ctx.restore();
      drawChar(ctx, 'foxy', fx, fy, fs, { body: true, eyes: 'glow', jaw: 0.9, tilt: 0.34 });
    }
  };

  ROOMS['2B'] = (ctx, G, t) => { // West Hall Corner
    wallRoom(ctx, '#131319', '#1b1b25');
    // CELEBRATE poster
    ctx.save();
    ctx.translate(880, 150);
    fillRR(ctx, 0, 0, 220, 300, 6, '#cfc7b0');
    drawChar(ctx, 'freddy', 110, 120, 55, {});
    ctx.fillStyle = '#8a2f2f';
    ctx.font = 'bold 30px Arial'; ctx.textAlign = 'center';
    ctx.fillText('CELEBRATE!', 110, 250);
    ctx.restore();
    drawSpots(ctx, G, 'wcorner');
  };

  ROOMS['3'] = (ctx, G, t) => { // Supply Closet
    wallRoom(ctx, '#0e0e12', '#15151b', false);
    // shelves
    for (let i = 0; i < 3; i++) {
      const y = 160 + i * 110;
      ctx.fillStyle = '#26211c'; ctx.fillRect(820, y, 400, 14);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = ['#2f3a44', '#443a2f', '#34442f'][b % 3];
        ctx.fillRect(840 + b * 76, y - 44, 42, 44);
      }
    }
    // mop
    ctx.strokeStyle = '#4a3c2c'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(240, 560); ctx.lineTo(300, 200); ctx.stroke();
    ell(ctx, 236, 570, 34, 20, '#7a7468');
    fillRR(ctx, 160, 560, 120, 70, 10, '#3c4048');
    drawSpots(ctx, G, 'closet');
  };

  ROOMS['7'] = (ctx, G, t) => { // Restrooms
    wallRoom(ctx, '#14161a', '#1d2026', false);
    // tiles
    ctx.strokeStyle = 'rgba(160,180,200,0.10)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 420); ctx.stroke(); }
    for (let y = 0; y < 420; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // doorways
    for (const [dx, label] of [[300, 'GUYS'], [760, 'GALS']]) {
      ctx.fillStyle = '#08080b'; ctx.fillRect(dx, 180, 150, 300);
      ctx.strokeStyle = '#2c2c36'; ctx.lineWidth = 6; ctx.strokeRect(dx, 180, 150, 300);
      ctx.fillStyle = '#9a9aa8';
      ctx.font = 'bold 22px Arial'; ctx.textAlign = 'center';
      ctx.fillText(label, dx + 75, 160);
    }
    drawSpots(ctx, G, 'restrooms');
  };

  ROOMS['6'] = (ctx, G, t) => { // Kitchen — audio only
    ctx.fillStyle = '#000'; ctx.fillRect(-60, 0, W + 120, H);
    ctx.fillStyle = 'rgba(190,190,200,0.8)';
    ctx.font = 'bold 34px "Courier New",monospace'; ctx.textAlign = 'center';
    ctx.fillText('CAMERA DISABLED', W / 2, H / 2 - 18);
    ctx.font = '24px "Courier New",monospace';
    ctx.fillStyle = 'rgba(190,190,200,0.55)';
    ctx.fillText('- AUDIO ONLY -', W / 2, H / 2 + 26);
  };

  ROOMS['4A'] = (ctx, G, t) => { // East Hall
    hallway(ctx, true);
    drawSpots(ctx, G, 'ehall');
  };

  ROOMS['4B'] = (ctx, G, t) => { // East Hall Corner
    wallRoom(ctx, '#131318', '#1c1c24');
    // rules poster
    ctx.save();
    ctx.translate(180, 130);
    fillRR(ctx, 0, 0, 240, 330, 6, '#c5bda6');
    ctx.fillStyle = '#3a3a3a';
    ctx.font = 'bold 24px Arial'; ctx.textAlign = 'center';
    ctx.fillText('RULES', 120, 40);
    ctx.font = '15px Arial'; ctx.textAlign = 'left';
    ['1. Don\'t run', '2. Don\'t yell', '3. Don\'t scream', '4. Don\'t poop', '   on the floor', '5. Stay close to', '   your mom', '6. Don\'t touch', '   Freddy', '7. Don\'t hit', '8. Leave before', '   dark'].forEach((l, i) => ctx.fillText(l, 26, 76 + i * 21));
    ctx.restore();
    drawSpots(ctx, G, 'ecorner');
  };

  function drawRoom(ctx, camId, G, t) {
    const fn = ROOMS[camId];
    if (fn) fn(ctx, G, t);
    // room darkness
    ctx.fillStyle = 'rgba(2,2,8,0.25)';
    ctx.fillRect(-60, 0, W + 120, H);
  }

  /* ============================================================
     OFFICE
     ============================================================ */

  const OFF = {
    doorL: { x: 190, w: 210, y: 110, h: 470 },
    doorR: { x: 1700, w: 210, y: 110, h: 470 },
    winL: { x: 448, w: 150, y: 170, h: 210 },
    winR: { x: 1502, w: 150, y: 170, h: 210 },
    btnL: { x: 64, doorY: 280, lightY: 372, w: 78, h: 78 },
    btnR: { x: 1958, doorY: 280, lightY: 372, w: 78, h: 78 },
  };

  let officeBase = null;

  function buildOfficeBase() {
    officeBase = document.createElement('canvas');
    officeBase.width = SCENE_W; officeBase.height = H;
    const c = officeBase.getContext('2d');

    // walls
    const g = c.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, '#0d0d14'); g.addColorStop(0.75, '#181822'); g.addColorStop(1, '#1c1c26');
    c.fillStyle = g; c.fillRect(0, 0, SCENE_W, 560);
    // ceiling
    c.fillStyle = '#0a0a10'; c.fillRect(0, 0, SCENE_W, 84);
    c.strokeStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x < SCENE_W; x += 160) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 84); c.stroke(); }
    // checker trim
    for (let x = 0; x < SCENE_W; x += 36) {
      const k = Math.floor(x / 36) % 2;
      c.fillStyle = k ? '#262630' : '#0b0b0f';
      c.fillRect(x, 500, 36, 30);
      c.fillStyle = k ? '#0b0b0f' : '#262630';
      c.fillRect(x, 530, 36, 30);
    }
    // floor
    const fg = c.createLinearGradient(0, 560, 0, H);
    fg.addColorStop(0, '#15151c'); fg.addColorStop(1, '#08080c');
    c.fillStyle = fg; c.fillRect(0, 560, SCENE_W, H - 560);
    c.strokeStyle = 'rgba(150,150,180,0.05)';
    for (let i = 0; i < 12; i++) {
      c.beginPath(); c.moveTo(i * 200 - 100, H); c.lineTo(i * 200 + 40, 560); c.stroke();
    }

    // door frames + openings (openings filled black; dynamic layer draws interiors)
    for (const d of [OFF.doorL, OFF.doorR]) {
      c.fillStyle = '#050508';
      c.fillRect(d.x, d.y, d.w, d.h);
      c.strokeStyle = '#2e2e3a'; c.lineWidth = 10;
      c.strokeRect(d.x - 5, d.y - 5, d.w + 10, d.h + 10);
      c.strokeStyle = '#101018'; c.lineWidth = 3;
      c.strokeRect(d.x - 12, d.y - 12, d.w + 24, d.h + 24);
    }
    // windows
    for (const w of [OFF.winL, OFF.winR]) {
      c.fillStyle = '#04040a';
      c.fillRect(w.x, w.y, w.w, w.h);
      c.strokeStyle = '#2e2e3a'; c.lineWidth = 8;
      c.strokeRect(w.x - 4, w.y - 4, w.w + 8, w.h + 8);
      c.strokeStyle = '#22222c'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(w.x + w.w / 2, w.y); c.lineTo(w.x + w.w / 2, w.y + w.h); c.stroke();
    }
    // button panels (frames only; states drawn dynamically)
    for (const b of [OFF.btnL, OFF.btnR]) {
      fillRRc(c, b.x - 14, b.doorY - 16, b.w + 28, (b.lightY + b.h) - b.doorY + 32, 10, '#15151d');
    }

    /* --- desk --- */
    const dx = 780, dw = 640;
    // desk top
    poly2(c, [[dx, 508], [dx + dw, 508], [dx + dw + 40, 560], [dx - 40, 560]], '#2b2b36');
    // desk front
    c.fillStyle = '#1e1e28'; c.fillRect(dx - 40, 560, dw + 80, 150);
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 3;
    c.strokeRect(dx + 20, 585, 180, 100);
    c.strokeRect(dx + dw - 200, 585, 180, 100);
    // papers
    c.save();
    c.translate(dx + 250, 512); c.rotate(-0.08);
    c.fillStyle = '#b9b4a4'; c.fillRect(0, 0, 90, 56);
    c.fillStyle = '#a8a394'; c.fillRect(24, -10, 90, 56);
    c.restore();
    // cup
    fillRRc(c, dx + 386, 478, 26, 34, 4, '#7a3c3c');
    // wires
    c.strokeStyle = '#0c0c12'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(dx + 120, 520);
    c.quadraticCurveTo(dx + 60, 600, dx - 60, 640); c.stroke();

    // monitor (screen itself drawn dynamically)
    fillRRc(c, dx + 60, 420, 150, 100, 8, '#15151c');
    c.fillStyle = '#2a2a34'; c.fillRect(dx + 120, 520, 30, 14);
    // cupcake toy on desk
    const ccx = dx + 330, ccy = 482;
    fillRRc(c, ccx - 22, ccy, 44, 30, 6, '#c05a34');
    c.beginPath(); c.ellipse(ccx, ccy - 4, 24, 18, 0, 0, TAU); c.fillStyle = '#c2488a'; c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(ccx - 8, ccy - 8, 4, 0, TAU); c.fill();
    c.beginPath(); c.arc(ccx + 8, ccy - 8, 4, 0, TAU); c.fill();
    c.fillStyle = '#111';
    c.beginPath(); c.arc(ccx - 8, ccy - 8, 2, 0, TAU); c.fill();
    c.beginPath(); c.arc(ccx + 8, ccy - 8, 2, 0, TAU); c.fill();
    // fan base (blades dynamic)
    const fx = 1270, fy = 505;
    c.fillStyle = '#23232d';
    c.fillRect(fx - 8, fy - 40, 16, 46);
    c.beginPath(); c.ellipse(fx, fy + 8, 40, 10, 0, 0, TAU); c.fill();

    /* --- wall decor --- */
    // CELEBRATE poster
    c.save();
    c.translate(890, 150);
    fillRRc(c, 0, 0, 170, 230, 4, '#cfc7b0');
    drawChar(c, 'freddy', 85, 92, 42, {});
    c.fillStyle = '#8a2f2f';
    c.font = 'bold 22px Arial'; c.textAlign = 'center';
    c.fillText('CELEBRATE!', 85, 196);
    c.restore();
    // kids' drawings
    const drawKid = (px, py, rot, ink) => {
      c.save(); c.translate(px, py); c.rotate(rot);
      c.fillStyle = '#c4bfae'; c.fillRect(0, 0, 74, 92);
      c.strokeStyle = ink; c.lineWidth = 3;
      c.beginPath(); c.arc(37, 30, 13, 0, TAU); c.stroke();
      c.beginPath(); c.moveTo(37, 43); c.lineTo(37, 68);
      c.moveTo(37, 50); c.lineTo(22, 62); c.moveTo(37, 50); c.lineTo(52, 62);
      c.moveTo(37, 68); c.lineTo(26, 86); c.moveTo(37, 68); c.lineTo(48, 86);
      c.stroke();
      c.restore();
    };
    drawKid(690, 180, -0.06, '#7a4a4a');
    drawKid(775, 195, 0.09, '#4a5a7a');
    drawKid(705, 292, 0.03, '#4a7a52');
    // STAFF ONLY sign right of desk
    c.save();
    c.translate(1460, 220);
    fillRRc(c, 0, 0, 110, 60, 4, '#8f8f9c');
    c.fillStyle = '#22222a';
    c.font = 'bold 16px Arial'; c.textAlign = 'center';
    c.fillText('STAFF', 55, 26); c.fillText('ONLY', 55, 46);
    c.restore();

    function fillRRc(cc, x, y, w, h, r, col) {
      rr(cc, x, y, w, h, r); cc.fillStyle = col; cc.fill();
    }
    function poly2(cc, pts, col) {
      cc.beginPath(); cc.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) cc.lineTo(pts[i][0], pts[i][1]);
      cc.closePath(); cc.fillStyle = col; cc.fill();
    }
  }

  function drawDoorway(ctx, side, G, t) {
    const d = side === 'L' ? OFF.doorL : OFF.doorR;
    const st = side === 'L' ? G.doorL : G.doorR;
    const who = side === 'L' ? G.bonnie : G.chica;
    const atDoor = who.room === (side === 'L' ? 'ldoor' : 'rdoor');

    // interior
    ctx.save();
    ctx.beginPath(); ctx.rect(d.x, d.y, d.w, d.h); ctx.clip();
    if (st.light && !G.powerOut) {
      const g = ctx.createLinearGradient(d.x, d.y, d.x, d.y + d.h);
      g.addColorStop(0, '#3e3a2c'); g.addColorStop(1, '#181610');
      ctx.fillStyle = g; ctx.fillRect(d.x, d.y, d.w, d.h);
      // hallway floor hint
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(d.x, d.y + d.h - 90, d.w, 90);
      ctx.strokeStyle = 'rgba(255,240,200,0.12)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y + d.h - 60); ctx.lineTo(d.x + d.w, d.y + d.h - 60);
      ctx.stroke();
      if (atDoor) {
        const flick = Math.random() < 0.93;
        if (flick) {
          drawChar(ctx, side === 'L' ? 'bonnie' : 'chica',
            d.x + d.w / 2, d.y + 230, 84,
            { body: true, eyes: 'black', jaw: 0.28, alpha: 0.97 });
        }
      }
    } else {
      ctx.fillStyle = '#030306'; ctx.fillRect(d.x, d.y, d.w, d.h);
    }
    // sliding door slab
    if (st.anim > 0.002) {
      const hh = d.h * Math.min(1, st.anim);
      const dg = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
      dg.addColorStop(0, '#3c3f4a'); dg.addColorStop(0.5, '#565a68'); dg.addColorStop(1, '#33363f');
      ctx.fillStyle = dg;
      ctx.fillRect(d.x, d.y, d.w, hh);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
      for (let i = 1; i < 6; i++) {
        const yy = d.y + (hh * i) / 6;
        ctx.beginPath(); ctx.moveTo(d.x, yy); ctx.lineTo(d.x + d.w, yy); ctx.stroke();
      }
      ctx.fillStyle = '#20222a';
      ctx.fillRect(d.x, d.y + hh - 12, d.w, 12);
    }
    ctx.restore();
    // frame overlay
    ctx.strokeStyle = '#2e2e3a'; ctx.lineWidth = 10;
    ctx.strokeRect(d.x - 5, d.y - 5, d.w + 10, d.h + 10);
  }

  function drawWindow(ctx, side, G) {
    const w = side === 'L' ? OFF.winL : OFF.winR;
    const st = side === 'L' ? G.doorL : G.doorR;
    if (st.light && !G.powerOut) {
      ctx.fillStyle = 'rgba(210,190,140,0.10)';
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }
  }

  function drawButtons(ctx, side, G, blocked) {
    const b = side === 'L' ? OFF.btnL : OFF.btnR;
    const st = side === 'L' ? G.doorL : G.doorR;
    const drawBtn = (y, label, active, colorOn, colorOff) => {
      rr(ctx, b.x, y, b.w, b.h, 12);
      ctx.fillStyle = active ? colorOn : colorOff;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = active ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.14)';
      ctx.stroke();
      if (active) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,120,120,0.08)';
        ctx.fillRect(b.x - 12, y - 12, b.w + 24, b.h + 24);
        ctx.restore();
      }
      ctx.fillStyle = active ? '#fff' : 'rgba(255,255,255,0.55)';
      ctx.font = 'bold 17px Arial'; ctx.textAlign = 'center';
      ctx.fillText(label, b.x + b.w / 2, y + b.h / 2 + 6);
    };
    drawBtn(b.doorY, 'DOOR', st.closed, '#c23434', '#4a2026');
    drawBtn(b.lightY, 'LIGHT', st.light, '#d8cc70', '#3c3c30');
    if (blocked && Math.floor(performance.now() / 160) % 2) {
      ctx.strokeStyle = 'rgba(255,60,60,0.8)'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(b.x + 8, b.doorY + 8); ctx.lineTo(b.x + b.w - 8, b.doorY + b.h - 8);
      ctx.moveTo(b.x + b.w - 8, b.doorY + 8); ctx.lineTo(b.x + 8, b.doorY + b.h - 8);
      ctx.stroke();
    }
  }

  function drawOffice(ctx, G, t) {
    if (!officeBase) buildOfficeBase();
    const panX = Math.round(G.pan * (SCENE_W - W));
    ctx.save();
    ctx.translate(-panX, 0);
    ctx.drawImage(officeBase, 0, 0);

    // ceiling light
    const lx = 900, ly = 62;
    ctx.fillStyle = '#1c1c26';
    ctx.fillRect(lx - 100, 38, 200, 18);
    if (!G.powerOut) {
      const flick = 0.75 + Math.random() * 0.25;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lg = ctx.createRadialGradient(lx, ly, 10, lx, ly, 620);
      lg.addColorStop(0, `rgba(190,195,180,${0.13 * flick})`);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 640, 0, 1280, 700);
      ctx.fillStyle = `rgba(220,225,205,${0.55 * flick})`;
      ctx.fillRect(lx - 88, 42, 176, 10);
      ctx.restore();
    }

    drawDoorway(ctx, 'L', G, t);
    drawDoorway(ctx, 'R', G, t);
    drawWindow(ctx, 'L', G);
    drawWindow(ctx, 'R', G);

    // fan blades
    const fx = 1270, fy = 505;
    ctx.save();
    ctx.translate(fx, fy - 62);
    ctx.fillStyle = '#2e2e3a';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
    if (!G.powerOut) {
      const a = t * 26;
      ctx.fillStyle = '#8b8fa0';
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(a + (i * TAU) / 3);
        ctx.beginPath(); ctx.ellipse(0, -17, 9, 19, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#565a68';
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.rotate((i * TAU) / 3);
        ctx.beginPath(); ctx.ellipse(0, -17, 9, 19, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
    ctx.strokeStyle = '#454a58'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fillStyle = '#454a58'; ctx.fill();
    ctx.restore();

    // desk monitor screen (little noise picture)
    if (!G.powerOut) {
      ctx.fillStyle = '#0f1f18';
      ctx.fillRect(848, 428, 134, 84);
      ctx.fillStyle = 'rgba(140,255,190,0.12)';
      for (let i = 0; i < 26; i++) {
        ctx.fillRect(852 + Math.random() * 126, 432 + Math.random() * 76, 5, 2);
      }
    } else {
      ctx.fillStyle = '#05070a';
      ctx.fillRect(848, 428, 134, 84);
    }

    const blockedL = G.freddy.inOffice && G.freddy.side === 'L' ||
                     G.bonnie.inOffice && G.bonnie.side === 'L' ||
                     G.chica.inOffice && G.chica.side === 'L';
    const blockedR = G.freddy.inOffice && G.freddy.side === 'R' ||
                     G.bonnie.inOffice && G.bonnie.side === 'R' ||
                     G.chica.inOffice && G.chica.side === 'R';
    drawButtons(ctx, 'L', G, blockedL);
    drawButtons(ctx, 'R', G, blockedR);

    // power-out darkness + freddy face
    if (G.powerOut) {
      ctx.fillStyle = 'rgba(0,0,8,0.82)';
      ctx.fillRect(0, 0, SCENE_W, H);
      if (G.po.phase === 1) {
        const on = (Math.floor(t * 9) % 3) !== 0 && Math.random() < 0.9;
        if (on) {
          const d = OFF.doorL;
          ctx.save();
          ctx.globalAlpha = 0.85;
          drawChar(ctx, 'freddy', d.x + d.w / 2, d.y + 250, 82,
            { body: true, eyes: 'glow', jaw: 0.15, alpha: 0.22 });
          ctx.restore();
          glowDot(ctx, d.x + d.w / 2 - 34, d.y + 238, 6, 'rgba(255,255,255,1)');
          glowDot(ctx, d.x + d.w / 2 + 34, d.y + 238, 6, 'rgba(255,255,255,1)');
        }
      }
    }
    ctx.restore();
  }

  return { SCENE_W, OFF, CHARS, drawChar, drawEndoHead, drawRoom, drawOffice, rr, ell, poly, glowDot };
})();
