import { MAT } from '../voxel/palette.js';
import { MicroVoxelBuilder } from '../voxel/MicroVoxel.js';
import { WORLD } from './geography.js';
import {
  createFruitBasket,
  createPotteryDisplay,
  createSilkBolts,
  createTeaDisplay,
} from './bridge.js';

/**
 * 构建两岸街市、码头、茶肆与庭院中的丰富市井细节：
 * 鱼货木盆与晒鱼架、东桥头果蔬摊、酒楼/茶肆围桌茶座、绸庄晾布架、陶肆瓷坛阵列、
 * 东西码头木吊架/粮袋/木箱/手推车/木桶、木作车行轮轴，全面丰富可近赏的生活质感。
 */
export function buildMarketDetails(world, microBatch, swayNodes) {
  const y0 = WORLD.GROUND_Y;
  const qy = WORLD.QUAY_Y;

  // =========================================================================
  // 1. 西北鱼行水产市场（鲜鱼木盆、竹筐、晒鱼木架、杆秤）
  // =========================================================================
  const fishPositions = [
    [-47, -49], [-47, -45], [-47, -42],
    [-52, -48], [-52, -44],
  ];
  for (const [fx, fz] of fishPositions) {
    microBatch.addBuilder(createFishTub(), fx + 0.5, y0 + 1, fz + 0.5, 0);
  }
  // 鱼行门口木质晒鱼架
  for (let y = y0; y <= y0 + 5; y++) {
    world.set(-43, y, -51, MAT.WOOD_CEDAR);
    world.set(-43, y, -47, MAT.WOOD_CEDAR);
  }
  for (let z = -51; z <= -47; z++) world.set(-43, y0 + 5, z, MAT.WOOD_PINE);
  for (let z = -50; z <= -48; z++) {
    microBatch.addBuilder(createHangingFish(), -42.5, y0 + 3.5, z + 0.5, 0);
  }

  // =========================================================================
  // 2. 西北孙记大酒楼前广场露天茶酒座 + 西南听涛茶肆临水茶桌
  // =========================================================================
  const tavernTables = [
    { x: -55, z: -13, y: y0 },
    { x: -46, z: -13, y: y0 },
    // 听涛茶肆东侧临河露台茶桌（凭栏观船绝佳视角）
    { x: -31, z: 25,  y: y0 + 1 },
    { x: -31, z: 34,  y: y0 + 1 },
  ];
  for (const tb of tavernTables) {
    microBatch.addBuilder(createTeaTableSet(), tb.x + 0.5, tb.y, tb.z + 0.5, 0);
  }

  // =========================================================================
  // 3. 东桥头广场果蔬摊 + 杂货日用摊（与桥上市集呼应，热闹不拥堵）
  // =========================================================================
  buildStreetCanopyStall(world, microBatch, swayNodes, {
    x0: 42, z0: 10, x1: 49, z1: 13, y0,
    canopy: MAT.CLOTH_OCHRE,
    stripe: MAT.CLOTH_CREAM,
    type: 'produce',
  });
  buildStreetCanopyStall(world, microBatch, swayNodes, {
    x0: -49, z0: 10, x1: -42, z1: 13, y0,
    canopy: MAT.CLOTH_INDIGO,
    stripe: MAT.CLOTH_CREAM,
    type: 'tea_stand',
  });

  // 东街药铺与杂货铺门口竹筐、陶罐与布匹
  for (let x = 66; x <= 78; x += 4) {
    microBatch.addBuilder(createCargoCrate(), x + 0.5, y0, -8.5, 0);
    microBatch.addBuilder(createFruitBasket(x % 3), x + 2.0, y0, -8.5, 0);
  }
  for (let x = 80; x <= 92; x += 4) {
    microBatch.addBuilder(createTeaDisplay(x % 8 === 0), x + 0.5, y0, 8.8, Math.PI);
  }

  // =========================================================================
  // 4. 西南锦绣绸庄后院——高大染坊晾布架（靛青、朱红、姜黄、青碧染布垂挂）
  // =========================================================================
  const dyeFrames = [
    { x0: -88, x1: -80, z: 34, col: MAT.CLOTH_INDIGO },
    { x0: -76, x1: -67, z: 34, col: MAT.CLOTH_CRIMSON },
    { x0: -88, x1: -80, z: 41, col: MAT.CLOTH_OCHRE },
    { x0: -73, x1: -64, z: 41, col: MAT.CLOTH_JADE },
  ];
  for (const df of dyeFrames) {
    for (let y = y0; y <= y0 + 7; y++) {
      world.set(df.x0, y, df.z, MAT.WOOD_DARK);
      world.set(df.x1, y, df.z, MAT.WOOD_DARK);
    }
    for (let x = df.x0; x <= df.x1; x++) {
      world.set(x, y0 + 7, df.z, MAT.WOOD_PINE);
      if (x > df.x0 && x < df.x1 && x !== Math.round((df.x0 + df.x1) / 2)) {
        for (let y = y0 + 2; y <= y0 + 6; y++) {
          world.set(x, y, df.z, df.col);
        }
      }
    }
  }
  // 绸庄门前陈列成卷绫罗
  for (let x = -74; x <= -62; x += 4) {
    microBatch.addBuilder(createSilkBolts(x % 3), x + 0.5, y0, 8.8, 0);
  }

  // =========================================================================
  // 5. 西南陶肆门前——青瓷与酱釉酒坛阵列
  // =========================================================================
  const potCoords = [
    [-59, 57], [-59, 61], [-59, 65], [-59, 69],
    [-64, 53], [-69, 53], [-74, 53],
  ];
  for (let i = 0; i < potCoords.length; i++) {
    const [px, pz] = potCoords[i];
    microBatch.addBuilder(createPotteryDisplay(i % 3), px + 0.5, y0, pz + 0.5, 0);
  }

  // =========================================================================
  // 6. 东南大货运码头 & 西北鱼市码头：木吊架、粮袋堆、货箱、木桶与独轮手推车
  // =========================================================================

  // 东南大码头（y = QUAY_Y = 9.0）高耸宋式木绞盘吊架
  buildWharfDerrick(world, 31, qy, 31);

  // 东南大码头货物区（避开台阶 x=39..44, z=34..44 的搬运通道）
  const seCargo = [
    { x: 33, z: 29, type: 'sacks' },
    { x: 36, z: 29, type: 'crate' },
    { x: 32, z: 48, type: 'sacks' },
    { x: 35, z: 49, type: 'barrel' },
    { x: 37, z: 52, type: 'pottery' },
    { x: 31, z: 53, type: 'crate' },
  ];
  for (const c of seCargo) {
    addCargoProp(microBatch, c.type, c.x + 0.5, qy, c.z + 0.5);
  }
  // 东南漕运栈外墙与广场装卸区货物 + 独轮木推车
  addCargoProp(microBatch, 'sacks',  46.5, y0, 29.5);
  addCargoProp(microBatch, 'crate',  46.5, y0, 25.5);
  addCargoProp(microBatch, 'barrel', 46.5, y0, 21.5);
  microBatch.addBuilder(createHandcart(), 45.5, y0, 44.5, Math.PI * 0.5);

  // 西北鱼市码头（y = QUAY_Y = 9.0）货箱、鱼筐与木桶
  addCargoProp(microBatch, 'crate',  -34.5, qy, -49.5);
  addCargoProp(microBatch, 'barrel', -31.5, qy, -50.5);
  addCargoProp(microBatch, 'sacks',  -34.5, qy, -31.5);
  microBatch.addBuilder(createFishTub(), -31.5, qy, -34.5, 0);

  // 西岸粮栈院内堆粮袋 + 手推车
  addCargoProp(microBatch, 'sacks', -75.5, y0, -35.5);
  addCargoProp(microBatch, 'sacks', -75.5, y0, -40.5);
  addCargoProp(microBatch, 'crate', -72.5, y0, -43.5);
  microBatch.addBuilder(createHandcart(), -74.0, y0, -7.5, 0); // 西主街路边停靠木推车

  // 东岸主街停靠货车 + 东岸木作车行院落木料与车轮
  microBatch.addBuilder(createHandcart(), 62.0, y0, 6.5, Math.PI);
  for (let z = -54; z <= -46; z += 4) {
    world.fillBox(68, y0, z, 74, y0, z + 1, MAT.WOOD_PINE);
    world.fillBox(69, y0 + 1, z, 73, y0 + 1, z, MAT.WOOD_PLANK);
  }
  microBatch.addBuilder(createHandcart(), 75.5, y0, -47.5, Math.PI * 0.25);

  // =========================================================================
  // 7. 街市生活点缀：街角石水井、桥头木灯柱
  // =========================================================================
  buildStoneWell(world, -82, y0, -61); // 西北民居院石水井
  buildStoneWell(world, 60, y0, 71);   // 东岸合院石水井

  const streetLamps = [
    [-56, -8], [-82, 8], [55, -8], [76, 8], [44, 32], [-38, -24],
  ];
  for (const [lx, lz] of streetLamps) {
    for (let y = y0; y <= y0 + 6; y++) world.set(lx, y, lz, MAT.WOOD_DARK);
    world.set(lx, y0 + 6, lz + (lz < 0 ? 1 : -1), MAT.WOOD_DARK);
    world.set(lx, y0 + 5, lz + (lz < 0 ? 1 : -1), MAT.LANTERN_GLOW);
  }
}

