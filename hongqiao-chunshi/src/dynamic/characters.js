import * as THREE from 'three';
import { MicroVoxelBuilder } from '../voxel/MicroVoxel.js';
import { WORLD, getWalkSurfaceY, bridgeDeckSurfaceY } from '../world/geography.js';

/**
 * 统一体素风格三维人物构建器（0.42 精细体素粒度，站高约 6.3 世界单位）
 * 具有清晰可辨的头部、宋式冠帽/发髻、交领长衫/短褐服饰、独立可动四肢与随身器物
 * （扁担双筐、粮袋、油纸伞、折扇、杆秤等），岸上与船上人物完全共享此模块。
 */
export function createVoxelCharacter(sharedMat, cfg = {}) {
  const {
    robeHex = 0x4b6a88,
    trimHex = 0xd6c6a5,
    pantsHex = 0x46484b,
    skinHex = 0xe8bfa0,
    hatType = 'turban',     // 'straw_hat' | 'scholar_cap' | 'turban' | 'hair_bun' | 'topknot'
    prop = 'none',          // 'none' | 'shoulder_pole' | 'grain_sack' | 'parasol' | 'fan' | 'scale'
    seated = false,
    staticBody = false,     // 非行走人物合并双腿至单个网格以大幅减少 Draw Call
  } = cfg;

  const S = 0.42;
  const root = new THREE.Group();

  // ---- 左腿 & 右腿（站姿脚底 y = 0；坐姿臀部自然坐于高 1.0 木凳上且脚踏地面）----
  const hipY = seated ? 1.85 : 1.95;
  let legL = null;
  let legR = null;

  if (staticBody || seated) {
    const lb = new MicroVoxelBuilder(S);
    if (seated) {
      lb.box(-2, 1, 1, -1, 2, 2, pantsHex);
      lb.box(-2, 2, 0, -1, 3, 2, pantsHex);
      lb.box(-2, 0, 1, -1, 0, 2, 0x352c25);
      lb.box( 0, 1, 1,  1, 2, 2, pantsHex);
      lb.box( 0, 2, 0,  1, 3, 2, pantsHex);
      lb.box( 0, 0, 1,  1, 0, 2, 0x352c25);
    } else {
      lb.box(-2, 0, 0, -1, 0, 1, 0x352c25);
      lb.box(-2, 1, 0, -1, 4, 1, pantsHex);
      lb.box( 0, 0, 0,  1, 0, 1, 0x352c25);
      lb.box( 0, 1, 0,  1, 4, 1, pantsHex);
    }
    const legsMerged = new THREE.Mesh(lb.toGeometry(0, 4.5, 1.0), sharedMat);
    legsMerged.position.set(0, hipY, 0);
    legsMerged.castShadow = true;
    root.add(legsMerged);
    legL = legR = legsMerged;
  } else {
    const makeLeg = () => {
      const b = new MicroVoxelBuilder(S);
      b.box(0, 0, 0, 1, 0, 1, 0x352c25);
      b.box(0, 1, 0, 1, 4, 1, pantsHex);
      return new THREE.Mesh(b.toGeometry(1.0, 4.5, 1.0), sharedMat);
    };
    legL = makeLeg();
    legR = makeLeg();
    legL.position.set(-0.44, hipY, 0);
    legR.position.set( 0.44, hipY, 0);
    legL.castShadow = legR.castShadow = true;
    root.add(legL, legR);
  }

  // ---- 躯干（交领宋袍 / 短褐 / 围裙 + 腰带）----
  const torsoB = new MicroVoxelBuilder(S);
  torsoB.box(-2, 0, -1, 1, 5, 1, robeHex);
  // 领口交领色边与腰带
  torsoB.box(-1, 5, 1, 0, 5, 1, trimHex);
  torsoB.box(-2, 1, -1, 1, 1, 1, 0x453528);
  torsoB.set(0, 4, 1, trimHex);
  const torso = new THREE.Mesh(torsoB.toGeometry(0, 0, 0.5), sharedMat);
  torso.position.set(0, hipY, 0);
  torso.castShadow = true;
  root.add(torso);

  // ---- 头部与宋代头饰 ----
  const headB = new MicroVoxelBuilder(S);
  headB.box(-1, 0, -1, 1, 2, 1, skinHex, 0.015);
  // 眉眼微点（柔和暖褐，面向 +Z 前方）
  headB.set(-1, 1, 1, 0x523f33, 0);
  headB.set( 1, 1, 1, 0x523f33, 0);
  // 头发底色
  headB.box(-1, 2, -1, 1, 2, 0, 0x2b2522);
  headB.box(-1, 1, -1, 1, 2, -1, 0x2b2522);

  if (hatType === 'straw_hat') {
    // 宽檐竹编斗笠（挑夫、船工、渔夫标配）
    headB.box(-3, 3, -3, 3, 3, 3, 0xcab072);
    headB.box(-2, 4, -2, 2, 4, 2, 0xd8c084);
    headB.box(-1, 5, -1, 1, 5, 1, 0xb89658);
  } else if (hatType === 'scholar_cap') {
    // 宋代乌纱展脚幞头
    headB.box(-1, 3, -1, 1, 4, 1, 0x262629);
    headB.box(-4, 3, 0, 4, 3, 0, 0x262629); // 标志性展脚帽翅
  } else if (hatType === 'turban') {
    // 市井布巾帻（摊贩、脚夫、店伙）
    headB.box(-1, 3, -1, 1, 3, 1, trimHex);
    headB.set(0, 4, -1, trimHex);
  } else if (hatType === 'hair_bun') {
    // 宋代妇人高髻与红簪
    headB.box(-1, 3, -1, 1, 3, 1, 0x241f1d);
    headB.box(0, 4, -1, 0, 4, 0, 0x241f1d);
    headB.set(1, 4, 0, 0xc94234); // 朱红发簪
  } else {
    // 发髻
    headB.box(-1, 3, -1, 1, 3, 1, 0x2b2522);
    headB.set(0, 4, 0, 0x2b2522);
  }

  const head = new THREE.Mesh(headB.toGeometry(0.5, 0, 0.5), sharedMat);
  head.position.set(0, hipY + 6 * S, 0);
  head.castShadow = true;
  root.add(head);

  // ---- 左臂 & 右臂（以肩部为轴心可摆动）----
  const makeArm = () => {
    const b = new MicroVoxelBuilder(S);
    b.box(0, 1, 0, 0, 4, 1, robeHex);
    b.box(0, 0, 0, 0, 0, 1, skinHex, 0.01); // 手掌
    return new THREE.Mesh(b.toGeometry(0.5, 4.5, 1.0), sharedMat);
  };

  const armL = makeArm();
  const armR = makeArm();
  const shoulderY = hipY + 5.2 * S;
  armL.position.set(-1.12, shoulderY, 0);
  armR.position.set( 1.12, shoulderY, 0);
  armL.castShadow = armR.castShadow = true;
  root.add(armL, armR);

  // ---- 随身特色器物（挑夫扁担、脚夫粮袋、油纸伞、折扇、杆秤）----
  let propGroup = null;
  if (prop === 'shoulder_pole') {
    const pB = new MicroVoxelBuilder(S);
    // 沿前后方向横担在右肩上的长扁担 + 前后两只满载竹筐
    pB.box(0, 0, -6, 0, 0, 6, 0xc29e5a);
    // 吊绳与前筐（蔬果/杂货）
    pB.box(0, -3, 5, 0, -1, 5, 0x9c7b46);
    pB.box(-1, -5, 4, 1, -3, 6, 0xb89658);
    pB.set(0, -2, 5, 0xdf7b2e);
    // 吊绳与后筐
    pB.box(0, -3, -5, 0, -1, -5, 0x9c7b46);
    pB.box(-1, -5, -6, 1, -3, -4, 0xb89658);
    pB.set(0, -2, -5, 0x5c8f46);
    propGroup = new THREE.Mesh(pB.toGeometry(0.5, 0, 0.5), sharedMat);
    propGroup.position.set(0.9, shoulderY + 0.25, 0);
    propGroup.castShadow = true;
    root.add(propGroup);
    armR.rotation.x = -0.85;
  } else if (prop === 'grain_sack') {
    const sB = new MicroVoxelBuilder(S);
    sB.box(-1, 0, -2, 2, 2, 2, 0xd4be8b);
    sB.set(0, 2, -2, 0x9c7b46);
    propGroup = new THREE.Mesh(sB.toGeometry(0.5, 0, 0), sharedMat);
    propGroup.position.set(0.65, shoulderY + 0.1, -0.1);
    propGroup.castShadow = true;
    root.add(propGroup);
    armR.rotation.x = -1.25;
  } else if (prop === 'parasol') {
    const uB = new MicroVoxelBuilder(S);
    uB.box(0, 0, 0, 0, 8, 0, 0x6e472b);
    uB.box(-3, 7, -3, 3, 7, 3, 0xd9a64c);
    uB.box(-2, 8, -2, 2, 8, 2, 0xe3b864);
    uB.set(0, 9, 0, 0xb54434);
    propGroup = new THREE.Mesh(uB.toGeometry(0.5, 0, 0.5), sharedMat);
    propGroup.position.set(0.0, -1.2, 0.4);
    propGroup.rotation.x = -0.18;
    propGroup.castShadow = true;
    armR.add(propGroup);
    armR.rotation.x = -0.65;
  } else if (prop === 'fan') {
    const fB = new MicroVoxelBuilder(S);
    fB.box(-1, 0, 0, 1, 2, 0, 0xefe6cc);
    fB.set(0, 0, 0, 0x6e472b);
    propGroup = new THREE.Mesh(fB.toGeometry(0.5, 0, 0.5), sharedMat);
    propGroup.position.set(0, -1.65, 0.55);
    armR.add(propGroup);
    armR.rotation.x = -0.7;
  } else if (prop === 'scale') {
    // 鱼市商贩手提杆秤
    const cB = new MicroVoxelBuilder(S);
    cB.box(-3, 0, 0, 3, 0, 0, 0x5c3d26);
    cB.set(-3, -1, 0, 0x3b3b3d); // 秤砣
    cB.box(2, -2, -1, 3, -1, 1, 0x9eb6c0); // 秤盘鲜鱼
    propGroup = new THREE.Mesh(cB.toGeometry(0, 0, 0.5), sharedMat);
    propGroup.position.set(0, -1.6, 0.65);
    armR.add(propGroup);
    armR.rotation.x = -1.0;
  }

  return {
    root,
    parts: { legL, legR, armL, armR, head, torso, propGroup },
    cfg,
  };
}

