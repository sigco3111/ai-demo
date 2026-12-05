import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createSkyAndLights } from './environment/skyAndLights.js';
import { buildDioramaBase } from './environment/dioramaBase.js';
import { buildOceanAndReefs } from './environment/oceanAndSea.js';
import { buildLighthouseAndBoat } from './environment/lighthouseAndBoat.js';
import { buildClassCRV } from './rv/classCRV.js';
import { buildCampProps } from './camp/campProps.js';
import { buildCliffStructures } from './camp/cliffStructures.js';
import { buildSeabirds } from './animation/seabirds.js';

// ==================== RENDERER & SCENE SETUP (ZERO UI!) ====================
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x28274d, 0.0036);

// Telephoto-leaning collectible model camera lens (36° FOV)
const camera = new THREE.PerspectiveCamera(
  36,
  window.innerWidth / window.innerHeight,
  0.2,
  280
);
camera.position.set(22.8, 15.8, 22.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(-0.35, 3.25, -0.25);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.rotateSpeed = 0.78;
controls.zoomSpeed = 0.92;
controls.panSpeed = 0.75;
controls.minDistance = 4.2;
controls.maxDistance = 54;
controls.maxPolarAngle = Math.PI * 0.492;
controls.minPolarAngle = 0.14;
controls.update();

// ==================== BUILD COMPLETE DIORAMA WORLD ====================
const sky = createSkyAndLights(scene);
buildDioramaBase(scene);
const ocean = buildOceanAndReefs(scene);
const seaLandmarks = buildLighthouseAndBoat(scene);
const rv = buildClassCRV(scene);
const camp = buildCampProps(scene, rv.anchors);
const cliff = buildCliffStructures(scene);
const seabirds = buildSeabirds(scene);

// ==================== RESPONSIVE RESIZE ====================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==================== ANIMATION LOOP ====================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  sky.update(elapsed);
  ocean.update(elapsed);
  seaLandmarks.update(elapsed);
  rv.update(elapsed);
  camp.update(elapsed);
  cliff.update(elapsed);
  seabirds.update(elapsed);

  controls.update();
  renderer.render(scene, camera);
}

animate();
