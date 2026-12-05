import * as THREE from 'three';
import type { PondBounds, PondCallbacks } from '../types';
import { WaterSimulation } from '../sim/WaterSimulation';

interface SplashDroplet {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  life: number;
  maxLife: number;
  secondaryRipple: boolean;
}

interface SplashCrown {
  active: boolean;
  x: number;
  z: number;
  age: number;
  duration: number;
  maxRadius: number;
}

interface RainStreak {
  x: number;
  y: number;
  z: number;
  speed: number;
  len: number;
}

/**
 * Renders above-water interactive visual effects:
 *  - Luminous splash crown plumes & parabolic flying droplets (with secondary landing ripples!)
 *  - Animated falling rain streaks + stochastic surface raindrop impacts
 *  - Movable whirlpool visual swirl streams + interactive center grab handle
 *  - Drag-from-card drop target ripple ring on the water surface
 */
export class WeatherAndSplash {
  public readonly group = new THREE.Group();

  // Splash droplets (instanced glossy water beads)
  private readonly maxDroplets = 260;
  private readonly droplets: SplashDroplet[] = [];
  private readonly dropletMesh: THREE.InstancedMesh;

  // Splash crown rings (expanding translucent spray burst on entry)
  private readonly maxCrowns = 16;
  private readonly crowns: SplashCrown[] = [];
  private readonly crownMeshes: THREE.Mesh[] = [];

  // Falling rain streaks
  private readonly rainCount = 220;
  private readonly rainStreaks: RainStreak[] = [];
  private readonly rainPositions: Float32Array;
  private readonly rainLines: THREE.LineSegments;
  private readonly rainMaterial: THREE.LineBasicMaterial;
  private rainActive = false;
  public rainIntensity = 0;
  private rainImpactAccum = 0;

  // Movable whirlpool visual overlay & interactive drag handle
  private readonly whirlpoolOverlay: THREE.Mesh;
  private readonly whirlpoolMat: THREE.ShaderMaterial;
  private whirlpoolHover = 0;
  private whirlpoolDragging = false;

  // Drag-from-card 3D surface drop reticle
  private readonly dropTargetMesh: THREE.Mesh;
  private readonly dropTargetMat: THREE.ShaderMaterial;
  private dropTargetVisible = false;

  private readonly dummy = new THREE.Object3D();
  private readonly callbacks: PondCallbacks;

