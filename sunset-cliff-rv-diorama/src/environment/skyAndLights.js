import * as THREE from 'three';
import { SUN_DIRECTION } from '../materials/toonSystem.js';

/**
 * Builds the Japanese anime sunset-to-twilight sky dome (日落金橙 → 玫瑰紫 → 暮蓝靛),
 * distant stylized anime sunset clouds, faint dusk stars, and the warm/cool lighting rig.
 */
export function createSkyAndLights(scene) {
  // 1. Custom GLSL Anime Twilight Sky Dome
  const skyGeo = new THREE.SphereGeometry(140, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: SUN_DIRECTION.clone() },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vWorldDir;
      uniform vec3 uSunDir;
      uniform float uTime;

      // Soft hash for subtle anime dusk stars
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.35, 1.0);
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);

        // Twilight vertical gradient: deep indigo zenith -> lavender mid -> peach-coral horizon
        vec3 zenithCol = vec3(0.10, 0.13, 0.30);
        vec3 upperMid  = vec3(0.24, 0.25, 0.49);
        vec3 midRose   = vec3(0.58, 0.38, 0.56);
        vec3 horizonCool = vec3(0.32, 0.34, 0.56);
        vec3 horizonWarm = vec3(0.99, 0.56, 0.35);
        vec3 horizonGold = vec3(1.00, 0.78, 0.48);

        float t1 = smoothstep(-0.04, 0.16, h);
        float t2 = smoothstep(0.12, 0.44, h);
        float t3 = smoothstep(0.38, 0.85, h);

        vec3 baseHorizon = mix(horizonCool, horizonWarm, pow(sunAmt, 1.35));
        baseHorizon = mix(baseHorizon, horizonGold, pow(sunAmt, 4.5) * 0.75);

        vec3 col = mix(baseHorizon, midRose, t1 * 0.78);
        col = mix(col, upperMid, t2);
        col = mix(col, zenithCol, t3);

        // Below horizon deep twilight marine void (clean backdrop for floating square diorama)
        float belowMask = smoothstep(0.02, -0.26, h);
        vec3 underCol = mix(vec3(0.11, 0.13, 0.26), vec3(0.19, 0.17, 0.31), pow(sunAmt, 2.0));
        col = mix(col, underCol, belowMask);

        // Setting sun glowing disc + warm anime atmospheric bloom
        float sunGlow = pow(sunAmt, 7.0) * 0.52 + pow(sunAmt, 42.0) * 0.65;
        float sunDisc = smoothstep(0.9955, 0.9985, sunAmt);
        col += vec3(1.0, 0.68, 0.38) * sunGlow * (1.0 - belowMask * 0.65);
        col = mix(col, vec3(1.0, 0.94, 0.76), sunDisc * (1.0 - belowMask));

        // Layered painted Japanese anime twilight clouds visible along sunset horizon band
        if (h > -0.05 && h < 0.52) {
          vec2 cloudUV = dir.xz / (max(h, -0.02) + 0.24) * 1.35 + vec2(uTime * 0.008, -uTime * 0.003);
          float c1 = fbm(cloudUV * vec2(1.05, 1.7));
          float c2 = fbm(cloudUV * vec2(2.2, 2.9) + vec2(4.2, 1.7));
          float cloudShape = smoothstep(0.48, 0.62, c1 * 0.72 + c2 * 0.36);
          float bandFade = smoothstep(-0.04, 0.08, h) * (1.0 - smoothstep(0.24, 0.48, h));
          cloudShape *= bandFade;

          // Anime cloud shading: coral-gold sunlit rims, dusky lavender-violet bellies
          vec3 cloudShadow = vec3(0.32, 0.26, 0.50);
          vec3 cloudLit = mix(vec3(0.95, 0.52, 0.48), vec3(1.0, 0.84, 0.56), pow(sunAmt, 1.5));
          float rimEdge = smoothstep(0.40, 0.64, c2) * (0.35 + 0.65 * pow(sunAmt, 1.1));
          vec3 cloudCol = mix(cloudShadow, cloudLit, clamp(rimEdge + pow(sunAmt, 2.2) * 0.55, 0.0, 1.0));
          col = mix(col, cloudCol, cloudShape * 0.78);
        }

        // Subtle first evening stars in deep upper zenith
        if (h > 0.28) {
          vec2 starGrid = floor(dir.xz / (dir.y + 0.15) * 95.0);
          float s = hash(starGrid);
          if (s > 0.992) {
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.2 + s * 200.0);
            float starAlpha = smoothstep(0.28, 0.68, h) * (1.0 - sunAmt * 0.85) * twinkle;
            col += vec3(0.95, 0.92, 1.0) * starAlpha * 0.75;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.renderOrder = -10;
  scene.add(skyDome);

  // 2. Warm Golden-Orange Low Sunset Key Light (casts crisp long anime shadows)
  const sunLight = new THREE.DirectionalLight(0xffa463, 2.35);
  sunLight.position.copy(SUN_DIRECTION).multiplyScalar(36);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 82;
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 18;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -18;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight);

  // 3. Twilight Blue-Violet Hemisphere Ambient (cool sky + plum ground bounce)
  const hemiLight = new THREE.HemisphereLight(0x7c8fd4, 0x3b3256, 1.15);
  scene.add(hemiLight);

  // 4. Cool Sea-Side Fill Light (keeps shaded face of RV & rocks vibrant anime lavender-blue)
  const coolFill = new THREE.DirectionalLight(0x7ba7e8, 0.72);
  coolFill.position.set(22, 14, 24);
  scene.add(coolFill);

  // 5. Gentle Warm Sunset Bounce from West Horizon
  const horizonBounce = new THREE.DirectionalLight(0xff7f52, 0.45);
  horizonBounce.position.set(-24, 4, -10);
  scene.add(horizonBounce);

  return {
    skyMat,
    sunLight,
    update(elapsed) {
      skyMat.uniforms.uTime.value = elapsed;
    },
  };
}
