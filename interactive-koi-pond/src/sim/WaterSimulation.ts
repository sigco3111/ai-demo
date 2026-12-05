import * as THREE from 'three';
import type { WhirlpoolState } from '../types';

/**
 * High-precision isotropic 2D wave-equation water heightfield simulator.
 * - Uses a 9-point isotropic Laplacian so ripples are perfectly circular.
 * - Dynamically picks aspect-matched grid dimensions so cells are square in world space.
 * - Integrates transient splash depressions, smooth drag wakes, raindrop impacts,
 *   and a movable swirling whirlpool funnel + current velocity field.
 * - Packs [height, dH/dx, dH/dz, foam] into a linear-filtered DataTexture.
 */
export class WaterSimulation {
  public gridW = 192;
  public gridH = 192;
  public halfWidth = 12;
  public halfDepth = 7;

  private curr!: Float32Array;
  private prev!: Float32Array;
  private next!: Float32Array;
  private foam!: Float32Array;

  private useFloatTexture: boolean;
  private texFloatData: Float32Array | null = null;
  private texHalfData: Uint16Array | null = null;
  public texture!: THREE.DataTexture;

  private accumulator = 0;
  private readonly fixedDt = 1 / 60;
  private elapsedTime = 0;
  private calmBoost = 0;

  public whirlpool: WhirlpoolState = {
    active: false,
    x: 0,
    z: 0,
    strength: 0,
    radius: 3.1,
    spinSign: 1,
  };

  constructor(renderer: THREE.WebGLRenderer, halfWidth: number, halfDepth: number) {
    const gl = renderer.getContext();
    this.useFloatTexture = Boolean(gl.getExtension('OES_texture_float_linear'));
    this.resize(halfWidth, halfDepth);
  }

  public resize(halfWidth: number, halfDepth: number): void {
    this.halfWidth = Math.max(4, halfWidth);
    this.halfDepth = Math.max(4, halfDepth);

    const aspect = this.halfWidth / this.halfDepth;
    const targetCells = 34000;
    const newW = Math.max(112, Math.min(264, Math.round(Math.sqrt(targetCells * aspect))));
    const newH = Math.max(112, Math.min(264, Math.round(targetCells / newW)));

    if (this.texture && newW === this.gridW && newH === this.gridH) {
      return;
    }

    const oldW = this.gridW;
    const oldH = this.gridH;
    const oldCurr = this.curr;
    const oldPrev = this.prev;
    const oldFoam = this.foam;

    this.gridW = newW;
    this.gridH = newH;
    const len = newW * newH;

    this.curr = new Float32Array(len);
    this.prev = new Float32Array(len);
    this.next = new Float32Array(len);
    this.foam = new Float32Array(len);

    // Resample existing water state smoothly on resize so ripples don't pop
    if (oldCurr && oldPrev && oldFoam) {
      for (let z = 0; z < newH; z++) {
        const oz = Math.min(oldH - 1, Math.floor((z / newH) * oldH));
        for (let x = 0; x < newW; x++) {
          const ox = Math.min(oldW - 1, Math.floor((x / newW) * oldW));
          const oi = oz * oldW + ox;
          const ni = z * newW + x;
          this.curr[ni] = oldCurr[oi];
          this.prev[ni] = oldPrev[oi];
          this.foam[ni] = oldFoam[oi];
        }
      }
    }

    if (this.texture) {
      this.texture.dispose();
    }

    if (this.useFloatTexture) {
      this.texFloatData = new Float32Array(len * 4);
      this.texHalfData = null;
      this.texture = new THREE.DataTexture(
        this.texFloatData,
        newW,
        newH,
        THREE.RGBAFormat,
        THREE.FloatType,
      );
    } else {
      this.texHalfData = new Uint16Array(len * 4);
      this.texFloatData = null;
      this.texture = new THREE.DataTexture(
        this.texHalfData,
        newW,
        newH,
        THREE.RGBAFormat,
        THREE.HalfFloatType,
      );
    }

    this.texture.magFilter = THREE.LinearFilter;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.generateMipmaps = false;
    this.texture.needsUpdate = true;
  }

