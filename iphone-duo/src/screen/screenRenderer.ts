import * as THREE from 'three';
import { ScreenModeId, WallpaperId } from '../config/specs';

export interface ScreenRenderParams {
  screenOn: boolean;
  screenMode: ScreenModeId;
  wallpaper: WallpaperId;
  customImage: HTMLImageElement | null;
  activePhotoIndex: number;
  demoCardExpanded: boolean;
  brightness: number;
  foldAngleDeg: number;
  dualScreenPreview: boolean;
}

export interface ScreenHitZone {
  id: string;
  uMin: number;
  uMax: number;
  vMin: number; // Three.js UV convention: v=0 bottom, v=1 top
  vMax: number;
  action: 'unlock' | 'lock' | 'photo-prev' | 'photo-next' | 'toggle-card' | 'cycle-wallpaper' | 'toggle-camera';
}

export const BUILTIN_WALLPAPERS: { id: WallpaperId; label: string; previewCss: string }[] = [
  {
    id: 'dusk-dunes',
    label: '황혼의 사구',
    previewCss: 'linear-gradient(180deg, #162135 0%, #504358 48%, #2e252e 100%)'
  },
  {
    id: 'dawn-dunes',
    label: '아침녘 사구',
    previewCss: 'linear-gradient(180deg, #8aa7bf 0%, #dcd3c1 52%, #a2927d 100%)'
  },
  {
    id: 'archway',
    label: '기하 빛 회랑',
    previewCss: 'linear-gradient(155deg, #2d6eb5 0%, #c96444 55%, #732319 100%)'
  },
  {
    id: 'titanium-aurora',
    label: '티타늄 윤기',
    previewCss: 'linear-gradient(145deg, #0d1624 0%, #2b4a6f 52%, #7d96b0 100%)'
  }
];

interface DemoPhotoSpec {
  title: string;
  meta: string;
  palette: [string, string, string];
  style: 'dunes' | 'arch' | 'coast' | 'studio';
}

