import * as THREE from 'three';

export interface SanatoriumTextures {
  wallMap: THREE.CanvasTexture;
  wallNormal: THREE.CanvasTexture;
  wallRoughness: THREE.CanvasTexture;
  floorMap: THREE.CanvasTexture;
  floorNormal: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  ceilingMap: THREE.CanvasTexture;
  ceilingNormal: THREE.CanvasTexture;
  doorMap: THREE.CanvasTexture;
  doorNormal: THREE.CanvasTexture;
  metalMap: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  fabricMap: THREE.CanvasTexture;
  fleshMap: THREE.CanvasTexture;
  fleshNormal: THREE.CanvasTexture;
  gaugeMap: THREE.CanvasTexture;
  shadowDisc: THREE.CanvasTexture;
  posterNoticeMap: THREE.CanvasTexture;
  posterAnatomyMap: THREE.CanvasTexture;
  graffitiMap: THREE.CanvasTexture;
  stainDecalMap: THREE.CanvasTexture;
  paperMap: THREE.CanvasTexture;
  windowGlowMap: THREE.CanvasTexture;
  dustMoteMap: THREE.CanvasTexture;
  mistWispMap: THREE.CanvasTexture;
  courtyardGroundMap: THREE.CanvasTexture;
  courtyardGroundNormal: THREE.CanvasTexture;
  courtyardGroundRoughness: THREE.CanvasTexture;
  stoneBrickMap: THREE.CanvasTexture;
  stoneBrickNormal: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  signageMap: THREE.CanvasTexture;
  exitSignMap: THREE.CanvasTexture;
  trainLiveryMap: THREE.CanvasTexture;
  metroRouteMap: THREE.CanvasTexture;
  ticketScreenMap: THREE.CanvasTexture;
  hazardTapeMap: THREE.CanvasTexture;
  dispose: () => void;
}

function seededNoise(x: number, y: number, seed = 1337): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

function fbm(x: number, y: number, seed = 17): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    const ix = Math.floor(x * freq);
    const iy = Math.floor(y * freq);
    const fx = x * freq - ix;
    const fy = y * freq - iy;
    const u = fx * fx * (3 - 2 * fx);
    const w = fy * fy * (3 - 2 * fy);
    const a = seededNoise(ix, iy, seed + i);
    const b = seededNoise(ix + 1, iy, seed + i);
    const c = seededNoise(ix, iy + 1, seed + i);
    const d = seededNoise(ix + 1, iy + 1, seed + i);
    v += amp * ((a * (1 - u) + b * u) * (1 - w) + (c * (1 - u) + d * u) * w);
    amp *= 0.5;
    freq *= 2.02;
  }
  return v;
}

