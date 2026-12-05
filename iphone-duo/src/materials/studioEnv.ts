import * as THREE from 'three';
import { LightingPresetId } from '../config/specs';

export interface StudioRig {
  updatePreset: (preset: LightingPresetId) => void;
  dispose: () => void;
}

/**
 * Generates an offline procedural HDR-like studio reflection environment using PMREMGenerator
 * with softbox overhead panels, architectural side light cards, and subtle rim strips.
 * Makes mirror-polished Grade 5 Titanium and Ceramic Shield glass read realistically without
 * any external HDR downloads.
 */
function buildStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  preset: LightingPresetId
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();

  const configs: Record<
    LightingPresetId,
    {
      bg: number;
      overhead: number;
      leftCard: number;
      rightCard: number;
      rimStrip: number;
      floorBounce: number;
    }
  > = {
    'soft-studio': {
      bg: 0xe6e4de,
      overhead: 0xffffff,
      leftCard: 0xf7f5f0,
      rightCard: 0xe9eef6,
      rimStrip: 0xffffff,
      floorBounce: 0xd8d5ce
    },
    'dark-monolith': {
      bg: 0x0d1016,
      overhead: 0xdce4f0,
      leftCard: 0x9db4d0,
      rightCard: 0x5c6f89,
      rimStrip: 0xf4f7fc,
      floorBounce: 0x161b24
    },
    'raking-key': {
      bg: 0x1a1c21,
      overhead: 0xffeede,
      leftCard: 0xffd7b0,
      rightCard: 0x7694ba,
      rimStrip: 0xfff4e4,
      floorBounce: 0x252427
    }
  };

  const c = configs[preset];
  envScene.background = new THREE.Color(c.bg);

  const addPanel = (
    w: number,
    h: number,
    color: number,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Overhead softbox — crisp specular highlight running along polished titanium top bevels
  addPanel(26, 16, c.overhead, preset === 'soft-studio' ? 2.2 : 3.2, [0, 18, 2]);
  // Front-left architectural soft strip
  addPanel(14, 22, c.leftCard, preset === 'raking-key' ? 4.2 : 2.5, [-20, 6, 14]);
  // Right cool fill card
  addPanel(16, 20, c.rightCard, preset === 'soft-studio' ? 1.8 : 2.1, [20, 4, 10]);
  // Rear narrow specular rim light strips (define titanium edge silhouette)
  addPanel(5, 24, c.rimStrip, preset === 'dark-monolith' ? 4.5 : 3.0, [-14, 5, -18]);
  addPanel(5, 24, c.rimStrip, preset === 'dark-monolith' ? 4.0 : 2.6, [15, 6, -16]);
  // Dark contrast flags for true mirror-chrome titanium streaks
  if (preset === 'soft-studio') {
    addPanel(7, 22, 0x3b4049, 1.0, [-11, 2, 16]);
    addPanel(6, 22, 0x454a54, 1.0, [13, 1, 15]);
  }
  // Soft floor bounce
  addPanel(40, 40, c.floorBounce, 1.0, [0, -16, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
  pmrem.dispose();
  return rt.texture;
}

export function createStudioRig(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  initialPreset: LightingPresetId
): StudioRig {
  const envCache = new Map<LightingPresetId, THREE.Texture>();

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc8c5be, 0.7);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffcf7, 1.85);
  keyLight.position.set(16, 24, 22);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 6;
  keyLight.shadow.camera.far = 65;
  keyLight.shadow.camera.left = -18;
  keyLight.shadow.camera.right = 18;
  keyLight.shadow.camera.top = 16;
  keyLight.shadow.camera.bottom = -16;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.7);
  fillLight.position.set(-20, 10, 14);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.95);
  rimLight.position.set(-10, 14, -22);
  scene.add(rimLight);

  // Subtle studio shadow catcher plane below the floating device
  const floorGeo = new THREE.PlaneGeometry(70, 70);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -7.6;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Subtle architectural pedestal halo ring on studio floor
  const ringGeo = new THREE.RingGeometry(8.6, 8.72, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = -7.58;
  scene.add(ringMesh);

  const getEnv = (preset: LightingPresetId): THREE.Texture => {
    let tex = envCache.get(preset);
    if (!tex) {
      tex = buildStudioEnvironment(renderer, preset);
      envCache.set(preset, tex);
    }
    return tex;
  };

  const updatePreset = (preset: LightingPresetId) => {
    scene.environment = getEnv(preset);
    if (preset === 'soft-studio') {
      renderer.toneMappingExposure = 1.06;
      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0xd2cfc8);
      hemiLight.intensity = 0.72;
      keyLight.color.setHex(0xfffdf8);
      keyLight.intensity = 1.75;
      keyLight.position.set(16, 24, 22);
      fillLight.color.setHex(0xe2ebfa);
      fillLight.intensity = 0.72;
      rimLight.color.setHex(0xffffff);
      rimLight.intensity = 0.85;
      floorMat.opacity = 0.13;
      ringMat.color.setHex(0x1e2430);
      ringMat.opacity = 0.07;
    } else if (preset === 'dark-monolith') {
      renderer.toneMappingExposure = 1.15;
      hemiLight.color.setHex(0xd2dff4);
      hemiLight.groundColor.setHex(0x141822);
      hemiLight.intensity = 0.55;
      keyLight.color.setHex(0xf3f7ff);
      keyLight.intensity = 1.95;
      keyLight.position.set(15, 22, 20);
      fillLight.color.setHex(0x7ca2d4);
      fillLight.intensity = 0.65;
      rimLight.color.setHex(0xdceaff);
      rimLight.intensity = 1.45;
      floorMat.opacity = 0.34;
      ringMat.color.setHex(0x8ba7cc);
      ringMat.opacity = 0.12;
    } else {
      // raking-key: dramatic warm sculptural side light + cool back rim
      renderer.toneMappingExposure = 1.12;
      hemiLight.color.setHex(0xffebd6);
      hemiLight.groundColor.setHex(0x1f2228);
      hemiLight.intensity = 0.48;
      keyLight.color.setHex(0xffe2c2);
      keyLight.intensity = 2.45;
      keyLight.position.set(-24, 14, 15);
      fillLight.color.setHex(0x7fa4d6);
      fillLight.intensity = 0.58;
      rimLight.color.setHex(0xfff0dd);
      rimLight.intensity = 1.35;
      floorMat.opacity = 0.28;
      ringMat.color.setHex(0xd4b698);
      ringMat.opacity = 0.11;
    }
  };

  updatePreset(initialPreset);

  return {
    updatePreset,
    dispose() {
      envCache.forEach((tex) => tex.dispose());
      envCache.clear();
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
    }
  };
}
