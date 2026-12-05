import * as THREE from 'three';

export interface GlazedTileTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/** Deterministic PRNG for consistent procedural surface variation */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Procedurally paints Qing imperial cobalt-blue glazed ceramic roof tiles (霁蓝琉璃瓦).
 * Produces color, bump, and roughness CanvasTextures.
 */
export function createGlazedTileTextures(): GlazedTileTextureSet {
  const width = 512;
  const height = 512;
  const cols = 16;
  const rows = 24;
  const rand = mulberry32(1420);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const colW = width / cols;
  const rowH = height / rows;

  // Base imperial cobalt blue glaze
  cCtx.fillStyle = '#133a7c';
  cCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, width, height);

  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, width, height);

  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    for (let col = 0; col < cols; col++) {
      const x = col * colW;
      const shadeJitter = (rand() - 0.5) * 14;
      const rVal = Math.max(8, Math.min(48, Math.round(18 + shadeJitter * 0.45)));
      const gVal = Math.max(38, Math.min(108, Math.round(62 + shadeJitter * 0.8)));
      const bVal = Math.max(104, Math.min(186, Math.round(142 + shadeJitter * 1.2)));

      // Pan tile concave trough (板瓦)
      const panGrad = cCtx.createLinearGradient(x, y, x + colW, y);
      panGrad.addColorStop(0.0, `rgb(${Math.max(5, rVal - 10)}, ${Math.max(20, gVal - 22)}, ${Math.max(60, bVal - 36)})`);
      panGrad.addColorStop(0.26, `rgb(${rVal}, ${gVal}, ${bVal})`);
      panGrad.addColorStop(0.5, `rgb(${Math.min(72, rVal + 14)}, ${Math.min(130, gVal + 24)}, ${Math.min(212, bVal + 30)})`);
      panGrad.addColorStop(0.74, `rgb(${rVal}, ${gVal}, ${bVal})`);
      panGrad.addColorStop(1.0, `rgb(${Math.max(5, rVal - 10)}, ${Math.max(20, gVal - 22)}, ${Math.max(60, bVal - 36)})`);

      cCtx.fillStyle = panGrad;
      cCtx.fillRect(x, y, colW + 0.5, rowH + 0.5);

      // Horizontal tile overlap shadow at bottom edge of each row
      const lapGrad = cCtx.createLinearGradient(x, y, x, y + rowH);
      lapGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.14)');
      lapGrad.addColorStop(0.18, 'rgba(255, 255, 255, 0.0)');
      lapGrad.addColorStop(0.84, 'rgba(4, 12, 32, 0.0)');
      lapGrad.addColorStop(1.0, 'rgba(3, 10, 28, 0.58)');
      cCtx.fillStyle = lapGrad;
      cCtx.fillRect(x, y, colW + 0.5, rowH);

      // Raised cylindrical barrel rib (筒瓦) along column seam
      const ribW = colW * 0.34;
      const ribGrad = cCtx.createLinearGradient(x - ribW * 0.5, y, x + ribW * 0.5, y);
      ribGrad.addColorStop(0.0, 'rgba(6, 18, 46, 0.72)');
      ribGrad.addColorStop(0.32, `rgba(${Math.min(95, rVal + 24)}, ${Math.min(156, gVal + 38)}, ${Math.min(238, bVal + 42)}, 0.96)`);
      ribGrad.addColorStop(0.52, 'rgba(135, 195, 255, 0.55)');
      ribGrad.addColorStop(0.75, `rgba(${rVal}, ${gVal}, ${bVal}, 0.92)`);
      ribGrad.addColorStop(1.0, 'rgba(6, 18, 46, 0.72)');
      cCtx.fillStyle = ribGrad;
      cCtx.fillRect(x - ribW * 0.5, y, ribW, rowH);

      // Bump map: bright on raised barrel rib and upper tile edge, dark in valleys
      const bPan = bCtx.createLinearGradient(x, y, x + colW, y);
      bPan.addColorStop(0.0, '#d8d8d8');
      bPan.addColorStop(0.18, '#404040');
      bPan.addColorStop(0.5, '#686868');
      bPan.addColorStop(0.82, '#404040');
      bPan.addColorStop(1.0, '#d8d8d8');
      bCtx.fillStyle = bPan;
      bCtx.fillRect(x, y, colW + 0.5, rowH);

      const bLap = bCtx.createLinearGradient(x, y, x, y + rowH);
      bLap.addColorStop(0.0, 'rgba(255,255,255,0.28)');
      bLap.addColorStop(0.82, 'rgba(0,0,0,0)');
      bLap.addColorStop(1.0, 'rgba(0,0,0,0.65)');
      bCtx.fillStyle = bLap;
      bCtx.fillRect(x, y, colW + 0.5, rowH);

      // Roughness map: glossy ceramic glaze (low values = smoother) with rougher mortar/lap seams
      const rGray = Math.round(46 + rand() * 22);
      rCtx.fillStyle = `rgb(${rGray},${rGray},${rGray})`;
      rCtx.fillRect(x, y, colW + 0.5, rowH);
      rCtx.fillStyle = 'rgba(160, 160, 160, 0.45)';
      rCtx.fillRect(x, y + rowH - 2, colW, 2);
    }
  }

  // Subtle kiln glaze micro-speckle
  for (let i = 0; i < 1800; i++) {
    const px = rand() * width;
    const py = rand() * height;
    const alpha = 0.03 + rand() * 0.05;
    cCtx.fillStyle = rand() > 0.5 ? `rgba(170, 215, 255, ${alpha})` : `rgba(6, 18, 44, ${alpha})`;
    cCtx.fillRect(px, py, 2, 2);
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false),
    roughnessMap: configure(roughCanvas, false),
  };
}
