import { MAT, voxelHash } from '../voxel/palette.js';
import { WORLD, riverBanks, WHARVES } from './geography.js';

/**
 * 构建地形底座、汴河河床、曲岸石砌驳岸、三处码头与石阶、两岸街巷铺装及春日植被
 * 返回动态摆动元素清单（如垂柳枝条挂点）供微风系统使用
 */
export function buildTerrain(world) {
  const { MIN_X, MAX_X, MIN_Z, MAX_Z, GROUND_Y, QUAY_Y } = WORLD;

  // 1. 底座框与基础土层 / 河床 / 驳岸
  for (let z = MIN_Z; z <= MAX_Z; z++) {
    const banks = riverBanks(z);
    const isOuterZ = z === MIN_Z || z === MAX_Z;

    for (let x = MIN_X; x <= MAX_X; x++) {
      const isOuterX = x === MIN_X || x === MAX_X;
      const isEdge = isOuterX || isOuterZ;

      // 最底两层精致展台木框底座（y = 0, 1）
      world.set(x, 0, z, MAT.PLINTH_DARK);
      if (isEdge) {
        world.set(x, 1, z, MAT.PLINTH_TRIM);
      }

      const distWest = x - banks.west;   // >0 在河内西侧
      const distEast = banks.east - x;   // >0 在河内东侧
      const inRiver = distWest > 0 && distEast > 0;

      if (inRiver) {
        // 河床深度渐变：岸边略浅(y=3..4)，航道中心深(y=2)
        const edgeDist = Math.min(distWest, distEast);
        const bedH = edgeDist < 3 ? 4 : edgeDist < 7 ? 3 : 2;
        for (let y = 1; y <= bedH; y++) {
          if (y === 1 && isEdge) continue;
          const m = (y === bedH && voxelHash(x, y, z) > 0.25) ? MAT.RIVERBED_SILT : MAT.RIVERBED;
          world.set(x, y, z, m);
        }
        continue;
      }

      // 岸上区域：离水岸距离
      const bankDist = x <= banks.west ? (banks.west - x) : (x - banks.east);
      const isQuayWall = bankDist <= 2.4;

      for (let y = 1; y <= GROUND_Y - 1; y++) {
        if (y === 1 && isEdge) continue;

        if (isQuayWall) {
          // 临水石砌驳岸：近水湿石 -> 灰麻石 -> 顶面青石压顶
          if (y <= 7) {
            world.set(x, y, z, MAT.STONE_WET);
          } else if (y === GROUND_Y - 1) {
            world.set(x, y, z, MAT.STONE_LIGHT);
          } else {
            const alt = ((x + y + z) % 3 === 0) ? MAT.STONE_DARK : MAT.STONE_QUAY;
            world.set(x, y, z, alt);
          }
        } else if (y < GROUND_Y - 1) {
          world.set(x, y, z, y < 7 ? MAT.SOIL_DEEP : MAT.SOIL_WARM);
        } else {
          // 顶层默认先铺黄土街基，后续按街巷/绿地精细覆盖
          world.set(x, y, z, MAT.ROAD_EARTH);
        }
      }
    }
  }

  // 2. 临水护岸木桩（间隔插于驳岸水线处，增加宋代汴河护岸真实感）
  for (let z = MIN_Z + 4; z <= MAX_Z - 4; z += 7) {
    if (Math.abs(z) <= 13) continue; // 避开虹桥桥台
    const banks = riverBanks(z);
    // 西岸木桩（避开西北码头与西南渡口）
    if (!(z >= WHARVES.NW.zMin - 1 && z <= WHARVES.NW.zMax + 1) &&
        !(z >= WHARVES.SW.zMin - 1 && z <= WHARVES.SW.zMax + 1)) {
      const wx = Math.round(banks.west) + 1;
      for (let y = 3; y <= 10; y++) world.set(wx, y, z, MAT.WOOD_DARK);
    }
    // 东岸木桩（避开东南大码头）
    if (!(z >= WHARVES.SE.zMin - 1 && z <= WHARVES.SE.zMax + 1)) {
      const ex = Math.round(banks.east) - 1;
      for (let y = 3; y <= 10; y++) world.set(ex, y, z, MAT.WOOD_DARK);
    }
  }

  // 3. 精细雕琢三座临水码头与上岸石阶（东南大码头、西北鱼市码头、西南小渡口）
  buildWharf(world, WHARVES.SE, 'east');
  buildWharf(world, WHARVES.NW, 'west');
  buildWharf(world, WHARVES.SW, 'west');

  // 4. 铺设道路、桥头广场、侧巷与春日草地
  paintGroundSurfaces(world);

  // 5. 种植春日垂柳、桃花树与院落翠竹
  const swayNodes = plantSpringFlora(world);

  return { swayNodes };
}

