import * as THREE from 'three';

export interface MarbleTextureSet {
  marbleMap: THREE.CanvasTexture;
  marbleBump: THREE.CanvasTexture;
  marbleRoughness: THREE.CanvasTexture;
  carvedPanelMap: THREE.CanvasTexture;
  carvedPanelBump: THREE.CanvasTexture;
  dragonRampMap: THREE.CanvasTexture;
  dragonRampBump: THREE.CanvasTexture;
  plazaStoneMap: THREE.CanvasTexture;
  plazaStoneBump: THREE.CanvasTexture;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates Hanbaiyu white marble (汉白玉), carved balustrade reliefs (栏板浮雕),
 * imperial dragon-phoenix ramp (丹陛石), and Beijing stone plaza paving.
 */
export function createMarbleTextures(): MarbleTextureSet {
  const rand = seededRand(2026);

  // 1. Hanbaiyu Marble (Warm ivory stone with delicate mineral veins & masonry seams)
  const size = 512;
  const mCanvas = document.createElement('canvas');
  mCanvas.width = size;
  mCanvas.height = size;
  const mCtx = mCanvas.getContext('2d')!;

  const mbCanvas = document.createElement('canvas');
  mbCanvas.width = size;
  mbCanvas.height = size;
  const mbCtx = mbCanvas.getContext('2d')!;

  const mrCanvas = document.createElement('canvas');
  mrCanvas.width = size;
  mrCanvas.height = size;
  const mrCtx = mrCanvas.getContext('2d')!;

  mCtx.fillStyle = '#efeae0';
  mCtx.fillRect(0, 0, size, size);
  mbCtx.fillStyle = '#808080';
  mbCtx.fillRect(0, 0, size, size);
  mrCtx.fillStyle = '#b4b4b4';
  mrCtx.fillRect(0, 0, size, size);

  // Soft cloudy warm/cool mineral patches
  for (let i = 0; i < 65; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 36 + rand() * 88;
    const grad = mCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    const warm = rand() > 0.45;
    grad.addColorStop(0, warm ? 'rgba(220, 212, 198, 0.18)' : 'rgba(204, 208, 214, 0.14)');
    grad.addColorStop(1, 'rgba(239, 234, 224, 0)');
    mCtx.fillStyle = grad;
    mCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  // Delicate marble veins
  for (let v = 0; v < 26; v++) {
    let x = rand() * size;
    let y = rand() * size;
    mCtx.strokeStyle = `rgba(176, 170, 160, ${0.12 + rand() * 0.12})`;
    mCtx.lineWidth = 0.8 + rand() * 1.4;
    mCtx.beginPath();
    mCtx.moveTo(x, y);
    for (let s = 0; s < 7; s++) {
      x += (rand() - 0.35) * 65;
      y += (rand() - 0.5) * 45;
      mCtx.lineTo(x, y);
    }
    mCtx.stroke();
  }

  // Dressed ashlar masonry joints
  const blockRows = 4;
  const blockCols = 4;
  const bH = size / blockRows;
  const bW = size / blockCols;
  mCtx.strokeStyle = 'rgba(155, 148, 136, 0.38)';
  mCtx.lineWidth = 2;
  mbCtx.strokeStyle = '#3c3c3c';
  mbCtx.lineWidth = 3;
  mrCtx.strokeStyle = '#e5e5e5';
  mrCtx.lineWidth = 3;

  for (let r = 0; r < blockRows; r++) {
    const y = r * bH;
    mCtx.beginPath();
    mCtx.moveTo(0, y);
    mCtx.lineTo(size, y);
    mCtx.stroke();

    mbCtx.beginPath();
    mbCtx.moveTo(0, y);
    mbCtx.lineTo(size, y);
    mbCtx.stroke();

    const offset = (r % 2) * (bW * 0.5);
    for (let c = 0; c <= blockCols; c++) {
      const x = (c * bW + offset) % size;
      mCtx.beginPath();
      mCtx.moveTo(x, y);
      mCtx.lineTo(x, y + bH);
      mCtx.stroke();

      mbCtx.beginPath();
      mbCtx.moveTo(x, y);
      mbCtx.lineTo(x, y + bH);
      mbCtx.stroke();
    }
  }

  // Subtle fine stone grain
  for (let i = 0; i < 2400; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const g = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(140,132,120,0.12)';
    mCtx.fillStyle = g;
    mCtx.fillRect(px, py, 1.5, 1.5);
    const bv = Math.round(112 + rand() * 32);
    mbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    mbCtx.fillRect(px, py, 2, 2);
  }

  // 2. Carved Marble Balustrade Relief Panel (汉白玉云纹栏板)
  const cW = 512;
  const cH = 256;
  const cpCanvas = document.createElement('canvas');
  cpCanvas.width = cW;
  cpCanvas.height = cH;
  const cpCtx = cpCanvas.getContext('2d')!;

  const cpbCanvas = document.createElement('canvas');
  cpbCanvas.width = cW;
  cpbCanvas.height = cH;
  const cpbCtx = cpbCanvas.getContext('2d')!;

  cpCtx.drawImage(mCanvas, 0, 0, cW, cH);
  cpbCtx.fillStyle = '#787878';
  cpbCtx.fillRect(0, 0, cW, cH);

  // Recessed frame border (净瓶云拱栏板)
  cpCtx.strokeStyle = 'rgba(150, 142, 128, 0.55)';
  cpCtx.lineWidth = 10;
  cpCtx.strokeRect(20, 20, cW - 40, cH - 40);
  cpCtx.strokeStyle = 'rgba(255, 252, 245, 0.72)';
  cpCtx.lineWidth = 4;
  cpCtx.strokeRect(30, 30, cW - 60, cH - 60);

  cpbCtx.strokeStyle = '#d4d4d4';
  cpbCtx.lineWidth = 12;
  cpbCtx.strokeRect(20, 20, cW - 40, cH - 40);
  cpbCtx.fillStyle = '#585858';
  cpbCtx.fillRect(34, 34, cW - 68, cH - 68);

  // Carved central cloud medallion & ruyi scrolls
  const drawCloudScroll = (tCtx: CanvasRenderingContext2D, stroke: string, fill: string, lw: number) => {
    tCtx.strokeStyle = stroke;
    tCtx.fillStyle = fill;
    tCtx.lineWidth = lw;
    tCtx.beginPath();
    tCtx.ellipse(cW * 0.5, cH * 0.5, 58, 36, 0, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.stroke();

    for (const dir of [-1, 1]) {
      tCtx.beginPath();
      tCtx.moveTo(cW * 0.5 + dir * 56, cH * 0.5);
      tCtx.bezierCurveTo(
        cW * 0.5 + dir * 108,
        cH * 0.25,
        cW * 0.5 + dir * 150,
        cH * 0.75,
        cW * 0.5 + dir * 195,
        cH * 0.45
      );
      tCtx.stroke();

      tCtx.beginPath();
      tCtx.arc(cW * 0.5 + dir * 135, cH * 0.5, 22, 0, Math.PI * 2);
      tCtx.stroke();
    }
  };

  drawCloudScroll(cpCtx, 'rgba(155, 146, 132, 0.55)', 'rgba(246, 242, 234, 0.78)', 6);
  drawCloudScroll(cpbCtx, '#e6e6e6', '#c8c8c8', 8);

  // 3. Imperial Carved Dragon-Phoenix Ramp (丹陛石 / 御路石)
  const dW = 512;
  const dH = 1024;
  const drCanvas = document.createElement('canvas');
  drCanvas.width = dW;
  drCanvas.height = dH;
  const drCtx = drCanvas.getContext('2d')!;

  const drbCanvas = document.createElement('canvas');
  drbCanvas.width = dW;
  drbCanvas.height = dH;
  const drbCtx = drbCanvas.getContext('2d')!;

  drCtx.fillStyle = '#ebe5d9';
  drCtx.fillRect(0, 0, dW, dH);
  drbCtx.fillStyle = '#565656';
  drbCtx.fillRect(0, 0, dW, dH);

  // Carved double frame border
  const drawRampMotif = (tCtx: CanvasRenderingContext2D, isBump: boolean) => {
    const hi = isBump ? '#ededed' : '#f7f3ea';
    const mid = isBump ? '#b8b8b8' : '#d5cdc0';
    const shadow = isBump ? '#343434' : '#a89f90';

    tCtx.strokeStyle = shadow;
    tCtx.lineWidth = 22;
    tCtx.strokeRect(20, 20, dW - 40, dH - 40);
    tCtx.strokeStyle = hi;
    tCtx.lineWidth = 10;
    tCtx.strokeRect(20, 20, dW - 40, dH - 40);
    tCtx.strokeStyle = mid;
    tCtx.lineWidth = 5;
    tCtx.strokeRect(42, 42, dW - 84, dH - 84);

    // Sea-wave cliff base (海水江崖) at bottom
    for (let w = 0; w < 5; w++) {
      const wy = dH - 80 - w * 24;
      tCtx.strokeStyle = w % 2 === 0 ? hi : shadow;
      tCtx.lineWidth = 6;
      tCtx.beginPath();
      for (let x = 50; x <= dW - 50; x += 28) {
        tCtx.arc(x, wy, 14, Math.PI, 0, false);
      }
      tCtx.stroke();
    }

    // Central surging dragon & phoenix S-curves amidst auspicious clouds
    const centers = [260, 510, 740];
    centers.forEach((cy, idx) => {
      tCtx.save();
      tCtx.translate(dW * 0.5, cy);

      // Billowing cloud halo
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const rx = Math.cos(a) * 112;
        const ry = Math.sin(a) * 68;
        tCtx.fillStyle = mid;
        tCtx.beginPath();
        tCtx.arc(rx, ry, 24, 0, Math.PI * 2);
        tCtx.fill();
        tCtx.strokeStyle = hi;
        tCtx.lineWidth = 4;
        tCtx.stroke();
      }

      // Coiling imperial dragon body relief
      tCtx.strokeStyle = shadow;
      tCtx.lineWidth = 26;
      tCtx.lineCap = 'round';
      tCtx.beginPath();
      tCtx.moveTo(-125, 45);
      tCtx.bezierCurveTo(-90, -85, 90, 85, 125, -45);
      tCtx.stroke();

      tCtx.strokeStyle = hi;
      tCtx.lineWidth = 16;
      tCtx.stroke();

      // Central Flaming Pearl (御珠)
      tCtx.fillStyle = hi;
      tCtx.beginPath();
      tCtx.arc(0, idx === 0 ? -5 : 0, 26, 0, Math.PI * 2);
      tCtx.fill();
      tCtx.strokeStyle = shadow;
      tCtx.lineWidth = 4;
      tCtx.stroke();

      tCtx.restore();
    });
  };

  drawRampMotif(drCtx, false);
  drawRampMotif(drbCtx, true);

  // 4. Beijing Plaza Qing-Stone Paving (广场青石板地面)
  const pSize = 512;
  const pCanvas = document.createElement('canvas');
  pCanvas.width = pSize;
  pCanvas.height = pSize;
  const pCtx = pCanvas.getContext('2d')!;

  const pbCanvas = document.createElement('canvas');
  pbCanvas.width = pSize;
  pbCanvas.height = pSize;
  const pbCtx = pbCanvas.getContext('2d')!;

  pCtx.fillStyle = '#9b9a94';
  pCtx.fillRect(0, 0, pSize, pSize);
  pbCtx.fillStyle = '#888888';
  pbCtx.fillRect(0, 0, pSize, pSize);

  const pRows = 8;
  const pCols = 4;
  const sH = pSize / pRows;
  const sW = pSize / pCols;

  for (let r = 0; r < pRows; r++) {
    const stagger = (r % 2) * (sW * 0.5);
    for (let c = -1; c <= pCols; c++) {
      const x = c * sW + stagger;
      const y = r * sH;
      const tone = Math.round(148 + (rand() - 0.5) * 26);
      const warmShift = Math.round((rand() - 0.5) * 10);
      pCtx.fillStyle = `rgb(${tone + warmShift}, ${tone + Math.round(warmShift * 0.6)}, ${tone - 2})`;
      pCtx.fillRect(x + 2, y + 2, sW - 4, sH - 4);

      // Subtle weathered highlight/seam
      pCtx.strokeStyle = 'rgba(72, 70, 66, 0.58)';
      pCtx.lineWidth = 2.5;
      pCtx.strokeRect(x + 1, y + 1, sW - 2, sH - 2);

      const bv = Math.round(126 + (rand() - 0.5) * 24);
      pbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      pbCtx.fillRect(x + 3, y + 3, sW - 6, sH - 6);
      pbCtx.strokeStyle = '#303030';
      pbCtx.lineWidth = 3;
      pbCtx.strokeRect(x + 1, y + 1, sW - 2, sH - 2);
    }
  }

  for (let i = 0; i < 3200; i++) {
    const px = rand() * pSize;
    const py = rand() * pSize;
    pCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(40,38,34,0.08)';
    pCtx.fillRect(px, py, 2, 2);
  }

  const wrap = (canvas: HTMLCanvasElement, isColor: boolean, repeat = true) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.anisotropy = 8;
    if (isColor) {
      t.colorSpace = THREE.SRGBColorSpace;
    }
    t.needsUpdate = true;
    return t;
  };

  return {
    marbleMap: wrap(mCanvas, true),
    marbleBump: wrap(mbCanvas, false),
    marbleRoughness: wrap(mrCanvas, false),
    carvedPanelMap: wrap(cpCanvas, true, false),
    carvedPanelBump: wrap(cpbCanvas, false, false),
    dragonRampMap: wrap(drCanvas, true, false),
    dragonRampBump: wrap(drbCanvas, false, false),
    plazaStoneMap: wrap(pCanvas, true),
    plazaStoneBump: wrap(pbCanvas, false),
  };
}
