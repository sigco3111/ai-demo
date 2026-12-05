import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getSharedTextures } from '../utils/textures.js';

/**
 * Sets up the quiet warm-stone museum gallery studio lighting, PMREM environment,
 * and seamless contact-shadow floor plane.
 * External studio lighting stays neutral and constant across all four worlds.
 */
export function createStudioStage(renderer, scene) {
  // Subtle procedural studio environment for metallic brass & puddle specular reflections only
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  // Fixed neutral warm-gallery studio lighting
  const hemiLight = new THREE.HemisphereLight(0xfffdf8, 0xbab0a2, 0.78);
  hemiLight.position.set(0, 12, 0);
  scene.add(hemiLight);

  // Primary 3/4 overhead studio key light casting soft high-res shadows
  const keyLight = new THREE.DirectionalLight(0xfff8ee, 1.48);
  keyLight.position.set(6.8, 11.4, 7.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2.5;
  keyLight.shadow.camera.far = 26;
  const d = 6.2;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.00055;
  keyLight.shadow.normalBias = 0.022;
  keyLight.shadow.radius = 3.4;
  scene.add(keyLight);

  // Cool-neutral left studio fill bounce
  const fillLight = new THREE.DirectionalLight(0xdfe6f2, 0.44);
  fillLight.position.set(-7.5, 5.2, 4.2);
  scene.add(fillLight);

  // Subtle rear-left rim to crisp up brass bevels and lid thickness
  const rimLight = new THREE.DirectionalLight(0xfff1dc, 0.34);
  rimLight.position.set(-2.5, 7.8, -8.5);
  scene.add(rimLight);

  // Seamless studio floor receiving soft real-time directional shadows
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.ShadowMaterial({
      color: 0x332b23,
      opacity: 0.19,
    })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = 0;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Soft grounded ambient occlusion footprint directly under the suitcase feet
  const { contactAO } = getSharedTextures();
  const aoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 6.6),
    new THREE.MeshBasicMaterial({
      map: contactAO,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  aoPlane.rotation.x = -Math.PI / 2;
  aoPlane.position.y = 0.004;
  scene.add(aoPlane);

  return {
    keyLight,
    hemiLight,
    dispose() {
      envTex.dispose();
    },
  };
}
