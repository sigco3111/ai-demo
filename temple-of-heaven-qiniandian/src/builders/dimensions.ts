/**
 * Single source of truth for Hall of Prayer for Good Harvests (北京天坛祈年殿)
 * architectural dimensions and radial/vertical alignment.
 * Units are roughly meters (scaled cleanly so total height ≈ 32 units).
 * +Z faces South (primary imperial facade, main dragon ramp, and "祈年殿" plaque).
 */

export const DIMENSIONS = {
  // Three-tier Hanbaiyu white marble terrace (三层汉白玉祈谷台基)
  terrace: {
    tiers: [
      {
        index: 0,
        yBottom: 0.0,
        height: 1.65,
        radius: 26.5,
        balustradeRadius: 26.0,
        balustradeHeight: 1.12,
        postCount: 68,
        spoutCount: 36,
        explodeY: 0.0,
        balustradeExplodeY: 0.9,
        balustradeExplodeR: 2.9,
      },
      {
        index: 1,
        yBottom: 1.65,
        height: 1.65,
        radius: 22.3,
        balustradeRadius: 21.8,
        balustradeHeight: 1.12,
        postCount: 56,
        spoutCount: 32,
        explodeY: 1.35,
        balustradeExplodeY: 2.25,
        balustradeExplodeR: 2.7,
      },
      {
        index: 2,
        yBottom: 3.3,
        height: 1.65,
        radius: 18.1,
        balustradeRadius: 17.6,
        balustradeHeight: 1.12,
        postCount: 44,
        spoutCount: 28,
        explodeY: 2.7,
        balustradeExplodeY: 3.6,
        balustradeExplodeR: 2.5,
      },
    ],
    topY: 4.95,
    stairRun: 3.05,
    southStairWidth: 6.8,
    cardinalStairWidth: 4.5,
    stepsPerTier: 9,
  },

  // Hall plinth & 28 timber columns (殿基台明与二十八柱)
  hall: {
    plinthHeight: 0.42,
    plinthRadius: 12.15,
    floorY: 5.37,

    // 12 outer eaves columns (檐柱), 12 middle gold columns (金柱), 4 inner dragon-well columns (龙井柱)
    eaveColumnRadius: 10.6,
    eaveColumnShaftR: 0.33,
    eaveColumnTopY: 11.15,

    goldColumnRadius: 7.45,
    goldColumnShaftR: 0.37,
    goldColumnTopY: 16.55,

    dragonColumnRadius: 3.85,
    dragonColumnShaftR: 0.47,
    dragonColumnTopY: 22.1,

    // Lower circular hall walls & doors/windows
    lowerWallRadius: 10.58,
    lowerWallTopY: 10.9,
    lowerArchitraveBottomY: 10.9,
    lowerArchitraveTopY: 11.78,

    // Middle drum wall & polychrome frieze
    midWallRadius: 8.38,
    midWallBottomY: 14.5,
    midWallTopY: 16.38,
    midArchitraveBottomY: 16.38,
    midArchitraveTopY: 17.18,

    // Upper drum wall, plaque & polychrome frieze
    upperWallRadius: 6.12,
    upperWallBottomY: 19.75,
    upperWallTopY: 21.55,
    upperArchitraveBottomY: 21.55,
    upperArchitraveTopY: 22.3,
  },

  // Three-tier Dougong bracket rings (三层斗拱)
  dougong: {
    lower: {
      baseY: 11.78,
      height: 0.78,
      innerRadius: 10.68,
      outerRadius: 11.72,
      count: 36,
      explodeY: 6.7,
      explodeR: 1.45,
    },
    middle: {
      baseY: 17.18,
      height: 0.72,
      innerRadius: 8.46,
      outerRadius: 9.42,
      count: 32,
      explodeY: 11.0,
      explodeR: 1.25,
    },
    upper: {
      baseY: 22.3,
      height: 0.68,
      innerRadius: 6.2,
      outerRadius: 7.05,
      count: 24,
      explodeY: 15.1,
      explodeR: 1.05,
    },
  },

  // Three-tier curved blue glazed roofs + gilded finial (三层琉璃瓦顶与鎏金宝顶)
  roofs: {
    lower: {
      innerRadius: 8.42,
      innerY: 15.05,
      outerRadius: 14.4,
      eaveY: 12.24,
      eaveDipY: 12.06,
      curveSag: 0.78,
      ribCount: 108,
      ridgeCount: 12,
      rafterCount: 72,
      rafterInnerR: 10.75,
      rafterInnerY: 12.52,
      explodeY: 8.05,
    },
    middle: {
      innerRadius: 6.18,
      innerY: 20.22,
      outerRadius: 11.55,
      eaveY: 17.62,
      eaveDipY: 17.44,
      curveSag: 0.74,
      ribCount: 96,
      ridgeCount: 12,
      rafterCount: 60,
      rafterInnerR: 8.5,
      rafterInnerY: 17.92,
      explodeY: 12.35,
    },
    upper: {
      innerRadius: 0.62,
      innerY: 28.55,
      outerRadius: 8.78,
      eaveY: 22.72,
      eaveDipY: 22.52,
      curveSag: 1.12,
      ribCount: 72,
      ridgeCount: 12,
      rafterCount: 48,
      rafterInnerR: 6.25,
      rafterInnerY: 22.96,
      explodeY: 16.5,
    },
    finial: {
      baseY: 28.42,
      height: 3.55,
      maxRadius: 1.15,
      explodeY: 19.3,
    },
  },
} as const;

export const CARDINAL_ANGLES = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5] as const;

export const CAMERA_PRESETS = {
  assembled: {
    position: [32, 22, 54] as [number, number, number],
    target: [0, 14.2, 0] as [number, number, number],
  },
  exploded: {
    position: [48, 32, 78] as [number, number, number],
    target: [0, 23.0, 0] as [number, number, number],
  },
};