const DEMO_PHOTOS: DemoPhotoSpec[] = [
  {
    title: '사구 황혼 · 26mm ƒ/1.6',
    meta: '48MP 퓨전 메인 카메라 · 웹 시뮬레이션 갤러리 1/4',
    palette: ['#18263d', '#6e5868', '#c69e82'],
    style: 'dunes'
  },
  {
    title: '빛과 그림자 회랑 · 13mm ƒ/2.2',
    meta: '48MP 울트라 와이드 · 웹 시뮬레이션 갤러리 2/4',
    palette: ['#2e72be', '#df7d55', '#7f281b'],
    style: 'arch'
  },
  {
    title: '해안 안개 · 52mm 2x',
    meta: '광학 품질 2배 망원 · 웹 시뮬레이션 갤러리 3/4',
    palette: ['#1c3c4f', '#548495', '#cfd8d6'],
    style: 'coast'
  },
  {
    title: '티타늄 기하 · 접사 촬영',
    meta: '48MP 접사 · 웹 시뮬레이션 갤러리 4/4',
    palette: ['#131720', '#384b66', '#b8c3d0'],
    style: 'studio'
  }
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Draws the shared high-art procedural wallpaper (or user-uploaded custom image)
 * with aspect-fill cover crop so both Outer 5.4" and Inner 7.6" screens stay synced.
 */
function drawWallpaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  wallpaper: WallpaperId,
  customImage: HTMLImageElement | null
) {
  if (wallpaper === 'custom' && customImage && customImage.complete && customImage.naturalWidth > 0) {
    const imgAspect = customImage.naturalWidth / customImage.naturalHeight;
    const canvasAspect = w / h;
    let sx = 0,
      sy = 0,
      sw = customImage.naturalWidth,
      sh = customImage.naturalHeight;
    if (imgAspect > canvasAspect) {
      sw = customImage.naturalHeight * canvasAspect;
      sx = (customImage.naturalWidth - sw) * 0.5;
    } else {
      sh = customImage.naturalWidth / canvasAspect;
      sy = (customImage.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(customImage, sx, sy, sw, sh, 0, 0, w, h);
    return;
  }

  if (wallpaper === 'dusk-dunes' || wallpaper === 'dawn-dunes') {
    const isDusk = wallpaper === 'dusk-dunes';
    // Sky gradient matching Apple's Night Sky / Star White hero dunes aesthetic
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    if (isDusk) {
      sky.addColorStop(0, '#0f1829');
      sky.addColorStop(0.52, '#2d3147');
      sky.addColorStop(0.85, '#6b5563');
      sky.addColorStop(1, '#8c6f75');
    } else {
      sky.addColorStop(0, '#8baac2');
      sky.addColorStop(0.55, '#cad6db');
      sky.addColorStop(0.9, '#e7dfd0');
      sky.addColorStop(1, '#d7cbb9');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle starry sky for dusk
    if (isDusk) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197.3) % 1) * w;
        const sy = ((i * 89.7) % 1) * h * 0.36;
        const r = 1 + (i % 3) * 0.6;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Distant jagged mountain ridge
    ctx.beginPath();
    ctx.moveTo(0, h * 0.55);
    const peaks = [0.0, 0.14, 0.28, 0.42, 0.57, 0.71, 0.86, 1.0];
    const heights = [0.52, 0.44, 0.49, 0.42, 0.48, 0.43, 0.47, 0.53];
    peaks.forEach((px, i) => ctx.lineTo(px * w, heights[i] * h));
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const mtn = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.72);
    mtn.addColorStop(0, isDusk ? '#302c36' : '#7b7467');
    mtn.addColorStop(1, isDusk ? '#19171e' : '#4a4339');
    ctx.fillStyle = mtn;
    ctx.fill();

    // Sweeping foreground sand dune
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    ctx.bezierCurveTo(w * 0.28, h * 0.56, w * 0.62, h * 0.71, w, h * 0.66);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const dune = ctx.createLinearGradient(0, h * 0.58, w * 0.5, h);
    if (isDusk) {
      dune.addColorStop(0, '#5a4d54');
      dune.addColorStop(0.45, '#3b313a');
      dune.addColorStop(1, '#1d171e');
    } else {
      dune.addColorStop(0, '#d7cbb8');
      dune.addColorStop(0.5, '#b6a690');
      dune.addColorStop(1, '#8d7d69');
    }
    ctx.fillStyle = dune;
    ctx.fill();

    // Subtle wind-rippled sand contour lines
    ctx.strokeStyle = isDusk ? 'rgba(255,235,245,0.06)' : 'rgba(255,250,240,0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const yOff = h * (0.66 + i * 0.026);
      ctx.beginPath();
      ctx.moveTo(0, yOff);
      ctx.bezierCurveTo(w * 0.35, yOff - 16, w * 0.68, yOff + 22, w, yOff + 6);
      ctx.stroke();
    }
  } else if (wallpaper === 'archway') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#1f4f8a');
    bg.addColorStop(0.45, '#d4744c');
    bg.addColorStop(1, '#5c1d14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Architectural concentric warm arches
    for (let i = 5; i >= 0; i--) {
      const rx = w * (0.18 + i * 0.14);
      const ry = h * (0.24 + i * 0.14);
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.58, rx, ry, -0.18, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,204,162,0.16)' : 'rgba(130,36,24,0.22)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,232,205,0.22)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  } else {
    // titanium-aurora
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0a111d');
    bg.addColorStop(0.5, '#192c44');
    bg.addColorStop(1, '#0c1522');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const drawRibbon = (yBase: number, color: string, amp: number) => {
      const grad = ctx.createLinearGradient(0, yBase - amp, w, yBase + amp);
      grad.addColorStop(0, 'rgba(120,170,220,0)');
      grad.addColorStop(0.5, color);
      grad.addColorStop(1, 'rgba(180,210,245,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      ctx.bezierCurveTo(w * 0.3, yBase - amp, w * 0.7, yBase + amp, w, yBase - amp * 0.4);
      ctx.lineTo(w, yBase + amp * 0.9);
      ctx.bezierCurveTo(w * 0.65, yBase + amp * 1.4, w * 0.35, yBase - amp * 0.2, 0, yBase + amp * 0.7);
      ctx.closePath();
      ctx.fill();
    };
    drawRibbon(h * 0.38, 'rgba(104, 158, 214, 0.34)', h * 0.14);
    drawRibbon(h * 0.56, 'rgba(195, 214, 232, 0.25)', h * 0.12);
    drawRibbon(h * 0.72, 'rgba(72, 118, 172, 0.28)', h * 0.1);
  }
}

