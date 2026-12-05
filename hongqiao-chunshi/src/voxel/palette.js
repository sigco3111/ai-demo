import * as THREE from 'three';

/**
 * 宋代矿物颜料风体素色板（灵感源于《清明上河图》设色与春日市井暖调）
 * 每个材质包含 hex 颜色、确定性微色差抖动幅度 jitter，以及可选自发光标记
 */
export const MAT = {
  AIR: 0,

  // 底座与地形
  PLINTH_DARK: 1,
  PLINTH_TRIM: 2,
  SOIL_DEEP: 3,
  SOIL_WARM: 4,
  RIVERBED: 5,
  RIVERBED_SILT: 6,
  ROAD_EARTH: 7,
  ROAD_COBBLE: 8,
  ROAD_FLAGSTONE: 9,
  GRASS_SPRING: 10,
  GRASS_LUSH: 11,
  MOSS: 12,

  // 石材与码头驳岸
  STONE_QUAY: 13,
  STONE_DARK: 14,
  STONE_LIGHT: 15,
  STONE_WET: 16,

  // 木构（虹桥、建筑梁柱、桥面、船体）
  WOOD_DARK: 17,       // 深胡桃/老杉木（主拱肋、大梁、支柱）
  WOOD_CEDAR: 18,      // 暖红杉（次拱肋、门窗框架）
  WOOD_PINE: 19,       // 蜜色松木（穿梁、桥面横梁、屋檐椽子）
  WOOD_PLANK: 20,      // 沧桑旧木板（桥面铺板、码头跳板）
  WOOD_PALE: 21,       // 浅黄原木（望柱莲头、货架、桌凳）
  WOOD_BARK: 22,       // 树干老皮
  LACQUER_RED: 23,     // 宋式丹漆护栏（偏旧朱砂，不刺眼）
  LACQUER_DARK: 24,    // 暗朱门楣与匾额边

  // 墙体与灰瓦
  WALL_PLASTER: 25,    // 米白粉墙
  WALL_WARM: 26,       // 暖米土墙
  WALL_BRICK: 27,      // 青灰墙裙砖
  TILE_DARK: 28,       // 深青灰瓦
  TILE_MID: 29,        // 经典宋瓦灰
  TILE_LIGHT: 30,      // 受光青瓦/瓦脊
  TILE_RIDGE: 31,      // 灰白屋脊正脊
  WINDOW_PAPER: 32,    // 窗棂暖纸

  // 布篷、幌子、旗幡
  CLOTH_CREAM: 33,     // 本白粗麻布篷
  CLOTH_INDIGO: 34,    // 靛青蓝布幌/篷
  CLOTH_CRIMSON: 35,   // 赭红酒旗/布幔
  CLOTH_OCHRE: 36,     // 姜黄布篷/货布
  CLOTH_JADE: 37,      // 石青/豆绿绸缎
  CLOTH_PLUM: 38,      // 绛紫布匹

  // 货物、竹编、陶瓷与农产
  BAMBOO_LIGHT: 39,    // 浅青竹/竹筐
  BAMBOO_WARM: 40,     // 干黄竹编/竹篷
  STRAW: 41,           // 稻草/麻袋
  CERAMIC_CELADON: 42, // 宋青瓷
  CERAMIC_BROWN: 43,   // 酱釉陶坛
  FRUIT_ORANGE: 44,    // 柑橘/柿子
  FRUIT_RED: 45,       // 山楂/红枣/石榴
  MELON_GREEN: 46,     // 青瓜/蔬菜
  FISH_SILVER: 47,     // 鲜鱼银青

  // 春日植被
  WILLOW_DARK: 48,
  WILLOW_MID: 49,
  WILLOW_LIGHT: 50,
  PEACH_DEEP: 51,
  PEACH_LIGHT: 52,
  PEACH_WHITE: 53,
  BAMBOO_LEAF: 54,

  // 发光体（灯笼、室内微暖灯火）
  LANTERN_GLOW: 55,
  WINDOW_WARM_GLOW: 56,
};

