import * as THREE from 'three';

export interface PolychromeTextureSet {
  friezeMap: THREE.CanvasTexture;
  friezeBump: THREE.CanvasTexture;
  soffitMap: THREE.CanvasTexture;
  plaqueMap: THREE.CanvasTexture;
}

/**
 * Generates Qing Dynasty Imperial Hexi Caihua (金龙和玺彩画) blue-green-gold painted beams,
 * painted under-eave coffers, and the iconic "祈年殿" imperial plaque.
 */
export function createPolychromeTextures(): PolychromeTextureSet {
  // 1. Blue-Green-Gold Hexi Polychrome Architrave (和玺彩画额枋)
  const fW = 1024;
  const fH = 256;
  const friezeCanvas = document.createElement('canvas');
  friezeCanvas.width = fW;
  friezeCanvas.height = fH;
  const ctx = friezeCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = fW;
  bumpCanvas.height = fH;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base deep lapis blue (石青)
  ctx.fillStyle = '#143870';
  ctx.fillRect(0, 0, fW, fH);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, fW, fH);

  // Horizontal upper/lower imperial timber bands
  // Top crimson-and-gold trim (平板枋底线)
  ctx.fillStyle = '#8b1e18';
  ctx.fillRect(0, 0, fW, 24);
  ctx.fillStyle = '#e7bd56';
  ctx.fillRect(0, 22, fW, 7);
  ctx.fillRect(0, 32, fW, 4);

  // Lower emerald-green architrave band (下层绿地)
  ctx.fillStyle = '#186a55';
  ctx.fillRect(0, 152, fW, 74);

  // Bottom trim band
  ctx.fillStyle = '#e7bd56';
  ctx.fillRect(0, 145, fW, 7);
  ctx.fillRect(0, 224, fW, 7);
  ctx.fillStyle = '#102b54';
  ctx.fillRect(0, 231, fW, 25);

  bCtx.fillStyle = '#d8d8d8';
  bCtx.fillRect(0, 22, fW, 7);
  bCtx.fillRect(0, 145, fW, 7);
  bCtx.fillRect(0, 224, fW, 7);

  // Repeat 4 ornate Hexi panels across width
  const panelCount = 4;
  const panelW = fW / panelCount;

  const drawGoldScroll = (
    target: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spanX: number,
    ampY: number,
    stroke: string,
    lineW: number
  ) => {
    target.strokeStyle = stroke;
    target.lineWidth = lineW;
    target.lineCap = 'round';
    target.beginPath();
    target.moveTo(cx - spanX, cy);
    target.bezierCurveTo(
      cx - spanX * 0.55,
      cy - ampY * 1.4,
      cx - spanX * 0.25,
      cy + ampY * 1.3,
      cx,
      cy
    );
    target.bezierCurveTo(
      cx + spanX * 0.25,
      cy - ampY * 1.3,
      cx + spanX * 0.55,
      cy + ampY * 1.4,
      cx + spanX,
      cy
    );
    target.stroke();
  };

  const drawLotusPearl = (
    target: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    isBump: boolean
  ) => {
    target.save();
    target.translate(cx, cy);
    const petals = 8;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      target.save();
      target.rotate(a);
      target.beginPath();
      target.ellipse(r * 0.72, 0, r * 0.52, r * 0.24, 0, 0, Math.PI * 2);
      target.fillStyle = isBump ? '#dcdcdc' : i % 2 === 0 ? '#e8c15d' : '#2c8f73';
      target.fill();
      target.strokeStyle = isBump ? '#ffffff' : '#f7db86';
      target.lineWidth = 1.5;
      target.stroke();
      target.restore();
    }
    target.beginPath();
    target.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    target.fillStyle = isBump ? '#ffffff' : '#c73429';
    target.fill();
    target.strokeStyle = isBump ? '#ffffff' : '#f5d477';
    target.lineWidth = 2;
    target.stroke();
    target.restore();
  };

  for (let i = 0; i < panelCount; i++) {
    const px = i * panelW;
    const cx = px + panelW * 0.5;

    // Upper Fangxin (枋心) blue cartouche with graded tuiyun (退晕) outline
    const padX = 16;
    const boxY = 44;
    const boxH = 92;

    // Outer pale turquoise-blue tuiyun highlight
    ctx.fillStyle = '#255da6';
    ctx.fillRect(px + padX - 6, boxY - 4, panelW - padX * 2 + 12, boxH + 8);

    // Inner deep lapis blue ground
    ctx.fillStyle = '#0f2f63';
    ctx.fillRect(px + padX, boxY, panelW - padX * 2, boxH);

    // Bracketed corner frame (括弧线) in gold
    ctx.strokeStyle = '#ebc25a';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(px + padX, boxY, panelW - padX * 2, boxH);

    bCtx.strokeStyle = '#efefef';
    bCtx.lineWidth = 4;
    bCtx.strokeRect(px + padX, boxY, panelW - padX * 2, boxH);

    // Inner malachite green medallions at ends (藻头)
    ctx.fillStyle = '#1b7a62';
    ctx.fillRect(px + 2, boxY + 8, padX - 4, boxH - 16);
    ctx.fillRect(px + panelW - padX + 2, boxY + 8, padX - 4, boxH - 16);
    ctx.strokeStyle = '#e7bd56';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 2, boxY + 8, padX - 4, boxH - 16);

    // Stylized Twin Gold Dragons / Auspicious Cloud S-Scrolls inside upper cartouche
    drawGoldScroll(ctx, cx, boxY + boxH * 0.5, panelW * 0.34, 24, '#f0c965', 5);
    drawGoldScroll(ctx, cx, boxY + boxH * 0.5, panelW * 0.34, -18, '#28997b', 3);
    drawGoldScroll(ctx, cx, boxY + boxH * 0.5, panelW * 0.3, 14, '#f9e092', 2);

    drawGoldScroll(bCtx, cx, boxY + boxH * 0.5, panelW * 0.34, 24, '#f0f0f0', 5);

    // Central Flame Pearl / Lotus Rosette (火珠/宝相花)
    drawLotusPearl(ctx, cx, boxY + boxH * 0.5, 22, false);
    drawLotusPearl(bCtx, cx, boxY + boxH * 0.5, 22, true);

    // Side cloud curls flanking the central pearl
    for (const dir of [-1, 1]) {
      const sx = cx + dir * panelW * 0.24;
      const sy = boxY + boxH * 0.5;
      ctx.strokeStyle = '#f2cc6b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(sx, sy - 8, 12, 0.2 * Math.PI, 1.55 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx - dir * 10, sy + 10, 9, 1.1 * Math.PI, 2.5 * Math.PI);
      ctx.stroke();
    }

    // Lower Emerald-Green Beam Band (绿地金纹)
    const lowY = 160;
    const lowH = 56;
    ctx.fillStyle = '#145847';
    ctx.fillRect(px + 12, lowY, panelW - 24, lowH);
    ctx.strokeStyle = '#e4ba52';
    ctx.lineWidth = 2.8;
    ctx.strokeRect(px + 12, lowY, panelW - 24, lowH);

    // Gold wave & cloud motifs in lower green band
    drawGoldScroll(ctx, cx, lowY + lowH * 0.5, panelW * 0.36, 14, '#ecc45d', 3.5);
    drawGoldScroll(bCtx, cx, lowY + lowH * 0.5, panelW * 0.36, 14, '#e6e6e6', 3.5);

    // Gold diamond accents along lower band
    for (const frac of [0.22, 0.5, 0.78]) {
      const dx = px + panelW * frac;
      const dy = lowY + lowH * 0.5;
      ctx.fillStyle = frac === 0.5 ? '#c83428' : '#1b4a8f';
      ctx.beginPath();
      ctx.moveTo(dx, dy - 11);
      ctx.lineTo(dx + 14, dy);
      ctx.lineTo(dx, dy + 11);
      ctx.lineTo(dx - 14, dy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f4d378';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // 2. Under-Eave Painted Soffit (青绿彩绘天花)
  const sSize = 512;
  const soffitCanvas = document.createElement('canvas');
  soffitCanvas.width = sSize;
  soffitCanvas.height = sSize;
  const sCtx = soffitCanvas.getContext('2d')!;
  sCtx.fillStyle = '#133a5c';
  sCtx.fillRect(0, 0, sSize, sSize);

  const grid = 4;
  const cell = sSize / grid;
  for (let gx = 0; gx < grid; gx++) {
    for (let gy = 0; gy < grid; gy++) {
      const x = gx * cell;
      const y = gy * cell;
      sCtx.fillStyle = (gx + gy) % 2 === 0 ? '#12465c' : '#185c4e';
      sCtx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
      sCtx.strokeStyle = '#d7ad49';
      sCtx.lineWidth = 3;
      sCtx.strokeRect(x + 8, y + 8, cell - 16, cell - 16);
      drawLotusPearl(sCtx, x + cell * 0.5, y + cell * 0.5, cell * 0.24, false);
    }
  }

  // 3. Imperial Vertical "祈年殿" Plaque Texture (蓝底金字雕龙御匾)
  const pW = 384;
  const pH = 576;
  const plaqueCanvas = document.createElement('canvas');
  plaqueCanvas.width = pW;
  plaqueCanvas.height = pH;
  const pCtx = plaqueCanvas.getContext('2d')!;

  // Ornate gilded outer border
  const goldGrad = pCtx.createLinearGradient(0, 0, pW, pH);
  goldGrad.addColorStop(0, '#c6932f');
  goldGrad.addColorStop(0.35, '#f4d377');
  goldGrad.addColorStop(0.65, '#cfa03c');
  goldGrad.addColorStop(1, '#f0ca68');
  pCtx.fillStyle = goldGrad;
  pCtx.fillRect(0, 0, pW, pH);

  // Decorative carved border pattern
  pCtx.strokeStyle = '#7e5514';
  pCtx.lineWidth = 5;
  pCtx.strokeRect(12, 12, pW - 24, pH - 24);
  pCtx.strokeStyle = '#fff0b2';
  pCtx.lineWidth = 2;
  pCtx.strokeRect(20, 20, pW - 40, pH - 40);

  // Deep imperial lapis-blue interior ground
  const blueGrad = pCtx.createLinearGradient(0, 36, 0, pH - 36);
  blueGrad.addColorStop(0, '#0e2858');
  blueGrad.addColorStop(0.5, '#153a7a');
  blueGrad.addColorStop(1, '#0c224c');
  pCtx.fillStyle = blueGrad;
  pCtx.fillRect(34, 34, pW - 68, pH - 68);

  // Inner golden corner scrollwork
  pCtx.strokeStyle = '#ebc45e';
  pCtx.lineWidth = 4;
  pCtx.strokeRect(42, 42, pW - 84, pH - 84);

  // Small gilded imperial corner flourishes
  for (const [cx, cy] of [
    [60, 60],
    [pW - 60, 60],
    [60, pH - 60],
    [pW - 60, pH - 60],
  ]) {
    pCtx.beginPath();
    pCtx.arc(cx, cy, 10, 0, Math.PI * 2);
    pCtx.strokeStyle = '#f5d782';
    pCtx.lineWidth = 2.5;
    pCtx.stroke();
  }

  // Calligraphic vertical gold characters: 祈 年 殿
  pCtx.textAlign = 'center';
  pCtx.textBaseline = 'middle';
  pCtx.font = '700 116px "KaiTi", "STKaiti", "Songti SC", "SimSun", Georgia, serif';

  const chars = ['祈', '年', '殿'];
  chars.forEach((ch, idx) => {
    const cy = 148 + idx * 140;
    // Soft embossed dark shadow
    pCtx.fillStyle = 'rgba(5, 12, 30, 0.72)';
    pCtx.fillText(ch, pW * 0.5 + 3, cy + 4);
    // Rich gold leaf fill
    pCtx.fillStyle = '#f5d26e';
    pCtx.fillText(ch, pW * 0.5, cy);
    // Fine bright specular stroke
    pCtx.strokeStyle = '#fff0b8';
    pCtx.lineWidth = 1.6;
    pCtx.strokeText(ch, pW * 0.5, cy);
  });

  // Subtle red imperial seal below/top center
  pCtx.fillStyle = '#b42921';
  pCtx.fillRect(pW * 0.5 - 14, 54, 28, 28);
  pCtx.strokeStyle = '#f4d377';
  pCtx.lineWidth = 1.5;
  pCtx.strokeRect(pW * 0.5 - 14, 54, 28, 28);

  const makeTex = (canvas: HTMLCanvasElement, repeat: boolean, isColor: boolean) => {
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
    friezeMap: makeTex(friezeCanvas, true, true),
    friezeBump: makeTex(bumpCanvas, true, false),
    soffitMap: makeTex(soffitCanvas, true, true),
    plaqueMap: makeTex(plaqueCanvas, false, true),
  };
}
