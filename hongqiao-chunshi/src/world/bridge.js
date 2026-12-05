import { MAT } from '../voxel/palette.js';
import { MicroVoxelBuilder } from '../voxel/MicroVoxel.js';
import { WORLD, bridgeDeckVoxelY, bridgeDeckSurfaceY } from './geography.js';

/**
 * 构建全场景视觉中心——宋代编木虹桥（石砌桥台、双套贯木拱架、牛头横梁、
 * 拱上立柱斜撑、木板桥面、丹漆望柱护栏、桥头牌柱与桥上六座特色摊位）
 */
export function buildRainbowBridge(world, microBatch, swayNodes) {
  const halfSpan = WORLD.BRIDGE_HALF_SPAN; // 37
  const halfW = WORLD.BRIDGE_HALF_W;       // 10

  // =========================================================================
  // 1. 两岸石砌桥台（扎实嵌入河岸，承托所有木拱肋根部）
  // =========================================================================
  for (const side of [-1, 1]) {
    const xStart = side < 0 ? -36 : 26;
    const xEnd   = side < 0 ? -26 : 36;
    world.fillBox(xStart, 3, -halfW - 1, xEnd, 12, halfW + 1, (x, y, z) => {
      if (y <= 7) return MAT.STONE_WET;
      if (y === 12) return MAT.STONE_LIGHT;
      const corner = Math.abs(z) === halfW + 1 || Math.abs(x) === 26;
      if (corner && y % 2 === 0) return MAT.STONE_DARK;
      return MAT.STONE_QUAY;
    });

    // 桥台迎水侧阶梯状石墩支座（明确木拱入石承重关系）
    const ax = side * 25;
    for (let z = -halfW; z <= halfW; z++) {
      for (let y = 3; y <= 10; y++) {
        world.set(ax, y, z, y <= 7 ? MAT.STONE_WET : MAT.STONE_DARK);
      }
    }
  }

  // =========================================================================
  // 2. 双套交叠贯木编拱系统（System A 三折主拱 + System B 四折次拱）
  //    从斜侧面与桥下仰视均可清晰辨认纵横交织的宋代贯木拱结构
  // =========================================================================

  // System A：深胡桃老杉木 3 折主拱肋（5 榀并行纵肋：z = -9, -5, 0, +5, +9）
  const zSetA = [-9, -5, 0, 5, 9];
  for (const z of zSetA) {
    // 西斜肋 -> 跨中平肋 -> 东斜肋（截面厚 2 体素，结构扎实）
    world.drawBeam(-27, 10, z, -11, 19, z, MAT.WOOD_DARK, 1, 0);
    world.drawBeam(-12, 19, z,  12, 19, z, MAT.WOOD_DARK, 1, 0);
    world.drawBeam( 11, 19, z,  27, 10, z, MAT.WOOD_DARK, 1, 0);
  }

  // System B：蜜色松木 / 暖红杉 4 折穿插拱肋（外侧 z = ±10 用亮暖松木勾勒清晰双拱交叠轮廓！）
  const zSetB = [-10, -7, -2, 2, 7, 10];
  for (const z of zSetB) {
    const isOuter = Math.abs(z) === 10;
    const thick = isOuter ? 0 : 1;
    const ribMat = isOuter ? MAT.WOOD_PINE : MAT.WOOD_CEDAR;
    world.drawBeam(-29, 11, z, -18, 16, z, ribMat, thick, 0);
    world.drawBeam(-18, 16, z,  -5, 21, z, ribMat, thick, 0);
    world.drawBeam( -5, 21, z,   5, 21, z, ribMat, thick, 0);
    world.drawBeam(  5, 21, z,  18, 16, z, ribMat, thick, 0);
    world.drawBeam( 18, 16, z,  29, 11, z, ribMat, thick, 0);
  }

  // =========================================================================
  // 3. 横向联系构件（“牛头横梁”穿梁，挑出桥身两侧并带鲜明浅木梁身与深木榫端）
  // =========================================================================
  const crossBeams = [
    { x: -25, y: 11 },
    { x: -18, y: 15 },
    { x: -12, y: 19 },
    { x: -5,  y: 21 },
    { x:  0,  y: 20 },
    { x:  5,  y: 21 },
    { x:  12, y: 19 },
    { x:  18, y: 15 },
    { x:  25, y: 11 },
  ];

  for (const cb of crossBeams) {
    for (let z = -halfW - 1; z <= halfW + 1; z++) {
      const isEndCap = Math.abs(z) === halfW + 1;
      const mat = isEndCap ? MAT.WOOD_PALE : MAT.WOOD_PINE;
      world.set(cb.x, cb.y, z, mat);
      // 大节点双层加厚横梁 + 深木栓销
      if (Math.abs(cb.x) === 12 || Math.abs(cb.x) === 18 || cb.x === 0) {
        world.set(cb.x, cb.y + 1, z, isEndCap ? MAT.WOOD_DARK : MAT.WOOD_PINE);
      }
    }
  }

  // =========================================================================
  // 4. 拱上立柱、斜撑与桥面纵梁（留出透亮拱肩三角空隙，展现真实力学传力骨架）
  // =========================================================================
  const postXs = [-30, -24, -18, -12, -5, 0, 5, 12, 18, 24, 30];
  for (const px of postXs) {
    const deckY = bridgeDeckVoxelY(px);
    const archY = Math.abs(px) >= 27 ? 11 : Math.round(11 + 10 * Math.cos((px / 27) * (Math.PI * 0.5)));
    for (const z of [-9, -5, 0, 5, 9]) {
      for (let y = archY; y < deckY; y++) {
        world.set(px, y, z, MAT.WOOD_DARK, false);
      }
    }
  }

  // 桥面下方纵梁与阶梯托梁
  for (let x = -halfSpan; x <= halfSpan; x++) {
    const dy = bridgeDeckVoxelY(x);
    for (const z of [-10, -5, 0, 5, 10]) {
      world.set(x, dy - 1, z, Math.abs(z) === 10 ? MAT.WOOD_CEDAR : MAT.WOOD_DARK);
    }
    // 桥台斜坡段用条石与夯土实心填筑，确保桥头街面完美衔接无空洞
    if (Math.abs(x) >= 29) {
      for (let z = -halfW; z <= halfW; z++) {
        for (let y = 12; y < dy; y++) {
          world.set(x, y, z, Math.abs(z) === halfW ? MAT.STONE_QUAY : MAT.WOOD_DARK, false);
        }
      }
    }
  }

  // =========================================================================
  // 5. 桥面铺板（中央留出宽阔连续通行木道，两侧规整木缘）
  // =========================================================================
  for (let x = -halfSpan; x <= halfSpan; x++) {
    const dy = bridgeDeckVoxelY(x);
    for (let z = -halfW; z <= halfW; z++) {
      let mat = MAT.WOOD_PLANK;
      if (Math.abs(z) === halfW) {
        mat = MAT.WOOD_CEDAR; // 两侧厚实木缘石/压边梁
      } else if (Math.abs(z) <= 3) {
        // 中央通行主道：略显磨损的温暖浅木色，每 3 格一道横向木板接缝
        mat = (Math.abs(x) % 3 === 0) ? MAT.WOOD_PINE : MAT.WOOD_PLANK;
      } else {
        // 两侧摆摊区木板略深，自然划分“中央通道”与“两侧市集”
        mat = (Math.abs(x) % 4 === 0) ? MAT.WOOD_CEDAR : MAT.WOOD_PINE;
      }
      world.set(x, dy, z, mat);
    }
  }

  // =========================================================================
  // 6. 宋式丹漆木护栏、莲头望柱与四隅桥头牌柱灯笼
  // =========================================================================
  for (let x = -halfSpan; x <= halfSpan; x++) {
    const dy = bridgeDeckVoxelY(x);
    const isNewel = Math.abs(x) % 6 === 0;

    for (const sideZ of [-halfW, halfW]) {
      // 下栏枋
      world.set(x, dy + 1, sideZ, MAT.LACQUER_RED);
      // 上扶手
      world.set(x, dy + 3, sideZ, MAT.LACQUER_RED);

      if (isNewel) {
        // 望柱及顶部雕饰浅木莲花头
        world.set(x, dy + 2, sideZ, MAT.LACQUER_RED);
        world.set(x, dy + 4, sideZ, MAT.LACQUER_RED);
        world.set(x, dy + 5, sideZ, MAT.WOOD_PALE);
      } else if (Math.abs(x) % 2 === 0) {
        // 透空蜀柱（从桥侧看通透轻盈，不遮挡桥上人物与货摊）
        world.set(x, dy + 2, sideZ, MAT.LACQUER_DARK);
      }
    }
  }

  // 桥头四隅红漆高华表木柱与暖光灯笼（清晰标识“街市—桥头—桥面”入口）
  for (const endX of [-halfSpan, halfSpan]) {
    const dy = bridgeDeckVoxelY(endX);
    for (const sideZ of [-halfW, halfW]) {
      for (let h = 1; h <= 7; h++) {
        world.set(endX, dy + h, sideZ, h === 7 ? MAT.WOOD_PALE : MAT.LACQUER_RED);
      }
      // 横挑灯架与暖色纸灯笼
      const inwardZ = sideZ > 0 ? sideZ - 1 : sideZ + 1;
      world.set(endX, dy + 6, inwardZ, MAT.WOOD_DARK);
      world.set(endX, dy + 5, inwardZ, MAT.LANTERN_GLOW);
    }
  }

  // =========================================================================
  // 7. 桥上六大市集摊位（分布于南北护栏内侧 z=±6..±9，中央 z=-4..+4 畅通无阻，
  //    拱顶中心 x∈[-4,+4] 留出开阔观船凭栏处！）
  // =========================================================================
  const bridgeStalls = [
    // 北侧 3 摊（面向 +Z 桥中主路）
    { xMin: -28, xMax: -20, side: -1, type: 'fruit',   canopy: MAT.CLOTH_OCHRE,  stripe: MAT.CLOTH_CREAM  },
    { xMin: -16, xMax:  -9, side: -1, type: 'bamboo',  canopy: MAT.CLOTH_INDIGO, stripe: MAT.CLOTH_CREAM  },
    { xMin:  10, xMax:  18, side: -1, type: 'tea',     canopy: MAT.CLOTH_CREAM,  stripe: MAT.CLOTH_CRIMSON},
    // 南侧 3 摊（面向 -Z 桥中主路）
    { xMin: -23, xMax: -15, side:  1, type: 'silk',    canopy: MAT.CLOTH_INDIGO, stripe: MAT.CLOTH_JADE   },
    { xMin:   7, xMax:  14, side:  1, type: 'snacks',  canopy: MAT.BAMBOO_WARM,  stripe: MAT.CLOTH_CREAM  },
    { xMin:  19, xMax:  27, side:  1, type: 'pottery', canopy: MAT.CLOTH_CREAM,  stripe: MAT.CLOTH_OCHRE  },
  ];

  for (const st of bridgeStalls) {
    buildBridgeStall(world, microBatch, swayNodes, st);
  }
}