/**
 * 构建石砌码头平台、上岸台阶、石护栏与系船木桩
 */
function buildWharf(world, w, bankSide) {
  const { GROUND_Y, QUAY_Y } = WORLD;

  // 清空码头上空至街面高度（形成伸入河岸的凹台与突堤）
  world.fillBox(w.platformXMin, QUAY_Y, w.zMin, w.platformXMax, GROUND_Y + 2, w.zMax, MAT.AIR);

  // 实心石砌码头基台 (y = 2 .. QUAY_Y - 1, 顶面 = QUAY_Y = 9.0)
  world.fillBox(w.platformXMin, 2, w.zMin, w.platformXMax, QUAY_Y - 1, w.zMax, (x, y, z) => {
    if (y <= 7) return MAT.STONE_WET;
    if (y === QUAY_Y - 1) {
      // 码头石板铺面
      const edge = x === w.platformXMin || x === w.platformXMax || z === w.zMin || z === w.zMax;
      if (edge) return MAT.STONE_LIGHT;
      return ((x + z) % 2 === 0) ? MAT.ROAD_FLAGSTONE : MAT.STONE_QUAY;
    }
    return MAT.STONE_QUAY;
  });

  // 上岸石阶（逐级从 QUAY_Y 爬升至 GROUND_Y）
  const stairLen = w.stairsXMax - w.stairsXMin;
  world.fillBox(w.stairsXMin, QUAY_Y, w.stairsZMin, w.stairsXMax, GROUND_Y + 2, w.stairsZMax, MAT.AIR);

  for (let x = w.stairsXMin; x <= w.stairsXMax; x++) {
    const t = bankSide === 'east'
      ? (x - w.stairsXMin) / Math.max(1, stairLen)
      : (w.stairsXMax - x) / Math.max(1, stairLen);
    const stepTop = Math.floor(QUAY_Y - 1 + t * (GROUND_Y - QUAY_Y));
    for (let z = w.stairsZMin; z <= w.stairsZMax; z++) {
      for (let y = 2; y <= stepTop; y++) {
        world.set(x, y, z, y === stepTop ? MAT.STONE_LIGHT : MAT.STONE_QUAY);
      }
    }
  }

  // 台阶两侧低矮青石栏墙
  for (let x = w.stairsXMin; x <= w.stairsXMax; x++) {
    const t = bankSide === 'east'
      ? (x - w.stairsXMin) / Math.max(1, stairLen)
      : (w.stairsXMax - x) / Math.max(1, stairLen);
    const h = Math.floor(QUAY_Y + t * (GROUND_Y - QUAY_Y));
    world.set(x, h, w.stairsZMin - 1, MAT.STONE_DARK);
    world.set(x, h, w.stairsZMax + 1, MAT.STONE_DARK);
  }

  // 靠船边缘系缆木桩（每 6 体素一根）
  const waterEdgeX = bankSide === 'east' ? w.platformXMin : w.platformXMax;
  for (let z = w.zMin + 2; z <= w.zMax - 2; z += 7) {
    world.set(waterEdgeX, QUAY_Y, z, MAT.WOOD_DARK);
    world.set(waterEdgeX, QUAY_Y + 1, z, MAT.WOOD_CEDAR);
  }
}

/**
 * 铺设青石板广场、土路街巷、侧巷与春日绿地
 */