function heightToNormalCanvas(heightData: Float32Array, size: number, strength = 2.8): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightData[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hU = sample(x, y - 1);
      const hD = sample(x, y + 1);
      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSanatoriumTextures(renderer: THREE.WebGLRenderer): SanatoriumTextures {
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const created: THREE.Texture[] = [];
  const reg = <T extends THREE.Texture>(t: T): T => {
    created.push(t);
    return t;
  };

  // 1. WALL TEXTURE SET (512x512): Cracked & chipped ceramic subway tiles + emerald/ochre mosaic band + rust/seepage streaks
  const W = 512;
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = W;
  wallCanvas.height = W;
  const wCtx = wallCanvas.getContext('2d')!;
  const wImg = wCtx.createImageData(W, W);
  const wRoughCanvas = document.createElement('canvas');
  wRoughCanvas.width = W;
  wRoughCanvas.height = W;
  const wrCtx = wRoughCanvas.getContext('2d')!;
  const wrImg = wrCtx.createImageData(W, W);
  const wallHeight = new Float32Array(W * W);

  const friezeTop = 74;
  const bandTop = 102;
  const bandBot = 148;
  const baseTop = 416;

  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const n1 = fbm(x * 0.032, y * 0.032, 11);
      const n2 = fbm(x * 0.16, y * 0.16, 29);
      const speckle = seededNoise(x, y, 53) * 14 - 7;
      const streak = fbm(x * 0.088, y * 0.01, 41);
      const rustRun = fbm(x * 0.06, y * 0.015, 79);
      const mildew = fbm(x * 0.025, y * 0.025, 67);

      let lum = 152 + (n1 - 0.5) * 34;
      let h = 0.6;
      let rough = 120;
      let rTint = 0.96;
      let gTint = 0.96;
      let bTint = 0.92;

      if (y < friezeTop) {
        // Soot-stained concrete upper cornice & ceiling seam with expansion joints
        const seam = x % 128 < 4;
        lum = (seam ? 36 : 74) + (n1 - 0.5) * 34 + (n2 - 0.5) * 24 + speckle * 0.6;
        h = seam ? 0.2 : 0.44 + (n2 - 0.5) * 0.16;
        rough = 218;
        rTint = 0.88;
        gTint = 0.9;
        bTint = 0.92;
      } else if (y >= bandTop && y <= bandBot) {
        // Classic colored metro tile trim band (aged teal-slate & ochre accent border)
        const mosaicX = (x % 32) / 32;
        const mosaicY = ((y - bandTop) % 22) / 22;
        const grout = mosaicX < 0.08 || mosaicX > 0.92 || mosaicY < 0.09 || mosaicY > 0.91;
        const borderTrim = y < bandTop + 7 || y > bandBot - 7;
        if (grout) {
          lum = 36 + (n2 - 0.5) * 12;
          h = 0.18;
          rough = 232;
        } else if (borderTrim) {
          lum = 132 + (n2 - 0.5) * 26 + speckle * 0.4;
          rTint = 0.98;
          gTint = 0.78;
          bTint = 0.34;
          h = 0.74;
          rough = 68;
        } else {
          lum = 92 + (n1 - 0.5) * 28 + speckle * 0.5;
          rTint = 0.32;
          gTint = 0.64;
          bTint = 0.58;
          h = 0.68;
          rough = 64;
        }
      } else if (y > baseTop) {
        // Wet scuffed concrete lower wainscot & flooded waterline stains
        const botFrac = (y - baseTop) / (W - baseTop);
        const waterline = Math.abs(y - 454) < 5;
        lum = 84 - botFrac * 36 + (n1 - 0.5) * 34 + (n2 - 0.5) * 22 + speckle - (waterline ? 20 : 0);
        h = 0.5 + (n2 - 0.5) * 0.18;
        rough = Math.max(32, 195 - botFrac * 125);
        rTint = 0.85;
        gTint = 0.88;
        bTint = 0.88;
      } else {
        // Subway rectangular ceramic brick-bond tiles (64x32) with occasional chipped mortar patches
        const tileRow = Math.floor(y / 32);
        const xOff = x + (tileRow % 2) * 32;
        const tileCol = Math.floor(xOff / 64);
        const ux = (xOff % 64) / 64;
        const uy = (y % 32) / 32;
        const grout = ux < 0.055 || ux > 0.945 || uy < 0.085 || uy > 0.915;
        const tileSeed = seededNoise(tileCol, tileRow, 93);
        const tileJitter = (tileSeed - 0.5) * 22;
        const missingTile = tileSeed > 0.915 && n2 > 0.32;

        if (grout) {
          lum = 38 + (n2 - 0.5) * 16;
          h = 0.14;
          rough = 236;
        } else if (missingTile) {
          // Exposed rough gray concrete mortar backing where ceramic tile broke off
          lum = 76 + (n2 - 0.5) * 34 + speckle;
          h = 0.22 + (n2 - 0.5) * 0.1;
          rough = 228;
          rTint = 0.88;
          gTint = 0.88;
          bTint = 0.86;
        } else {
          const bevel = Math.min(Math.min(ux - 0.055, 0.945 - ux) * 10, Math.min(uy - 0.085, 0.915 - uy) * 6, 1);
          const crack = Math.abs(fbm(x * 0.085, y * 0.085, 121) - 0.5) < 0.015 && n1 > 0.48;
          lum = 178 + tileJitter + (n1 - 0.5) * 28 + bevel * 16 + speckle * 0.35 - (crack ? 72 : 0);
          h = crack ? 0.22 : 0.68 + bevel * 0.18 + (n2 - 0.5) * 0.05;
          rough = crack ? 215 : 46 + (n1 - 0.5) * 44; // Glossy glazed subway ceramic
          rTint = 0.98;
          gTint = 0.96;
          bTint = 0.91;
        }
      }

      // Damp vertical water seepage & rust streaks from tunnel ceiling
      if (streak > 0.56) {
        const damp = Math.min(1, (streak - 0.56) * 2.7);
        lum -= damp * 54;
        rough = Math.max(26, rough - damp * 42);
        rTint *= 0.88;
        gTint *= 0.9;
        bTint *= 0.85;
      }
      if (rustRun > 0.64) {
        const rustAmt = Math.min(1, (rustRun - 0.64) * 2.8);
        lum -= rustAmt * 42;
        rough += rustAmt * 48;
        rTint *= 1.06;
        gTint *= 0.78;
        bTint *= 0.64;
      }
      if (mildew > 0.62) {
        const mAmt = Math.min(1, (mildew - 0.62) * 2.5);
        lum -= mAmt * 42;
        rough += mAmt * 55;
        rTint *= 0.9;
        gTint *= 0.84;
        bTint *= 0.72;
      }

      const cVal = Math.max(0, Math.min(255, Math.round(lum)));
      const rVal = Math.max(16, Math.min(255, Math.round(rough)));
      wImg.data[idx] = Math.min(255, Math.max(0, Math.round(cVal * rTint)));
      wImg.data[idx + 1] = Math.min(255, Math.max(0, Math.round(cVal * gTint)));
      wImg.data[idx + 2] = Math.min(255, Math.max(0, Math.round(cVal * bTint)));
      wImg.data[idx + 3] = 255;
      wrImg.data[idx] = wrImg.data[idx + 1] = wrImg.data[idx + 2] = rVal;
      wrImg.data[idx + 3] = 255;
      wallHeight[y * W + x] = h;
    }
  }
  wCtx.putImageData(wImg, 0, 0);
  wrCtx.putImageData(wrImg, 0, 0);
  const wallNormalCanvas = heightToNormalCanvas(wallHeight, W, 3.2);

  // 2. FLOOR TEXTURE SET (512x512): Metro station concrete slabs + hairline cracks + drainage grates + tactile warning strip
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = W;
  floorCanvas.height = W;
  const fCtx = floorCanvas.getContext('2d')!;
  const fImg = fCtx.createImageData(W, W);
  const fRoughCanvas = document.createElement('canvas');
  fRoughCanvas.width = W;
  fRoughCanvas.height = W;
  const frCtx = fRoughCanvas.getContext('2d')!;
  const frImg = frCtx.createImageData(W, W);
  const floorHeight = new Float32Array(W * W);

  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const n1 = fbm(x * 0.028, y * 0.028, 203);
      const n2 = fbm(x * 0.16, y * 0.16, 211);
      const grit = seededNoise(x, y, 241) * 16 - 8;
      const puddle = fbm(x * 0.018, y * 0.018, 307);
      const crack = Math.abs(fbm(x * 0.042, y * 0.042, 277) - 0.5) < 0.011 && n1 > 0.44;

      const ux = (x % 256) / 256;
      const uy = (y % 256) / 256;
      const joint = ux < 0.02 || ux > 0.98 || uy < 0.02 || uy > 0.98;

      let lum = 92 + (n1 - 0.5) * 34 + (n2 - 0.5) * 24 + grit - (crack ? 38 : 0);
      let h = crack ? 0.24 : 0.55 + (n2 - 0.5) * 0.16;
      let rough = crack ? 225 : 186;
      let rTint = 0.94;
      let gTint = 0.95;
      let bTint = 0.96;

      // Cast-iron recessed subway drain grate in corner quadrant
      const inDrain = x >= 28 && x <= 104 && y >= 28 && y <= 104;
      // Weathered yellow platform tactile bump strip near slab border
      const inTactile = y >= 452 && y <= 496;

      if (joint) {
        lum = 28;
        h = 0.14;
        rough = 238;
      } else if (inDrain) {
        const slotX = ((x - 28) % 12) / 12;
        const slotY = ((y - 28) % 24) / 24;
        const isHole = slotX > 0.28 && slotX < 0.72 && slotY > 0.15 && slotY < 0.85;
        if (isHole) {
          lum = 14;
          h = 0.05;
          rough = 40;
        } else {
          lum = 104 + (n1 - 0.5) * 28;
          h = 0.78;
          rough = 128;
          rTint = 0.96;
          gTint = 0.9;
          bTint = 0.84;
        }
      } else if (inTactile) {
        const bx = ((x % 16) / 16) - 0.5;
        const by = ((y % 16) / 16) - 0.5;
        const bump = Math.hypot(bx, by) < 0.28;
        lum = (bump ? 186 : 150) + (n1 - 0.5) * 28 + grit * 0.5;
        h = bump ? 0.88 : 0.62;
        rough = 148;
        rTint = 1.05;
        gTint = 0.84;
        bTint = 0.28;
      }

      if (puddle > 0.5 && !joint) {
        const wet = Math.min(1, (puddle - 0.5) * 4.6);
        rough = Math.round(rough * (1 - wet * 0.95));
        lum -= wet * 28;
      }

      const cVal = Math.max(0, Math.min(255, Math.round(lum)));
      const rVal = Math.max(6, Math.min(255, Math.round(rough)));
      fImg.data[idx] = Math.min(255, Math.max(0, Math.round(cVal * rTint)));
      fImg.data[idx + 1] = Math.min(255, Math.max(0, Math.round(cVal * gTint)));
      fImg.data[idx + 2] = Math.min(255, Math.max(0, Math.round(cVal * bTint)));
      fImg.data[idx + 3] = 255;
      frImg.data[idx] = frImg.data[idx + 1] = frImg.data[idx + 2] = rVal;
      frImg.data[idx + 3] = 255;
      floorHeight[y * W + x] = h;
    }
  }
  fCtx.putImageData(fImg, 0, 0);
  frCtx.putImageData(frImg, 0, 0);
  const floorNormalCanvas = heightToNormalCanvas(floorHeight, W, 3.0);

  // 3. CEILING TEXTURE SET (256x256): Soot-stained concrete metro vault ribs, rust seepage & cable trays
  const C = 256;
  const ceilCanvas = document.createElement('canvas');
  ceilCanvas.width = C;
  ceilCanvas.height = C;
  const cCtx = ceilCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(C, C);
  const ceilHeight = new Float32Array(C * C);
  for (let y = 0; y < C; y++) {
    for (let x = 0; x < C; x++) {
      const idx = (y * C + x) * 4;
      const rib = (y % 64) < 10;
      const conduit = Math.abs((x % 128) - 64) < 6;
      const n1 = fbm(x * 0.05, y * 0.05, 409);
      const damp = fbm(x * 0.025, y * 0.025, 433);
      const grit = seededNoise(x, y, 461) * 10 - 5;
      let lum = 64 + (n1 - 0.5) * 38 + grit;
      let h = 0.45 + (n1 - 0.5) * 0.16;
      if (rib) {
        lum = 94 + (n1 - 0.5) * 24;
        h = 0.86;
      } else if (conduit) {
        lum = 86 + grit * 0.5;
        h = 0.74;
      }
      if (damp < 0.36) lum -= 20;
      const cVal = Math.max(0, Math.min(255, Math.round(lum)));
      cImg.data[idx] = Math.round(cVal * 0.94);
      cImg.data[idx + 1] = Math.round(cVal * 0.96);
      cImg.data[idx + 2] = cVal;
      cImg.data[idx + 3] = 255;
      ceilHeight[y * C + x] = h;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  const ceilNormalCanvas = heightToNormalCanvas(ceilHeight, C, 2.9);

  // 4. METRO STATION STEEL MAINTENANCE / EXIT DOOR TEXTURE (256x512)
  const DW = 256;
  const DH = 512;
  const doorCanvas = document.createElement('canvas');
  doorCanvas.width = DW;
  doorCanvas.height = DH;
  const dCtx = doorCanvas.getContext('2d')!;
  dCtx.fillStyle = '#384644';
  dCtx.fillRect(0, 0, DW, DH);
  dCtx.strokeStyle = '#181e1d';
  dCtx.lineWidth = 10;
  dCtx.strokeRect(10, 10, DW - 20, DH - 20);
  dCtx.strokeStyle = '#252f2d';
  dCtx.lineWidth = 4;
  dCtx.strokeRect(24, 24, DW - 48, DH - 48);
  // Rectangular safety wired glass viewport
  dCtx.fillStyle = '#10161a';
  dCtx.fillRect(DW / 2 - 44, 72, 88, 122);
  dCtx.strokeStyle = '#7c888c';
  dCtx.lineWidth = 5;
  dCtx.strokeRect(DW / 2 - 44, 72, 88, 122);
  dCtx.strokeStyle = 'rgba(180,200,210,0.28)';
  dCtx.lineWidth = 1.5;
  for (let gx = DW / 2 - 32; gx < DW / 2 + 40; gx += 18) {
    dCtx.beginPath();
    dCtx.moveTo(gx, 74);
    dCtx.lineTo(gx, 192);
    dCtx.stroke();
  }
  // Caution stripe + SAÍDA stencil plate
  dCtx.fillStyle = '#1b2024';
  dCtx.fillRect(18, 224, DW - 36, 28);
  dCtx.fillStyle = '#d99e32';
  for (let sx = 24; sx < DW - 34; sx += 26) {
    dCtx.fillRect(sx, 228, 12, 20);
  }
  dCtx.fillStyle = '#111618';
  dCtx.fillRect(42, 276, DW - 84, 50);
  dCtx.strokeStyle = '#d4d8d0';
  dCtx.lineWidth = 2;
  dCtx.strokeRect(42, 276, DW - 84, 50);
  dCtx.fillStyle = '#eceee6';
  dCtx.font = 'bold 26px monospace';
  dCtx.textAlign = 'center';
  dCtx.fillText('SAÍDA', DW / 2, 310);
  // Lower louver vent slats
  dCtx.fillStyle = '#1c2222';
  for (let vy = 370; vy < 462; vy += 14) {
    dCtx.fillRect(48, vy, DW - 96, 6);
  }

  const doorHeight = new Float32Array(DW * DH);
  const dPixels = dCtx.getImageData(0, 0, DW, DH).data;
  for (let i = 0; i < DW * DH; i++) doorHeight[i] = dPixels[i * 4] / 255;
  const doorNormalCanvas = document.createElement('canvas');
  doorNormalCanvas.width = DW;
  doorNormalCanvas.height = DH;
  const dnCtx = doorNormalCanvas.getContext('2d')!;
  const dnImg = dnCtx.createImageData(DW, DH);
  for (let y = 0; y < DH; y++) {
    for (let x = 0; x < DW; x++) {
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(DW - 1, x + 1);
      const y0 = Math.max(0, y - 1);
      const y1 = Math.min(DH - 1, y + 1);
      const dx = (doorHeight[y * DW + x0] - doorHeight[y * DW + x1]) * 2.5;
      const dy = (doorHeight[y0 * DW + x] - doorHeight[y1 * DW + x]) * 2.5;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * DW + x) * 4;
      dnImg.data[i] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      dnImg.data[i + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      dnImg.data[i + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      dnImg.data[i + 3] = 255;
    }
  }
  dnCtx.putImageData(dnImg, 0, 0);

  // 5. BRUSHED / RUSTED METAL
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = C;
  metalCanvas.height = C;
  const mCtx = metalCanvas.getContext('2d')!;
  const mImg = mCtx.createImageData(C, C);
  const mRoughCanvas = document.createElement('canvas');
  mRoughCanvas.width = C;
  mRoughCanvas.height = C;
  const mrCtx = mRoughCanvas.getContext('2d')!;
  const mrImg = mrCtx.createImageData(C, C);
  for (let y = 0; y < C; y++) {
    for (let x = 0; x < C; x++) {
      const idx = (y * C + x) * 4;
      const streak = fbm(x * 0.28, y * 0.03, 501);
      const rust = fbm(x * 0.045, y * 0.045, 523);
      const lum = Math.max(0, Math.min(255, Math.round(138 + (streak - 0.5) * 74 - (rust > 0.6 ? 58 : 0))));
      const rgh = Math.max(25, Math.min(255, Math.round(78 + (rust > 0.6 ? 132 : 20) + (streak - 0.5) * 45)));
      mImg.data[idx] = Math.min(255, Math.round(lum * (rust > 0.6 ? 1.12 : 1.0)));
      mImg.data[idx + 1] = Math.round(lum * (rust > 0.6 ? 0.82 : 1.0));
      mImg.data[idx + 2] = Math.round(lum * (rust > 0.6 ? 0.68 : 1.0));
      mImg.data[idx + 3] = 255;
      mrImg.data[idx] = mrImg.data[idx + 1] = mrImg.data[idx + 2] = rgh;
      mrImg.data[idx + 3] = 255;
    }
  }
  mCtx.putImageData(mImg, 0, 0);
  mrCtx.putImageData(mrImg, 0, 0);

  // 6. WEATHERED WOOD / CANVAS BENCH FABRIC
  const fabricCanvas = document.createElement('canvas');
  fabricCanvas.width = C;
  fabricCanvas.height = C;
  const fbCtx = fabricCanvas.getContext('2d')!;
  const fbImg = fbCtx.createImageData(C, C);
  for (let y = 0; y < C; y++) {
    for (let x = 0; x < C; x++) {
      const idx = (y * C + x) * 4;
      const grain = fbm(x * 0.04, y * 0.22, 619);
      const stain = fbm(x * 0.03, y * 0.03, 641);
      const lum = Math.max(0, Math.min(255, Math.round(138 + (grain - 0.5) * 46 - (stain > 0.55 ? (stain - 0.55) * 120 : 0))));
      fbImg.data[idx] = lum;
      fbImg.data[idx + 1] = Math.round(lum * 0.94);
      fbImg.data[idx + 2] = Math.round(lum * 0.86);
      fbImg.data[idx + 3] = 255;
    }
  }
  fbCtx.putImageData(fbImg, 0, 0);

  // 7. CREATURE FLESH (unused placeholder texture kept for interface parity)
  const fleshCanvas = document.createElement('canvas');
  fleshCanvas.width = C;
  fleshCanvas.height = C;
  const flCtx = fleshCanvas.getContext('2d')!;
  flCtx.fillStyle = '#7a7570';
  flCtx.fillRect(0, 0, C, C);
  const fleshHeight = new Float32Array(C * C).fill(0.5);
  const fleshNormalCanvas = heightToNormalCanvas(fleshHeight, C, 1.5);

  // 8. PRESSURE / VOLTAGE GAUGE DIAL
  const G = 128;
  const gaugeCanvas = document.createElement('canvas');
  gaugeCanvas.width = G;
  gaugeCanvas.height = G;
  const gCtx = gaugeCanvas.getContext('2d')!;
  gCtx.fillStyle = '#e4e4dc';
  gCtx.fillRect(0, 0, G, G);
  gCtx.strokeStyle = '#111';
  gCtx.lineWidth = 4;
  gCtx.beginPath();
  gCtx.arc(G / 2, G / 2, 54, 0, Math.PI * 2);
  gCtx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI * 0.75 + (i / 10) * Math.PI * 1.5 - Math.PI / 2;
    gCtx.beginPath();
    gCtx.moveTo(G / 2 + Math.cos(a) * 38, G / 2 + Math.sin(a) * 38);
    gCtx.lineTo(G / 2 + Math.cos(a) * 48, G / 2 + Math.sin(a) * 48);
    gCtx.stroke();
  }
  gCtx.strokeStyle = '#c42926';
  gCtx.lineWidth = 3;
  gCtx.beginPath();
  gCtx.moveTo(G / 2, G / 2);
  gCtx.lineTo(G / 2 + 28, G / 2 - 22);
  gCtx.stroke();

  // 9. SOFT RADIAL CONTACT SHADOW DISC
  const shCanvas = document.createElement('canvas');
  shCanvas.width = G;
  shCanvas.height = G;
  const shCtx = shCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(G / 2, G / 2, 4, G / 2, G / 2, G / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.85)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.45)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, G, G);
  const shadowDisc = reg(new THREE.CanvasTexture(shCanvas));
  shadowDisc.colorSpace = THREE.SRGBColorSpace;
  shadowDisc.needsUpdate = true;

  // 10. SUBWAY TRANSIT CLOSURE & HAZARD NOTICE POSTER (256x320)
  const p1Canvas = document.createElement('canvas');
  p1Canvas.width = 256;
  p1Canvas.height = 320;
  const p1 = p1Canvas.getContext('2d')!;
  p1.fillStyle = '#d4d4ca';
  p1.fillRect(0, 0, 256, 320);
  p1.strokeStyle = '#181818';
  p1.lineWidth = 6;
  p1.strokeRect(12, 12, 232, 296);
  p1.fillStyle = '#15181c';
  p1.fillRect(22, 22, 212, 46);
  p1.fillStyle = '#f2f2ea';
  p1.font = 'bold 19px monospace';
  p1.textAlign = 'center';
  p1.fillText('METRÔ · LINHA 04', 128, 52);
  p1.fillStyle = '#b42020';
  p1.font = 'bold 15px monospace';
  p1.fillText('ESTAÇÃO INTERDITADA', 128, 92);
  p1.fillStyle = '#151515';
  p1.fillRect(32, 102, 192, 3);
  p1.font = 'bold 12px monospace';
  p1.textAlign = 'left';
  const lines = [
    '1. NÃO DESÇA AOS TRILHOS',
    '2. INUNDAÇÃO NO TÚNEL SUL',
    '3. RÁDIO ATRAI AMEAÇA',
    '4. SAÍDA DE EMERGÊNCIA ->',
  ];
  lines.forEach((ln, i) => p1.fillText(ln, 26, 136 + i * 28));
  p1.fillStyle = '#d99e28';
  p1.fillRect(28, 252, 200, 34);
  p1.fillStyle = '#121212';
  p1.textAlign = 'center';
  p1.font = 'bold 14px monospace';
  p1.fillText('TERCEIRO TRILHO ATIVO', 128, 274);

  // 11. SUBWAY TRANSIT ROUTE MAP POSTER (256x320)
  const p2Canvas = document.createElement('canvas');
  p2Canvas.width = 256;
  p2Canvas.height = 320;
  const p2 = p2Canvas.getContext('2d')!;
  p2.fillStyle = '#e0e2de';
  p2.fillRect(0, 0, 256, 320);
  p2.strokeStyle = '#1c2228';
  p2.lineWidth = 8;
  p2.strokeRect(10, 10, 236, 300);
  p2.fillStyle = '#151b22';
  p2.fillRect(20, 20, 216, 34);
  p2.fillStyle = '#ffffff';
  p2.font = 'bold 14px monospace';
  p2.textAlign = 'center';
  p2.fillText('REDE METROPOLITANA', 128, 42);
  // Transit Line 04 (Red)
  p2.strokeStyle = '#c92a2a';
  p2.lineWidth = 7;
  p2.beginPath();
  p2.moveTo(46, 86);
  p2.lineTo(128, 146);
  p2.lineTo(206, 224);
  p2.stroke();
  // Transit Line 02 (Blue)
  p2.strokeStyle = '#1c7ed6';
  p2.lineWidth = 7;
  p2.beginPath();
  p2.moveTo(204, 82);
  p2.lineTo(128, 146);
  p2.lineTo(54, 228);
  p2.stroke();
  // Station nodes
  for (const [sx, sy, active] of [
    [46, 86, false],
    [128, 146, true],
    [206, 224, false],
    [204, 82, false],
    [54, 228, false],
  ] as [number, number, boolean][]) {
    p2.fillStyle = active ? '#ffd43b' : '#ffffff';
    p2.beginPath();
    p2.arc(sx, sy, active ? 10 : 7, 0, Math.PI * 2);
    p2.fill();
    p2.strokeStyle = '#111111';
    p2.lineWidth = 3;
    p2.stroke();
  }
  p2.fillStyle = '#181818';
  p2.font = 'bold 13px monospace';
  p2.fillText('BLACKWOOD · LINHA 04', 128, 268);
  p2.fillStyle = '#b42020';
  p2.font = 'bold 11px monospace';
  p2.fillText('SERVIÇO SUSPENSO', 128, 288);

  // 12. URBAN SUBWAY SPRAY-PAINT GRAFFITI DECAL (alpha)
  const grCanvas = document.createElement('canvas');
  grCanvas.width = 256;
  grCanvas.height = 256;
  const gr = grCanvas.getContext('2d')!;
  gr.clearRect(0, 0, 256, 256);
  gr.fillStyle = 'rgba(175,26,22,0.92)';
  gr.font = 'bold 26px monospace';
  gr.fillText('SEM SAÍDA', 24, 92);
  gr.fillStyle = 'rgba(22,22,24,0.88)';
  gr.font = 'bold 18px monospace';
  gr.fillText('A ÁGUA SOBE', 30, 148);
  gr.fillStyle = 'rgba(218,162,36,0.9)';
  gr.font = 'bold 15px monospace';
  gr.fillText('SILÊNCIO NOS TRILHOS', 24, 194);
  gr.strokeStyle = 'rgba(175,26,22,0.85)';
  gr.lineWidth = 4;
  gr.beginPath();
  gr.moveTo(40, 212);
  gr.lineTo(205, 212);
  gr.lineTo(188, 200);
  gr.moveTo(205, 212);
  gr.lineTo(188, 224);
  gr.stroke();

  // 13. FLOOR SPLATTER / OIL DRAG DECAL (alpha)
  const stCanvas = document.createElement('canvas');
  stCanvas.width = 256;
  stCanvas.height = 256;
  const st = stCanvas.getContext('2d')!;
  st.clearRect(0, 0, 256, 256);
  const stGrad = st.createRadialGradient(128, 128, 12, 128, 128, 112);
  stGrad.addColorStop(0, 'rgba(8,8,8,0.94)');
  stGrad.addColorStop(0.55, 'rgba(14,14,14,0.72)');
  stGrad.addColorStop(1, 'rgba(14,14,14,0)');
  st.fillStyle = stGrad;
  st.beginPath();
  st.ellipse(128, 128, 104, 66, 0.35, 0, Math.PI * 2);
  st.fill();
  for (let i = 0; i < 14; i++) {
    const sx = 35 + seededNoise(i, 3, 81) * 185;
    const sy = 55 + seededNoise(i, 7, 81) * 145;
    const sr = 4 + seededNoise(i, 9, 81) * 16;
    st.fillStyle = 'rgba(10,10,10,0.85)';
    st.beginPath();
    st.arc(sx, sy, sr, 0, Math.PI * 2);
    st.fill();
  }

  // 14. SCATTERED SUBWAY NEWSPAPER / TICKET SHEET (128x160)
  const ppCanvas = document.createElement('canvas');
  ppCanvas.width = 128;
  ppCanvas.height = 160;
  const pp = ppCanvas.getContext('2d')!;
  pp.fillStyle = '#cfcbc0';
  pp.fillRect(0, 0, 128, 160);
  pp.fillStyle = '#222426';
  pp.fillRect(10, 12, 108, 18);
  pp.fillStyle = '#36383a';
  for (let y = 40; y < 142; y += 11) {
    const w = 40 + seededNoise(y, 2, 45) * 62;
    pp.fillRect(10, y, w, 4);
  }

  // 15. STREET SIDEWALK VENTILATION SHAFT GRATE BACKING (128x192)
  const wnCanvas = document.createElement('canvas');
  wnCanvas.width = 128;
  wnCanvas.height = 192;
  const wn = wnCanvas.getContext('2d')!;
  const wg = wn.createLinearGradient(0, 0, 0, 192);
  wg.addColorStop(0, '#8db6dc');
  wg.addColorStop(0.45, '#2b445e');
  wg.addColorStop(1, '#0b1016');
  wn.fillStyle = wg;
  wn.fillRect(0, 0, 128, 192);
  // Concrete shaft side brick lines & street light grate shadows
  wn.fillStyle = 'rgba(12,16,22,0.72)';
  for (let gy = 14; gy < 176; gy += 24) {
    wn.fillRect(0, gy, 128, 8);
  }

  // 16. SOFT DUST MOTE SPRITE (32x32)
  const dmCanvas = document.createElement('canvas');
  dmCanvas.width = 32;
  dmCanvas.height = 32;
  const dm = dmCanvas.getContext('2d')!;
  const dmg = dm.createRadialGradient(16, 16, 1, 16, 16, 15);
  dmg.addColorStop(0, 'rgba(255,255,255,1)');
  dmg.addColorStop(0.5, 'rgba(255,255,255,0.4)');
  dmg.addColorStop(1, 'rgba(255,255,255,0)');
  dm.fillStyle = dmg;
  dm.fillRect(0, 0, 32, 32);

  // 16b. CREEPING TUNNEL & FLOOR MIST WISP SPRITE (128x128 ultra-soft feathering)
  const MWS = 128;
  const mwCanvas = document.createElement('canvas');
  mwCanvas.width = MWS;
  mwCanvas.height = MWS;
  const mwCtx = mwCanvas.getContext('2d')!;
  const mwImg = mwCtx.createImageData(MWS, MWS);
  for (let y = 0; y < MWS; y++) {
    for (let x = 0; x < MWS; x++) {
      const dx = (x - (MWS - 1) * 0.5) / ((MWS - 1) * 0.5);
      const dy = (y - (MWS - 1) * 0.5) / ((MWS - 1) * 0.5);
      const dist = Math.hypot(dx, dy);
      const falloff = Math.max(0, 1 - dist);
      const smoothRadial = falloff * falloff * (3 - 2 * falloff);
      const wisp1 = fbm(x * 0.045, y * 0.045, 751);
      const wisp2 = fbm(x * 0.095, y * 0.095, 787);
      const density = smoothRadial * (0.42 + wisp1 * 0.45 + wisp2 * 0.28);
      const alpha = Math.max(0, Math.min(255, Math.round(density * 165)));
      const idx = (y * MWS + x) * 4;
      mwImg.data[idx] = 184;
      mwImg.data[idx + 1] = 200;
      mwImg.data[idx + 2] = 214;
      mwImg.data[idx + 3] = alpha;
    }
  }
  mwCtx.putImageData(mwImg, 0, 0);

  // 17. CRUSHED TRACK BALLAST GRAVEL BED (512x512)
  const gCanvas = document.createElement('canvas');
  gCanvas.width = W;
  gCanvas.height = W;
  const gCtx2 = gCanvas.getContext('2d')!;
  const gImg = gCtx2.createImageData(W, W);
  const gRoughCanvas = document.createElement('canvas');
  gRoughCanvas.width = W;
  gRoughCanvas.height = W;
  const grRoughCtx = gRoughCanvas.getContext('2d')!;
  const grRoughImg = grRoughCtx.createImageData(W, W);
  const gHeight = new Float32Array(W * W);

  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const pebble = fbm(x * 0.24, y * 0.24, 823);
      const oil = fbm(x * 0.024, y * 0.024, 839);
      let lum = 68 + (pebble - 0.5) * 64;
      let h = 0.48 + (pebble - 0.5) * 0.42;
      let rough = 212;

      if (oil > 0.56) {
        const wet = Math.min(1, (oil - 0.56) * 4.0);
        rough = Math.round(rough * (1 - wet * 0.85));
        lum -= wet * 24;
      }

      const cVal = Math.max(0, Math.min(255, Math.round(lum)));
      const rVal = Math.max(20, Math.min(255, Math.round(rough)));
      gImg.data[idx] = cVal;
      gImg.data[idx + 1] = Math.round(cVal * 0.96);
      gImg.data[idx + 2] = Math.round(cVal * 0.92);
      gImg.data[idx + 3] = 255;
      grRoughImg.data[idx] = grRoughImg.data[idx + 1] = grRoughImg.data[idx + 2] = rVal;
      grRoughImg.data[idx + 3] = 255;
      gHeight[y * W + x] = h;
    }
  }
  gCtx2.putImageData(gImg, 0, 0);
  grRoughCtx.putImageData(grRoughImg, 0, 0);
  const gNormalCanvas = heightToNormalCanvas(gHeight, W, 3.0);

  // 18. TUNNEL MASONRY / CONCRETE BLOCKWORK (256x256)
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = C;
  sbCanvas.height = C;
  const sbCtx = sbCanvas.getContext('2d')!;
  const sbImg = sbCtx.createImageData(C, C);
  const sbHeight = new Float32Array(C * C);
  for (let y = 0; y < C; y++) {
    for (let x = 0; x < C; x++) {
      const idx = (y * C + x) * 4;
      const ux = (x % 64) / 64;
      const uy = (y % 48) / 48;
      const mortar = ux < 0.06 || ux > 0.94 || uy < 0.08 || uy > 0.92;
      const n1 = fbm(x * 0.05, y * 0.05, 907);
      const lum = mortar ? 30 : 108 + (n1 - 0.5) * 48;
      const cVal = Math.max(0, Math.min(255, Math.round(lum)));
      sbImg.data[idx] = sbImg.data[idx + 1] = sbImg.data[idx + 2] = cVal;
      sbImg.data[idx + 3] = 255;
      sbHeight[y * C + x] = mortar ? 0.15 : 0.62 + (n1 - 0.5) * 0.25;
    }
  }
  sbCtx.putImageData(sbImg, 0, 0);
  const sbNormalCanvas = heightToNormalCanvas(sbHeight, C, 3.0);

  // 19. CREOSOTE WOODEN RAILWAY TIE TEXTURE (128x128)
  const bkCanvas = document.createElement('canvas');
  bkCanvas.width = G;
  bkCanvas.height = G;
  const bkCtx = bkCanvas.getContext('2d')!;
  const bkImg = bkCtx.createImageData(G, G);
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const idx = (y * G + x) * 4;
      const furrow = fbm(x * 0.24, y * 0.035, 967);
      const cVal = Math.max(0, Math.min(255, Math.round(46 + furrow * 58)));
      bkImg.data[idx] = Math.round(cVal * 1.15);
      bkImg.data[idx + 1] = Math.round(cVal * 0.95);
      bkImg.data[idx + 2] = Math.round(cVal * 0.78);
      bkImg.data[idx + 3] = 255;
    }
  }
  bkCtx.putImageData(bkImg, 0, 0);

  // 20. SUBWAY STATION ENAMELED NAME PLAQUE SIGNAGE (512x128)
  const sgCanvas = document.createElement('canvas');
  sgCanvas.width = 512;
  sgCanvas.height = 128;
  const sg = sgCanvas.getContext('2d')!;
  sg.fillStyle = '#0e1116';
  sg.fillRect(0, 0, 512, 128);
  sg.fillStyle = '#c92a2a';
  sg.fillRect(0, 0, 512, 14);
  sg.strokeStyle = '#e8e8e0';
  sg.lineWidth = 4;
  sg.strokeRect(6, 18, 500, 104);
  sg.fillStyle = '#f5f5ef';
  sg.font = 'bold 34px monospace';
  sg.textAlign = 'center';
  sg.fillText('ESTAÇÃO BLACKWOOD', 256, 68);
  sg.font = 'bold 17px monospace';
  sg.fillStyle = '#ffd43b';
  sg.fillText('LINHA 04 · PLATAFORMA SUL · SAÍDA ->', 256, 102);

  // 21. CORRUGATED STAINLESS SUBWAY CAR LIVERY (256x256)
  const tcCanvas = document.createElement('canvas');
  tcCanvas.width = C;
  tcCanvas.height = C;
  const tc = tcCanvas.getContext('2d')!;
  tc.fillStyle = '#586068';
  tc.fillRect(0, 0, C, C);
  // Corrugated horizontal stainless fluting
  for (let y = 0; y < C; y += 8) {
    const shade = y % 16 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.22)';
    tc.fillStyle = shade;
    tc.fillRect(0, y, C, 4);
  }
  // Vertical panel seams & rivet lines
  for (const sx of [64, 192]) {
    tc.fillStyle = 'rgba(12,14,16,0.45)';
    tc.fillRect(sx, 0, 2, C);
    tc.fillStyle = 'rgba(220,230,235,0.2)';
    for (let ry = 10; ry < C; ry += 18) {
      tc.fillRect(sx - 4, ry, 2, 2);
      tc.fillRect(sx + 4, ry, 2, 2);
    }
  }
  // Crimson & ochre Line 04 livery band
  tc.fillStyle = '#7c1a1a';
  tc.fillRect(0, 128, C, 38);
  tc.fillStyle = '#c48f2a';
  tc.fillRect(0, 166, C, 8);
  // Rust blisters & grime drips
  for (let i = 0; i < 85; i++) {
    const gx = seededNoise(i, 3, 991) * C;
    const gy = seededNoise(i, 7, 991) * C;
    const gh = 10 + seededNoise(i, 11, 991) * 44;
    tc.fillStyle = i % 4 === 0 ? 'rgba(98, 46, 24, 0.32)' : 'rgba(16, 18, 20, 0.25)';
    tc.fillRect(gx, gy, 3 + seededNoise(i, 13, 991) * 7, gh);
  }
  tc.fillStyle = '#e8e8e0';
  tc.font = 'bold 16px monospace';
  tc.textAlign = 'center';
  tc.fillText('METRÔ 04 · 402', 128, 152);

  // 22. BACKLIT EMERGENCY SUBWAY EXIT SIGN (256x96)
  const exCanvas = document.createElement('canvas');
  exCanvas.width = 256;
  exCanvas.height = 96;
  const ex = exCanvas.getContext('2d')!;
  ex.fillStyle = '#140c0c';
  ex.fillRect(0, 0, 256, 96);
  ex.fillStyle = '#8d1c16';
  ex.fillRect(8, 8, 240, 80);
  ex.strokeStyle = '#f2ede4';
  ex.lineWidth = 3;
  ex.strokeRect(12, 12, 232, 72);
  // Running emergency exit pictogram box on left
  ex.fillStyle = '#f5f5ef';
  ex.fillRect(22, 22, 42, 52);
  ex.fillStyle = '#181414';
  ex.beginPath();
  ex.arc(43, 33, 5, 0, Math.PI * 2);
  ex.fill();
  ex.lineWidth = 4;
  ex.strokeStyle = '#181414';
  ex.beginPath();
  ex.moveTo(43, 39);
  ex.lineTo(41, 54);
  ex.lineTo(32, 68);
  ex.moveTo(41, 54);
  ex.lineTo(52, 66);
  ex.moveTo(34, 46);
  ex.lineTo(52, 44);
  ex.stroke();
  // Text + arrow
  ex.fillStyle = '#fff9f0';
  ex.font = 'bold 34px monospace';
  ex.textAlign = 'left';
  ex.fillText('SAÍDA', 76, 56);
  ex.font = 'bold 14px monospace';
  ex.fillStyle = '#ffd4b8';
  ex.fillText('EMERGÊNCIA · EXIT ->', 78, 76);
  // Subtle grime & soot streaks
  for (let i = 0; i < 24; i++) {
    const gx = seededNoise(i, 5, 613) * 256;
    const gy = seededNoise(i, 9, 613) * 96;
    ex.fillStyle = 'rgba(10,8,8,0.34)';
    ex.fillRect(gx, gy, 3 + seededNoise(i, 12, 613) * 14, 4 + seededNoise(i, 15, 613) * 16);
  }

  // 23. ILLUMINATED LINE 04 SUBWAY ROUTE MAP LIGHTBOX (512x256)
  const mrCanvas = document.createElement('canvas');
  mrCanvas.width = 512;
  mrCanvas.height = 256;
  const mr = mrCanvas.getContext('2d')!;
  mr.fillStyle = '#0d141c';
  mr.fillRect(0, 0, 512, 256);
  mr.fillStyle = '#e8ece8';
  mr.fillRect(10, 10, 492, 236);
  mr.fillStyle = '#121820';
  mr.fillRect(16, 16, 480, 40);
  mr.fillStyle = '#f5f6f0';
  mr.font = 'bold 19px monospace';
  mr.textAlign = 'left';
  mr.fillText('METRÔ · LINHA 04 VERMELHA', 28, 42);
  mr.fillStyle = '#ffd43b';
  mr.textAlign = 'right';
  mr.font = 'bold 14px monospace';
  mr.fillText('ESTAÇÃO BLACKWOOD', 484, 41);

  // Horizontal Line 04 Crimson Route + Vertical Crossing Line 02 Cyan
  mr.strokeStyle = '#c92a2a';
  mr.lineWidth = 10;
  mr.beginPath();
  mr.moveTo(42, 128);
  mr.lineTo(470, 128);
  mr.stroke();

  mr.strokeStyle = '#1c7ed6';
  mr.lineWidth = 7;
  mr.beginPath();
  mr.moveTo(256, 72);
  mr.lineTo(256, 198);
  mr.stroke();

  mr.strokeStyle = '#d99e28';
  mr.lineWidth = 6;
  mr.beginPath();
  mr.moveTo(118, 128);
  mr.lineTo(192, 188);
  mr.lineTo(392, 188);
  mr.stroke();

  const stations: [number, number, string, boolean][] = [
    [52, 128, 'NORTE', false],
    [118, 128, 'VILA FERRO', false],
    [186, 128, 'USINA', false],
    [256, 128, 'BLACKWOOD', true],
    [338, 128, 'MERCADO', false],
    [408, 128, 'DOCAS', false],
    [464, 128, 'TERMINAL', false],
  ];
  mr.font = 'bold 10px monospace';
  mr.textAlign = 'center';
  for (const [sx, sy, label, current] of stations) {
    mr.fillStyle = current ? '#ffd43b' : '#ffffff';
    mr.beginPath();
    mr.arc(sx, sy, current ? 11 : 7, 0, Math.PI * 2);
    mr.fill();
    mr.strokeStyle = '#11151a';
    mr.lineWidth = 3;
    mr.stroke();
    mr.fillStyle = current ? '#b42020' : '#182026';
    mr.fillText(label, sx, current ? sy - 18 : sy + 24);
  }
  // Track platform guide footer
  mr.fillStyle = '#161d24';
  mr.fillRect(16, 206, 480, 34);
  mr.fillStyle = '#d4dde4';
  mr.font = 'bold 13px monospace';
  mr.textAlign = 'left';
  mr.fillText('<- VIA 01 CENTRO', 28, 228);
  mr.textAlign = 'right';
  mr.fillStyle = '#ffd43b';
  mr.fillText('VIA 02 TERMINAL ->', 484, 228);

  // 24. AUTOMATED TICKET VENDING MACHINE SCREEN (256x256)
  const tsCanvas = document.createElement('canvas');
  tsCanvas.width = 256;
  tsCanvas.height = 256;
  const ts = tsCanvas.getContext('2d')!;
  ts.fillStyle = '#091a24';
  ts.fillRect(0, 0, 256, 256);
  ts.fillStyle = '#103546';
  ts.fillRect(10, 10, 236, 44);
  ts.fillStyle = '#7bf2ff';
  ts.font = 'bold 17px monospace';
  ts.textAlign = 'center';
  ts.fillText('BILHETE DIGITAL', 128, 38);
  ts.strokeStyle = '#2d7a96';
  ts.lineWidth = 3;
  ts.strokeRect(12, 64, 232, 128);
  ts.fillStyle = '#d9f4ff';
  ts.font = 'bold 14px monospace';
  ts.fillText('METRÔ LINHA 04', 128, 92);
  ts.fillStyle = '#f3b644';
  ts.fillRect(28, 108, 200, 32);
  ts.fillStyle = '#141414';
  ts.font = 'bold 15px monospace';
  ts.fillText('REDE INTERDITADA', 128, 129);
  ts.fillStyle = '#7bf2ff';
  ts.font = 'bold 12px monospace';
  ts.fillText('SISTEMA EM EMERGÊNCIA', 128, 168);
  // Faux touch menu buttons at bottom
  for (let i = 0; i < 3; i++) {
    ts.fillStyle = i === 1 ? '#1e4e62' : '#122c38';
    ts.fillRect(18 + i * 76, 204, 68, 34);
    ts.strokeStyle = '#53b8cf';
    ts.lineWidth = 2;
    ts.strokeRect(18 + i * 76, 204, 68, 34);
  }

  // 25. HAZARD STRIPE & BARRICADE CAUTION TAPE TEXTURE (256x64)
  const htCanvas = document.createElement('canvas');
  htCanvas.width = 256;
  htCanvas.height = 64;
  const ht = htCanvas.getContext('2d')!;
  ht.fillStyle = '#d49a24';
  ht.fillRect(0, 0, 256, 64);
  ht.fillStyle = '#15171a';
  for (let x = -64; x < 320; x += 36) {
    ht.beginPath();
    ht.moveTo(x, 64);
    ht.lineTo(x + 18, 64);
    ht.lineTo(x + 50, 0);
    ht.lineTo(x + 32, 0);
    ht.closePath();
    ht.fill();
  }
  ht.fillStyle = '#121316';
  ht.fillRect(36, 16, 184, 32);
  ht.fillStyle = '#f6d658';
  ht.font = 'bold 15px monospace';
  ht.textAlign = 'center';
  ht.fillText('ACESSO INTERDITADO', 128, 37);

  return {
    wallMap: reg(finalizeTexture(wallCanvas, aniso, true, 1, 1)),
    wallNormal: reg(finalizeTexture(wallNormalCanvas, aniso, false, 1, 1)),
    wallRoughness: reg(finalizeTexture(wRoughCanvas, aniso, false, 1, 1)),
    floorMap: reg(finalizeTexture(floorCanvas, aniso, true, 16, 13)),
    floorNormal: reg(finalizeTexture(floorNormalCanvas, aniso, false, 16, 13)),
    floorRoughness: reg(finalizeTexture(fRoughCanvas, aniso, false, 16, 13)),
    ceilingMap: reg(finalizeTexture(ceilCanvas, aniso, true, 16, 13)),
    ceilingNormal: reg(finalizeTexture(ceilNormalCanvas, aniso, false, 16, 13)),
    doorMap: reg(finalizeTexture(doorCanvas, aniso, true, 1, 1)),
    doorNormal: reg(finalizeTexture(doorNormalCanvas, aniso, false, 1, 1)),
    metalMap: reg(finalizeTexture(metalCanvas, aniso, true, 1, 1)),
    metalRoughness: reg(finalizeTexture(mRoughCanvas, aniso, false, 1, 1)),
    fabricMap: reg(finalizeTexture(fabricCanvas, aniso, true, 1, 1)),
    fleshMap: reg(finalizeTexture(fleshCanvas, aniso, true, 1, 1)),
    fleshNormal: reg(finalizeTexture(fleshNormalCanvas, aniso, false, 1, 1)),
    gaugeMap: reg(finalizeTexture(gaugeCanvas, aniso, true, 1, 1)),
    shadowDisc,
    posterNoticeMap: reg(finalizeTexture(p1Canvas, aniso, true, 1, 1)),
    posterAnatomyMap: reg(finalizeTexture(p2Canvas, aniso, true, 1, 1)),
    graffitiMap: reg(finalizeTexture(grCanvas, aniso, true, 1, 1)),
    stainDecalMap: reg(finalizeTexture(stCanvas, aniso, true, 1, 1)),
    paperMap: reg(finalizeTexture(ppCanvas, aniso, true, 1, 1)),
    windowGlowMap: reg(finalizeTexture(wnCanvas, aniso, true, 1, 1)),
    dustMoteMap: reg(finalizeTexture(dmCanvas, aniso, true, 1, 1)),
    mistWispMap: reg(finalizeTexture(mwCanvas, aniso, true, 1, 1)),
    courtyardGroundMap: reg(finalizeTexture(gCanvas, aniso, true, 10, 2)),
    courtyardGroundNormal: reg(finalizeTexture(gNormalCanvas, aniso, false, 10, 2)),
    courtyardGroundRoughness: reg(finalizeTexture(gRoughCanvas, aniso, false, 10, 2)),
    stoneBrickMap: reg(finalizeTexture(sbCanvas, aniso, true, 4, 2)),
    stoneBrickNormal: reg(finalizeTexture(sbNormalCanvas, aniso, false, 4, 2)),
    barkMap: reg(finalizeTexture(bkCanvas, aniso, true, 1, 1)),
    signageMap: reg(finalizeTexture(sgCanvas, aniso, true, 1, 1)),
    exitSignMap: reg(finalizeTexture(exCanvas, aniso, true, 1, 1)),
    trainLiveryMap: reg(finalizeTexture(tcCanvas, aniso, true, 2, 1)),
    metroRouteMap: reg(finalizeTexture(mrCanvas, aniso, true, 1, 1)),
    ticketScreenMap: reg(finalizeTexture(tsCanvas, aniso, true, 1, 1)),
    hazardTapeMap: reg(finalizeTexture(htCanvas, aniso, true, 1, 1)),
    dispose: () => {
      for (const t of created) t.dispose();
    },
  };
}
