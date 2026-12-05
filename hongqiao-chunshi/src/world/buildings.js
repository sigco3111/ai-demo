import { MAT } from '../voxel/palette.js';
import { WORLD } from './geography.js';

/**
 * 构建两岸 13 座高低错落、功能与朝向各异的宋代市井建筑：
 * 酒楼、临水茶肆、鱼行水产棚、粮行院落、绸庄、陶肆、药铺杂货行、临水凉亭、木作车行、漕运栈、街市商铺与民居院落
 */
export function buildBankBuildings(world, swayNodes) {
  const y0 = WORLD.GROUND_Y;

  // =========================================================================
  // 西岸街市（7 座建筑：商业酒楼 + 临水茶肆 + 鱼行 + 粮栈 + 绸庄 + 陶肆 + 民居院）
  // =========================================================================

  // W1: 孙记大酒楼（西北桥头标志性两层木构角楼酒肆，面向桥头广场）
  buildSongHouse(world, swayNodes, {
    x0: -61, z0: -36, x1: -42, z1: -17, y0,
    stories: 2,
    ridgeAxis: 'x',
    frontDir: '+z',
    balconyDirs: ['+z', '+x'],
    shopOpen: true,
    awningColor: MAT.CLOTH_CRIMSON,
    bannerColor: 0xb54434,
    bannerHeight: 4.5,
    lanterns: true,
    hipGable: true,
    warmWindows: true,
  });

  // W2: 汴河鱼行水产大棚（面向东侧西北鱼市码头与台阶，开放式木柱鱼市）
  buildOpenMarketShed(world, swayNodes, {
    x0: -60, z0: -52, x1: -44, z1: -40, y0,
    openDir: '+x',
    bannerColor: 0x3b5978,
  });

  // W3: 永丰粮行杂货栈（L 型两进院落货栈：临主街两层主楼 + 北侧单层仓房）
  buildSongHouse(world, swayNodes, {
    x0: -94, z0: -28, x1: -70, z1: -10, y0,
    stories: 2,
    ridgeAxis: 'x',
    frontDir: '+z',
    shopOpen: true,
    awningColor: MAT.CLOTH_CREAM,
    bannerColor: 0xc99344,
    lanterns: true,
  });
  buildSongHouse(world, swayNodes, {
    x0: -94, z0: -47, x1: -79, z1: -29, y0,
    stories: 1,
    ridgeAxis: 'z',
    frontDir: '+x',
    wallMat: MAT.WALL_WARM,
  });
  // 粮栈院墙
  buildCourtyardWall(world, -79, -47, -70, -47, y0, true);
  buildCourtyardWall(world, -70, -47, -70, -29, y0, false);

  // W4: 杏花民居院落（深处安静单层青瓦民居 + 围墙木门 + 院内桃花）
  buildSongHouse(world, swayNodes, {
    x0: -94, z0: -80, x1: -66, z1: -68, y0,
    stories: 1,
    ridgeAxis: 'x',
    frontDir: '+z',
    wallMat: MAT.WALL_PLASTER,
  });
  buildCourtyardWall(world, -94, -67, -94, -56, y0, false);
  buildCourtyardWall(world, -66, -67, -66, -56, y0, false);
  buildCourtyardWall(world, -94, -56, -66, -56, y0, true); // 南墙设院门通向横巷

  // W5: 听涛茶肆（两层临水吊脚挑台茶楼！东侧木桩深入汴河水岸，可凭栏看虹桥过船）
  buildWatersideTeahouse(world, swayNodes, {
    x0: -49, z0: 20, x1: -27, z1: 40, y0,
  });

  // W6: 锦绣绸庄（临西主街错落两跨商铺：东段两层主楼 + 西段单层铺面，后接染坊晾布院）
  buildSongHouse(world, swayNodes, {
    x0: -76, z0: 10, x1: -60, z1: 28, y0,
    stories: 2,
    ridgeAxis: 'x',
    frontDir: '-z',
    balconyDirs: ['-z'],
    shopOpen: true,
    awningColor: MAT.CLOTH_INDIGO,
    bannerColor: 0x3b5978,
    lanterns: true,
    hipGable: true,
  });
  buildSongHouse(world, swayNodes, {
    x0: -92, z0: 11, x1: -77, z1: 27, y0,
    stories: 1,
    ridgeAxis: 'x',
    frontDir: '-z',
    shopOpen: true,
    awningColor: MAT.CLOTH_JADE,
  });
  // 绸庄后院低矮青砖围墙
  buildCourtyardWall(world, -92, 28, -92, 49, y0, false);
  buildCourtyardWall(world, -92, 49, -60, 49, y0, true);
  buildCourtyardWall(world, -60, 28, -60, 49, y0, false);

  // W7: 陶肆与百草堂（西南街坊商铺，灰瓦双脊，门口陈列青瓷陶坛）
  buildSongHouse(world, swayNodes, {
    x0: -92, z0: 55, x1: -61, z1: 73, y0,
    stories: 1,
    ridgeAxis: 'x',
    frontDir: '+x',
    shopOpen: true,
    awningColor: MAT.CLOTH_OCHRE,
    bannerColor: 0x7d4c5c,
    wallMat: MAT.WALL_WARM,
  });

  // =========================================================================
  // 东岸街市（6 大组团：药铺商行 + 临水凉亭 + 木作车行 + 漕运大栈 + 炊饼商街 + 民居组团）
  // =========================================================================

  // E1: 仁和药铺（东北桥头两层临街木构商铺）
  buildSongHouse(world, swayNodes, {
    x0: 38, z0: -32, x1: 54, z1: -16, y0,
    stories: 2,
    ridgeAxis: 'z',
    frontDir: '+z',
    balconyDirs: ['+z'],
    shopOpen: true,
    awningColor: MAT.CLOTH_INDIGO,
    bannerColor: 0x578578,
    lanterns: true,
  });

  // E1b: 东街南北杂货行（沿东主街错落两栋连续铺面）
  buildSongHouse(world, swayNodes, {
    x0: 64, z0: -22, x1: 80, z1: -10, y0,
    stories: 2,
    ridgeAxis: 'x',
    frontDir: '+z',
    shopOpen: true,
    awningColor: MAT.CLOTH_OCHRE,
    bannerColor: 0xc99344,
    lanterns: true,
  });
  buildSongHouse(world, swayNodes, {
    x0: 81, z0: -21, x1: 95, z1: -10, y0,
    stories: 1,
    ridgeAxis: 'x',
    frontDir: '+z',
    shopOpen: true,
    awningColor: MAT.CLOTH_CREAM,
  });

  // E2: 临水赏景凉亭（东北柳岸宋式攒尖顶红柱凉亭，面向汴河上游）
  buildWatersidePavilion(world, 29, -60, 41, -48, y0);

  // E3: 木作车行院（东岸北侧工匠坊 + 围院堆木场）
  buildSongHouse(world, swayNodes, {
    x0: 65, z0: -74, x1: 87, z1: -58, y0,
    stories: 1,
    ridgeAxis: 'x',
    frontDir: '+z',
    wallMat: MAT.WALL_WARM,
  });
  buildSongHouse(world, swayNodes, {
    x0: 80, z0: -57, x1: 91, z1: -41, y0,
    stories: 1,
    ridgeAxis: 'z',
    frontDir: '-x',
    wallMat: MAT.WALL_WARM,
  });
  buildCourtyardWall(world, 65, -57, 65, -39, y0, true);
  buildCourtyardWall(world, 65, -39, 91, -39, y0, true);

  // E4: 汴河漕运大栈（紧邻东南大货运码头的两层大型货栈兼茶歇廊，大货门直通码头石阶！）
  buildSongHouse(world, swayNodes, {
    x0: 48, z0: 16, x1: 69, z1: 42, y0,
    stories: 2,
    ridgeAxis: 'z',
    frontDir: '-x',
    balconyDirs: ['-x', '-z'],
    shopOpen: true,
    awningColor: MAT.CLOTH_CREAM,
    bannerColor: 0xb54434,
    bannerHeight: 4.5,
    lanterns: true,
    hipGable: true,
    warmWindows: true,
  });

  // E5: 东街炊饼茶食商铺（东主街南侧两段转角市肆）
  buildSongHouse(world, swayNodes, {
    x0: 78, z0: 10, x1: 95, z1: 25, y0,
    stories: 2,
    ridgeAxis: 'x',
    frontDir: '-z',
    shopOpen: true,
    awningColor: MAT.CLOTH_CRIMSON,
    bannerColor: 0xc99344,
    lanterns: true,
  });
  buildSongHouse(world, swayNodes, {
    x0: 78, z0: 26, x1: 94, z1: 41, y0,
    stories: 1,
    ridgeAxis: 'z',
    frontDir: '-x',
    shopOpen: true,
    awningColor: MAT.CLOTH_INDIGO,
  });

  // E6: 东岸民居组团（高矮错落的宋式合院民居，围合桃花庭院）
  buildSongHouse(world, swayNodes, {
    x0: 52, z0: 52, x1: 75, z1: 65, y0,
    stories: 1,
    ridgeAxis: 'x',
    frontDir: '-z',
    wallMat: MAT.WALL_PLASTER,
  });
  buildSongHouse(world, swayNodes, {
    x0: 78, z0: 52, x1: 94, z1: 63, y0,
    stories: 2,
    ridgeAxis: 'x',
    frontDir: '-z',
    wallMat: MAT.WALL_PLASTER,
    warmWindows: true,
  });
  // 南侧合院围墙
  buildCourtyardWall(world, 52, 66, 52, 77, y0, false);
  buildCourtyardWall(world, 52, 77, 94, 77, y0, false);
  buildCourtyardWall(world, 94, 64, 94, 77, y0, false);
}

