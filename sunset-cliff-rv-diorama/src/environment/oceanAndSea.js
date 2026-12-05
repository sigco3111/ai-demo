import * as THREE from 'three';
import { createToonMaterial, createCelMesh, SUN_DIRECTION } from '../materials/toonSystem.js';
import { BASE_HALF, WATER_LEVEL, getTerrainHeight } from './dioramaBase.js';

// Shared coordinates of coastal reefs & breakwater footprint for accurate shoreline foam baking
export const REEF_ROCKS = [
  { x: 9.6, z: 6.4, r: 1.22, h: 1.38, color: 0x6c6382 },
  { x: 10.6, z: 5.5, r: 0.76, h: 0.88, color: 0x7e728e },
  { x: 6.8, z: 10.2, r: 1.02, h: 1.10, color: 0x6e6685 },
  { x: 7.7, z: 10.7, r: 0.60, h: 0.68, color: 0x887992 },
  { x: 1.5, z: 10.5, r: 0.82, h: 0.92, color: 0x756b88 },
  { x: 6.9, z: -2.9, r: 0.86, h: 1.02, color: 0x6e6584 },
  { x: 10.4, z: -1.8, r: 0.70, h: 0.78, color: 0x796e8c },
  { x: 4.9, z: 6.1, r: 0.64, h: 0.74, color: 0x82758f },
];

// Breakwater pier segment for foam masking
export const BREAKWATER_START = new THREE.Vector2(5.2, -11.6);
export const BREAKWATER_END = new THREE.Vector2(9.1, -7.8);

function distToSegment(px, pz, a, b) {
  const vx = b.x - a.x;
  const vz = b.y - a.y;
  const wx = px - a.x;
  const wz = pz - a.y;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return Math.hypot(px - a.x, pz - a.y);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - b.x, pz - b.y);
  const t = c1 / c2;
  return Math.hypot(px - (a.x + t * vx), pz - (a.y + t * vz));
}

/**
 * Bakes a 128x128 water depth & obstacle-proximity DataTexture so the anime ocean shader
 * renders crisp animated shoreline foam rings around the cliff, cove beach, reefs, and breakwater.
 */
