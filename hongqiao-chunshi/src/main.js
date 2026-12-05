import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { VoxelWorld } from './voxel/VoxelWorld.js';
import { StaticMicroBatch } from './voxel/MicroVoxel.js';
import { buildTerrain } from './world/terrain.js';
import { buildRainbowBridge } from './world/bridge.js';
import { buildBankBuildings } from './world/buildings.js';
import { buildMarketDetails } from './world/marketDetails.js';
import { createBianRiverWater } from './dynamic/water.js';
import { createCrowdSystem } from './dynamic/characters.js';
import { createBoatsSystem } from './dynamic/boats.js';
import { createAtmosphereSystem } from './dynamic/atmosphere.js';
import { CAMERA_VIEWS, setupHUD } from './ui/hud.js';

function init() {
  const canvas = document.getElementById('scene-canvas');

  // =========================================================================
  // 1. 渲染器与色调映射（温暖春日宋画质感 + 软阴影）
  // =========================================================================
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe6dfd0);
  scene.fog = new THREE.FogExp2(0xe9e1d2, 0.00175);

  // =========================================================================
  // 2. 相机与交互控制（旋转、滚轮缩放、右键/Shift平移 + WASD 平滑漫游）
  // =========================================================================
  const camera = new THREE.PerspectiveCamera(
    39,
    window.innerWidth / window.innerHeight,
    0.8,
    950
  );
  camera.position.set(...CAMERA_VIEWS.hero.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...CAMERA_VIEWS.hero.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.rotateSpeed = 0.78;
  controls.zoomSpeed = 0.95;
  controls.panSpeed = 0.95;
  controls.screenSpacePanning = false; // 水平地面平面平移，符合沙盘浏览直觉
  controls.minDistance = 22;
  controls.maxDistance = 235;
  controls.minPolarAngle = 0.14;
  controls.maxPolarAngle = Math.PI * 0.485; // 可压低至临水视角仰观木拱，但不穿入底座以下
  controls.update();

  // =========================================================================
  // 3. 春日天穹与三点式自然光影（主日光 + 天地漫射补光 + 河面冷碧轮廓补光）
  // =========================================================================
  const sunPos = new THREE.Vector3(-82, 114, 74);
  scene.add(createSpringSkyDome(sunPos));

  // 主暖春日太阳光（斜向 85° 侧逆光，勾勒屋檐、木拱肋、桥面市集与人群立体层次）
  const sunLight = new THREE.DirectionalLight(0xfff1d8, 2.25);
  sunLight.position.copy(sunPos);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 360;
  const d = 128;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.32;
  scene.add(sunLight);

  // 天空青灰 / 地面暖木色半球环境光（确保虹桥木拱内部交叠骨架层次分明、不死黑）
  const hemiLight = new THREE.HemisphereLight(0xc9dff0, 0xba9f7e, 0.92);
  scene.add(hemiLight);

  // 柔和河道方向补光（凸显背阴侧屋瓦与木构交接）
  const fillLight = new THREE.DirectionalLight(0xcde2e4, 0.36);
  fillLight.position.set(78, 48, -86);
  scene.add(fillLight);

  // 桥头微暖灯火点缀（克制低衰减，增强春日黄昏前/晨雾间市井暖意）
  const bridgeGlow = new THREE.PointLight(0xffcb82, 0.55, 65, 1.5);
  bridgeGlow.position.set(0, 29, 0);
  scene.add(bridgeGlow);

  // =========================================================================
  // 4. 构筑静态体素长卷（地形、河岸码头、宋代编木虹桥、两岸 13 栋建筑与市集道具）
  // =========================================================================
  const world = new VoxelWorld();
  const microBatch = new StaticMicroBatch();

  const { swayNodes } = buildTerrain(world);
  buildRainbowBridge(world, microBatch, swayNodes);
  buildBankBuildings(world, swayNodes);
  buildMarketDetails(world, microBatch, swayNodes);

  // 统一磨砂体素材质（接收阴影 + 启用逐顶点烘焙 AO 色）
  const voxelMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.87,
    metalness: 0.02,
  });

  const emissiveMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
  });

  // 网格化静态体素世界（仅 2 个 Draw Call 渲染整座微缩城市！）
  const { opaqueGeometry, emissiveGeometry } = world.buildGeometries();
  const staticWorldMesh = new THREE.Mesh(opaqueGeometry, voxelMat);
  staticWorldMesh.castShadow = true;
  staticWorldMesh.receiveShadow = true;
  scene.add(staticWorldMesh);

  if (emissiveGeometry.attributes.position.count > 0) {
    const lanternMesh = new THREE.Mesh(emissiveGeometry, emissiveMat);
    scene.add(lanternMesh);
  }

  // 静态精细 0.5 体素道具总合并网格（仅 1 个 Draw Call！）
  const microPropMesh = new THREE.Mesh(microBatch.toGeometry(), voxelMat);
  microPropMesh.castShadow = true;
  microPropMesh.receiveShadow = true;
  scene.add(microPropMesh);

  // =========================================================================
  // 5. 构建动态系统：汴河流动水体、4 艘宋船、54 名体素人物与微风氛围
  // =========================================================================
  const waterSystem = createBianRiverWater(sunPos);
  scene.add(waterSystem.group);

  const crowdSystem = createCrowdSystem(voxelMat);
  scene.add(crowdSystem.group);

  const boatsSystem = createBoatsSystem(voxelMat);
  scene.add(boatsSystem.group);

  const atmosphereSystem = createAtmosphereSystem(swayNodes);
  scene.add(atmosphereSystem.group);

  // =========================================================================
  // 6. 视角平滑过渡、WASD 漫游与 HUD 控制绑定
  // =========================================================================
  let isPlaying = true;
  let speedMul = 1.0;
  let simTime = 0;

  let transition = null;
  const startCameraTransition = (viewKey) => {
    const preset = CAMERA_VIEWS[viewKey] || CAMERA_VIEWS.hero;
    transition = {
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos: new THREE.Vector3(...preset.pos),
      toTarget: new THREE.Vector3(...preset.target),
      elapsed: 0,
      duration: 0.85,
    };
  };

  const hud = setupHUD({
    onPlayToggle: (playing) => { isPlaying = playing; },
    onSpeedChange: (sp) => { speedMul = sp; },
    onResetView: () => startCameraTransition('hero'),
    onSelectView: (key) => startCameraTransition(key),
  });

  // 用户手动拖拽/滚轮时立刻交还控制权
  controls.addEventListener('start', () => {
    if (transition) {
      transition = null;
      hud.clearActivePreset();
    }
  });

  // WASD / 方向键平滑地面漫游
  const pressedKeys = new Set();
  window.addEventListener('keydown', (e) => {
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      pressedKeys.add(e.code);
      if (transition) {
        transition = null;
        hud.clearActivePreset();
      }
    }
  });
  window.addEventListener('keyup', (e) => pressedKeys.delete(e.code));
  window.addEventListener('blur', () => pressedKeys.clear());

  const _fwd = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _panDelta = new THREE.Vector3();

  function applyKeyboardPan(dt) {
    if (pressedKeys.size === 0) return;
    let moveF = 0, moveR = 0;
    if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) moveF += 1;
    if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) moveF -= 1;
    if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) moveR += 1;
    if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) moveR -= 1;
    if (moveF === 0 && moveR === 0) return;

    camera.getWorldDirection(_fwd);
    _fwd.y = 0;
    if (_fwd.lengthSq() < 1e-4) _fwd.set(0, 0, -1);
    _fwd.normalize();
    _right.crossVectors(_fwd, camera.up).normalize();

    const distScale = Math.max(24, camera.position.distanceTo(controls.target) * 0.65);
    _panDelta.set(0, 0, 0)
      .addScaledVector(_fwd, moveF * distScale * dt)
      .addScaledVector(_right, moveR * distScale * dt);

    camera.position.add(_panDelta);
    controls.target.add(_panDelta);
  }

  function clampCameraBounds() {
    controls.target.x = Math.max(-92, Math.min(92, controls.target.x));
    controls.target.y = Math.max(7, Math.min(36, controls.target.y));
    controls.target.z = Math.max(-78, Math.min(78, controls.target.z));
    if (camera.position.y < 8.5) camera.position.y = 8.5;
  }

  // 响应窗口尺寸变化
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // 初始帧预先更新一次所有动态对象，使首帧画面即饱满生动
  boatsSystem.update(0, 0);
  crowdSystem.update(0, 0);
  atmosphereSystem.update(0, 0);
  waterSystem.update(0, boatsSystem.getMainBoatPos(), boatsSystem.getSmallBoatPos());

  // 暴露只读调试句柄方便自动化核验（不影响用户交互）
  window.__HONGQIAO_STATS__ = {
    totalCharacters: crowdSystem.count + boatsSystem.crewCount,
    landCharacters: crowdSystem.count,
    boatCrew: boatsSystem.crewCount,
    boats: 4,
    setView: (k) => {
      const p = CAMERA_VIEWS[k];
      if (!p) return;
      transition = null;
      camera.position.set(...p.pos);
      controls.target.set(...p.target);
      controls.update();
    },
    getDrawCalls: () => renderer.info.render.calls,
    getTriangles: () => renderer.info.render.triangles,
  };

  // 隐藏加载幕布
  const veil = document.getElementById('loading-veil');
  requestAnimationFrame(() => {
    veil?.classList.add('hidden');
  });

  // =========================================================================
  // 7. 主渲染循环
  // =========================================================================
  let lastNow = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const realDt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;

    if (transition) {
      transition.elapsed += realDt;
      const t = Math.min(1, transition.elapsed / transition.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(transition.fromPos, transition.toPos, ease);
      controls.target.lerpVectors(transition.fromTarget, transition.toTarget, ease);
      if (t >= 1) transition = null;
    }

    applyKeyboardPan(realDt);
    controls.update();
    clampCameraBounds();

    const simDt = isPlaying ? realDt * speedMul : 0;
    if (simDt > 0) {
      simTime += simDt;
      boatsSystem.update(simTime, simDt);
      crowdSystem.update(simTime, simDt);
      atmosphereSystem.update(simTime, simDt);
      waterSystem.update(
        simTime,
        boatsSystem.getMainBoatPos(),
        boatsSystem.getSmallBoatPos()
      );
    }

    renderer.render(scene, camera);

    // 首帧渲染后记录性能与元素统计到 canvas data-*（不侵入画面）
    if (!canvas.dataset.ready) {
      canvas.dataset.ready = '1';
      canvas.dataset.characters = String(crowdSystem.count + boatsSystem.crewCount);
      canvas.dataset.boats = '4';
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
    }
  }

  requestAnimationFrame(animate);
}

/** 春日宋画天穹渐变球（宣纸暖雾地平线 -> 淡天青穹顶 + 柔和朝阳晕） */
function createSpringSkyDome(sunPos) {
  const geo = new THREE.SphereGeometry(520, 24, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: sunPos.clone().normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        vec3 horizon = vec3(0.92, 0.88, 0.80); // 温润宣纸春雾
        vec3 zenith  = vec3(0.62, 0.77, 0.86); // 清朗春日青天
        vec3 col = mix(horizon, zenith, pow(h, 0.58));

        float sunAmt = max(dot(normalize(vDir), uSunDir), 0.0);
        col += vec3(1.0, 0.93, 0.78) * pow(sunAmt, 14.0) * 0.24;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

init();