export const PALETTE = {
  [MAT.PLINTH_DARK]:    { hex: 0x3a2c22, jitter: 0.015 },
  [MAT.PLINTH_TRIM]:    { hex: 0x564132, jitter: 0.015 },
  [MAT.SOIL_DEEP]:      { hex: 0x6b533e, jitter: 0.035 },
  [MAT.SOIL_WARM]:      { hex: 0x8f7456, jitter: 0.035 },
  [MAT.RIVERBED]:       { hex: 0x3b5856, jitter: 0.04  },
  [MAT.RIVERBED_SILT]:  { hex: 0x56695d, jitter: 0.04  },
  [MAT.ROAD_EARTH]:     { hex: 0xc2ab87, jitter: 0.038 },
  [MAT.ROAD_COBBLE]:    { hex: 0x9b9284, jitter: 0.045 },
  [MAT.ROAD_FLAGSTONE]: { hex: 0xb1a693, jitter: 0.035 },
  [MAT.GRASS_SPRING]:   { hex: 0x89a359, jitter: 0.045 },
  [MAT.GRASS_LUSH]:     { hex: 0x718d49, jitter: 0.045 },
  [MAT.MOSS]:           { hex: 0x5f7546, jitter: 0.04  },

  [MAT.STONE_QUAY]:     { hex: 0x8a877e, jitter: 0.045 },
  [MAT.STONE_DARK]:     { hex: 0x676661, jitter: 0.04  },
  [MAT.STONE_LIGHT]:    { hex: 0xa6a194, jitter: 0.035 },
  [MAT.STONE_WET]:      { hex: 0x555c58, jitter: 0.04  },

  [MAT.WOOD_DARK]:      { hex: 0x5d3d26, jitter: 0.035 },
  [MAT.WOOD_CEDAR]:     { hex: 0x835533, jitter: 0.038 },
  [MAT.WOOD_PINE]:      { hex: 0xa7774a, jitter: 0.038 },
  [MAT.WOOD_PLANK]:     { hex: 0xb58d60, jitter: 0.045 },
  [MAT.WOOD_PALE]:      { hex: 0xd0b084, jitter: 0.03  },
  [MAT.WOOD_BARK]:      { hex: 0x4f3b2b, jitter: 0.04  },
  [MAT.LACQUER_RED]:    { hex: 0xa64130, jitter: 0.025 },
  [MAT.LACQUER_DARK]:   { hex: 0x732c22, jitter: 0.025 },

  [MAT.WALL_PLASTER]:   { hex: 0xe6decb, jitter: 0.02  },
  [MAT.WALL_WARM]:      { hex: 0xd8cbb2, jitter: 0.028 },
  [MAT.WALL_BRICK]:     { hex: 0x6f7173, jitter: 0.035 },
  [MAT.TILE_DARK]:      { hex: 0x4b5158, jitter: 0.03  },
  [MAT.TILE_MID]:       { hex: 0x5e666f, jitter: 0.035 },
  [MAT.TILE_LIGHT]:     { hex: 0x747d86, jitter: 0.03  },
  [MAT.TILE_RIDGE]:     { hex: 0x8a9196, jitter: 0.02  },
  [MAT.WINDOW_PAPER]:   { hex: 0xf0e5c8, jitter: 0.015 },

  [MAT.CLOTH_CREAM]:    { hex: 0xe8ddc2, jitter: 0.025 },
  [MAT.CLOTH_INDIGO]:   { hex: 0x3b5978, jitter: 0.028 },
  [MAT.CLOTH_CRIMSON]:  { hex: 0xb54434, jitter: 0.028 },
  [MAT.CLOTH_OCHRE]:    { hex: 0xc99344, jitter: 0.028 },
  [MAT.CLOTH_JADE]:     { hex: 0x578578, jitter: 0.028 },
  [MAT.CLOTH_PLUM]:     { hex: 0x7d4c5c, jitter: 0.025 },

  [MAT.BAMBOO_LIGHT]:   { hex: 0xb8ab72, jitter: 0.035 },
  [MAT.BAMBOO_WARM]:    { hex: 0xc7a362, jitter: 0.035 },
  [MAT.STRAW]:          { hex: 0xd1b984, jitter: 0.038 },
  [MAT.CERAMIC_CELADON]:{ hex: 0x8eb3a7, jitter: 0.025 },
  [MAT.CERAMIC_BROWN]:  { hex: 0x7d4c2c, jitter: 0.03  },
  [MAT.FRUIT_ORANGE]:   { hex: 0xdf7b2e, jitter: 0.04  },
  [MAT.FRUIT_RED]:      { hex: 0xc43b31, jitter: 0.035 },
  [MAT.MELON_GREEN]:    { hex: 0x5c8f46, jitter: 0.04  },
  [MAT.FISH_SILVER]:    { hex: 0x8ea3ad, jitter: 0.035 },

  [MAT.WILLOW_DARK]:    { hex: 0x6f9142, jitter: 0.045 },
  [MAT.WILLOW_MID]:     { hex: 0x89ad50, jitter: 0.045 },
  [MAT.WILLOW_LIGHT]:   { hex: 0xa7c565, jitter: 0.045 },
  [MAT.PEACH_DEEP]:     { hex: 0xd98b9b, jitter: 0.04  },
  [MAT.PEACH_LIGHT]:    { hex: 0xedb3be, jitter: 0.04  },
  [MAT.PEACH_WHITE]:    { hex: 0xf7dde0, jitter: 0.03  },
  [MAT.BAMBOO_LEAF]:    { hex: 0x5c8044, jitter: 0.04  },

  [MAT.LANTERN_GLOW]:    { hex: 0xffc66d, jitter: 0.01, emissive: true },
  [MAT.WINDOW_WARM_GLOW]:{ hex: 0xf5d69b, jitter: 0.01, emissive: true },
};

// 预先计算线性空间 RGB 查找表（大幅加快网格化速度）
const _tmpColor = new THREE.Color();
export const LINEAR_RGB = new Float32Array(128 * 3);
export const JITTER_LUT = new Float32Array(128);
export const EMISSIVE_LUT = new Uint8Array(128);

for (const [key, entry] of Object.entries(PALETTE)) {
  const id = Number(key);
  _tmpColor.setHex(entry.hex);
  LINEAR_RGB[id * 3 + 0] = _tmpColor.r;
  LINEAR_RGB[id * 3 + 1] = _tmpColor.g;
  LINEAR_RGB[id * 3 + 2] = _tmpColor.b;
  JITTER_LUT[id] = entry.jitter || 0;
  EMISSIVE_LUT[id] = entry.emissive ? 1 : 0;
}

/** 确定性三维空间哈希，返回 [-1, +1] */
export function voxelHash(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return ((h & 0xffff) / 32767.5) - 1.0;
}
