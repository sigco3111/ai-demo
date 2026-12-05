import * as THREE from 'three';
import type { KoiVariety } from '../types';

/**
 * Shared GLSL animated koi spine, turn curvature, dorsal sway,
 * asymmetric pectoral/pelvic rowing, flowing veil tail whip, and plunge pitch.
 */
const KOI_ANIMATION_GLSL = /* glsl */ `
attribute vec4 aPartData;   // x: bodyU, y: partId, z: finFactor, w: side
attribute vec4 aSwimParams; // x: swimPhase, y: turnCurve, z: speedNorm, w: variantIndex
attribute vec4 aMotionExtra;// x: finPhase, y: plungePitch, z: plungeArch, w: fadeAlpha

vec3 animateKoiLocal(vec3 pos, vec4 partData, vec4 swim, vec4 extra) {
  float bodyU = partData.x;
  float partId = partData.y;
  float finFactor = partData.z;
  float side = partData.w;

  float swimPhase = swim.x;
  float turnCurve = swim.y;
  float speedNorm = swim.z;

  float finPhase = extra.x;
  float plungePitch = extra.y;
  float plungeArch = extra.z;

  vec3 p = pos;

  // 1. Asymmetric coordinated pectoral & pelvic fin rowing (parts 1..4)
  if (partId > 0.5 && partId < 4.5) {
    float isPelvic = step(2.5, partId);
    float phaseOffset = isPelvic * 1.45 + (side < 0.0 ? 0.35 : 0.0);
    // Outer fin strokes wider during a turn; inner fin tucks gently to pivot
    float turnAsym = 1.0 - side * turnCurve * 0.45;
    float rowAngle =
      sin(finPhase - phaseOffset - finFactor * 0.95) *
      (0.28 + 0.14 * speedNorm) *
      clamp(turnAsym, 0.35, 1.45);
    float liftAngle =
      cos(finPhase - phaseOffset - finFactor * 0.7) * 0.12 * finFactor;

    // Pivot around shoulder attachment
    float pivotZ = mix(0.32, -0.08, isPelvic);
    float pivotX = side * mix(0.18, 0.11, isPelvic);
    vec3 rel = p - vec3(pivotX, -0.06, pivotZ);

    float ca = cos(rowAngle * side * finFactor);
    float sa = sin(rowAngle * side * finFactor);
    float rx = rel.x * ca - rel.z * sa;
    float rz = rel.x * sa + rel.z * ca;

    // Gentle vertical undulation
    rel.x = rx;
    rel.z = rz;
    rel.y += liftAngle * abs(rel.x);
    p = rel + vec3(pivotX, -0.06, pivotZ);
  }

  // 2. Dorsal fin lazy ribbon sway (part 5)
  if (partId > 4.5 && partId < 5.5) {
    float lagWave = sin(swimPhase - bodyU * 4.9 - finFactor * 1.15);
    p.x += lagWave * finFactor * 0.11 * (0.65 + 0.35 * speedNorm);
  }

  // 3. Flowing forked caudal veil tail whip & silk fan feathering (part 6)
  if (partId > 5.5 && partId < 6.5) {
    float tailLag = sin(swimPhase - bodyU * 5.2 - finFactor * 1.65);
    float tailVel = cos(swimPhase - bodyU * 5.2 - finFactor * 1.65);
    float amp = (0.72 + 0.42 * speedNorm);
    // Lateral whip + silky twist of upper/lower lobes so veil flows richly from top-down
    p.x += tailLag * finFactor * 0.16 * amp;
    p.x += side * finFactor * tailVel * 0.11 * amp;
    p.y += sin(swimPhase * 0.5 - finFactor * 1.4) * finFactor * 0.03 * side;
  }

  // 4. Delicate barbels subtle flutter (part 8)
  if (partId > 7.5) {
    p.x += sin(swimPhase * 1.3 + side) * finFactor * 0.015;
    p.z += cos(swimPhase * 1.1) * finFactor * 0.01;
  }

  // 5. Global traveling spine S-wave along full body length
  float waveAmp = (0.018 + pow(bodyU, 1.82) * 0.215) * (0.68 + 0.38 * speedNorm);
  // Keep snout stable while middle & tail undulate gracefully
  float headStabilize = smoothstep(0.0, 0.14, bodyU);
  float spineWave = sin(swimPhase - bodyU * 4.85) * waveAmp * (0.28 + 0.72 * headStabilize);

  // Smooth C-curve bending into turns (real koi curve around corners!)
  float bendWeight = pow(max(0.0, bodyU - 0.12), 1.55);
  float turnBend = turnCurve * bendWeight * 0.74;
  // Subtle compensating head lead into turn
  float headLead = -turnCurve * (1.0 - smoothstep(0.0, 0.26, bodyU)) * 0.075;

  p.x += spineWave + turnBend + headLead;

  // Gentle vertical dive arch when leveling out after splash plunge
  p.y += sin(bodyU * 3.14159) * plungeArch * 0.22;

  // Natural slight banking roll when turning
  float bankAngle = turnCurve * 0.18 * (1.0 - bodyU * 0.4);
  float cb = cos(bankAngle);
  float sb = sin(bankAngle);
  vec2 banked = vec2(p.x * cb - p.y * sb, p.x * sb + p.y * cb);
  p.x = banked.x;
  p.y = banked.y;

  // Nose-down plunge pitch during airborne entry & dive
  if (abs(plungePitch) > 0.001) {
    float cp = cos(plungePitch);
    float sp = sin(plungePitch);
    float ny = p.y * cp - p.z * sp;
    float nz = p.y * sp + p.z * cp;
    p.y = ny;
    p.z = nz;
  }

  return p;
}
`;

