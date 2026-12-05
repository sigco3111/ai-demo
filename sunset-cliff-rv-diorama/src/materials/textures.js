import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, nearest = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (nearest) {
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createGrassTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  // Base warm late-summer Japanese cliff meadow green
  ctx.fillStyle = '#5c8c58';
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit olive & golden-green anime paint patches
  const patches = [
    { color: '#6fa05d', count: 65, rMin: 18, rMax: 52 },
    { color: '#4c794e', count: 55, rMin: 16, rMax: 44 },
    { color: '#8ab060', count: 35, rMin: 12, rMax: 34 },
  ];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (const p of patches) {
    ctx.fillStyle = p.color;
    for (let i = 0; i < p.count; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = p.rMin + rand() * (p.rMax - p.rMin);
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.65, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Crisp anime grass blade strokes
  ctx.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 6 + rand() * 10;
    const lean = (rand() - 0.5) * 6;
    ctx.strokeStyle = rand() > 0.45 ? '#7fb063' : '#3f6845';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y - len);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeatX: 3, repeatY: 3 });
}

export function createCliffRockTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#6f6573';
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal coastal geological strata (warm ochre-taupe & twilight slate)
  const bands = [
    { y: 0, h: 90, col: '#84706d' },
    { y: 90, h: 110, col: '#696173' },
    { y: 200, h: 85, col: '#8d7a6f' },
    { y: 285, h: 120, col: '#5a556b' },
    { y: 405, h: 107, col: '#4a485e' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.col;
    ctx.fillRect(0, b.y, 512, b.h);
  }
  // Anime rock facet cracks
  let seed = 4201;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 90; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 24 + rand() * 70;
    const h = 10 + rand() * 28;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 224, 198, 0.12)' : 'rgba(32, 26, 52, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + (rand() - 0.5) * 12);
    ctx.lineTo(x + w * 0.85, y + h);
    ctx.lineTo(x + w * 0.1, y + h * 0.9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(36, 28, 54, 0.32)';
  ctx.lineWidth = 2;
  for (let y = 88; y < 500; y += 98) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 32; x <= 512; x += 32) {
      ctx.lineTo(x, y + (rand() - 0.5) * 10);
    }
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 1 });
}

export function createWoodPlankTexture({
  base = '#b88356',
  alt = '#a67247',
  grain = '#7e5232',
  seam = '#3a2622',
  planks = 6,
  repeatX = 1,
  repeatY = 1,
} = {}) {
  const { canvas, ctx } = makeCanvas(512, 512);
  const plankH = 512 / planks;
  let seed = 9182;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? base : alt;
    ctx.fillRect(0, i * plankH, 512, plankH);
    // Clean stylized wood grain strokes
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    for (let g = 0; g < 6; g++) {
      const gy = i * plankH + 8 + rand() * (plankH - 16);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (rand() - 0.5) * 8, 340, gy + (rand() - 0.5) * 8, 512, gy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;
    // Plank seam
    ctx.fillStyle = seam;
    ctx.fillRect(0, i * plankH, 512, 3);
  }
  return finalizeTexture(canvas, { repeatX, repeatY });
}

export function createGinghamTexture(colorA = '#f8f0e2', colorB = '#df6858', colorC = '#c94c42') {
  const { canvas, ctx } = makeCanvas(256, 256);
  const cell = 32;
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if ((x % 2 === 0) && (y % 2 === 0)) {
        ctx.fillStyle = colorC;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      } else if ((x % 2 === 0) || (y % 2 === 0)) {
        ctx.fillStyle = colorB;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }
  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2 });
}

export function createGroundsheetTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#475559';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#5c6e72';
  ctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  // Border hem
  ctx.strokeStyle = '#2d373d';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);
  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

export function createAwningStripeTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const stripes = 10;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f6ebd6' : '#e08b53';
    ctx.fillRect(i * sw, 0, sw, 256);
  }
  // Subtle cream hem stitch line
  ctx.fillStyle = '#c46f3d';
  ctx.fillRect(0, 238, 512, 18);
  return finalizeTexture(canvas, { repeatX: 1, repeatY: 1 });
}

