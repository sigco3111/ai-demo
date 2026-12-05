import * as THREE from 'three';
import { WaterSimulation } from '../sim/WaterSimulation';
import { createPondFloorTextures } from '../textures/PondTextures';

interface Bubble {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vy: number;
  wobblePhase: number;
  size: number;
  life: number;
}

/**
 * Builds the entire pond visual environment:
 *  - Sculpted pebble/sand pond floor with dynamic sunlit Voronoi/wave caustics coupled to water ripples
 *  - Subtle submerged perimeter river stones for realistic depth framing
 *  - Suspended underwater light motes & rising plunge bubbles
 *  - Displaced Water Surface mesh with screen-space refraction, chromatic dispersion, Fresnel sky/sun glints, and foam
 */
export class PondEnvironment {
  public readonly floorMesh: THREE.Mesh;
  public readonly floorMaterial: THREE.ShaderMaterial;
  public readonly waterMesh: THREE.Mesh;
  public readonly waterMaterial: THREE.ShaderMaterial;
  public readonly stonesMesh: THREE.InstancedMesh;
  public readonly motesPoints: THREE.Points;
  public readonly bubblesMesh: THREE.InstancedMesh;

  private readonly floorAlbedo: THREE.CanvasTexture;
  private readonly floorBump: THREE.CanvasTexture;

  private readonly motesCount = 130;
  private readonly motePositions: Float32Array;
  private readonly moteSeeds: Float32Array;

  private readonly maxBubbles = 96;
  private readonly bubbles: Bubble[] = [];
  private readonly dummy = new THREE.Object3D();
  private readonly currentVec = new THREE.Vector2();

  private halfWidth: number;
  private halfDepth: number;
  private readonly floorY: number;