function createWaterDepthMap() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let iz = 0; iz < size; iz++) {
    const vz = iz / (size - 1);
    const z = -BASE_HALF + vz * (BASE_HALF * 2);
    for (let ix = 0; ix < size; ix++) {
      const vx = ix / (size - 1);
      const x = -BASE_HALF + vx * (BASE_HALF * 2);

      const terrainY = getTerrainHeight(x, z);
      let depth = WATER_LEVEL - terrainY; // >0 = water, <=0 = land

      // Account for reef rock footprints
      for (const r of REEF_ROCKS) {
        const d = Math.hypot(x - r.x, z - r.z) - r.r * 0.85;
        if (d < 0.75) {
          depth = Math.min(depth, Math.max(-0.2, d * 0.55));
        }
      }

      // Account for breakwater pier footprint
      const bwDist = distToSegment(x, z, BREAKWATER_START, BREAKWATER_END) - 0.95;
      if (bwDist < 0.85) {
        depth = Math.min(depth, Math.max(-0.2, bwDist * 0.55));
      }

      const normDepth = Math.max(0, Math.min(1, (depth + 0.15) / 1.1));
      const idx = (iz * size + ix) * 4;
      data[idx + 0] = Math.round(normDepth * 255);
      data[idx + 1] = depth > -0.02 ? 255 : 0;
      data[idx + 2] = 0;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the custom anime twilight ocean surface (蓝紫渐变 + 粼粼日落波光 + 海岸白沫),
 * translucent cutaway water volume walls on the diorama edges, jagged coastal reefs,
 * and animated swaying coastal/underwater seaweed fronds.
 */
export function buildOceanAndReefs(scene) {
  const group = new THREE.Group();
  group.name = 'OceanAndReefs';

  const depthMap = createWaterDepthMap();

  // --- 1. Custom GLSL Anime Sunset Ocean Surface ---
  const waterGeo = new THREE.PlaneGeometry(BASE_HALF * 2 - 0.04, BASE_HALF * 2 - 0.04, 96, 96);
  waterGeo.rotateX(-Math.PI / 2);

  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: SUN_DIRECTION.clone() },
      uDepthMap: { value: depthMap },
      uBaseHalf: { value: BASE_HALF },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vWorldUV;
      varying float vWave;

      void main() {
        vec3 pos = position;
        float w1 = sin(pos.x * 0.85 + uTime * 1.45 + pos.z * 0.45) * 0.032;
        float w2 = cos(pos.z * 1.15 - uTime * 1.15 + pos.x * 0.35) * 0.024;
        float w3 = sin((pos.x - pos.z) * 1.9 + uTime * 2.1) * 0.012;
        pos.y += w1 + w2 + w3;
        vWave = w1 + w2 + w3;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        vWorldUV = (wp.xz + 12.0) / 24.0;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform sampler2D uDepthMap;
      varying vec3 vWorldPos;
      varying vec2 vWorldUV;
      varying float vWave;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec4 depthSample = texture2D(uDepthMap, vWorldUV);
        float depth = depthSample.r; // ~0.13 at shoreline, ~1.0 deep sea
        if (depth < 0.06) discard;

        // Twilight blue-violet & shallow turquoise-indigo anime sea palette
        vec3 shallowCol = vec3(0.32, 0.62, 0.72);
        vec3 midCol     = vec3(0.22, 0.36, 0.62);
        vec3 deepCol    = vec3(0.16, 0.21, 0.46);
        vec3 duskViolet = vec3(0.38, 0.27, 0.54);

        float shallowT = smoothstep(0.14, 0.56, depth);
        vec3 waterCol = mix(shallowCol, midCol, shallowT);
        waterCol = mix(waterCol, deepCol, smoothstep(0.55, 0.96, depth));

        // Subtle purple-rose dusk sky reflection gradient across open sea
        float skyGrad = smoothstep(-10.0, 10.0, -vWorldPos.z * 0.6 + vWorldPos.x * 0.4);
        waterCol = mix(waterCol, duskViolet, skyGrad * 0.28);

        // Flowing anime surface ripple bands (delicate, layered twilight sea)
        vec2 p = vWorldPos.xz;
        float r1 = noise(p * 1.15 + vec2(uTime * 0.40, -uTime * 0.24));
        float r2 = noise(p * 2.40 + vec2(-uTime * 0.50, uTime * 0.32));
        float ripple = r1 * 0.6 + r2 * 0.4;

        // Subtle stylized cel wave swells (soft twilight periwinkle-lavender highlights)
        float celCrest = smoothstep(0.68, 0.78, ripple + vWave * 2.2);
        waterCol = mix(waterCol, vec3(0.46, 0.58, 0.84), celCrest * 0.34);

        // Sunset purple-apricot atmospheric reflection gradient on far sea
        float warmHorizonReflect = smoothstep(-10.0, 10.0, -p.x * 0.45 - p.y * 0.55);
        waterCol = mix(waterCol, vec3(0.50, 0.34, 0.58), warmHorizonReflect * 0.34);

        // Delicate, fine horizontal anime sunset wave sparkles (粼粼波光!)
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 pertNorm = normalize(vec3(
          (r1 - 0.5) * 0.28 + (r2 - 0.5) * 0.16,
          1.0,
          (r2 - 0.5) * 0.28 - (r1 - 0.5) * 0.16
        ));
        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(pertNorm, halfVec), 0.0), 42.0);

        // Fine elongated horizontal ripple dashes (high-freq perpendicular to view, crisp anime glints)
        float dash1 = noise(vec2(p.x * 2.8 + uTime * 0.75, p.y * 11.5 - uTime * 0.65));
        float dash2 = noise(vec2(p.x * 5.2 - uTime * 0.95, p.y * 19.0 + uTime * 0.55));
        float fineRipple = dash1 * 0.58 + dash2 * 0.42;

        // Soft apricot-coral sunset sheen ribbon across the water
        float warmSheen = smoothstep(0.56, 0.76, fineRipple) * (0.28 + 0.72 * smoothstep(0.05, 0.45, spec));
        // Razor-crisp golden sparkle flecks dancing on wave crests
        float goldSparkle = smoothstep(0.75, 0.84, fineRipple + spec * 0.32) * smoothstep(0.20, 0.60, depth);
        float brightGlint = smoothstep(0.84, 0.90, fineRipple + spec * 0.40) * smoothstep(0.24, 0.65, depth);

        waterCol = mix(waterCol, vec3(0.95, 0.56, 0.44), warmSheen * 0.36);
        waterCol = mix(waterCol, vec3(1.00, 0.78, 0.46), goldSparkle * 0.78);
        waterCol += vec3(1.00, 0.94, 0.78) * brightGlint * 0.65;

        // Animated anime white shoreline foam rings cleanly hugging cliff, cove, reefs & breakwater
        float shoreWave = sin(depth * 46.0 - uTime * 2.6 + r1 * 4.0);
        float innerFoam = smoothstep(0.22, 0.14, depth + (r2 - 0.5) * 0.032);
        float rippleRing = smoothstep(0.72, 0.88, shoreWave) * smoothstep(0.32, 0.16, depth);
        float foamMask = clamp(innerFoam + rippleRing * 0.78, 0.0, 1.0);
        vec3 foamCol = vec3(0.98, 0.93, 0.90);
        waterCol = mix(waterCol, foamCol, foamMask * 0.85);

        // Translucent shallow cove, richer deep twilight ocean
        float alpha = mix(0.64, 0.90, smoothstep(0.14, 0.68, depth));
        alpha = max(alpha, foamMask * 0.92);

        gl_FragColor = vec4(waterCol, alpha);
      }
    `,
  });

  const waterSurface = new THREE.Mesh(waterGeo, waterMat);
  waterSurface.position.y = WATER_LEVEL;
  waterSurface.renderOrder = 2;
  waterSurface.name = 'OceanSurface';
  group.add(waterSurface);

  // --- 2. Translucent Resin-Cast Diorama Water Cutaway Sides ---
  const cutawayWaterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uWaterLevel: { value: WATER_LEVEL },
    },
    vertexShader: /* glsl */ `
      varying float vY;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vY = wp.y;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uWaterLevel;
      varying float vY;
      void main() {
        float h = clamp((vY - 0.14) / (uWaterLevel - 0.14), 0.0, 1.0);
        vec3 deepCol = vec3(0.12, 0.21, 0.42);
        vec3 topCol  = vec3(0.31, 0.55, 0.72);
        vec3 col = mix(deepCol, topCol, h);
        // Subtle crisp meniscus highlight line at top water edge
        float meniscus = smoothstep(0.92, 0.99, h);
        col = mix(col, vec3(0.95, 0.86, 0.84), meniscus * 0.65);
        gl_FragColor = vec4(col, mix(0.66, 0.44, h));
      }
    `,
  });

  function buildWaterEdgeWall(sampleCount, getCoord) {
    const positions = [];
    const indices = [];
    let quadCount = 0;
    for (let i = 0; i < sampleCount; i++) {
      const t0 = i / sampleCount;
      const t1 = (i + 1) / sampleCount;
      const [x0, z0] = getCoord(t0);
      const [x1, z1] = getCoord(t1);
      const y0 = getTerrainHeight(x0, z0);
      const y1 = getTerrainHeight(x1, z1);
      if (y0 >= WATER_LEVEL - 0.02 && y1 >= WATER_LEVEL - 0.02) continue;

      const b0 = Math.min(y0, WATER_LEVEL);
      const b1 = Math.min(y1, WATER_LEVEL);
      const baseIdx = quadCount * 4;
      positions.push(
        x0, WATER_LEVEL, z0,
        x0, b0, z0,
        x1, WATER_LEVEL, z1,
        x1, b1, z1
      );
      indices.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx + 1, baseIdx + 3, baseIdx + 2);
      quadCount++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, cutawayWaterMat);
    mesh.renderOrder = 1;
    return mesh;
  }

  const size = BASE_HALF * 2;
  const edge = BASE_HALF - 0.005;
  group.add(buildWaterEdgeWall(96, (t) => [edge, -BASE_HALF + t * size])); // Right +X
  group.add(buildWaterEdgeWall(96, (t) => [-BASE_HALF + t * size, -edge])); // Back -Z
  group.add(buildWaterEdgeWall(96, (t) => [-BASE_HALF + t * size, edge])); // Front +Z

  // --- 3. Coastal Reefs & Sea Stacks (礁石) ---
  const reefGeo = new THREE.DodecahedronGeometry(1.0, 0);
  for (let i = 0; i < REEF_ROCKS.length; i++) {
    const r = REEF_ROCKS[i];
    const mat = createToonMaterial({
      color: r.color,
      rimStrength: 0.5,
      rimColor: 0xffa865,
    });
    const baseY = getTerrainHeight(r.x, r.z);
    const rock = createCelMesh(reefGeo, mat, {
      outline: 0.025,
      position: [r.x, baseY + r.h * 0.42, r.z],
      scale: [r.r, r.h, r.r * 0.88],
      rotation: [0.18 * Math.sin(i), i * 1.15, 0.12 * Math.cos(i)],
    });
    group.add(rock);

    // Smaller satellite reef stone beside each main stack
    if (i % 2 === 0) {
      const sat = createCelMesh(reefGeo, mat, {
        outline: 0.018,
        position: [r.x + r.r * 0.72, baseY + r.h * 0.18, r.z - r.r * 0.45],
        scale: [r.r * 0.48, r.h * 0.52, r.r * 0.44],
        rotation: [0.25, i * 2.1, -0.15],
      });
      group.add(sat);
    }
  }

  // --- 4. Underwater & Shoreline Swaying Seaweed Fronds (海草) ---
  const seaweedMat = createToonMaterial({
    color: 0x2d6b57,
    rimStrength: 0.3,
    rimColor: 0x7fd4b0,
    side: THREE.DoubleSide,
  });
  const seaweedAltMat = createToonMaterial({
    color: 0x3b7a5e,
    rimStrength: 0.25,
    side: THREE.DoubleSide,
  });

  const seaweedBlades = [];
  const seaweedClusters = [
    [8.7, 6.9], [9.1, 5.4], [6.1, 9.8], [7.5, 9.6], [2.2, 10.2],
    [4.6, 6.8], [5.8, 7.6], [6.4, -2.2], [8.2, -5.2], [4.2, 8.9],
  ];

  // Ribbon kelp blade geometry anchored at y=0
  const bladeGeo = new THREE.PlaneGeometry(0.16, 0.95, 1, 5);
  bladeGeo.translate(0, 0.475, 0);
  // Taper tip slightly
  const bPos = bladeGeo.attributes.position;
  for (let k = 0; k < bPos.count; k++) {
    const by = bPos.getY(k);
    const taper = 1.0 - (by / 0.95) * 0.65;
    bPos.setX(k, bPos.getX(k) * taper);
  }
  bladeGeo.computeVertexNormals();

  seaweedClusters.forEach(([cx, cz], ci) => {
    const gy = getTerrainHeight(cx, cz);
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + ci * 0.7;
      const dist = 0.15 + (b % 2) * 0.18;
      const bx = cx + Math.cos(ang) * dist;
      const bz = cz + Math.sin(ang) * dist;
      const mesh = new THREE.Mesh(bladeGeo, b % 2 === 0 ? seaweedMat : seaweedAltMat);
      mesh.position.set(bx, gy - 0.05, bz);
      mesh.rotation.y = ang;
      const scaleH = 0.62 + ((ci + b) % 3) * 0.22;
      mesh.scale.set(1, scaleH, 1);
      group.add(mesh);
      seaweedBlades.push({ mesh, phase: ci * 1.3 + b * 0.8, baseRotY: ang });
    }
  });

  scene.add(group);

  return {
    group,
    update(elapsed) {
      waterMat.uniforms.uTime.value = elapsed;
      for (const s of seaweedBlades) {
        s.mesh.rotation.z = Math.sin(elapsed * 1.8 + s.phase) * 0.26;
        s.mesh.rotation.x = Math.cos(elapsed * 1.4 + s.phase) * 0.18;
      }
    },
  };
}
