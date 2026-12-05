import * as THREE from 'three';
import type { KoiVariety, PondBounds, PondCallbacks } from '../types';
import { KOI_VARIETIES } from '../types';
import { WaterSimulation } from '../sim/WaterSimulation';
import { createKoiVarietyTexture } from '../textures/PondTextures';
import { createKoiGeometry } from './KoiGeometry';
import {
  createKoiMaterial,
  createKoiShadowMaterial,
  type KoiMaterialUniforms,
} from './KoiMaterial';

const MAX_PER_VARIETY = 48; // Supports up to 192 simultaneous koi in just 4 draw calls!

type KoiPhase = 'airborne' | 'diving' | 'swimming' | 'clearing';

interface KoiAgent {
  id: number;
  variety: KoiVariety;
  variantIndex: number; // 0..3 pattern atlas quadrant

  // World position & motion
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;

  heading: number;
  turnRate: number;
  smoothTurn: number;

  // Autonomous behavioral traits
  scale: number;
  baseSpeed: number;
  targetSpeed: number;
  currentSpeed: number;
  targetDepth: number;
  wanderAngle: number;
  wanderTimer: number;
  speedTimer: number;
  depthTimer: number;

  // Animation states
  swimPhase: number;
  finPhase: number;
  plungePitch: number;
  plungeArch: number;
  fadeAlpha: number;
  surfaceRippleCooldown: number;

  // Lifecycle state
  phase: KoiPhase;
  phaseTimer: number;
  splashed: boolean;
}

interface VarietyBatch {
  variety: KoiVariety;
  texture: THREE.CanvasTexture;
  underwaterMesh: THREE.InstancedMesh;
  aboveWaterMesh: THREE.InstancedMesh;
  shadowMesh: THREE.InstancedMesh;
  underwaterMat: THREE.ShaderMaterial;
  aboveWaterMat: THREE.ShaderMaterial;
  shadowMat: THREE.ShaderMaterial;
  swimAttrU: THREE.InstancedBufferAttribute;
  extraAttrU: THREE.InstancedBufferAttribute;
  swimAttrA: THREE.InstancedBufferAttribute;
  extraAttrA: THREE.InstancedBufferAttribute;
  swimAttrS: THREE.InstancedBufferAttribute;
  extraAttrS: THREE.InstancedBufferAttribute;
}

/**
 * High-performance instanced 3D Koi system.
 * - Batches dozens of detailed 3D koi into 4 InstancedMesh draw calls (1 per variety).
 * - Independent organic wander, speed bursts, depth cruising, smooth boundary turning,
 *   fish-to-fish separation avoidance, pointer scatter curiosity, and whirlpool current advection.
 * - Full drop-in plunge physics with splash callback, rising bubble trail, and smooth submersion.
 */
export class KoiSystem {
  public readonly underwaterGroup = new THREE.Group();
  public readonly aboveWaterGroup = new THREE.Group();
  public readonly shadowGroup = new THREE.Group();

  private readonly geometry: THREE.BufferGeometry;
  private readonly batches = new Map<KoiVariety, VarietyBatch>();
  private readonly fish: KoiAgent[] = [];
  private nextId = 1;

  // Scratch objects to keep GC allocations at zero in the update loop
  private readonly dummyObj = new THREE.Object3D();
  private readonly currentVec = new THREE.Vector2();
  private readonly underwaterSharedUniforms: KoiMaterialUniforms;
  private readonly aboveWaterSharedUniforms: KoiMaterialUniforms;

  // Bubble spawning callback (for plunge trail bubbles)
  private onBubbleSpawn?: (x: number, y: number, z: number) => void;
  private onPlungeSplash?: (x: number, z: number, intensity: number) => void;
  private callbacks: PondCallbacks;

