import { ExplodeController } from '../animation/ExplodeController';
import { CAMERA_PRESETS } from '../builders/dimensions';
import { SceneManager } from '../core/SceneManager';

/**
 * Connects responsive DOM controls to the 3D SceneManager and ExplodeController.
 */
export class UIController {
  private readonly btnExplode: HTMLButtonElement;
  private readonly btnExplodeLabel: HTMLElement;
  private readonly btnOrbit: HTMLButtonElement;
  private readonly btnReset: HTMLButtonElement;
  private readonly btnAO: HTMLButtonElement;
  private readonly slider: HTMLInputElement;
  private readonly percentLabel: HTMLElement;
  private readonly layerLegend: HTMLElement;

  private readonly sceneManager: SceneManager;
  private readonly explodeController: ExplodeController;
  private isScrubbing = false;

  constructor(sceneManager: SceneManager, explodeController: ExplodeController) {
    this.sceneManager = sceneManager;
    this.explodeController = explodeController;

    this.btnExplode = document.getElementById('btn-explode') as HTMLButtonElement;
    this.btnExplodeLabel = document.getElementById('btn-explode-label') as HTMLElement;
    this.btnOrbit = document.getElementById('btn-orbit') as HTMLButtonElement;
    this.btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
    this.btnAO = document.getElementById('btn-ao') as HTMLButtonElement;
    this.slider = document.getElementById('explode-slider') as HTMLInputElement;
    this.percentLabel = document.getElementById('explode-percent') as HTMLElement;
    this.layerLegend = document.getElementById('layer-legend') as HTMLElement;

    this.bindEvents();
    this.syncInitialState();
  }

  private bindEvents(): void {
    this.btnExplode.addEventListener('click', () => {
      const nextExploded = this.explodeController.toggle();
      this.sceneManager.frameForExplodeState(nextExploded);
    });

    this.btnOrbit.addEventListener('click', () => {
      const nextOrbit = !this.sceneManager.isAutoRotateEnabled();
      this.sceneManager.setAutoRotate(nextOrbit);
      this.btnOrbit.classList.toggle('is-active', nextOrbit);
      this.btnOrbit.setAttribute('aria-pressed', String(nextOrbit));
    });

    this.btnReset.addEventListener('click', () => {
      const preset = this.explodeController.isExplodedTarget()
        ? CAMERA_PRESETS.exploded
        : CAMERA_PRESETS.assembled;
      this.sceneManager.transitionCameraTo(preset.position, preset.target, 1.05);
    });

    this.btnAO.addEventListener('click', () => {
      const nextAO = !this.sceneManager.postProcessing.isAOEnabled();
      this.sceneManager.postProcessing.setAOEnabled(nextAO);
      this.btnAO.classList.toggle('is-active', nextAO);
      this.btnAO.setAttribute('aria-pressed', String(nextAO));
    });

    this.slider.addEventListener('pointerdown', () => {
      this.isScrubbing = true;
    });
    window.addEventListener('pointerup', () => {
      this.isScrubbing = false;
    });

    this.slider.addEventListener('input', () => {
      const val = Number(this.slider.value) / 100;
      this.explodeController.scrubTo(val);
    });

    // Spacebar toggles Explode / Reassemble cleanly
    window.addEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.code !== 'Space') return;
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'BUTTON' || tag === 'TEXTAREA') return;
    event.preventDefault();
    const nextExploded = this.explodeController.toggle();
    this.sceneManager.frameForExplodeState(nextExploded);
  };

  private syncInitialState(): void {
    const aoAvailable = this.sceneManager.postProcessing.isAOAvailable();
    const aoEnabled = this.sceneManager.postProcessing.isAOEnabled();
    this.btnAO.disabled = !aoAvailable;
    this.btnAO.classList.toggle('is-active', aoEnabled);
    this.btnAO.setAttribute('aria-pressed', String(aoEnabled));

    const autoOrbit = this.sceneManager.isAutoRotateEnabled();
    this.btnOrbit.classList.toggle('is-active', autoOrbit);
    this.btnOrbit.setAttribute('aria-pressed', String(autoOrbit));

    this.syncExplodeUI(0, false);
  }

  public syncExplodeUI(progress: number, isExplodedTarget: boolean): void {
    const pct = Math.round(progress * 100);
    if (!this.isScrubbing) {
      this.slider.value = String(progress * 100);
    }
    this.percentLabel.textContent = `${pct}%`;

    const showReassemble = isExplodedTarget || progress >= 0.5;
    this.btnExplodeLabel.textContent = showReassemble ? '合拢重组' : '爆炸拆解';
    this.btnExplode.classList.toggle('is-exploded', showReassemble);
    this.btnExplode.setAttribute('aria-pressed', String(showReassemble));

    const showLegend = progress > 0.12;
    this.layerLegend.classList.toggle('is-visible', showLegend);
    this.layerLegend.setAttribute('aria-hidden', String(!showLegend));
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
  }
}