/* =========================================================================
 * 通用宋代木构坡屋顶建筑生成器
 * ========================================================================= */
function buildSongHouse(world, swayNodes, cfg) {
  const {
    x0, z0, x1, z1, y0,
    stories = 1,
    ridgeAxis = 'x',
    frontDir = '+z',
    balconyDirs = [],
    shopOpen = false,
    awningColor = MAT.CLOTH_CREAM,
    bannerColor = null,
    bannerHeight = 3.2,
    lanterns = false,
    hipGable = false,
    warmWindows = false,
    wallMat = MAT.WALL_PLASTER,
  } = cfg;

  const floorH1 = 9;
  const floorH2 = 7;
  const wallTopY = y0 + floorH1 + (stories === 2 ? floorH2 : 0);

  // 1. 青石台基（抬高 1 格防潮）
  world.fillBox(x0 - 1, y0, z0 - 1, x1 + 1, y0, z1 + 1, MAT.STONE_QUAY);
  // 室内地坪
  world.fillBox(x0, y0, z0, x1, y0, z1, MAT.WOOD_PLANK);

  // 2. 四周墙体、青砖墙裙、穿斗木柱与窗棂
  const buildWallPlane = (yStart, yEnd, isSecondFloor) => {
    const winMat = warmWindows ? MAT.WINDOW_WARM_GLOW : MAT.WINDOW_PAPER;
    for (let y = yStart; y <= yEnd; y++) {
      const relY = y - yStart;
      for (let x = x0; x <= x1; x++) {
        for (let z = z0; z <= z1; z++) {
          const onX = (x === x0 || x === x1);
          const onZ = (z === z0 || z === z1);
          if (!onX && !onZ) continue;

          const isCorner = onX && onZ;
          const isPost = isCorner || (onZ && (x - x0) % 5 === 0) || (onX && (z - z0) % 5 === 0);
          const isFront =
            (frontDir === '+z' && z === z1) ||
            (frontDir === '-z' && z === z0) ||
            (frontDir === '+x' && x === x1) ||
            (frontDir === '-x' && x === x0);

          // 顶部横梁枋
          if (y === yEnd) {
            world.set(x, y, z, MAT.WOOD_DARK);
            continue;
          }
          // 角落与开间立柱
          if (isPost) {
            world.set(x, y, z, MAT.WOOD_DARK);
            continue;
          }

          // 一层临街开放商铺店面（敞开柜台与宽阔门洞）
          if (!isSecondFloor && isFront && shopOpen) {
            if (relY === 0 || relY === 1) {
              // 留出中央入口门洞，其余做低木柜台
              const centerDist = (frontDir === '+z' || frontDir === '-z')
                ? Math.abs(x - (x0 + x1) * 0.5)
                : Math.abs(z - (z0 + z1) * 0.5);
              if (centerDist > 2.2) {
                world.set(x, y, z, relY === 1 ? MAT.WOOD_PALE : MAT.WOOD_CEDAR);
              }
              continue;
            }
            if (relY >= 2 && relY <= 5) {
              // 商铺敞开立面，顶部挂木格花罩
              if (relY === 5) world.set(x, y, z, MAT.WOOD_CEDAR);
              continue;
            }
            world.set(x, y, z, MAT.WOOD_PINE);
            continue;
          }

          // 普通门洞（非商铺建筑正面中央开门）
          if (!isSecondFloor && isFront && !shopOpen) {
            const centerDist = (frontDir === '+z' || frontDir === '-z')
              ? Math.abs(x - (x0 + x1) * 0.5)
              : Math.abs(z - (z0 + z1) * 0.5);
            if (centerDist <= 1.8 && relY <= 5) {
              if (relY === 5) world.set(x, y, z, MAT.WOOD_DARK);
              else if (Math.abs(centerDist - 1.5) < 0.6) world.set(x, y, z, MAT.WOOD_CEDAR);
              continue;
            }
          }

          // 底部青砖墙裙
          if (!isSecondFloor && relY <= 1) {
            world.set(x, y, z, MAT.WALL_BRICK);
            continue;
          }

          // 宋式木格花窗（居中开窗）
          const winY = isSecondFloor ? (relY >= 2 && relY <= 4) : (relY >= 3 && relY <= 5);
          const spanPos = onZ ? (x - x0) % 5 : (z - z0) % 5;
          if (winY && spanPos >= 2 && spanPos <= 3) {
            const isFrame = relY === (isSecondFloor ? 2 : 3) || relY === (isSecondFloor ? 4 : 5);
            world.set(x, y, z, isFrame ? MAT.WOOD_CEDAR : winMat);
            continue;
          }

          // 粉墙或暖土墙
          world.set(x, y, z, isSecondFloor ? MAT.WALL_WARM : wallMat);
        }
      }
    }
  };

  buildWallPlane(y0 + 1, y0 + floorH1, false);

  // 两层建筑：加腰檐、二层木楼板与外挑木走廊栏杆
  if (stories === 2) {
    const midY = y0 + floorH1;
    // 二层木楼板
    world.fillBox(x0, midY, z0, x1, midY, z1, MAT.WOOD_DARK);
    buildWallPlane(midY + 1, wallTopY, true);

    // 腰檐（一二层之间的出挑青瓦小檐）
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      world.set(x, midY, z0 - 1, MAT.TILE_MID);
      world.set(x, midY, z1 + 1, MAT.TILE_MID);
    }
    for (let z = z0 - 1; z <= z1 + 1; z++) {
      world.set(x0 - 1, midY, z, MAT.TILE_MID);
      world.set(x1 + 1, midY, z, MAT.TILE_MID);
    }

    // 外挑二层观景木廊与红棕扶手栏杆
    for (const dir of balconyDirs) {
      buildBalcony(world, x0, z0, x1, z1, midY, dir, lanterns);
    }
  }

  // 3. 商铺临街挑檐布篷 + 牌匾 + 暖光纸灯笼 + 招幌旗幡
  if (shopOpen) {
    addShopFrontDetails(world, swayNodes, x0, z0, x1, z1, y0, frontDir, awningColor, bannerColor, bannerHeight, lanterns);
  }

  // 4. 宋式起翘飞檐青瓦坡屋顶
  buildSongRoof(world, x0, z0, x1, z1, wallTopY, ridgeAxis, hipGable);
}

