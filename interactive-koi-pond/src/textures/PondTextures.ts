import * as THREE from 'three';
import type { KoiVariety } from '../types';

/**
 * Seeded PRNG (Mulberry32) so procedural stones and koi patterns are crisp and repeatable.
 */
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
 * Generates seamless tileable river-pebble & sand pond bed textures (albedo + height/normal hints).
 */
export function createPondFloorTextures(): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const actx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const rand = mulberry32(41092);

  // Base river sand & sunlit submerged gravel
  actx.fillStyle = '#5c746c';
  actx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#242424';
  bctx.fillRect(0, 0, size, size);

  // Subtle organic sand mottling (seamless via wrapped stamps)
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 80;
    const tone = rand();
    const color =
      tone < 0.35
        ? 'rgba(116, 142, 130, 0.2)'
        : tone < 0.7
          ? 'rgba(70, 92, 86, 0.16)'
          : 'rgba(148, 158, 138, 0.16)';
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const gx = x + ox * size;
        const gy = y + oy * size;
        if (gx + r < 0 || gx - r > size || gy + r < 0 || gy - r > size) continue;
        const grad = actx.createRadialGradient(gx, gy, 0, gx, gy, r);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        actx.fillStyle = grad;
        actx.beginPath();
        actx.arc(gx, gy, r, 0, Math.PI * 2);
        actx.fill();
      }
    }
  }

  // Fine sand speckles
  for (let i = 0; i < 5500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2.2;
    const bright = rand() > 0.5;
    actx.fillStyle = bright ? 'rgba(165, 178, 158, 0.22)' : 'rgba(22, 32, 30, 0.26)';
    actx.fillRect(x, y, s, s);
    bctx.fillStyle = bright ? 'rgba(90,90,90,0.28)' : 'rgba(15,15,15,0.28)';
    bctx.fillRect(x, y, s, s);
  }

  // Layered smooth sunlit river pebbles
  const stonePalette = [
    [108, 124, 120], // sunlit river slate
    [126, 136, 124], // warm mossy pebble
    [92, 108, 108],  // wet basalt
    [152, 154, 138], // pale sandstone pebble
    [114, 132, 120], // jade-moss rock
    [138, 132, 118], // warm sunlit ochre pebble
    [86, 100, 102],  // river stone
    [160, 168, 156], // bright quartz pebble
  ];

  const drawWrappedPebble = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rot: number,
    rgb: number[],
    bumpPeak: number,
  ) => {
    // Organic pebble shape vertices (8 control points)
    const pts: Array<[number, number]> = [];
    const nPts = 9;
    const jitter = 0.14;
    for (let k = 0; k < nPts; k++) {
      const a = (k / nPts) * Math.PI * 2;
      const rad = 1 + (rand() - 0.5) * jitter * 2;
      pts.push([Math.cos(a) * rx * rad, Math.sin(a) * ry * rad]);
    }

    const tracePath = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      const firstMidX = (pts[nPts - 1][0] + pts[0][0]) * 0.5;
      const firstMidY = (pts[nPts - 1][1] + pts[0][1]) * 0.5;
      ctx.moveTo(firstMidX, firstMidY);
      for (let k = 0; k < nPts; k++) {
        const curr = pts[k];
        const next = pts[(k + 1) % nPts];
        const mx = (curr[0] + next[0]) * 0.5;
        const my = (curr[1] + next[1]) * 0.5;
        ctx.quadraticCurveTo(curr[0], curr[1], mx, my);
      }
      ctx.closePath();
    };

    const margin = Math.max(rx, ry) * 1.4;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const px = cx + ox * size;
        const py = cy + oy * size;
        if (px + margin < 0 || px - margin > size || py + margin < 0 || py - margin > size) {
          continue;
        }

        // Albedo pebble with ambient occlusion contact shadow and sunlit upper-left sheen
        actx.save();
        actx.translate(px, py);
        actx.rotate(rot);

        // Contact shadow
        actx.save();
        actx.translate(rx * 0.1, ry * 0.14);
        tracePath(actx);
        actx.fillStyle = 'rgba(10, 22, 22, 0.36)';
        actx.fill();
        actx.restore();

        // Main pebble gradient
        tracePath(actx);
        const grad = actx.createRadialGradient(
          -rx * 0.25,
          -ry * 0.25,
          Math.min(rx, ry) * 0.08,
          0,
          0,
          Math.max(rx, ry) * 1.12,
        );
        const [r, g, b] = rgb;
        grad.addColorStop(0, `rgb(${Math.min(255, r + 32)}, ${Math.min(255, g + 34)}, ${Math.min(255, b + 28)})`);
        grad.addColorStop(0.58, `rgb(${r}, ${g}, ${b})`);
        grad.addColorStop(1, `rgb(${Math.max(0, r - 30)}, ${Math.max(0, g - 28)}, ${Math.max(0, b - 24)})`);
        actx.fillStyle = grad;
        actx.fill();

        // Delicate mineral speck inside larger stones
        actx.strokeStyle = 'rgba(20, 34, 34, 0.28)';
        actx.lineWidth = 1.2;
        actx.stroke();
        actx.restore();

        // Height / bump map dome
        bctx.save();
        bctx.translate(px, py);
        bctx.rotate(rot);
        tracePath(bctx);
        const bGrad = bctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
        const hi = Math.round(bumpPeak);
        bGrad.addColorStop(0, `rgb(${hi}, ${hi}, ${hi})`);
        bGrad.addColorStop(0.75, `rgb(${Math.round(hi * 0.65)}, ${Math.round(hi * 0.65)}, ${Math.round(hi * 0.65)})`);
        bGrad.addColorStop(1, 'rgb(30, 30, 30)');
        bctx.fillStyle = bGrad;
        bctx.fill();
        bctx.restore();
      }
    }
  };

  // Large river stones
  for (let i = 0; i < 68; i++) {
    const rx = 24 + rand() * 34;
    const ry = rx * (0.62 + rand() * 0.36);
    const rgb = stonePalette[Math.floor(rand() * stonePalette.length)];
    drawWrappedPebble(rand() * size, rand() * size, rx, ry, rand() * Math.PI * 2, rgb, 190 + rand() * 55);
  }

  // Medium pebbles
  for (let i = 0; i < 230; i++) {
    const rx = 11 + rand() * 17;
    const ry = rx * (0.58 + rand() * 0.4);
    const rgb = stonePalette[Math.floor(rand() * stonePalette.length)];
    drawWrappedPebble(rand() * size, rand() * size, rx, ry, rand() * Math.PI * 2, rgb, 155 + rand() * 65);
  }

  // Small gravel pebbles
  for (let i = 0; i < 480; i++) {
    const rx = 4.5 + rand() * 8.5;
    const ry = rx * (0.62 + rand() * 0.38);
    const rgb = stonePalette[Math.floor(rand() * stonePalette.length)];
    drawWrappedPebble(rand() * size, rand() * size, rx, ry, rand() * Math.PI * 2, rgb, 120 + rand() * 55);
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;

  return { albedoMap, bumpMap };
}