function buildStreetCanopyStall(world, microBatch, swayNodes, { x0, z0, x1, z1, y0, canopy, stripe, type }) {
  // 四根竹木柱 + 倾斜布篷
  for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
    for (let y = y0; y <= y0 + 5; y++) world.set(px, y, pz, MAT.WOOD_CEDAR);
  }
  for (let x = x0 - 1; x <= x1 + 1; x++) {
    for (let z = z0; z <= z1; z++) {
      const col = (x % 2 === 0) ? canopy : stripe;
      world.set(x, y0 + (z === z0 ? 5 : 6), z, col);
    }
  }
  // 摊位木案
  for (let x = x0 + 1; x <= x1 - 1; x++) {
    world.set(x, y0, z0, MAT.WOOD_PALE);
  }
  // 货品陈列
  for (let x = x0 + 1; x <= x1 - 1; x += 2) {
    if (type === 'produce') {
      microBatch.addBuilder(createFruitBasket((x - x0) % 3), x + 0.5, y0 + 1, z0 + 0.5, 0);
    } else {
      microBatch.addBuilder(createTeaDisplay(x === x0 + 1), x + 0.5, y0 + 1, z0 + 0.5, 0);
    }
  }
  swayNodes.push({
    type: 'banner',
    x: x1 + 1.2,
    y: y0 + 5.8,
    z: z0 + 0.5,
    color: type === 'produce' ? 0x5c8f46 : 0xb54434,
    width: 0.7,
    height: 2.2,
    phase: x0 * 0.2,
  });
}