/**
 * 宋式灰瓦坡屋顶（交替瓦垄质感、青灰正脊与吻兽、四角起翘飞檐、檐下松木椽头）
 */
function buildSongRoof(world, x0, z0, x1, z1, baseY, ridgeAxis = 'x', hipGable = false) {
  const overhang = 2;
  const rx0 = x0 - overhang;
  const rx1 = x1 + overhang;
  const rz0 = z0 - overhang;
  const rz1 = z1 + overhang;

  const spanX = rx1 - rx0;
  const spanZ = rz1 - rz0;
  const halfSlope = ridgeAxis === 'x' ? Math.floor(spanZ / 2) : Math.floor(spanX / 2);
  const roofSteps = Math.max(3, Math.min(8, Math.round(halfSlope * 0.68)));

  // 椽子托檐层（深木色，形成屋檐下立体层次）
  for (let x = rx0 + 1; x <= rx1 - 1; x++) {
    world.set(x, baseY, rz0 + 1, MAT.WOOD_PINE);
    world.set(x, baseY, rz1 - 1, MAT.WOOD_PINE);
  }
  for (let z = rz0 + 1; z <= rz1 - 1; z++) {
    world.set(rx0 + 1, baseY, z, MAT.WOOD_PINE);
    world.set(rx1 - 1, baseY, z, MAT.WOOD_PINE);
  }

  // 逐层向脊部收坡砌瓦
  for (let s = 0; s <= roofSteps; s++) {
    const ry = baseY + 1 + s;
    const t = s / Math.max(1, roofSteps);

    let ax = rx0, bx = rx1, az = rz0, bz = rz1;
    if (ridgeAxis === 'x') {
      const insetZ = Math.round(t * halfSlope);
      az = rz0 + insetZ;
      bz = rz1 - insetZ;
      if (hipGable && s >= 2) {
        const insetX = Math.min(3, s - 1);
        ax = rx0 + insetX;
        bx = rx1 - insetX;
      }
    } else {
      const insetX = Math.round(t * halfSlope);
      ax = rx0 + insetX;
      bx = rx1 - insetX;
      if (hipGable && s >= 2) {
        const insetZ = Math.min(3, s - 1);
        az = rz0 + insetZ;
        bz = rz1 - insetZ;
      }
    }

    if (ax > bx || az > bz) break;

    for (let x = ax; x <= bx; x++) {
      for (let z = az; z <= bz; z++) {
        const isEdge = x === ax || x === bx || z === az || z === bz;
        if (!isEdge && s < roofSteps) continue;

        // 瓦垄明暗交替：沿坡面方向每 2 格呈现清晰筒瓦/板瓦韵律
        const furrow = ridgeAxis === 'x' ? (Math.abs(x) % 2 === 0) : (Math.abs(z) % 2 === 0);
        let tileMat = furrow ? MAT.TILE_MID : MAT.TILE_DARK;
        if (s === roofSteps) tileMat = MAT.TILE_RIDGE;
        else if (s === 0) tileMat = MAT.TILE_DARK;

        // 四角飞檐微翘 (+1 Y)
        const isCorner = (x === rx0 || x === rx1) && (z === rz0 || z === rz1);
        const cornerLift = (s === 0 && isCorner) ? 1 : 0;
        world.set(x, ry + cornerLift, z, cornerLift ? MAT.TILE_LIGHT : tileMat);

        // 填充坡面下方避免斜角透光缝隙
        if (s > 0 && s < roofSteps && isEdge) {
          world.set(x, ry - 1, z, MAT.WOOD_DARK, false);
        }
      }
    }

    // 山墙三角形封堵（非歇山顶时填实山花粉墙与博风木板）
    if (!hipGable && s < roofSteps) {
      if (ridgeAxis === 'x') {
        for (let z = az + 1; z <= bz - 1; z++) {
          world.set(x0, ry, z, MAT.WALL_WARM, false);
          world.set(x1, ry, z, MAT.WALL_WARM, false);
        }
      } else {
        for (let x = ax + 1; x <= bx - 1; x++) {
          world.set(x, ry, z0, MAT.WALL_WARM, false);
          world.set(x, ry, z1, MAT.WALL_WARM, false);
        }
      }
    }
  }

  // 屋脊两端宋式正吻装饰（微微上扬的脊兽）
  const ridgeY = baseY + 1 + roofSteps;
  if (ridgeAxis === 'x') {
    const midZ = Math.round((rz0 + rz1) * 0.5);
    const ex0 = hipGable ? rx0 + Math.min(3, roofSteps - 1) : rx0;
    const ex1 = hipGable ? rx1 - Math.min(3, roofSteps - 1) : rx1;
    for (let x = ex0; x <= ex1; x++) world.set(x, ridgeY, midZ, MAT.TILE_RIDGE);
    world.set(ex0, ridgeY + 1, midZ, MAT.TILE_LIGHT);
    world.set(ex1, ridgeY + 1, midZ, MAT.TILE_LIGHT);
  } else {
    const midX = Math.round((rx0 + rx1) * 0.5);
    const ez0 = hipGable ? rz0 + Math.min(3, roofSteps - 1) : rz0;
    const ez1 = hipGable ? rz1 - Math.min(3, roofSteps - 1) : rz1;
    for (let z = ez0; z <= ez1; z++) world.set(midX, ridgeY, z, MAT.TILE_RIDGE);
    world.set(midX, ridgeY + 1, ez0, MAT.TILE_LIGHT);
    world.set(midX, ridgeY + 1, ez1, MAT.TILE_LIGHT);
  }
}

