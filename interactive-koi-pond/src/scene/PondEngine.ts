import * as THREE from 'three';
import type { KoiVariety, PondBounds, PondCallbacks } from '../types';
import { WaterSimulation } from '../sim/WaterSimulation';
import { KoiSystem } from '../koi/KoiSystem';
import { PondEnvironment } from './PondEnvironment';
import { WeatherAndSplash } from './WeatherAndSplash';

/**
 * Main Three.js + WebGL 2-pass refraction Koi Pond Engine.
 *  - Pass 1 (Underwater RT): pond bed + caustics + submerged stones + animated koi shadows +
 *    submerged 3D koi + underwater motes + rising plunge bubbles.
 *  - Pass 2 (Main Screen): refracted displaced water surface + airborne plunging koi +
 *    splash plumes & droplets + falling rain + whirlpool swirl handle + drag drop target.
 */
export class PondEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly camera: THREE.PerspectiveCamera;

  private readonly underwaterScene = new THREE.Scene();
  private readonly surfaceScene = new THREE.Scene();
  private underwaterRT: THREE.WebGLRenderTarget;

  private readonly waterSim: WaterSimulation;
  private readonly environment: PondEnvironment;
  private readonly koiSystem: KoiSystem;
  private readonly weather: WeatherAndSplash;
  private readonly callbacks: PondCallbacks;

  private readonly sunDir = new THREE.Vector3(0.72, 0.58, -0.44).normalize();
  private readonly bounds: PondBounds = {
    halfWidth: 11,
    halfDepth: 6.5,
    floorY: -3.4,
    waterY: 0,
  };

  // Raycasting & pointer interaction state
  private readonly raycaster = new THREE.Raycaster();
  private readonly waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly ndc = new THREE.Vector2();
  private readonly hitPoint = new THREE.Vector3();

  private activePointerId: number | null = null;
  private isDraggingWhirlpool = false;
  private lastWaterPos: THREE.Vector3 | null = null;
  private lastPointerTime = 0;
  private rippleSoundCooldown = 0;

  private rafId = 0;
  private lastFrameTime = 0;
  private elapsed = 0;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, callbacks: PondCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.5, 80);
    this.updateCameraAndBounds(window.innerWidth, window.innerHeight);

    // Offscreen underwater render target (with MSAA on WebGL2 for crisp refracted koi edges!)
    this.underwaterRT = this.createUnderwaterRT(window.innerWidth, window.innerHeight);

    this.waterSim = new WaterSimulation(
      this.renderer,
      this.bounds.halfWidth * 1.08,
      this.bounds.halfDepth * 1.08,
    );

    this.environment = new PondEnvironment(
      this.waterSim,
      this.underwaterRT.texture,
      this.bounds.halfWidth * 1.08,
      this.bounds.halfDepth * 1.08,
      this.bounds.floorY,
      this.sunDir,
    );

    this.weather = new WeatherAndSplash(this.callbacks);

    this.koiSystem = new KoiSystem(
      this.waterSim,
      this.bounds.floorY,
      this.sunDir,
      this.callbacks,
      (sx, sz, intensity) => {
        this.waterSim.triggerPlungeSplash(sx, sz, intensity);
        this.weather.triggerSplash(sx, sz, intensity);
        this.callbacks.onSplash?.(intensity, sx, sz);
      },
      (bx, by, bz) => {
        this.environment.spawnBubble(bx, by, bz);
      },
    );

    // Assemble Pass 1 (Underwater scene)
    this.underwaterScene.background = new THREE.Color('#145a63');
    this.underwaterScene.add(this.environment.floorMesh);
    this.underwaterScene.add(this.environment.stonesMesh);
    this.underwaterScene.add(this.koiSystem.shadowGroup);
    this.underwaterScene.add(this.koiSystem.underwaterGroup);
    this.underwaterScene.add(this.environment.motesPoints);
    this.underwaterScene.add(this.environment.bubblesMesh);

    // Assemble Pass 2 (Water surface + Above-water effects)
    this.surfaceScene.add(this.environment.waterMesh);
    this.surfaceScene.add(this.koiSystem.aboveWaterGroup);
    this.surfaceScene.add(this.weather.group);

    this.seedInitialSchool();
    this.bindEvents();

    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private createUnderwaterRT(width: number, height: number): THREE.WebGLRenderTarget {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Slightly capped internal resolution keeps mobile GPU fill-rate blazing at 60fps
    const rtW = Math.max(1, Math.floor(width * dpr));
    const rtH = Math.max(1, Math.floor(height * dpr));
    return new THREE.WebGLRenderTarget(rtW, rtH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      samples: 4,
    });
  }

  private updateCameraAndBounds(width: number, height: number): void {
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);
    const aspect = safeW / safeH;

    this.renderer.setSize(safeW, safeH, false);
    this.camera.aspect = aspect;

    // Gracefully adapt camera elevation on narrow portrait mobile screens so koi still have generous room
    const portraitBoost = aspect < 1.0 ? Math.min(1.44, Math.pow(1.0 / aspect, 0.44)) : 1.0;
    const camY = 17.6 * portraitBoost;
    // Pure serene top-down gaze with ultra-subtle 1.2° perspective tilt for 3D plunge depth
    this.camera.position.set(0, camY, 0.36);
    this.camera.lookAt(0, -0.45, 0);
    this.camera.updateProjectionMatrix();

    // Compute exact visible half-width & half-depth at water plane (y = 0)
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfD = Math.tan(vFovRad * 0.5) * camY;
    const halfW = halfD * aspect;

    this.bounds.halfWidth = halfW;
    this.bounds.halfDepth = halfD;
  }

  private seedInitialSchool(): void {
    // Open with a harmonious, instantly captivating sanctuary school of 6 koi across all 4 varieties
    const starters: KoiVariety[] = [
      'kohaku',
      'kohaku',
      'showa',
      'golden-ogon',
      'golden-ogon',
      'platinum',
    ];
    for (const v of starters) {
      this.koiSystem.spawnAmbientKoi(v, this.bounds);
    }
  }

  // -------------------------------------------------------------------------
  // PUBLIC INTERACTIVE API (called by UI controls & drag-and-drop)
  // -------------------------------------------------------------------------

  public spawnKoiAtRandom(variety: KoiVariety): void {
    const { x, z } = this.koiSystem.pickOpenDropSpot(this.bounds);
    this.koiSystem.dropKoi(variety, x, z);
  }

  public spawnKoiAtClientPoint(
    variety: KoiVariety,
    clientX: number,
    clientY: number,
    headingHint?: number,
  ): boolean {
    const pt = this.clientToWaterPoint(clientX, clientY);
    if (!pt) return false;
    const clampedX = THREE.MathUtils.clamp(
      pt.x,
      -this.bounds.halfWidth + 0.75,
      this.bounds.halfWidth - 0.75,
    );
    const clampedZ = THREE.MathUtils.clamp(
      pt.z,
      -this.bounds.halfDepth + 0.75,
      this.bounds.halfDepth - 0.75,
    );
    return this.koiSystem.dropKoi(variety, clampedX, clampedZ, headingHint);
  }

  public updateDragTargetPreview(
    visible: boolean,
    clientX = 0,
    clientY = 0,
    accentHex = '#80f2dc',
  ): void {
    if (!visible) {
      this.weather.setDropTarget(false);
      return;
    }
    const pt = this.clientToWaterPoint(clientX, clientY);
    if (pt) {
      const clampedX = THREE.MathUtils.clamp(
        pt.x,
        -this.bounds.halfWidth + 0.6,
        this.bounds.halfWidth - 0.6,
      );
      const clampedZ = THREE.MathUtils.clamp(
        pt.z,
        -this.bounds.halfDepth + 0.6,
        this.bounds.halfDepth - 0.6,
      );
      this.weather.setDropTarget(true, clampedX, clampedZ, accentHex);
    }
  }

  public toggleRain(): boolean {
    const next = !this.weather.isRainActive();
    this.weather.setRainActive(next);
    return next;
  }

  public setRain(active: boolean): void {
    this.weather.setRainActive(active);
  }

  public toggleWhirlpool(): boolean {
    const next = !this.waterSim.whirlpool.active;
    if (next) {
      // Gently center whirlpool inside current visible bounds when turned on
      const curX = THREE.MathUtils.clamp(
        this.waterSim.whirlpool.x,
        -this.bounds.halfWidth * 0.55,
        this.bounds.halfWidth * 0.55,
      );
      const curZ = THREE.MathUtils.clamp(
        this.waterSim.whirlpool.z,
        -this.bounds.halfDepth * 0.45,
        this.bounds.halfDepth * 0.45,
      );
      this.waterSim.whirlpool.x = curX;
      this.waterSim.whirlpool.z = curZ;
    }
    this.waterSim.setWhirlpoolActive(next);
    return next;
  }

  public setWhirlpool(active: boolean): void {
    this.waterSim.setWhirlpoolActive(active);
  }

  public triggerCalm(): void {
    this.weather.setRainActive(false);
    this.waterSim.triggerCalm();
    this.koiSystem.calmFish();
  }

  public clearPond(): void {
    this.koiSystem.clearPond();
  }

  public getFishCount(): number {
    return this.koiSystem.activeCount;
  }

  public getRainIntensity(): number {
    return this.weather.rainIntensity;
  }

  public getWhirlpoolStrength(): number {
    return this.waterSim.whirlpool.strength;
  }

  // -------------------------------------------------------------------------
  // POINTER / TOUCH WATER INTERACTION & MOVABLE WHIRLPOOL
  // -------------------------------------------------------------------------

  public clientToWaterPoint(clientX: number, clientY: number): THREE.Vector3 | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.waterPlane, this.hitPoint);
    return hit ? this.hitPoint.clone() : null;
  }

  private isOverWhirlpoolHandle(worldPt: THREE.Vector3): boolean {
    if (!this.waterSim.whirlpool.active || this.waterSim.whirlpool.strength < 0.15) return false;
    const dist = Math.hypot(
      worldPt.x - this.waterSim.whirlpool.x,
      worldPt.z - this.waterSim.whirlpool.z,
    );
    return dist <= 1.35;
  }

  private readonly handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.updateCameraAndBounds(w, h);

    this.underwaterRT.dispose();
    this.underwaterRT = this.createUnderwaterRT(w, h);

    this.waterSim.resize(this.bounds.halfWidth * 1.08, this.bounds.halfDepth * 1.08);
    this.environment.resize(
      this.bounds.halfWidth * 1.08,
      this.bounds.halfDepth * 1.08,
      this.waterSim,
      this.underwaterRT.texture,
    );
    this.koiSystem.syncWaterResources(this.waterSim);

    // Keep active whirlpool comfortably inside resized pond
    this.waterSim.moveWhirlpool(this.waterSim.whirlpool.x, this.waterSim.whirlpool.z);
  };

  private readonly handlePointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pt = this.clientToWaterPoint(e.clientX, e.clientY);
    if (!pt) return;

    this.activePointerId = e.pointerId;
    this.canvas.setPointerCapture(e.pointerId);
    this.lastPointerTime = performance.now();

    if (this.isOverWhirlpoolHandle(pt)) {
      this.isDraggingWhirlpool = true;
      this.weather.setWhirlpoolInteraction(true, true);
      this.canvas.style.cursor = 'grabbing';
      this.waterSim.moveWhirlpool(pt.x, pt.z);
      this.lastWaterPos = pt;
      return;
    }

    // Immediate tactile water touch depression & musical droplet chime
    this.isDraggingWhirlpool = false;
    this.lastWaterPos = pt;
    this.waterSim.disturb(pt.x, pt.z, 0.44, -0.26, 0.14);
    this.koiSystem.notifySurfaceTouch(pt.x, pt.z, 1.4);
    this.callbacks.onWaterRipple?.(0.7, true);
    this.rippleSoundCooldown = 0.16;
  };

  private readonly handlePointerMove = (e: PointerEvent): void => {
    const pt = this.clientToWaterPoint(e.clientX, e.clientY);
    if (!pt) return;

    // Hover feedback over movable whirlpool handle
    if (this.activePointerId === null) {
      const overWhirl = this.isOverWhirlpoolHandle(pt);
      this.weather.setWhirlpoolInteraction(overWhirl, false);
      this.canvas.style.cursor = overWhirl ? 'grab' : 'default';
      return;
    }

    if (e.pointerId !== this.activePointerId) return;

    if (this.isDraggingWhirlpool) {
      this.waterSim.moveWhirlpool(pt.x, pt.z);
      this.lastWaterPos = pt;
      return;
    }

    const now = performance.now();
    const dt = Math.max(0.004, (now - this.lastPointerTime) / 1000);
    this.lastPointerTime = now;

    if (this.lastWaterPos) {
      const dist = Math.hypot(pt.x - this.lastWaterPos.x, pt.z - this.lastWaterPos.z);
      if (dist > 0.025) {
        const speed = dist / dt;
        const amp = -THREE.MathUtils.clamp(0.11 + speed * 0.015, 0.11, 0.34);
        const radius = THREE.MathUtils.clamp(0.32 + speed * 0.012, 0.32, 0.56);
        this.waterSim.disturbSegment(
          this.lastWaterPos.x,
          this.lastWaterPos.z,
          pt.x,
          pt.z,
          radius,
          amp,
          THREE.MathUtils.clamp(speed * 0.018, 0.03, 0.22),
        );
        this.koiSystem.notifySurfaceTouch(pt.x, pt.z, speed);

        if (this.rippleSoundCooldown <= 0 && dist > 0.16) {
          this.callbacks.onWaterRipple?.(THREE.MathUtils.clamp(speed / 14, 0.2, 0.9), true);
          this.rippleSoundCooldown = 0.14 + Math.random() * 0.08;
        }
        this.lastWaterPos = pt;
      }
    } else {
      this.lastWaterPos = pt;
    }
  };

  private readonly handlePointerUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.activePointerId) return;
    this.activePointerId = null;
    this.lastWaterPos = null;
    if (this.isDraggingWhirlpool) {
      this.isDraggingWhirlpool = false;
      this.weather.setWhirlpoolInteraction(false, false);
      this.canvas.style.cursor = 'default';
    }
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private readonly loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    // Clamp dt cleanly so tab-switching never causes explosive physics jumps
    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    if (document.hidden) return;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    this.elapsed += dt;

    if (this.rippleSoundCooldown > 0) {
      this.rippleSoundCooldown -= dt;
    }

    // Step simulation systems
    this.waterSim.update(dt);
    this.weather.update(dt, this.elapsed, this.bounds, this.waterSim);
    this.koiSystem.update(
      dt,
      this.elapsed,
      this.bounds,
      this.waterSim,
      this.weather.rainIntensity,
    );
    this.environment.update(dt, this.elapsed, this.waterSim, this.weather.rainIntensity);

    // PASS 1: Render complete underwater world into refraction RenderTarget
    this.renderer.setRenderTarget(this.underwaterRT);
    this.renderer.clear();
    this.renderer.render(this.underwaterScene, this.camera);

    // PASS 2: Render displaced refracting water surface + above-water plunges, splashes & rain
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.surfaceScene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);

    this.waterSim.dispose();
    this.environment.dispose();
    this.koiSystem.dispose();
    this.weather.dispose();
    this.underwaterRT.dispose();
    this.renderer.dispose();
  }
}