  constructor(
    waterSim: WaterSimulation,
    floorY: number,
    sunDir: THREE.Vector3,
    callbacks: PondCallbacks,
    onPlungeSplash: (x: number, z: number, intensity: number) => void,
    onBubbleSpawn: (x: number, y: number, z: number) => void,
  ) {
    this.callbacks = callbacks;
    this.onPlungeSplash = onPlungeSplash;
    this.onBubbleSpawn = onBubbleSpawn;

    this.geometry = createKoiGeometry();

    const sharedTime = { value: 0 };
    const sharedSun = { value: sunDir.clone().normalize() };
    const sharedWaterMap = { value: waterSim.texture };
    const sharedHalfSize = { value: new THREE.Vector2(waterSim.halfWidth, waterSim.halfDepth) };
    const sharedRain = { value: 0 };

    this.underwaterSharedUniforms = {
      uTime: sharedTime,
      uSunDir: sharedSun,
      uWaterMap: sharedWaterMap,
      uPondHalfSize: sharedHalfSize,
      uRainIntensity: sharedRain,
      uRenderPass: { value: 0 },
    };

    this.aboveWaterSharedUniforms = {
      uTime: sharedTime,
      uSunDir: sharedSun,
      uWaterMap: sharedWaterMap,
      uPondHalfSize: sharedHalfSize,
      uRainIntensity: sharedRain,
      uRenderPass: { value: 1 },
    };

    for (const meta of KOI_VARIETIES) {
      const texture = createKoiVarietyTexture(meta.id);
      const underwaterMat = createKoiMaterial(meta.id, texture, this.underwaterSharedUniforms);
      const aboveWaterMat = createKoiMaterial(meta.id, texture, this.aboveWaterSharedUniforms);
      const shadowMat = createKoiShadowMaterial(this.underwaterSharedUniforms, floorY);

      const makeInstanced = (mat: THREE.ShaderMaterial, capacity: number) => {
        const geoClone = this.geometry.clone();
        const swimAttr = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
        const extraAttr = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
        swimAttr.setUsage(THREE.DynamicDrawUsage);
        extraAttr.setUsage(THREE.DynamicDrawUsage);
        geoClone.setAttribute('aSwimParams', swimAttr);
        geoClone.setAttribute('aMotionExtra', extraAttr);

        const mesh = new THREE.InstancedMesh(geoClone, mat, capacity);
        mesh.count = 0;
        mesh.frustumCulled = false;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        return { mesh, swimAttr, extraAttr };
      };

      const under = makeInstanced(underwaterMat, MAX_PER_VARIETY);
      const above = makeInstanced(aboveWaterMat, 16);
      const shadow = makeInstanced(shadowMat, MAX_PER_VARIETY);

      this.underwaterGroup.add(under.mesh);
      this.aboveWaterGroup.add(above.mesh);
      this.shadowGroup.add(shadow.mesh);

      this.batches.set(meta.id, {
        variety: meta.id,
        texture,
        underwaterMesh: under.mesh,
        aboveWaterMesh: above.mesh,
        shadowMesh: shadow.mesh,
        underwaterMat,
        aboveWaterMat,
        shadowMat,
        swimAttrU: under.swimAttr,
        extraAttrU: under.extraAttr,
        swimAttrA: above.swimAttr,
        extraAttrA: above.extraAttr,
        swimAttrS: shadow.swimAttr,
        extraAttrS: shadow.extraAttr,
      });
    }
  }

  public syncWaterResources(waterSim: WaterSimulation): void {
    this.underwaterSharedUniforms.uWaterMap.value = waterSim.texture;
    this.aboveWaterSharedUniforms.uWaterMap.value = waterSim.texture;
    this.underwaterSharedUniforms.uPondHalfSize.value.set(waterSim.halfWidth, waterSim.halfDepth);
    this.aboveWaterSharedUniforms.uPondHalfSize.value.set(waterSim.halfWidth, waterSim.halfDepth);
  }

  public setRainIntensity(intensity: number): void {
    this.underwaterSharedUniforms.uRainIntensity.value = intensity;
  }

  public get activeCount(): number {
    let count = 0;
    for (const f of this.fish) {
      if (f.phase !== 'clearing') count++;
    }
    return count;
  }