export function createDashboardTexture() {
  const { canvas, ctx } = makeCanvas(512, 160);
  // Dark matte dash panel
  ctx.fillStyle = '#262436';
  ctx.fillRect(0, 0, 512, 160);

  // Left: Tachometer & Speedometer glowing anime dials
  const drawDial = (cx, cy, r, accent) => {
    ctx.fillStyle = '#151526';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, Math.PI * 0.78, Math.PI * 2.22);
    ctx.stroke();
    // Tick marks
    for (let a = 0; a <= 8; a++) {
      const ang = Math.PI * 0.8 + (a / 8) * Math.PI * 1.4;
      ctx.strokeStyle = a > 6 ? '#ff6a5b' : '#ffe3a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (r - 16), cy + Math.sin(ang) * (r - 16));
      ctx.lineTo(cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8));
      ctx.stroke();
    }
    // Needle
    ctx.strokeStyle = '#ff8a5c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(-2.1) * (r - 12), cy + Math.sin(-2.1) * (r - 12));
    ctx.stroke();
  };
  drawDial(90, 82, 48, '#66e0d8');
  drawDial(195, 82, 42, '#ffb86b');

  // Center-right: Large glowing RV navigation / coastal map display
  ctx.fillStyle = '#182b47';
  ctx.fillRect(265, 22, 220, 116);
  ctx.strokeStyle = '#7bd3ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(265, 22, 220, 116);

  // Stylized coastal map route on infotainment screen
  ctx.fillStyle = '#2d5c78';
  ctx.fillRect(272, 29, 206, 102);
  // Land mass silhouette
  ctx.fillStyle = '#538a6b';
  ctx.beginPath();
  ctx.moveTo(272, 29);
  ctx.lineTo(390, 29);
  ctx.quadraticCurveTo(372, 85, 342, 131);
  ctx.lineTo(272, 131);
  ctx.closePath();
  ctx.fill();
  // Glowing orange coastal route line
  ctx.strokeStyle = '#ffbe55';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(286, 118);
  ctx.quadraticCurveTo(332, 95, 360, 62);
  ctx.stroke();
  // Destination pin
  ctx.fillStyle = '#ff6b57';
  ctx.beginPath();
  ctx.arc(360, 62, 7, 0, Math.PI * 2);
  ctx.fill();
  // Time & battery pill on screen
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('18:24', 415, 52);
  ctx.fillStyle = '#8ef0c0';
  ctx.fillRect(422, 65, 40, 12);

  return finalizeTexture(canvas);
}

export function createTileBacksplashTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#f4ebd9';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#c8bca7';
  ctx.lineWidth = 3;
  const rows = 8;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, r * rh);
    ctx.lineTo(256, r * rh);
    ctx.stroke();
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset;
      ctx.beginPath();
      ctx.moveTo(x, r * rh);
      ctx.lineTo(x, (r + 1) * rh);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas);
}

export function createSignpostBoardTexture(text, subText = '', bg = '#efe4cc', accent = '#2e5f7f') {
  const { canvas, ctx } = makeCanvas(512, 160);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  // Painted border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 140);
  // Subtle wood texture lines
  ctx.strokeStyle = 'rgba(120, 88, 56, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 26; y < 140; y += 18) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(496, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#252136';
  ctx.font = 'bold 50px "Yu Gothic", "Meiryo", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, subText ? 66 : 82);

  if (subText) {
    ctx.fillStyle = accent;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(subText, 256, 118);
  }
  return finalizeTexture(canvas);
}

export function createLighthouseStripeTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#f8f2e8';
  ctx.fillRect(0, 0, 256, 512);
  // Iconic Japanese coastal red-coral bands
  ctx.fillStyle = '#d94c47';
  ctx.fillRect(0, 95, 256, 95);
  ctx.fillRect(0, 295, 256, 95);
  // Crisp anime panel seams
  ctx.fillStyle = '#2c223e';
  ctx.fillRect(0, 93, 256, 4);
  ctx.fillRect(0, 189, 256, 4);
  ctx.fillRect(0, 293, 256, 4);
  ctx.fillRect(0, 389, 256, 4);
  return finalizeTexture(canvas);
}

export function createQuiltTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#e79e69';
  ctx.fillRect(0, 0, 256, 256);
  // Cozy warm cream & rust Scandinavian/camp stripes
  ctx.fillStyle = '#f8eedc';
  for (let y = 20; y < 256; y += 52) {
    ctx.fillRect(0, y, 256, 14);
  }
  ctx.fillStyle = '#c45b49';
  for (let y = 38; y < 256; y += 52) {
    ctx.fillRect(0, y, 256, 6);
  }
  return finalizeTexture(canvas);
}
