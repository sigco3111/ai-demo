import * as THREE from 'three';
import { createEarthTextures } from '../materials/proceduralTextures';

export type LightingMode = 'orbital' | 'studio';

export interface SceneEnvironment {
  mode: LightingMode;
  setMode: (mode: LightingMode) => void;
  update: (deltaSec: number) => void;
  dispose: () => void;
}

/**
 * 构建近地轨道实景（蔚蓝地球弧面 + 大气边缘辉光 Shader + 深空星场 + 太阳/地反光）
 * 与工程检视棚光双光效环境
 */
export function createSceneEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
): SceneEnvironment {
  // 1. Procedural PMREM reflections so metallic aluminum & gold MLI shine realistically
  const pmremGen = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1526);

  const sunCard = new THREE.Mesh(
    new THREE.SphereGeometry(4, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff5e4 })
  );
  sunCard.position.set(18, 14, -15);
  envScene.add(sunCard);

  const earthCard = new THREE.Mesh(
    new THREE.SphereGeometry(14, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x2c6eb8 })
  );
  earthCard.position.set(0, -24, 0);
  envScene.add(earthCard);

  const coolCard = new THREE.Mesh(
    new THREE.SphereGeometry(6, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x5c84b8 })
  );
  coolCard.position.set(-16, 10, 14);
  envScene.add(coolCard);

  const envRT = pmremGen.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  pmremGen.dispose();

  // 2. Lights
  const sunLight = new THREE.DirectionalLight(0xfff6e8, 3.25);
  sunLight.position.set(42, 34, -36);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 140;
  sunLight.shadow.camera.left = -45;
  sunLight.shadow.camera.right = 45;
  sunLight.shadow.camera.top = 45;
  sunLight.shadow.camera.bottom = -45;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Earthshine upward blue albedo bounce light (authentic LEO spacewalk illumination)
  const earthBounceLight = new THREE.DirectionalLight(0x5299e6, 0.95);
  earthBounceLight.position.set(-12, -45, 16);
  scene.add(earthBounceLight);

  // Subtle rim light to keep dark silhouettes crisp against space
  const rimLight = new THREE.DirectionalLight(0xb8d4f4, 0.72);
  rimLight.position.set(-38, 18, 38);
  scene.add(rimLight);

  const hemiLight = new THREE.HemisphereLight(0x88b4e8, 0x1c3a62, 0.55);
  scene.add(hemiLight);

  // 3. Orbital Backdrop: Starfield + Curved Low-Earth Orbit Planet + Fresnel Atmosphere Halo
  const orbitalGroup = new THREE.Group();
  orbitalGroup.name = 'OrbitalBackdrop';
  scene.add(orbitalGroup);

  // Starfield (3200 stars)
  const starCount = 3200;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  let seed = 4242;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < starCount; i++) {
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 460 + rand() * 140;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const tint = rand();
    const bright = 0.55 + rand() * 0.45;
    starColors[i * 3] = bright * (tint > 0.75 ? 1.0 : 0.86);
    starColors[i * 3 + 1] = bright * 0.92;
    starColors[i * 3 + 2] = bright * (tint < 0.35 ? 1.0 : 0.88);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.45,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    sizeAttenuation: true
  });
  const stars = new THREE.Points(starGeo, starMat);
  orbitalGroup.add(stars);

  // Curved Earth Horizon below (-Y nadir direction, authentic 400 km orbital altitude feel)
  const earthRadius = 320;
  const earthCenterY = -362;
  const { map: earthMap, cloudsMap } = createEarthTextures();

  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, 72, 48),
    new THREE.MeshStandardMaterial({
      map: earthMap,
      roughness: 0.72,
      metalness: 0.08
    })
  );
  earthMesh.position.set(0, earthCenterY, 24);
  earthMesh.rotation.z = 0.35;
  orbitalGroup.add(earthMesh);

  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius + 1.4, 64, 42),
    new THREE.MeshStandardMaterial({
      map: cloudsMap,
      transparent: true,
      opacity: 0.82,
      roughness: 0.9,
      depthWrite: false
    })
  );
  cloudMesh.position.copy(earthMesh.position);
  cloudMesh.rotation.z = 0.35;
  orbitalGroup.add(cloudMesh);

  // Fresnel Atmospheric Blue Limb Glow Shader
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      glowColor: { value: new THREE.Color(0x3f9aff) }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float viewDot = dot(normalize(vNormal), normalize(vViewPos));
        float intensity = pow(clamp(0.62 - viewDot, 0.0, 1.0), 3.4);
        gl_FragColor = vec4(glowColor, intensity * 0.95);
      }
    `
  });
  const atmoMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius + 12, 64, 42),
    atmoMat
  );
  atmoMesh.position.copy(earthMesh.position);
  orbitalGroup.add(atmoMesh);

  // 4. Studio CAD Reference Grid (only shown in 'studio' mode)
  const studioGrid = new THREE.GridHelper(110, 44, 0x2d4868, 0x162235);
  studioGrid.position.y = -29;
  studioGrid.visible = false;
  scene.add(studioGrid);

  let currentMode: LightingMode = 'orbital';

  const setMode = (mode: LightingMode) => {
    currentMode = mode;
    if (mode === 'orbital') {
      scene.background = new THREE.Color(0x050912);
      orbitalGroup.visible = true;
      studioGrid.visible = false;
      sunLight.intensity = 3.25;
      earthBounceLight.intensity = 0.95;
      earthBounceLight.color.setHex(0x5299e6);
      rimLight.intensity = 0.72;
      hemiLight.intensity = 0.55;
    } else {
      scene.background = new THREE.Color(0x0f1724);
      orbitalGroup.visible = false;
      studioGrid.visible = true;
      sunLight.intensity = 2.65;
      earthBounceLight.intensity = 1.45;
      earthBounceLight.color.setHex(0xcfe0f5);
      rimLight.intensity = 1.35;
      hemiLight.intensity = 1.15;
    }
  };

  setMode('orbital');

  return {
    get mode() {
      return currentMode;
    },
    setMode,
    update: (deltaSec: number) => {
      if (orbitalGroup.visible) {
        earthMesh.rotation.y += deltaSec * 0.0045;
        cloudMesh.rotation.y += deltaSec * 0.0062;
      }
    },
    dispose: () => {
      envRT.dispose();
      earthMap.dispose();
      cloudsMap.dispose();
      starGeo.dispose();
      starMat.dispose();
      atmoMat.dispose();
    }
  };
}