  /**
   * Spawns a koi already swimming peacefully underwater (used for initial serene pond population).
   */
  public spawnAmbientKoi(variety: KoiVariety, bounds: PondBounds): void {
    if (this.countVariety(variety) >= MAX_PER_VARIETY) return;

    const marginX = Math.max(1.8, bounds.halfWidth * 0.2);
    const marginZ = Math.max(1.8, bounds.halfDepth * 0.2);
    const x = (Math.random() * 2 - 1) * Math.max(1, bounds.halfWidth - marginX);
    const z = (Math.random() * 2 - 1) * Math.max(1, bounds.halfDepth - marginZ);
    const heading = Math.random() * Math.PI * 2;
    const depth = -(0.65 + Math.random() * 1.45);
    const scale = 0.78 + Math.random() * 0.32;
    const baseSpeed = 1.1 + Math.random() * 0.75;

    this.fish.push({
      id: this.nextId++,
      variety,
      variantIndex: Math.floor(Math.random() * 4),
      x,
      y: depth,
      z,
      vx: Math.sin(heading) * baseSpeed,
      vy: 0,
      vz: Math.cos(heading) * baseSpeed,
      heading,
      turnRate: 0,
      smoothTurn: 0,
      scale,
      baseSpeed,
      targetSpeed: baseSpeed,
      currentSpeed: baseSpeed,
      targetDepth: depth,
      wanderAngle: (Math.random() - 0.5) * 0.5,
      wanderTimer: 0.8 + Math.random() * 2.5,
      speedTimer: 1.5 + Math.random() * 3.5,
      depthTimer: 2.0 + Math.random() * 4.0,
      swimPhase: Math.random() * Math.PI * 2,
      finPhase: Math.random() * Math.PI * 2,
      plungePitch: 0,
      plungeArch: 0,
      fadeAlpha: 0.01,
      surfaceRippleCooldown: 0,
      phase: 'swimming',
      phaseTimer: 0,
      splashed: true,
    });

    this.callbacks.onFishCountChange?.(this.activeCount);
  }

  /**
   * Drops a new koi into the pond from above the surface at (x, z) with delightful splash & dive!
   */
  public dropKoi(variety: KoiVariety, x: number, z: number, headingHint?: number): boolean {
    if (this.countVariety(variety) >= MAX_PER_VARIETY) {
      // Recycle oldest non-clearing fish of the same variety if cap reached
      const oldest = this.fish.find((f) => f.variety === variety && f.phase === 'swimming');
      if (oldest) {
        oldest.phase = 'clearing';
      } else {
        return false;
      }
    }

    const heading = headingHint ?? Math.random() * Math.PI * 2;
    const scale = 0.76 + Math.random() * 0.34;
    const baseSpeed = 1.15 + Math.random() * 0.75;
    const forwardSpeed = 1.85;

    this.fish.push({
      id: this.nextId++,
      variety,
      variantIndex: Math.floor(Math.random() * 4),
      // Start slightly behind & above target point so nose plunges right into (x, z)
      x: x - Math.sin(heading) * 0.42,
      y: 1.45,
      z: z - Math.cos(heading) * 0.42,
      vx: Math.sin(heading) * forwardSpeed,
      vy: -3.2,
      vz: Math.cos(heading) * forwardSpeed,
      heading,
      turnRate: 0,
      smoothTurn: 0,
      scale,
      baseSpeed,
      targetSpeed: baseSpeed * 1.35,
      currentSpeed: forwardSpeed,
      targetDepth: -(0.72 + Math.random() * 1.48),
      wanderAngle: (Math.random() - 0.5) * 0.4,
      wanderTimer: 1.2 + Math.random() * 2.2,
      speedTimer: 1.8 + Math.random() * 2.8,
      depthTimer: 2.5 + Math.random() * 3.5,
      swimPhase: Math.random() * Math.PI * 2,
      finPhase: Math.random() * Math.PI * 2,
      plungePitch: 0.72, // graceful nose-first dive entry!
      plungeArch: 0.2,
      fadeAlpha: 1.0,
      surfaceRippleCooldown: 0.4,
      phase: 'airborne',
      phaseTimer: 0,
      splashed: false,
    });

    this.callbacks.onFishCountChange?.(this.activeCount);
    return true;
  }