/**
 * 构建随桥面坡度自然贴合的桥上布篷摊位与精细货品陈列
 */
function buildBridgeStall(world, microBatch, swayNodes, st) {
  const { xMin, xMax, side, type, canopy, stripe } = st;
  const zBack  = side < 0 ? -9 : 9;
  const zFront = side < 0 ? -6 : 6;
  const zTable = side < 0 ? -6 : 6;

  // 1. 支撑布篷的四根细竹木立柱（贴合桥面高度）
  const corners = [
    [xMin, zBack], [xMax, zBack],
    [xMin, zFront], [xMax, zFront],
  ];
  for (const [cx, cz] of corners) {
    const dy = bridgeDeckVoxelY(cx);
    const poleH = cz === zBack ? 6 : 5; // 棚顶向外略微倾斜排水
    for (let h = 1; h <= poleH; h++) {
      world.set(cx, dy + h, cz, MAT.WOOD_CEDAR);
    }
  }

  // 2. 阶梯倾斜布篷顶（沿桥坡平顺起伏，并做宋式条纹布幔）
  for (let x = xMin - 1; x <= xMax + 1; x++) {
    const dy = bridgeDeckVoxelY(x);
    for (let z = Math.min(zBack, zFront); z <= Math.max(zBack, zFront); z++) {
      const towardRoad = (z === zFront);
      const roofY = dy + (towardRoad ? 6 : 7);
      const cMat = (Math.abs(x) % 2 === 0) ? canopy : stripe;
      world.set(x, roofY, z, cMat);
      // 朝向路面的垂帘花边
      if (towardRoad && x >= xMin && x <= xMax && Math.abs(x) % 2 === 0) {
        world.set(x, roofY - 1, z, stripe);
      }
    }
  }

  // 3. 摊位木案与货架（位于靠路面一侧 zTable，内部留空间给摊主站立）
  for (let x = xMin + 1; x <= xMax - 1; x++) {
    const dy = bridgeDeckVoxelY(x);
    world.set(x, dy + 1, zTable, MAT.WOOD_PALE);
    // 桌腿
    if (x === xMin + 1 || x === xMax - 1) {
      world.set(x, dy + 1, zTable + (side < 0 ? -1 : 1), MAT.WOOD_CEDAR);
    }
  }

  // 4. 在木案上放置高辨识度 0.5 粒度微体素货品（六类不同经营内容）
  const midX = Math.round((xMin + xMax) * 0.5);
  const rotY = side < 0 ? 0 : Math.PI;

  for (let x = xMin + 1; x <= xMax - 1; x += 2) {
    const topY = bridgeDeckVoxelY(x) + 2; // 桌面顶面
    const wz = zTable + 0.5;
    const wx = x + 0.5;

    if (type === 'fruit') {
      // 鲜果瓜摊：竹筐盛满柑橘、红柿、青瓜
      const basket = createFruitBasket((x - xMin) % 3);
      microBatch.addBuilder(basket, wx, topY, wz, rotY);
    } else if (type === 'silk') {
      // 布匹绫罗摊：成卷染布堆叠陈列
      const bolts = createSilkBolts((x - xMin) % 3);
      microBatch.addBuilder(bolts, wx, topY, wz, rotY);
    } else if (type === 'tea') {
      // 茶食蒸笼摊：层叠竹蒸笼、大茶壶、茶碗
      const tea = createTeaDisplay(x === midX);
      microBatch.addBuilder(tea, wx, topY, wz, rotY);
    } else if (type === 'pottery') {
      // 陶器瓷器摊：宋青瓷瓶、酱釉酒坛、叠碗
      const pots = createPotteryDisplay((x - xMin) % 3);
      microBatch.addBuilder(pots, wx, topY, wz, rotY);
    } else if (type === 'bamboo') {
      // 竹器杂货摊：斗笠、竹筛、油纸伞、小秤杆
      const ware = createBambooDisplay((x - xMin) % 2);
      microBatch.addBuilder(ware, wx, topY, wz, rotY);
    } else if (type === 'snacks') {
      // 糖葫芦干果摊：插满红山楂糖葫芦的草靶 + 炭炉干果筐
      const snack = createSnackDisplay(x === midX);
      microBatch.addBuilder(snack, wx, topY, wz, rotY);
    }
  }

  // 5. 为部分摊位加一面随风轻摆的布招幌子
  if (type === 'tea' || type === 'silk' || type === 'fruit') {
    const px = xMax;
    const py = bridgeDeckSurfaceY(px) + 5.5;
    const color = type === 'tea' ? 0xb54434 : (type === 'silk' ? 0x3b5978 : 0xc99344);
    swayNodes.push({
      type: 'banner',
      x: px + 0.5,
      y: py,
      z: zFront + (side < 0 ? 0.8 : -0.8),
      color,
      width: 0.7,
      height: 2.2,
      phase: px * 0.25,
    });
  }
}

