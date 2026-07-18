import * as THREE from 'three';

// All textures are generated on <canvas> at boot (plan §6). Zero image files.

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface TexKit {
  wallpaper: THREE.CanvasTexture;
  wallpaperDark: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  carpet: THREE.CanvasTexture;
  tile: THREE.CanvasTexture;
  kitchenFloor: THREE.CanvasTexture;
  photo: (seed: number, nikkiFace: boolean) => THREE.CanvasTexture;
  polaroid: THREE.CanvasTexture;
  calendar: THREE.CanvasTexture;
  night: THREE.CanvasTexture;
}

export function makeTextures(): TexKit {
  const wallpaper = canvasTex(128, 128, (c) => {
    c.fillStyle = '#b4a284';
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = '#a3906f';
    for (let x = 8; x < 128; x += 24) {
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 128);
      c.stroke();
    }
    c.fillStyle = '#9c8a6b';
    for (let y = 12; y < 128; y += 32)
      for (let x = 20; x < 128; x += 24) {
        c.beginPath();
        c.arc(x, y, 3, 0, 7);
        c.fill();
        c.beginPath();
        c.arc(x + 4, y + 4, 2, 0, 7);
        c.fill();
      }
  });
  const wallpaperDark = canvasTex(128, 128, (c) => {
    c.fillStyle = '#8e7c60';
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = '#7d6b50';
    for (let x = 8; x < 128; x += 24) {
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 128);
      c.stroke();
    }
  });
  const wood = canvasTex(128, 128, (c) => {
    c.fillStyle = '#6d4f33';
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      c.fillStyle = y % 32 === 0 ? '#5f4429' : '#66492e';
      c.fillRect(0, y, 128, 14);
      c.strokeStyle = 'rgba(40,26,14,0.5)';
      c.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const x = (y * 37 + i * 53) % 128;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 10, y + 14);
        c.stroke();
      }
    }
  });
  const carpet = canvasTex(64, 64, (c) => {
    c.fillStyle = '#7a6a52';
    c.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = `rgba(${90 + Math.random() * 40},${75 + Math.random() * 35},${55 + Math.random() * 25},0.5)`;
      c.fillRect(Math.random() * 64, Math.random() * 64, 1.6, 1.6);
    }
  });
  const tile = canvasTex(64, 64, (c) => {
    c.fillStyle = '#b9b3a4';
    c.fillRect(0, 0, 64, 64);
    c.strokeStyle = '#8f897b';
    c.lineWidth = 2;
    for (let i = 0; i <= 64; i += 16) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 64);
      c.stroke();
      c.beginPath();
      c.moveTo(0, i);
      c.lineTo(64, i);
      c.stroke();
    }
  });
  const kitchenFloor = canvasTex(64, 64, (c) => {
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        c.fillStyle = (x + y) % 2 ? '#a49a82' : '#8e8265';
        c.fillRect(x * 16, y * 16, 16, 16);
      }
  });
  const photo = (seed: number, nikkiFace: boolean) =>
    canvasTex(64, 80, (c) => {
      c.fillStyle = '#3a2f22';
      c.fillRect(0, 0, 64, 80);
      c.fillStyle = '#d8ccae';
      c.fillRect(5, 5, 54, 70);
      c.fillStyle = '#8b9a7a';
      c.fillRect(8, 8, 48, 40);
      // simple figures
      const n = 1 + (seed % 3);
      for (let i = 0; i < n; i++) {
        const fx = 18 + i * 14 + (seed % 5);
        c.fillStyle = nikkiFace ? '#e8d5da' : '#d9c3a5';
        c.beginPath();
        c.arc(fx, 26, 5, 0, 7);
        c.fill();
        c.fillStyle = nikkiFace ? '#2a1e22' : '#5a4632';
        c.fillRect(fx - 5, 20, 10, 3); // hair
        if (nikkiFace) {
          c.fillStyle = '#1a1215';
          c.fillRect(fx - 2, 25, 1.5, 1.5);
          c.fillRect(fx + 1, 25, 1.5, 1.5);
          c.beginPath();
          c.arc(fx, 28, 2.5, 0.2, Math.PI - 0.2);
          c.strokeStyle = '#7a2530';
          c.lineWidth = 1;
          c.stroke();
        }
        c.fillStyle = nikkiFace ? '#7c5a66' : '#6b5a48';
        c.fillRect(fx - 4, 31, 8, 14);
      }
      c.fillStyle = '#8a8066';
      c.font = '7px monospace';
      c.fillText(seed % 2 ? 'family' : 'grandma', 12, 70);
    });
  const polaroid = canvasTex(64, 76, (c) => {
    c.fillStyle = '#e8e0cc';
    c.fillRect(0, 0, 64, 76);
    c.fillStyle = '#20181a';
    c.fillRect(6, 6, 52, 52);
    c.fillStyle = '#3d3236';
    c.fillRect(10, 12, 44, 40);
    c.strokeStyle = '#c23b3b';
    c.lineWidth = 2;
    c.strokeText('NOT ME', 14, 70);
  });
  const calendar = canvasTex(64, 80, (c) => {
    c.fillStyle = '#d8ccae';
    c.fillRect(0, 0, 64, 80);
    c.fillStyle = '#8a4a3a';
    c.fillRect(0, 0, 64, 16);
    c.fillStyle = '#3a2f22';
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 7; x++) c.fillRect(4 + x * 8.5, 22 + y * 11, 6, 8);
    c.strokeStyle = '#8a1f1f';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(6, 24);
    c.lineTo(26, 44);
    c.moveTo(26, 24);
    c.lineTo(6, 44);
    c.stroke();
  });
  const night = canvasTex(64, 64, (c) => {
    const grad = c.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, '#0a1020');
    grad.addColorStop(1, '#141c2c');
    c.fillStyle = grad;
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = 'rgba(220,230,255,0.7)';
    for (let i = 0; i < 12; i++) c.fillRect(Math.random() * 64, Math.random() * 30, 1, 1);
  });
  return { wallpaper, wallpaperDark, wood, carpet, tile, kitchenFloor, photo, polaroid, calendar, night };
}