  /**
   * Finds a pleasing open spot in the pond for click-to-drop spawning.
   */
  public pickOpenDropSpot(bounds: PondBounds): { x: number; z: number } {
    const marginX = Math.max(1.8, bounds.halfWidth * 0.22);
    const marginZ = Math.max(1.8, bounds.halfDepth * 0.26);
    const spanX = Math.max(1, bounds.halfWidth - marginX);
    const spanZ = Math.max(1, bounds.halfDepth - marginZ);

    let bestX = 0;
    let bestZ = 0;
    let bestDist = -1;

    for (let attempt = 0; attempt < 12; attempt++) {
      const cx = (Math.random() * 2 - 1) * spanX;
      const cz = (Math.random() * 2 - 1) * spanZ;
      let minDist = 999;
      for (const f of this.fish) {
        if (f.phase === 'clearing') continue;
        const d = Math.hypot(f.x - cx, f.z - cz);
        if (d < minDist) minDist = d;
      }
      if (minDist > bestDist) {
        bestDist = minDist;
        bestX = cx;
        bestZ = cz;
      }
    }
    return { x: bestX, z: bestZ };
  }

  /**
   * Nudges nearby fish gently when the user drags rapidly through the water.
   */
  public notifySurfaceTouch(worldX: number, worldZ: number, speed: number): void {
    const radius = 2.4 + Math.min(1.6, speed * 0.2);
    for (const f of this.fish) {
      if (f.phase !== 'swimming') continue;
      const dx = f.x - worldX;
      const dz = f.z - worldZ;
      const dist = Math.hypot(dx, dz);
      if (dist < radius && dist > 0.01) {
        const push = (1 - dist / radius) * Math.min(1.4, 0.35 + speed * 0.14);
        // Fast swipes gently startle koi outward & slightly deeper; slow touches arouse mild curiosity
        if (speed > 2.8) {
          const fleeAngle = Math.atan2(dx, dz);
          const diff = normalizeAngle(fleeAngle - f.heading);
          f.heading += diff * Math.min(0.4, push * 0.22);
          f.targetSpeed = Math.min(3.4, f.baseSpeed * (1.55 + push * 0.5));
          f.targetDepth = Math.max(-2.3, f.targetDepth - 0.28 * push);
        } else {
          // Gentle curious turn toward ripple
          const toward = Math.atan2(-dx, -dz);
          const diff = normalizeAngle(toward - f.heading);
          f.heading += diff * 0.045;
        }
      }
    }
  }

  /**
   * Calms excited koi back to serene unhurried gliding.
   */
  public calmFish(): void {
    for (const f of this.fish) {
      if (f.phase === 'swimming') {
        f.targetSpeed = f.baseSpeed * 0.78;
      }
    }
  }

  /**
   * Smoothly clears all koi from the pond (graceful dive & fade).
   */
  public clearPond(): void {
    for (const f of this.fish) {
      f.phase = 'clearing';
    }
    this.callbacks.onFishCountChange?.(0);
  }

  private countVariety(variety: KoiVariety): number {
    let n = 0;
    for (const f of this.fish) {
      if (f.variety === variety && f.phase !== 'clearing') n++;
    }
    return n;
  }