  constructor(callbacks: PondCallbacks) {
    this.callbacks = callbacks;

    // -----------------------------------------------------------------------
    // 1. PARABOLIC FLYING WATER DROPLETS
    // -----------------------------------------------------------------------
    const dropGeo = new THREE.SphereGeometry(1, 8, 6);
    const dropMat = new THREE.MeshBasicMaterial({
      color: 0xe6fbf9,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.dropletMesh = new THREE.InstancedMesh(dropGeo, dropMat, this.maxDroplets);
    this.dropletMesh.count = 0;
    this.dropletMesh.frustumCulled = false;
    this.group.add(this.dropletMesh);

    for (let i = 0; i < this.maxDroplets; i++) {
      this.droplets.push({
        active: false,
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        size: 0.05,
        life: 0,
        maxLife: 1,
        secondaryRipple: false,
      });
    }

    // -----------------------------------------------------------------------
    // 2. SPLASH CROWN PLUMES (delicate lacy burst at water impact!)
    // -----------------------------------------------------------------------
    const crownGeo = new THREE.PlaneGeometry(2, 2);
    crownGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < this.maxCrowns; i++) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uProgress: { value: 1 },
          uSeed: { value: i * 1.73 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uProgress;
          uniform float uSeed;
          varying vec2 vUv;

          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            float ang = atan(p.y, p.x);

            // Organic crown petals radiating outward
            float petals = 0.5 + 0.5 * sin(ang * 9.0 + uSeed) * cos(ang * 5.0 - uSeed * 1.7);
            float ringR = 0.22 + uProgress * 0.68;
            float width = mix(0.24, 0.09, uProgress);
            float ring = exp(-pow((r - ringR) / width, 2.0));
            float spray = ring * (0.55 + 0.55 * petals);

            // Secondary inner mist ring
            float innerRing = exp(-pow((r - ringR * 0.52) / 0.11, 2.0)) * (1.0 - uProgress);
            float alpha = (spray + innerRing * 0.55) * pow(1.0 - uProgress, 1.35) * 0.75;

            if (alpha < 0.005) discard;
            gl_FragColor = vec4(0.84, 0.99, 0.97, alpha);
          }
        `,
      });
      const mesh = new THREE.Mesh(crownGeo, mat);
      mesh.visible = false;
      mesh.renderOrder = 10;
      this.group.add(mesh);
      this.crownMeshes.push(mesh);
      this.crowns.push({
        active: false,
        x: 0,
        z: 0,
        age: 0,
        duration: 0.45,
        maxRadius: 1.4,
      });
    }

    // -----------------------------------------------------------------------
    // 3. FALLING RAIN STREAKS
    // -----------------------------------------------------------------------
    this.rainPositions = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      this.rainStreaks.push({
        x: (Math.random() * 2 - 1) * 14,
        y: Math.random() * 14,
        z: (Math.random() * 2 - 1) * 10,
        speed: 17 + Math.random() * 7,
        len: 0.65 + Math.random() * 0.55,
      });
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainMaterial = new THREE.LineBasicMaterial({
      color: 0xd9f7f6,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, this.rainMaterial);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.rainLines.renderOrder = 12;
    this.group.add(this.rainLines);

    // -----------------------------------------------------------------------
    // 4. MOVABLE WHIRLPOOL SWIRL LINES & SUBTLE INTERACTIVE GRAB HANDLE
    // -----------------------------------------------------------------------
    const whirlGeo = new THREE.PlaneGeometry(7.2, 7.2);
    whirlGeo.rotateX(-Math.PI / 2);
    this.whirlpoolMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uStrength: { value: 0 },
        uHover: { value: 0 },
        uDragging: { value: 0 },
        uSpin: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uStrength;
        uniform float uHover;
        uniform float uDragging;
        uniform float uSpin;
        varying vec2 vUv;

        void main() {
          if (uStrength < 0.005) discard;
          vec2 p = (vUv - 0.5) * 2.0; // -1..+1
          float r = length(p);
          if (r > 1.0) discard;

          float ang = atan(p.y, p.x);

          // Delicate animated logarithmic-like spiral current filaments
          float spiral1 = sin(ang * 3.0 * uSpin + log(max(0.05, r)) * 6.5 - uTime * 3.4);
          float spiral2 = sin(ang * 5.0 * uSpin + r * 11.0 - uTime * 4.2 + 1.4);
          float streak1 = pow(max(0.0, spiral1), 6.0);
          float streak2 = pow(max(0.0, spiral2), 7.0);

          float radialEnv = smoothstep(0.06, 0.24, r) * smoothstep(0.98, 0.34, r);
          float filaments = (streak1 * 0.42 + streak2 * 0.24) * radialEnv;

          // Subtle concentric interactive grab ring right around the vortex core
          float ringR = mix(0.155, 0.175, max(uHover, uDragging));
          float grabRing = exp(-pow((r - ringR) / 0.011, 2.0));
          float dash = 0.55 + 0.45 * sin(ang * 4.0 - uTime * 1.4);
          float handleVis = grabRing * (0.28 + 0.48 * uHover + 0.65 * uDragging) * (0.7 + 0.3 * dash);

          // Tiny calm center eye dot when hovering/dragging
          float eyeDot = smoothstep(0.036, 0.015, r) * (0.18 + 0.45 * max(uHover, uDragging));

          float alpha = (filaments + handleVis + eyeDot) * uStrength;
          vec3 col = mix(vec3(0.74, 0.98, 0.96), vec3(1.0, 1.0, 1.0), clamp(handleVis + eyeDot, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
        }
      `,
    });
    this.whirlpoolOverlay = new THREE.Mesh(whirlGeo, this.whirlpoolMat);
    this.whirlpoolOverlay.visible = false;
    this.whirlpoolOverlay.renderOrder = 8;
    this.group.add(this.whirlpoolOverlay);