function paintGroundSurfaces(world) {
  const { MIN_X, MAX_X, MIN_Z, MAX_Z, GROUND_Y } = WORLD;
  const y = GROUND_Y - 1;

  for (let z = MIN_Z + 1; z <= MAX_Z - 1; z++) {
    const banks = riverBanks(z);
    for (let x = MIN_X + 1; x <= MAX_X - 1; x++) {
      if (world.get(x, y, z) === MAT.AIR) continue;
      // 保留石砌压顶
      const bankDist = x <= banks.west ? (banks.west - x) : (x - banks.east);
      if (bankDist <= 2.4) continue;

      let mat = MAT.GRASS_SPRING;

      // 1. 东西主干商街（与虹桥无缝相连）
      const onMainStreet = Math.abs(z) <= 8;
      // 2. 东西桥头集市广场
      const onWestPlaza = x >= -54 && x <= -35 && Math.abs(z) <= 15;
      const onEastPlaza = x >= 35 && x <= 54 && Math.abs(z) <= 15;
      // 3. 沿河滨水步道
      const onWestPromenade = x < banks.west - 2 && x >= banks.west - 11 && z >= -58 && z <= 62;
      const onEastPromenade = x > banks.east + 2 && x <= banks.east + 11 && z >= -46 && z <= 62;
      // 4. 纵横侧巷（形成街坊纵深感）
      const onWestNorthAlley = x >= -68 && x <= -62 && z >= -54 && z <= -8;
      const onWestSouthAlley = x >= -58 && x <= -52 && z >= 8 && z <= 66;
      const onWestCrossLane = x >= -94 && x <= -52 && z >= -54 && z <= -49;
      const onEastNorthAlley = x >= 55 && x <= 62 && z >= -72 && z <= -8;
      const onEastSouthAlley = x >= 71 && x <= 76 && z >= 8 && z <= 60;
      const onEastCrossLane = x >= 38 && x <= 94 && z >= 44 && z <= 50;

      if (onWestPlaza || onEastPlaza) {
        // 桥头石板广场（交错格纹石板）
        const grid = ((Math.floor(x / 2) + Math.floor(z / 2)) & 1) === 0;
        mat = grid ? MAT.ROAD_FLAGSTONE : MAT.ROAD_COBBLE;
      } else if (onMainStreet) {
        // 东西主街：中央黄土夯实大道 + 两侧石条路沿
        if (Math.abs(z) >= 7) {
          mat = MAT.ROAD_FLAGSTONE;
        } else {
          mat = voxelHash(x, y, z) > 0.35 ? MAT.ROAD_COBBLE : MAT.ROAD_EARTH;
        }
      } else if (
        onWestPromenade || onEastPromenade ||
        onWestNorthAlley || onWestSouthAlley || onWestCrossLane ||
        onEastNorthAlley || onEastSouthAlley || onEastCrossLane
      ) {
        mat = voxelHash(x, 3, z) > 0.2 ? MAT.ROAD_EARTH : MAT.ROAD_COBBLE;
      } else {
        // 其余庭院与岸边绿地
        const n = voxelHash(Math.floor(x / 2), 1, Math.floor(z / 2));
        if (n > 0.3) mat = MAT.GRASS_LUSH;
        else if (n < -0.55) mat = MAT.MOSS;
        else mat = MAT.GRASS_SPRING;
      }

      world.set(x, y, z, mat);
    }
  }
}

/**
 * 种植宋画气韵的春日垂柳、桃花与院落竹丛
 */
function plantSpringFlora(world) {
  const y0 = WORLD.GROUND_Y;
  const swayNodes = [];

  // 垂柳点位（临水、桥头、凉亭与河湾，避开所有建筑和主路）
  const willows = [
    { x: -34, z: -16, h: 12, leanX: 3, leanZ: 0 },   // 西北桥头临水垂柳
    { x: -34, z: 14,  h: 11, leanX: 3, leanZ: 1 },   // 西南桥头垂柳
    { x: -31, z: -64, h: 13, leanX: 4, leanZ: 1 },   // 西岸上游河湾大柳
    { x: -33, z: 68,  h: 12, leanX: 3, leanZ: -1 },  // 西岸下游小渡口旁柳
    { x: 35,  z: -16, h: 12, leanX: -3, leanZ: 0 },  // 东北桥头大垂柳
    { x: 34,  z: 16,  h: 11, leanX: -3, leanZ: 1 },  // 东南桥头临水柳
    { x: 36,  z: -40, h: 13, leanX: -4, leanZ: 0 },  // 东岸临水凉亭南侧柳
    { x: 39,  z: -72, h: 14, leanX: -4, leanZ: 2 },  // 东岸凉亭北侧古柳
    { x: 43,  z: 67,  h: 12, leanX: -3, leanZ: -1 }, // 东南码头南端垂柳
  ];

  for (const w of willows) {
    buildWeepingWillow(world, w.x, y0, w.z, w.h, w.leanX, w.leanZ, swayNodes);
  }

  // 桃花/杏花树点位（庭院、酒楼侧院、凉亭旁、巷尾，为灰瓦木色点染春意）
  const peaches = [
    { x: -72, z: -64, h: 9 },  // 西北民居院中桃花
    { x: -86, z: -58, h: 8 },  // 西北院角桃花
    { x: -75, z: 46,  h: 9 },  // 绸庄后院春日桃树
    { x: -45, z: 72,  h: 8 },  // 西南水岸桃树
    { x: 52,  z: -66, h: 9 },  // 东岸凉亭后春桃
    { x: 85,  z: -24, h: 9 },  // 东岸北街尾桃花
    { x: 64,  z: 70,  h: 8 },  // 东岸南院桃花
    { x: 88,  z: 66,  h: 9 },  // 东南民居庭院桃花
  ];

  for (const p of peaches) {
    buildPeachTree(world, p.x, y0, p.z, p.h);
  }

  // 庭院翠竹丛
  const bamboos = [
    { x: -91, z: -72, count: 6 },
    { x: -91, z: 72,  count: 5 },
    { x: 47,  z: -76, count: 6 },
    { x: 92,  z: -68, count: 5 },
    { x: 92,  z: 74,  count: 6 },
  ];
  for (const b of bamboos) {
    buildBambooCluster(world, b.x, y0, b.z, b.count);
  }

  return swayNodes;
}

