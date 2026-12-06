import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_PRESETS, CameraPreset, PART_CATALOG } from '../config/specs';
import { MaterialLibrary } from '../materials/materialLibrary';
import { createStudioRig, StudioRig } from '../materials/studioEnv';
import { IPhoneDuoAssembly } from '../model/phoneAssembly';
import { ScreenHitZone, ScreenRenderer } from '../screen/screenRenderer';
import { StateStore } from '../state/store';
import { AnimationController } from '../animation/controller';

export interface ViewportCallbacks {
  onScreenAction: (action: ScreenHitZone['action']) => void;
  onSideButtonPress: () => void;
  onWebGLError: (message: string) => void;
}

interface LabelItem {
  partId: string;
  el: HTMLButtonElement;
  line: SVGLineElement;
  dot: SVGCircleElement;
}

export class ViewportController {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private studioRig!: StudioRig;
  readonly mats!: MaterialLibrary;
  readonly assembly!: IPhoneDuoAssembly;
  readonly screenRenderer!: ScreenRenderer;
  readonly animator: AnimationController;

  private rafId = 0;
  private lastTime = 0;
  private disposed = false;

  // Camera smooth orbital transition state (cancelled immediately when user drags!)
  private camAnimActive = false;
  private camTargetPos = new THREE.Vector3();
  private camTargetLook = new THREE.Vector3();
  private camSphericalCur = new THREE.Spherical();
  private camSphericalEnd = new THREE.Spherical();
  private lastExplodeForFraming = 0;
  private lastFramingScale = 1;

  // Click-vs-drag detection (strict 5px movement threshold)
  private pointerDownPos = new THREE.Vector2();
  private pointerIsDown = false;
  private pointerDragged = false;
  private activePointerId: number | null = null;
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();

  // HTML 3D-projected Part Labels & SVG Leader Lines
  private labelLayer: HTMLDivElement;
  private leaderSvg: SVGSVGElement;
  private labelItems: LabelItem[] = [];
  private tmpVec = new THREE.Vector3();
  private tmpCamDir = new THREE.Vector3();
  private tmpToAnchor = new THREE.Vector3();