/** 二层外挑观景木廊与栏杆 */
function buildBalcony(world, x0, z0, x1, z1, floorY, dir, lanterns) {
  const depth = 2;
  if (dir === '+z' || dir === '-z') {
    const s = dir === '+z' ? 1 : -1;
    const bz = dir === '+z' ? z1 + depth : z0 - depth;
    const zMin = Math.min(dir === '+z' ? z1 + 1 : z0 - 1, bz);
    const zMax = Math.max(dir === '+z' ? z1 + 1 : z0 - 1, bz);
    world.fillBox(x0, floorY, zMin, x1, floorY, zMax, MAT.WOOD_PLANK);
    for (let x = x0; x <= x1; x++) {
      const isPost = (x === x0 || x === x1 || (x - x0) % 5 === 0);
      world.set(x, floorY + 1, bz, MAT.LACQUER_RED);
      world.set(x, floorY + 2, bz, isPost ? MAT.LACQUER_RED : (x % 2 === 0 ? MAT.WOOD_CEDAR : MAT.AIR));
      if (isPost) {
        for (let y = floorY + 3; y <= floorY + 6; y++) world.set(x, y, bz, MAT.WOOD_DARK);
        if (lanterns && x !== x0 && x !== x1) {
          world.set(x, floorY + 5, bz + s, MAT.LANTERN_GLOW);
        }
      }
      // 廊下斜撑牛腿
      if (isPost) {
        world.set(x, floorY - 1, bz - s, MAT.WOOD_DARK);
      }
    }
  } else {
    const s = dir === '+x' ? 1 : -1;
    const bx = dir === '+x' ? x1 + depth : x0 - depth;
    const xMin = Math.min(dir === '+x' ? x1 + 1 : x0 - 1, bx);
    const xMax = Math.max(dir === '+x' ? x1 + 1 : x0 - 1, bx);
    world.fillBox(xMin, floorY, z0, xMax, floorY, z1, MAT.WOOD_PLANK);
    for (let z = z0; z <= z1; z++) {
      const isPost = (z === z0 || z === z1 || (z - z0) % 5 === 0);
      world.set(bx, floorY + 1, z, MAT.LACQUER_RED);
      world.set(bx, floorY + 2, z, isPost ? MAT.LACQUER_RED : (z % 2 === 0 ? MAT.WOOD_CEDAR : MAT.AIR));
      if (isPost) {
        for (let y = floorY + 3; y <= floorY + 6; y++) world.set(bx, y, z, MAT.WOOD_DARK);
        if (lanterns && z !== z0 && z !== z1) {
          world.set(bx + s, floorY + 5, z, MAT.LANTERN_GLOW);
        }
        world.set(bx - s, floorY - 1, z, MAT.WOOD_DARK);
      }
    }
  }
}

