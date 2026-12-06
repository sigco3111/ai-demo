import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { TiangongAssembly } from '../models/tiangongAssembly';
import type { ModuleGroupId } from '../models/types';
import { createSceneEnvironment, type LightingMode, type SceneEnvironment } from './environment';

export type CameraPresetId =
  | 'hero'
  | 'top'
  | 'tianhe'
  | 'wentian'
  | 'mengtian'
  | 'spacecraft';

interface CameraTween {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endTarget: THREE.Vector3;
  elapsed: number;
  duration: number;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [42, 26, -48], target: [0, -1, 4] },
  top: { pos: [0, 74, 8], target: [0, 0, 5] },
  tianhe: { pos: [17, 10, 22], target: [0, 0.5, 8.5] },
  wentian: { pos: [26, 13, -24], target: [12, 0.5, 0] },
  mengtian: { pos: [-26, 13, -24], target: [-12, 0.5, 0] },
  spacecraft: { pos: [22, -6, -18], target: [0, -5, 4] }
};

export interface SceneControllerCallbacks {
  onSelectPart: (partId: string | null) => void;
  onHoverPart: (partId: string | null, clientX: number, clientY: number) => void;
}

export class SceneController {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly controls: OrbitControls;
  public readonly environment: SceneEnvironment;

  private readonly canvas: HTMLCanvasElement;
  private readonly calloutLayer: HTMLElement;
  private readonly assembly: TiangongAssembly;
  private readonly callbacks: SceneControllerCallbacks;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private isPointerDown = false;

  private solarTrackingEnabled = true;
  private calloutsEnabled = false;
  private activeTween: CameraTween | null = null;

  private calloutNodes = new Map<string, HTMLButtonElement>();
  private hudRefs: {
    topbar: HTMLElement | null;
    sidebar: HTMLElement | null;
    inspector: HTMLElement | null;
    explodeDock: HTMLElement | null;
    isolationBanner: HTMLElement | null;
  };
  private clock = new THREE.Clock();
  private animFrameId = 0;

  constructor(
    canvas: HTMLCanvasElement,
    calloutLayer: HTMLElement,
    assembly: TiangongAssembly,
    callbacks: SceneControllerCallbacks
  ) {
    this.canvas = canvas;
    this.calloutLayer = calloutLayer;
    this.assembly = assembly;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.add(this.assembly.root);

    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.15,
      1200
    );
    this.camera.position.set(...CAMERA_PRESETS.hero.pos);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.environment = createSceneEnvironment(this.scene, this.renderer);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.068;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 155;
    this.controls.target.set(...CAMERA_PRESETS.hero.target);
    this.controls.update();

    this.hudRefs = {
      topbar: document.querySelector<HTMLElement>('.hud-topbar'),
      sidebar: document.getElementById('outliner-panel'),
      inspector: document.getElementById('inspector-panel'),
      explodeDock: document.querySelector<HTMLElement>('.hud-explode-dock'),
      isolationBanner: document.getElementById('isolation-banner')
    };