/**
 * Draws an organic smooth Nishikigoi pattern blotch in normalized body UV space
 * inside a specific quadrant tile [ox, oy, tileW, tileH].
 */
function paintOrganicBlotch(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  tileSize: number,
  uCenter: number,
  vCenter: number,
  uRadius: number,
  vRadius: number,
  color: string,
  rand: () => number,
  lobes = 10,
): void {
  const cx = ox + uCenter * tileSize;
  const cy = oy + vCenter * tileSize;
  const rx = uRadius * tileSize;
  const ry = vRadius * tileSize;

  const pts: Array<[number, number]> = [];
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const wobble = 0.78 + rand() * 0.46;
    pts.push([cx + Math.cos(a) * rx * wobble, cy + Math.sin(a) * ry * wobble]);
  }

  ctx.beginPath();
  const m0x = (pts[lobes - 1][0] + pts[0][0]) * 0.5;
  const m0y = (pts[lobes - 1][1] + pts[0][1]) * 0.5;
  ctx.moveTo(m0x, m0y);
  for (let i = 0; i < lobes; i++) {
    const p = pts[i];
    const n = pts[(i + 1) % lobes];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) * 0.5, (p[1] + n[1]) * 0.5);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/**
 * Renders delicate overlapping Nishikigoi scales onto a 512x512 tile.
 * In UV space: u in [0, 1] runs snout -> tail; v in [0, 1] wraps belly-left -> dorsal(0.5) -> belly-right.
 */