/** 临街商铺布篷、牌匾、挂灯与随风招幌 */
function addShopFrontDetails(world, swayNodes, x0, z0, x1, z1, y0, frontDir, awningColor, bannerColor, bannerH, lanterns) {
  const awY = y0 + 6;
  const stripe = MAT.CLOTH_CREAM;

  if (frontDir === '+z' || frontDir === '-z') {
    const s = frontDir === '+z' ? 1 : -1;
    const fz = frontDir === '+z' ? z1 : z0;
    // 门头朱漆匾额
    const midX = Math.round((x0 + x1) * 0.5);
    world.fillBox(midX - 3, y0 + 7, fz + s, midX + 3, y0 + 8, fz + s, MAT.LACQUER_DARK);
    world.fillBox(midX - 2, y0 + 7, fz + s, midX + 2, y0 + 7, fz + s, MAT.WOOD_PALE);

    // 外挑斜布篷
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      const col = (x % 2 === 0) ? awningColor : stripe;
      world.set(x, awY, fz + s, col);
      world.set(x, awY, fz + s * 2, col);
      world.set(x, awY - 1, fz + s * 3, col);
    }
    // 细木撑杆
    for (const px of [x0 + 1, x1 - 1]) {
      for (let y = y0 + 1; y <= awY - 1; y++) world.set(px, y, fz + s * 3, MAT.WOOD_CEDAR);
      if (lanterns) world.set(px, awY - 2, fz + s * 3, MAT.LANTERN_GLOW);
    }
    // 招幌旗杆（动态布幌）
    if (bannerColor) {
      const bx = x1 + 1;
      for (let y = y0 + 1; y <= y0 + 11; y++) world.set(bx, y, fz + s * 2, MAT.WOOD_DARK);
      world.set(bx + 1, y0 + 11, fz + s * 2, MAT.WOOD_DARK);
      swayNodes.push({
        type: 'banner',
        x: bx + 1.5,
        y: y0 + 11.2,
        z: fz + s * 2 + 0.5,
        color: bannerColor,
        width: 1.0,
        height: bannerH,
        phase: bx * 0.2 + fz * 0.1,
      });
    }
  } else {
    const s = frontDir === '+x' ? 1 : -1;
    const fx = frontDir === '+x' ? x1 : x0;
    const midZ = Math.round((z0 + z1) * 0.5);
    world.fillBox(fx + s, y0 + 7, midZ - 3, fx + s, y0 + 8, midZ + 3, MAT.LACQUER_DARK);
    world.fillBox(fx + s, y0 + 7, midZ - 2, fx + s, y0 + 7, midZ + 2, MAT.WOOD_PALE);

    for (let z = z0 + 1; z <= z1 - 1; z++) {
      const col = (z % 2 === 0) ? awningColor : stripe;
      world.set(fx + s, awY, z, col);
      world.set(fx + s * 2, awY, z, col);
      world.set(fx + s * 3, awY - 1, z, col);
    }
    for (const pz of [z0 + 1, z1 - 1]) {
      for (let y = y0 + 1; y <= awY - 1; y++) world.set(fx + s * 3, y, pz, MAT.WOOD_CEDAR);
      if (lanterns) world.set(fx + s * 3, awY - 2, pz, MAT.LANTERN_GLOW);
    }
    if (bannerColor) {
      const bz = z0 - 1;
      for (let y = y0 + 1; y <= y0 + 11; y++) world.set(fx + s * 2, y, bz, MAT.WOOD_DARK);
      world.set(fx + s * 2, y0 + 11, bz - 1, MAT.WOOD_DARK);
      swayNodes.push({
        type: 'banner',
        x: fx + s * 2 + 0.5,
        y: y0 + 11.2,
        z: bz - 0.5,
        color: bannerColor,
        width: 1.0,
        height: bannerH,
        phase: fx * 0.15 + bz * 0.2,
      });
    }
  }
}