/** 构造体素垂柳（倾斜老干 + 层叠树冠 + 细长垂丝） */
function buildWeepingWillow(world, bx, by, bz, height, leanX, leanZ, swayNodes) {
  // 根部土丘与主干
  for (let i = 0; i <= height; i++) {
    const t = i / height;
    const cx = Math.round(bx + leanX * Math.pow(t, 1.3));
    const cz = Math.round(bz + leanZ * Math.pow(t, 1.3));
    world.set(cx, by + i, cz, MAT.WOOD_BARK);
    if (i < 4) {
      world.set(cx + (leanX >= 0 ? 1 : -1), by + i, cz, MAT.WOOD_BARK);
    }
    // 中上部伸出 3 根主枝
    if (i === Math.floor(height * 0.65)) {
      world.drawBeam(cx, by + i, cz, cx + leanX + 2, by + height - 1, cz + 2, MAT.WOOD_BARK, 0, 0);
      world.drawBeam(cx, by + i, cz, cx + leanX - 2, by + height - 1, cz - 2, MAT.WOOD_BARK, 0, 0);
    }
  }

  const topX = Math.round(bx + leanX);
  const topY = by + height;
  const topZ = Math.round(bz + leanZ);

  // 伞状体素柳冠
  const rad = 4.6;
  for (let dy = -2; dy <= 3; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz + dy * dy * 2.2);
        if (dist <= rad + voxelHash(topX + dx, topY + dy, topZ + dz) * 0.8) {
          const leafMat = dy >= 1 ? MAT.WILLOW_LIGHT : (dy === 0 ? MAT.WILLOW_MID : MAT.WILLOW_DARK);
          world.set(topX + dx, topY + dy, topZ + dz, leafMat, false);
        }
      }
    }
  }

  // 外圈长垂柳条（既有静态主垂丝，也记录外梢做微风拂动）
  for (let a = 0; a < 14; a++) {
    const ang = (a / 14) * Math.PI * 2 + voxelHash(bx, a, bz) * 0.3;
    const r = 3.2 + (a % 3) * 0.85;
    const sx = Math.round(topX + Math.cos(ang) * r);
    const sz = Math.round(topZ + Math.sin(ang) * r);
    const drop = 4 + Math.abs(Math.round(voxelHash(sx, topY, sz) * 4));
    for (let d = 1; d <= drop; d++) {
      if (topY - d < by + 2) break;
      const m = d === drop ? MAT.WILLOW_LIGHT : (d % 2 === 0 ? MAT.WILLOW_MID : MAT.WILLOW_DARK);
      world.set(sx, topY - d, sz, m, false);
    }
    if (a % 2 === 0) {
      swayNodes.push({
        type: 'willow',
        x: sx + 0.5,
        y: Math.max(by + 3, topY - drop),
        z: sz + 0.5,
        len: 3 + (a % 3),
        phase: a * 0.7 + bx * 0.1,
      });
    }
  }
}

/** 构造春日桃花树 */
function buildPeachTree(world, bx, by, bz, height) {
  for (let i = 0; i < height - 1; i++) {
    const lean = i > 3 ? 1 : 0;
    world.set(bx + lean, by + i, bz, MAT.WOOD_BARK);
  }
  const cx = bx + 1;
  const cy = by + height - 1;
  const cz = bz;
  for (let dy = -2; dy <= 3; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz + dy * dy * 1.9);
        const n = voxelHash(cx + dx, cy + dy, cz + dz);
        if (d <= 3.6 + n * 0.75) {
          let m = MAT.PEACH_LIGHT;
          if (n > 0.45) m = MAT.PEACH_WHITE;
          else if (n < -0.25 || dy < 0) m = MAT.PEACH_DEEP;
          world.set(cx + dx, cy + dy, cz + dz, m, false);
        }
      }
    }
  }
}

/** 构造院落竹丛 */
function buildBambooCluster(world, bx, by, bz, count) {
  for (let i = 0; i < count; i++) {
    const ox = Math.round(voxelHash(bx, i, bz) * 3.5);
    const oz = Math.round(voxelHash(bz, i + 7, bx) * 3.5);
    const h = 7 + (i % 4) * 2;
    for (let y = 0; y < h; y++) {
      world.set(bx + ox, by + y, bz + oz, y % 2 === 0 ? MAT.BAMBOO_LEAF : MAT.WILLOW_DARK);
      if (y >= h - 3) {
        if (voxelHash(bx + ox, y, bz + oz) > -0.1) {
          world.set(bx + ox + 1, by + y, bz + oz, MAT.WILLOW_MID, false);
        }
        if (voxelHash(bz + oz, y, bx + ox) > 0.0) {
          world.set(bx + ox, by + y, bz + oz + 1, MAT.BAMBOO_LEAF, false);
        }
      }
    }
  }
}
