import * as THREE from 'three';
import { WORLD, riverBanks } from '../world/geography.js';

/**
 * 构建汴河水体（含贴合曲岸的自然流动水纹、浅滩泡沫、适度日光碎波反射，
 * 以及展台两端透明水体剖面封口）
 */
export function createBianRiverWater(sunDir) {
  const group = new THREE.Group();
  const { MIN_Z, MAX_Z, WATER_Y } = WORLD;

  const segZ = 160;
  const segX = 28;
  const positions = [];
  const uvs = [];
  const bankDists = [];
  const indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const z = MIN_Z + 0.15 + vz * (MAX_Z - MIN_Z - 0.3);
    const banks = riverBanks(z);
    const xL = banks.west - 0.6;
    const xR = banks.east + 0.6;
    const width = xR - xL;

    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const x = xL + vx * width;
      positions.push(x, WATER_Y, z);
      uvs.push(vx, vz);
      const distEdge = Math.min(x - banks.west, banks.east - x);
      bankDists.push(Math.max(0, distEdge));
    }
  }

  const row = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const surfaceGeo = new THREE.BufferGeometry();
  surfaceGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  surfaceGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  surfaceGeo.setAttribute('aBankDist', new THREE.Float32BufferAttribute(bankDists, 1));
  surfaceGeo.setIndex(indices);
  surfaceGeo.computeVertexNormals();

  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sunDir.clone().normalize() },
    uBoat0: { value: new THREE.Vector4(4.5, 0, 30, 1) },
    uBoat1: { value: new THREE.Vector4(-9.5, 0, -34, 1) },
  };

  const waterMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aBankDist;
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vBankDist;

      void main() {
        vec3 p = position;
        float shoreAtten = smoothstep(0.0, 4.0, aBankDist);
        float w1 = sin(p.z * 0.24 - uTime * 1.4 + p.x * 0.11) * 0.09;
        float w2 = cos(p.x * 0.31 + p.z * 0.15 - uTime * 1.05) * 0.05;
        p.y += (w1 + w2) * shoreAtten;

        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        vBankDist = aBankDist;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec4 uBoat0;
      uniform vec4 uBoat1;

      varying vec3 vWorldPos;
      varying float vBankDist;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.12);
        return fract(p.x * p.y);
      }

      // 平滑值噪声：避免规则正弦网格产生斑点
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbmFlow(vec2 p) {
        float v = 0.0;
        v += 0.55 * vnoise(p);
        v += 0.30 * vnoise(p * 2.13 + vec2(4.2, -1.7));
        v += 0.15 * vnoise(p * 4.31 + vec2(-2.9, 6.1));
        return v;
      }

      void main() {
        // 沿河道纵向拉伸的有机流纹（完全无规则斑点）
        vec2 flowUV1 = vec2(vWorldPos.x * 0.24, (vWorldPos.z - uTime * 2.3) * 0.09);
        vec2 flowUV2 = vec2(vWorldPos.x * 0.42 + 11.3, (vWorldPos.z - uTime * 1.6) * 0.17);

        float n1 = fbmFlow(flowUV1);
        float n2 = fbmFlow(flowUV2 + vec2(n1 * 0.85, 0.0));

        // 宋画青绿设色：浅岸暖碧 -> 河心深青绿
        vec3 shallowCol = vec3(0.34, 0.57, 0.55);
        vec3 deepCol    = vec3(0.18, 0.40, 0.44);
        float depthT = smoothstep(0.6, 12.0, vBankDist);
        vec3 col = mix(shallowCol, deepCol, depthT);

        // 细长轻柔的水面流丝与层次明暗（配合体素风格的阶梯量化微韵律）
        float band = floor(n2 * 5.0) / 5.0;
        col += vec3(0.05, 0.08, 0.075) * (band - 0.42);

        // 细碎的顺流亮水丝
        float ribbon = smoothstep(0.66, 0.82, n2) * smoothstep(0.45, 0.72, n1);
        col += vec3(0.11, 0.15, 0.14) * ribbon;

        // 虹桥桥下自然投影与倒影暗部
        float underBridge = smoothstep(13.5, 7.5, abs(vWorldPos.z));
        col *= mix(1.0, 0.76, underBridge * 0.75);

        // 驳岸与码头边缘像素感微沫
        float shoreShift = (n1 - 0.5) * 0.9;
        float foamEdge = 1.0 - smoothstep(0.15, 1.75 + shoreShift, vBankDist);
        float foamStep = step(0.42, vnoise(floor(vec2(vWorldPos.x, vWorldPos.z - uTime * 1.1) * 1.4)));
        col = mix(col, vec3(0.84, 0.90, 0.87), foamEdge * (0.28 + 0.34 * foamStep));

        // 行船周边柔和波动水晕
        float d0 = length((vWorldPos.xz - uBoat0.xz) * vec2(1.35, 0.42));
        float ring0 = sin(d0 * 2.5 - uTime * 5.0) * exp(-d0 * 0.25) * step(d0, 11.0) * uBoat0.w;
        float d1 = length((vWorldPos.xz - uBoat1.xz) * vec2(1.5, 0.58));
        float ring1 = sin(d1 * 2.7 - uTime * 4.6) * exp(-d1 * 0.30) * step(d1, 7.5) * uBoat1.w;
        col += vec3(0.22, 0.27, 0.26) * max(0.0, ring0 + ring1);

        // 适度日光高光波光与浅淡天光菲涅尔反射
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 approxN = normalize(vec3((n2 - 0.5) * 0.16, 1.0, (n1 - 0.5) * 0.18));
        vec3 halfV = normalize(uSunDir + viewDir);
        float spec = pow(max(dot(approxN, halfV), 0.0), 46.0);
        col += vec3(1.0, 0.94, 0.79) * spec * 0.42 * (1.0 - underBridge * 0.8);

        float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 3.0);
        col = mix(col, vec3(0.75, 0.82, 0.80), fresnel * 0.24);

        float alpha = mix(0.74, 0.88, depthT);
        alpha = clamp(alpha + foamEdge * 0.12, 0.0, 0.95);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const surfaceMesh = new THREE.Mesh(surfaceGeo, waterMat);
  surfaceMesh.renderOrder = 2;
  group.add(surfaceMesh);

  // 展台上下游两端的半透明水体断面玻璃墙
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x3b7478,
    roughness: 0.28,
    metalness: 0.04,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });

  for (const endZ of [MIN_Z + 0.08, MAX_Z - 0.08]) {
    const b = riverBanks(endZ);
    const w = b.east - b.west + 0.4;
    const h = WATER_Y - 1.8;
    const capGeo = new THREE.PlaneGeometry(w, h);
    const cap = new THREE.Mesh(capGeo, wallMat);
    cap.position.set(b.center, 1.8 + h * 0.5, endZ);
    group.add(cap);
  }

  return {
    group,
    update(simTime, mainBoatPos, smallBoatPos) {
      uniforms.uTime.value = simTime;
      if (mainBoatPos) {
        uniforms.uBoat0.value.set(mainBoatPos.x, 0, mainBoatPos.z, mainBoatPos.vis ?? 1);
      }
      if (smallBoatPos) {
        uniforms.uBoat1.value.set(smallBoatPos.x, 0, smallBoatPos.z, smallBoatPos.vis ?? 1);
      }
    },
  };
}