/**
 * 特色建筑 W5：临水两层吊脚茶肆（“听涛茶肆”）
 * 东侧木桩伸入汴河，上下两层全开放临河茶台，是俯瞰虹桥与河上行船的绝佳茶楼
 */
function buildWatersideTeahouse(world, swayNodes, { x0, z0, x1, z1, y0 }) {
  // 1. 临水挑台木桩（东侧深入河床 y=3..y0-1）
  for (let z = z0; z <= z1; z += 5) {
    for (let x = -34; x <= x1; x += 4) {
      for (let y = 3; y < y0; y++) {
        world.set(x, y, z, y <= 7 ? MAT.STONE_WET : MAT.WOOD_DARK);
      }
    }
  }
  // 水平横纵托梁
  world.fillBox(-35, y0 - 1, z0, x1, y0 - 1, z1, MAT.WOOD_DARK);
  world.fillBox(x0, y0, z0, x1, y0, z1, MAT.WOOD_PLANK);

  // 2. 西半部主体两层茶楼 (x0..-34) + 东半部临水开放茶台 (-33..x1)
  buildSongHouse(world, swayNodes, {
    x0, z0, x1: -34, z1, y0,
    stories: 2,
    ridgeAxis: 'z',
    frontDir: '-z',
    balconyDirs: ['+x', '-z'],
    shopOpen: true,
    awningColor: MAT.CLOTH_JADE,
    bannerColor: 0x3b5978,
    bannerHeight: 4.0,
    lanterns: true,
    hipGable: true,
    warmWindows: true,
  });

  // 3. 东侧临水低栏观河露台（方便茶客围桌观船）
  for (let z = z0; z <= z1; z++) {
    world.set(x1, y0 + 1, z, MAT.LACQUER_RED);
    world.set(x1, y0 + 2, z, z % 2 === 0 ? MAT.LACQUER_RED : MAT.AIR);
    if (z === z0 || z === z1 || (z - z0) % 5 === 0) {
      for (let y = y0 + 1; y <= y0 + 7; y++) world.set(x1, y, z, MAT.WOOD_DARK);
      world.set(x1, y0 + 6, z, MAT.LANTERN_GLOW);
    }
  }
  for (let x = -34; x <= x1; x++) {
    world.set(x, y0 + 1, z0, MAT.LACQUER_RED);
    world.set(x, y0 + 1, z1, MAT.LACQUER_RED);
    world.set(x, y0 + 2, z0, x % 2 === 0 ? MAT.LACQUER_RED : MAT.AIR);
    world.set(x, y0 + 2, z1, x % 2 === 0 ? MAT.LACQUER_RED : MAT.AIR);
  }
  // 临水露台竹编凉棚顶
  world.fillBox(-34, y0 + 8, z0, x1 + 1, y0 + 8, z1, (x, y, z) => (
    (z % 2 === 0) ? MAT.BAMBOO_WARM : MAT.CLOTH_CREAM
  ));
}

