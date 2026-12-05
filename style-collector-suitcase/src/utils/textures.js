import * as THREE from 'three';

// Deterministic pseudo-random generator for reproducible procedural textures
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function finalizeTexture(canvas, { repeat = [1, 1], isColor = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

let cachedTextures = null;

export function getSharedTextures() {
  if (cachedTextures) return cachedTextures;

  // 1. Vintage caramel leather grain (color + bump + roughness)
  const leatherColorCanvas = createCanvas(512);
  const lCtx = leatherColorCanvas.getContext('2d');
  const leatherBumpCanvas = createCanvas(512);
  const lbCtx = leatherBumpCanvas.getContext('2d');

  lCtx.fillStyle = '#8b5d3b';
  lCtx.fillRect(0, 0, 512, 512);
  lbCtx.fillStyle = '#808080';
  lbCtx.fillRect(0, 0, 512, 512);

  const randL = mulberry32(1042);
  // Subtle organic tonal variation
  for (let i = 0; i < 60; i++) {
    const x = randL() * 512;
    const y = randL() * 512;
    const r = 36 + randL() * 78;
    const g = lCtx.createRadialGradient(x, y, 2, x, y, r);
    const dark = randL() > 0.5;
    g.addColorStop(0, dark ? 'rgba(66, 40, 22, 0.08)' : 'rgba(170, 122, 82, 0.07)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lCtx.fillStyle = g;
    lCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Fine pebbled calfskin grain
  for (let i = 0; i < 4200; i++) {
    const x = randL() * 512;
    const y = randL() * 512;
    const rad = 1.6 + randL() * 2.8;
    const bright = Math.floor(110 + randL() * 48);
    lbCtx.fillStyle = `rgba(${bright}, ${bright}, ${bright}, 0.55)`;
    lbCtx.beginPath();
    lbCtx.arc(x, y, rad, 0, Math.PI * 2);
    lbCtx.fill();

    lCtx.fillStyle = randL() > 0.5 ? 'rgba(42, 24, 12, 0.07)' : 'rgba(182, 134, 92, 0.055)';
    lCtx.beginPath();
    lCtx.arc(x, y, rad * 0.9, 0, Math.PI * 2);
    lCtx.fill();
  }
  // Very faint natural crease lines
  lbCtx.strokeStyle = 'rgba(55, 55, 55, 0.14)';
  lbCtx.lineWidth = 1;
  for (let i = 0; i < 55; i++) {
    const x = randL() * 512;
    const y = randL() * 512;
    const len = 18 + randL() * 45;
    const ang = randL() * Math.PI;
    lbCtx.beginPath();
    lbCtx.moveTo(x, y);
    lbCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    lbCtx.stroke();
  }

  const leatherColor = finalizeTexture(leatherColorCanvas, { repeat: [2, 2], isColor: true });
  const leatherBump = finalizeTexture(leatherBumpCanvas, { repeat: [2, 2] });

  // 2. Brushed aged brass bump / roughness texture
  const brassCanvas = createCanvas(256);
  const bCtx = brassCanvas.getContext('2d');
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, 256, 256);
  const randB = mulberry32(2099);
  for (let i = 0; i < 900; i++) {
    const y = randB() * 256;
    const v = Math.floor(96 + randB() * 68);
    bCtx.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    bCtx.lineWidth = 0.7 + randB() * 1.1;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(256, y + (randB() - 0.5) * 4);
    bCtx.stroke();
  }
  // Subtle patina spots
  for (let i = 0; i < 35; i++) {
    const x = randB() * 256;
    const y = randB() * 256;
    const r = 8 + randB() * 22;
    const g = bCtx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(185, 185, 185, 0.25)');
    g.addColorStop(1, 'rgba(140, 140, 140, 0)');
    bCtx.fillStyle = g;
    bCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const brassRoughness = finalizeTexture(brassCanvas, { repeat: [2, 2] });

  // 3. Hand-kneaded matte clay texture (soft thumb ripples & fine mineral flecks)
  const clayBumpCanvas = createCanvas(256);
  const cCtx = clayBumpCanvas.getContext('2d');
  cCtx.fillStyle = '#808080';
  cCtx.fillRect(0, 0, 256, 256);
  const randC = mulberry32(3141);
  // Soft thumb-smoothed swells
  for (let i = 0; i < 70; i++) {
    const x = randC() * 256;
    const y = randC() * 256;
    const rx = 14 + randC() * 26;
    const ry = 8 + randC() * 16;
    const g = cCtx.createRadialGradient(x, y, 1, x, y, rx);
    const val = randC() > 0.5 ? 156 : 102;
    g.addColorStop(0, `rgba(${val},${val},${val},0.22)`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    cCtx.save();
    cCtx.translate(x, y);
    cCtx.rotate(randC() * Math.PI);
    cCtx.scale(1, ry / rx);
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  }
  // Delicate thumb-ridge arcs
  cCtx.strokeStyle = 'rgba(104, 104, 104, 0.12)';
  cCtx.lineWidth = 1.2;
  for (let i = 0; i < 24; i++) {
    const cx = randC() * 256;
    const cy = randC() * 256;
    const startA = randC() * Math.PI * 2;
    for (let ring = 0; ring < 4; ring++) {
      cCtx.beginPath();
      cCtx.arc(cx, cy, 5 + ring * 3.2, startA, startA + 1.25);
      cCtx.stroke();
    }
  }
  // Tiny matte clay specks
  for (let i = 0; i < 900; i++) {
    const x = randC() * 256;
    const y = randC() * 256;
    const v = randC() > 0.5 ? 148 : 112;
    cCtx.fillStyle = `rgba(${v},${v},${v},0.3)`;
    cCtx.fillRect(x, y, 1.4, 1.4);
  }
  const clayBump = finalizeTexture(clayBumpCanvas, { repeat: [2, 2] });

  // 4. Cotton / watercolor paper fiber texture (for World 2 paper-cut art)
  const paperCanvas = createCanvas(256);
  const pCtx = paperCanvas.getContext('2d');
  pCtx.fillStyle = '#828282';
  pCtx.fillRect(0, 0, 256, 256);
  const randP = mulberry32(4242);
  // Soft cold-press watercolor paper tooth
  for (let i = 0; i < 2200; i++) {
    const x = randP() * 256;
    const y = randP() * 256;
    const r = 1.0 + randP() * 2.2;
    const v = Math.floor(112 + randP() * 34);
    pCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    pCtx.beginPath();
    pCtx.arc(x, y, r, 0, Math.PI * 2);
    pCtx.fill();
  }
  // Delicate short cotton fibers
  for (let i = 0; i < 420; i++) {
    const x = randP() * 256;
    const y = randP() * 256;
    const len = 4 + randP() * 10;
    const ang = randP() * Math.PI * 2;
    const v = randP() > 0.5 ? 165 : 100;
    pCtx.strokeStyle = `rgba(${v},${v},${v},0.22)`;
    pCtx.lineWidth = 0.7;
    pCtx.beginPath();
    pCtx.moveTo(x, y);
    pCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    pCtx.stroke();
  }
  const paperBump = finalizeTexture(paperCanvas, { repeat: [3, 3] });

  // 5. Crisp Voxel Tile face texture (subtle 1px micro-bevel seam so every voxel cube reads crisply)
  const voxelCanvas = createCanvas(64);
  const vCtx = voxelCanvas.getContext('2d');
  vCtx.fillStyle = '#ffffff';
  vCtx.fillRect(0, 0, 64, 64);
  // Subtle inner highlight
  vCtx.fillStyle = '#fcfcfc';
  vCtx.fillRect(3, 3, 58, 58);
  // Clean 2.5px subtle perimeter shading so adjacent cubes read as distinct voxels
  vCtx.strokeStyle = 'rgba(0, 0, 0, 0.105)';
  vCtx.lineWidth = 4;
  vCtx.strokeRect(2, 2, 60, 60);
  const voxelFace = finalizeTexture(voxelCanvas, { repeat: [1, 1], isColor: true });
  voxelFace.magFilter = THREE.LinearFilter;
  voxelFace.minFilter = THREE.LinearMipmapLinearFilter;

  // 6. Soft grounded contact-shadow radial gradient for beneath the suitcase
  const aoCanvas = createCanvas(256);
  const aoCtx = aoCanvas.getContext('2d');
  aoCtx.clearRect(0, 0, 256, 256);
  const aoGrad = aoCtx.createRadialGradient(128, 128, 32, 128, 128, 124);
  aoGrad.addColorStop(0, 'rgba(42, 34, 26, 0.34)');
  aoGrad.addColorStop(0.58, 'rgba(42, 34, 26, 0.16)');
  aoGrad.addColorStop(1, 'rgba(42, 34, 26, 0.0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 256, 256);
  const contactAO = new THREE.CanvasTexture(aoCanvas);
  contactAO.colorSpace = THREE.SRGBColorSpace;
  contactAO.needsUpdate = true;

  cachedTextures = {
    leatherColor,
    leatherBump,
    brassRoughness,
    clayBump,
    paperBump,
    voxelFace,
    contactAO,
  };
  return cachedTextures;
}

export function disposeSharedTextures() {
  if (!cachedTextures) return;
  Object.values(cachedTextures).forEach((tex) => tex?.dispose());
  cachedTextures = null;
}
