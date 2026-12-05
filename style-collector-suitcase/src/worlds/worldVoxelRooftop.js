import * as THREE from 'three';
import { CASE_DIM } from '../constants.js';
import { getSharedTextures } from '../utils/textures.js';
import { easeOutCubic, lerp } from '../utils/easing.js';

/**
 * World 3: 《屋顶观星人》 — Pure Unified-Grid Voxel + Retro Game Isometric Diorama
 * Creation rules:
 * - 100% unified voxel scale (VS = 0.105) across EVERY object: building, stairs,
 *   rooftop parapet, tripod, stepped telescope barrel, potted tree, clouds, sky, and cat
 * - ZERO smooth cylinders, spheres, or organic meshes mixed into the voxel world
 * - Clear night-scene value separation (bright lavender-slate rooftop > indigo walls > deep navy street)
 * - Starry sky & skyline strictly enclosed inside the suitcase lid frame
 */
export function createWorldVoxelRooftop() {
  const { voxelFace } = getSharedTextures();
  const VS = 0.105; // Unified voxel grid unit (exact cube size everywhere!)

  const voxelGeo = new THREE.BoxGeometry(VS, VS, VS);

  const matteVoxelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: voxelFace,
    roughness: 0.84,
    metalness: 0.04,
    envMapIntensity: 0.12,
  });

  const glowVoxelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: voxelFace,
    emissive: 0xffd178,
    emissiveIntensity: 1.0,
    roughness: 0.4,
    metalness: 0.0,
    envMapIntensity: 0.1,
  });

  const starMatA = new THREE.MeshStandardMaterial({
    color: 0xfff5c4,
    emissive: 0xffe896,
    emissiveIntensity: 1.0,
    roughness: 0.3,
  });

  const starMatB = new THREE.MeshStandardMaterial({
    color: 0xc9d4ff,
    emissive: 0xa8bcff,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });

  // Curated retro-twilight palette with deliberate value separation
  const PAL = {
    streetDark: 0x222848,
    streetMid: 0x2b3259,
    sidewalk: 0x3b4474,
    wallMain: 0x454e82,
    wallQuoin: 0x373f6d,
    wallTrim: 0x5d568a,
    brickAccent: 0x7b4c63,
    winFrame: 0x202544,
    winGlow: 0xffe38f,
    roofLight: 0x6f7cb3,
    roofAlt: 0x6370a6,
    parapetWall: 0x525d94,
    parapetCap: 0x8996cc,
    stairTread: 0x6c77ad,
    stairSide: 0x3e4675,
    stairRail: 0x8c97c9,
    tripodDark: 0x2c3357,
    tripodMid: 0x434d7d,
    scopeBrass: 0xe3b458,
    scopeGold: 0xf4d482,
    scopeDark: 0x9c722e,
    scopeLens: 0x99d4ff,
    potClay: 0x9d594f,
    potRim: 0xb86d60,
    trunkWood: 0x5e4246,
    leafDark: 0x387470,
    leafMid: 0x4f9789,
    leafLight: 0x74be9f,
    stoolWood: 0x8b6252,
    chartPaper: 0xe8e2cc,
    lampPost: 0x2b3254,
    cloudShade: 0x8893c4,
    cloudTop: 0xbac3eb,
    catCream: 0xf2ece0,
    catEar: 0x383d59,
    catScarf: 0xdf6456,
    catTailTip: 0xd6ccb8,
    skyDeep: 0x1a2040,
    cityFar: 0x242b52,
    cityNear: 0x2e3664,
    moonGlow: 0xfff0b8,
  };

  // Spatial voxel collector that deduplicates grid cells & bakes compact InstancedMeshes
  function createVoxelBucket() {
    const map = new Map();
    return {
      set(gx, gy, gz, hex) {
        map.set(`${gx},${gy},${gz}`, { gx, gy, gz, hex });
      },
      del(gx, gy, gz) {
        map.delete(`${gx},${gy},${gz}`);
      },
      box(x0, y0, z0, x1, y1, z1, hexOrFn) {
        for (let x = x0; x <= x1; x++) {
          for (let y = y0; y <= y1; y++) {
            for (let z = z0; z <= z1; z++) {
              const c = typeof hexOrFn === 'function' ? hexOrFn(x, y, z) : hexOrFn;
              if (c !== null && c !== undefined) {
                this.set(x, y, z, c);
              }
            }
          }
        }
      },
      bake(material, { castShadow = true, receiveShadow = true, offset = [0, 0, 0] } = {}) {
        const entries = Array.from(map.values());
        const mesh = new THREE.InstancedMesh(voxelGeo, material, Math.max(1, entries.length));
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        const dummy = new THREE.Object3D();
        const col = new THREE.Color();
        entries.forEach((e, idx) => {
          dummy.position.set(
            e.gx * VS + offset[0],
            (e.gy + 0.5) * VS + offset[1],
            e.gz * VS + offset[2]
          );
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);
          col.setHex(e.hex);
          mesh.setColorAt(idx, col);
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        return mesh;
      },
    };
  }

  const stageGroup = new THREE.Group();
  stageGroup.name = 'World3_VoxelRooftop_Stage';
  const lidGroup = new THREE.Group();
  lidGroup.name = 'World3_VoxelRooftop_Lid';

  const heroGroup = new THREE.Group();
  heroGroup.name = 'Voxel_Hero';
  const fgGroup = new THREE.Group();
  fgGroup.name = 'Voxel_Foreground';
  const backdropGroup = new THREE.Group();
  backdropGroup.name = 'Voxel_Backdrop';

  stageGroup.add(heroGroup, fgGroup);
  lidGroup.add(backdropGroup);

  const heroSolid = createVoxelBucket();
  const heroGlow = createVoxelBucket();
  const fgSolid = createVoxelBucket();
  const fgGlow = createVoxelBucket();

  // ---------------------------------------------------------------------------
  // 1. UNIFIED VOXEL BASE STREET FLOOR (52 x 36 voxels fitting exact tray!)
  // ---------------------------------------------------------------------------
  // X: -26..+25 (52 * 0.105 = 5.46), Z: -18..+17 (36 * 0.105 = 3.78)
  heroSolid.box(-26, 0, -17, 25, 0, 17, (x, _y, z) => {
    // Raised slightly brighter sidewalk apron surrounding the apartment house
    if (x >= -15 && x <= 14 && z >= -13 && z <= 9) {
      return (x + z) % 2 === 0 ? PAL.sidewalk : 0x343d6b;
    }
    return (x + z) % 2 === 0 ? PAL.streetDark : PAL.streetMid;
  });

  // ---------------------------------------------------------------------------
  // 2. HERO BUILDING: INDIGO OBSERVATORY APARTMENT + BRIGHT LAVENDER ROOFTOP
  // ---------------------------------------------------------------------------
  // Building footprint: X: -10..+11 (22 vox), Z: -11..+5 (17 vox), Height Y: 1..12
  heroSolid.box(-10, 1, -11, 11, 12, 5, (x, y, z) => {
    const isEdgeX = x === -10 || x === 11;
    const isEdgeZ = z === -11 || z === 5;
    if (!isEdgeX && !isEdgeZ && y < 12) return null; // hollow interior saves instances!
    if (y === 1 || y === 2) return PAL.wallQuoin;
    if (y === 7) return PAL.wallTrim; // crisp mid-floor cornice band
    if (isEdgeX && isEdgeZ) return PAL.wallQuoin; // corner quoins
    if ((x + y) % 5 === 0 && y > 2 && y < 7) return PAL.brickAccent;
    return PAL.wallMain;
  });

  // Recessed warm glowing multi-pane windows on front & right walls
  function carveWindow(cx, cy, face, w = 3, h = 4) {
    if (face === 'front') {
      const z = 5;
      for (let dx = -1; dx <= w - 2; dx++) {
        for (let dy = 0; dy < h; dy++) {
          heroSolid.del(cx + dx, cy + dy, z);
          // Sill & frame border
          heroSolid.set(cx + dx, cy - 1, z, PAL.parapetCap);
          heroSolid.set(cx + dx, cy + h, z, PAL.winFrame);
          // Recessed glowing window pane 1 voxel deeper (z - 1)
          const isMullion = dx === 0 && dy === 1;
          if (isMullion) {
            heroSolid.set(cx + dx, cy + dy, z - 1, PAL.winFrame);
          } else {
            heroGlow.set(cx + dx, cy + dy, z - 1, PAL.winGlow);
          }
        }
      }
    } else if (face === 'right') {
      const x = 11;
      for (let dz = -1; dz <= w - 2; dz++) {
        for (let dy = 0; dy < h; dy++) {
          heroSolid.del(x, cy + dy, cx + dz);
          heroSolid.set(x, cy - 1, cx + dz, PAL.parapetCap);
          heroGlow.set(x - 1, cy + dy, cx + dz, PAL.winGlow);
        }
      }
    }
  }
  carveWindow(-5, 3, 'front', 3, 3);
  carveWindow(4, 3, 'front', 3, 3);
  carveWindow(0, 8, 'front', 4, 3);
  carveWindow(-3, 8, 'right', 3, 3);
  carveWindow(-3, 3, 'right', 3, 3);

  // Rooftop Terrace Floor (Y = 12): Distinct bright cool lavender-slate concrete checkerboard!
  heroSolid.box(-10, 12, -11, 11, 12, 5, (x, _y, z) =>
    (Math.floor(x / 2) + Math.floor(z / 2)) % 2 === 0 ? PAL.roofLight : PAL.roofAlt
  );

  // Rooftop Crenellated Parapet Wall (Y = 13..14) with staircase entry gap on left side!
  for (let x = -10; x <= 11; x++) {
    // Rear parapet (z = -11)
    heroSolid.set(x, 13, -11, PAL.parapetWall);
    heroSolid.set(x, 14, -11, PAL.parapetCap);
    // Front parapet (z = 5)
    heroSolid.set(x, 13, 5, PAL.parapetWall);
    if (x % 2 === 0 || x === -10 || x === 11) {
      heroSolid.set(x, 14, 5, PAL.parapetCap);
    }
  }
  for (let z = -11; z <= 5; z++) {
    // Right parapet (x = 11)
    heroSolid.set(11, 13, z, PAL.parapetWall);
    heroSolid.set(11, 14, z, PAL.parapetCap);
    // Left parapet (x = -10) — leave crisp 4-voxel doorway opening at z = -6..-3 for stairs!
    if (z < -6 || z > -3) {
      heroSolid.set(-10, 13, z, PAL.parapetWall);
      heroSolid.set(-10, 14, z, PAL.parapetCap);
    }
  }

  // Rooftop Stairwell Hatch / Skylight Cabin in back-right corner (X: +5..+9, Z: -9..-6, Y: 13..16)
  heroSolid.box(5, 13, -9, 9, 15, -6, PAL.wallQuoin);
  heroSolid.box(5, 16, -9, 9, 16, -6, PAL.parapetCap);
  heroGlow.set(6, 14, -6, PAL.winGlow);
  heroGlow.set(7, 14, -6, PAL.winGlow);
  heroGlow.set(8, 14, -6, PAL.winGlow);

  // Chunky voxel rooftop chimney / vent pipe on rear-left
  heroSolid.box(-9, 13, -10, -8, 17, -9, PAL.brickAccent);
  heroSolid.box(-9, 18, -10, -8, 18, -9, PAL.parapetCap);

  // ---------------------------------------------------------------------------
  // 3. HERO: STEPPED VOXEL ASTRONOMICAL TELESCOPE (Mounted on Rooftop Center!)
  // ---------------------------------------------------------------------------
  // Tripod base sits on rooftop floor Y = 13 around center (gx = 0, gz = -2)
  const tripCX = 0;
  const tripCZ = -2;
  // Three splayed stepped voxel tripod legs reaching cleanly down to rooftop Y = 13
  const tripodLegs = [
    [[-3, 13, 1], [-2, 14, 0], [-1, 15, -1], [-1, 16, -1]],
    [[3, 13, 1], [2, 14, 0], [1, 15, -1], [1, 16, -1]],
    [[0, 13, -5], [0, 14, -4], [0, 15, -3], [0, 16, -3]],
  ];
  tripodLegs.forEach((leg) => {
    leg.forEach(([lx, ly, lz]) => {
      heroSolid.set(tripCX + lx, ly, tripCZ + lz, PAL.tripodDark);
    });
  });
  // Central azimuth mount column (Y = 15..18)
  heroSolid.box(tripCX - 1, 16, tripCZ - 1, tripCX + 1, 17, tripCZ + 1, PAL.tripodMid);
  heroSolid.set(tripCX, 18, tripCZ, PAL.scopeDark);

  // Rotating Voxel Telescope Head Assembly (its own InstancedMesh pivoted at azimuth mount!)
  const scopePivot = new THREE.Group();
  scopePivot.position.set(tripCX * VS, 18.5 * VS, tripCZ * VS);
  heroGroup.add(scopePivot);

  const scopeBucket = createVoxelBucket();
  // Build stepped diagonal optical barrel rising upward toward (-Z, +Y) in pure discrete voxels!
  // Rear eyepiece (gz = +4, gy = -1) climbing in clean voxel steps to objective lens (gz = -6, gy = +5)
  scopeBucket.set(0, -1, 4, PAL.tripodDark); // eyepiece
  scopeBucket.set(0, 0, 3, PAL.scopeDark);
  // Mid barrel (2x2 thick stepped brass tube)
  const barrelSteps = [
    [2, 0], [1, 1], [0, 1], [-1, 2], [-2, 2], [-3, 3], [-4, 3],
  ];
  barrelSteps.forEach(([sz, sy], idx) => {
    const c = idx % 2 === 0 ? PAL.scopeBrass : PAL.scopeGold;
    scopeBucket.box(-1, sy, sz, 1, sy + 1, sz, (x, y) => {
      if (Math.abs(x) === 1 && y === sy + 1) return PAL.scopeDark;
      return c;
    });
  });
  // Wide stepped objective hood at front (-Z = -5..-6, Y = 4..5)
  scopeBucket.box(-1, 3, -5, 1, 5, -5, PAL.scopeBrass);
  scopeBucket.box(-1, 4, -6, 1, 6, -6, (x, y) => {
    if (x === 0 && y === 5) return PAL.scopeLens; // recessed blue-glass objective lens voxel!
    return PAL.scopeGold;
  });
  // Tiny stepped finder scope perched atop mid barrel
  scopeBucket.set(0, 3, 0, PAL.tripodDark);
  scopeBucket.set(0, 4, 0, PAL.scopeDark);
  scopeBucket.set(0, 4, -1, PAL.scopeDark);
  scopeBucket.set(0, 4, -2, PAL.scopeGold);

  const scopeMesh = scopeBucket.bake(matteVoxelMat);
  scopePivot.rotation.y = 0.62;
  scopePivot.add(scopeMesh);

  // ---------------------------------------------------------------------------
  // 4. FOREGROUND & ROOFTOP STORYTELLING (Stairs, Potted Tree, Stool, Lamp, Cat!)
  // ---------------------------------------------------------------------------
  // External stepped voxel staircase climbing up left wall (X: -14..-11, Z: +8..-4, Y: 1..12)
  for (let step = 0; step < 12; step++) {
    const sy = 1 + step;
    const sz = 8 - step;
    // Solid stepped stair body & side stringer wall
    fgSolid.box(-14, 1, sz, -11, sy, sz, (x, y) => {
      if (y === sy) return PAL.stairTread;
      return x === -14 ? PAL.stairSide : PAL.wallQuoin;
    });
    // Stepped outer railing along X = -14
    fgSolid.set(-14, sy + 1, sz, step % 3 === 0 ? PAL.stairRail : PAL.parapetWall);
  }
  // Top stair landing platform connecting directly into rooftop doorway gap (Z: -6..-4, Y: 12)
  fgSolid.box(-14, 1, -6, -11, 12, -4, (_x, y) => (y === 12 ? PAL.roofLight : PAL.stairSide));
  fgSolid.box(-14, 13, -6, -14, 14, -4, PAL.parapetCap);
  fgSolid.box(-14, 13, -6, -11, 14, -6, PAL.parapetCap);

  // Rooftop Potted Voxel Tree in front-left corner of rooftop (X: -8..-5, Z: -8..-5, Y: 13..)
  fgSolid.box(-8, 13, -8, -6, 14, -6, PAL.potClay);
  fgSolid.box(-8, 15, -8, -6, 15, -6, PAL.potRim);
  // Trunk
  fgSolid.box(-7, 15, -7, -7, 17, -7, PAL.trunkWood);
  // Stepped blocky retro foliage crown (zero spheres!)
  fgSolid.box(-9, 18, -9, -5, 19, -5, (x, y, z) => {
    const d = Math.abs(x + 7) + Math.abs(z + 7);
    if (d > 3) return null;
    return y === 19 ? PAL.leafMid : PAL.leafDark;
  });
  fgSolid.box(-8, 20, -8, -6, 20, -6, (x, _y, z) => ((x + z) % 2 === 0 ? PAL.leafLight : PAL.leafMid));
  fgSolid.set(-7, 21, -7, PAL.leafLight);

  // Rooftop Astronomer's Stool + Small Star-Chart Table & Warm Lantern (X: +5..+8, Z: +1..+3)
  fgSolid.box(6, 13, 1, 8, 14, 3, (x, y, z) => {
    if (y === 13 && (x === 7 || z === 2)) return null; // 4 corner legs!
    return y === 14 ? PAL.stoolWood : PAL.trunkWood;
  });
  // Open star-chart voxel sheet + tiny glowing warm lantern cube
  fgSolid.box(6, 15, 2, 7, 15, 2, PAL.chartPaper);
  fgGlow.set(8, 15, 1, PAL.winGlow);
  fgSolid.set(8, 16, 1, PAL.tripodDark);

  // Small astronomer stool near telescope eyepiece
  fgSolid.box(-1, 13, 2, 1, 13, 3, (x) => (x === 0 ? null : PAL.trunkWood));
  fgSolid.box(-1, 14, 2, 1, 14, 3, PAL.stoolWood);

  // Ground-level Foreground Voxel Streetlamp (Right-front sidewalk: X = +18, Z = +7)
  fgSolid.box(17, 1, 6, 19, 1, 8, PAL.tripodDark); // lamp base
  fgSolid.box(18, 2, 7, 18, 10, 7, PAL.lampPost); // pole
  fgSolid.box(16, 10, 7, 18, 10, 7, PAL.lampPost); // stepped arm
  fgGlow.set(16, 9, 7, PAL.winGlow); // glowing voxel lantern cube!
  fgSolid.set(16, 11, 7, PAL.parapetCap);

  // Small voxel potted bush beside bottom of exterior stairs (X: -18..-16, Z: +7..+9)
  fgSolid.box(-18, 1, 7, -16, 2, 9, PAL.potClay);
  fgSolid.box(-18, 3, 7, -16, 4, 9, (x, y, z) => {
    if (y === 4 && Math.abs(x + 17) === 1 && Math.abs(z - 8) === 1) return null;
    return y === 4 ? PAL.leafLight : PAL.leafMid;
  });

  // ---------------------------------------------------------------------------
  // 5. HIDDEN CLUE: UNIFIED-GRID VOXEL CAT (Sitting solidly on front-left parapet plinth!)
  //    Exact same VS = 0.105 voxel scale — unmistakable separated ears, ginger coat & coral scarf!
  // ---------------------------------------------------------------------------
  // Solid rooftop corner parapet plinth supporting every bottom voxel of the cat cleanly
  const cx = -8;
  const cy = 15;
  const cz = 5;
  heroSolid.box(cx - 1, 13, cz - 2, cx + 3, 14, cz, (_x, y) => (y === 14 ? PAL.parapetCap : PAL.parapetWall));

  const catGinger = 0xe38f54;
  // Sitting ginger-and-cream body (3 wide x 2 tall x 2 deep) flush atop y = 14 plinth
  fgSolid.box(cx, cy, cz - 1, cx + 2, cy + 1, cz, (x, y, z) => {
    if (x === cx + 1 && z === cz && y === cy) return PAL.catCream; // cream chest patch
    return catGinger;
  });
  // Bright 1-voxel coral scarf collar wrapping neck + 1-voxel hanging scarf tail
  fgSolid.box(cx, cy + 2, cz - 1, cx + 2, cy + 2, cz, PAL.catScarf);
  fgSolid.set(cx + 2, cy + 1, cz + 1, PAL.catScarf); // trailing scarf end!
  // Voxel cat head (3 wide x 2 tall x 2 deep) with separated left & right ears (1-voxel gap between ears!)
  fgSolid.box(cx, cy + 3, cz - 1, cx + 2, cy + 4, cz, (x, y, z) => {
    if (z === cz && y === cy + 3 && x === cx + 1) return PAL.catCream; // cute cream muzzle
    return catGinger;
  });
  fgSolid.set(cx, cy + 5, cz, PAL.catEar);     // left pointed ear
  fgSolid.set(cx + 2, cy + 5, cz, PAL.catEar); // right pointed ear (clear 1-voxel cat-ear silhouette!)
  // Crisp stepped upturned voxel tail curving up behind sitting body!
  fgSolid.set(cx + 1, cy + 1, cz - 2, catGinger);
  fgSolid.set(cx + 1, cy + 2, cz - 3, catGinger);
  fgSolid.set(cx + 1, cy + 3, cz - 3, PAL.catCream);
  fgSolid.set(cx + 1, cy + 4, cz - 2, PAL.catCream);

  // Bake solid & glowing instanced meshes for stage
  const heroSolidMesh = heroSolid.bake(matteVoxelMat);
  const heroGlowMesh = heroGlow.bake(glowVoxelMat, { castShadow: false, receiveShadow: false });
  heroGroup.add(heroSolidMesh, heroGlowMesh);

  const fgSolidMesh = fgSolid.bake(matteVoxelMat);
  const fgGlowMesh = fgGlow.bake(glowVoxelMat, { castShadow: false, receiveShadow: false });
  fgGroup.add(fgSolidMesh, fgGlowMesh);

  // ---------------------------------------------------------------------------
  // 6. BLOCKY VOXEL CLOUDS (Floating cleanly inside suitcase upper volume)
  // ---------------------------------------------------------------------------
  function buildVoxelCloud(shapeCoords) {
    const b = createVoxelBucket();
    shapeCoords.forEach(([x, y, z, top]) => {
      b.set(x, y, z, top ? PAL.cloudTop : PAL.cloudShade);
    });
    return b.bake(matteVoxelMat, { castShadow: false, receiveShadow: false });
  }

  const cloudA = buildVoxelCloud([
    [-2, 0, 0, false], [-1, 0, 0, false], [0, 0, 0, false], [1, 0, 0, false], [2, 0, 0, false],
    [-1, 0, 1, false], [0, 0, 1, false], [1, 0, 1, false],
    [-1, 1, 0, true], [0, 1, 0, true], [1, 1, 0, true], [0, 1, 1, true],
  ]);
  cloudA.position.set(-1.62, 2.38, -0.82);
  heroGroup.add(cloudA);

  const cloudB = buildVoxelCloud([
    [-1, 0, 0, false], [0, 0, 0, false], [1, 0, 0, false], [2, 0, 0, false],
    [0, 0, 1, false], [1, 0, 1, false],
    [0, 1, 0, true], [1, 1, 0, true],
  ]);
  cloudB.position.set(1.68, 2.22, -0.95);
  heroGroup.add(cloudB);

  // ---------------------------------------------------------------------------
  // 7. LID BACKDROP: VOXEL NIGHT SKY, CITY SKYLINE & STEPPED STARS (Strictly inside lid!)
  // ---------------------------------------------------------------------------
  const lidW = CASE_DIM.LID_INNER_W - 0.08;
  const lidH = CASE_DIM.LID_INNER_D - 0.08;

  const skyPanel = new THREE.Mesh(
    new THREE.BoxGeometry(lidW, lidH, 0.04),
    new THREE.MeshStandardMaterial({
      color: PAL.skyDeep,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.05,
    })
  );
  skyPanel.position.z = 0.02;
  backdropGroup.add(skyPanel);

  // Voxelized distant skyline & crescent moon built on exact same VS grid inside lid!
  const lidSolid = createVoxelBucket();
  const lidGlow = createVoxelBucket();

  // Bottom edge of lid panel in grid Y units (panel spans Y from -1.84 to +1.84 -> gy -17..+17)
  const skylineCols = [
    [-25, 5], [-24, 5], [-23, 8], [-22, 8], [-21, 8], [-20, 4], [-19, 4],
    [-18, 7], [-17, 7], [-16, 11], [-15, 11], [-14, 11], [-13, 6], [-12, 6],
    [-11, 4], [-10, 4], [-9, 9], [-8, 9], [-7, 9], [-6, 5], [-5, 5],
    [-4, 3], [-3, 3], [-2, 6], [-1, 6], [0, 6], [1, 4], [2, 4],
    [3, 8], [4, 8], [5, 10], [6, 10], [7, 10], [8, 5], [9, 5],
    [10, 7], [11, 7], [12, 7], [13, 4], [14, 4], [15, 9], [16, 9],
    [17, 9], [18, 6], [19, 6], [20, 8], [21, 8], [22, 5], [23, 5], [24, 4],
  ];
  skylineCols.forEach(([sx, sh], idx) => {
    const col = idx % 3 === 0 ? PAL.cityNear : PAL.cityFar;
    for (let y = 0; y < sh + 1; y++) {
      lidSolid.set(sx, -18 + y, 0, col);
    }
    // Occasional single glowing distant window cube
    if (sh >= 8 && idx % 4 === 1) {
      lidGlow.set(sx, -18 + sh - 2, 1, PAL.winGlow);
    }
  });

  // Chunky stepped voxel crescent moon in upper-left sky (gx = -16..-11, gy = +7..+13)
  const moonCoords = [
    [-14, 12], [-13, 12], [-12, 12],
    [-15, 11], [-14, 11],
    [-16, 10], [-15, 10],
    [-16, 9],  [-15, 9],
    [-15, 8],  [-14, 8],
    [-14, 7],  [-13, 7],  [-12, 7],
  ];
  moonCoords.forEach(([mx, my]) => {
    lidGlow.set(mx, my, 1, PAL.moonGlow);
  });

  const lidSkylineMesh = lidSolid.bake(matteVoxelMat, { castShadow: false, receiveShadow: false, offset: [0, 0, 0.08] });
  const lidGlowMesh = lidGlow.bake(glowVoxelMat, { castShadow: false, receiveShadow: false, offset: [0, 0, 0.08] });
  backdropGroup.add(lidSkylineMesh, lidGlowMesh);

  // Individual voxel stars inside lid sky (a mix of cross-stars and single cubes, gently alternating!)
  const starNodes = [];
  const starSpecs = [
    [-21, 12, true, 0],  [-6, 13, false, 1], [3, 11, true, 2],
    [13, 13, false, 3],  [20, 10, true, 4],  [-18, 2, false, 5],
    [-8, 6, true, 6],    [0, 5, false, 7],   [9, 7, false, 8],
    [18, 4, false, 9],   [-2, 14, false, 10],[15, 1, true, 11],
  ];
  starSpecs.forEach(([sx, sy, isCross, phaseIdx]) => {
    const sg = new THREE.Group();
    sg.position.set(sx * VS, sy * VS, 0.12);
    const mat = phaseIdx % 2 === 0 ? starMatA : starMatB;
    const center = new THREE.Mesh(voxelGeo, mat);
    sg.add(center);
    if (isCross) {
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => {
        const arm = new THREE.Mesh(voxelGeo, mat);
        arm.scale.setScalar(0.68);
        arm.position.set(dx * VS * 0.85, dy * VS * 0.85, 0);
        sg.add(arm);
      });
    } else {
      center.scale.setScalar(0.82);
    }
    backdropGroup.add(sg);
    starNodes.push({ group: sg, phase: phaseIdx * 1.15 });
  });

  // ---------------------------------------------------------------------------
  // 8. LOCAL WORLD LIGHTS (Cool twilight moonlight + warm window/lamp pools)
  // ---------------------------------------------------------------------------
  const moonDirFill = new THREE.PointLight(0x88a4ff, 0, 8.5, 1.3);
  moonDirFill.position.set(-2.2, 3.6, 1.8);
  stageGroup.add(moonDirFill);

  const windowWarmGlow = new THREE.PointLight(0xffcb6b, 0, 4.6, 1.75);
  windowWarmGlow.position.set(0.1, 0.85, 1.15);
  stageGroup.add(windowWarmGlow);

  const roofLanternLight = new THREE.PointLight(0xffcf78, 0, 3.4, 1.8);
  roofLanternLight.position.set(0.85, 1.85, 0.12);
  stageGroup.add(roofLanternLight);

  const streetLampLight = new THREE.PointLight(0xffcf78, 0, 3.8, 1.8);
  streetLampLight.position.set(1.68, 1.05, 0.74);
  stageGroup.add(streetLampLight);

  return {
    id: 'voxel-rooftop',
    stageGroup,
    lidGroup,
    setVisible(visible) {
      stageGroup.visible = visible;
      lidGroup.visible = visible;
      moonDirFill.visible = visible;
      windowWarmGlow.visible = visible;
      roofLanternLight.visible = visible;
      streetLampLight.visible = visible;
      if (!visible) {
        moonDirFill.intensity = 0;
        windowWarmGlow.intensity = 0;
        roofLanternLight.intensity = 0;
        streetLampLight.intensity = 0;
      }
    },
    setLightStrength(t) {
      moonDirFill.intensity = 1.65 * t;
      windowWarmGlow.intensity = 1.85 * t;
      roofLanternLight.intensity = 1.25 * t;
      streetLampLight.intensity = 1.55 * t;
      glowVoxelMat.emissiveIntensity = 1.0 * t;
      starMatA.emissiveIntensity = 1.0 * t;
      starMatB.emissiveIntensity = 0.9 * t;
    },
    setReveal(backdrop01, hero01, fg01) {
      const b = easeOutCubic(backdrop01);
      const h = easeOutCubic(hero01);
      const f = easeOutCubic(fg01);

      backdropGroup.scale.set(1, 1, Math.max(0.01, b));
      backdropGroup.position.z = lerp(-0.04, 0, b);

      // Crisp voxel tier rise from suitcase tray floor
      heroGroup.scale.set(1, Math.max(0.005, h), 1);
      fgGroup.scale.set(1, Math.max(0.005, f), 1);
    },
    update(time, _dt, motionPaused) {
      if (motionPaused || !stageGroup.visible) return;

      // Occasional stepped retro-game telescope azimuth sweep aimed diagonally toward the lid moon!
      // Base yaw +0.62 showcases the iconic angled stepped barrel, finder scope, and lens hood in 3/4 view!
      const baseYaw = 0.62;
      const cycle = time % 10.0;
      let deltaYaw = 0;
      if (cycle < 2.2) deltaYaw = 0;
      else if (cycle < 3.0) deltaYaw = lerp(0, 0.34, easeOutCubic((cycle - 2.2) / 0.8));
      else if (cycle < 5.4) deltaYaw = 0.34;
      else if (cycle < 6.2) deltaYaw = lerp(0.34, -0.32, easeOutCubic((cycle - 5.4) / 0.8));
      else if (cycle < 8.6) deltaYaw = -0.32;
      else deltaYaw = lerp(-0.32, 0, easeOutCubic((cycle - 8.6) / 1.4));
      // Quantize yaw lightly to give authentic mechanical/retro click feel
      scopePivot.rotation.y = baseYaw + Math.round(deltaYaw * 24) / 24;

      // Subtle alternating stepped voxel star twinkles inside lid sky
      const starStepTime = Math.floor(time * 2.2) / 2.2;
      for (let i = 0; i < starNodes.length; i++) {
        const s = starNodes[i];
        const pulse = Math.sin(starStepTime * 1.6 + s.phase);
        const sc = pulse > 0.35 ? 1.18 : pulse < -0.45 ? 0.62 : 0.92;
        s.group.scale.setScalar(sc);
      }

      // Tiny stepped cloud drift (±1 voxel width)
      const cloudTick = Math.floor(time * 1.5) / 1.5;
      cloudA.position.x = -1.62 + Math.round(Math.sin(cloudTick * 0.45) * 2) * (VS * 0.45);
      cloudB.position.x = 1.68 + Math.round(Math.cos(cloudTick * 0.38) * 2) * (VS * 0.45);
    },
  };
}
