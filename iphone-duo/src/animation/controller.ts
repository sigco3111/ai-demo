import { AnimationPhase, StateStore } from '../state/store';

/**
 * Single authoritative frame-delta animation & coordination controller.
 *
 * Guarantees:
 * - Frame-rate independent motion using clamped `dt <= 0.05s` (tab switch never jumps phases).
 * - Strict fold/explode coordination:
 *   1. Explode > 0 requested while folded (< 180°) -> smoothly unfolds to 180° first, then explodes.
 *   2. Fold < 180° requested while exploded (> 0%) -> smoothly assembles to 0% first, then folds.
 * - Any new user command immediately redirects from current live state without stacking animations.
 */
export class AnimationController {
  private autoDemoClock = 0;

  // Motion speeds (units per second) + smooth damping
  private readonly foldRateDegPerSec = 195;
  private readonly explodeRatePerSec = 1.45;

  constructor(private readonly store: StateStore) {}

  /**
   * Advances currentFoldAngle, currentExplode, and animation phase by clamped delta `dt` seconds.
   * Returns whether any kinematic value changed this frame.
   */
  step(rawDtSeconds: number): boolean {
    // Clamp dt so returning from a background tab NEVER skips or teleports animation stages
    const dt = Math.max(0, Math.min(0.05, rawDtSeconds));
    const st = this.store.get();

    let fold = st.currentFoldAngle;
    let explode = st.currentExplode;
    let targetFold = st.targetFoldAngle;
    let targetExplode = st.targetExplode;
    let phase: AnimationPhase = 'idle';

    // Handle optional auto open/close demonstration
    if (st.autoFoldDemo) {
      if (explode > 0.002) {
        // Assemble first before starting auto-fold loop
        targetExplode = 0;
        explode = this.moveSmooth(explode, 0, this.explodeRatePerSec, 7.5, dt);
        if (explode < 0.002) explode = 0;
        phase = 'assembling_for_fold';
      } else {
        this.autoDemoClock += dt;
        // 8.4s smooth cycle: 0° (hold 0.9s) -> 180° (hold 1.1s) -> 0°
        const cycle = this.autoDemoClock % 8.4;
        let demoTarget: number;
        if (cycle < 0.9) demoTarget = 0;
        else if (cycle < 3.9) {
          const u = (cycle - 0.9) / 3.0;
          demoTarget = 180 * (0.5 - 0.5 * Math.cos(u * Math.PI));
        } else if (cycle < 5.0) demoTarget = 180;
        else if (cycle < 8.0) {
          const u = (cycle - 5.0) / 3.0;
          demoTarget = 180 * (0.5 + 0.5 * Math.cos(u * Math.PI));
        } else {
          demoTarget = 0;
        }
        targetFold = demoTarget;
        fold = this.moveSmooth(fold, demoTarget, 220, 9.0, dt);
        phase = 'folding';
      }
    } else {
      // Standard coordinated target-seeking logic
      const wantsExplode = targetExplode > 0.001;
      const wantsFold = targetFold < 179.7;

      if (wantsExplode && fold < 179.7) {
        // Rule 1: Unfold smoothly to 180° BEFORE exploding
        phase = 'unfolding_for_explode';
        fold = this.moveSmooth(fold, 180, this.foldRateDegPerSec, 8.5, dt);
        if (Math.abs(180 - fold) < 0.12) fold = 180;
      } else if (wantsFold && explode > 0.002) {
        // Rule 2: Reassemble smoothly to 0% BEFORE folding
        phase = 'assembling_for_fold';
        explode = this.moveSmooth(explode, 0, this.explodeRatePerSec, 8.5, dt);
        if (explode < 0.0025) explode = 0;
      } else {
        // Direct motion to target (either fold or explode)
        const foldDiff = Math.abs(targetFold - fold);
        const explodeDiff = Math.abs(targetExplode - explode);

        if (explodeDiff > 0.0008) {
          phase = targetExplode > explode ? 'exploding' : 'assembling';
          explode = this.moveSmooth(explode, targetExplode, this.explodeRatePerSec, 8.0, dt);
          if (Math.abs(targetExplode - explode) < 0.0015) explode = targetExplode;
        }
        if (foldDiff > 0.05) {
          if (phase === 'idle') phase = 'folding';
          fold = this.moveSmooth(fold, targetFold, this.foldRateDegPerSec, 8.5, dt);
          if (Math.abs(targetFold - fold) < 0.08) fold = targetFold;
        }
      }
    }

    // Clamp exact endpoints to prevent floating-point creep
    fold = Math.max(0, Math.min(180, fold));
    explode = Math.max(0, Math.min(1, explode));

    const changed =
      Math.abs(fold - st.currentFoldAngle) > 1e-5 ||
      Math.abs(explode - st.currentExplode) > 1e-5 ||
      phase !== st.phase ||
      (st.autoFoldDemo && Math.abs(targetFold - st.targetFoldAngle) > 1e-4);

    if (changed) {
      this.store.update({
        currentFoldAngle: fold,
        currentExplode: explode,
        phase,
        ...(st.autoFoldDemo ? { targetFoldAngle: targetFold } : {})
      });
    }
    return changed;
  }

  /**
   * Smooth critically-damped exponential approach with speed cap so both small slider
   * nudges and full 0°->180° transitions feel weighted and Apple-smooth.
   */
  private moveSmooth(
    current: number,
    target: number,
    maxSpeed: number,
    responsiveness: number,
    dt: number
  ): number {
    const diff = target - current;
    const expStep = diff * (1 - Math.exp(-responsiveness * dt));
    const maxStep = maxSpeed * dt;
    if (Math.abs(expStep) > maxStep) {
      return current + Math.sign(diff) * maxStep;
    }
    return current + expStep;
  }

  resetAutoClock(currentFoldDeg: number): void {
    // Sync clock start to current angle so enabling auto demo never jumps abruptly
    const frac = Math.max(0, Math.min(1, currentFoldDeg / 180));
    this.autoDemoClock = 0.9 + (Math.acos(1 - 2 * frac) / Math.PI) * 3.0;
  }
}
