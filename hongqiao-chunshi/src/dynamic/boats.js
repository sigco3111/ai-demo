import * as THREE from 'three';
import { MicroVoxelBuilder } from '../voxel/MicroVoxel.js';
import { WORLD, riverCenterX } from '../world/geography.js';
import { createVoxelCharacter } from './characters.js';

/**
 * 构建汴河 4 艘风格统一的宋代体素船只与定向水纹尾迹：
 * 1. 主行进漕运大货船（翘首、尾舵、竹篷舱、货物、过桥自动倒桅杆、4 名摇橹撑篙船工 + V形尾迹）
 * 2. 反向通行乌篷小舟（黑竹篷、摇橹船工 + 乘客 + V形尾迹）
 * 3. 东南大码头靠泊货船（木跳板接码头、2 名理货船工 + 船侧水波）
 * 4. 西北鱼市码头靠泊渔船（渔筐渔网、木跳板、1 名渔夫）
 */
export function createBoatsSystem(sharedMat) {
  const group = new THREE.Group();
  const waterY = WORLD.WATER_Y;

  // =========================================================================
  // 1. 主行进汴河大漕船（沿东侧主航道由南 +Z 向北 -Z 穿桥而过）
  // =========================================================================
  const mainShip = buildMainCargoShip(sharedMat);
  group.add(mainShip.root);

  // =========================================================================
  // 2. 副行进乌篷小舟（沿西侧航道由北 -Z 向南 +Z 错峰穿桥）
  // =========================================================================
  const smallSampan = buildSmallSampan(sharedMat);
  group.add(smallSampan.root);

  // =========================================================================
  // 3. 东南大货运码头靠泊货船（与东南码头石台、跳板与搬运路线精准对应）
  // =========================================================================
  const mooredSE = buildMooredBarge(sharedMat);
  mooredSE.root.position.set(24.2, waterY, 41.5);
  group.add(mooredSE.root);

  // 东南靠泊船至码头石台木跳板（斜搭船舷至码头石台）
  const plankSE = buildGangplank(sharedMat, 5.2);
  plankSE.position.set(27.0, 8.65, 39.2);
  plankSE.rotation.z = 0.16;
  group.add(plankSE);

  // =========================================================================
  // 4. 西北鱼市码头靠泊渔船（紧贴西北码头石台与鱼行）
  // =========================================================================
  const mooredNW = buildMooredFishingBoat(sharedMat);
  mooredNW.root.position.set(-23.8, waterY, -41.5);
  group.add(mooredNW.root);

  const plankNW = buildGangplank(sharedMat, 4.8);
  plankNW.position.set(-26.1, 8.55, -40.8);
  plankNW.rotation.z = -0.16;
  group.add(plankNW);

  // 航行状态（开场主漕船位于桥南 31 格处：高桅赤幡完整挺立，数秒后优雅倒桅穿过虹桥！）
  let mainZ = 31.0;    // 向 -Z 航行
  let smallZ = -34.0;  // 向 +Z 航行

  const mainPosOut = { x: 4.5, z: mainZ, vis: 1 };
  const smallPosOut = { x: -9.5, z: smallZ, vis: 1 };

  return {
    group,
    crewCount: 9, // 4 + 2 + 2 + 1 = 9 名船上人物
    getMainBoatPos: () => mainPosOut,
    getSmallBoatPos: () => smallPosOut,
    update(simTime, dt) {
      // ---- 主漕船航行逻辑（+78 -> -78 连续循环）----
      const mainSpeed = 4.6;
      mainZ -= mainSpeed * dt;
      if (mainZ < -77) mainZ = 77;

      const mx = riverCenterX(mainZ) + 4.5;
      const mxAhead = riverCenterX(mainZ - 4.0) + 4.5;
      // 船头指向前进方向 (-Z)
      const mainYaw = Math.atan2(mxAhead - mx, -4.0);
      // 接近展台边缘时轻柔缩放隐入/驶出，避免突兀跳变
      const mainEdgeVis = smoothEdgeFade(mainZ, 67, 76);

      mainShip.root.position.set(
        mx,
        waterY + Math.sin(simTime * 2.1) * 0.16,
        mainZ
      );
      mainShip.root.rotation.set(
        Math.sin(simTime * 1.7) * 0.018,
        mainYaw + Math.PI, // 本地模型船首朝 -Z，故对齐 (dx, dz) 需加 PI
        Math.cos(simTime * 1.9) * 0.024
      );
      mainShip.root.scale.setScalar(0.001 + 0.999 * mainEdgeVis);
      mainShip.root.visible = mainEdgeVis > 0.02;

      // 经典宋画瞬间：距虹桥中心 |z| < 26 时平稳向前倒桅，过桥后再平稳升桅！
      // 向前倒向低矮前甲板上方，既不碰竹篷舱，也保持桥底净空 > 7 体素
      const bridgeProx = 1.0 - smoothstep(13.5, 27.5, Math.abs(mainZ));
      mainShip.mastPivot.rotation.x = -bridgeProx * 1.12;
      mainShip.pennant.rotation.y = Math.sin(simTime * 5.2) * 0.25;

      // 船工摇橹与双侧船桨/撑篙动画
      const stroke = Math.sin(simTime * 3.1);
      const lift   = Math.cos(simTime * 3.1);
      mainShip.oarPort.rotation.y = stroke * 0.42;
      mainShip.oarPort.rotation.z = 0.28 + Math.max(0, lift) * 0.18;
      mainShip.oarStbd.rotation.y = -stroke * 0.42;
      mainShip.oarStbd.rotation.z = -0.28 - Math.max(0, lift) * 0.18;
      mainShip.sternOar.rotation.z = Math.sin(simTime * 2.6) * 0.34;
      mainShip.poleStbd.rotation.x = 0.35 + Math.sin(simTime * 2.4 + 0.8) * 0.28;

      // 船工上身随划桨节律前倾后仰
      mainShip.crew[0].parts.torso.rotation.x = stroke * 0.16;
      mainShip.crew[1].parts.torso.rotation.x = -stroke * 0.16;
      mainShip.crew[2].parts.torso.rotation.x = Math.sin(simTime * 2.6) * 0.14;
      mainShip.crew[3].parts.head.rotation.y = Math.sin(simTime * 1.1) * 0.3;

      // 更新定向船尾 V 形水纹（准确指向船后 +Z 方向）
      updateWake(mainShip.wakePieces, simTime, 1.0);
      mainPosOut.x = mx;
      mainPosOut.z = mainZ;
      mainPosOut.vis = mainEdgeVis;

      // ---- 副乌篷小舟航行逻辑（-76 -> +76 反向穿桥）----
      const smallSpeed = 5.4;
      smallZ += smallSpeed * dt;
      if (smallZ > 76) smallZ = -76;

      const sx = riverCenterX(smallZ) - 9.5;
      const sxAhead = riverCenterX(smallZ + 4.0) - 9.5;
      const smallYaw = Math.atan2(sxAhead - sx, 4.0);
      const smallEdgeVis = smoothEdgeFade(smallZ, 66, 75);

      smallSampan.root.position.set(
        sx,
        waterY + Math.sin(simTime * 2.6 + 1.4) * 0.14,
        smallZ
      );
      smallSampan.root.rotation.set(
        Math.sin(simTime * 2.2 + 0.7) * 0.022,
        smallYaw + Math.PI,
        Math.cos(simTime * 2.5) * 0.03
      );
      smallSampan.root.scale.setScalar(0.001 + 0.999 * smallEdgeVis);
      smallSampan.root.visible = smallEdgeVis > 0.02;

      smallSampan.scullOar.rotation.z = Math.sin(simTime * 3.4) * 0.38;
      smallSampan.boatman.parts.torso.rotation.x = Math.sin(simTime * 3.4) * 0.15;
      updateWake(smallSampan.wakePieces, simTime + 1.2, 0.75);

      smallPosOut.x = sx;
      smallPosOut.z = smallZ;
      smallPosOut.vis = smallEdgeVis;

      // ---- 两艘靠泊船微幅系泊浮沉与船工整理货物 ----
      mooredSE.root.position.y = waterY + Math.sin(simTime * 1.6 + 0.5) * 0.10;
      mooredSE.root.rotation.z = Math.cos(simTime * 1.4) * 0.015;
      mooredSE.workers[0].parts.armL.rotation.x = -0.6 - Math.sin(simTime * 2.4) * 0.35;
      mooredSE.workers[0].parts.armR.rotation.x = -0.6 - Math.sin(simTime * 2.4) * 0.35;
      mooredSE.workers[1].parts.head.rotation.y = Math.sin(simTime * 1.2) * 0.35;

      mooredNW.root.position.y = waterY + Math.sin(simTime * 1.9 + 2.1) * 0.10;
      mooredNW.root.rotation.z = Math.cos(simTime * 1.7 + 1.0) * 0.02;
      mooredNW.fisherman.parts.armR.rotation.x = -0.5 - Math.sin(simTime * 2.0) * 0.4;
    },
  };
}