export interface KoiMaterialUniforms {
  uTime: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uWaterMap: { value: THREE.Texture };
  uPondHalfSize: { value: THREE.Vector2 };
  uRainIntensity: { value: number };
  uRenderPass: { value: number }; // 0 = underwater pass, 1 = above-water plunge pass
}

export function createKoiMaterial(
  variety: KoiVariety,
  atlasTexture: THREE.Texture,
  sharedUniforms: KoiMaterialUniforms,
): THREE.ShaderMaterial {
  const varietyConfig: Record<
    KoiVariety,
    {
      finColor: THREE.Color;
      finEdgeColor: THREE.Color;
      metallic: number;
      sheen: number;
      hasMotoguro: number;
      irisColor: THREE.Color;
    }
  > = {
    kohaku: {
      finColor: new THREE.Color('#fbf7f1'),
      finEdgeColor: new THREE.Color('#fffdf9'),
      metallic: 0.12,
      sheen: 0.42,
      hasMotoguro: 0.0,
      irisColor: new THREE.Color('#e8c77a'),
    },
    showa: {
      finColor: new THREE.Color('#f4f2ee'),
      finEdgeColor: new THREE.Color('#ffffff'),
      metallic: 0.14,
      sheen: 0.45,
      hasMotoguro: 1.0,
      irisColor: new THREE.Color('#d8b86a'),
    },
    'golden-ogon': {
      finColor: new THREE.Color('#fce284'),
      finEdgeColor: new THREE.Color('#fff5c7'),
      metallic: 0.68,
      sheen: 0.85,
      hasMotoguro: 0.0,
      irisColor: new THREE.Color('#ffe075'),
    },
    platinum: {
      finColor: new THREE.Color('#eef6fb'),
      finEdgeColor: new THREE.Color('#ffffff'),
      metallic: 0.72,
      sheen: 0.92,
      hasMotoguro: 0.0,
      irisColor: new THREE.Color('#d8ecf8'),
    },
  };

  const cfg = varietyConfig[variety];

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uAtlas: { value: atlasTexture },
      uTime: sharedUniforms.uTime,
      uSunDir: sharedUniforms.uSunDir,
      uWaterMap: sharedUniforms.uWaterMap,
      uPondHalfSize: sharedUniforms.uPondHalfSize,
      uRainIntensity: sharedUniforms.uRainIntensity,
      uRenderPass: sharedUniforms.uRenderPass,
      uFinColor: { value: cfg.finColor },
      uFinEdgeColor: { value: cfg.finEdgeColor },
      uMetallic: { value: cfg.metallic },
      uSheen: { value: cfg.sheen },
      uHasMotoguro: { value: cfg.hasMotoguro },
      uIrisColor: { value: cfg.irisColor },
    },
    vertexShader: /* glsl */ `
      ${KOI_ANIMATION_GLSL}

      varying vec2 vUv;
      varying vec4 vPartData;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vVariant;
      varying float vFade;

      void main() {
        vec3 localPos = animateKoiLocal(position, aPartData, aSwimParams, aMotionExtra);

        // Compute perturbed tangent-approximate normal via slight finite diff along spine
        float eps = 0.025;
        vec3 pAhead = animateKoiLocal(
          position + vec3(0.0, 0.0, eps),
          vec4(max(0.0, aPartData.x - 0.015), aPartData.yzw),
          aSwimParams,
          aMotionExtra
        );
        vec3 spineDir = normalize(pAhead - localPos);
        vec3 animNormal = normal;
        if (aPartData.y < 0.5) {
          // Rotate normal subtly with local spine yaw
          float yaw = atan(spineDir.x, max(0.001, spineDir.z));
          float cy = cos(yaw);
          float sy = sin(yaw);
          animNormal = normalize(vec3(
            normal.x * cy + normal.z * sy,
            normal.y,
            -normal.x * sy + normal.z * cy
          ));
        }

        vec4 worldPos = modelMatrix * instanceMatrix * vec4(localPos, 1.0);
        mat3 worldNormMat = mat3(modelMatrix) * mat3(instanceMatrix);
        vWorldNormal = normalize(worldNormMat * animNormal);
        vWorldPos = worldPos.xyz;
        vUv = uv;
        vPartData = aPartData;
        vVariant = aSwimParams.w;
        vFade = aMotionExtra.w;

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      uniform sampler2D uWaterMap;
      uniform vec2 uPondHalfSize;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uRainIntensity;
      uniform float uRenderPass;
      uniform vec3 uFinColor;
      uniform vec3 uFinEdgeColor;
      uniform float uMetallic;
      uniform float uSheen;
      uniform float uHasMotoguro;
      uniform vec3 uIrisColor;

      varying vec2 vUv;
      varying vec4 vPartData;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vVariant;
      varying float vFade;

      // Crisp organic animated underwater caustic pattern projected onto koi backs
      float causticLayer(vec2 p, float t) {
        vec2 a = p * 1.15 + vec2(t * 0.22, -t * 0.16);
        vec2 b = p * 1.62 + vec2(-t * 0.18, t * 0.25);
        float w1 = sin(a.x * 2.4 + sin(a.y * 2.1 + t * 0.8));
        float w2 = sin(b.y * 2.6 + cos(b.x * 2.3 - t * 0.7));
        float w3 = sin((a.x + b.y) * 1.9 - t * 0.65);
        float c = abs(w1 + w2 + w3 * 0.65) / 2.65;
        return pow(clamp(1.0 - c, 0.0, 1.0), 3.4);
      }

      void main() {
        if (vFade < 0.01) discard;

        // Sample dynamic water surface height above this fragment for exact plunge clipping & depth
        vec2 waterUv = vWorldPos.xz / (uPondHalfSize * 2.0) + 0.5;
        vec4 waterSample = texture2D(uWaterMap, clamp(waterUv, 0.002, 0.998));
        float waterY = waterSample.r;

        if (uRenderPass < 0.5) {
          // Underwater pass: clip airborne portion cleanly at the dynamic water surface
          if (vWorldPos.y > waterY + 0.03) discard;
        } else {
          // Above-water plunge pass: clip submerged portion
          if (vWorldPos.y < waterY - 0.015) discard;
        }

        float partId = vPartData.y;
        float finFactor = vPartData.z;

        vec3 N = normalize(vWorldNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);

        vec3 baseColor = vec3(1.0);
        float alpha = vFade;
        float specPow = 42.0;
        float specStrength = 0.35;

        if (partId < 0.5) {
          // Main body: sample 2x2 variety pattern atlas
          float idx = floor(vVariant + 0.5);
          vec2 tileOrigin = vec2(mod(idx, 2.0), floor(idx * 0.5)) * 0.5;
          vec2 atlasUv = tileOrigin + clamp(vUv, 0.002, 0.998) * 0.5;
          baseColor = texture2D(uAtlas, atlasUv).rgb;

          // Subtle micro-scale specular relief across torso
          float scaleMask = smoothstep(0.18, 0.26, vUv.x) * (1.0 - smoothstep(0.88, 0.96, vUv.x));
          vec2 sc = vec2(vUv.x * 28.0, vUv.y * 22.0);
          sc.y += mod(floor(sc.x), 2.0) * 0.5;
          vec2 cell = fract(sc) - 0.5;
          float scaleDome = clamp(1.0 - dot(cell, cell) * 3.8, 0.0, 1.0);
          N = normalize(N + vec3(cell.x, 0.0, cell.y) * 0.24 * scaleMask);

          // Metallic / pearlescent shimmer on Golden Ogon & Platinum
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);
          baseColor += baseColor * scaleDome * uMetallic * 0.22 * scaleMask;
          baseColor = mix(baseColor, baseColor * 1.16 + vec3(0.08, 0.09, 0.1), fresnel * uMetallic * 0.55);

          specPow = mix(40.0, 96.0, uMetallic);
          specStrength = mix(0.32, 0.95, uSheen);
        } else if (partId < 6.5) {
          // Gossamer translucent fins (pectorals, pelvics, dorsal, flowing caudal veil)
          float rays = sin(vUv.y * 54.0 + sin(vUv.x * 6.0) * 0.6) * 0.5 + 0.5;
          float fineRays = sin(vUv.y * 120.0) * 0.5 + 0.5;
          float rayPattern = mix(rays, fineRays, 0.35);

          baseColor = mix(uFinColor, uFinEdgeColor, finFactor * 0.72);
          baseColor *= 0.92 + 0.14 * rayPattern;

          // Authentic Showa motoguro (ink-black patch at pectoral fin root!)
          if (uHasMotoguro > 0.5 && partId < 2.5) {
            float motoMask = smoothstep(0.48, 0.16, finFactor) * smoothstep(0.9, 0.25, vUv.y);
            baseColor = mix(baseColor, vec3(0.08, 0.09, 0.11), motoMask * 0.88);
          }

          // Delicate translucent tapering toward gossamer outer edge
          float isTail = step(5.5, partId);
          float edgeFade = 1.0 - smoothstep(0.55, 1.0, finFactor) * mix(0.58, 0.48, isTail);
          float chordSoft = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
          alpha *= clamp(edgeFade * (0.35 + 0.65 * chordSoft) * (0.72 + 0.28 * rayPattern), 0.12, 0.94);

          specPow = 28.0;
          specStrength = 0.26 + uMetallic * 0.28;
        } else if (partId < 7.5) {
          // Glossy 3D eyes: crisp ink pupil + metallic iris ring
          float r = vUv.x;
          float pupil = smoothstep(0.46, 0.38, r);
          float irisRim = smoothstep(0.42, 0.58, r) * (1.0 - smoothstep(0.76, 0.94, r));
          baseColor = mix(vec3(0.14, 0.16, 0.18), uIrisColor, irisRim);
          baseColor = mix(baseColor, vec3(0.025, 0.03, 0.038), pupil);
          specPow = 180.0;
          specStrength = 1.15;
        } else {
          // Barbels (whiskers)
          baseColor = uFinColor * 0.92;
          alpha *= 1.0 - finFactor * 0.35;
          specPow = 24.0;
          specStrength = 0.2;
        }

        // Warm sunlit directional + cool turquoise aquatic bounce lighting
        float ndl = max(dot(N, L), 0.0);
        float wrapDiff = max(0.0, (dot(N, L) + 0.35) / 1.35);
        float spec = pow(max(dot(N, H), 0.0), specPow) * specStrength;

        // Bright sunlit turquoise water ambient sky/floor hemisphere fill
        vec3 ambient = mix(vec3(0.24, 0.50, 0.51), vec3(0.72, 0.82, 0.80), N.y * 0.5 + 0.5);
        vec3 sunColor = mix(vec3(1.16, 1.12, 1.00), vec3(0.86, 0.94, 0.98), uRainIntensity * 0.58);

        vec3 color = baseColor * (ambient * 0.64 + sunColor * wrapDiff * 0.86) + sunColor * spec * (0.4 + 0.6 * ndl);

        // Subsurface sunlit glow through thin translucent fins
        if (partId > 0.5 && partId < 6.5) {
          color += baseColor * sunColor * 0.28 * (1.0 - uRainIntensity * 0.42);
        }

        if (uRenderPass < 0.5) {
          // UNDERWATER REALISM: caustics on koi back + Beer-Lambert depth absorption
          float depth = max(0.0, waterY - vWorldPos.y);

          // Shimmering dynamic caustics refracted onto the submerged fish's back
          vec2 caustPos = vWorldPos.xz * 0.62 + waterSample.gb * 0.55;
          float caust = causticLayer(caustPos, uTime * 0.95);
          float caustVis = max(0.0, N.y) * exp(-depth * 0.24) * (1.0 - uRainIntensity * 0.52);
          color += vec3(0.80, 1.0, 0.94) * caust * caustVis * 0.46;

          // Physically-inspired bright crystal turquoise-green Beer-Lambert absorption
          // Deeper fish shift visibly toward luminous teal/emerald and soften slightly in contrast
          vec3 absorption = exp(-depth * vec3(0.175, 0.056, 0.050));
          vec3 waterScatter = mix(vec3(0.135, 0.54, 0.55), vec3(0.088, 0.36, 0.40), uRainIntensity * 0.5);
          float fogAmount = 1.0 - exp(-depth * 0.165);

          color = color * absorption;
          color = mix(color, waterScatter, clamp(fogAmount * 0.48, 0.0, 0.50));
        } else {
          // Above-water wet specular sheen during airborne drop-in
          color += vec3(0.95, 1.0, 1.0) * pow(max(dot(N, H), 0.0), 120.0) * 0.45;
        }

        gl_FragColor = vec4(color, alpha);
      }
    `,
  });
}