    this.initCalloutPins();
    this.bindEvents();
    this.animate();
  }

  private initCalloutPins(): void {
    this.calloutLayer.innerHTML = '';
    for (const part of this.assembly.parts) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'callout-pin callout-hidden';
      btn.textContent = part.meta.shortLabel;
      btn.dataset.partId = part.id;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onSelectPart(part.id);
        this.focusOnPart(part.id);
      });
      this.calloutLayer.appendChild(btn);
      this.calloutNodes.set(part.id, btn);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointerleave', this.handlePointerLeave);
  }

  private handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.isPointerDown = true;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    // User taking manual control cancels active camera tween
    this.activeTween = null;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.isPointerDown) return;
    const hitId = this.pickPartAt(e.clientX, e.clientY);
    this.assembly.setHoveredPart(hitId);
    this.canvas.style.cursor = hitId ? 'pointer' : 'grab';
    this.callbacks.onHoverPart(hitId, e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) < 6 && e.button === 0) {
      const hitId = this.pickPartAt(e.clientX, e.clientY);
      this.callbacks.onSelectPart(hitId);
    }
  };

  private handlePointerLeave = (): void => {
    this.isPointerDown = false;
    this.assembly.setHoveredPart(null);
    this.callbacks.onHoverPart(null, 0, 0);
  };

  private pickPartAt(clientX: number, clientY: number): string | null {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const visibleGroups = this.assembly.parts
      .filter((p) => p.group.visible)
      .map((p) => p.group);

    const hits = this.raycaster.intersectObjects(visibleGroups, true);
    for (const hit of hits) {
      const partId = hit.object.userData.partId as string | undefined;
      if (partId) return partId;
    }
    return null;
  }

  public setLightingMode(mode: LightingMode): void {
    this.environment.setMode(mode);
  }

  public setSolarTrackingEnabled(enabled: boolean): void {
    this.solarTrackingEnabled = enabled;
  }

  public setCalloutsEnabled(enabled: boolean): void {
    this.calloutsEnabled = enabled;
    this.calloutLayer.classList.toggle('visible', enabled);
    if (!enabled) {
      for (const node of this.calloutNodes.values()) {
        node.classList.add('callout-hidden');
      }
    } else {
      this.updateCallouts();
    }
  }

  public setSelectedPartHighlight(partId: string | null): void {
    this.assembly.setSelectedPart(partId);
    for (const [id, node] of this.calloutNodes) {
      node.classList.toggle('selected', id === partId);
    }
  }

  public applyCameraPreset(presetId: CameraPresetId): void {
    const preset = CAMERA_PRESETS[presetId];
    this.tweenCameraTo(
      new THREE.Vector3(...preset.pos),
      new THREE.Vector3(...preset.target),
      0.85
    );
  }

  public focusOnPart(partId: string): void {
    const sphere = this.assembly.getPartBoundingSphere(partId);
    if (!sphere) return;
    this.focusOnSphere(sphere, 1.45, 6.2);
  }

  public focusOnModule(moduleId: ModuleGroupId): void {
    const sphere = this.assembly.getModuleBoundingSphere(moduleId);
    if (!sphere) return;
    this.focusOnSphere(sphere, 1.55, 12.0);
  }

  private focusOnSphere(
    sphere: THREE.Sphere,
    distanceFactor: number,
    minDist: number
  ): void {
    const currentDir = this.camera.position
      .clone()
      .sub(this.controls.target)
      .normalize();
    if (currentDir.lengthSq() < 0.01) {
      currentDir.set(0.6, 0.45, -0.65).normalize();
    }

    const radius = Math.max(2.2, sphere.radius);
    const fovRad = (this.camera.fov * Math.PI) / 180;
    const dist = Math.min(
      95,
      Math.max(minDist, (radius / Math.sin(fovRad * 0.5)) * distanceFactor)
    );
    const endPos = sphere.center.clone().addScaledVector(currentDir, dist);

    this.tweenCameraTo(endPos, sphere.center.clone(), 0.78);
  }

  private tweenCameraTo(
    endPos: THREE.Vector3,
    endTarget: THREE.Vector3,
    duration = 0.8
  ): void {
    this.activeTween = {
      startPos: this.camera.position.clone(),
      endPos,
      startTarget: this.controls.target.clone(),
      endTarget,
      elapsed: 0,
      duration
    };
  }

  private computeCalloutSafeArea(width: number, height: number): {
    left: number;
    right: number;
    top: number;
    bottom: number;
    dockRect: { left: number; right: number; top: number } | null;
  } {
    const pad = 12;
    let left = pad;
    let right = width - pad;
    let top = pad;
    const bottom = height - pad;

    const { topbar, sidebar, inspector, explodeDock, isolationBanner } = this.hudRefs;

    if (topbar) {
      const r = topbar.getBoundingClientRect();
      if (r.height > 0) top = Math.max(top, r.bottom + pad);
    }

    if (isolationBanner && !isolationBanner.classList.contains('hidden')) {
      const r = isolationBanner.getBoundingClientRect();
      if (r.height > 0) top = Math.max(top, r.bottom + pad);
    }

    if (sidebar && !sidebar.classList.contains('collapsed')) {
      const r = sidebar.getBoundingClientRect();
      if (r.width > 0 && r.right > 0) {
        left = Math.max(left, r.right + pad);
      }
    }

    if (inspector && !inspector.classList.contains('hidden')) {
      const r = inspector.getBoundingClientRect();
      if (r.width > 0 && r.left < width) {
        right = Math.min(right, r.left - pad);
      }
    }

    let dockRect: { left: number; right: number; top: number } | null = null;
    if (explodeDock) {
      const r = explodeDock.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        dockRect = {
          left: r.left - pad,
          right: r.right + pad,
          top: r.top - pad
        };
      }
    }

    return { left, right, top, bottom, dockRect };
  }

  private updateCallouts(): void {
    if (!this.calloutsEnabled) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const safe = this.computeCalloutSafeArea(width, height);
    const temp = new THREE.Vector3();

    for (const part of this.assembly.parts) {
      const node = this.calloutNodes.get(part.id);
      if (!node) continue;

      if (!part.group.visible) {
        node.classList.add('callout-hidden');
        continue;
      }

      const worldPos = this.assembly.getPartLabelWorldPosition(part.id);
      if (!worldPos) {
        node.classList.add('callout-hidden');
        continue;
      }

      temp.copy(worldPos).project(this.camera);
      const inFront = temp.z >= -1 && temp.z <= 1;
      const sx = (temp.x * 0.5 + 0.5) * width;
      const sy = (-temp.y * 0.5 + 0.5) * height;

      // Measure actual rendered pill box so no edge of the callout ever slips under sidebars or HUD docks
      const halfW = (node.offsetWidth || 96) * 0.5;
      const halfH = (node.offsetHeight || 24) * 0.5;

      const clearOfSides = sx - halfW >= safe.left && sx + halfW <= safe.right;
      const clearOfTopBottom = sy - halfH >= safe.top && sy + halfH <= safe.bottom;
      const overlapsDock =
        safe.dockRect !== null &&
        sx + halfW > safe.dockRect.left &&
        sx - halfW < safe.dockRect.right &&
        sy + halfH > safe.dockRect.top;

      if (!inFront || !clearOfSides || !clearOfTopBottom || overlapsDock) {
        node.classList.add('callout-hidden');
        continue;
      }

      node.classList.remove('callout-hidden');
      node.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  private animate = (): void => {
    this.animFrameId = requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.activeTween) {
      this.activeTween.elapsed += delta;
      const raw = Math.min(1, this.activeTween.elapsed / this.activeTween.duration);
      const ease = 1 - Math.pow(1 - raw, 3);
      this.camera.position.lerpVectors(
        this.activeTween.startPos,
        this.activeTween.endPos,
        ease
      );
      this.controls.target.lerpVectors(
        this.activeTween.startTarget,
        this.activeTween.endTarget,
        ease
      );
      if (raw >= 1) {
        this.activeTween = null;
      }
    }

    this.assembly.updateSolarTracking(elapsed, this.solarTrackingEnabled);
    this.environment.update(delta);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.updateCallouts();
  };

  public dispose(): void {
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.controls.dispose();
    this.environment.dispose();
    this.renderer.dispose();
  }
}