function drawPhotoArtwork(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  photo: DemoPhotoSpec
) {
  ctx.save();
  ctx.textAlign = 'left';
  drawRoundedRect(ctx, x, y, w, h, 24);
  ctx.clip();

  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, photo.palette[0]);
  grad.addColorStop(0.55, photo.palette[1]);
  grad.addColorStop(1, photo.palette[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  if (photo.style === 'dunes') {
    ctx.fillStyle = 'rgba(20,16,24,0.45)';
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.62);
    ctx.bezierCurveTo(x + w * 0.35, y + h * 0.48, x + w * 0.65, y + h * 0.75, x + w, y + h * 0.58);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (photo.style === 'arch') {
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(255,235,215,${0.32 - i * 0.06})`;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(x + w * 0.55, y + h * 0.65, w * (0.18 + i * 0.12), Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  } else if (photo.style === 'coast') {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x, y + h * 0.54, w, h * 0.06);
    ctx.fillStyle = 'rgba(15,32,42,0.52)';
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.72);
    ctx.lineTo(x + w * 0.42, y + h * 0.56);
    ctx.lineTo(x + w, y + h * 0.68);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(220,235,250,0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.46, Math.min(w, h) * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.46, Math.min(w, h) * 0.16, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bottom caption scrim
  const scrim = ctx.createLinearGradient(0, y + h * 0.62, 0, y + h);
  scrim.addColorStop(0, 'rgba(0,0,0,0)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.68)');
  ctx.fillStyle = scrim;
  ctx.fillRect(x, y + h * 0.62, w, h * 0.38);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 26px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(photo.title, x + 22, y + h - 46);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '400 18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(photo.meta, x + 22, y + h - 20);

  ctx.restore();
}

export class ScreenRenderer {
  private outerCanvas: HTMLCanvasElement;
  private outerCtx: CanvasRenderingContext2D;
  readonly outerTexture: THREE.CanvasTexture;

  private innerCanvas: HTMLCanvasElement;
  private innerCtx: CanvasRenderingContext2D;
  readonly innerTexture: THREE.CanvasTexture;

  private outerHitZones: ScreenHitZone[] = [];
  private innerHitZones: ScreenHitZone[] = [];

  private customImage: HTMLImageElement | null = null;
  private lastCustomUrl: string | null = null;
  private onImageLoaded?: () => void;

  // Demo switching threshold (web demo strategy, explicitly documented)
  static readonly FOLD_SWITCH_THRESHOLD_DEG = 22;

  constructor(onImageLoaded?: () => void) {
    this.onImageLoaded = onImageLoaded;

    this.outerCanvas = document.createElement('canvas');
    this.outerCanvas.width = 768;
    this.outerCanvas.height = 1120;
    this.outerCtx = this.outerCanvas.getContext('2d')!;
    this.outerTexture = new THREE.CanvasTexture(this.outerCanvas);
    this.outerTexture.colorSpace = THREE.SRGBColorSpace;
    this.outerTexture.anisotropy = 4;

    this.innerCanvas = document.createElement('canvas');
    this.innerCanvas.width = 1440;
    this.innerCanvas.height = 1024;
    this.innerCtx = this.innerCanvas.getContext('2d')!;
    this.innerTexture = new THREE.CanvasTexture(this.innerCanvas);
    this.innerTexture.colorSpace = THREE.SRGBColorSpace;
    this.innerTexture.anisotropy = 4;
  }

  setCustomWallpaperUrl(dataUrl: string | null): void {
    if (dataUrl === this.lastCustomUrl) return;
    this.lastCustomUrl = dataUrl;
    if (!dataUrl) {
      this.customImage = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      this.customImage = img;
      this.onImageLoaded?.();
    };
    img.src = dataUrl;
  }

  getActiveScreenState(foldAngleDeg: number, screenOn: boolean, dualPreview: boolean) {
    if (!screenOn) return { outerLit: false, innerLit: false };
    if (dualPreview) return { outerLit: true, innerLit: true };
    const isOpen = foldAngleDeg >= ScreenRenderer.FOLD_SWITCH_THRESHOLD_DEG;
    return { outerLit: !isOpen, innerLit: isOpen };
  }

  render(params: Omit<ScreenRenderParams, 'customImage'>): { outerLit: boolean; innerLit: boolean } {
    const fullParams: ScreenRenderParams = { ...params, customImage: this.customImage };
    const { outerLit, innerLit } = this.getActiveScreenState(
      params.foldAngleDeg,
      params.screenOn,
      params.dualScreenPreview
    );

    this.renderOuter(fullParams, outerLit);
    this.renderInner(fullParams, innerLit);

    this.outerTexture.needsUpdate = true;
    this.innerTexture.needsUpdate = true;
    return { outerLit, innerLit };
  }

  private pushZone(
    target: ScreenHitZone[],
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
    cw: number,
    ch: number,
    action: ScreenHitZone['action']
  ) {
    // Convert canvas top-down (x,y) into Three.js bottom-up UV (u,v)
    target.push({
      id,
      uMin: x / cw,
      uMax: (x + w) / cw,
      vMin: 1 - (y + h) / ch,
      vMax: 1 - y / ch,
      action
    });
  }

  private renderOuter(p: ScreenRenderParams, lit: boolean): void {
    const ctx = this.outerCtx;
    const w = this.outerCanvas.width;
    const h = this.outerCanvas.height;
    this.outerHitZones = [];

    if (!lit) {
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, w, h);
      // Subtle top-right punch hole lens outline even when screen is off
      this.drawOuterCameraCutout(ctx, w, h, false);
      return;
    }

    drawWallpaper(ctx, w, h, p.wallpaper, p.customImage);

    // Subtle top & bottom readability vignette
    const topScrim = ctx.createLinearGradient(0, 0, 0, h * 0.32);
    topScrim.addColorStop(0, 'rgba(8,12,20,0.34)');
    topScrim.addColorStop(1, 'rgba(8,12,20,0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, w, h * 0.32);

    if (p.screenMode === 'lock') {
      // Authentic iOS 27 Duo Lock Screen (matching pv_display.webp!)
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.textAlign = 'center';
      ctx.font = '500 30px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('12월 3일 목요일', w * 0.48, 128);

      // Tall condensed iOS 27 clock "09:41"
      ctx.save();
      ctx.translate(w * 0.48, 360);
      ctx.scale(0.84, 1.38);
      ctx.font = '300 218px -apple-system, "SF Pro Display", "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.84)';
      ctx.fillText('09:41', 0, 0);
      ctx.restore();

      // Corner circular iOS 27 status ring below punch hole
      this.drawStatusRing(ctx, w - 74, 185, 24);

      // Interactive Unlock Pill
      const btnW = 300;
      const btnH = 74;
      const btnX = (w - btnW) * 0.5;
      const btnY = h - 220;
      ctx.fillStyle = 'rgba(18, 22, 30, 0.56)';
      drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 37);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '600 28px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('화면을 가볍게 눌러 잠금 해제 · 시연', w * 0.5, btnY + 47);
      this.pushZone(this.outerHitZones, 'outer-unlock', 60, 140, w - 120, h - 220, w, h, 'unlock');

      // Right-stacked Flashlight & Camera shortcut circles (as in pv_display.webp!)
      this.drawGlassCircleIcon(ctx, w - 82, h - 245, 34, '☀');
      this.drawGlassCircleIcon(ctx, w - 82, h - 150, 34, '◎');
      this.pushZone(this.outerHitZones, 'outer-cam-btn', w - 125, h - 195, 86, 86, w, h, 'toggle-camera');
    } else if (p.screenMode === 'camera') {
      this.drawCameraDemoOverlay(ctx, w, h, false);
      this.pushZone(this.outerHitZones, 'outer-exit-cam', 36, h - 150, 220, 74, w, h, 'unlock');
    } else {
      // Unlocked Home / Interactive Photos Demo (Outer 5.4")
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 32px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('09:41', 42, 74);
      this.drawStatusRing(ctx, w - 74, 175, 22);

      // Photo gallery card
      const photo = DEMO_PHOTOS[p.activePhotoIndex % DEMO_PHOTOS.length];
      drawPhotoArtwork(ctx, 42, 130, w - 84, 520, photo);

      // Prev / Next buttons on card
      this.drawPillBtn(ctx, 52, 678, 176, 66, '‹ 이전');
      this.drawPillBtn(ctx, 246, 678, 176, 66, '다음 ›');
      this.drawPillBtn(ctx, 442, 678, 282, 66, '배경화면 전환');
      this.pushZone(this.outerHitZones, 'o-prev', 52, 678, 176, 66, w, h, 'photo-prev');
      this.pushZone(this.outerHitZones, 'o-next', 246, 678, 176, 66, w, h, 'photo-next');
      this.pushZone(this.outerHitZones, 'o-wall', 442, 678, 282, 66, w, h, 'cycle-wallpaper');

      // Expandable Demo Info Card
      const cardY = 772;
      const cardH = p.demoCardExpanded ? 210 : 126;
      ctx.fillStyle = 'rgba(18, 24, 34, 0.64)';
      drawRoundedRect(ctx, 42, cardY, w - 84, cardH, 28);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.font = '600 28px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(p.demoCardExpanded ? 'DUO 웹 시연 카드 · 펼쳐짐' : 'DUO 웹 시연 카드 · 탭하여 펼치기', 72, cardY + 54);
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '400 22px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('5.4" 외부 화면과 7.6" 내부 화면의 배경화면 및 사진첩 상태 동기화', 72, cardY + 94);
      if (p.demoCardExpanded) {
        ctx.fillText('· 오른쪽 3D 사이드 버튼을 누르면 화면 끄기 / 깨우기', 72, cardY + 138);
        ctx.fillText('· 22° 이상 펼치면 내부 화면으로 자동 이어짐(웹 시연 정책)', 72, cardY + 176);
      }
      this.pushZone(this.outerHitZones, 'o-card', 42, cardY, w - 84, cardH, w, h, 'toggle-card');

      // Quick lock pill bottom-left
      this.drawPillBtn(ctx, 42, h - 116, 172, 56, '잠금 시연');
      this.pushZone(this.outerHitZones, 'o-lock', 42, h - 116, 172, 56, w, h, 'lock');
    }

    // Bottom Home Indicator bar & clear Web Simulation label
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    drawRoundedRect(ctx, w * 0.34, h - 30, w * 0.32, 9, 5);
    ctx.fill();

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.font = '500 18px "SF Mono", "PingFang SC", sans-serif';
    ctx.fillText('웹 시뮬레이션 · Web Simulation', w - 42, h - 54);

    // Physical top-right punch hole camera (always drawn on top!)
    this.drawOuterCameraCutout(ctx, w, h, p.screenMode === 'camera');
  }

  private renderInner(p: ScreenRenderParams, lit: boolean): void {
    const ctx = this.innerCtx;
    const w = this.innerCanvas.width;
    const h = this.innerCanvas.height;
    this.innerHitZones = [];

    if (!lit) {
      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);
      return;
    }

    drawWallpaper(ctx, w, h, p.wallpaper, p.customImage);

    // Subtle soft vertical center light falloff cue (NOT a harsh crease — Apple nano-texture minimizes crease!)
    const centerGlow = ctx.createLinearGradient(w * 0.47, 0, w * 0.53, 0);
    centerGlow.addColorStop(0, 'rgba(0,0,0,0)');
    centerGlow.addColorStop(0.5, 'rgba(0,0,0,0.055)');
    centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(w * 0.47, 0, w * 0.06, h);

    if (p.screenMode === 'lock') {
      // Unfolded 7.6" Lock Screen (matching pv_design_hero.webp!)
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.textAlign = 'center';
      ctx.font = '500 32px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('12월 3일 목요일 · 7.6형 슈퍼 레티나 XDR 나노 텍스처 화면', w * 0.5, 118);

      ctx.save();
      ctx.translate(w * 0.5, 395);
      ctx.scale(0.92, 1.32);
      ctx.font = '300 236px -apple-system, "SF Pro Display", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.fillText('09:41', 0, 0);
      ctx.restore();

      this.drawStatusRing(ctx, w - 76, 98, 28);

      const btnW = 360;
      const btnH = 78;
      const btnX = (w - btnW) * 0.5;
      const btnY = h - 200;
      ctx.fillStyle = 'rgba(18, 22, 30, 0.58)';
      drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 39);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '600 28px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('내부 화면을 가볍게 눌러 잠금 해제 · 시연 데스크톱으로', w * 0.5, btnY + 49);
      this.pushZone(this.innerHitZones, 'inner-unlock', 80, 120, w - 160, h - 200, w, h, 'unlock');

      this.drawGlassCircleIcon(ctx, w - 84, h - 230, 34, '☀');
      this.drawGlassCircleIcon(ctx, w - 84, h - 140, 34, '◎');
      this.pushZone(this.innerHitZones, 'inner-cam-btn', w - 126, h - 182, 84, 84, w, h, 'toggle-camera');
    } else if (p.screenMode === 'camera') {
      this.drawCameraDemoOverlay(ctx, w, h, true);
      this.pushZone(this.innerHitZones, 'inner-exit-cam', 52, h - 140, 240, 74, w, h, 'unlock');
    } else {
      // Unlocked 7.6" Dual-Pane Home / Photos Demo (inspired by Apple's hero_endframe.jpg!)
      // Top-right status time & ring
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 28px -apple-system, "SF Pro Display", sans-serif';
      ctx.fillText('09:41', w - 48, 62);
      this.drawStatusRing(ctx, w - 84, 118, 26);

      // Left Pane: Large interactive Featured Photo Gallery (matching hero_endframe.jpg left widget!)
      const photo = DEMO_PHOTOS[p.activePhotoIndex % DEMO_PHOTOS.length];
      drawPhotoArtwork(ctx, 56, 72, 624, 748, photo);

      // Photo gallery switcher strip below left pane
      this.drawPillBtn(ctx, 56, 842, 186, 68, '‹ 이전');
      this.drawPillBtn(ctx, 258, 842, 186, 68, '다음 ›');
      this.drawPillBtn(ctx, 460, 842, 220, 68, '배경화면 전환');
      this.pushZone(this.innerHitZones, 'i-prev', 56, 842, 186, 68, w, h, 'photo-prev');
      this.pushZone(this.innerHitZones, 'i-next', 258, 842, 186, 68, w, h, 'photo-next');
      this.pushZone(this.innerHitZones, 'i-wall', 460, 842, 220, 68, w, h, 'cycle-wallpaper');

      // Right Pane: Two Apple-style Duo Widgets + Interactive Demo Card + Vertical Right Dock!
      // Widget 1: Weather / Studio Climate
      ctx.fillStyle = 'rgba(42, 96, 158, 0.78)';
      drawRoundedRect(ctx, 738, 96, 264, 248, 34);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '500 24px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('서울특별시', 768, 142);
      ctx.font = '300 78px -apple-system, "SF Pro Display", sans-serif';
      ctx.fillText('13°', 764, 232);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '400 22px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('부분적으로 흐림 · 최고 16°', 768, 294);

      // Widget 2: DUO Status / Specs Live Card (clickable toggle!)
      const expH = p.demoCardExpanded ? 420 : 248;
      ctx.fillStyle = 'rgba(20, 26, 36, 0.72)';
      drawRoundedRect(ctx, 1024, 96, 286, expH, 34);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#8cc4ff';
      ctx.font = '600 18px "SF Mono", Consolas, monospace';
      ctx.fillText('DUO//SIM CARD', 1052, 138);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 26px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(p.demoCardExpanded ? '상세 카드가 펼쳐졌습니다' : '탭하여 시연 카드 펼치기', 1052, 178);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = '400 20px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(`현재 접힘 각도: ${Math.round(p.foldAngleDeg)}°`, 1052, 224);
      ctx.fillText(`갤러리 진행: ${(p.activePhotoIndex % DEMO_PHOTOS.length) + 1} / ${DEMO_PHOTOS.length}`, 1052, 258);
      ctx.fillText('내부 화면: 7.6" 나노 텍스처 OLED', 1052, 292);
      if (p.demoCardExpanded) {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.fillText('외부 화면: 5.4" 세라믹 실드 패널 2', 1052, 336);
        ctx.fillText('듀얼 화면 배경화면: 실시간 동기화', 1052, 372);
        ctx.fillText('칩: A20 Pro · 2nm', 1052, 408);
        ctx.fillText('상태: 웹 Canvas 시뮬레이션', 1052, 444);
        ctx.fillStyle = '#8cc4ff';
        ctx.fillText('카드를 가볍게 누르면 접힙니다 ▲', 1052, 486);
      }
      this.pushZone(this.innerHitZones, 'i-card', 1024, 96, 286, expH, w, h, 'toggle-card');

      // Thumbnail strip on right-lower pane
      const thumbY = p.demoCardExpanded ? 548 : 390;
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = '600 22px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText('시뮬레이션 사진첩 썸네일 · 탭하여 사진 전환', 738, thumbY);

      for (let i = 0; i < DEMO_PHOTOS.length; i++) {
        const tx = 738 + (i % 2) * 286;
        const ty = thumbY + 24 + Math.floor(i / 2) * 144;
        const isActive = i === p.activePhotoIndex % DEMO_PHOTOS.length;
        const g = ctx.createLinearGradient(tx, ty, tx + 264, ty + 124);
        g.addColorStop(0, DEMO_PHOTOS[i].palette[0]);
        g.addColorStop(1, DEMO_PHOTOS[i].palette[2]);
        ctx.fillStyle = g;
        drawRoundedRect(ctx, tx, ty, 264, 124, 24);
        ctx.fill();
        if (isActive) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 20px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(DEMO_PHOTOS[i].title.split('·')[0], tx + 18, ty + 98);
      }
      this.pushZone(this.innerHitZones, 'i-thumbs', 738, thumbY + 20, 560, 280, w, h, 'photo-next');

      // Right-edge Vertical Dock (authentic iOS 27 iPhone Duo layout from hero_endframe.jpg!)
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      drawRoundedRect(ctx, w - 110, 310, 82, 360, 41);
      ctx.fill();
      const dockColors = ['#34c759', '#0a84ff', '#30d158', '#ff375f'];
      const dockIcons = ['☎', '◎', '✉', '♫'];
      dockColors.forEach((col, idx) => {
        const dy = 332 + idx * 84;
        ctx.fillStyle = col;
        drawRoundedRect(ctx, w - 96, dy, 54, 54, 16);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = '600 26px sans-serif';
        ctx.fillText(dockIcons[idx], w - 69, dy + 36);
      });

      // Bottom-right quick actions
      this.drawPillBtn(ctx, 738, 842, 220, 68, '카메라 미리보기');
      this.drawPillBtn(ctx, 978, 842, 220, 68, '잠금 시연');
      this.pushZone(this.innerHitZones, 'i-cam', 738, 842, 220, 68, w, h, 'toggle-camera');
      this.pushZone(this.innerHitZones, 'i-lock', 978, 842, 220, 68, w, h, 'lock');
    }

    // Subtle under-display FaceTime camera pixel-matrix hint at authentic right-half position
    // (+25.58 mm right of center out of 157.70 mm width => u ≈ 0.662, y ≈ 10.55 mm from top => 0.068)
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.beginPath();
    ctx.arc(w * 0.662, h * 0.068, 14, 0, Math.PI * 2);
    ctx.fill();

    // Clear Web Simulation disclosure badge
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.font = '500 20px "SF Mono", "PingFang SC", sans-serif';
    ctx.fillText('웹 시뮬레이션 인터페이스 · Web Simulation (실제 iOS 아님)', w - 52, h - 38);

    // Home indicator
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    drawRoundedRect(ctx, w * 0.4, h - 22, w * 0.2, 8, 4);
    ctx.fill();
  }

  private drawCameraDemoOverlay(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    isInner: boolean
  ) {
    // Dark viewfinder frame
    ctx.fillStyle = 'rgba(8,10,14,0.45)';
    ctx.fillRect(0, 0, w, h);

    // Subtle rule-of-thirds grid
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo((w * i) / 3, 80);
      ctx.lineTo((w * i) / 3, h - 140);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(40, (h * i) / 3);
      ctx.lineTo(w - 40, (h * i) / 3);
      ctx.stroke();
    }

    // Focus reticle
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.5 - 64, h * 0.45 - 64, 128, 128);

    // Duo Dual-Screen Preview badge
    ctx.fillStyle = 'rgba(18, 22, 28, 0.72)';
    drawRoundedRect(ctx, w * 0.5 - 190, 62, 380, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#ffd60a';
    ctx.textAlign = 'center';
    ctx.font = '600 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(isInner ? 'DUO 듀얼 화면 촬영 시연 · 48MP' : '외부 화면 셀카 미리보기 · 웹 시뮬레이션', w * 0.5, 98);

    // Shutter ring
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w * 0.5, h - 110, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w * 0.5, h - 110, 34, 0, Math.PI * 2);
    ctx.fill();

    this.drawPillBtn(ctx, 44, h - 142, 210, 66, '‹ 데스크톱으로 돌아가기');
  }

  private drawOuterCameraCutout(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    cameraActive: boolean
  ) {
    // Authentic top-right circular punch hole (from CAD Sheet 1: ~86% across active width, ~7% down)
    const cx = w * 0.875;
    const cy = h * 0.068;
    const r = 27;

    if (cameraActive) {
      // iOS 27 vertical Dynamic Island pill expanding slightly downward around outer punch hole
      ctx.fillStyle = '#050608';
      drawRoundedRect(ctx, cx - r - 3, cy - r - 3, (r + 3) * 2, r * 3.1, r + 3);
      ctx.fill();
      ctx.fillStyle = '#30d158';
      ctx.beginPath();
      ctx.arc(cx, cy + r + 18, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#040507';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle deep blue optical reflection inside punch hole
    ctx.fillStyle = '#142033';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(140,185,245,0.45)';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawStatusRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.85, Math.PI * 0.15);
    ctx.stroke();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.2, Math.PI * 1.1);
    ctx.stroke();
    ctx.restore();
  }

  private drawGlassCircleIcon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    symbol: string
  ) {
    ctx.fillStyle = 'rgba(20, 24, 32, 0.45)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '600 28px sans-serif';
    ctx.fillText(symbol, cx, cy + 10);
  }

  private drawPillBtn(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string
  ) {
    ctx.fillStyle = 'rgba(20, 25, 34, 0.66)';
    drawRoundedRect(ctx, x, y, w, h, h * 0.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.26)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '600 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(label, x + w * 0.5, y + h * 0.62);
  }

  hitTest(surface: 'outer' | 'inner', u: number, v: number): ScreenHitZone['action'] | null {
    const zones = surface === 'outer' ? this.outerHitZones : this.innerHitZones;
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i];
      if (u >= z.uMin && u <= z.uMax && v >= z.vMin && v <= z.vMax) {
        return z.action;
      }
    }
    return null;
  }

  static getPhotoCount(): number {
    return DEMO_PHOTOS.length;
  }

  dispose(): void {
    this.outerTexture.dispose();
    this.innerTexture.dispose();
  }
}
