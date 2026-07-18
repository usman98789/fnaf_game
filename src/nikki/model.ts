import * as THREE from 'three';

// Nikki — procedural, code-rigged (plan §6): primitives, canvas face, tracking
// eyes, sine-based gait with per-stage distortion, reverse-glide for CATCH.

export type Stage = 0 | 1 | 2 | 3;

export class NikkiModel {
  group = new THREE.Group();
  private hips = new THREE.Group();
  private torso = new THREE.Group();
  head = new THREE.Group();
  private armL: THREE.Mesh;
  private armR: THREE.Mesh;
  private hairMat: THREE.MeshLambertMaterial;
  private dressMat: THREE.MeshLambertMaterial;
  private faceCanvas = document.createElement('canvas');
  private faceTex: THREE.CanvasTexture;
  private eyeL: THREE.Mesh;
  private eyeR: THREE.Mesh;
  stage: Stage = 0;
  sarahVariant = false;
  gait: 'idle' | 'walk' | 'glide' | 'statue' = 'idle';
  moving = false;
  private phase = 0;

  constructor() {
    this.faceCanvas.width = 128;
    this.faceCanvas.height = 128;
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;

    this.dressMat = new THREE.MeshLambertMaterial({ color: '#7a4a52' });
    this.hairMat = new THREE.MeshLambertMaterial({ color: '#241a18' });

    // legs / skirt
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.85, 10), this.dressMat);
    skirt.position.y = 0.45;
    this.hips.add(skirt);
    // torso
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.5, 10), this.dressMat);
    chest.position.y = 0.25;
    this.torso.add(chest);
    this.torso.position.y = 0.88;
    // pendant — the tiger's-eye, always visible
    const pendant = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 8, 8),
      new THREE.MeshLambertMaterial({ color: '#c07828', emissive: '#5a3410', emissiveIntensity: 0.6 })
    );
    pendant.position.set(0, 0.42, 0.13);
    this.torso.add(pendant);
    // arms
    const armGeo = new THREE.CylinderGeometry(0.045, 0.04, 0.62, 6);
    const skin = new THREE.MeshLambertMaterial({ color: '#c8a890' });
    this.armL = new THREE.Mesh(armGeo, skin);
    this.armL.position.set(-0.22, 0.22, 0);
    this.armL.geometry.translate(0, -0.26, 0);
    this.armR = new THREE.Mesh(armGeo.clone(), skin);
    this.armR.position.set(0.22, 0.22, 0);
    this.armR.geometry.translate(0, -0.26, 0);
    this.torso.add(this.armL, this.armR);
    // head
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshLambertMaterial({ map: this.faceTex }));
    skull.rotation.y = Math.PI / 2; // face texture forward
    this.head.add(skull);
    // hair: flattened cone shells
    const hairBack = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 10, 1, true), this.hairMat);
    hairBack.position.set(0, -0.16, -0.05);
    hairBack.scale.set(1, 1, 0.8);
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10, 0, Math.PI * 2, 0, 1.4), this.hairMat);
    hairTop.position.y = 0.02;
    this.head.add(hairBack, hairTop);
    // tracking eyes: tiny dark spheres just proud of the face
    const eyeGeo = new THREE.SphereGeometry(0.018, 6, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#100a0c' });
    this.eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    this.eyeL.position.set(-0.045, 0.02, 0.128);
    this.eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    this.eyeR.position.set(0.045, 0.02, 0.128);
    this.head.add(this.eyeL, this.eyeR);
    this.head.position.y = 0.62;
    this.torso.add(this.head);

    this.hips.add(this.torso);
    this.group.add(this.hips);
    this.drawFace();
  }

  setStage(stage: Stage, sarahVariant = false, reducedGore = false): void {
    this.stage = stage;
    this.sarahVariant = sarahVariant;
    if (sarahVariant) {
      this.hairMat.color.set('#6a4a2a'); // Sarah-coded hair
      this.dressMat.color.set('#4a6a5a'); // Sarah's dress color
    } else {
      this.hairMat.color.set(stage >= 2 ? '#1a1210' : '#241a18');
      this.dressMat.color.set(stage >= 3 && !reducedGore ? '#5a2a30' : '#7a4a52');
    }
    this.drawFace(reducedGore);
  }

  private drawFace(reducedGore = false): void {
    const c = this.faceCanvas.getContext('2d')!;
    const s = this.stage;
    // pale skin, paler by stage
    const skin = ['#d9bfae', '#d4b6a6', '#cbaba0', '#c2a09a'][s];
    c.fillStyle = skin;
    c.fillRect(0, 0, 128, 128);
    // texture faces the +x hemisphere after rotation; draw features centered
    const cx = 64;
    // shadowed sockets from stage 1
    if (s >= 1) {
      c.fillStyle = 'rgba(60,40,50,0.35)';
      c.beginPath();
      c.ellipse(cx - 14, 58, 9, 6, 0, 0, 7);
      c.ellipse(cx + 14, 58, 9, 6, 0, 0, 7);
      c.fill();
    }
    // the smile — wider and wronger by stage
    const w = 10 + s * 7;
    const y = 84;
    c.strokeStyle = s >= 2 ? '#5a1a20' : '#7a3a40';
    c.lineWidth = s >= 2 ? 4 : 3;
    c.beginPath();
    c.arc(cx, y - 6, w, 0.25, Math.PI - 0.25);
    c.stroke();
    if (s >= 1) {
      // smile corners pulled up
      c.beginPath();
      c.moveTo(cx - w * 0.95, y - 2);
      c.lineTo(cx - w * 1.15, y - 8);
      c.moveTo(cx + w * 0.95, y - 2);
      c.lineTo(cx + w * 1.15, y - 8);
      c.stroke();
    }
    // wounds from the party (stage 2+): forehead + under right eye — persist
    if (s >= 2 && !reducedGore) {
      c.strokeStyle = '#6a1518';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(cx - 8, 34);
      c.lineTo(cx + 2, 42);
      c.moveTo(cx + 18, 64);
      c.lineTo(cx + 24, 72);
      c.stroke();
    }
    if (s >= 3 && !reducedGore) {
      c.fillStyle = 'rgba(110,20,24,0.5)';
      c.fillRect(cx - 30, 96, 60, 22);
      c.fillRect(cx - 40, 40, 8, 40);
    }
    this.faceTex.needsUpdate = true;
  }

  // Head (and eyes) always track the target — never disable this.
  lookAt(target: THREE.Vector3): void {
    const headWorld = new THREE.Vector3();
    this.head.getWorldPosition(headWorld);
    const dir = target.clone().sub(headWorld);
    const yaw = Math.atan2(dir.x, dir.z) - this.group.rotation.y;
    const pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
    // clamp: neck can rotate ±100°, uncanny but bounded
    this.head.rotation.y = clampAngle(yaw, 1.75);
    this.head.rotation.x = THREE.MathUtils.clamp(-pitch, -0.5, 0.5);
  }

  update(dt: number): void {
    const speedMult = this.gait === 'glide' ? 2.4 : 1;
    if (this.moving && this.gait !== 'statue') {
      this.phase += dt * 6 * speedMult;
    }
    const s = this.stage;
    switch (this.gait) {
      case 'walk': {
        const bob = Math.abs(Math.sin(this.phase)) * 0.045;
        this.hips.position.y = bob;
        this.hips.rotation.z = Math.sin(this.phase) * (0.02 + s * 0.012);
        this.torso.rotation.x = 0.02 + s * 0.02;
        this.armL.rotation.x = Math.sin(this.phase) * 0.4;
        this.armR.rotation.x = -Math.sin(this.phase) * 0.4;
        break;
      }
      case 'glide': {
        // reverse-glide: bob runs backwards vs. translation, torso pitched back
        const bob = Math.abs(Math.sin(-this.phase)) * 0.06;
        this.hips.position.y = bob;
        this.torso.rotation.x = -0.09;
        this.hips.rotation.z = Math.sin(-this.phase * 1.7) * 0.05;
        this.armL.rotation.x = Math.sin(-this.phase) * 0.7;
        this.armR.rotation.x = Math.sin(-this.phase + 1.5) * 0.7;
        break;
      }
      case 'statue':
        this.hips.position.y = 0;
        this.hips.rotation.z = 0;
        this.torso.rotation.x = 0;
        this.armL.rotation.x = 0;
        this.armR.rotation.x = 0;
        break;
      default: {
        // idle sway — a touch too slow, a touch too even
        this.hips.position.y = Math.sin(this.phase * 0.3) * 0.008;
        this.phase += dt * 1.2;
        this.armL.rotation.x *= 0.9;
        this.armR.rotation.x *= 0.9;
        this.torso.rotation.x = (0.01 + s * 0.015) * (1 + Math.sin(this.phase * 0.5) * 0.3);
        if (s >= 2) this.hips.rotation.z = Math.sin(this.phase * 7) * 0.006; // twitch
      }
    }
  }
}

function clampAngle(a: number, max: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return THREE.MathUtils.clamp(a, -max, max);
}
