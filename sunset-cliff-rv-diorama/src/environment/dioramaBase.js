import * as THREE from 'three';
import { createToonMaterial, createCelMesh } from '../materials/toonSystem.js';
import { createWoodPlankTexture, createCliffRockTexture } from '../materials/textures.js';

export const BASE_HALF = 12.0;
export const CLIFF_TOP_Y = 4.2;
export const WATER_LEVEL = 1.12;

/**
 * Analytical curved cliff-edge contour along Z in [-12, 12].
 * Values of x < getCliffRimX(z) are on the elevated cliff plateau.
 */
export function getCliffRimX(z) {
  const base = -0.55 - 0.18 * z;
  const promontory = 6.15 * Math.exp(-Math.pow((z + 0.4) / 7.2, 2));
  const coveCut = -2.85 * Math.exp(-Math.pow((z - 8.4) / 3.6, 2));
  const crag = 0.32 * Math.sin(z * 0.72 + 0.45) + 0.15 * Math.cos(z * 1.45);
  return base + promontory + coveCut + crag;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Exact continuous terrain elevation across the 24x24 square diorama base.
 */
export function getTerrainHeight(x, z) {
  const rimX = getCliffRimX(z);
  const distOut = x - rimX; // negative = inland on cliff top, positive = seaward

  // Gentle organic lawn roll on cliff plateau (kept nearly flat near the RV pad)
  const rvPadDist = Math.hypot((x + 3.1) / 4.8, (z + 1.4) / 4.4);
  const padFlat = smoothstep(0.65, 1.25, rvPadDist);
  const lawnMicro =
    (0.08 * Math.sin(x * 0.42 + 0.5) * Math.cos(z * 0.38) +
      0.05 * Math.sin((x + z) * 0.6)) *
    padFlat;
  // Slight raised grassy knoll on the far back-left corner for scenic depth
  const backKnoll = 0.42 * Math.exp(-((x + 10.0) ** 2 + (z + 9.8) ** 2) / 14.0);
  const plateauY = CLIFF_TOP_Y + lawnMicro + backKnoll;

  // Cove sandy beach shelf in the front-center-right zone (z in [3.5, 11.5])
  const coveMask =
    smoothstep(2.2, 6.2, z) * (1.0 - smoothstep(10.8, 12.6, z));

  // Cliff drop-off width: steeper at the promontory, gentler along the cove stairs
  const slopeWidth = 1.65 + coveMask * 2.25;
  const cliffDrop = smoothstep(-0.25, slopeWidth, distOut);

  // Subtle terraced rock ledge halfway down the cliff
  const rockRipple =
    0.18 * Math.sin(z * 1.6 + x * 0.9) * Math.sin(cliffDrop * Math.PI);

  // Sea floor & cove beach target elevation
  const coveBeachTarget =
    1.46 - 0.14 * Math.max(0, distOut - 1.2) + 0.08 * Math.sin(z * 0.9);
  const deepSeaFloor =
    0.42 - 0.18 * smoothstep(2.5, 9.5, distOut) + 0.09 * Math.sin(x * 0.7) * Math.cos(z * 0.65);

  const beachBlend = coveMask * (1.0 - smoothstep(1.8, 7.0, distOut));
  const lowerY = THREE.MathUtils.lerp(deepSeaFloor, coveBeachTarget, beachBlend);

  const y = THREE.MathUtils.lerp(plateauY, lowerY, cliffDrop) + rockRipple * (1 - beachBlend * 0.5);
  return Math.max(0.18, y);
}

/**
 * Generates the complete square diorama base:
 * - Walnut & brass collector plinth
 * - High-resolution sculpted cliff/lawn/cove terrain with watertight cutaway sides
 * - Stylized faceted anime coastal cliff rock outcrops
 * - Carved stone staircase leading from the cliff top down to the sandy cove
 */
export function buildDioramaBase(scene) {
  const group = new THREE.Group();
  group.name = 'DioramaBase';

  // --- 1. Collector Square Plinth (Dark Walnut Wood + Subtle Brass Rim) ---
  const woodPlinthTex = createWoodPlankTexture({
    base: '#4d352d',
    alt: '#412c26',
    grain: '#2a1a18',
    seam: '#221414',
    planks: 4,
    repeatX: 2,
    repeatY: 1,
  });
  const plinthMat = createToonMaterial({
    color: 0xffffff,
    map: woodPlinthTex,
    rimStrength: 0.22,
    rimColor: 0xffa76c,
  });
  const brassMat = createToonMaterial({
    color: 0xcfa465,
    rimStrength: 0.55,
    specularStrength: 0.38,
    specularThreshold: 0.9,
  });

  // Main beveled wooden plinth base
  const lowerPlinth = createCelMesh(
    new THREE.BoxGeometry(25.2, 0.85, 25.2),
    plinthMat,
    { outline: 0.032, edges: true, edgeOpacity: 0.45, position: [0, -0.58, 0] }
  );
  group.add(lowerPlinth);

  const stepPlinth = createCelMesh(
    new THREE.BoxGeometry(24.55, 0.34, 24.55),
    plinthMat,
    { outline: 0.025, edges: true, edgeOpacity: 0.4, position: [0, -0.02, 0] }
  );
  group.add(stepPlinth);

  // Thin decorative warm-brass inlay trim around top rim of wooden plinth
  const brassTrim = createCelMesh(
    new THREE.BoxGeometry(24.36, 0.08, 24.36),
    brassMat,
    { outline: 0.0, edges: true, edgeColor: '#5c4122', edgeOpacity: 0.5, position: [0, 0.14, 0] }
  );
  group.add(brassTrim);

  // --- 2. High-Res Sculpted Cliff, Lawn, Cove & Seabed Terrain ---
  const segs = 128;
  const size = BASE_HALF * 2;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const colGrassSun = new THREE.Color('#74a85d');
  const colGrassMid = new THREE.Color('#578a57');
  const colGrassEdge = new THREE.Color('#86b864');
  const colRockWarm = new THREE.Color('#a4887e');
  const colRockMid = new THREE.Color('#7c7089');
  const colRockDark = new THREE.Color('#5e5875');
  const colSandDry = new THREE.Color('#f0d4a8');
  const colSandWet = new THREE.Color('#c8a484');
  const colSeabed = new THREE.Color('#4d6f8a');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const rimX = getCliffRimX(z);
    const distOut = x - rimX;
    const n1 = Math.sin(x * 0.9 + z * 0.6) * 0.5 + 0.5;
    const n2 = Math.cos(x * 1.7 - z * 1.4) * 0.5 + 0.5;

    if (y > 3.92) {
      // Rich late-summer anime grass lawn on cliff top
      tmpCol.copy(colGrassMid).lerp(colGrassSun, n1 * 0.72);
      // Warmer sunlit dry-grass tint near cliff edge & around camp wear
      const edgeHighlight = smoothstep(-1.4, -0.1, distOut);
      tmpCol.lerp(colGrassEdge, edgeHighlight * 0.45);
      // Subtle worn dirt-grass patch under RV & camp area
      const campPatch = Math.exp(-((x + 1.5) ** 2 + (z + 1.2) ** 2) / 14.0);
      tmpCol.lerp(new THREE.Color('#828c5c'), campPatch * 0.35);
    } else if (y > 1.56) {
      // Layered anime coastal cliff rock strata
      const strata = Math.sin(y * 4.5 + x * 0.35 + z * 0.3) * 0.5 + 0.5;
      tmpCol.copy(colRockDark).lerp(colRockMid, 0.55);
      tmpCol.lerp(colRockWarm, strata * 0.65);
      // Mossy grass drape right under cliff lip
      const lipMoss = smoothstep(3.55, 3.92, y);
      tmpCol.lerp(colGrassMid, lipMoss * 0.68);
    } else if (y > 0.92 && z > 2.2) {
      // Sandy cove beach (dry warm sand above waterline, damp ochre-brown at shore)
      const wetBlend = 1.0 - smoothstep(1.06, 1.38, y);
      tmpCol.copy(colSandDry).lerp(colSandWet, wetBlend * 0.78);
      tmpCol.lerp(colRockWarm, n2 * 0.12);
    } else {
      // Seabed & submerged coastal rock
      const shallowSand = smoothstep(0.45, 1.08, y) * smoothstep(1.5, 5.5, z);
      tmpCol.copy(colSeabed).lerp(colSandWet, shallowSand * 0.85);
      tmpCol.lerp(colRockDark, (1 - shallowSand) * n1 * 0.35);
    }

    colors[i * 3 + 0] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = createToonMaterial({
    color: 0xffffff,
    vertexColors: true,
    rimStrength: 0.34,
    rimColor: 0xffb270,
    shadowTint: 0x383463,
    shadowTintStrength: 0.28,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;
  terrainMesh.name = 'CliffTerrain';
  group.add(terrainMesh);

  // --- 3. Watertight Geological Cutaway Side Walls (4 edges of 24x24 square) ---
  const strataTex = createCliffRockTexture();
  const cutawayMat = createToonMaterial({
    color: 0xd8ccd6,
    map: strataTex,
    rimStrength: 0.16,
    shadowTint: 0x2f2b54,
    shadowTintStrength: 0.3,
  });

  function buildSideWall(sampleCount, getCoord, flipWinding) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const baseY = 0.12;

    for (let i = 0; i <= sampleCount; i++) {
      const t = i / sampleCount;
      const [x, z] = getCoord(t);
      const topY = getTerrainHeight(x, z);
      positions.push(x, topY, z);
      uvs.push(t * 2.0, topY / 4.5);
      positions.push(x, baseY, z);
      uvs.push(t * 2.0, 0);
    }
    for (let i = 0; i < sampleCount; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (!flipWinding) {
        indices.push(a, b, c, b, d, c);
      } else {
        indices.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, cutawayMat);
    m.receiveShadow = true;
    m.castShadow = true;
    return m;
  }

  // Left wall (x = -12, outward normal -X)
  group.add(buildSideWall(segs, (t) => [-BASE_HALF, -BASE_HALF + t * size], false));
  // Right wall (x = +12, outward normal +X)
  group.add(buildSideWall(segs, (t) => [BASE_HALF, -BASE_HALF + t * size], true));
  // Back wall (z = -12, outward normal -Z)
  group.add(buildSideWall(segs, (t) => [-BASE_HALF + t * size, -BASE_HALF], true));
  // Front wall (z = +12, outward normal +Z)
  group.add(buildSideWall(segs, (t) => [-BASE_HALF + t * size, BASE_HALF], false));

  // Crisp square ink frame lines around the geological cutaway corners
  const cornerLineMat = new THREE.LineBasicMaterial({ color: 0x261d3a, transparent: true, opacity: 0.72 });
  const corners = [
    [-BASE_HALF, -BASE_HALF],
    [BASE_HALF, -BASE_HALF],
    [BASE_HALF, BASE_HALF],
    [-BASE_HALF, BASE_HALF],
  ];
  for (const [cx, cz] of corners) {
    const topY = Math.max(getTerrainHeight(cx, cz), WATER_LEVEL);
    const lGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(cx, 0.14, cz),
      new THREE.Vector3(cx, topY, cz),
    ]);
    group.add(new THREE.Line(lGeo, cornerLineMat));
  }

  // --- 4. Grounded Coastal Cliff Rock Buttresses & Shore Boulders (anchored solidly into strata/waterline) ---
  const rockLightMat = createToonMaterial({
    color: 0x9b8685,
    rimStrength: 0.48,
    rimColor: 0xffb470,
  });
  const rockDarkMat = createToonMaterial({
    color: 0x766c88,
    rimStrength: 0.38,
    rimColor: 0xffa668,
  });

  // Grounded vertical basalt buttresses hugging the cliff base cleanly down into the water/sand (never perched mid-slope!)
  const cliffRockPlacements = [
    // Promontory sea-cliff foot buttresses (anchored at y = 1.1..2.1 rising into the cliff base)
    { x: 5.55, z: -2.8, y: 1.55, sx: 1.35, sy: 1.65, sz: 1.45, ry: 0.4, dark: false },
    { x: 6.15, z: -0.6, y: 1.42, sx: 1.25, sy: 1.45, sz: 1.35, ry: 1.1, dark: true },
    { x: 5.65, z: 1.55, y: 1.45, sx: 1.25, sy: 1.45, sz: 1.25, ry: 2.0, dark: false },
    { x: 4.55, z: -6.1, y: 1.50, sx: 1.35, sy: 1.60, sz: 1.40, ry: 0.7, dark: true },
    { x: 3.45, z: -9.3, y: 1.55, sx: 1.35, sy: 1.65, sz: 1.50, ry: 1.6, dark: false },
    { x: 2.85, z: -11.0, y: 1.48, sx: 1.15, sy: 1.45, sz: 1.10, ry: 2.4, dark: true },
    // Cove flanking shoreline rock ledges resting solidly on the cove beach/waterline
    { x: -1.85, z: 7.55, y: 1.45, sx: 1.35, sy: 1.35, sz: 1.25, ry: 1.2, dark: true },
    { x: -3.55, z: 9.85, y: 1.50, sx: 1.40, sy: 1.45, sz: 1.35, ry: 0.3, dark: false },
    { x: -3.25, z: 11.2, y: 1.35, sx: 1.10, sy: 1.15, sz: 0.95, ry: 2.2, dark: true },
  ];

  const baseRockGeo = new THREE.DodecahedronGeometry(0.85, 0);
  for (const r of cliffRockPlacements) {
    const mesh = createCelMesh(baseRockGeo, r.dark ? rockDarkMat : rockLightMat, {
      outline: 0.018,
      position: [r.x, r.y, r.z],
      rotation: [0.12, r.ry, -0.08],
      scale: [r.sx, r.sy, r.sz],
    });
    group.add(mesh);
  }

  // --- 5. Carved Stone Steps Leading Down to the Small Cove (通往小海湾的石阶) ---
  const stoneStepMat = createToonMaterial({
    color: 0xc2b6aa,
    rimStrength: 0.38,
    rimColor: 0xffbe7d,
  });
  const stoneStepAltMat = createToonMaterial({
    color: 0xaba09a,
    rimStrength: 0.34,
    rimColor: 0xffb370,
  });
  const postWoodMat = createToonMaterial({
    color: 0x875e42,
    rimStrength: 0.3,
  });
  const ropeMat = createToonMaterial({
    color: 0xd9c298,
    rimStrength: 0.3,
  });

  // Curved path descending smoothly from cliff top (+2.6, +3.7) down to sandy cove (+2.1, +7.9)
  const stepCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.45, 4.18, 3.65),
    new THREE.Vector3(3.15, 3.32, 4.65),
    new THREE.Vector3(3.32, 2.42, 5.75),
    new THREE.Vector3(2.85, 1.72, 6.82),
    new THREE.Vector3(2.35, 1.34, 7.75),
  ]);

  const numSteps = 15;
  const ropePointsRight = [];
  for (let i = 0; i < numSteps; i++) {
    const t = i / (numSteps - 1);
    const pt = stepCurve.getPoint(t);
    const tan = stepCurve.getTangent(t);
    const yaw = Math.atan2(tan.x, tan.z);

    // Wide stone tread + solid stone foundation block underneath so it never floats
    const treadW = 1.18 + Math.sin(i * 1.7) * 0.06;
    const treadH = 0.24;
    const treadD = 0.56;
    const treadGeo = new THREE.BoxGeometry(treadW, treadH, treadD);
    const tread = createCelMesh(treadGeo, i % 2 === 0 ? stoneStepMat : stoneStepAltMat, {
      outline: 0.018,
      edges: true,
      edgeOpacity: 0.4,
      position: [pt.x, pt.y - 0.08, pt.z],
      rotation: [0, yaw, (i % 2 === 0 ? 1 : -1) * 0.015],
    });
    group.add(tread);

    // Stone riser base anchoring cleanly into cliff slope
    const anchorGeo = new THREE.BoxGeometry(treadW * 0.92, 0.85, treadD * 0.88);
    const anchor = new THREE.Mesh(anchorGeo, rockDarkMat);
    anchor.position.set(pt.x, pt.y - 0.52, pt.z);
    anchor.rotation.y = yaw;
    anchor.castShadow = true;
    anchor.receiveShadow = true;
    group.add(anchor);

    // Coastal rope-rail posts along the outer (seaward) side of the stone staircase
    if (i % 3 === 0 || i === numSteps - 1) {
      const sideNormal = new THREE.Vector3(tan.z, 0, -tan.x).normalize();
      // Point toward +X (seaward side)
      if (sideNormal.x < 0) sideNormal.negate();
      const postPos = pt.clone().addScaledVector(sideNormal, 0.62);
      const post = createCelMesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.95, 7),
        postWoodMat,
        {
          outline: 0.015,
          position: [postPos.x, postPos.y + 0.36, postPos.z],
        }
      );
      group.add(post);
      ropePointsRight.push(new THREE.Vector3(postPos.x, postPos.y + 0.72, postPos.z));
    }
  }

  // Draped nautical rope along the stair posts
  if (ropePointsRight.length >= 2) {
    const sagged = [];
    for (let i = 0; i < ropePointsRight.length - 1; i++) {
      const a = ropePointsRight[i];
      const b = ropePointsRight[i + 1];
      sagged.push(a);
      const mid = a.clone().lerp(b, 0.5);
      mid.y -= 0.1;
      sagged.push(mid);
    }
    sagged.push(ropePointsRight[ropePointsRight.length - 1]);
    const ropeCurve = new THREE.CatmullRomCurve3(sagged);
    const ropeGeo = new THREE.TubeGeometry(ropeCurve, 32, 0.028, 6, false);
    const ropeMesh = createCelMesh(ropeGeo, ropeMat, { outline: 0.01 });
    group.add(ropeMesh);
  }

  // Decorative smooth beach pebbles in the small cove
  const pebbleMat = createToonMaterial({ color: 0x7b7485, rimStrength: 0.32 });
  const pebbleCoords = [
    [1.6, 8.4, 0.28], [2.9, 8.9, 0.22], [3.6, 7.9, 0.32], [1.1, 9.6, 0.36],
    [0.4, 8.8, 0.24], [4.1, 9.3, 0.26], [-0.5, 9.8, 0.35],
  ];
  const pebGeo = new THREE.DodecahedronGeometry(1, 0);
  for (const [px, pz, ps] of pebbleCoords) {
    const py = getTerrainHeight(px, pz);
    const peb = createCelMesh(pebGeo, pebbleMat, {
      outline: 0.015,
      position: [px, py + ps * 0.22, pz],
      scale: [ps * 1.3, ps * 0.6, ps],
      rotation: [0.1, px * 1.4, 0.05],
    });
    group.add(peb);
  }

  scene.add(group);
  return { group };
}