function buildWharfDerrick(world, x, y0, z) {
  // 宋代码头木质起吊臂架（粗壮斜木杆 + 底座石墩 + 垂绳木钩）
  world.fillBox(x - 1, y0, z - 1, x + 1, y0, z + 1, MAT.STONE_DARK);
  for (let y = y0 + 1; y <= y0 + 10; y++) world.set(x, y, z, MAT.WOOD_DARK);
  world.drawBeam(x, y0 + 6, z, x - 4, y0 + 10, z, MAT.WOOD_CEDAR, 0, 0);
  world.drawBeam(x, y0 + 10, z, x - 4, y0 + 10, z, MAT.WOOD_PINE, 0, 0);
  // 垂下的吊绳
  for (let y = y0 + 6; y <= y0 + 9; y++) world.set(x - 4, y, z, MAT.STRAW);
}

function buildStoneWell(world, x, y0, z) {
  world.fillBox(x - 1, y0, z - 1, x + 1, y0 + 1, z + 1, MAT.STONE_QUAY);
  world.set(x, y0 + 1, z, MAT.AIR);
  world.set(x, y0, z, MAT.RIVERBED);
  // 井架木梁
  for (let y = y0 + 2; y <= y0 + 5; y++) {
    world.set(x - 1, y, z, MAT.WOOD_CEDAR);
    world.set(x + 1, y, z, MAT.WOOD_CEDAR);
  }
  world.fillBox(x - 1, y0 + 5, z, x + 1, y0 + 5, z, MAT.WOOD_PINE);
}

function addCargoProp(microBatch, type, wx, wy, wz) {
  if (type === 'sacks') microBatch.addBuilder(createGrainSacks(), wx, wy, wz, 0);
  else if (type === 'crate') microBatch.addBuilder(createCargoCrate(), wx, wy, wz, 0);
  else if (type === 'barrel') microBatch.addBuilder(createWoodBarrel(), wx, wy, wz, 0);
  else if (type === 'pottery') microBatch.addBuilder(createPotteryDisplay(0), wx, wy, wz, 0);
}

/* ==================== 微体素生活与市井道具模型 ==================== */