  public update(
    dt: number,
    elapsed: number,
    bounds: PondBounds,
    waterSim: WaterSimulation,
    rainIntensity: number,
  ): void {
    this.underwaterSharedUniforms.uTime.value = elapsed;
    this.aboveWaterSharedUniforms.uTime.value = elapsed;
    this.setRainIntensity(rainIntensity);

    const n = this.fish.length;
    const safeHalfX = Math.max(2.0, bounds.halfWidth - 1.15);
    const safeHalfZ = Math.max(2.0, bounds.halfDepth - 1.15);

    let totalEnergy = 0;
    let activeSwimming = 0;

    for (let i = n - 1; i >= 0; i--) {
      const f = this.fish[i];
      f.phaseTimer += dt;

      if (f.phase === 'clearing') {
        f.fadeAlpha = Math.max(0, f.fadeAlpha - dt * 1.75);
        f.y -= dt * 0.85;
        f.x += Math.sin(f.heading) * f.currentSpeed * dt;
        f.z += Math.cos(f.heading) * f.currentSpeed * dt;
        f.swimPhase += dt * (4.5 + f.currentSpeed * 2.6);
        f.finPhase += dt * 3.8;
        if (f.fadeAlpha <= 0.005) {
          this.fish.splice(i, 1);
        }
        continue;
      }

      if (f.fadeAlpha < 1) {
        f.fadeAlpha = Math.min(1, f.fadeAlpha + dt * 1.4);
      }

      if (f.phase === 'airborne') {
        // Gravity plunge arc toward water surface
        f.vy -= 14.5 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.z += f.vz * dt;
        f.swimPhase += dt * 11.5; // energetic lively wiggle while dropping!
        f.finPhase += dt * 6.5;
        f.plungePitch = THREE.MathUtils.lerp(f.plungePitch, 0.84, Math.min(1, dt * 6));

        const surfaceH = waterSim.sampleHeight(f.x, f.z);
        // Trigger splash right as the nose penetrates the water surface
        if (!f.splashed && f.y <= surfaceH + 0.28) {
          f.splashed = true;
          const splashX = f.x + Math.sin(f.heading) * 0.25;
          const splashZ = f.z + Math.cos(f.heading) * 0.25;
          const intensity = 0.85 + f.scale * 0.35;
          this.onPlungeSplash?.(splashX, splashZ, intensity);
        }

        if (f.y <= surfaceH - 0.14) {
          f.phase = 'diving';
          f.phaseTimer = 0;
          f.vy *= 0.42; // water drag decelerates vertical plunge smoothly
          f.currentSpeed = f.baseSpeed * 1.65;
        }
        continue;
      }

      if (f.phase === 'diving') {
        // Graceful underwater dive leveling out to cruising depth
        const depthErr = f.targetDepth - f.y;
        f.vy += (depthErr * 3.8 - f.vy * 3.4) * dt;
        f.y += f.vy * dt;

        // Spawn tiny glistening plunge air bubbles rising behind the diving koi
        if (f.phaseTimer < 0.75 && Math.random() < dt * 14) {
          this.onBubbleSpawn?.(
            f.x - Math.sin(f.heading) * 0.35 + (Math.random() - 0.5) * 0.22,
            f.y + 0.08,
            f.z - Math.cos(f.heading) * 0.35 + (Math.random() - 0.5) * 0.22,
          );
        }

        f.currentSpeed = THREE.MathUtils.lerp(f.currentSpeed, f.baseSpeed * 1.15, Math.min(1, dt * 1.8));
        f.x += Math.sin(f.heading) * f.currentSpeed * dt;
        f.z += Math.cos(f.heading) * f.currentSpeed * dt;

        // Smoothly pitch back to horizontal with an expressive arch
        f.plungePitch = THREE.MathUtils.lerp(f.plungePitch, -f.vy * 0.22, Math.min(1, dt * 4.5));
        f.plungeArch = THREE.MathUtils.lerp(f.plungeArch, Math.sin(Math.min(1, f.phaseTimer / 1.1) * Math.PI) * 0.45, Math.min(1, dt * 6));
        f.swimPhase += dt * (4.2 + f.currentSpeed * 3.4);
        f.finPhase += dt * (3.2 + f.currentSpeed * 1.4);

        if (f.phaseTimer > 1.15 && Math.abs(f.vy) < 0.25) {
          f.phase = 'swimming';
          f.phaseTimer = 0;
        }
        continue;
      }

      // -----------------------------------------------------------------------
      // AUTONOMOUS SWIMMING AI (wander, speed bursts, depth, boundaries, avoidance, whirlpool)
      // -----------------------------------------------------------------------
      activeSwimming++;

      // 1. Independent organic wander steering
      f.wanderTimer -= dt;
      if (f.wanderTimer <= 0) {
        f.wanderTimer = 0.9 + Math.random() * 2.6;
        f.wanderAngle = (Math.random() - 0.5) * 1.35;
      }

      // 2. Independent gentle speed variations (calm glides interspersed with poised surges)
      f.speedTimer -= dt;
      if (f.speedTimer <= 0) {
        f.speedTimer = 1.8 + Math.random() * 4.0;
        const mood = Math.random();
        f.targetSpeed =
          mood < 0.22
            ? f.baseSpeed * 0.62 // serene slow drift
            : mood > 0.82
              ? f.baseSpeed * 1.52 // graceful glide surge
              : f.baseSpeed * (0.88 + Math.random() * 0.28);
      }

      // 3. Independent cruising depth changes (stay slightly deeper during rainfall)
      f.depthTimer -= dt;
      if (f.depthTimer <= 0) {
        f.depthTimer = 2.6 + Math.random() * 4.8;
        const shallowBias = rainIntensity > 0.25 ? 0.35 : 0.0;
        f.targetDepth = -(0.52 + shallowBias + Math.random() * 1.62);
      }

      const fx = Math.sin(f.heading);
      const fz = Math.cos(f.heading);

      let steerX = Math.sin(f.heading + f.wanderAngle) * 0.55;
      let steerZ = Math.cos(f.heading + f.wanderAngle) * 0.55;

      // 4. Smooth soft boundary steering (anticipates edges well before reaching them)
      const edgeZone = 2.5;
      const distRight = safeHalfX - f.x;
      const distLeft = f.x + safeHalfX;
      const distBottom = safeHalfZ - f.z;
      const distTop = f.z + safeHalfZ;

      if (distRight < edgeZone) {
        const w = Math.pow(1 - Math.max(0, distRight) / edgeZone, 1.8);
        steerX -= w * 3.8;
      }
      if (distLeft < edgeZone) {
        const w = Math.pow(1 - Math.max(0, distLeft) / edgeZone, 1.8);
        steerX += w * 3.8;
      }
      if (distBottom < edgeZone) {
        const w = Math.pow(1 - Math.max(0, distBottom) / edgeZone, 1.8);
        steerZ -= w * 3.8;
      }
      if (distTop < edgeZone) {
        const w = Math.pow(1 - Math.max(0, distTop) / edgeZone, 1.8);
        steerZ += w * 3.8;
      }

      // 5. Smooth fish-to-fish avoidance (separation + gentle vertical layer courtesy)
      const avoidRadius = 2.05 * f.scale;
      const avoidR2 = avoidRadius * avoidRadius;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const other = this.fish[j];
        if (other.phase === 'clearing' || other.phase === 'airborne') continue;

        const dx = f.x - other.x;
        const dz = f.z - other.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < avoidR2 && d2 > 0.0004) {
          const dy = Math.abs(f.y - other.y);
          // Fish on very different depths barely need horizontal avoidance
          const depthOverlap = Math.max(0.28, 1 - dy / 0.95);
          const d = Math.sqrt(d2);
          const repulse = Math.pow(1 - d / avoidRadius, 1.45) * 3.85 * depthOverlap;
          const nx = dx / d;
          const nz = dz / d;
          steerX += nx * repulse;
          steerZ += nz * repulse;

          // Soft positional cushion when fish get very close so dense schools never clip through each other
          const minBodyGap = (f.scale + other.scale) * 0.44;
          if (d < minBodyGap && dy < 0.45) {
            const nudge = (minBodyGap - d) * 1.8 * dt;
            f.x += nx * nudge;
            f.z += nz * nudge;
          }

          // Subtle vertical glide past each other if close
          if (d < avoidRadius * 0.62) {
            const verticalNudge = f.id > other.id ? 0.42 : -0.42;
            f.targetDepth = THREE.MathUtils.clamp(f.targetDepth + verticalNudge * dt, -2.45, -0.48);
          }
        }
      }