/**
 * 特色建筑 W2：开放式木构鱼市大棚（面向西北码头）
 */
function buildOpenMarketShed(world, swayNodes, { x0, z0, x1, z1, y0, bannerColor }) {
  world.fillBox(x0, y0, z0, x1, y0, z1, MAT.ROAD_FLAGSTONE);
  // 实心背墙（西、南、北局部矮墙），东面全敞开迎向鱼市码头
  for (let y = y0 + 1; y <= y0 + 7; y++) {
    for (let z = z0; z <= z1; z++) {
      world.set(x0, y, z, y <= y0 + 2 ? MAT.WALL_BRICK : MAT.WALL_WARM);
    }
  }
  // 东侧与两侧粗壮木柱
  for (let z = z0; z <= z1; z += 4) {
    for (let y = y0 + 1; y <= y0 + 7; y++) {
      world.set(x1, y, z, MAT.WOOD_DARK);
      world.set(x0, y, z, MAT.WOOD_DARK);
    }
  }
  // 顶圈梁
  for (let z = z0; z <= z1; z++) world.set(x1, y0 + 7, z, MAT.WOOD_DARK);
  for (let x = x0; x <= x1; x++) {
    world.set(x, y0 + 7, z0, MAT.WOOD_DARK);
    world.set(x, y0 + 7, z1, MAT.WOOD_DARK);
  }
  buildSongRoof(world, x0, z0, x1, z1, y0 + 7, 'z', false);

  // 鱼行蓝布招幌
  for (let y = y0 + 1; y <= y0 + 10; y++) world.set(x1 + 1, y, z1, MAT.WOOD_DARK);
  swayNodes.push({
    type: 'banner',
    x: x1 + 2.0,
    y: y0 + 10.2,
    z: z1 + 0.5,
    color: bannerColor,
    width: 0.9,
    height: 3.0,
    phase: 1.7,
  });
}

/**
 * 特色建筑 E2：东北柳岸宋式攒尖顶临水凉亭
 */