/* ==================== 精细 0.5 体素市集货品构造器 ==================== */

export function createFruitBasket(variant = 0) {
  const b = new MicroVoxelBuilder(0.5);
  const v = Math.abs(Math.round(variant)) % 3;
  // 竹筐底座
  b.box(-1, 0, -1, 1, 1, 1, 0xb89658);
  b.del(0, 1, 0);
  const fruitColors = [0xdf7b2e, 0x5c8f46, 0xc94234]; // 橙橘、青瓜、红柿
  const fc = fruitColors[v];
  const fc2 = v === 1 ? 0x457335 : 0xe8933a;
  b.set(-1, 2, 0, fc);
  b.set(0, 2, -1, fc2);
  b.set(0, 2, 0, fc);
  b.set(1, 2, 0, fc2);
  b.set(0, 2, 1, fc);
  b.set(0, 3, 0, fc);
  return b;
}

export function createSilkBolts(variant = 0) {
  const b = new MicroVoxelBuilder(0.5);
  const v = Math.abs(Math.round(variant)) % 3;
  const cols = [
    [0x3b5978, 0xb54434, 0xd8c9a8],
    [0x578578, 0xc99344, 0x7d4c5c],
    [0xb54434, 0x3b5978, 0x8fb39f],
  ][v];
  // 水平叠放的三卷布匹（显出卷芯木轴）
  b.box(-1, 0, -1, 1, 0, 0, cols[0]);
  b.box(-1, 0, 1, 1, 0, 1, cols[1]);
  b.box(-1, 1, 0, 1, 1, 0, cols[2]);
  b.set(-1, 1, 0, 0xd4b684); // 布卷端芯
  b.set(1, 1, 0, 0xd4b684);
  return b;
}