  constructor(
    waterSim: WaterSimulation,
    underwaterTexture: THREE.Texture,
    halfWidth: number,
    halfDepth: number,
    floorY: number,
    sunDir: THREE.Vector3,
  ) {
    this.halfWidth = halfWidth;
    this.halfDepth = halfDepth;
    this.floorY = floorY;

    const { albedoMap, bumpMap } = createPondFloorTextures();
    this.floorAlbedo = albedoMap;
    this.floorBump = bumpMap;

    // -----------------------------------------------------------------------
    // 1. POND FLOOR WITH DYNAMIC CAUSTICS & DEPTH ABSORPTION
    // -----------------------------------------------------------------------
    const floorGeo = new THREE.PlaneGeometry(1, 1, 64, 48);
    floorGeo.rotateX(-Math.PI / 2);

    this.floorMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uAlbedo: { value: this.floorAlbedo },
        uBump: { value: this.floorBump },
        uWaterMap: { value: waterSim.texture },
        uPondHalfSize: { value: new THREE.Vector2(halfWidth, halfDepth) },
        uTime: { value: 0 },
        uSunDir: { value: sunDir.clone().normalize() },
        uFloorY: { value: floorY },
        uRainIntensity: { value: 0 },
        uWhirlpool: { value: new THREE.Vector4(0, 0, 0, waterSim.whirlpool.radius) },
      },
      vertexShader: /* glsl */ `
        uniform vec2 uPondHalfSize;
        uniform float uFloorY;

        varying vec3 vWorldPos;
        varying vec2 vPondUv;

        void main() {
          // Subtle sculpted organic pond bed relief (slightly deeper bowl in center)
          vec2 localXZ = position.xz; // [-0.5 .. 0.5]
          vec2 worldXZ = localXZ * uPondHalfSize * 2.4;
          float radial = length(localXZ * 2.0);
          float bowl = smoothstep(0.35, 1.35, radial) * 0.48;
          float micro = sin(worldXZ.x * 0.45) * cos(worldXZ.y * 0.42) * 0.12;
          vec3 worldPos = vec3(worldXZ.x, uFloorY + bowl + micro, worldXZ.y);

          vWorldPos = worldPos;
          vPondUv = worldPos.xz / (uPondHalfSize * 2.0) + 0.5;
          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uAlbedo;
        uniform sampler2D uBump;
        uniform sampler2D uWaterMap;
        uniform vec2 uPondHalfSize;
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uRainIntensity;
        uniform vec4 uWhirlpool; // x, z, strength, radius

        varying vec3 vWorldPos;
        varying vec2 vPondUv;

        // Smooth procedural hash & Voronoi-style crisp aquatic caustics
        vec2 hash22(vec2 p) {
          p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
          return fract(sin(p) * 43758.5453123);
        }

        // Domain-warped organic liquid caustic network (silky curved sunlit water ribbons!)
        float voronoiCaustic(vec2 x, float t) {
          vec2 warp = vec2(
            sin(x.y * 1.65 + t * 0.68) + 0.5 * cos(x.x * 1.1 - t * 0.52),
            cos(x.x * 1.55 - t * 0.62) + 0.5 * sin(x.y * 1.2 + t * 0.48)
          ) * 0.28;
          vec2 p = x + warp;
          vec2 n = floor(p);
          vec2 f = fract(p);
          float md1 = 8.0;
          float md2 = 8.0;
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 o = hash22(n + g);
              o = 0.5 + 0.43 * sin(t * 0.85 + 6.2831 * o);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < md1) {
                md2 = md1;
                md1 = d;
              } else if (d < md2) {
                md2 = d;
              }
            }
          }
          float edge = sqrt(md2) - sqrt(md1);
          return pow(clamp(1.0 - edge * 2.15, 0.0, 1.0), 3.1);
        }

        void main() {
          // Dual-scale seamless pebble sampling eliminates any repeating tile feel
          vec2 uv1 = vWorldPos.xz * 0.16;
          vec2 uv2 = (vWorldPos.xz * 0.075) * mat2(0.8, -0.6, 0.6, 0.8) + vec2(3.1, 1.7);
          vec3 col1 = texture2D(uAlbedo, uv1).rgb;
          vec3 col2 = texture2D(uAlbedo, uv2).rgb;
          vec3 baseStone = mix(col1, col2, 0.34);

          // Pebble normal relief from bump map
          float bC = texture2D(uBump, uv1).r;
          float bX = texture2D(uBump, uv1 + vec2(0.004, 0.0)).r;
          float bZ = texture2D(uBump, uv1 + vec2(0.0, 0.004)).r;
          vec3 stoneN = normalize(vec3((bC - bX) * 2.6, 1.0, (bC - bZ) * 2.6));

          // Sample live interactive water surface above this floor point (offset slightly toward sun!)
          vec3 sun = normalize(uSunDir);
          float depth = max(0.25, -vWorldPos.y);
          vec2 sunOffset = (sun.xz / max(0.45, sun.y)) * depth * 0.42;
          vec2 sampleWorldXZ = vWorldPos.xz + sunOffset;
          vec2 waterUv = clamp(sampleWorldXZ / (uPondHalfSize * 2.0) + 0.5, 0.003, 0.997);
          vec4 waterData = texture2D(uWaterMap, waterUv);
          vec2 slope = waterData.gb / (1.0 + length(waterData.gb) * 0.5);

          // Refract caustic coordinates dynamically using live wave slopes!
          vec2 cPos = sampleWorldXZ * 0.48 + slope * 1.15;
          // Subtle swirling distortion near whirlpool
          if (uWhirlpool.z > 0.01) {
            vec2 dw = sampleWorldXZ - uWhirlpool.xy;
            float rw = length(dw);
            float swirl = exp(-rw * rw / (uWhirlpool.w * uWhirlpool.w * 0.72)) * uWhirlpool.z;
            float ang = swirl * 1.7;
            float cs = cos(ang);
            float sn = sin(ang);
            cPos += mat2(cs, -sn, sn, cs) * dw * 0.24 * swirl;
          }

          // Dual-layer liquid sunlight Voronoi caustics
          float c1 = voronoiCaustic(cPos + vec2(uTime * 0.11, -uTime * 0.08), uTime * 0.9);
          float c2 = voronoiCaustic(cPos * 1.42 - vec2(uTime * 0.13, uTime * 0.10), uTime * 1.15 + 2.4);
          float waveFocus = clamp(length(slope) * 1.15, 0.0, 0.75);
          float causticIntensity = (c1 * 0.62 + c2 * 0.44) * (1.0 + waveFocus * 0.65);
          causticIntensity *= 1.0 - uRainIntensity * 0.65;

          // Warm dappled sunlight shafts filtering through foliage onto the pond bed
          float sunShaft1 = 0.5 + 0.5 * sin(vWorldPos.x * 0.24 + vWorldPos.z * 0.16 + uTime * 0.14);
          float sunShaft2 = 0.5 + 0.5 * cos(vWorldPos.x * 0.15 - vWorldPos.z * 0.28 - uTime * 0.11);
          float dapple = 0.84 + 0.30 * (sunShaft1 * 0.6 + sunShaft2 * 0.4);
          float ndl = max(dot(stoneN, sun), 0.42);

          vec3 sunLight = mix(vec3(1.22, 1.18, 1.04), vec3(0.84, 0.95, 0.98), uRainIntensity * 0.62);
          vec3 litStone = baseStone * (0.86 + 0.92 * ndl * dapple) * sunLight;

          // Luminous sunlit turquoise-gold caustics shimmering brightly across the pebbles
          vec3 causticColor = vec3(0.56, 0.98, 0.90) * 0.86 + vec3(0.36, 0.32, 0.10) * c1;
          litStone += causticColor * causticIntensity * (0.52 + 0.42 * ndl) * dapple;

          // Bright crystal-clear turquoise-green Beer-Lambert underwater depth tinting
          vec3 absorption = exp(-depth * vec3(0.175, 0.056, 0.054));
          vec3 turquoiseScatter = mix(vec3(0.135, 0.55, 0.56), vec3(0.088, 0.36, 0.40), uRainIntensity * 0.5);
          float scatterAmt = 1.0 - exp(-depth * 0.185);

          vec3 color = litStone * absorption;
          color = mix(color, turquoiseScatter, clamp(scatterAmt * 0.48, 0.0, 0.52));

          // Soft natural basin vignette near extreme edges (kept airy and luminous)
          vec2 normEdge = (vPondUv - 0.5) * 2.0;
          float edgeVig = smoothstep(0.78, 1.36, length(normEdge * vec2(0.92, 0.96)));
          color *= 1.0 - edgeVig * 0.18;

          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });

    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMaterial);
    this.floorMesh.frustumCulled = false;

    // -----------------------------------------------------------------------
    // 2. SUBMERGED SCULPTED RIVER BOULDERS (smooth wet mineral cobbles!)
    // -----------------------------------------------------------------------
    const stoneGeo = new THREE.IcosahedronGeometry(1, 3);
    const sPos = stoneGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const vx = sPos.getX(i);
      const vy = sPos.getY(i);
      const vz = sPos.getZ(i);
      const bump =
        1.0 +
        0.09 * Math.sin(vx * 2.4 + vz * 1.9) * Math.cos(vy * 2.1) +
        0.04 * Math.cos(vx * 4.5 - vz * 3.8);
      // Naturally flattened smooth river cobble embedded cleanly into the pond bed
      const flatY = vy > 0 ? vy * 0.34 : vy * 0.18;
      sPos.setXYZ(i, vx * bump, flatY * bump, vz * 0.84 * bump);
    }
    stoneGeo.computeVertexNormals();

    const stoneMat = new THREE.ShaderMaterial({
      uniforms: {
        uAlbedo: { value: this.floorAlbedo },
        uTime: this.floorMaterial.uniforms.uTime,
        uSunDir: this.floorMaterial.uniforms.uSunDir,
        uRainIntensity: this.floorMaterial.uniforms.uRainIntensity,
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vColorTint;

        void main() {
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          float h = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
          vColorTint = mix(vec3(0.38, 0.46, 0.45), vec3(0.56, 0.61, 0.54), h);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uAlbedo;
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uRainIntensity;

        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying vec3 vColorTint;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 L = normalize(uSunDir);
          float ndl = max(dot(N, L), 0.30);

          // Procedural mineral river-stone grain sampled smoothly in world space
          vec3 grain = texture2D(uAlbedo, vWorldPos.xz * 0.32).rgb;
          float mottle = 0.5 + 0.5 * sin(vWorldPos.x * 3.8 + sin(vWorldPos.z * 3.2)) * cos(vWorldPos.z * 2.9);
          float moss = smoothstep(0.62, 0.94, N.y) * smoothstep(0.35, 0.85, mottle);

          vec3 base = mix(vColorTint * 0.72 + grain * 0.52, vec3(0.32, 0.50, 0.40), moss * 0.45);

          // Gentle caustic light ribbons rippling across smooth submerged stones
          vec2 cp = vWorldPos.xz * 1.45;
          float c = sin(cp.x + sin(cp.y + uTime * 0.95) * 0.85) * cos(cp.y - cos(cp.x - uTime * 0.8) * 0.85);
          float caust = pow(clamp(1.0 - abs(c), 0.0, 1.0), 4.2) * max(0.0, N.y) * (1.0 - uRainIntensity * 0.65);

          vec3 sunLight = mix(vec3(1.18, 1.15, 1.02), vec3(0.84, 0.94, 0.98), uRainIntensity * 0.62);
          vec3 col = base * (0.72 + 0.86 * ndl) * sunLight + vec3(0.58, 0.98, 0.90) * caust * 0.32;

          float depth = max(0.35, -vWorldPos.y);
          vec3 absorption = exp(-depth * vec3(0.175, 0.056, 0.054));
          vec3 scatter = mix(vec3(0.135, 0.55, 0.56), vec3(0.088, 0.36, 0.40), uRainIntensity * 0.5);
          col = mix(col * absorption, scatter, clamp((1.0 - exp(-depth * 0.185)) * 0.48, 0.0, 0.52));

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.stonesMesh = new THREE.InstancedMesh(stoneGeo, stoneMat, 18);
    this.stonesMesh.frustumCulled = false;
    this.layoutSubmergedStones();

    // -----------------------------------------------------------------------
    // 3. SUSPENDED UNDERWATER MOTES (adds subtle volumetric depth!)
    // -----------------------------------------------------------------------
    this.motePositions = new Float32Array(this.motesCount * 3);
    this.moteSeeds = new Float32Array(this.motesCount * 3);
    for (let i = 0; i < this.motesCount; i++) {
      this.motePositions[i * 3] = (Math.random() * 2 - 1) * halfWidth * 1.1;
      this.motePositions[i * 3 + 1] = -(0.35 + Math.random() * (Math.abs(floorY) - 0.65));
      this.motePositions[i * 3 + 2] = (Math.random() * 2 - 1) * halfDepth * 1.1;
      this.moteSeeds[i * 3] = Math.random() * Math.PI * 2;
      this.moteSeeds[i * 3 + 1] = 0.6 + Math.random() * 1.4;
      this.moteSeeds[i * 3 + 2] = 0.25 + Math.random() * 0.75;
    }

    const motesGeo = new THREE.BufferGeometry();
    motesGeo.setAttribute('position', new THREE.BufferAttribute(this.motePositions, 3));
    motesGeo.setAttribute('aSeed', new THREE.BufferAttribute(this.moteSeeds, 3));

    const motesMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: this.floorMaterial.uniforms.uTime,
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aSeed;
        uniform float uTime;
        uniform float uPixelRatio;

        varying float vAlpha;

        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float depthFade = smoothstep(-3.4, -0.3, position.y);
          float twinkle = 0.55 + 0.45 * sin(uTime * aSeed.y + aSeed.x);
          vAlpha = (0.14 + 0.22 * depthFade) * twinkle * aSeed.z;
          gl_PointSize = (18.0 + 18.0 * depthFade) * aSeed.z * uPixelRatio / max(4.0, -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = dot(c, c) * 4.0;
          if (r > 1.0) discard;
          float soft = pow(1.0 - r, 2.2);
          gl_FragColor = vec4(0.76, 0.98, 0.92, soft * vAlpha);
        }
      `,
    });

    this.motesPoints = new THREE.Points(motesGeo, motesMat);
    this.motesPoints.frustumCulled = false;

    // -----------------------------------------------------------------------
    // 4. RISING PLUNGE AIR BUBBLES (spawned when koi dive!)
    // -----------------------------------------------------------------------
    const bubbleGeo = new THREE.SphereGeometry(1, 10, 8);
    const bubbleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSunDir: this.floorMaterial.uniforms.uSunDir,
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          float rim = pow(1.0 - max(dot(N, V), 0.0), 2.1);
          float spec = pow(max(dot(reflect(-L, N), V), 0.0), 40.0);
          vec3 col = mix(vec3(0.62, 0.96, 0.95), vec3(1.0), spec + rim * 0.45);
          float alpha = clamp(rim * 0.65 + spec * 0.95 + 0.12, 0.0, 0.85);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    this.bubblesMesh = new THREE.InstancedMesh(bubbleGeo, bubbleMat, this.maxBubbles);
    this.bubblesMesh.count = 0;
    this.bubblesMesh.frustumCulled = false;
    for (let i = 0; i < this.maxBubbles; i++) {
      this.bubbles.push({
        active: false,
        x: 0,
        y: -10,
        z: 0,
        vy: 1,
        wobblePhase: 0,
        size: 0.05,
        life: 0,
      });
    }

    // -----------------------------------------------------------------------
    // 5. WATER SURFACE WITH TRUE REFRACTION, FRESNEL & SURFACE DEPRESSION
    // -----------------------------------------------------------------------
    const waterGeo = new THREE.PlaneGeometry(1, 1, 140, 100);
    waterGeo.rotateX(-Math.PI / 2);

    this.waterMaterial = new THREE.ShaderMaterial({
      transparent: false,
      depthWrite: true,
      uniforms: {
        uUnderwaterTex: { value: underwaterTexture },
        uWaterMap: { value: waterSim.texture },
        uPondHalfSize: { value: new THREE.Vector2(halfWidth, halfDepth) },
        uTime: { value: 0 },
        uSunDir: { value: sunDir.clone().normalize() },
        uRainIntensity: { value: 0 },
        uWhirlpool: { value: new THREE.Vector4(0, 0, 0, waterSim.whirlpool.radius) },
      },
      vertexShader: /* glsl */ `
        uniform sampler2D uWaterMap;
        uniform vec2 uPondHalfSize;

        varying vec3 vWorldPos;
        varying vec2 vWaterUv;
        varying vec4 vClipPos;
        varying float vSurfaceHeight;

        void main() {
          vec2 worldXZ = position.xz * uPondHalfSize * 2.04;
          vec2 waterUv = clamp(worldXZ / (uPondHalfSize * 2.0) + 0.5, 0.002, 0.998);
          float h = texture2D(uWaterMap, waterUv).r;

          vec3 worldPos = vec3(worldXZ.x, h, worldXZ.y);
          vWorldPos = worldPos;
          vWaterUv = waterUv;
          vSurfaceHeight = h;

          vec4 clipPos = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
          vClipPos = clipPos;
          gl_Position = clipPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uUnderwaterTex;
        uniform sampler2D uWaterMap;
        uniform vec2 uPondHalfSize;
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uRainIntensity;
        uniform vec4 uWhirlpool;

        varying vec3 vWorldPos;
        varying vec2 vWaterUv;
        varying vec4 vClipPos;
        varying float vSurfaceHeight;

        // Subtle ambient sunlit breeze capillary micro-ripples
        vec2 ambientMicroSlope(vec2 p, float t) {
          float w1 = sin(p.x * 1.45 + p.y * 0.9 + t * 1.15);
          float w2 = cos(p.x * 0.85 - p.y * 1.65 + t * 0.92);
          float w3 = sin((p.x - p.y) * 2.3 - t * 1.55) * 0.45;
          float dx = cos(p.x * 1.45 + p.y * 0.9 + t * 1.15) * 0.018
                   - sin(p.x * 0.85 - p.y * 1.65 + t * 0.92) * 0.014
                   + cos((p.x - p.y) * 2.3 - t * 1.55) * 0.012;
          float dz = cos(p.x * 1.45 + p.y * 0.9 + t * 1.15) * 0.012
                   + sin(p.x * 0.85 - p.y * 1.65 + t * 0.92) * 0.018
                   - cos((p.x - p.y) * 2.3 - t * 1.55) * 0.012;
          return vec2(dx, dz) * (1.0 + 0.08 * (w1 + w2 + w3));
        }

        // Procedural sunlit courtyard sky + leafy canopy hint for realistic Fresnel reflection
        vec3 sampleSkyCanopy(vec3 R, vec3 sunDir, float rain) {
          float up = clamp(R.y, 0.0, 1.0);
          vec3 zenithClear = vec3(0.58, 0.88, 0.91);
          vec3 horizonClear = vec3(0.86, 0.98, 0.96);
          vec3 skyClear = mix(horizonClear, zenithClear, pow(up, 0.65));

          vec3 skyRain = mix(vec3(0.46, 0.59, 0.63), vec3(0.32, 0.44, 0.49), pow(up, 0.7));
          vec3 sky = mix(skyClear, skyRain, rain * 0.72);

          // Soft sunlit cloud / courtyard canopy dappling
          vec2 domeUv = R.xz / max(0.25, R.y + 0.35);
          float foliage = sin(domeUv.x * 2.4 + uTime * 0.08) * cos(domeUv.y * 2.1 - uTime * 0.06);
          sky = mix(sky, sky * vec3(0.84, 0.95, 0.88), smoothstep(0.2, 0.9, foliage) * 0.18 * (1.0 - rain * 0.5));

          // Soft sun halo glow (refined, never blows out the pond)
          float sunAlign = max(dot(R, sunDir), 0.0);
          sky += vec3(1.0, 0.97, 0.86) * pow(sunAlign, 28.0) * 0.14 * (1.0 - rain * 0.75);
          return sky;
        }

        void main() {
          vec4 sim = texture2D(uWaterMap, vWaterUv);
          // Soft hyperbolic slope compression prevents harsh white clipping when many splashes overlap
          vec2 simSlope = sim.gb / (1.0 + length(sim.gb) * 0.56);
          float foam = sim.a;

          vec2 micro = ambientMicroSlope(vWorldPos.xz, uTime) * (1.0 + uRainIntensity * 0.6);
          vec2 totalSlope = simSlope * 1.18 + micro;

          vec3 N = normalize(vec3(-totalSlope.x, 1.0, -totalSlope.y));
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          vec3 R = reflect(-V, N);

          // Screen UV from clip space
          vec2 screenUv = (vClipPos.xy / vClipPos.w) * 0.5 + 0.5;

          // Physical refraction offset with gentle chromatic dispersion on ripples!
          vec2 refractOffset = N.xz * 0.056;
          vec2 uvR = clamp(screenUv + refractOffset * 1.055, 0.002, 0.998);
          vec2 uvG = clamp(screenUv + refractOffset * 1.000, 0.002, 0.998);
          vec2 uvB = clamp(screenUv + refractOffset * 0.945, 0.002, 0.998);

          vec3 refracted = vec3(
            texture2D(uUnderwaterTex, uvR).r,
            texture2D(uUnderwaterTex, uvG).g,
            texture2D(uUnderwaterTex, uvB).b
          );

          // Clear turquoise-green water sheen & subtle depression darkening inside plunge craters / vortex funnel
          float depression = max(0.0, -vSurfaceHeight);
          refracted *= 1.0 - clamp(depression * 0.36, 0.0, 0.20);
          refracted = mix(refracted, refracted * vec3(0.92, 1.05, 1.03), 0.24);

          // Schlick Fresnel reflection (crystal-clear center, delicate sky-tinted ripple slopes)
          float cosTheta = max(dot(N, V), 0.0);
          float fresnel = 0.028 + 0.42 * pow(1.0 - cosTheta, 4.2);
          float slopeGleam = clamp(length(simSlope) * 0.28, 0.0, 0.24);
          float reflMix = clamp(fresnel + slopeGleam * 0.48, 0.025, 0.44);

          vec3 skyRefl = sampleSkyCanopy(R, L, uRainIntensity);
          vec3 color = mix(refracted, skyRefl, reflMix);

          // Sparkling sunlit diamond glints along tilted ripple crests (controlled, silky, never blown-out)
          vec3 H = normalize(L + V);
          float specBroad = pow(max(dot(N, H), 0.0), 42.0) * 0.085;
          float specSharp = pow(max(dot(N, H), 0.0), 190.0) * 0.58;
          // Delicate turquoise-white crest rim highlight makes ripples read crisply anywhere on the pond
          float rippleRim = pow(clamp(length(simSlope) * 0.82, 0.0, 1.0), 1.75) * 0.13;
          vec3 sunTint = mix(vec3(1.06, 1.02, 0.90), vec3(0.76, 0.89, 0.94), uRainIntensity * 0.65);

          vec3 specTotal = sunTint * (specBroad + specSharp) * (1.0 - uRainIntensity * 0.45);
          // Soft knee clamp on highlights so ripples gleam like liquid glass instead of harsh white rings
          color += specTotal / (vec3(1.0) + specTotal * 0.65);
          color += vec3(0.70, 0.96, 0.94) * rippleRim;

          // Delicate aerated white-aqua foam on active splashes & whirlpool ridges
          if (foam > 0.01) {
            float lace =
              0.62 +
              0.38 * sin(vWorldPos.x * 9.0 + uTime * 3.0) * cos(vWorldPos.z * 9.0 - uTime * 2.5);
            float foamMask = smoothstep(0.10, 0.88, foam * (0.72 + 0.42 * lace));
            vec3 foamCol = mix(vec3(0.80, 0.97, 0.96), vec3(0.96, 1.0, 0.99), foamMask);
            color = mix(color, foamCol, clamp(foamMask * 0.52, 0.0, 0.56));
          }

          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });

    this.waterMesh = new THREE.Mesh(waterGeo, this.waterMaterial);
    this.waterMesh.frustumCulled = false;
  }

  private layoutSubmergedStones(): void {
    const count = this.stonesMesh.count;
    // Deterministic seeded stone placement around outer pond perimeter & subtle bed corners
    let seed = 7331;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.28;
      // Tuck natural wet river cobbles gracefully around outer perimeter shelf, keeping center wide open
      const ring = i < 14 ? 0.84 + rand() * 0.24 : 0.62 + rand() * 0.22;
      const x = Math.cos(angle) * this.halfWidth * ring;
      const z = Math.sin(angle) * this.halfDepth * ring;
      const s = i < 14 ? 0.52 + rand() * 0.68 : 0.32 + rand() * 0.36;

      this.dummy.position.set(x, this.floorY + 0.04 + (i < 14 ? 0.14 : 0), z);
      this.dummy.rotation.set((rand() - 0.5) * 0.14, rand() * Math.PI * 2, (rand() - 0.5) * 0.14);
      this.dummy.scale.set(
        s * (0.95 + rand() * 0.42),
        s * (0.72 + rand() * 0.3),
        s * (0.85 + rand() * 0.4),
      );
      this.dummy.updateMatrix();
      this.stonesMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.stonesMesh.instanceMatrix.needsUpdate = true;
  }

  public resize(
    halfWidth: number,
    halfDepth: number,
    waterSim: WaterSimulation,
    underwaterTexture: THREE.Texture,
  ): void {
    this.halfWidth = halfWidth;
    this.halfDepth = halfDepth;
    this.floorMaterial.uniforms.uPondHalfSize.value.set(halfWidth, halfDepth);
    this.waterMaterial.uniforms.uPondHalfSize.value.set(halfWidth, halfDepth);
    this.floorMaterial.uniforms.uWaterMap.value = waterSim.texture;
    this.waterMaterial.uniforms.uWaterMap.value = waterSim.texture;
    this.waterMaterial.uniforms.uUnderwaterTex.value = underwaterTexture;
    this.layoutSubmergedStones();
  }

  public spawnBubble(x: number, y: number, z: number): void {
    for (const b of this.bubbles) {
      if (!b.active) {
        b.active = true;
        b.x = x;
        b.y = y;
        b.z = z;
        b.vy = 0.75 + Math.random() * 0.7;
        b.wobblePhase = Math.random() * Math.PI * 2;
        b.size = 0.025 + Math.random() * 0.045;
        b.life = 0;
        return;
      }
    }
  }

  public update(
    dt: number,
    elapsed: number,
    waterSim: WaterSimulation,
    rainIntensity: number,
  ): void {
    this.floorMaterial.uniforms.uTime.value = elapsed;
    this.waterMaterial.uniforms.uTime.value = elapsed;
    this.floorMaterial.uniforms.uRainIntensity.value = rainIntensity;
    this.waterMaterial.uniforms.uRainIntensity.value = rainIntensity;

    const w = waterSim.whirlpool;
    this.floorMaterial.uniforms.uWhirlpool.value.set(w.x, w.z, w.strength, w.radius);
    this.waterMaterial.uniforms.uWhirlpool.value.set(w.x, w.z, w.strength, w.radius);

    // Drift suspended underwater motes gently (and swirl with whirlpool!)
    const posAttr = this.motesPoints.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const limitX = this.halfWidth * 1.12;
    const limitZ = this.halfDepth * 1.12;

    for (let i = 0; i < this.motesCount; i++) {
      const i3 = i * 3;
      const seed = this.moteSeeds[i3];
      let x = arr[i3];
      let y = arr[i3 + 1];
      let z = arr[i3 + 2];

      waterSim.sampleCurrent(x, z, this.currentVec);
      x += (Math.sin(elapsed * 0.25 + seed) * 0.09 + this.currentVec.x * 0.65) * dt;
      z += (Math.cos(elapsed * 0.22 + seed * 1.3) * 0.09 + this.currentVec.y * 0.65) * dt;
      y += Math.sin(elapsed * 0.35 + seed * 2.1) * 0.04 * dt;

      if (x > limitX) x = -limitX;
      else if (x < -limitX) x = limitX;
      if (z > limitZ) z = -limitZ;
      else if (z < -limitZ) z = limitZ;

      arr[i3] = x;
      arr[i3 + 1] = THREE.MathUtils.clamp(y, this.floorY + 0.35, -0.3);
      arr[i3 + 2] = z;
    }
    posAttr.needsUpdate = true;

    // Update rising plunge bubbles
    let activeBubbles = 0;
    for (const b of this.bubbles) {
      if (!b.active) continue;
      b.life += dt;
      waterSim.sampleCurrent(b.x, b.z, this.currentVec);
      b.x += (Math.sin(b.life * 7.0 + b.wobblePhase) * 0.22 + this.currentVec.x * 0.5) * dt;
      b.z += (Math.cos(b.life * 6.2 + b.wobblePhase) * 0.22 + this.currentVec.y * 0.5) * dt;
      b.y += b.vy * dt;

      const surfaceY = waterSim.sampleHeight(b.x, b.z);
      if (b.y >= surfaceY - 0.04 || b.life > 3.2) {
        b.active = false;
        // Tiny bubble pop micro-ripple!
        waterSim.disturb(b.x, b.z, 0.18, 0.015, 0.03);
        continue;
      }

      this.dummy.position.set(b.x, b.y, b.z);
      this.dummy.rotation.set(0, 0, 0);
      this.dummy.scale.setScalar(b.size);
      this.dummy.updateMatrix();
      this.bubblesMesh.setMatrixAt(activeBubbles, this.dummy.matrix);
      activeBubbles++;
    }
    this.bubblesMesh.count = activeBubbles;
    if (activeBubbles > 0) {
      this.bubblesMesh.instanceMatrix.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.floorMesh.geometry.dispose();
    this.floorMaterial.dispose();
    this.waterMesh.geometry.dispose();
    this.waterMaterial.dispose();
    this.stonesMesh.geometry.dispose();
    (this.stonesMesh.material as THREE.Material).dispose();
    this.motesPoints.geometry.dispose();
    (this.motesPoints.material as THREE.Material).dispose();
    this.bubblesMesh.geometry.dispose();
    (this.bubblesMesh.material as THREE.Material).dispose();
    this.floorAlbedo.dispose();
    this.floorBump.dispose();
  }
}
