import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_PRESETS } from '../builders/dimensions';
import { setupSkyAndLighting, SkyAndLightingRig } from './LightingAndSky';
import { PostProcessingPipeline } from './PostProcessing';

interface CameraTransition {
  active: boolean;
  elapsed: number;
  duration: number;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
}

/**
 * Core WebGL Scene, ACES Filmic Renderer, OrbitControls, Camera Tweens, and Post-Processing.
 */
export class SceneManager {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly controls: OrbitControls;
  public readonly postProcessing: PostProcessingPipeline;

  private readonly container: HTMLElement;
  private readonly skyRig: SkyAndLightingRig;
  private readonly resizeObserver: ResizeObserver;

  private cameraTransition: CameraTransition | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 460);
    this.camera.position.set(...CAMERA_PRESETS.assembled.position);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // OrbitControls with smooth damping and graceful default slow auto-orbit
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...CAMERA_PRESETS.assembled.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.9;
    this.controls.panSpeed = 0.65;
    this.controls.minDistance = 16;
    this.controls.maxDistance = 150;
    this.controls.minPolarAngle = 0.14;
    this.controls.maxPolarAngle = Math.PI * 0.482; // Prevent camera clipping below plaza ground
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.48;
    this.controls.update();

    // Cancel camera tween immediately if user manually drags/zooms
    this.controls.addEventListener('start', () => {
      this.cameraTransition = null;
    });

    this.skyRig = setupSkyAndLighting(this.scene, this.renderer);
    this.postProcessing = new PostProcessingPipeline(this.renderer, this.scene, this.camera);

    // Responsive container resize handling
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.postProcessing.resize(width, height);
  };

  public setAutoRotate(enabled: boolean): void {
    this.controls.autoRotate = enabled;
  }

  public isAutoRotateEnabled(): boolean {
    return this.controls.autoRotate;
  }

  /**
   * Smoothly transitions camera & orbit target to a preset framing (cancelled on manual user input).
   */
  public transitionCameraTo(
    position: [number, number, number],
    target: [number, number, number],
    duration = 1.15
  ): void {
    this.cameraTransition = {
      active: true,
      elapsed: 0,
      duration,
      fromPos: this.camera.position.clone(),
      toPos: new THREE.Vector3(...position),
      fromTarget: this.controls.target.clone(),
      toTarget: new THREE.Vector3(...target),
    };
  }

  /**
   * Gently adjusts target height and distance along current azimuth when exploding/reassembling
   * so the entire monument stays majestically framed without snapping user's chosen azimuth!
   */
  public frameForExplodeState(exploded: boolean): void {
    const targetY = exploded ? CAMERA_PRESETS.exploded.target[1] : CAMERA_PRESETS.assembled.target[1];
    const desiredDist = exploded ? 94 : 62;

    const currentOffset = this.camera.position.clone().sub(this.controls.target);
    const horizontalDir = new THREE.Vector3(currentOffset.x, 0, currentOffset.z);
    if (horizontalDir.lengthSq() < 0.001) {
      horizontalDir.set(32, 0, 54);
    }
    horizontalDir.normalize();

    const desiredElevation = exploded ? 0.22 : 0.24;
    const toTarget = new THREE.Vector3(0, targetY, 0);
    const toPos = new THREE.Vector3(
      horizontalDir.x * desiredDist * Math.cos(desiredElevation),
      targetY + desiredDist * Math.sin(desiredElevation) * 0.55,
      horizontalDir.z * desiredDist * Math.cos(desiredElevation)
    );
    // Keep camera safely above ground
    toPos.y = Math.max(9, toPos.y);

    this.transitionCameraTo(
      [toPos.x, toPos.y, toPos.z],
      [toTarget.x, toTarget.y, toTarget.z],
      1.45
    );
  }

  public update(deltaSeconds: number, elapsedSeconds: number): void {
    if (this.cameraTransition?.active) {
      this.cameraTransition.elapsed += deltaSeconds;
      const t = Math.min(1, this.cameraTransition.elapsed / this.cameraTransition.duration);
      // Smooth cubic ease-in-out
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.camera.position.lerpVectors(
        this.cameraTransition.fromPos,
        this.cameraTransition.toPos,
        eased
      );
      this.controls.target.lerpVectors(
        this.cameraTransition.fromTarget,
        this.cameraTransition.toTarget,
        eased
      );
      if (t >= 1) {
        this.cameraTransition = null;
      }
    }

    this.controls.update();
    this.skyRig.update(elapsedSeconds);
  }

  public render(): void {
    this.postProcessing.render();
  }

  public dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.skyRig.dispose();
    this.postProcessing.dispose();
    this.renderer.dispose();
  }
}