function createFishTub() {
  const b = new MicroVoxelBuilder(0.5);
  // 圆形感木盆（3x3 切角）
  b.box(-2, 0, -1, 2, 1, 1, 0x8a5e39);
  b.box(-1, 0, -2, 1, 1, 2, 0x8a5e39);
  b.box(-1, 1, -1, 1, 1, 1, 0x487a7e); // 盆内清水
  // 银青色鲜河鱼
  b.box(-1, 2, 0, 1, 2, 0, 0x9cb3bd);
  b.set(1, 2, 0, 0x627882);
  b.box(0, 2, -1, 0, 2, 1, 0xb2c8d1);
  return b;
}

function createHangingFish() {
  const b = new MicroVoxelBuilder(0.5);
  b.set(0, 3, 0, 0xcab072);
  b.box(0, 0, 0, 0, 2, 0, 0xa89b84); // 咸鱼干
  b.set(0, 0, 1, 0x8f826c);
  return b;
}

function createTeaTableSet() {
  const b = new MicroVoxelBuilder(0.5);
  // 方木桌
  b.box(-2, 2, -2, 2, 2, 2, 0x9c6e42);
  b.box(-2, 0, -2, -2, 1, -2, 0x6d4728);
  b.box( 2, 0, -2,  2, 1, -2, 0x6d4728);
  b.box(-2, 0,  2, -2, 1,  2, 0x6d4728);
  b.box( 2, 0,  2,  2, 1,  2, 0x6d4728);
  // 桌上茶壶与青瓷茶杯
  b.box(0, 3, 0, 0, 4, 0, 0x8a552e);
  b.set(-1, 3, 1, 0x9cc0b3);
  b.set(1, 3, -1, 0x9cc0b3);
  b.set(1, 3, 1, 0xe8e0cf);
  // 四周四条长木凳
  b.box(-4, 0, -1, -4, 1, 1, 0x855934);
  b.box( 4, 0, -1,  4, 1, 1, 0x855934);
  b.box(-1, 0, -4,  1, 1, -4, 0x855934);
  b.box(-1, 0,  4,  1, 1,  4, 0x855934);
  return b;
}

function createGrainSacks() {
  const b = new MicroVoxelBuilder(0.5);
  // 堆叠鼓胀麻布粮袋
  b.box(-2, 0, -1, 1, 1, 1, 0xd4be8b);
  b.box(-1, 0, 2, 2, 1, 3, 0xc9b07a);
  b.box(-1, 2, 0, 1, 3, 2, 0xdcc796);
  b.set(0, 3, 0, 0x947348); // 扎袋麻绳
  return b;
}

function createCargoCrate() {
  const b = new MicroVoxelBuilder(0.5);
  b.box(-1, 0, -1, 2, 2, 2, 0xb08452);
  // 木箱暗色边框
  for (let i = -1; i <= 2; i++) {
    b.set(i, 0, -1, 0x734d2c);
    b.set(i, 2, -1, 0x734d2c);
    b.set(i, 0, 2, 0x734d2c);
    b.set(i, 2, 2, 0x734d2c);
  }
  return b;
}

function createWoodBarrel() {
  const b = new MicroVoxelBuilder(0.5);
  b.box(-1, 0, -1, 1, 3, 1, 0x8c5d36);
  // 铁箍/竹箍环
  b.box(-1, 1, -1, 1, 1, 1, 0x52463c);
  b.box(-1, 3, -1, 1, 3, 1, 0x52463c);
  b.set(0, 3, 0, 0x9e6e44);
  return b;
}

function createHandcart() {
  const b = new MicroVoxelBuilder(0.5);
  // 宋式木轮手推货车（车厢 + 双推把 + 辐条木轮 + 满载货袋）
  b.box(-2, 2, -2, 3, 2, 2, 0x8f6239); // 车板
  b.box(-2, 3, -2, 3, 3, -2, 0x734b28); // 侧栏
  b.box(-2, 3,  2, 3, 3,  2, 0x734b28);
  b.box(3, 2, -2, 6, 2, -2, 0x734b28); // 推车扶把
  b.box(3, 2,  2, 6, 2,  2, 0x734b28);
  // 两侧木轮
  for (const wz of [-3, 3]) {
    b.box(-1, 0, wz, 1, 2, wz, 0x593a22);
    b.set(0, 1, wz, 0xb0895a); // 车轴心
  }
  // 支脚
  b.box(3, 0, -2, 3, 1, -2, 0x593a22);
  b.box(3, 0,  2, 3, 1,  2, 0x593a22);
  // 车上满载麻袋与陶坛
  b.box(-1, 3, -1, 2, 4, 1, 0xd4be8b);
  b.box(-2, 3, -1, -1, 4, 0, 0x7d4c2c);
  return b;
}