      // 6. Whirlpool current hydrodynamic influence!
      waterSim.sampleCurrent(f.x, f.z, this.currentVec);
      const currentSpeed = this.currentVec.length();
      if (currentSpeed > 0.05) {
        // Koi naturally align slightly with strong current while swimming gracefully along the orbital flow
        steerX += this.currentVec.x * 0.95;
        steerZ += this.currentVec.y * 0.95;
        // Also nudge fish slightly deeper near the depressed funnel center so they stay submerged
        const dxW = f.x - waterSim.whirlpool.x;
        const dzW = f.z - waterSim.whirlpool.z;
        const rW = Math.hypot(dxW, dzW);
        if (rW < waterSim.whirlpool.radius * 0.8) {
          f.targetDepth = Math.min(f.targetDepth, -1.15);
        }
      }

      // Compute desired heading & smooth angular turn rate
      let desiredTurn = 0;
      const steerLen = Math.hypot(steerX, steerZ);
      if (steerLen > 0.001) {
        const desiredHeading = Math.atan2(steerX, steerZ);
        const angleDiff = normalizeAngle(desiredHeading - f.heading);
        const maxTurnSpeed = 1.65 + Math.min(1.1, currentSpeed * 0.35);
        desiredTurn = THREE.MathUtils.clamp(angleDiff * 2.1, -maxTurnSpeed, maxTurnSpeed);
      }

