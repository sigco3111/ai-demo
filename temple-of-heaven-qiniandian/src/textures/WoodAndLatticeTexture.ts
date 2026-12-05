import * as THREE from 'three';

export interface WoodAndLatticeTextureSet {
  vermilionMap: THREE.CanvasTexture;
  vermilionBump: THREE.CanvasTexture;
  latticeDoorMap: THREE.CanvasTexture;
  latticeDoorBump: THREE.CanvasTexture;
  latticeWindowMap: THREE.CanvasTexture;
  latticeWindowBump: THREE.CanvasTexture;
}

function lcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Draws traditional Qing Imperial Sanjiao Liuwan Linghua (三交六椀菱花) flower-star wooden lattice.
 */
function drawSanjiaoLiuwanLattice(
  cCtx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cols: number,
  rows: number
) {
  // Translucent warm palace window paper background (高丽纸)
  const paperGrad = cCtx.createLinearGradient(x, y, x, y + h);
  paperGrad.addColorStop(0, '#f0dfb4');
  paperGrad.addColorStop(0.5, '#e8d09a');
  paperGrad.addColorStop(1, '#d9ba7c');
  cCtx.fillStyle = paperGrad;
  cCtx.fillRect(x, y, w, h);

  bCtx.fillStyle = '#383838';
  bCtx.fillRect(x, y, w, h);

  const cellW = w / cols;
  const cellH = h / rows;

  const drawMullions = (ctx: CanvasRenderingContext2D, strokeColor: string, goldColor: string, lw: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lw;

    // Orthogonal & diagonal imperial triangular grid
    for (let r = 0; r <= rows; r++) {
      const ry = y + r * cellH;
      ctx.beginPath();
      ctx.moveTo(x, ry);
      ctx.lineTo(x + w, ry);
      ctx.stroke();
    }

    for (let c = 0; c <= cols; c++) {
      const cx = x + c * cellW;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx, y + h);
      ctx.stroke();
    }

    // Crossing diagonals forming 6-pointed imperial stars (菱花)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = x + (c + 0.5) * cellW;
        const cy = y + (r + 0.5) * cellH;

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lw * 0.9;
        ctx.beginPath();
        ctx.moveTo(x + c * cellW, y + r * cellH);
        ctx.lineTo(x + (c + 1) * cellW, y + (r + 1) * cellH);
        ctx.moveTo(x + (c + 1) * cellW, y + r * cellH);
        ctx.lineTo(x + c * cellW, y + (r + 1) * cellH);
        ctx.stroke();

        // Central gilded flower-bud hub (六椀菱花芯)
        ctx.fillStyle = goldColor;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(cellW, cellH) * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  };

  drawMullions(cCtx, '#9f231b', '#e2b754', 5.2);
  drawMullions(bCtx, '#dedede', '#ffffff', 6.0);
}

/**
 * Generates vermilion lacquered timber (朱红大漆), imperial lattice doors (隔扇门),
 * and perimeter lattice windows (槛窗).
 */