    // -----------------------------------------------------------------------
    // 5. DRAG-TO-PLACE DROP TARGET RETICLE ON WATER SURFACE
    // -----------------------------------------------------------------------
    const targetGeo = new THREE.PlaneGeometry(2.4, 2.4);
    targetGeo.rotateX(-Math.PI / 2);
    this.dropTargetMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#80f2dc') },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;

        void main() {
          if (uOpacity < 0.005) discard;
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float pulse = fract(uTime * 0.95);
          float outerR = 0.28 + pulse * 0.62;
          float outerRing = exp(-pow((r - outerR) / 0.045, 2.0)) * (1.0 - pulse);
          float mainRing = exp(-pow((r - 0.36) / 0.028, 2.0));
          float innerGlow = exp(-r * r * 14.0) * 0.32;

          float alpha = (outerRing * 0.65 + mainRing * 0.88 + innerGlow) * uOpacity;
          vec3 col = mix(uColor, vec3(1.0), mainRing * 0.5);
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
        }
      `,
    });
    this.dropTargetMesh = new THREE.Mesh(targetGeo, this.dropTargetMat);
    this.dropTargetMesh.position.y = 0.05;
    this.dropTargetMesh.visible = false;
    this.dropTargetMesh.renderOrder = 15;
    this.group.add(this.dropTargetMesh);
  }

  public setRainActive(active: boolean): void {
    this.rainActive = active;
  }

  public isRainActive(): boolean {
    return this.rainActive;
  }

  public setWhirlpoolInteraction(hovered: boolean, dragging: boolean): void {
    this.whirlpoolDragging = dragging;
    this.whirlpoolMat.uniforms.uDragging.value = dragging ? 1 : 0;
    this.whirlpoolHover = hovered ? 1 : 0;
  }

  public setDropTarget(visible: boolean, worldX = 0, worldZ = 0, accentHex = '#80f2dc'): void {
    this.dropTargetVisible = visible;
    if (visible) {
      this.dropTargetMesh.position.set(worldX, 0.05, worldZ);
      this.dropTargetMat.uniforms.uColor.value.set(accentHex);
      this.dropTargetMesh.visible = true;
    }
  }

  /**
   * Launches a joyful splash plume + parabolic flying droplets at (worldX, worldZ).
   */
  public triggerSplash(worldX: number, worldZ: number, intensity = 1.0): void {
    // Spawn crown burst
    for (let i = 0; i < this.maxCrowns; i++) {
      if (!this.crowns[i].active) {
        this.crowns[i].active = true;
        this.crowns[i].x = worldX;
        this.crowns[i].z = worldZ;
        this.crowns[i].age = 0;
        this.crowns[i].duration = 0.42 + intensity * 0.14;
        this.crowns[i].maxRadius = 1.15 + intensity * 0.72;
        this.crownMeshes[i].visible = true;
        break;
      }
    }

    // Spawn glistening parabolic flying droplets!
    const count = Math.round(24 + intensity * 16);
    let spawned = 0;
    for (let i = 0; i < this.maxDroplets && spawned < count; i++) {
      const d = this.droplets[i];
      if (d.active) continue;
      const angle = (spawned / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const speedH = (0.75 + Math.random() * 1.95) * Math.sqrt(intensity);
      d.active = true;
      d.x = worldX + Math.cos(angle) * (0.08 + Math.random() * 0.18);
      d.y = 0.06;
      d.z = worldZ + Math.sin(angle) * (0.08 + Math.random() * 0.18);
      d.vx = Math.cos(angle) * speedH;
      d.vy = (2.6 + Math.random() * 3.1) * Math.sqrt(intensity);
      d.vz = Math.sin(angle) * speedH;
      d.size = (0.028 + Math.random() * 0.042) * Math.sqrt(intensity);
      d.life = 0;
      d.maxLife = 0.65 + Math.random() * 0.45;
      d.secondaryRipple = spawned % 3 === 0; // 1/3 of droplets create delicate secondary splash rings on landing!
      spawned++;
    }
  }

  private triggerRainMicroSplash(worldX: number, worldZ: number): void {
    // 2 tiny micro droplets jumping up from raindrop impact
    let spawned = 0;
    for (let i = 0; i < this.maxDroplets && spawned < 2; i++) {
      const d = this.droplets[i];
      if (d.active) continue;
      const a = Math.random() * Math.PI * 2;
      d.active = true;
      d.x = worldX;
      d.y = 0.02;
      d.z = worldZ;
      d.vx = Math.cos(a) * (0.28 + Math.random() * 0.45);
      d.vy = 1.15 + Math.random() * 0.85;
      d.vz = Math.sin(a) * (0.28 + Math.random() * 0.45);
      d.size = 0.018 + Math.random() * 0.014;
      d.life = 0;
      d.maxLife = 0.25;
      d.secondaryRipple = false;
      spawned++;
    }
  }

  public update(
    dt: number,
    elapsed: number,
    bounds: PondBounds,
    waterSim: WaterSimulation,
  ): void {
    // 1. Update flying droplets
    let activeDrops = 0;
    for (const d of this.droplets) {
      if (!d.active) continue;
      d.life += dt;
      d.vy -= 14.8 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;

      if (d.y <= 0 && d.vy < 0) {
        if (d.secondaryRipple) {
          waterSim.disturb(d.x, d.z, 0.22, -0.042, 0.05);
        }
        d.active = false;
        continue;
      }
      if (d.life > d.maxLife) {
        d.active = false;
        continue;
      }

      // Elongate droplet subtly along velocity vector for fluid photographic motion
      const stretch = 1 + Math.min(1.4, Math.abs(d.vy) * 0.16);
      this.dummy.position.set(d.x, d.y, d.z);
      this.dummy.rotation.set(0, 0, 0);
      this.dummy.scale.set(d.size, d.size * stretch, d.size);
      this.dummy.updateMatrix();
      this.dropletMesh.setMatrixAt(activeDrops, this.dummy.matrix);
      activeDrops++;
    }
    this.dropletMesh.count = activeDrops;
    if (activeDrops > 0) {
      this.dropletMesh.instanceMatrix.needsUpdate = true;
    }

    // 2. Update splash crown plumes
    for (let i = 0; i < this.maxCrowns; i++) {
      const c = this.crowns[i];
      if (!c.active) continue;
      c.age += dt;
      const p = c.age / c.duration;
      if (p >= 1) {
        c.active = false;
        this.crownMeshes[i].visible = false;
        continue;
      }
      const mesh = this.crownMeshes[i];
      const mat = mesh.material as THREE.ShaderMaterial;
      mat.uniforms.uProgress.value = p;
      const scale = c.maxRadius * (0.45 + 0.55 * Math.sqrt(p));
      mesh.position.set(c.x, 0.04 + Math.sin(p * Math.PI) * 0.06, c.z);
      mesh.scale.set(scale, 1, scale);
    }

    // 3. Update rain intensity, streaks, and stochastic surface drop ripples
    const targetRain = this.rainActive ? 1.0 : 0.0;
    this.rainIntensity += (targetRain - this.rainIntensity) * Math.min(1, dt * 2.4);
    if (!this.rainActive && this.rainIntensity < 0.004) {
      this.rainIntensity = 0;
    }

    if (this.rainIntensity > 0.005) {
      this.rainLines.visible = true;
      this.rainMaterial.opacity = this.rainIntensity * 0.58;

      const windX = 1.6;
      const windZ = 0.7;
      const posAttr = this.rainLines.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const spanX = bounds.halfWidth * 1.15;
      const spanZ = bounds.halfDepth * 1.15;

      for (let i = 0; i < this.rainCount; i++) {
        const s = this.rainStreaks[i];
        s.x += windX * dt;
        s.z += windZ * dt;
        s.y -= s.speed * dt;
        if (s.y < -0.2) {
          s.y = 10 + Math.random() * 6;
          s.x = (Math.random() * 2 - 1) * spanX;
          s.z = (Math.random() * 2 - 1) * spanZ;
        }
        const o = i * 6;
        arr[o] = s.x;
        arr[o + 1] = s.y;
        arr[o + 2] = s.z;
        arr[o + 3] = s.x - windX * 0.032 * s.len;
        arr[o + 4] = s.y + s.len;
        arr[o + 5] = s.z - windZ * 0.032 * s.len;
      }
      posAttr.needsUpdate = true;

      // Stochastic raindrop water impacts
      const dropsPerSec = 34 * this.rainIntensity;
      this.rainImpactAccum += dt * dropsPerSec;
      let triggeredAudio = false;
      while (this.rainImpactAccum >= 1) {
        this.rainImpactAccum -= 1;
        const rx = (Math.random() * 2 - 1) * bounds.halfWidth * 0.96;
        const rz = (Math.random() * 2 - 1) * bounds.halfDepth * 0.96;
        const strength = 0.055 + Math.random() * 0.065;
        waterSim.disturb(rx, rz, 0.24, -strength, 0.08);
        if (Math.random() < 0.35) {
          this.triggerRainMicroSplash(rx, rz);
        }
        if (!triggeredAudio && Math.random() < 0.16) {
          this.callbacks.onRainDrop?.();
          triggeredAudio = true;
        }
      }
    } else {
      this.rainLines.visible = false;
    }

    // 4. Update whirlpool visual overlay & grab ring
    const w = waterSim.whirlpool;
    if (w.strength > 0.005) {
      this.whirlpoolOverlay.visible = true;
      const surfaceCenter = waterSim.sampleHeight(w.x, w.z);
      this.whirlpoolOverlay.position.set(w.x, surfaceCenter + 0.06, w.z);
      const scale = w.radius / 3.1;
      this.whirlpoolOverlay.scale.set(scale, 1, scale);
      this.whirlpoolMat.uniforms.uTime.value = elapsed;
      this.whirlpoolMat.uniforms.uStrength.value = w.strength;
      this.whirlpoolMat.uniforms.uSpin.value = w.spinSign;
      const curHover = this.whirlpoolMat.uniforms.uHover.value as number;
      this.whirlpoolMat.uniforms.uHover.value =
        curHover + (this.whirlpoolHover - curHover) * Math.min(1, dt * 10);
      this.whirlpoolMat.uniforms.uDragging.value = this.whirlpoolDragging ? 1 : 0;
    } else {
      this.whirlpoolOverlay.visible = false;
    }

    // 5. Update drag-to-place target reticle
    this.dropTargetMat.uniforms.uTime.value = elapsed;
    const curOp = this.dropTargetMat.uniforms.uOpacity.value as number;
    const targetOp = this.dropTargetVisible ? 1 : 0;
    const nextOp = curOp + (targetOp - curOp) * Math.min(1, dt * 14);
    this.dropTargetMat.uniforms.uOpacity.value = nextOp;
    if (nextOp < 0.01 && !this.dropTargetVisible) {
      this.dropTargetMesh.visible = false;
    }
  }

  public dispose(): void {
    this.dropletMesh.geometry.dispose();
    (this.dropletMesh.material as THREE.Material).dispose();
    for (const m of this.crownMeshes) {
      (m.material as THREE.Material).dispose();
    }
    if (this.crownMeshes[0]) this.crownMeshes[0].geometry.dispose();
    this.rainLines.geometry.dispose();
    this.rainMaterial.dispose();
    this.whirlpoolOverlay.geometry.dispose();
    this.whirlpoolMat.dispose();
    this.dropTargetMesh.geometry.dispose();
    this.dropTargetMat.dispose();
  }
}