/**
 * 构建全场景岸上与桥面 45 名三维体素人物（加船上 9 名 = 总计 54 名）
 * 包含：过桥行人、挑夫、脚夫搬货、商贩招呼、茶客围桌、桥栏观船、鱼市过秤等生活片段
 */
export function createCrowdSystem(sharedMat) {
  const group = new THREE.Group();
  const walkers = [];
  const actors = [];

  // 宋代市井服饰配色库（矿物颜料克制协调）
  const ROBES = [
    0x456380, // 靛青
    0x677e63, // 豆绿
    0xb58648, // 姜黄
    0xa3533f, // 赭红
    0xc8baa0, // 麻白
    0x555b63, // 黛灰
    0x7c5060, // 藕紫
    0x856648, // 茶褐
    0x587f7a, // 石青
  ];

  // =========================================================================
  // 1. 沿街巷与虹桥中央通道行走的行人与挑夫（15 名：含过桥行人、挑夫、码头台阶脚夫）
  //    所有路径均严格走在开阔路中与桥中道（|z|<=2.6），绝不穿摊、绝不悬空
  // =========================================================================
  const walkSpecs = [
    // --- 4 名由西向东过虹桥（南半中央车道 z = +1.0..+2.3）---
    {
      path: [[-92, 1.8], [-46, 1.8], [0, 1.6], [46, 1.8], [92, 1.8]],
      pingPong: true, speed: 3.1, phase: 0.08,
      char: { robeHex: 0x856648, trimHex: 0xd4be8b, hatType: 'straw_hat', prop: 'shoulder_pole' },
    },
    {
      path: [[-84, 2.4], [-40, 2.3], [0, 2.3], [42, 2.3], [86, 2.4]],
      pingPong: true, speed: 2.5, phase: 0.34,
      char: { robeHex: 0x7c5060, trimHex: 0xf0e4ce, hatType: 'hair_bun', prop: 'parasol' },
    },
    {
      path: [[-78, 0.8], [-38, 0.9], [0, 0.9], [40, 0.9], [80, 0.8]],
      pingPong: true, speed: 2.75, phase: 0.62,
      char: { robeHex: 0x456380, trimHex: 0xe6decb, hatType: 'scholar_cap', prop: 'fan' },
    },
    {
      path: [[-90, 2.0], [-42, 1.9], [0, 1.8], [48, 2.0], [88, 2.0]],
      pingPong: true, speed: 3.35, phase: 0.84,
      char: { robeHex: 0x677e63, trimHex: 0xd8cbb2, hatType: 'straw_hat', prop: 'shoulder_pole' },
    },

    // --- 4 名由东向西过虹桥（北半中央车道 z = -1.0..-2.3）---
    {
      path: [[92, -1.8], [46, -1.8], [0, -1.6], [-46, -1.8], [-92, -1.8]],
      pingPong: true, speed: 3.0, phase: 0.15,
      char: { robeHex: 0xb58648, trimHex: 0xe6decb, hatType: 'straw_hat', prop: 'shoulder_pole' },
    },
    {
      path: [[86, -2.4], [40, -2.3], [0, -2.3], [-42, -2.3], [-86, -2.4]],
      pingPong: true, speed: 2.4, phase: 0.47,
      char: { robeHex: 0xa3533f, trimHex: 0xf0e4ce, hatType: 'hair_bun', prop: 'none' },
    },
    {
      path: [[76, -0.8], [38, -0.9], [0, -0.9], [-38, -0.9], [-76, -0.8]],
      pingPong: true, speed: 2.9, phase: 0.72,
      char: { robeHex: 0x555b63, trimHex: 0xc8baa0, hatType: 'turban', prop: 'none' },
    },
    {
      path: [[88, -2.1], [44, -2.0], [0, -1.9], [-44, -2.0], [-88, -2.1]],
      pingPong: true, speed: 2.65, phase: 0.93,
      char: { robeHex: 0x587f7a, trimHex: 0xe6decb, hatType: 'scholar_cap', prop: 'fan' },
    },

    // --- 4 名两岸街巷与滨水步道漫游行人 ---
    {
      // 西岸酒楼广场 -> 西北鱼市滨水步道
      path: [[-40, -10], [-39, -24], [-40, -39], [-40, -52]],
      pingPong: true, speed: 2.45, phase: 0.2,
      char: { robeHex: ROBES[0], trimHex: 0xd8cbb2, hatType: 'topknot' },
    },
    {
      // 西南巷道（绸庄与听涛茶肆之间）
      path: [[-55, -2], [-55, 16], [-55, 42], [-55, 62]],
      pingPong: true, speed: 2.3, phase: 0.55,
      char: { robeHex: ROBES[6], trimHex: 0xf0e4ce, hatType: 'hair_bun', prop: 'parasol' },
    },
    {
      // 东岸北侧商巷（药铺与木作车行之间）
      path: [[58.5, 2], [58.5, -18], [58.5, -42], [58.5, -62]],
      pingPong: true, speed: 2.6, phase: 0.35,
      char: { robeHex: ROBES[1], trimHex: 0xe6decb, hatType: 'scholar_cap' },
    },
    {
      // 东岸南侧商巷与横街（东桥头 -> 漕运栈南巷）
      path: [[73.5, 4], [73.5, 26], [73.5, 47], [52, 47]],
      pingPong: true, speed: 2.55, phase: 0.78,
      char: { robeHex: ROBES[2], trimHex: 0xd8cbb2, hatType: 'turban' },
    },

    // --- 3 名码头石阶搬运脚夫（沿码头平台 -> 石阶 -> 货栈/鱼市往返扛货！）---
    {
      // 东南大码头搬货脚夫 1（扛粮袋上台阶入漕运栈）
      path: [[33.5, 40], [38.5, 39], [44.5, 39], [46.5, 35]],
      pingPong: true, speed: 2.2, phase: 0.1,
      char: { robeHex: 0x856648, trimHex: 0xc8baa0, hatType: 'turban', prop: 'grain_sack' },
    },
    {
      // 东南大码头搬货脚夫 2（错峰错位往返）
      path: [[32.5, 36], [38.5, 37], [44.5, 37], [46.5, 41]],
      pingPong: true, speed: 2.35, phase: 0.62,
      char: { robeHex: 0x555b63, trimHex: 0xd4be8b, hatType: 'straw_hat', prop: 'grain_sack' },
    },
    {
      // 西北鱼市码头搬货脚夫（挑鱼筐上台阶入鱼行）
      path: [[-30.5, -41], [-36.5, -41], [-42.5, -41], [-44.5, -44]],
      pingPong: true, speed: 2.25, phase: 0.4,
      char: { robeHex: 0x456380, trimHex: 0xc8baa0, hatType: 'straw_hat', prop: 'shoulder_pole' },
    },
  ];

  for (let i = 0; i < walkSpecs.length; i++) {
    const sp = walkSpecs[i];
    const ch = createVoxelCharacter(sharedMat, sp.char);
    group.add(ch.root);

    // 预计算路径段长
    const pts = sp.path;
    const segLens = [];
    let totalLen = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const dx = pts[k + 1][0] - pts[k][0];
      const dz = pts[k + 1][1] - pts[k][1];
      const len = Math.hypot(dx, dz);
      segLens.push(len);
      totalLen += len;
    }

    walkers.push({
      ch,
      pts,
      segLens,
      totalLen,
      speed: sp.speed,
      dist: sp.phase * totalLen * 2,
      stridePhase: i * 1.37,
      pauseEvery: 14 + (i % 5) * 4.5, // 各人独立的偶尔驻足观察节律
      pauseDur: 1.6 + (i % 3) * 0.7,
    });
  }

  // =========================================================================
  // 2. 桥上 6 名摊贩 + 5 名逛摊顾客 + 4 名凭栏观船行人（15 名）
  // =========================================================================
  const addBridgeActor = (x, z, rotY, mode, charCfg, phase) => {
    const ch = createVoxelCharacter(sharedMat, { ...charCfg, staticBody: true });
    ch.root.position.set(x, bridgeDeckSurfaceY(x), z);
    ch.root.rotation.y = rotY;
    group.add(ch.root);
    actors.push({ ch, mode, baseRotY: rotY, phase });
  };

  // 6 名桥上摊主（站在各摊位木案后，面向桥中吆喝招呼）
  addBridgeActor(-24, -7.8, 0,       'vendor', { robeHex: 0xb58648, trimHex: 0xf0e4ce, hatType: 'turban' }, 0.2);
  addBridgeActor(-12.5, -7.8, 0,     'vendor', { robeHex: 0x456380, trimHex: 0xd8cbb2, hatType: 'straw_hat' }, 1.1);
  addBridgeActor( 14, -7.8, 0,       'vendor', { robeHex: 0xc8baa0, trimHex: 0xa3533f, hatType: 'turban' }, 2.3);
  addBridgeActor(-19,  7.8, Math.PI, 'vendor', { robeHex: 0x587f7a, trimHex: 0xf0e4ce, hatType: 'hair_bun' }, 0.8);
  addBridgeActor( 10.5, 7.8, Math.PI,'vendor', { robeHex: 0xa3533f, trimHex: 0xe6decb, hatType: 'turban' }, 1.9);
  addBridgeActor( 23,  7.8, Math.PI, 'vendor', { robeHex: 0x555b63, trimHex: 0xd4be8b, hatType: 'topknot' }, 3.1);

  // 5 名桥上驻足挑选货物的顾客（位于 z = ±4.5，不挡中央车道）
  addBridgeActor(-23, -4.5, Math.PI, 'browse', { robeHex: 0x677e63, trimHex: 0xf0e4ce, hatType: 'hair_bun' }, 0.5);
  addBridgeActor( 13, -4.5, Math.PI, 'browse', { robeHex: 0x456380, trimHex: 0xe6decb, hatType: 'scholar_cap' }, 1.6);
  addBridgeActor(-18,  4.5, 0,       'browse', { robeHex: 0x7c5060, trimHex: 0xf0e4ce, hatType: 'hair_bun' }, 2.4);
  addBridgeActor( 11,  4.5, 0,       'browse', { robeHex: 0xb58648, trimHex: 0xe6decb, hatType: 'topknot' }, 3.2);
  addBridgeActor( 22,  4.5, 0,       'browse', { robeHex: 0x587f7a, trimHex: 0xd8cbb2, hatType: 'scholar_cap' }, 4.0);

  // 4 名虹桥拱顶凭栏观船行人（位于中央开阔观景区 x∈[-3,+3]，俯瞰桥下过船指点议论）
  addBridgeActor(-2.2, -8.3, Math.PI, 'watch_boat', { robeHex: 0x456380, trimHex: 0xf0e4ce, hatType: 'scholar_cap', prop: 'fan' }, 0.3);
  addBridgeActor( 1.8, -8.3, Math.PI, 'watch_boat', { robeHex: 0xa3533f, trimHex: 0xe6decb, hatType: 'topknot' }, 1.4);
  addBridgeActor(-1.5,  8.3, 0,       'watch_boat', { robeHex: 0x677e63, trimHex: 0xf0e4ce, hatType: 'hair_bun' }, 2.2);
  addBridgeActor( 2.4,  8.3, 0,       'watch_boat', { robeHex: 0xb58648, trimHex: 0xd8cbb2, hatType: 'turban' }, 3.5);

  // =========================================================================
  // 3. 两岸酒楼/茶肆围桌茶客（8 名坐姿人物）+ 岸上商贩、顾客与赏景文人（7 名）
  // =========================================================================
  const addBankActor = (x, y, z, rotY, mode, charCfg, phase) => {
    const ch = createVoxelCharacter(sharedMat, { ...charCfg, staticBody: true });
    ch.root.position.set(x, y, z);
    ch.root.rotation.y = rotY;
    group.add(ch.root);
    actors.push({ ch, mode, baseRotY: rotY, phase });
  };

  const gY = WORLD.GROUND_Y;

  // 孙记大酒楼前广场两桌茶客（4 名围坐交谈）
  addBankActor(-56.5, gY, -12.5,  Math.PI * 0.5, 'chat_seated', { robeHex: 0x456380, hatType: 'scholar_cap', seated: true }, 0.4);
  addBankActor(-52.5, gY, -12.5, -Math.PI * 0.5, 'chat_seated', { robeHex: 0x677e63, hatType: 'topknot', seated: true }, 1.9);
  addBankActor(-47.5, gY, -12.5,  Math.PI * 0.5, 'chat_seated', { robeHex: 0xb58648, hatType: 'turban', seated: true }, 2.8);
  addBankActor(-43.5, gY, -12.5, -Math.PI * 0.5, 'chat_seated', { robeHex: 0x7c5060, hatType: 'hair_bun', seated: true }, 3.7);

  // 听涛茶肆临水露台两桌茶客（4 名临河品茗赏船）
  addBankActor(-32.4, gY + 1, 25.5,  Math.PI * 0.5, 'chat_seated', { robeHex: 0x587f7a, hatType: 'scholar_cap', seated: true }, 0.9);
  addBankActor(-30.5, gY + 1, 23.6,  0,             'chat_seated', { robeHex: 0xc8baa0, hatType: 'topknot', seated: true }, 2.1);
  addBankActor(-32.4, gY + 1, 34.5,  Math.PI * 0.5, 'chat_seated', { robeHex: 0xa3533f, hatType: 'hair_bun', seated: true }, 3.0);
  addBankActor(-30.5, gY + 1, 36.4,  Math.PI,       'chat_seated', { robeHex: 0x456380, hatType: 'scholar_cap', seated: true }, 4.2);

  // 东桥头果蔬摊（摊主 + 顾客）
  addBankActor(45.5, gY, 12.0, Math.PI, 'vendor', { robeHex: 0x677e63, trimHex: 0xe6decb, hatType: 'straw_hat' }, 0.6);
  addBankActor(45.5, gY,  9.2, 0,       'browse', { robeHex: 0x7c5060, trimHex: 0xf0e4ce, hatType: 'hair_bun' }, 1.8);

  // 西桥头茶水点心摊（摊主 + 顾客）
  addBankActor(-45.5, gY, 12.0, Math.PI, 'vendor', { robeHex: 0xc8baa0, trimHex: 0x456380, hatType: 'turban' }, 1.2);
  addBankActor(-45.5, gY,  9.2, 0,       'browse', { robeHex: 0x555b63, trimHex: 0xd8cbb2, hatType: 'topknot' }, 2.5);

  // 西北鱼市过秤生活片段（鱼贩举杆秤 + 买鱼妇人）
  addBankActor(-45.5, gY + 1, -46.5,  Math.PI * 0.5, 'vendor', { robeHex: 0x456380, trimHex: 0xd8cbb2, hatType: 'turban', prop: 'scale' }, 0.7);
  addBankActor(-43.2, gY,     -46.5, -Math.PI * 0.5, 'browse', { robeHex: 0xa3533f, trimHex: 0xf0e4ce, hatType: 'hair_bun' }, 2.2);

  // 东北临水凉亭赏河文人
  addBankActor(34.5, gY + 2, -54.0, -Math.PI * 0.5, 'watch_boat', { robeHex: 0xc8baa0, trimHex: 0x456380, hatType: 'scholar_cap', prop: 'fan' }, 1.5);

  return {
    group,
    count: walkers.length + actors.length, // 45 岸桥人物（+ 9 船上人物 = 54 名）
    update(simTime, dt) {
      // 更新所有行走人群（各具步速、步频与自然间歇驻足）
      for (const w of walkers) {
        // 周期性短暂驻足（模拟看摊或避让，避免全体机械匀速）
        const cyc = (simTime + w.stridePhase * 3.1) % w.pauseEvery;
        const paused = cyc < w.pauseDur;

        if (!paused) {
          w.dist = (w.dist + w.speed * dt) % (w.totalLen * 2);
        }

        const forward = w.dist <= w.totalLen;
        let d = forward ? w.dist : (w.totalLen * 2 - w.dist);

        let segIdx = 0;
        while (segIdx < w.segLens.length - 1 && d > w.segLens[segIdx]) {
          d -= w.segLens[segIdx];
          segIdx++;
        }
        const segLen = Math.max(0.001, w.segLens[segIdx]);
        const frac = Math.min(1, Math.max(0, d / segLen));

        const p0 = w.pts[segIdx];
        const p1 = w.pts[segIdx + 1];
        const wx = p0[0] + (p1[0] - p0[0]) * frac;
        const wz = p0[1] + (p1[1] - p0[1]) * frac;
        const wy = getWalkSurfaceY(wx, wz);

        const dirX = (p1[0] - p0[0]) * (forward ? 1 : -1);
        const dirZ = (p1[1] - p0[1]) * (forward ? 1 : -1);

        w.ch.root.position.set(wx, wy, wz);
        w.ch.root.rotation.y = Math.atan2(dirX, dirZ);

        // 步态四肢摆动与自然起伏
        const { legL, legR, armL, armR, head, propGroup } = w.ch.parts;
        if (paused) {
          legL.rotation.x *= 0.85;
          legR.rotation.x *= 0.85;
          armL.rotation.x *= 0.85;
          if (w.ch.cfg.prop === 'none') armR.rotation.x *= 0.85;
          head.rotation.y = Math.sin(simTime * 1.4 + w.stridePhase) * 0.35;
        } else {
          const swing = Math.sin(simTime * w.speed * 2.5 + w.stridePhase);
          legL.rotation.x = swing * 0.52;
          legR.rotation.x = -swing * 0.52;
          armL.rotation.x = -swing * 0.42;
          if (w.ch.cfg.prop === 'none') {
            armR.rotation.x = swing * 0.42;
          } else if (w.ch.cfg.prop === 'shoulder_pole' && propGroup) {
            propGroup.rotation.x = swing * 0.06; // 扁担随步伐轻颤
          }
          // 轻微步行弹跳
          w.ch.root.position.y += Math.abs(swing) * 0.14;
          head.rotation.y = Math.sin(simTime * 0.9 + w.stridePhase) * 0.12;
        }
      }

      // 更新摊贩、顾客、观船行人、茶客微动作
      for (const a of actors) {
        const { armL, armR, head, torso } = a.ch.parts;
        const t = simTime + a.phase;
        if (a.mode === 'vendor') {
          // 商贩招手吆喝、略微侧身
          armL.rotation.x = -0.45 - Math.max(0, Math.sin(t * 2.8)) * 0.65;
          if (a.ch.cfg.prop === 'none') {
            armR.rotation.x = -0.25 + Math.sin(t * 1.9 + 1.0) * 0.3;
          }
          head.rotation.y = Math.sin(t * 1.5) * 0.35;
        } else if (a.mode === 'browse') {
          head.rotation.y = Math.sin(t * 1.1) * 0.32;
          head.rotation.x = 0.12 + Math.sin(t * 0.8) * 0.08;
          armR.rotation.x = -0.35 - Math.max(0, Math.sin(t * 1.6)) * 0.35;
        } else if (a.mode === 'watch_boat') {
          // 凭栏探身观船指点
          torso.rotation.x = 0.14;
          head.rotation.x = 0.25;
          head.rotation.y = Math.sin(t * 0.75) * 0.4;
          armL.rotation.x = -0.65 - Math.sin(t * 1.5) * 0.25;
        } else if (a.mode === 'chat_seated') {
          // 围桌饮茶叙谈
          head.rotation.y = Math.sin(t * 1.3) * 0.3;
          armR.rotation.x = -0.55 - Math.max(0, Math.sin(t * 1.4)) * 0.45;
          armL.rotation.x = -0.35;
        }
      }
    },
  };
}