export function createTeaDisplay(isSteamer = true) {
  const b = new MicroVoxelBuilder(0.5);
  if (isSteamer) {
    // 三层叠放竹蒸笼 + 白包蒸汽点缀
    b.box(-1, 0, -1, 1, 2, 1, 0xc4a464);
    b.box(-1, 3, -1, 1, 3, 1, 0xd6ba7c);
    b.set(0, 4, 0, 0x9a7744); // 笼盖提手
  } else {
    // 铜茶壶 + 两只青瓷茶碗
    b.box(-1, 0, -1, 0, 1, 0, 0x8a5b32);
    b.set(1, 1, 0, 0x8a5b32); // 壶嘴
    b.set(0, 2, 0, 0x5c3a1f); // 壶盖
    b.set(1, 0, 1, 0x8eb3a7); // 茶碗1
    b.set(-1, 0, 1, 0xe8e0cf); // 茶碗2
  }
  return b;
}

export function createPotteryDisplay(variant = 0) {
  const b = new MicroVoxelBuilder(0.5);
  const v = Math.abs(Math.round(variant)) % 3;
  if (v === 0) {
    // 大酱釉酒坛
    b.box(-1, 0, -1, 1, 2, 1, 0x7d4c2c);
    b.set(0, 3, 0, 0xa84130); // 红布封口
  } else if (v === 1) {
    // 宋青瓷梅瓶 + 小碗
    b.box(0, 0, 0, 0, 3, 0, 0x8eb3a7);
    b.box(-1, 1, 0, 1, 2, 0, 0x8eb3a7);
    b.set(0, 1, -1, 0x8eb3a7);
    b.set(0, 1, 1, 0x8eb3a7);
    b.set(-1, 0, 1, 0xbfd6cc);
  } else {
    // 叠摞陶碗与粗陶罐
    b.box(-1, 0, -1, 0, 1, 0, 0x9c6e46);
    b.box(1, 0, 0, 1, 1, 1, 0x8eb3a7);
    b.set(1, 2, 0, 0xe8ddc2);
  }
  return b;
}