export function createWoodAndLatticeTextures(): WoodAndLatticeTextureSet {
  const rand = lcg(8848);

  // 1. Imperial Vermilion Lacquered Wood (朱红圆柱与木构)
  const wSize = 512;
  const vCanvas = document.createElement('canvas');
  vCanvas.width = wSize;
  vCanvas.height = wSize;
  const vCtx = vCanvas.getContext('2d')!;

  const vbCanvas = document.createElement('canvas');
  vbCanvas.width = wSize;
  vbCanvas.height = wSize;
  const vbCtx = vbCanvas.getContext('2d')!;

  vCtx.fillStyle = '#9e231a';
  vCtx.fillRect(0, 0, wSize, wSize);
  vbCtx.fillStyle = '#808080';
  vbCtx.fillRect(0, 0, wSize, wSize);

  for (let i = 0; i < 420; i++) {
    const x = rand() * wSize;
    const width = 1 + rand() * 3.5;
    const bright = rand() > 0.5;
    vCtx.fillStyle = bright ? 'rgba(196, 56, 42, 0.14)' : 'rgba(92, 16, 12, 0.16)';
    vCtx.fillRect(x, 0, width, wSize);

    const bVal = bright ? 138 : 114;
    vbCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.35)`;
    vbCtx.fillRect(x, 0, width, wSize);
  }

  // Subtle vertical lacquer sheen variation
  const sheen = vCtx.createLinearGradient(0, 0, wSize, 0);
  sheen.addColorStop(0.0, 'rgba(0,0,0,0.08)');
  sheen.addColorStop(0.3, 'rgba(255,140,100,0.05)');
  sheen.addColorStop(0.7, 'rgba(0,0,0,0.04)');
  sheen.addColorStop(1.0, 'rgba(0,0,0,0.08)');
  vCtx.fillStyle = sheen;
  vCtx.fillRect(0, 0, wSize, wSize);

  // 2. Imperial Lattice Door (隔扇门 - 4-leaf full-height door set)
  const dW = 512;
  const dH = 1024;
  const dCanvas = document.createElement('canvas');
  dCanvas.width = dW;
  dCanvas.height = dH;
  const dCtx = dCanvas.getContext('2d')!;

  const dbCanvas = document.createElement('canvas');
  dbCanvas.width = dW;
  dbCanvas.height = dH;
  const dbCtx = dbCanvas.getContext('2d')!;

  dCtx.fillStyle = '#9b2119';
  dCtx.fillRect(0, 0, dW, dH);
  dbCtx.fillStyle = '#9a9a9a';
  dbCtx.fillRect(0, 0, dW, dH);

  const leaves = 4;
  const leafW = dW / leaves;

  for (let i = 0; i < leaves; i++) {
    const lx = i * leafW;
    // Outer frame bevel
    dCtx.strokeStyle = '#62110c';
    dCtx.lineWidth = 4;
    dCtx.strokeRect(lx + 2, 4, leafW - 4, dH - 8);
    dbCtx.strokeStyle = '#404040';
    dbCtx.lineWidth = 5;
    dbCtx.strokeRect(lx + 2, 4, leafW - 4, dH - 8);

    // Upper lattice grille (格心) occupying top 62%
    drawSanjiaoLiuwanLattice(dCtx, dbCtx, lx + 14, 24, leafW - 28, 608, 3, 12);

    // Gold-outlined inner border around lattice
    dCtx.strokeStyle = '#e5bc55';
    dCtx.lineWidth = 3;
    dCtx.strokeRect(lx + 12, 22, leafW - 24, 612);

    // Middle carved waist panel (绦环板)
    const waistY = 656;
    const waistH = 74;
    dCtx.fillStyle = '#841b14';
    dCtx.fillRect(lx + 14, waistY, leafW - 28, waistH);
    dCtx.strokeStyle = '#e5bc55';
    dCtx.lineWidth = 2.5;
    dCtx.strokeRect(lx + 14, waistY, leafW - 28, waistH);
    dCtx.strokeRect(lx + 22, waistY + 8, leafW - 44, waistH - 16);

    dbCtx.fillStyle = '#b8b8b8';
    dbCtx.fillRect(lx + 14, waistY, leafW - 28, waistH);

    // Lower solid vermilion skirt panel (裙板) with imperial gold trim & auspicious medallion
    const skirtY = 752;
    const skirtH = 242;
    dCtx.fillStyle = '#8e1d16';
    dCtx.fillRect(lx + 14, skirtY, leafW - 28, skirtH);
    dCtx.strokeStyle = '#e5bc55';
    dCtx.lineWidth = 3;
    dCtx.strokeRect(lx + 14, skirtY, leafW - 28, skirtH);
    dCtx.strokeStyle = '#d4a640';
    dCtx.lineWidth = 1.8;
    dCtx.strokeRect(lx + 24, skirtY + 12, leafW - 48, skirtH - 24);

    // Central gold cloud oval on skirt panel
    dCtx.beginPath();
    dCtx.ellipse(lx + leafW * 0.5, skirtY + skirtH * 0.5, leafW * 0.24, 34, 0, 0, Math.PI * 2);
    dCtx.strokeStyle = '#e8c05b';
    dCtx.lineWidth = 2.5;
    dCtx.stroke();

    dbCtx.fillStyle = '#c4c4c4';
    dbCtx.fillRect(lx + 14, skirtY, leafW - 28, skirtH);
  }

  // 3. Perimeter Lattice Window (槛窗 - upper lattice bays around circular hall)
  const winW = 512;
  const winH = 512;
  const winCanvas = document.createElement('canvas');
  winCanvas.width = winW;
  winCanvas.height = winH;
  const winCtx = winCanvas.getContext('2d')!;

  const winbCanvas = document.createElement('canvas');
  winbCanvas.width = winW;
  winbCanvas.height = winH;
  const winbCtx = winbCanvas.getContext('2d')!;

  winCtx.fillStyle = '#9c221a';
  winCtx.fillRect(0, 0, winW, winH);
  winbCtx.fillStyle = '#a0a0a0';
  winbCtx.fillRect(0, 0, winW, winH);

  const panes = 3;
  const paneW = winW / panes;
  for (let i = 0; i < panes; i++) {
    const px = i * paneW;
    drawSanjiaoLiuwanLattice(winCtx, winbCtx, px + 14, 18, paneW - 28, winH - 36, 3, 8);
    winCtx.strokeStyle = '#e5bc55';
    winCtx.lineWidth = 3;
    winCtx.strokeRect(px + 12, 16, paneW - 24, winH - 32);
  }

  const makeTex = (canvas: HTMLCanvasElement, isColor: boolean, repeat: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.anisotropy = 8;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  return {
    vermilionMap: makeTex(vCanvas, true, true),
    vermilionBump: makeTex(vbCanvas, false, true),
    latticeDoorMap: makeTex(dCanvas, true, false),
    latticeDoorBump: makeTex(dbCanvas, false, false),
    latticeWindowMap: makeTex(winCanvas, true, false),
    latticeWindowBump: makeTex(winbCanvas, false, false),
  };
}