      f.turnRate = THREE.MathUtils.lerp(f.turnRate, desiredTurn, Math.min(1, dt * 4.5));
      f.heading = normalizeAngle(f.heading + f.turnRate * dt);
      f.smoothTurn = THREE.MathUtils.lerp(
        f.smoothTurn,
        THREE.MathUtils.clamp(f.turnRate * 0.58, -1.0, 1.0),
        Math.min(1, dt * 5.2),
      );

      // Slow slightly in sharp turns for lifelike hydrodynamic feel
      const turnSlow = 1.0 - Math.min(0.28, Math.abs(f.smoothTurn) * 0.28);
      f.currentSpeed = THREE.MathUtils.lerp(
        f.currentSpeed,
        f.targetSpeed * turnSlow,
        Math.min(1, dt * 2.0),
      );

      // Integrate horizontal position = self-propulsion + whirlpool advection
      const advectFactor = 0.72;
      f.vx = Math.sin(f.heading) * f.currentSpeed + this.currentVec.x * advectFactor;
      f.vz = Math.cos(f.heading) * f.currentSpeed + this.currentVec.y * advectFactor;
      f.x += f.vx * dt;
      f.z += f.vz * dt;

      // Soft safety clamp if viewport shrinks suddenly on resize
      const maxX = bounds.halfWidth - 0.55;
      const maxZ = bounds.halfDepth - 0.55;
      if (Math.abs(f.x) > maxX) {
        f.x = Math.sign(f.x) * maxX;
        f.heading = normalizeAngle(Math.atan2(-f.x, fz));
      }
      if (Math.abs(f.z) > maxZ) {
        f.z = Math.sign(f.z) * maxZ;
        f.heading = normalizeAngle(Math.atan2(fx, -f.z));
      }

      // Smooth vertical depth gliding (never clipping pond floor or popping out of water)
      const surfaceH = waterSim.sampleHeight(f.x, f.z);
      const maxSubmergedY = surfaceH - 0.36;
      const clampedTargetY = THREE.MathUtils.clamp(f.targetDepth, bounds.floorY + 0.55, maxSubmergedY);
      const prevY = f.y;
      f.y = THREE.MathUtils.lerp(f.y, clampedTargetY, Math.min(1, dt * 1.15));
      if (f.y > maxSubmergedY) f.y = maxSubmergedY;
      f.vy = (f.y - prevY) / Math.max(0.001, dt);

      // Pitch smoothly with vertical glide
      f.plungePitch = THREE.MathUtils.lerp(
        f.plungePitch,
        THREE.MathUtils.clamp(-f.vy * 0.25, -0.26, 0.26),
        Math.min(1, dt * 4.5),
      );
      f.plungeArch = THREE.MathUtils.lerp(f.plungeArch, 0, Math.min(1, dt * 3.5));

      // Advance coordinated tail/spine & pectoral animation phases
      const swimEffort = f.currentSpeed + Math.abs(f.turnRate) * 0.38;
      f.swimPhase += dt * (3.1 + swimEffort * 3.15);
      f.finPhase += dt * (2.6 + swimEffort * 1.45);
      totalEnergy += swimEffort;