  private lastScreenSignature = '';
  private screenDirty = true;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    private readonly stageEl: HTMLElement,
    private readonly store: StateStore,
    private readonly callbacks: ViewportCallbacks
  ) {
    this.animator = new AnimationController(store);

    // Create HTML label & leader line overlay layers inside stage
    this.leaderSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.leaderSvg.setAttribute('class', 'part-leader-svg');
    this.labelLayer = document.createElement('div');
    this.labelLayer.className = 'part-labels-layer';

    if (!this.initWebGL()) {
      return;
    }

    this.stageEl.appendChild(this.leaderSvg);
    this.stageEl.appendChild(this.labelLayer);
    this.initLabels();
    this.bindEvents();
    this.bindStore();

    // Initial screen paint & framing
    this.updateScreenTextures(true);
    this.applyCameraPreset('hero', true);

    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  private initWebGL(): boolean {
    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.className = 'duo-canvas';
      renderer.domElement.style.touchAction = 'none';
      this.stageEl.appendChild(renderer.domElement);
      this.renderer = renderer;
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      this.callbacks.onWebGLError(`현재 브라우저나 환경에서 WebGL 3D 렌더링 컨텍스트를 초기화할 수 없습니다(${detail}). 하드웨어 가속이 켜져 있는지 확인하거나 WebGL을 지원하는 최신 브라우저로 바꿔 보세요.`);
      return false;
    }

    this.scene = new THREE.Scene();
    const rect = this.stageEl.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.2, 180);
    this.camera.position.set(13.5, 6.2, 23.5);
    this.renderer.setSize(w, h, false);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.enablePan = false;
    this.controls.minDistance = 10.5;
    this.controls.maxDistance = 76.0;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.85;
    this.controls.maxPolarAngle = Math.PI * 0.94;
    this.controls.minPolarAngle = Math.PI * 0.06;

    const initial = this.store.get();
    this.studioRig = createStudioRig(this.scene, this.renderer, initial.lighting);
    (this as { mats: MaterialLibrary }).mats = new MaterialLibrary(initial.finish);
    (this as { screenRenderer: ScreenRenderer }).screenRenderer = new ScreenRenderer(() => {
      this.screenDirty = true;
    });
    this.mats.outerScreenBase.map = this.screenRenderer.outerTexture;
    this.mats.outerScreenBase.emissiveMap = this.screenRenderer.outerTexture;
    this.mats.innerScreenBase.map = this.screenRenderer.innerTexture;
    this.mats.innerScreenBase.emissiveMap = this.screenRenderer.innerTexture;

    (this as { assembly: IPhoneDuoAssembly }).assembly = new IPhoneDuoAssembly(this.mats);
    this.scene.add(this.assembly.rootGroup);
    this.assembly.applyPose(initial.currentFoldAngle, initial.currentExplode);
    return true;
  }

  private initLabels(): void {
    // Key teardown labels (concise high-signal internal & structural parts)
    const labelPartIds = [
      'inner-display',
      'outer-display',
      'back-glass',
      'hinge-assembly',
      'rear-camera',
      'under-display-camera',
      'outer-front-camera',
      'logic-board',
      'battery-1',
      'battery-2',
      'io-usbc',
      'taptic-engine',
      'speakers',
      'interposer-flex'
    ];

    for (const partId of labelPartIds) {
      const meta = PART_CATALOG.find((p) => p.id === partId);
      if (!meta) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-label-chip';
      btn.dataset.partId = partId;
      btn.innerHTML = `<span class="part-label-dot"></span><span class="part-label-text">${meta.nameZh.replace(/（.*?）/g, '')}</span>`;
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectPart(partId);
      });
      this.labelLayer.appendChild(btn);

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'part-leader-line');
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('class', 'part-leader-anchor');
      dot.setAttribute('r', '3.2');
      this.leaderSvg.appendChild(line);
      this.leaderSvg.appendChild(dot);

      this.labelItems.push({ partId, el: btn, line, dot });
    }
  }

  private bindStore(): void {
    this.store.subscribe((state, changed) => {
      if (changed.has('finish')) {
        this.mats.applyFinish(state.finish);
      }
      if (changed.has('lighting')) {
        this.studioRig.updatePreset(state.lighting);
      }
      if (changed.has('selectedPartId')) {
        if (state.selectedPartId) {
          const objs = this.assembly.getPartObjects(state.selectedPartId);
          this.mats.setHighlight(objs);
        } else {
          this.mats.clearHighlight();
        }
        this.labelItems.forEach((item) => {
          item.el.classList.toggle('is-selected', item.partId === state.selectedPartId);
        });
      }
      if (changed.has('customWallpaperDataUrl')) {
        this.screenRenderer.setCustomWallpaperUrl(state.customWallpaperDataUrl);
        this.screenDirty = true;
      }
      if (
        changed.has('screenOn') ||
        changed.has('screenMode') ||
        changed.has('wallpaper') ||
        changed.has('activePhotoIndex') ||
        changed.has('demoCardExpanded') ||
        changed.has('screenBrightness') ||
        changed.has('dualScreenPreview')
      ) {
        this.screenDirty = true;
      }
      if (changed.has('autoFoldDemo') && state.autoFoldDemo) {
        this.animator.resetAutoClock(state.currentFoldAngle);
      }
    });
  }

  private bindEvents(): void {
    if (!this.renderer) return;
    const canvas = this.renderer.domElement;

    // Stop camera auto-transition & auto-turntable the instant user starts dragging/zooming!
    this.controls.addEventListener('start', () => {
      this.camAnimActive = false;
      if (this.store.get().autoTurntable) {
        this.store.update({ autoTurntable: false });
      }
    });

    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerCancel);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.stageEl);
    window.addEventListener('orientationchange', this.handleResize);
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.activePointerId !== null && this.activePointerId !== e.pointerId) {
      // Multi-touch (pinch zoom) — disable click selection
      this.pointerDragged = true;
      return;
    }
    this.activePointerId = e.pointerId;
    this.pointerIsDown = true;
    this.pointerDragged = false;
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.pointerIsDown || e.pointerId !== this.activePointerId) return;
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 5) {
      this.pointerDragged = true;
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.activePointerId) return;
    const wasClick = this.pointerIsDown && !this.pointerDragged && e.button === 0;
    this.pointerIsDown = false;
    this.activePointerId = null;

    if (wasClick) {
      this.handleCanvasClick(e.clientX, e.clientY);
    }
  };

  private onPointerCancel = (): void => {
    this.pointerIsDown = false;
    this.pointerDragged = true;
    this.activePointerId = null;
  };

  private handleCanvasClick(clientX: number, clientY: number): void {
    if (!this.renderer) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.assembly.rootGroup.children, true);

    if (hits.length === 0) {
      this.selectPart(null);
      return;
    }

    const firstHit = hits[0];
    const obj = firstHit.object;
    const st = this.store.get();

    // 1. Clicking the physical 3D Side Button (Touch ID) toggles Screen Sleep / Wake!
    if (obj.userData.isSideButton) {
      this.callbacks.onSideButtonPress();
      return;
    }

    // 2. Clicking an active lit 3D screen when NOT exploded triggers interactive simulated iOS UI!
    if (
      st.currentExplode < 0.06 &&
      st.screenOn &&
      (obj.userData.screenSurface === 'outer' || obj.userData.screenSurface === 'inner') &&
      firstHit.uv
    ) {
      const surface = obj.userData.screenSurface as 'outer' | 'inner';
      const active = this.screenRenderer.getActiveScreenState(
        st.currentFoldAngle,
        st.screenOn,
        st.dualScreenPreview
      );
      const isLit = surface === 'outer' ? active.outerLit : active.innerLit;
      if (isLit) {
        const action = this.screenRenderer.hitTest(surface, firstHit.uv.x, firstHit.uv.y);
        if (action) {
          this.callbacks.onScreenAction(action);
          return;
        }
      }
    }

    // 3. Otherwise select the clicked hardware component for inspection & restrained highlight
    let cur: THREE.Object3D | null = obj;
    while (cur && !cur.userData.partId) {
      cur = cur.parent;
    }
    const partId = cur?.userData.partId as string | undefined;
    if (partId) {
      this.selectPart(partId === st.selectedPartId ? null : partId);
    }
  }

  selectPart(partId: string | null): void {
    this.store.update({ selectedPartId: partId });
  }

  applyCameraPreset(presetId: string, immediate = false): void {
    const preset: CameraPreset =
      CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];

    // If preset specifies fold or explode pose, enforce coordination rules through store!
    if (preset.requiredExplode !== undefined) {
      this.store.requestExplode(preset.requiredExplode);
    }
    if (preset.requiredFold !== undefined) {
      this.store.requestFoldAngle(preset.requiredFold);
    }

    const scaleDist = this.getViewportFramingScale();
    this.lastFramingScale = scaleDist;
    const targetExplode = this.store.get().targetExplode;
    const explodeBoost = 1 + targetExplode * 0.34;

    this.camTargetPos
      .set(...preset.position)
      .multiplyScalar(scaleDist * explodeBoost);
    this.camTargetLook.set(...preset.target);

    if (immediate) {
      this.camera.position.copy(this.camTargetPos);
      this.controls.target.copy(this.camTargetLook);
      this.controls.update();
      this.camAnimActive = false;
    } else {
      this.camAnimActive = true;
    }
    this.store.update({ activeCameraPreset: preset.id });
  }

  resetView(): void {
    this.applyCameraPreset('hero', false);
  }

  /**
   * Smoothly orbits to a 3/4 oblique teardown inspection angle so ALL depth layers
   * (Inner Display, Hinge, Logic Board + VC, Dual Steel Batteries, Cameras, Back Glass)
   * are clearly visible without hiding behind flat panels.
   */
  focusExplodedView(): void {
    const scaleDist = this.getViewportFramingScale();
    // Choose rear-oblique 3/4 angle showcasing batteries, A20 Pro board, VC, cameras & MagSafe
    this.camTargetPos.set(22.5, 9.0, -25.5).multiplyScalar(scaleDist);
    this.camTargetLook.set(0, 0, -1.2);
    this.camAnimActive = true;
  }

  /**
   * Computes a responsive framing distance multiplier from viewport aspect ratio so the entire
   * phone (closed, unfolded, or exploded) stays cleanly inside the visible viewport on portrait
   * mobile (390×844), compact desktop (1366×768), and wide desktop (1440×900) without clipping.
   */
  private getViewportFramingScale(): number {
    const rect = this.stageEl.getBoundingClientRect();
    const aspect = Math.max(0.4, rect.width / Math.max(1, rect.height));
    if (aspect < 1.0) {
      // Exact horizontal FOV compensation for portrait mobile screens (e.g. 390x844 -> ~2.12x)
      return Math.min(2.35, 1.02 / aspect);
    }
    if (aspect < 1.25) return 1.18;
    if (aspect < 1.42) return 1.06;
    return 1.0;
  }

  private handleResize = (): void => {
    if (!this.renderer || this.disposed) return;
    const rect = this.stageEl.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // Automatically re-scale camera distance when aspect ratio shifts significantly (e.g. desktop <-> mobile)
    const nextScale = this.getViewportFramingScale();
    if (Math.abs(nextScale - this.lastFramingScale) > 0.04) {
      const ratio = nextScale / Math.max(0.5, this.lastFramingScale);
      const offset = this.camera.position.clone().sub(this.controls.target);
      const newLen = Math.max(this.controls.minDistance, Math.min(this.controls.maxDistance, offset.length() * ratio));
      offset.setLength(newLen);
      this.camera.position.copy(this.controls.target).add(offset);
      this.controls.update();
      this.lastFramingScale = nextScale;
    }
  };

  private updateScreenTextures(force = false): void {
    const st = this.store.get();
    const foldBucket = Math.round(st.currentFoldAngle);
    const active = this.screenRenderer.getActiveScreenState(
      st.currentFoldAngle,
      st.screenOn,
      st.dualScreenPreview
    );
    const sig = `${st.screenOn}|${st.screenMode}|${st.wallpaper}|${st.activePhotoIndex}|${st.demoCardExpanded}|${active.outerLit}|${active.innerLit}|${
      st.screenMode === 'home' ? foldBucket : 'static'
    }`;

    if (force || this.screenDirty || sig !== this.lastScreenSignature) {
      this.screenRenderer.setCustomWallpaperUrl(st.customWallpaperDataUrl);
      const res = this.screenRenderer.render({
        screenOn: st.screenOn,
        screenMode: st.screenMode,
        wallpaper: st.wallpaper,
        activePhotoIndex: st.activePhotoIndex,
        demoCardExpanded: st.demoCardExpanded,
        brightness: st.screenBrightness,
        foldAngleDeg: st.currentFoldAngle,
        dualScreenPreview: st.dualScreenPreview
      });
      this.mats.outerScreenBase.emissiveIntensity = res.outerLit ? st.screenBrightness * 0.96 : 0;
      this.mats.innerScreenBase.emissiveIntensity = res.innerLit ? st.screenBrightness * 0.92 : 0;
      this.lastScreenSignature = sig;
      this.screenDirty = false;
    } else {
      // Keep brightness slider instant even without full canvas repaint
      this.mats.outerScreenBase.emissiveIntensity = active.outerLit ? st.screenBrightness * 0.96 : 0;
      this.mats.innerScreenBase.emissiveIntensity = active.innerLit ? st.screenBrightness * 0.92 : 0;
    }
  }

  /**
   * Projects 3D part anchors into screen space during exploded view, hides labels behind the camera,
   * and applies iterative 2D vertical de-overlap so labels stay readable and clean.
   */
  private updateLabels(): void {
    const st = this.store.get();
    const show = st.showLabels && st.currentExplode > 0.16;

    if (!show) {
      if (this.labelLayer.style.display !== 'none') {
        this.labelLayer.style.display = 'none';
        this.leaderSvg.style.display = 'none';
      }
      return;
    }

    this.labelLayer.style.display = 'block';
    this.leaderSvg.style.display = 'block';

    const rect = this.stageEl.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const isCompact = w < 640;

    this.camera.getWorldDirection(this.tmpCamDir);

    interface Projected {
      item: LabelItem;
      ax: number;
      ay: number;
      lx: number;
      ly: number;
      side: -1 | 1;
      depth: number;
    }

    const visible: Projected[] = [];
    for (const item of this.labelItems) {
      const worldPos = this.assembly.getLabelAnchorWorldPosition(item.partId, this.tmpVec);
      if (!worldPos) {
        item.el.style.display = 'none';
        item.line.style.display = 'none';
        item.dot.style.display = 'none';
        continue;
      }

      // Hide anchors behind the camera
      this.tmpToAnchor.subVectors(worldPos, this.camera.position);
      if (this.tmpToAnchor.dot(this.tmpCamDir) <= 0.2) {
        item.el.style.display = 'none';
        item.line.style.display = 'none';
        item.dot.style.display = 'none';
        continue;
      }

      const proj = worldPos.clone().project(this.camera);
      if (proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05) {
        item.el.style.display = 'none';
        item.line.style.display = 'none';
        item.dot.style.display = 'none';
        continue;
      }

      const ax = (proj.x * 0.5 + 0.5) * w;
      const ay = (-proj.y * 0.5 + 0.5) * h;

      // Skip anchors deeply occluded behind solid layers unless directly selected
      if (item.partId !== st.selectedPartId) {
        this.raycaster.set(
          this.camera.position,
          this.tmpToAnchor.clone().normalize()
        );
        const anchorDist = this.camera.position.distanceTo(worldPos);
        const occHits = this.raycaster.intersectObjects(this.assembly.rootGroup.children, true);
        if (occHits.length > 0 && occHits[0].distance < anchorDist - 1.35) {
          // Check if the occluding mesh belongs to a DIFFERENT part (e.g. front display hiding battery)
          let ocObj: THREE.Object3D | null = occHits[0].object;
          while (ocObj && !ocObj.userData.partId) ocObj = ocObj.parent;
          if (ocObj?.userData.partId && ocObj.userData.partId !== item.partId) {
            item.el.style.display = 'none';
            item.line.style.display = 'none';
            item.dot.style.display = 'none';
            continue;
          }
        }
      }

      const side: -1 | 1 = ax < w * 0.5 ? -1 : 1;
      // Dock exploded callout chips cleanly toward the left/right blueprint margins
      // so labels NEVER obscure camera lenses, screens, or internal components!
      const marginX = isCompact ? 76 : 112;
      const lx =
        side < 0
          ? Math.max(marginX, Math.min(ax - (isCompact ? 38 : 68), w * 0.19))
          : Math.min(w - marginX, Math.max(ax + (isCompact ? 38 : 68), w * 0.81));
      const ly = Math.max(106, Math.min(h - 96, ay));
      visible.push({ item, ax, ay, lx, ly, side, depth: proj.z });
    }

    // On narrow mobile screens, cap simultaneous labels to top 6 + selected part to avoid clutter
    let displayList = visible;
    if (isCompact && visible.length > 6) {
      const selId = st.selectedPartId;
      displayList = visible
        .sort((a, b) => {
          if (a.item.partId === selId) return -1;
          if (b.item.partId === selId) return 1;
          return a.depth - b.depth;
        })
        .slice(0, 6);
      const keepSet = new Set(displayList.map((d) => d.item.partId));
      for (const v of visible) {
        if (!keepSet.has(v.item.partId)) {
          v.item.el.style.display = 'none';
          v.item.line.style.display = 'none';
          v.item.dot.style.display = 'none';
        }
      }
    }

    // Simple 2D vertical de-overlap separately on left and right margin columns
    const minSepY = isCompact ? 28 : 34;
    for (const side of [-1, 1] as const) {
      const col = displayList.filter((d) => d.side === side).sort((a, b) => a.ly - b.ly);
      for (let pass = 0; pass < 6; pass++) {
        for (let i = 1; i < col.length; i++) {
          const gap = col[i].ly - col[i - 1].ly;
          if (gap < minSepY) {
            const push = (minSepY - gap) * 0.55;
            col[i - 1].ly = Math.max(104, col[i - 1].ly - push);
            col[i].ly = Math.min(h - 94, col[i].ly + push);
          }
        }
      }
    }

    for (const d of displayList) {
      d.item.el.style.display = 'inline-flex';
      d.item.el.style.transform = `translate3d(${d.lx.toFixed(1)}px, ${d.ly.toFixed(1)}px, 0) translate(-50%, -50%)`;
      d.item.line.style.display = 'block';
      d.item.line.setAttribute('x1', d.ax.toFixed(1));
      d.item.line.setAttribute('y1', d.ay.toFixed(1));
      d.item.line.setAttribute('x2', d.lx.toFixed(1));
      d.item.line.setAttribute('y2', d.ly.toFixed(1));
      d.item.dot.style.display = 'block';
      d.item.dot.setAttribute('cx', d.ax.toFixed(1));
      d.item.dot.setAttribute('cy', d.ay.toFixed(1));
    }
  }

  private tick = (now: number): void => {
    if (this.disposed || !this.renderer) return;
    this.rafId = requestAnimationFrame(this.tick);

    const dt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const clampedDt = Math.max(0, Math.min(0.05, dt));

    // 1. Advance coordinated fold / explode kinematics
    this.animator.step(clampedDt);
    const st = this.store.get();

    // 2. Apply deterministic pose to 3D hierarchy
    this.assembly.applyPose(st.currentFoldAngle, st.currentExplode);

    // 3. Gentle camera distance adaptation when exploding so all layers stay in frame!
    const exDelta = st.currentExplode - this.lastExplodeForFraming;
    if (Math.abs(exDelta) > 0.0005 && !this.camAnimActive) {
      const dist = this.camera.position.distanceTo(this.controls.target);
      const desiredMin = (22.5 + st.currentExplode * 8.5) * this.getViewportFramingScale();
      if (st.currentExplode > this.lastExplodeForFraming && dist < desiredMin) {
        const dir = this.camera.position.clone().sub(this.controls.target).normalize();
        this.camera.position.copy(this.controls.target).addScaledVector(dir, Math.min(42, dist + exDelta * 11));
      }
      this.lastExplodeForFraming = st.currentExplode;
    }

    // 4. Optional turntable rotation (paused automatically on user drag!)
    if (st.autoTurntable && !this.camAnimActive) {
      const offset = this.camera.position.clone().sub(this.controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), clampedDt * 0.34);
      this.camera.position.copy(this.controls.target).add(offset);
    }

    // 5. Smooth SPHERICAL ORBITAL camera preset transition (orbits cleanly AROUND phone, never clips through!)
    if (this.camAnimActive) {
      const k = 1 - Math.exp(-7.2 * clampedDt);
      this.controls.target.lerp(this.camTargetLook, k);

      const curOffset = this.camera.position.clone().sub(this.controls.target);
      const endOffset = this.camTargetPos.clone().sub(this.camTargetLook);
      this.camSphericalCur.setFromVector3(curOffset);
      this.camSphericalEnd.setFromVector3(endOffset);

      // Shortest angular path around azimuth theta
      let dTheta = this.camSphericalEnd.theta - this.camSphericalCur.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;

      this.camSphericalCur.radius += (this.camSphericalEnd.radius - this.camSphericalCur.radius) * k;
      this.camSphericalCur.phi += (this.camSphericalEnd.phi - this.camSphericalCur.phi) * k;
      this.camSphericalCur.theta += dTheta * k;

      curOffset.setFromSpherical(this.camSphericalCur);
      this.camera.position.copy(this.controls.target).add(curOffset);

      if (
        this.camera.position.distanceTo(this.camTargetPos) < 0.05 &&
        this.controls.target.distanceTo(this.camTargetLook) < 0.05
      ) {
        this.camera.position.copy(this.camTargetPos);
        this.controls.target.copy(this.camTargetLook);
        this.camAnimActive = false;
      }
    }

    this.controls.update();

    // 6. Refresh screen CanvasTextures if needed
    this.updateScreenTextures();

    // 7. Render Three.js scene
    this.renderer.render(this.scene, this.camera);

    // 8. Sync 3D-projected HTML labels & leader lines
    this.updateLabels();
  };

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('orientationchange', this.handleResize);
    if (this.renderer) {
      const c = this.renderer.domElement;
      c.removeEventListener('pointerdown', this.onPointerDown);
      c.removeEventListener('pointermove', this.onPointerMove);
      c.removeEventListener('pointerup', this.onPointerUp);
      c.removeEventListener('pointercancel', this.onPointerCancel);
      this.controls.dispose();
      this.studioRig.dispose();
      this.assembly.dispose();
      this.mats.dispose();
      this.screenRenderer.dispose();
      this.renderer.dispose();
      c.remove();
    }
    this.labelLayer.remove();
    this.leaderSvg.remove();
  }
}
