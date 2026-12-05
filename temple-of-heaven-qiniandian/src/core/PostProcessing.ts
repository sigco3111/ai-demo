import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Manages the post-processing pipeline with Ground Truth Ambient Occlusion (GTAOPass)
 * and ACES Filmic OutputPass, with safe fallback to direct WebGL rendering if unavailable.
 */
export class PostProcessingPipeline {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;

  private composer: EffectComposer | null = null;
  private gtaoPass: GTAOPass | null = null;
  private aoEnabled = true;

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera
  ) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.initComposer();
  }

  private initComposer(): void {
    try {
      const size = new THREE.Vector2();
      this.renderer.getSize(size);
      const width = Math.max(1, Math.floor(size.x));
      const height = Math.max(1, Math.floor(size.y));

      const composer = new EffectComposer(this.renderer);
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(width, height);

      const renderPass = new RenderPass(this.scene, this.camera);
      composer.addPass(renderPass);

      const gtaoPass = new GTAOPass(this.scene, this.camera, width, height);
      gtaoPass.output = GTAOPass.OUTPUT.Default;
      gtaoPass.blendIntensity = 0.72;
      gtaoPass.updateGtaoMaterial({
        radius: 1.45,
        distanceExponent: 1.5,
        thickness: 1.6,
        scale: 1.1,
        samples: 12,
        distanceFallOff: 1.0,
        screenSpaceRadius: false,
      });
      gtaoPass.updatePdMaterial({
        lumaPhi: 10,
        depthPhi: 2,
        normalPhi: 3,
        radius: 4,
        radiusExponent: 1,
        rings: 2,
        samples: 12,
      });
      composer.addPass(gtaoPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);

      this.composer = composer;
      this.gtaoPass = gtaoPass;
    } catch (err) {
      console.warn('GTAO post-processing unavailable; falling back to direct rendering.', err);
      this.composer = null;
      this.gtaoPass = null;
      this.aoEnabled = false;
    }
  }

  public isAOAvailable(): boolean {
    return this.gtaoPass !== null;
  }

  public isAOEnabled(): boolean {
    return this.aoEnabled && this.gtaoPass !== null;
  }

  public setAOEnabled(enabled: boolean): void {
    this.aoEnabled = enabled;
    if (this.gtaoPass) {
      this.gtaoPass.enabled = enabled;
    }
  }

  public resize(width: number, height: number): void {
    if (!this.composer) return;
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.composer.setSize(w, h);
  }

  public render(): void {
    if (this.composer && this.aoEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  public dispose(): void {
    this.gtaoPass?.dispose();
    this.composer?.dispose();
  }
}