export function createBambooDisplay(variant = 0) {
  const b = new MicroVoxelBuilder(0.5);
  const v = Math.abs(Math.round(variant)) % 2;
  if (v === 0) {
    // 斗笠 + 竹筛
    b.box(-1, 0, -1, 1, 0, 1, 0xcab072);
    b.set(0, 1, 0, 0xd9c286);
    b.box(0, 0, 1, 1, 2, 1, 0xb89658);
  } else {
    // 桐油纸伞立架 + 杆秤
    b.box(0, 0, 0, 0, 4, 0, 0x6e472b);
    b.box(-1, 3, -1, 1, 3, 1, 0xd8a84a);
    b.set(0, 4, 0, 0xb54434);
    b.box(-1, 1, 1, 1, 1, 1, 0x5c3d26); // 横放杆秤
  }
  return b;
}

export function createSnackDisplay(isTanghulu = true) {
  const b = new MicroVoxelBuilder(0.5);
  if (isTanghulu) {
    // 宋市糖果草靶（插满红艳山楂串）
    b.box(0, 0, 0, 0, 3, 0, 0xcbb174);
    b.set(-1, 3, 0, 0xc9382c);
    b.set(1, 3, 0, 0xc9382c);
    b.set(0, 3, -1, 0xc9382c);
    b.set(0, 3, 1, 0xc9382c);
    b.set(-1, 4, 0, 0xd94838);
    b.set(1, 4, 0, 0xd94838);
    b.set(0, 4, 0, 0xd94838);
  } else {
    // 炒货筐与小陶炭炉
    b.box(-1, 0, -1, 0, 1, 0, 0x686560);
    b.set(0, 2, 0, 0xe86b2c); // 炭火微红
    b.box(1, 0, 0, 1, 1, 1, 0xb89658);
    b.set(1, 2, 0, 0x7c5330); // 炒栗子
  }
  return b;
}