/* =========================================================================
 * 1. 主行进汴河漕船模型（船首 -Z，船尾 +Z）
 * ========================================================================= */
function buildMainCargoShip(sharedMat) {
  const root = new THREE.Group();
  const S = 0.5;
  const b = new MicroVoxelBuilder(S);

  // 船底与翘首平底船体（长 44 微格 = 22 世界单位，宽 14 微格 = 7 世界单位）
  for (let z = -22; z <= 21; z++) {
    // 船头(-Z)与船尾(+Z)自然收窄并向上翘起
    const normZ = z / 22;
    const halfW = Math.max(2, Math.round(7.2 * Math.sqrt(Math.max(0.08, 1 - normZ * normZ * 0.86))));
    const sheer = Math.floor(Math.pow(Math.abs(normZ), 2.6) * 4.5); // 船首船尾优雅上翘

    // 船底与舱板
    b.box(-halfW + 1, sheer - 1, z, halfW - 1, sheer + 1, z, 0x9b7449);
    // 两侧船舷与暗木肋条
    const sideCol = (z % 4 === 0) ? 0x5c3c24 : 0x7d5332;
    b.box(-halfW, sheer, z, -halfW, sheer + 4, z, sideCol);
    b.box( halfW, sheer, z,  halfW, sheer + 4, z, sideCol);
    // 舷缘深木压条
    b.set(-halfW, sheer + 5, z, 0x4f331f);
    b.set( halfW, sheer + 5, z, 0x4f331f);

    // 船尾抬高舵楼甲板
    if (z >= 14 && z <= 20) {
      b.box(-halfW + 1, sheer + 2, z, halfW - 1, sheer + 3, z, 0x8d633b);
    }
  }
  // 船首封板与翘首横木
  b.box(-3, 4, -22, 3, 7, -22, 0x6b4528);
  b.box(-3, 7, -22, 3, 7, -22, 0xa84130); // 船首朱漆横额
  // 船尾大型入水尾舵
  b.box(0, -2, 21, 0, 5, 24, 0x5c3d26);

  // 中后段宋式拱形竹编舱篷（z = -2 .. +12，顶高约 11.5 微格 ≈ 5.75 世界单位）
  for (let z = -2; z <= 12; z++) {
    const isRib = (z % 3 === 0);
    const col = isRib ? 0x8a6437 : 0xc7a76c;
    // 拱顶圆弧轮廓
    b.box(-6, 5, z, -6, 8, z, col);
    b.box( 6, 5, z,  6, 8, z, col);
    b.box(-5, 9, z, -4, 10, z, col);
    b.box( 4, 9, z,  5, 10, z, col);
    b.box(-3, 11, z, 3, 11, z, col);
    // 舱篷侧窗
    if (z === 3 || z === 7) {
      b.set(-6, 7, z, 0xf2dfaa);
      b.set( 6, 7, z, 0xf2dfaa);
    }
  }
  // 舱门暗木框与门内微光
  b.box(-4, 2, -2, 4, 9, -2, 0x6b4528);
  b.box(-2, 2, -2, 2, 7, -2, 0x3b291c);
  b.box(-1, 6, -1, 1, 7, -1, 0xffc66d); // 舱内暖灯

  // 前甲板堆满漕运货物（麻布粮袋、木箱、酱釉酒坛、竹筐）
  b.box(-4, 2, -14, -1, 4, -10, 0xd4be8b); // 粮袋堆
  b.box( 1, 2, -13,  4, 4, -10, 0xb08452); // 木货箱
  b.box(-3, 2, -17, -1, 4, -15, 0x7d4c2c); // 酒坛
  b.box( 1, 2, -17,  3, 3, -15, 0x8eb3a7); // 青瓷货筐

  const hullMesh = new THREE.Mesh(b.toGeometry(0, 1.5, 0), sharedMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  root.add(hullMesh);

  // ---- 固定桅座夹木与可倒木桅杆（轴心位于稳固桅座上方 y = 2.0）----
  const tabB = new MicroVoxelBuilder(S);
  tabB.box(-1, 0, -1, 1, 3, 1, 0x563620);
  const tabMesh = new THREE.Mesh(tabB.toGeometry(0.5, 0, 0.5), sharedMat);
  tabMesh.position.set(0, 0.25, -3.5);
  root.add(tabMesh);

  const mastPivot = new THREE.Group();
  mastPivot.position.set(0, 2.0, -3.5);
  root.add(mastPivot);

  const mB = new MicroVoxelBuilder(S);
  // 粗壮原木桅杆（下部 2x2、上部收细，高 22 微格 = 11 世界单位，辨识度极高）
  mB.box(0, 0, 0, 1, 10, 1, 0x6e472b);
  mB.box(0, 11, 0, 0, 22, 0, 0x7d5332);
  // 悬桁横帆杆与厚实收卷白帆
  mB.box(-8, 15, -1, 8, 15, -1, 0x8a5d36);
  mB.box(-7, 13, -2, 7, 14, -1, 0xf0e4c8); // 收卷麻帆
  mB.box(-7, 12, -1, 7, 12, -1, 0xc9b48a); // 帆底绳边
  // 桅顶滑轮横木
  mB.box(-2, 20, 0, 2, 20, 0, 0x5c3d26);
  const mastMesh = new THREE.Mesh(mB.toGeometry(0.5, 0, 0.5), sharedMat);
  mastMesh.castShadow = true;
  mastPivot.add(mastMesh);

  // 桅顶飘动赤红长旗幡
  const pB = new MicroVoxelBuilder(S);
  pB.box(0, 0, 0, 0, 2, 6, 0xb54434);
  pB.box(0, 0, 6, 0, 1, 9, 0xd8a84a);
  const pennant = new THREE.Mesh(pB.toGeometry(0.5, 1.0, 0), sharedMat);
  pennant.position.set(0, 10.8, 0);
  mastPivot.add(pennant);

  // ---- 动态双侧船桨、长竹撑篙与船尾大橹 ----
  const oarGeo = (() => {
    const o = new MicroVoxelBuilder(S);
    o.box(0, 0, 0, 11, 0, 0, 0x9c6e40);
    o.box(10, -1, 0, 13, 0, 0, 0xb88c58); // 桨叶
    return o.toGeometry(0, 0, 0.5);
  })();
  const oarPort = new THREE.Mesh(oarGeo, sharedMat);
  oarPort.position.set(-3.2, 1.5, -3.5);
  oarPort.rotation.y = Math.PI;
  root.add(oarPort);

  const oarStbd = new THREE.Mesh(oarGeo, sharedMat);
  oarStbd.position.set(3.2, 1.5, -3.5);
  root.add(oarStbd);

  // 船尾摇橹
  const sternOarGeo = (() => {
    const o = new MicroVoxelBuilder(S);
    o.box(0, 0, 0, 0, 0, 11, 0x7c5330);
    o.box(0, -1, 10, 0, 1, 13, 0xa87d4e);
    return o.toGeometry(0.5, 0.5, 0);
  })();
  const sternOar = new THREE.Mesh(sternOarGeo, sharedMat);
  sternOar.position.set(0.3, 2.7, 9.8);
  sternOar.rotation.x = -0.35;
  root.add(sternOar);

  // 右舷前侧长竹撑篙（穿桥撑篙防撞桥拱！）
  const poleGeo = (() => {
    const o = new MicroVoxelBuilder(S);
    o.box(0, -8, 0, 0, 7, 0, 0xcab072);
    return o.toGeometry(0.5, 0, 0.5);
  })();
  const poleStbd = new THREE.Mesh(poleGeo, sharedMat);
  poleStbd.position.set(3.1, 2.2, -6.5);
  poleStbd.rotation.z = -0.32;
  root.add(poleStbd);

  // ---- 4 名船工（足底精准踩在对应甲板高度上）----
  const c0 = createVoxelCharacter(sharedMat, { robeHex: 0x555b63, trimHex: 0xd4be8b, hatType: 'straw_hat' });
  c0.root.position.set(-2.3, 0.25, -3.6);
  c0.root.rotation.y = Math.PI * 0.5;
  c0.parts.armL.rotation.x = c0.parts.armR.rotation.x = -0.85;

  const c1 = createVoxelCharacter(sharedMat, { robeHex: 0x856648, trimHex: 0xe6decb, hatType: 'turban' });
  c1.root.position.set(2.3, 0.25, -3.6);
  c1.root.rotation.y = -Math.PI * 0.5;
  c1.parts.armL.rotation.x = c1.parts.armR.rotation.x = -0.85;

  const c2 = createVoxelCharacter(sharedMat, { robeHex: 0x456380, trimHex: 0xd8cbb2, hatType: 'straw_hat' });
  c2.root.position.set(0.4, 1.75, 8.2);
  c2.root.rotation.y = Math.PI;
  c2.parts.armL.rotation.x = c2.parts.armR.rotation.x = -0.75;

  const c3 = createVoxelCharacter(sharedMat, { robeHex: 0x677e63, trimHex: 0xe6decb, hatType: 'straw_hat' });
  c3.root.position.set(-1.3, 1.25, -9.0); // 偏左舷瞭望，避开正中倒桅路线
  c3.root.rotation.y = Math.PI; // 面向船首眺望桥洞

  root.add(c0.root, c1.root, c2.root, c3.root);

  // ---- 跟随船只的定向 V 形水纹与船尾白浪尾迹（沿 +Z 向船尾展开）----
  const wakePieces = createWakeRibbons(root, 1.0, 10.5);

  return {
    root,
    mastPivot,
    pennant,
    oarPort,
    oarStbd,
    sternOar,
    poleStbd,
    crew: [c0, c1, c2, c3],
    wakePieces,
  };
}

/* =========================================================================
 * 2. 反向通行乌篷小舟（船首 -Z，船尾 +Z）
 * ========================================================================= */
function buildSmallSampan(sharedMat) {
  const root = new THREE.Group();
  const S = 0.5;
  const b = new MicroVoxelBuilder(S);

  for (let z = -12; z <= 12; z++) {
    const normZ = z / 12;
    const halfW = Math.max(1, Math.round(4.4 * Math.sqrt(Math.max(0.08, 1 - normZ * normZ * 0.85))));
    const sheer = Math.floor(Math.pow(Math.abs(normZ), 2.4) * 3.0);
    b.box(-halfW + 1, sheer, z, halfW - 1, sheer + 1, z, 0x997045);
    b.box(-halfW, sheer, z, -halfW, sheer + 3, z, 0x6e472a);
    b.box( halfW, sheer, z,  halfW, sheer + 3, z, 0x6e472a);
  }
  // 经典乌篷（深墨黑竹编拱篷）
  for (let z = -4; z <= 5; z++) {
    const c = z % 3 === 0 ? 0x2c2f33 : 0x3b4046;
    b.box(-4, 4, z, -4, 6, z, c);
    b.box( 4, 4, z,  4, 6, z, c);
    b.box(-3, 7, z,  3, 7, z, c);
    b.box(-2, 8, z,  2, 8, z, c);
  }
  // 船头小竹筐
  b.box(-1, 2, -8, 1, 3, -6, 0xb89658);

  const hull = new THREE.Mesh(b.toGeometry(0, 1.5, 0), sharedMat);
  hull.castShadow = true;
  root.add(hull);

  // 船尾摇橹
  const oB = new MicroVoxelBuilder(S);
  oB.box(0, 0, 0, 0, 0, 8, 0x855a34);
  oB.box(0, -1, 7, 0, 0, 10, 0xa87e4e);
  const scullOar = new THREE.Mesh(oB.toGeometry(0.5, 0.5, 0), sharedMat);
  scullOar.position.set(0.3, 1.9, 5.5);
  scullOar.rotation.x = -0.35;
  root.add(scullOar);

  // 船工 + 舱口乘客（足底贴合小舟甲板）
  const boatman = createVoxelCharacter(sharedMat, { robeHex: 0x555b63, hatType: 'straw_hat' });
  boatman.root.position.set(0.0, 0.75, 4.6);
  boatman.root.rotation.y = Math.PI;
  boatman.parts.armL.rotation.x = boatman.parts.armR.rotation.x = -0.8;

  const passenger = createVoxelCharacter(sharedMat, { robeHex: 0x587f7a, trimHex: 0xf0e4ce, hatType: 'scholar_cap', seated: true });
  passenger.root.position.set(0.0, 0.25, -2.6);
  passenger.root.rotation.y = Math.PI;

  root.add(boatman.root, passenger.root);

  const wakePieces = createWakeRibbons(root, 0.65, 6.2);

  return { root, scullOar, boatman, wakePieces };
}

/* =========================================================================
 * 3. 东南大码头靠泊货船
 * ========================================================================= */
function buildMooredBarge(sharedMat) {
  const root = new THREE.Group();
  const S = 0.5;
  const b = new MicroVoxelBuilder(S);

  for (let z = -19; z <= 19; z++) {
    const normZ = z / 19;
    const halfW = Math.max(2, Math.round(6.6 * Math.sqrt(Math.max(0.1, 1 - normZ * normZ * 0.8))));
    const sheer = Math.floor(Math.pow(Math.abs(normZ), 2.8) * 3.2);
    b.box(-halfW + 1, sheer, z, halfW - 1, sheer + 1, z, 0x997147);
    b.box(-halfW, sheer, z, -halfW, sheer + 4, z, 0x744d2e);
    b.box( halfW, sheer, z,  halfW, sheer + 4, z, 0x744d2e);
  }
  // 船尾竹篷
  for (let z = 5; z <= 15; z++) {
    const col = z % 3 === 0 ? 0x7f5c34 : 0xc09c60;
    b.box(-5, 5, z, -5, 7, z, col);
    b.box( 5, 5, z,  5, 7, z, col);
    b.box(-4, 8, z,  4, 8, z, col);
    b.box(-3, 9, z,  3, 9, z, col);
  }
  // 满船货箱、丝绸包、酒坛与米袋
  b.box(-4, 2, -12, 0, 5, -7, 0xd4be8b);
  b.box( 1, 2, -11, 4, 4, -7, 0xb08452);
  b.box(-4, 2,  -5, -1, 4, 0, 0x7d4c2c);
  b.box( 1, 2,  -5,  4, 4, -1, 0x3b5978); // 靛蓝布匹包
  b.box(-3, 2,  -15, 2, 4, -13, 0x8eb3a7);

  const hull = new THREE.Mesh(b.toGeometry(0, 1.5, 0), sharedMat);
  hull.castShadow = true;
  hull.receiveShadow = true;
  root.add(hull);

  // 2 名整理货物的船工（足底贴合甲板）
  const w0 = createVoxelCharacter(sharedMat, { robeHex: 0x856648, hatType: 'turban' });
  w0.root.position.set(1.2, 0.25, -2.5);
  w0.root.rotation.y = Math.PI * 0.5;

  const w1 = createVoxelCharacter(sharedMat, { robeHex: 0x456380, hatType: 'straw_hat' });
  w1.root.position.set(-1.4, 0.25, 1.6);
  w1.root.rotation.y = -Math.PI * 0.3;

  root.add(w0.root, w1.root);
  return { root, workers: [w0, w1] };
}

/* =========================================================================
 * 4. 西北鱼市码头靠泊渔船
 * ========================================================================= */
function buildMooredFishingBoat(sharedMat) {
  const root = new THREE.Group();
  const S = 0.5;
  const b = new MicroVoxelBuilder(S);

  for (let z = -12; z <= 12; z++) {
    const normZ = z / 12;
    const halfW = Math.max(1, Math.round(4.6 * Math.sqrt(Math.max(0.1, 1 - normZ * normZ * 0.82))));
    const sheer = Math.floor(Math.pow(Math.abs(normZ), 2.4) * 2.5);
    b.box(-halfW + 1, sheer, z, halfW - 1, sheer + 1, z, 0x8f6941);
    b.box(-halfW, sheer, z, -halfW, sheer + 3, z, 0x674428);
    b.box( halfW, sheer, z,  halfW, sheer + 3, z, 0x674428);
  }
  // 小竹篷
  for (let z = 3; z <= 9; z++) {
    b.box(-3, 4, z, -3, 6, z, 0xb89658);
    b.box( 3, 4, z,  3, 6, z, 0xb89658);
    b.box(-2, 7, z,  2, 7, z, 0xc9ab6e);
  }
  // 船舱鲜鱼筐与渔网
  b.box(-2, 2, -6, 2, 3, -3, 0xb89658);
  b.box(-1, 4, -5, 1, 4, -4, 0x9cb3bd); // 银色鲜鱼
  b.box(-2, 2, -9, 1, 3, -7, 0x766c5c); // 卷起渔网

  const hull = new THREE.Mesh(b.toGeometry(0, 1.5, 0), sharedMat);
  hull.castShadow = true;
  root.add(hull);

  const fisherman = createVoxelCharacter(sharedMat, { robeHex: 0x587f7a, hatType: 'straw_hat' });
  fisherman.root.position.set(-0.6, 0.25, -0.5);
  fisherman.root.rotation.y = -Math.PI * 0.5; // 面向西北码头鱼市
  root.add(fisherman.root);

  return { root, fisherman };
}

/** 码头跳板 */
function buildGangplank(sharedMat, len) {
  const b = new MicroVoxelBuilder(0.5);
  const steps = Math.round(len / 0.5);
  b.box(-Math.floor(steps / 2), 0, -1, Math.floor(steps / 2), 0, 1, 0xb08652);
  // 防滑木横条
  for (let x = -Math.floor(steps / 2) + 1; x <= Math.floor(steps / 2) - 1; x += 2) {
    b.box(x, 1, -1, x, 1, 1, 0x7d5532);
  }
  const mesh = new THREE.Mesh(b.toGeometry(0, 0, 0), sharedMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** 船只尾迹与 V 形水波体素条带（局部坐标中船头朝 -Z，故尾迹朝 +Z 展开） */
function createWakeRibbons(parent, scale, sternOffsetZ) {
  const pieces = [];
  const wakeMat = new THREE.MeshBasicMaterial({
    color: 0xe6f2ee,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });

  // 两侧 V 形波浪与中央拖尾泡沫块（共 12 块动态循环后退扩散）
  for (let i = 0; i < 12; i++) {
    const isSide = i < 8;
    const side = (i % 2 === 0) ? 1 : -1;
    const geo = new THREE.BoxGeometry(
      (isSide ? 0.65 : 1.1) * scale,
      0.08,
      (isSide ? 1.8 : 1.4) * scale
    );
    const mat = wakeMat.clone();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 3;
    parent.add(mesh);
    pieces.push({
      mesh,
      mat,
      isSide,
      side,
      phase: (i % 4) * 0.25,
      scale,
      sternOffsetZ,
    });
  }
  return pieces;
}

function updateWake(pieces, simTime, speedFactor) {
  for (const p of pieces) {
    const t = ((simTime * 0.55 * speedFactor) + p.phase) % 1.0;
    if (p.isSide) {
      // 从船首两侧向船尾外侧形成真实 V 字扩散尾迹
      const z = -p.sternOffsetZ * 0.55 + t * (p.sternOffsetZ * 2.2);
      const x = p.side * ((2.6 + t * 5.2) * p.scale);
      p.mesh.position.set(x, 0.14, z);
      p.mesh.rotation.y = p.side * -0.26;
      p.mesh.scale.set(1 + t * 0.7, 1, 1 + t * 1.1);
      p.mat.opacity = (1 - t) * Math.min(1, t * 4) * 0.46;
    } else {
      // 船尾中央尾浪泡沫
      const z = p.sternOffsetZ * 0.9 + t * (12.0 * p.scale);
      p.mesh.position.set(Math.sin(t * 9 + p.phase * 10) * 0.35, 0.12, z);
      p.mesh.scale.set(1 + t * 1.6, 1, 1 + t * 0.8);
      p.mat.opacity = (1 - t) * 0.36;
    }
  }
}

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function smoothEdgeFade(z, fadeStart, fadeEnd) {
  return 1.0 - smoothstep(fadeStart, fadeEnd, Math.abs(z));
}