function paintScalesOverlay(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  tileSize: number,
  edgeColor: string,
  sheenColor: string,
  matsubaDark?: string,
): void {
  ctx.save();
  ctx.beginPath();
  // Scales cover behind the gill plate (u ~ 0.22) down to the caudal peduncle (u ~ 0.94)
  ctx.rect(ox + tileSize * 0.20, oy + tileSize * 0.06, tileSize * 0.76, tileSize * 0.88);
  ctx.clip();

  const cols = 28;
  const rows = 20;
  const startU = 0.21;
  const endU = 0.96;
  const stepU = ((endU - startU) * tileSize) / cols;
  const stepV = (0.86 * tileSize) / rows;
  const scaleR = stepV * 0.62;

  for (let c = 0; c < cols; c++) {
    const uNorm = c / cols;
    // Scales get gently smaller near the tail
    const rFactor = 1.0 - uNorm * 0.28;
    const x = ox + startU * tileSize + c * stepU;
    for (let r = 0; r <= rows; r++) {
      const yOffset = (c % 2) * (stepV * 0.5);
      const y = oy + 0.07 * tileSize + r * stepV + yOffset;
      const distFromSpine = Math.abs((y - oy) / tileSize - 0.5);
      if (distFromSpine > 0.44) continue;

      const rad = scaleR * rFactor * (1.05 - distFromSpine * 0.32);

      // Optional pine-cone Matsuba dark centers along dorsal back
      if (matsubaDark && distFromSpine < 0.24) {
        const strength = 1 - distFromSpine / 0.24;
        ctx.fillStyle = matsubaDark;
        ctx.globalAlpha = 0.48 * strength;
        ctx.beginPath();
        ctx.arc(x - rad * 0.15, y, rad * 0.55, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Crisp scale arc rim
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = Math.max(0.8, 1.35 * rFactor);
      ctx.beginPath();
      ctx.arc(x, y, rad, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();

      // Subtle inner metallic/pearlescent highlight crescent
      ctx.strokeStyle = sheenColor;
      ctx.lineWidth = Math.max(0.6, 0.95 * rFactor);
      ctx.beginPath();
      ctx.arc(x - 1.1, y, rad * 0.82, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Adds subtle anatomical head shading (gill operculum curve, nostrils, warm dorsal depth).
 */
function paintHeadDetails(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  tileSize: number,
  lineTint: string,
): void {
  // Subtle curved gill cover (operculum) lines on both sides
  ctx.save();
  ctx.strokeStyle = lineTint;
  ctx.lineWidth = 2.0;

  // Left & right operculum arcs around u = 0.21
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(ox + tileSize * 0.19, oy + tileSize * (0.5 + side * 0.14));
    ctx.quadraticCurveTo(
      ox + tileSize * 0.245,
      oy + tileSize * (0.5 + side * 0.26),
      ox + tileSize * 0.195,
      oy + tileSize * (0.5 + side * 0.37),
    );
    ctx.stroke();
  }

  // Subtle paired nostrils near snout
  ctx.fillStyle = lineTint;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(
      ox + tileSize * 0.068,
      oy + tileSize * (0.5 + side * 0.068),
      tileSize * 0.008,
      tileSize * 0.0045,
      side * 0.25,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Generates a 2x2 pattern atlas (1024x1024 = 4 unique 512x512 patterns) for a koi variety.
 */
export function createKoiVarietyTexture(variety: KoiVariety): THREE.CanvasTexture {
  const size = 1024;
  const tile = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const seeds: Record<KoiVariety, number> = {
    kohaku: 1011,
    showa: 2027,
    'golden-ogon': 3037,
    platinum: 4049,
  };
  const rand = mulberry32(seeds[variety]);

  for (let variant = 0; variant < 4; variant++) {
    const gx = (variant % 2) * tile;
    const gy = Math.floor(variant / 2) * tile;

    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, gy, tile, tile);
    ctx.clip();

    if (variety === 'kohaku') {
      // Pure warm porcelain-ivory white base with subtle belly shading
      const baseGrad = ctx.createLinearGradient(gx, gy, gx, gy + tile);
      baseGrad.addColorStop(0.0, '#e5e2db');
      baseGrad.addColorStop(0.24, '#f8f5ef');
      baseGrad.addColorStop(0.5, '#fffdf9');
      baseGrad.addColorStop(0.76, '#f8f5ef');
      baseGrad.addColorStop(1.0, '#e5e2db');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(gx, gy, tile, tile);

      // Rich beni/hi crimson-vermilion pattern
      const hiColor = variant % 2 === 0 ? '#de2c18' : '#e5381b';
      const hiDeep = '#b91f10';

      if (variant === 0) {
        // Sandan (3-step Kohaku)
        paintOrganicBlotch(ctx, gx, gy, tile, 0.14, 0.5, 0.085, 0.15, hiColor, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.41, 0.49, 0.135, 0.25, hiColor, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.72, 0.51, 0.11, 0.21, hiColor, rand);
      } else if (variant === 1) {
        // Tancho Kohaku (iconic crimson crown + tiny scarlet tail kiss)
        paintOrganicBlotch(ctx, gx, gy, tile, 0.115, 0.5, 0.068, 0.115, '#e32717', rand, 12);
        // Subtle warm ivory sheen along spine
        paintOrganicBlotch(ctx, gx, gy, tile, 0.118, 0.5, 0.045, 0.075, '#f03b1e', rand, 10);
      } else if (variant === 2) {
        // Inazuma (connected bold lightning crimson saddle)
        paintOrganicBlotch(ctx, gx, gy, tile, 0.17, 0.47, 0.10, 0.18, hiColor, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.34, 0.55, 0.12, 0.23, hiColor, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.53, 0.45, 0.125, 0.22, hiColor, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.73, 0.53, 0.11, 0.19, hiColor, rand);
      } else {
        // Nidan Maruten (crown + generous bold shoulder & lumbar patches)
        paintOrganicBlotch(ctx, gx, gy, tile, 0.10, 0.5, 0.055, 0.10, hiDeep, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.36, 0.51, 0.16, 0.27, hiColor, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.69, 0.48, 0.13, 0.22, hiColor, rand);
      }

      paintScalesOverlay(ctx, gx, gy, tile, 'rgba(95, 48, 36, 0.22)', 'rgba(255, 250, 240, 0.38)');
      paintHeadDetails(ctx, gx, gy, tile, 'rgba(95, 76, 68, 0.24)');
    } else if (variety === 'showa') {
      // Showa Sanshoku: ink-black sumi + vivid crimson hi + crisp snow shiro
      const baseGrad = ctx.createLinearGradient(gx, gy, gx, gy + tile);
      baseGrad.addColorStop(0.0, '#d8d7d3');
      baseGrad.addColorStop(0.25, '#f5f4f0');
      baseGrad.addColorStop(0.5, '#fbfaf7');
      baseGrad.addColorStop(0.75, '#f5f4f0');
      baseGrad.addColorStop(1.0, '#d8d7d3');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(gx, gy, tile, tile);

      const hi = '#dc2c1a';
      const sumi = '#14171c';

      if (variant === 0) {
        // Classic bold Showa
        paintOrganicBlotch(ctx, gx, gy, tile, 0.15, 0.52, 0.095, 0.18, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.45, 0.46, 0.16, 0.25, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.74, 0.52, 0.11, 0.18, hi, rand);
        // Sculptural sumi ink bands wrapping across spine and head (menware)
        paintOrganicBlotch(ctx, gx, gy, tile, 0.08, 0.47, 0.055, 0.14, sumi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.29, 0.56, 0.105, 0.26, sumi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.59, 0.43, 0.11, 0.25, sumi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.84, 0.5, 0.085, 0.17, sumi, rand);
      } else if (variant === 1) {
        // Dark-dominant Sumi Showa
        ctx.fillStyle = '#181c22';
        ctx.fillRect(gx, gy, tile, tile);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.26, 0.48, 0.13, 0.24, '#f6f4ef', rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.62, 0.53, 0.14, 0.25, '#f6f4ef', rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.85, 0.48, 0.09, 0.2, '#f6f4ef', rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.13, 0.5, 0.09, 0.19, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.46, 0.49, 0.14, 0.24, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.74, 0.47, 0.10, 0.19, hi, rand);
        // Crisp sumi head lightning
        paintOrganicBlotch(ctx, gx, gy, tile, 0.18, 0.57, 0.06, 0.16, sumi, rand);
      } else if (variant === 2) {
        // Kindai Showa (brighter white windows, crisp ink accents)
        paintOrganicBlotch(ctx, gx, gy, tile, 0.16, 0.48, 0.09, 0.16, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.52, 0.52, 0.15, 0.24, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.78, 0.48, 0.09, 0.18, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.24, 0.62, 0.085, 0.19, sumi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.39, 0.42, 0.09, 0.21, sumi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.68, 0.57, 0.085, 0.21, sumi, rand);
      } else {
        // Hi Showa (fiery crimson + sweeping ink sumi)
        paintOrganicBlotch(ctx, gx, gy, tile, 0.25, 0.5, 0.18, 0.27, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.60, 0.5, 0.19, 0.25, hi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.11, 0.53, 0.065, 0.16, sumi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.42, 0.44, 0.115, 0.26, sumi, rand);
        paintOrganicBlotch(ctx, gx, gy, tile, 0.76, 0.54, 0.105, 0.23, sumi, rand);
      }

      paintScalesOverlay(ctx, gx, gy, tile, 'rgba(18, 22, 26, 0.30)', 'rgba(255, 252, 245, 0.25)');
      paintHeadDetails(ctx, gx, gy, tile, 'rgba(30, 32, 36, 0.30)');
    } else if (variety === 'golden-ogon') {
      // Luminous metallic Yamabuki / Golden Ogon
      const baseGrad = ctx.createLinearGradient(gx, gy, gx, gy + tile);
      if (variant === 0) {
        // Pure radiant Yamabuki gold
        baseGrad.addColorStop(0.0, '#d89b24');
        baseGrad.addColorStop(0.24, '#f5c63f');
        baseGrad.addColorStop(0.5, '#ffe378');
        baseGrad.addColorStop(0.76, '#f5c63f');
        baseGrad.addColorStop(1.0, '#d89b24');
      } else if (variant === 1) {
        // Deep sunlit honey-amber gold
        baseGrad.addColorStop(0.0, '#c27917');
        baseGrad.addColorStop(0.24, '#eda626');
        baseGrad.addColorStop(0.5, '#ffcf54');
        baseGrad.addColorStop(0.76, '#eda626');
        baseGrad.addColorStop(1.0, '#c27917');
      } else if (variant === 2) {
        // Kin Matsuba (golden metallic with amber scale depth)
        baseGrad.addColorStop(0.0, '#cb8d1e');
        baseGrad.addColorStop(0.24, '#f0be38');
        baseGrad.addColorStop(0.5, '#ffda66');
        baseGrad.addColorStop(0.76, '#f0be38');
        baseGrad.addColorStop(1.0, '#cb8d1e');
      } else {
        // Bright lemon-champagne gold
        baseGrad.addColorStop(0.0, '#dfc04b');
        baseGrad.addColorStop(0.24, '#fae06e');
        baseGrad.addColorStop(0.5, '#fff3a6');
        baseGrad.addColorStop(0.76, '#fae06e');
        baseGrad.addColorStop(1.0, '#dfc04b');
      }
      ctx.fillStyle = baseGrad;
      ctx.fillRect(gx, gy, tile, tile);

      // Luminous golden crown sheen on the head
      const crownGrad = ctx.createRadialGradient(
        gx + tile * 0.14,
        gy + tile * 0.5,
        tile * 0.01,
        gx + tile * 0.14,
        gy + tile * 0.5,
        tile * 0.16,
      );
      crownGrad.addColorStop(0, 'rgba(255, 250, 210, 0.55)');
      crownGrad.addColorStop(1, 'rgba(255, 220, 100, 0)');
      ctx.fillStyle = crownGrad;
      ctx.fillRect(gx, gy, tile, tile);

      paintScalesOverlay(
        ctx,
        gx,
        gy,
        tile,
        'rgba(168, 96, 12, 0.36)',
        'rgba(255, 252, 214, 0.62)',
        variant === 2 ? 'rgba(138, 72, 8, 0.58)' : undefined,
      );
      paintHeadDetails(ctx, gx, gy, tile, 'rgba(148, 86, 16, 0.32)');
    } else {
      // Platinum Ogon: radiant metallic silver-pearl white
      const baseGrad = ctx.createLinearGradient(gx, gy, gx, gy + tile);
      if (variant === 0) {
        baseGrad.addColorStop(0.0, '#c6d5df');
        baseGrad.addColorStop(0.24, '#eaf2f7');
        baseGrad.addColorStop(0.5, '#ffffff');
        baseGrad.addColorStop(0.76, '#eaf2f7');
        baseGrad.addColorStop(1.0, '#c6d5df');
      } else if (variant === 1) {
        // Gin Matsuba (silver pearl with soft reticulated dorsal scales)
        baseGrad.addColorStop(0.0, '#beced8');
        baseGrad.addColorStop(0.24, '#e6eff5');
        baseGrad.addColorStop(0.5, '#f9fcff');
        baseGrad.addColorStop(0.76, '#e6eff5');
        baseGrad.addColorStop(1.0, '#beced8');
      } else if (variant === 2) {
        // Warm moonlit pearl
        baseGrad.addColorStop(0.0, '#d5d8dc');
        baseGrad.addColorStop(0.24, '#f3f5f6');
        baseGrad.addColorStop(0.5, '#fffefa');
        baseGrad.addColorStop(0.76, '#f3f5f6');
        baseGrad.addColorStop(1.0, '#d5d8dc');
      } else {
        // Crisp ice platinum
        baseGrad.addColorStop(0.0, '#bdd3e1');
        baseGrad.addColorStop(0.24, '#e4f1f9');
        baseGrad.addColorStop(0.5, '#f6fbff');
        baseGrad.addColorStop(0.76, '#e4f1f9');
        baseGrad.addColorStop(1.0, '#bdd3e1');
      }
      ctx.fillStyle = baseGrad;
      ctx.fillRect(gx, gy, tile, tile);

      // Opalescent sheen along spine
      const sheen = ctx.createLinearGradient(gx, gy + tile * 0.35, gx, gy + tile * 0.65);
      sheen.addColorStop(0, 'rgba(205, 232, 245, 0)');
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
      sheen.addColorStop(1, 'rgba(205, 232, 245, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(gx, gy, tile, tile);

      paintScalesOverlay(
        ctx,
        gx,
        gy,
        tile,
        'rgba(122, 146, 165, 0.34)',
        'rgba(255, 255, 255, 0.78)',
        variant === 1 ? 'rgba(104, 126, 142, 0.52)' : undefined,
      );
      paintHeadDetails(ctx, gx, gy, tile, 'rgba(110, 132, 148, 0.28)');
    }

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}
