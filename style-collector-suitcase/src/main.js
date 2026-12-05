import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_PRESET } from './constants.js';
import { createStudioStage } from './scene/studio.js';
import { createSuitcase } from './scene/suitcase.js';
import { createWorldClayRamen } from './worlds/worldClayRamen.js';
import { createWorldPaperStation } from './worlds/worldPaperStation.js';
import { createWorldVoxelRooftop } from './worlds/worldVoxelRooftop.js';
import { createWorldMangaDesk } from './worlds/worldMangaDesk.js';
import { createStateController } from './controller/stateController.js';
import { createHUD } from './ui/hud.js';
import { easeOutCubic } from './utils/easing.js';

function initArtwork() {
  const container = document.getElementById('canvas-stage');
  if (!container) return;

  // ---------------------------------------------------------------------------
  // 1. RENDERER, SCENE, CAMERA & STUDIO STAGE
  // ---------------------------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    CAMERA_PRESET.FOV,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.1,
    60
  );

  // Studio neutral lighting, reflections, and seamless contact-shadow floor
  createStudioStage(renderer, scene);

  // ---------------------------------------------------------------------------
  // 2. ORBIT CONTROLS + RESPONSIVE VIEWPORT FRAMING
  // ---------------------------------------------------------------------------
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.068;
  controls.enablePan = false;
  controls.rotateSpeed = 0.78;
  controls.zoomSpeed = 0.85;
  controls.minDistance = CAMERA_PRESET.MIN_DISTANCE;
  controls.maxDistance = CAMERA_PRESET.MAX_DISTANCE;
  controls.minPolarAngle = CAMERA_PRESET.MIN_POLAR;
  controls.maxPolarAngle = CAMERA_PRESET.MAX_POLAR;

  const defaultPos = new THREE.Vector3(...CAMERA_PRESET.POSITION);
  const defaultTarget = new THREE.Vector3(...CAMERA_PRESET.TARGET);

  function computeResponsivePose() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const aspect = w / h;

    const target = defaultTarget.clone();
    const baseOffset = defaultPos.clone().sub(target);
    const baseDist = baseOffset.length();
    const dir = baseOffset.normalize();

    // Mathematically guarantee the entire open suitcase (horizontal ~8.4u incl. 3/4 angle & dial,
    // vertical ~6.6u incl. open lid & base feet) fits cleanly inside ANY viewport aspect ratio
    let fov = CAMERA_PRESET.FOV;
    if (aspect < 0.85) {
      fov = 40;
    }

    const vFovRad = (fov * Math.PI) / 180;
    const tanHalfV = Math.tan(vFovRad * 0.5);
    const tanHalfH = tanHalfV * aspect;

    // Required clear half-extents around target (includes subtle margin for top & bottom HUD)
    const needHalfW = aspect < 0.85 ? 4.45 : 4.35;
    const needHalfH = aspect < 0.85 ? 4.35 : 3.75;

    const distForW = needHalfW / Math.max(0.12, tanHalfH);
    const distForH = needHalfH / Math.max(0.12, tanHalfV);
    const dist = Math.max(baseDist, distForW, distForH);

    // On tall portrait mobile screens, shift target slightly down so suitcase centers between top & bottom UI
    if (aspect < 0.85) {
      target.y -= 0.18;
    }

    // Ensure OrbitControls maxDistance always permits our responsive portrait distance
    controls.maxDistance = Math.max(CAMERA_PRESET.MAX_DISTANCE, dist * 1.45);

    return {
      fov,
      position: target.clone().addScaledVector(dir, dist),
      target,
    };
  }

  function applyInitialCameraPose() {
    const pose = computeResponsivePose();
    camera.fov = pose.fov;
    camera.aspect = Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight);
    camera.position.copy(pose.position);
    controls.target.copy(pose.target);
    camera.updateProjectionMatrix();
    controls.update();
  }
  applyInitialCameraPose();

  // Smooth reset-view glide animation (auto-cancels if user drags)
  let resetAnim = null;
  function triggerResetView() {
    const pose = computeResponsivePose();
    resetAnim = {
      elapsed: 0,
      duration: 0.65,
      fromPos: camera.position.clone(),
      toPos: pose.position.clone(),
      fromTarget: controls.target.clone(),
      toTarget: pose.target.clone(),
    };
  }

  controls.addEventListener('start', () => {
    resetAnim = null;
  });

  // ---------------------------------------------------------------------------
  // 3. ASSEMBLE VINTAGE SUITCASE & THE FOUR DISTINCT MINIATURE WORLDS
  // ---------------------------------------------------------------------------
  const suitcase = createSuitcase();
  scene.add(suitcase.root);

  const worlds = [
    createWorldClayRamen(),
    createWorldPaperStation(),
    createWorldVoxelRooftop(),
    createWorldMangaDesk(),
  ];

  worlds.forEach((world) => {
    suitcase.stageContentRoot.add(world.stageGroup);
    suitcase.lidContentRoot.add(world.lidGroup);
  });

  // ---------------------------------------------------------------------------
  // 4. INTERACTION STATE MACHINE & MINIMALIST GALLERY HUD
  // ---------------------------------------------------------------------------
  let hud = null;
  const controller = createStateController({
    suitcase,
    worlds,
    onStateChange(snapshot) {
      if (hud) hud.sync(snapshot);
    },
  });

  hud = createHUD({
    onSelectWorld: (idx) => controller.selectWorld(idx),
    onToggleCase: () => controller.toggleCase(),
    onToggleMotion: () => controller.toggleMotionPaused(),
    onResetView: () => triggerResetView(),
  });
  hud.sync({
    state: 'CLOSED',
    activeIndex: 0,
    displayIndex: 0,
    queuedWorldIndex: null,
    isOpen: false,
    isBusy: false,
    motionPaused: false,
  });

  // ---------------------------------------------------------------------------
  // 5. DIRECT 3D RAYCAST INTERACTION ON SUITCASE DIAL & LATCHES (Drag-Safe!)
  // ---------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let downX = 0;
  let downY = 0;
  let downTime = 0;

  function getInteractiveRole(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);

    const hits = raycaster.intersectObject(suitcase.root, true);
    for (let i = 0; i < hits.length; i++) {
      const role = hits[i].object.userData?.interactive;
      if (role) return role;
      // Stop on first opaque suitcase hit so clicking through suitcase wall doesn't hit back side
      if (hits[i].object.visible) return null;
    }
    return null;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
    downTime = performance.now();
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    // Only check hover cursor when no button is pressed
    if (e.buttons !== 0) {
      container.classList.remove('is-hovering-interactive');
      return;
    }
    const role = getInteractiveRole(e.clientX, e.clientY);
    container.classList.toggle('is-hovering-interactive', Boolean(role));
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    const elapsed = performance.now() - downTime;
    // Strict click vs orbit-drag threshold: dragging NEVER accidentally triggers open/close/switch!
    if (dist > 5 || elapsed > 360) return;

    const role = getInteractiveRole(e.clientX, e.clientY);
    if (role === 'dial') {
      hud.markInteracted();
      controller.cycleNextWorld();
    } else if (role === 'caseToggle') {
      hud.markInteracted();
      controller.toggleCase();
    }
  });

  // ---------------------------------------------------------------------------
  // 6. RESIZE HANDLING (Desktop Widescreen <-> Narrow Portrait Mobile)
  // ---------------------------------------------------------------------------
  let lastWasPortrait = container.clientWidth < container.clientHeight;
  function handleResize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const isPortrait = w < h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);

    const pose = computeResponsivePose();
    camera.fov = pose.fov;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    // Smoothly refit distance when orientation or narrow aspect crosses framing bounds
    if (isPortrait !== lastWasPortrait || w < 720) {
      camera.position.copy(pose.position);
      controls.target.copy(pose.target);
      controls.update();
    }
    lastWasPortrait = isPortrait;
  }
  window.addEventListener('resize', handleResize);

  // ---------------------------------------------------------------------------
  // 7. BRIEF INITIAL CLOSED PAUSE -> AUTOMATIC CHOREOGRAPHED UNBOXING INTO WORLD 1
  // ---------------------------------------------------------------------------
  window.setTimeout(() => {
    controller.openInitial();
  }, 640);

  // ---------------------------------------------------------------------------
  // 8. SINGLE CLEAN ANIMATION LOOP (Zero per-frame allocations)
  // ---------------------------------------------------------------------------
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    // Optional smooth camera reset glide
    if (resetAnim) {
      resetAnim.elapsed += dt;
      const t = easeOutCubic(Math.min(1, resetAnim.elapsed / resetAnim.duration));
      camera.position.lerpVectors(resetAnim.fromPos, resetAnim.toPos, t);
      controls.target.lerpVectors(resetAnim.fromTarget, resetAnim.toTarget, t);
      if (resetAnim.elapsed >= resetAnim.duration) {
        resetAnim = null;
      }
    }

    controller.update(dt);
    controls.update();
    renderer.render(scene, camera);
  }

  // Expose lightweight non-intrusive debug/verification hook on window for automated QA
  window.__SUITCASE_ARTWORK__ = {
    selectWorld: (i) => controller.selectWorld(i),
    toggleCase: () => controller.toggleCase(),
    toggleMotion: () => controller.toggleMotionPaused(),
    resetView: () => triggerResetView(),
    getState: () => controller.getSnapshot(),
    setCameraAngle: (x, y, z, tx = 0, ty = 1.85, tz = -0.35) => {
      resetAnim = null;
      camera.position.set(x, y, z);
      controls.target.set(tx, ty, tz);
      controls.update();
    },
  };

  animate();
}

initArtwork();