/**
 * Matching GPU-animated underwater soft shadow shader projected onto the pond floor.
 * Uses the exact same spine/fin animation so shadows undulate in sync with every koi!
 */
export function createKoiShadowMaterial(
  sharedUniforms: KoiMaterialUniforms,
  floorY: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uSunDir: sharedUniforms.uSunDir,
      uRainIntensity: sharedUniforms.uRainIntensity,
      uFloorY: { value: floorY },
    },
    vertexShader: /* glsl */ `
      ${KOI_ANIMATION_GLSL}

      uniform vec3 uSunDir;
      uniform float uFloorY;

      varying float vHeightAboveFloor;
      varying float vFade;
      varying float vPartId;

      void main() {
        vec3 localPos = animateKoiLocal(position, aPartData, aSwimParams, aMotionExtra);
        vec4 worldPos = modelMatrix * instanceMatrix * vec4(localPos, 1.0);

        float heightAboveFloor = max(0.05, worldPos.y - uFloorY);
        vec3 sun = normalize(uSunDir);
        // Project point along sun ray down to pond floor plane (y = uFloorY + 0.025)
        float tHit = heightAboveFloor / max(0.35, sun.y);
        vec3 shadowPos = vec3(
          worldPos.x - sun.x * tHit,
          uFloorY + 0.03,
          worldPos.z - sun.z * tHit
        );

        // Soft penumbra spread slightly increases when fish is higher above the bed
        vHeightAboveFloor = heightAboveFloor;
        vFade = aMotionExtra.w;
        vPartId = aPartData.y;

        gl_Position = projectionMatrix * viewMatrix * vec4(shadowPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uRainIntensity;

      varying float vHeightAboveFloor;
      varying float vFade;
      varying float vPartId;

      void main() {
        if (vFade < 0.01) discard;
        // Closer to floor -> darker, crisper shadow; higher near surface -> softer, fainter shadow
        float depthCue = clamp(1.0 - vHeightAboveFloor * 0.14, 0.25, 0.92);
        float finLighter = vPartId > 0.5 && vPartId < 6.5 ? 0.42 : 1.0;
        float rainSoft = 1.0 - uRainIntensity * 0.45;
        float alpha = 0.24 * depthCue * finLighter * rainSoft * vFade;
        gl_FragColor = vec4(0.03, 0.17, 0.20, alpha);
      }
    `,
  });
}
