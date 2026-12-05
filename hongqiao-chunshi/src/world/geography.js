/**
 * 全场景空间几何单一真相源 (Single Source of Truth)
 * 地形、河道、驳岸、码头、虹桥、船只航道与行人足底高度全部共用此处函数，
 * 确保零悬空、零穿模、码头台阶与搬运路线精确对应。
 */

export const WORLD = {
  MIN_X: -100,
  MAX_X: 100,
  MIN_Z: -84,
  MAX_Z: 84,
  GROUND_Y: 13,   // 街市路面顶面高度（填充体素至 y=12，顶面在 13.0）
  QUAY_Y: 9,      // 码头平台顶面高度（填充体素至 y=8，顶面在 9.0）
  WATER_Y: 6.2,   // 汴河水面高度
  BRIDGE_HALF_SPAN: 37,  // 桥面坡道延伸至 |x|=37 与两岸街市无缝衔接
  BRIDGE_HALF_W: 10,     // 桥面 z 范围 [-10, +10]（总宽 21 体素）
  BRIDGE_CROWN_Y: 24.0,  // 桥面拱顶表面高度（水面 6.2 -> 拱底约 20.5 -> 净空 ~14.3 体素）
};

/**
 * 汴河中心线 X(z)：桥下（|z|<=18）平直通航，上下游呈自然曲岸
 */
export function riverCenterX(z) {
  if (Math.abs(z) <= 16) return 0;
  const s = Math.sign(z);
  const d = (Math.abs(z) - 16) / 68; // 0..1
  // 平滑 S 形弯道：上游(-Z)微偏西(-X)，下游(+Z)微偏东(+X)
  const smooth = d * d * (3 - 2 * d);
  return s * smooth * 9.5;
}

/**
 * 汴河半宽 halfW(z)：桥下收缩为 25.5（水面宽 51），码头与弯道段略微放宽
 */
export function riverHalfWidth(z) {
  let w = 25.5;
  // 上游西北岸微拓宽出码头港湾
  if (z < -18) {
    const t = Math.min(1, (-z - 18) / 30);
    w += Math.sin(t * Math.PI) * 3.5 + t * 2.2;
  }
  // 下游东南岸微拓宽出大码头港湾
  if (z > 18) {
    const t = Math.min(1, (z - 18) / 34);
    w += Math.sin(t * Math.PI) * 4.0 + t * 2.5;
  }
  return w;
}

/** 给定 z 坐标，返回西岸线 X 与东岸线 X */
export function riverBanks(z) {
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  return {
    west: cx - hw,
    east: cx + hw,
    center: cx,
    halfW: hw,
  };
}

/** 判断点 (x, z) 是否在河道水域内 */
export function isWater(x, z, margin = 0) {
  const { west, east } = riverBanks(z);
  return x > west + margin && x < east - margin;
}

/**
 * 虹桥桥面表面高度 Y(x)
 * 在 |x| >= 37 时精确等于 GROUND_Y (13.0)，在 x = 0 时平滑隆起至 BRIDGE_CROWN_Y (24.0)
 */
export function bridgeDeckSurfaceY(x) {
  const ax = Math.abs(x);
  if (ax >= WORLD.BRIDGE_HALF_SPAN) return WORLD.GROUND_Y;
  const u = ax / WORLD.BRIDGE_HALF_SPAN; // 0 (中) .. 1 (端)
  // 余弦拱形，两端缓坡接街市，中段圆润饱满如长虹卧波
  const rise = 0.5 * (1 + Math.cos(Math.PI * u));
  const shaped = Math.pow(rise, 0.82);
  return WORLD.GROUND_Y + (WORLD.BRIDGE_CROWN_Y - WORLD.GROUND_Y) * shaped;
}

/** 虹桥桥面铺板顶层体素整数 Y（其顶面位于 voxelY + 1） */
export function bridgeDeckVoxelY(x) {
  return Math.round(bridgeDeckSurfaceY(x)) - 1;
}

/** 虹桥拱肋下缘高度（用于校验船只安全净空） */
export function bridgeArchUndersideY(x) {
  const ax = Math.abs(x);
  if (ax > 27) return 10;
  const u = ax / 27;
  // 拱底在跨中 x=0 为 20.5，向桥台 x=±27 落至 11.5
  return 11.5 + 9.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.92));
}

/**
 * 两个主要码头的空间定义（供地形、靠泊船只、脚夫路线共用）
 */
export const WHARVES = {
  // 东南大货运码头：石台突出于东岸下游，与东南漕运栈直接连通
  SE: {
    zMin: 26,
    zMax: 56,
    platformXMin: 28,
    platformXMax: 39,
    stairsXMin: 39,
    stairsXMax: 44,
    stairsZMin: 34,
    stairsZMax: 44,
  },
  // 西北鱼市货运码头：石台位于西岸上游，紧邻鱼行与粮栈
  NW: {
    zMin: -54,
    zMax: -28,
    platformXMin: -37,
    platformXMax: -27,
    stairsXMin: -42,
    stairsXMax: -37,
    stairsZMin: -46,
    stairsZMax: -36,
  },
  // 西南临水小渡口石阶（茶肆南侧小码头）
  SW: {
    zMin: 48,
    zMax: 62,
    platformXMin: -28,
    platformXMax: -21,
    stairsXMin: -33,
    stairsXMax: -28,
    stairsZMin: 52,
    stairsZMax: 58,
  },
};

/**
 * 任意可行走位置 (x, z) 的精确足底支撑高度
 */
export function getWalkSurfaceY(x, z) {
  // 1. 虹桥桥面区域
  if (Math.abs(x) <= WORLD.BRIDGE_HALF_SPAN && Math.abs(z) <= WORLD.BRIDGE_HALF_W + 0.5) {
    return bridgeDeckSurfaceY(x);
  }
  // 2. 东南大码头与石阶
  const se = WHARVES.SE;
  if (z >= se.zMin && z <= se.zMax) {
    if (x >= se.platformXMin && x <= se.platformXMax) return WORLD.QUAY_Y;
    if (x > se.stairsXMin && x <= se.stairsXMax && z >= se.stairsZMin && z <= se.stairsZMax) {
      const t = (x - se.stairsXMin) / (se.stairsXMax - se.stairsXMin);
      return WORLD.QUAY_Y + t * (WORLD.GROUND_Y - WORLD.QUAY_Y);
    }
  }
  // 3. 西北鱼市码头与石阶
  const nw = WHARVES.NW;
  if (z >= nw.zMin && z <= nw.zMax) {
    if (x >= nw.platformXMin && x <= nw.platformXMax) return WORLD.QUAY_Y;
    if (x >= nw.stairsXMin && x < nw.stairsXMax && z >= nw.stairsZMin && z <= nw.stairsZMax) {
      const t = (nw.stairsXMax - x) / (nw.stairsXMax - nw.stairsXMin);
      return WORLD.QUAY_Y + t * (WORLD.GROUND_Y - WORLD.QUAY_Y);
    }
  }
  // 4. 默认两岸街市地面
  return WORLD.GROUND_Y;
}