function buildWatersidePavilion(world, x0, z0, x1, z1, y0) {
  // 阶梯青石台基
  world.fillBox(x0 - 1, y0, z0 - 1, x1 + 1, y0, z1 + 1, MAT.STONE_QUAY);
  world.fillBox(x0, y0 + 1, z0, x1, y0 + 1, z1, MAT.STONE_LIGHT);

  // 四角朱漆亭柱
  const corners = [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]];
  for (const [cx, cz] of corners) {
    for (let y = y0 + 2; y <= y0 + 9; y++) {
      world.set(cx, y, cz, MAT.LACQUER_RED);
    }
  }

  // 美人靠低坐栏（留出四面出入口）
  const midX = Math.round((x0 + x1) * 0.5);
  const midZ = Math.round((z0 + z1) * 0.5);
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    if (Math.abs(x - midX) <= 1) continue;
    world.set(x, y0 + 2, z0 + 1, MAT.WOOD_PINE);
    world.set(x, y0 + 3, z0 + 1, MAT.LACQUER_RED);
    world.set(x, y0 + 2, z1 - 1, MAT.WOOD_PINE);
    world.set(x, y0 + 3, z1 - 1, MAT.LACQUER_RED);
  }
  for (let z = z0 + 2; z <= z1 - 2; z++) {
    if (Math.abs(z - midZ) <= 1) continue;
    world.set(x0 + 1, y0 + 2, z, MAT.WOOD_PINE);
    world.set(x0 + 1, y0 + 3, z, MAT.LACQUER_RED);
    world.set(x1 - 1, y0 + 2, z, MAT.WOOD_PINE);
    world.set(x1 - 1, y0 + 3, z, MAT.LACQUER_RED);
  }

  // 亭顶方梁与中央挂灯
  for (let x = x0 + 1; x <= x1 - 1; x++) {
    world.set(x, y0 + 9, z0 + 1, MAT.WOOD_DARK);
    world.set(x, y0 + 9, z1 - 1, MAT.WOOD_DARK);
  }
  for (let z = z0 + 1; z <= z1 - 1; z++) {
    world.set(x0 + 1, y0 + 9, z, MAT.WOOD_DARK);
    world.set(x1 - 1, y0 + 9, z, MAT.WOOD_DARK);
  }
  world.set(midX, y0 + 9, midZ, MAT.WOOD_DARK);
  world.set(midX, y0 + 8, midZ, MAT.LANTERN_GLOW);

  // 四角攒尖灰瓦翘角宝顶
  const rx0 = x0 - 1, rx1 = x1 + 1, rz0 = z0 - 1, rz1 = z1 + 1;
  const maxStep = Math.floor((rx1 - rx0) / 2);
  for (let s = 0; s <= maxStep; s++) {
    const ry = y0 + 10 + s;
    const ax = rx0 + s, bx = rx1 - s, az = rz0 + s, bz = rz1 - s;
    for (let x = ax; x <= bx; x++) {
      for (let z = az; z <= bz; z++) {
        const edge = x === ax || x === bx || z === az || z === bz;
        if (!edge) continue;
        const corner = (x === ax || x === bx) && (z === az || z === bz);
        const lift = (s === 0 && corner) ? 1 : 0;
        const mat = corner ? MAT.TILE_RIDGE : ((x + z) % 2 === 0 ? MAT.TILE_MID : MAT.TILE_DARK);
        world.set(x, ry + lift, z, mat);
      }
    }
  }
  // 攒尖葫芦宝顶
  world.set(midX, y0 + 10 + maxStep + 1, midZ, MAT.WOOD_PALE);
  world.set(midX, y0 + 10 + maxStep + 2, midZ, MAT.TILE_RIDGE);
}

/** 宋式灰瓦压顶粉墙院墙（可选中央设木构院门） */
function buildCourtyardWall(world, x0, z0, x1, z1, y0, withGate = false) {
  const ax = Math.min(x0, x1), bx = Math.max(x0, x1);
  const az = Math.min(z0, z1), bz = Math.max(z0, z1);
  const midX = Math.round((ax + bx) * 0.5);
  const midZ = Math.round((az + bz) * 0.5);

  for (let x = ax; x <= bx; x++) {
    for (let z = az; z <= bz; z++) {
      const isGate = withGate && Math.abs(x - midX) <= 2 && Math.abs(z - midZ) <= 2;
      if (isGate) {
        const isPost = (ax !== bx && Math.abs(x - midX) === 2) || (az !== bz && Math.abs(z - midZ) === 2);
        if (isPost) {
          for (let y = y0; y <= y0 + 5; y++) world.set(x, y, z, MAT.WOOD_DARK);
        }
        // 门楼小瓦顶
        world.set(x, y0 + 5, z, MAT.WOOD_CEDAR);
        world.set(x, y0 + 6, z, MAT.TILE_MID);
      } else {
        world.set(x, y0, z, MAT.WALL_BRICK);
        world.set(x, y0 + 1, z, MAT.WALL_PLASTER);
        world.set(x, y0 + 2, z, MAT.WALL_PLASTER);
        world.set(x, y0 + 3, z, MAT.WALL_PLASTER);
        world.set(x, y0 + 4, z, MAT.TILE_DARK);
      }
    }
  }
}
