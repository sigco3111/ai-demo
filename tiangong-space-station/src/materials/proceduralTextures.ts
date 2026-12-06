import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D canvas context for procedural textures');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  options: { repeatX?: number; repeatY?: number; srgb?: boolean } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (options.repeatX !== undefined && options.repeatY !== undefined) {
    tex.repeat.set(options.repeatX, options.repeatY);
  }
  tex.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 航天器主舱白色热控包覆纹理（含多层板缝、微色差、铆钉细节与凹凸贴图）
 */
export function createHullWhiteTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const [cColor, ctx] = createCanvas(size, size);
  const [cBump, bCtx] = createCanvas(size, size);
  const [cRough, rCtx] = createCanvas(size, size);

  ctx.fillStyle = '#e7edf4';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#8c8c8c';
  rCtx.fillRect(0, 0, size, size);

  // Subtle quilted thermal blanket panels (8x8 grid)
  const cols = 8;
  const rows = 8;
  const cellW = size / cols;
  const cellH = size / rows;

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellW;
      const y = r * cellH;
      const shade = Math.floor((rand() - 0.5) * 14);
      const base = 230 + shade;
      ctx.fillStyle = `rgb(${base}, ${base + 4}, ${base + 9})`;
      ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      // Slight pillowed MLI blanket highlight inside each thermal panel
      const grad = bCtx.createRadialGradient(
        x + cellW * 0.5,
        y + cellH * 0.5,
        cellW * 0.08,
        x + cellW * 0.5,
        y + cellH * 0.5,
        cellW * 0.65
      );
      grad.addColorStop(0, '#9c9c9c');
      grad.addColorStop(0.85, '#828282');
      grad.addColorStop(1, '#505050');
      bCtx.fillStyle = grad;
      bCtx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);

      const rough = Math.floor(125 + rand() * 38);
      rCtx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`;
      rCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      // Panel seams
      ctx.strokeStyle = 'rgba(130, 146, 166, 0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);

      bCtx.strokeStyle = '#383838';
      bCtx.lineWidth = 3;
      bCtx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);

      // Corner micro fasteners
      ctx.fillStyle = 'rgba(110, 126, 148, 0.55)';
      const pad = 10;
      const dots = [
        [x + pad, y + pad],
        [x + cellW - pad, y + pad],
        [x + pad, y + cellH - pad],
        [x + cellW - pad, y + cellH - pad]
      ];
      for (const [dx, dy] of dots) {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Subtle horizontal structural weld bands
  ctx.fillStyle = 'rgba(170, 184, 202, 0.28)';
  ctx.fillRect(0, size * 0.245, size, 8);
  ctx.fillRect(0, size * 0.745, size, 8);

  return {
    map: finalizeTexture(cColor, { repeatX: 2, repeatY: 2, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX: 2, repeatY: 2, srgb: false }),
    roughnessMap: finalizeTexture(cRough, { repeatX: 2, repeatY: 2, srgb: false })
  };
}

/**
 * 褶皱金色/银色多层隔热箔（MLI）纹理与法线凹凸贴图
 */
export function createMliFoilTextures(tint: 'gold' | 'silver'): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cColor, ctx] = createCanvas(size, size);
  const [cBump, bCtx] = createCanvas(size, size);

  ctx.fillStyle = tint === 'gold' ? '#c9932c' : '#bfc8d4';
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = tint === 'gold' ? 4099 : 8191;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Faceted crinkled foil polygons
  for (let i = 0; i < 420; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 14 + rand() * 34;
    const sides = 3 + Math.floor(rand() * 3);
    const angle0 = rand() * Math.PI * 2;
    const v = rand();

    const drawPoly = (target: CanvasRenderingContext2D, fill: string) => {
      target.beginPath();
      for (let s = 0; s < sides; s++) {
        const a = angle0 + (s / sides) * Math.PI * 2 + (rand() - 0.5) * 0.4;
        const r = rad * (0.65 + rand() * 0.55);
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (s === 0) target.moveTo(px, py);
        else target.lineTo(px, py);
      }
      target.closePath();
      target.fillStyle = fill;
      target.fill();
    };

    if (tint === 'gold') {
      const r = Math.floor(175 + v * 75);
      const g = Math.floor(120 + v * 72);
      const b = Math.floor(22 + v * 46);
      drawPoly(ctx, `rgba(${r}, ${g}, ${b}, 0.48)`);
    } else {
      const lum = Math.floor(160 + v * 78);
      drawPoly(ctx, `rgba(${lum}, ${lum + 4}, ${lum + 10}, 0.48)`);
    }

    const bLum = Math.floor(45 + v * 175);
    drawPoly(bCtx, `rgba(${bLum}, ${bLum}, ${bLum}, 0.55)`);
  }

  // Foil blanket tape seams
  ctx.strokeStyle = tint === 'gold' ? 'rgba(110, 68, 12, 0.55)' : 'rgba(92, 102, 118, 0.45)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 4; k++) {
    const pos = (k / 4) * size;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  return {
    map: finalizeTexture(cColor, { repeatX: 2, repeatY: 2, srgb: true }),
    bumpMap: finalizeTexture(cBump, { repeatX: 2, repeatY: 2, srgb: false })
  };
}

/**
 * 柔性/刚性三结砷化镓太阳电池翼正面（深蓝紫晶格 + 银铜汇流条）
 */
export function createSolarCellFrontTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 1024;
  const [cColor, ctx] = createCanvas(w, h);
  const [cRough, rCtx] = createCanvas(w, h);

  ctx.fillStyle = '#091533';
  ctx.fillRect(0, 0, w, h);

  rCtx.fillStyle = '#484848';
  rCtx.fillRect(0, 0, w, h);

  const cols = 16;
  const rows = 32;
  const cw = w / cols;
  const ch = h / rows;

  let seed = 9001;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * ch;
      const delta = (rand() - 0.5) * 16;

      // Deep photovoltaic blue-indigo wafer
      const red = Math.max(8, Math.floor(14 + delta * 0.45));
      const green = Math.max(20, Math.floor(36 + delta * 0.75));
      const blue = Math.max(60, Math.floor(96 + delta * 1.1));
      ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
      ctx.fillRect(x + 2, y + 1.5, cw - 4, ch - 3);

      // Subtle glossy sheen variation
      const rv = Math.floor(42 + rand() * 34);
      rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
      rCtx.fillRect(x + 2, y + 1.5, cw - 4, ch - 3);

      // Fine silver grid fingers inside cell
      ctx.strokeStyle = 'rgba(150, 195, 245, 0.22)';
      ctx.lineWidth = 0.8;
      for (let f = 1; f <= 3; f++) {
        const fy = y + (ch * f) / 4;
        ctx.beginPath();
        ctx.moveTo(x + 2, fy);
        ctx.lineTo(x + cw - 2, fy);
        ctx.stroke();
      }

      // Vertical busbar & cropped golden corner interconnect tab
      ctx.fillStyle = 'rgba(185, 210, 238, 0.45)';
      ctx.fillRect(x + cw * 0.5 - 0.8, y + 1.5, 1.6, ch - 3);

      ctx.fillStyle = 'rgba(218, 168, 72, 0.72)';
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 1.5);
      ctx.lineTo(x + 9, y + 1.5);
      ctx.lineTo(x + 2, y + 8.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Accordion fold hinge lines across the flexible blanket
  ctx.fillStyle = '#181e2c';
  for (let band = 1; band < 8; band++) {
    const by = (band / 8) * h;
    ctx.fillRect(0, by - 2.5, w, 5);
    ctx.fillStyle = 'rgba(212, 164, 72, 0.55)';
    ctx.fillRect(0, by - 0.8, w, 1.6);
    ctx.fillStyle = '#181e2c';
  }

  return {
    map: finalizeTexture(cColor, { repeatX: 1, repeatY: 3, srgb: true }),
    roughnessMap: finalizeTexture(cRough, { repeatX: 1, repeatY: 3, srgb: false })
  };
}

/**
 * 柔性太阳电池翼背面（琥珀金聚酰亚胺柔性基底 + 碳纤维折痕加筋）
 */
export function createSolarBackTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#995c1c');
  grad.addColorStop(0.5, '#b8762a');
  grad.addColorStop(1, '#844b15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Polyimide copper circuit traces & reinforcement grid
  ctx.strokeStyle = 'rgba(72, 38, 10, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i++) {
    const pos = (i / 16) * size;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  // Accordion carbon hinge bars
  ctx.fillStyle = 'rgba(34, 30, 28, 0.72)';
  for (let b = 0; b < 8; b++) {
    ctx.fillRect(0, (b / 8) * size, size, 6);
  }

  return finalizeTexture(canvas, { repeatX: 1, repeatY: 3, srgb: true });
}

/**
 * 航天器白色热控辐射散热器纹理（真实中国空间站高发射率白色散热百叶 + 银白热管肋条）
 */
export function createRadiatorTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);

  // Authentic high-reflectivity white aerospace thermal enamel base
  ctx.fillStyle = '#dde5ef';
  ctx.fillRect(0, 0, size, size);

  // Fine pale silver-gray thermal louver grooves
  for (let y = 0; y < size; y += 12) {
    ctx.fillStyle = y % 24 === 0 ? '#ecf2f8' : '#c7d3e2';
    ctx.fillRect(0, y, size, 4);
  }

  // Subtle aluminum heat-pipe distribution ribs
  ctx.fillStyle = '#b4c2d4';
  for (let x = 48; x < size; x += 96) {
    ctx.fillRect(x, 0, 5, size);
  }

  // Crisp radiator panel seam border
  ctx.strokeStyle = 'rgba(130, 148, 170, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 2, srgb: true });
}

/**
 * 绘制精准比例五星红旗 + 중국 유인 우주 CMS 标识 + 舱段中文铭牌贴图
 */
export function createModuleBadgeTexture(moduleChinese: string, codeLabel: string): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const [canvas, ctx] = createCanvas(w, h);

  // Subtle aerospace white plate backing matching hull
  ctx.fillStyle = '#e7edf4';
  ctx.fillRect(0, 0, w, h);

  // Thin panel border
  ctx.strokeStyle = 'rgba(130, 146, 168, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // 1. Five-star Red Flag on left
  const fx = 52;
  const fy = 78;
  const fw = 270;
  const fh = 180;
  ctx.fillStyle = '#d8221c';
  ctx.fillRect(fx, fy, fw, fh);

  const drawStar = (cx: number, cy: number, r: number, rot: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.382;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffde00';
    ctx.fill();
    ctx.restore();
  };

  // Big star + 4 small stars pointing toward big star
  const bigX = fx + fw * (5 / 30);
  const bigY = fy + fh * (5 / 20);
  drawStar(bigX, bigY, fh * 0.15, 0);

  const smallCoords: [number, number][] = [
    [10, 2],
    [12, 4],
    [12, 7],
    [10, 9]
  ];
  for (const [gx, gy] of smallCoords) {
    const sx = fx + fw * (gx / 30);
    const sy = fy + fh * (gy / 20);
    const angle = Math.atan2(bigY - sy, bigX - sx) + Math.PI / 2;
    drawStar(sx, sy, fh * 0.05, angle);
  }

  // 2. Stylized CMS Blue Aerospace Emblem in center
  const ex = 435;
  const ey = 168;
  ctx.strokeStyle = '#1458a8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(ex, ey, 68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#2d81e0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(ex, ey, 86, 32, -0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#1458a8';
  ctx.font = '700 34px "Segoe UI", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CMS', ex, ey + 2);

  // 3. Bold Chinese module calligraphy & technical code on right
  ctx.fillStyle = '#10294a';
  ctx.font = '800 112px "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(moduleChinese, 558, 150);

  ctx.fillStyle = '#1a569c';
  ctx.font = '700 30px "Microsoft YaHei", "Segoe UI", sans-serif';
  ctx.fillText(`중국 유인 우주 · ${codeLabel}`, 560, 244);

  // Subtle decorative aerospace stripe along bottom
  ctx.fillStyle = '#1458a8';
  ctx.fillRect(52, 294, w - 104, 12);
  ctx.fillStyle = '#d8221c';
  ctx.fillRect(52, 312, (w - 104) * 0.32, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 近地轨道实景地球地表与云层贴图（呈现深蓝大洋、陆地轮廓与大气层云带）
 */
export function createEarthTextures(): {
  map: THREE.CanvasTexture;
  cloudsMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const [cEarth, ctx] = createCanvas(w, h);
  const [cCloud, clCtx] = createCanvas(w, h);

  // Deep orbital ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#0c2c58');
  oceanGrad.addColorStop(0.25, '#0b3872');
  oceanGrad.addColorStop(0.5, '#0e498e');
  oceanGrad.addColorStop(0.75, '#0a366f');
  oceanGrad.addColorStop(1, '#12315c');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft stylized landmasses (East Asia / Pacific orbital pass feel)
  let seed = 2026;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 42; i++) {
    const cx = rand() * w;
    const cy = h * 0.16 + rand() * h * 0.68;
    const rx = 28 + rand() * 95;
    const ry = 18 + rand() * 55;
    const g = ctx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx);
    const isArid = rand() > 0.52;
    g.addColorStop(0, isArid ? 'rgba(138, 126, 94, 0.72)' : 'rgba(54, 102, 74, 0.74)');
    g.addColorStop(0.6, isArid ? 'rgba(104, 112, 82, 0.45)' : 'rgba(38, 92, 88, 0.48)');
    g.addColorStop(1, 'rgba(14, 73, 142, 0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rand() - 0.5) * 1.4);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Swirled white atmospheric cloud bands
  clCtx.clearRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const rx = 30 + rand() * 140;
    const ry = 8 + rand() * 26;
    const g = clCtx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    const alpha = 0.14 + rand() * 0.38;
    g.addColorStop(0, `rgba(244, 249, 255, ${alpha})`);
    g.addColorStop(0.55, `rgba(220, 236, 252, ${alpha * 0.55})`);
    g.addColorStop(1, 'rgba(220, 236, 252, 0)');
    clCtx.fillStyle = g;
    clCtx.save();
    clCtx.translate(cx, cy);
    clCtx.rotate((rand() - 0.5) * 0.4);
    clCtx.scale(1, ry / rx);
    clCtx.beginPath();
    clCtx.arc(0, 0, rx, 0, Math.PI * 2);
    clCtx.fill();
    clCtx.restore();
  }

  return {
    map: finalizeTexture(cEarth, { repeatX: 1, repeatY: 1, srgb: true }),
    cloudsMap: finalizeTexture(cCloud, { repeatX: 1, repeatY: 1, srgb: true })
  };
}