      // Subtle wake ripples when a koi glides close to the water surface!
      f.surfaceRippleCooldown -= dt;
      if (f.y > surfaceH - 0.64 && f.surfaceRippleCooldown <= 0) {
        f.surfaceRippleCooldown = 0.24 + Math.random() * 0.14;
        waterSim.disturb(
          f.x - Math.sin(f.heading) * 0.28 * f.scale,
          f.z - Math.cos(f.heading) * 0.28 * f.scale,
          0.34,
          0.024 * (0.6 + f.currentSpeed * 0.25),
          0,
        );
      }
    }

    this.callbacks.onSwimEnergy?.(
      activeSwimming > 0 ? totalEnergy / activeSwimming : 0,
      activeSwimming,
    );

    this.uploadInstances();
  }

  private uploadInstances(): void {
    const countsU = new Map<KoiVariety, number>();
    const countsA = new Map<KoiVariety, number>();
    for (const meta of KOI_VARIETIES) {
      countsU.set(meta.id, 0);
      countsA.set(meta.id, 0);
    }

    for (const f of this.fish) {
      const batch = this.batches.get(f.variety);
      if (!batch) continue;

      this.dummyObj.position.set(f.x, f.y, f.z);
      this.dummyObj.rotation.set(0, f.heading, 0);
      this.dummyObj.scale.setScalar(f.scale);
      this.dummyObj.updateMatrix();

      const speedNorm = THREE.MathUtils.clamp(f.currentSpeed / 1.45, 0.25, 2.3);

      // Upload to Underwater + Shadow InstancedMeshes (all fish below or crossing surface)
      if (f.y < 0.72) {
        const idx = countsU.get(f.variety)!;
        if (idx < MAX_PER_VARIETY) {
          batch.underwaterMesh.setMatrixAt(idx, this.dummyObj.matrix);
          batch.shadowMesh.setMatrixAt(idx, this.dummyObj.matrix);

          batch.swimAttrU.setXYZW(idx, f.swimPhase, f.smoothTurn, speedNorm, f.variantIndex);
          batch.extraAttrU.setXYZW(idx, f.finPhase, f.plungePitch, f.plungeArch, f.fadeAlpha);

          batch.swimAttrS.setXYZW(idx, f.swimPhase, f.smoothTurn, speedNorm, f.variantIndex);
          batch.extraAttrS.setXYZW(idx, f.finPhase, f.plungePitch, f.plungeArch, f.fadeAlpha);

          countsU.set(f.variety, idx + 1);
        }
      }

      // Upload to Above-Water Plunge InstancedMesh only while airborne/entering water
      if (f.y > -0.58 && (f.phase === 'airborne' || (f.phase === 'diving' && f.phaseTimer < 0.45))) {
        const idxA = countsA.get(f.variety)!;
        if (idxA < 16) {
          batch.aboveWaterMesh.setMatrixAt(idxA, this.dummyObj.matrix);
          batch.swimAttrA.setXYZW(idxA, f.swimPhase, f.smoothTurn, speedNorm, f.variantIndex);
          batch.extraAttrA.setXYZW(idxA, f.finPhase, f.plungePitch, f.plungeArch, f.fadeAlpha);
          countsA.set(f.variety, idxA + 1);
        }
      }
    }

    for (const batch of this.batches.values()) {
      const cu = countsU.get(batch.variety) ?? 0;
      const ca = countsA.get(batch.variety) ?? 0;

      batch.underwaterMesh.count = cu;
      batch.shadowMesh.count = cu;
      batch.aboveWaterMesh.count = ca;

      if (cu > 0) {
        batch.underwaterMesh.instanceMatrix.needsUpdate = true;
        batch.shadowMesh.instanceMatrix.needsUpdate = true;
        batch.swimAttrU.needsUpdate = true;
        batch.extraAttrU.needsUpdate = true;
        batch.swimAttrS.needsUpdate = true;
        batch.extraAttrS.needsUpdate = true;
      }
      if (ca > 0) {
        batch.aboveWaterMesh.instanceMatrix.needsUpdate = true;
        batch.swimAttrA.needsUpdate = true;
        batch.extraAttrA.needsUpdate = true;
      }
    }
  }

  public dispose(): void {
    this.geometry.dispose();
    for (const batch of this.batches.values()) {
      batch.texture.dispose();
      batch.underwaterMesh.geometry.dispose();
      batch.aboveWaterMesh.geometry.dispose();
      batch.shadowMesh.geometry.dispose();
      batch.underwaterMat.dispose();
      batch.aboveWaterMat.dispose();
      batch.shadowMat.dispose();
    }
  }
}

function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}