  public worldToGrid(worldX: number, worldZ: number): { gx: number; gz: number } {
    const u = (worldX / (this.halfWidth * 2)) + 0.5;
    const v = (worldZ / (this.halfDepth * 2)) + 0.5;
    return {
      gx: u * (this.gridW - 1),
      gz: v * (this.gridH - 1),
    };
  }

  /**
   * Injects a Gaussian surface disturbance (negative = water depression, positive = crest).
   * worldRadius is in world units.
   */
  public disturb(
    worldX: number,
    worldZ: number,
    worldRadius: number,
    amplitude: number,
    foamAmount = 0,
  ): void {
    const { gx, gz } = this.worldToGrid(worldX, worldZ);
    const cellsPerUnitX = (this.gridW - 1) / (this.halfWidth * 2);
    const cellsPerUnitZ = (this.gridH - 1) / (this.halfDepth * 2);
    const rx = Math.max(1.4, worldRadius * cellsPerUnitX);
    const rz = Math.max(1.4, worldRadius * cellsPerUnitZ);

    const minX = Math.max(2, Math.floor(gx - rx * 2.2));
    const maxX = Math.min(this.gridW - 3, Math.ceil(gx + rx * 2.2));
    const minZ = Math.max(2, Math.floor(gz - rz * 2.2));
    const maxZ = Math.min(this.gridH - 3, Math.ceil(gz + rz * 2.2));

    const invRx2 = 1 / (rx * rx);
    const invRz2 = 1 / (rz * rz);

    for (let z = minZ; z <= maxZ; z++) {
      const dz = z - gz;
      const dz2 = dz * dz * invRz2;
      const row = z * this.gridW;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - gx;
        const d2 = dx * dx * invRx2 + dz2;
        if (d2 < 4.5) {
          const w = Math.exp(-d2 * 1.35);
          const idx = row + x;
          this.curr[idx] = Math.max(-1.6, Math.min(1.6, this.curr[idx] + amplitude * w));
          if (foamAmount > 0) {
            this.foam[idx] = Math.min(1.0, this.foam[idx] + foamAmount * w);
          }
        }
      }
    }
  }

  /**
   * Smoothly injects a continuous wake ribbon between two pointer positions.
   */
  public disturbSegment(
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    worldRadius: number,
    amplitude: number,
    foamAmount = 0.08,
  ): void {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const dist = Math.hypot(dx, dz);
    const stepSize = Math.max(0.14, worldRadius * 0.42);
    const steps = Math.max(1, Math.min(18, Math.ceil(dist / stepSize)));
    const perStepAmp = amplitude / Math.sqrt(steps);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      this.disturb(x0 + dx * t, z0 + dz * t, worldRadius, perStepAmp, foamAmount * 0.5);
    }
  }

  /**
   * Creates a pronounced entry depression + raised rim collar when a koi plunges into water.
   */
  public triggerPlungeSplash(worldX: number, worldZ: number, intensity = 1.0): void {
    // Deep central depression
    this.disturb(worldX, worldZ, 0.56 * Math.sqrt(intensity), -0.68 * intensity, 0.92 * intensity);
    // Subtle surrounding crown ring
    const ringR = 0.72 * Math.sqrt(intensity);
    const samples = 8;
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      this.disturb(
        worldX + Math.cos(a) * ringR,
        worldZ + Math.sin(a) * ringR,
        0.34,
        0.16 * intensity,
        0.38 * intensity,
      );
    }
  }

  /**
   * Triggers gentle calming across the pond.
   */
  public triggerCalm(): void {
    this.calmBoost = 1.0;
    this.whirlpool.active = false;
  }

  public setWhirlpoolActive(active: boolean): void {
    this.whirlpool.active = active;
    if (active) {
      this.calmBoost = 0;
    }
  }

  public moveWhirlpool(worldX: number, worldZ: number): void {
    const marginX = Math.max(1.2, this.halfWidth * 0.16);
    const marginZ = Math.max(1.2, this.halfDepth * 0.16);
    const prevX = this.whirlpool.x;
    const prevZ = this.whirlpool.z;
    this.whirlpool.x = Math.max(-this.halfWidth + marginX, Math.min(this.halfWidth - marginX, worldX));
    this.whirlpool.z = Math.max(-this.halfDepth + marginZ, Math.min(this.halfDepth - marginZ, worldZ));

    if (this.whirlpool.strength > 0.1) {
      const moved = Math.hypot(this.whirlpool.x - prevX, this.whirlpool.z - prevZ);
      if (moved > 0.04) {
        this.disturbSegment(
          prevX,
          prevZ,
          this.whirlpool.x,
          this.whirlpool.z,
          0.65,
          -0.11 * this.whirlpool.strength,
          0.16 * this.whirlpool.strength,
        );
      }
    }
  }

  /**
   * Returns swirling horizontal current velocity (vx, vz) induced by the whirlpool.
   */
  public sampleCurrent(worldX: number, worldZ: number, out: THREE.Vector2): THREE.Vector2 {
    out.set(0, 0);
    if (this.whirlpool.strength < 0.005) return out;

    const dx = worldX - this.whirlpool.x;
    const dz = worldZ - this.whirlpool.z;
    const r = Math.hypot(dx, dz);
    const R = this.whirlpool.radius;

    if (r > R * 2.9 || r < 0.001) return out;

    // Lamb-Oseen vortex velocity profile: smooth near core, peaks near r ~ 0.65 R, decays smoothly
    const coreR = R * 0.52;
    const tangSpeed =
      this.whirlpool.strength *
      4.4 *
      (1 - Math.exp(-(r * r) / (coreR * coreR))) *
      (coreR / Math.max(0.35, r)) *
      Math.exp(-(r * r) / (R * R * 3.6));

    // Tangential unit vector
    const tx = (-dz / r) * this.whirlpool.spinSign;
    const tz = (dx / r) * this.whirlpool.spinSign;

    // Subtle inward pull outside the eye, gentle outward push right at the core
    // so fish orbit gracefully instead of collapsing to a single point
    const radialFactor = r < coreR * 0.72 ? 0.55 : -0.22 * Math.exp(-r / (R * 1.5));
    const rx = dx / r;
    const rz = dz / r;

    out.set(
      tx * tangSpeed + rx * radialFactor * this.whirlpool.strength * 1.4,
      tz * tangSpeed + rz * radialFactor * this.whirlpool.strength * 1.4,
    );
    return out;
  }

  /**
   * Samples approximate dynamic water height at a world position.
   */
  public sampleHeight(worldX: number, worldZ: number): number {
    const { gx, gz } = this.worldToGrid(worldX, worldZ);
    const ix = Math.max(0, Math.min(this.gridW - 1, Math.round(gx)));
    const iz = Math.max(0, Math.min(this.gridH - 1, Math.round(gz)));
    let h = this.curr[iz * this.gridW + ix] * 0.24;

    if (this.whirlpool.strength > 0.005) {
      const dx = worldX - this.whirlpool.x;
      const dz = worldZ - this.whirlpool.z;
      const r2 = dx * dx + dz * dz;
      const sigma = this.whirlpool.radius * 0.42;
      h -= this.whirlpool.strength * 0.48 * Math.exp(-r2 / (2 * sigma * sigma));
    }
    return h;
  }

  public update(dt: number): void {
    this.elapsedTime += dt;

    // Smoothly ramp whirlpool strength
    const targetWhirl = this.whirlpool.active ? 1.0 : 0.0;
    this.whirlpool.strength += (targetWhirl - this.whirlpool.strength) * Math.min(1, dt * 2.8);
    if (!this.whirlpool.active && this.whirlpool.strength < 0.002) {
      this.whirlpool.strength = 0;
    }

    // Decay calm boost
    if (this.calmBoost > 0) {
      this.calmBoost = Math.max(0, this.calmBoost - dt * 0.42);
    }

    // Fixed-timestep wave integration
    this.accumulator = Math.min(this.accumulator + dt, this.fixedDt * 3);
    let stepped = false;
    while (this.accumulator >= this.fixedDt) {
      this.stepWave();
      this.accumulator -= this.fixedDt;
      stepped = true;
    }

    if (stepped || this.whirlpool.strength > 0.002) {
      this.packTexture();
    }
  }

  private stepWave(): void {
    const w = this.gridW;
    const h = this.gridH;
    const curr = this.curr;
    const prev = this.prev;
    const next = this.next;
    const foam = this.foam;

    // Slightly stronger damping when Calm is triggered
    const baseDamping = 0.985 - this.calmBoost * 0.055;
    const c2 = 0.68;

    // Inject subtle spiral ripple waves around active whirlpool
    if (this.whirlpool.strength > 0.02) {
      const str = this.whirlpool.strength;
      const spin = this.whirlpool.spinSign;
      const arms = 3;
      const baseAngle = this.elapsedTime * 3.6 * spin;
      for (let k = 0; k < arms; k++) {
        const a = baseAngle + (k * Math.PI * 2) / arms;
        const rInner = 0.72;
        const rOuter = 1.48;
        this.disturb(
          this.whirlpool.x + Math.cos(a) * rInner,
          this.whirlpool.z + Math.sin(a) * rInner,
          0.32,
          -0.028 * str,
          0.08 * str,
        );
        this.disturb(
          this.whirlpool.x + Math.cos(a - 0.55 * spin) * rOuter,
          this.whirlpool.z + Math.sin(a - 0.55 * spin) * rOuter,
          0.42,
          0.02 * str,
          0.04 * str,
        );
      }
    }

    // 9-point isotropic Laplacian wave equation
    for (let z = 1; z < h - 1; z++) {
      const row = z * w;
      const rowUp = row - w;
      const rowDn = row + w;
      for (let x = 1; x < w - 1; x++) {
        const i = row + x;
        const c = curr[i];
        const card = curr[i - 1] + curr[i + 1] + curr[rowUp + x] + curr[rowDn + x];
        const diag =
          curr[rowUp + x - 1] +
          curr[rowUp + x + 1] +
          curr[rowDn + x - 1] +
          curr[rowDn + x + 1];
        const lap = card * 0.2 + diag * 0.05 - c;

        let val = (2.0 * c - prev[i] + c2 * lap) * baseDamping;
        if (val > 1.8) val = 1.8;
        else if (val < -1.8) val = -1.8;
        next[i] = val;

        const f = foam[i];
        foam[i] = f > 0.002 ? f * (0.955 - this.calmBoost * 0.05) : 0;
      }
    }

    // Soft absorbing sponge border (prevents unnatural boxy reflections at screen edges)
    const borderDepth = 6;
    for (let z = 0; z < h; z++) {
      const row = z * w;
      const edgeZ = Math.min(z, h - 1 - z);
      for (let x = 0; x < w; x++) {
        const edge = Math.min(edgeZ, Math.min(x, w - 1 - x));
        if (edge < borderDepth) {
          const factor = edge === 0 ? 0 : 0.72 + (edge / borderDepth) * 0.28;
          next[row + x] *= factor;
        }
      }
    }

    // Rotate buffers (zero allocation!)
    this.prev = curr;
    this.curr = next;
    this.next = prev;
  }

  private packTexture(): void {
    const w = this.gridW;
    const h = this.gridH;
    const curr = this.curr;
    const foam = this.foam;

    const whirlStr = this.whirlpool.strength;
    const whirlX = this.whirlpool.x;
    const whirlZ = this.whirlpool.z;
    const whirlSigma = this.whirlpool.radius * 0.44;
    const invTwoSigma2 = 1 / (2 * whirlSigma * whirlSigma);
    const spin = this.whirlpool.spinSign;
    const tSpin = this.elapsedTime * 3.8;

    const scaleX = (this.halfWidth * 2) / (w - 1);
    const scaleZ = (this.halfDepth * 2) / (h - 1);
    const inv2Dx = 1 / (2 * scaleX);
    const inv2Dz = 1 / (2 * scaleZ);

    const floatData = this.texFloatData;
    const halfData = this.texHalfData;
    const toHalf = THREE.DataUtils.toHalfFloat;

    for (let z = 0; z < h; z++) {
      const row = z * w;
      const zUp = Math.max(0, z - 1) * w;
      const zDn = Math.min(h - 1, z + 1) * w;
      const worldZ = (z / (h - 1) - 0.5) * (this.halfDepth * 2);

      for (let x = 0; x < w; x++) {
        const i = row + x;
        const xL = Math.max(0, x - 1);
        const xR = Math.min(w - 1, x + 1);

        let heightVal = curr[i] * 0.24;
        let dhdx = (curr[row + xR] - curr[row + xL]) * 0.24 * inv2Dx;
        let dhdz = (curr[zDn + x] - curr[zUp + x]) * 0.24 * inv2Dz;
        let foamVal = foam[i];

        // Add analytic whirlpool funnel height, gradient, and spiral foam ridges
        if (whirlStr > 0.002) {
          const worldX = (x / (w - 1) - 0.5) * (this.halfWidth * 2);
          const dx = worldX - whirlX;
          const dz = worldZ - whirlZ;
          const r2 = dx * dx + dz * dz;
          const maxR2 = this.whirlpool.radius * this.whirlpool.radius * 3.2;

          if (r2 < maxR2) {
            const g = Math.exp(-r2 * invTwoSigma2);
            const funnelAmp = -0.52 * whirlStr;
            heightVal += funnelAmp * g;

            // Analytic derivative of Gaussian funnel: d/dx (A * exp(-r^2 / (2s^2))) = -A * g * x / s^2
            const gradFactor = (-funnelAmp * g) / (whirlSigma * whirlSigma);
            dhdx += gradFactor * dx;
            dhdz += gradFactor * dz;

            // Fine swirling spiral flutes inside the vortex
            const r = Math.sqrt(r2 + 0.0001);
            const ang = Math.atan2(dz, dx);
            const spiralPhase = ang * 4.0 * spin + r * 3.8 - tSpin;
            const envelope = Math.exp(-r2 / (this.whirlpool.radius * this.whirlpool.radius * 0.65)) * Math.min(1, r * 1.4);
            const spiralSlope = Math.cos(spiralPhase) * 0.14 * whirlStr * envelope;
            dhdx += (-dz / r) * spiralSlope + (dx / r) * spiralSlope * 0.45;
            dhdz += (dx / r) * spiralSlope + (dz / r) * spiralSlope * 0.45;

            const spiralFoam = Math.pow(Math.max(0, Math.sin(spiralPhase)), 5.0) * envelope * 0.34 * whirlStr;
            const rimRing = Math.exp(-Math.pow((r - 0.52) / 0.22, 2)) * 0.18 * whirlStr;
            foamVal = Math.min(0.85, foamVal + spiralFoam + rimRing);
          }
        }

        const o = i * 4;
        if (floatData) {
          floatData[o] = heightVal;
          floatData[o + 1] = dhdx;
          floatData[o + 2] = dhdz;
          floatData[o + 3] = foamVal;
        } else if (halfData) {
          halfData[o] = toHalf(heightVal);
          halfData[o + 1] = toHalf(dhdx);
          halfData[o + 2] = toHalf(dhdz);
          halfData[o + 3] = toHalf(foamVal);
        }
      }
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}
