import * as THREE from 'three';
import { createToonMaterial, createCelMesh } from '../materials/toonSystem.js';
import { createWoodPlankTexture, createSignpostBoardTexture } from '../materials/textures.js';
import { getTerrainHeight, getCliffRimX } from '../environment/dioramaBase.js';

/**
 * Builds the cliff-side scenic architecture & Japanese coastal flora:
 * - Wooden boardwalk (木栈道) connecting camp, scenic overlook & cove stairs
 * - Cliff-edge wooden guardrail / fence (崖边护栏)
 * - Scenic overlook bench (观景长椅) facing the sunset sea & lighthouse
 * - Japanese directional wooden signpost (路牌)
 * - Stylized anime coastal pines, bushes, swaying cliff grass tufts & wildflowers
 */
export function buildCliffStructures(scene) {
  const group = new THREE.Group();
  group.name = 'CliffStructures';

  const plankTex = createWoodPlankTexture({
    base: '#ad7a50',
    alt: '#9c6a44',
    grain: '#6e472b',
    seam: '#3d251b',
    planks: 4,
  });
  const boardWoodMat = createToonMaterial({
    color: 0xffffff,
    map: plankTex,
    rimStrength: 0.34,
    rimColor: 0xffb874,
  });
  const railWoodMat = createToonMaterial({
    color: 0x936746,
    rimStrength: 0.36,
    rimColor: 0xffb36c,
  });
  const darkIronMat = createToonMaterial({
    color: 0x2f2b3f,
    rimStrength: 0.25,
  });

  // ==================== 1. WOODEN BOARDWALK (木栈道) ====================
  // Two clean non-overlapping boardwalk runs meeting the elevated cliff-overlook deck:
  // Run A: Camp groundsheet -> Overlook Deck
  // Run B: Overlook Deck -> Top of Stone Cove Steps
  function buildBoardwalkRun(points, numPlanks) {
    const curve = new THREE.CatmullRomCurve3(points);
    const plankGeo = new THREE.BoxGeometry(1.12, 0.065, 0.23);
    for (let i = 0; i < numPlanks; i++) {
      const t = i / (numPlanks - 1);
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const yaw = Math.atan2(tan.x, tan.z);
      const gy = getTerrainHeight(pt.x, pt.z);
      group.add(
        createCelMesh(plankGeo, boardWoodMat, {
          outline: 0.011,
          edges: true,
          edgeOpacity: 0.35,
          position: [pt.x, gy + 0.055, pt.z],
          rotation: [0, yaw, (i % 2 === 0 ? 1 : -1) * 0.006],
        })
      );
    }
  }

  buildBoardwalkRun(
    [
      new THREE.Vector3(1.15, 0, -0.58),
      new THREE.Vector3(2.25, 0, -0.56),
      new THREE.Vector3(3.12, 0, -0.45),
    ],
    8
  );
  buildBoardwalkRun(
    [
      new THREE.Vector3(3.62, 0, 0.92),
      new THREE.Vector3(3.15, 0, 2.15),
      new THREE.Vector3(2.48, 0, 3.35),
    ],
    10
  );

  // Clean raised rectangular wooden viewing deck platform around the cliff overlook bench (zero z-fighting!)
  const deckX = 4.02;
  const deckZ = -0.25;
  const deckY = getTerrainHeight(deckX, deckZ);
  const deckTopY = deckY + 0.12;
  // Support timber skirt underneath deck
  group.add(
    createCelMesh(new THREE.BoxGeometry(1.56, 0.14, 2.14), railWoodMat, {
      outline: 0.012,
      position: [deckX, deckY + 0.04, deckZ],
      rotation: [0, -0.10, 0],
    })
  );
  for (let d = -3; d <= 3; d++) {
    group.add(
      createCelMesh(new THREE.BoxGeometry(1.62, 0.065, 0.27), boardWoodMat, {
        outline: 0.01,
        edges: true,
        edgeOpacity: 0.32,
        position: [deckX + d * 0.03, deckTopY, deckZ + d * 0.30],
        rotation: [0, -0.10, 0],
      })
    );
  }

  // ==================== 2. CLIFF-EDGE GUARDRAIL / FENCE (崖边护栏) ====================
  function buildFenceSegment(zSamples) {
    const posts = [];
    for (const z of zSamples) {
      const x = getCliffRimX(z) - 0.48;
      // Keep well inside square base margins
      if (x < -11.4 || x > 11.4) continue;
      const y = getTerrainHeight(x, z);
      if (y < 3.65) continue;
      posts.push(new THREE.Vector3(x, y, z));
    }

    for (let i = 0; i < posts.length; i++) {
      const p = posts[i];
      // Timber post with bevel cap
      group.add(
        createCelMesh(new THREE.BoxGeometry(0.11, 0.96, 0.11), railWoodMat, {
          outline: 0.014,
          edges: true,
          edgeOpacity: 0.38,
          position: [p.x, p.y + 0.44, p.z],
        })
      );

      // Connect top & middle horizontal rails to next post
      if (i < posts.length - 1) {
        const next = posts[i + 1];
        const diff = new THREE.Vector3().subVectors(next, p);
        const dist = diff.length();
        const mid = p.clone().lerp(next, 0.5);
        const yaw = Math.atan2(diff.x, diff.z);
        const pitch = -Math.atan2(diff.y, Math.hypot(diff.x, diff.z));

        for (const railH of [0.80, 0.44]) {
          group.add(
            createCelMesh(new THREE.BoxGeometry(0.065, 0.075, dist + 0.06), railWoodMat, {
              outline: 0.011,
              position: [mid.x, mid.y + railH, mid.z],
              rotation: [pitch, yaw, 0],
            })
          );
        }
      }
    }
  }

  // North-to-overlook cliff railing (clean open gateway into the stone cove steps around z = 2.6..4.8!)
  buildFenceSegment([-11.2, -9.8, -8.3, -6.8, -5.3, -3.8, -2.3, -0.8, 0.7, 2.05]);
  // Southern cove-rim railing overlooking the sandy cove beach
  buildFenceSegment([4.75, 6.0, 7.2, 8.4, 9.7, 11.0]);

  // ==================== 3. SCENIC OVERLOOK BENCH (观景长椅) ====================
  const benchGroup = new THREE.Group();
  benchGroup.position.set(4.06, deckTopY + 0.032, -0.25);
  // Facing east-southeast out across the sea toward the sailboat & lighthouse!
  benchGroup.rotation.y = Math.PI * 0.5 - 0.10;

  // Cast-iron side leg frames
  for (const bx of [-0.62, 0.62]) {
    benchGroup.add(createCelMesh(new THREE.BoxGeometry(0.06, 0.42, 0.48), darkIronMat, { outline: 0.01, position: [bx, 0.21, 0] }));
    // Curved backrest supports
    benchGroup.add(createCelMesh(new THREE.BoxGeometry(0.055, 0.52, 0.06), darkIronMat, { outline: 0.01, position: [bx, 0.64, -0.22], rotation: [-0.20, 0, 0] }));
    // Armrest bars
    benchGroup.add(createCelMesh(new THREE.BoxGeometry(0.065, 0.045, 0.44), darkIronMat, { outline: 0.008, position: [bx, 0.58, -0.02] }));
  }
  // Wooden seat slats
  for (const sz of [-0.14, 0.0, 0.14]) {
    benchGroup.add(createCelMesh(new THREE.BoxGeometry(1.52, 0.045, 0.11), boardWoodMat, { outline: 0.009, position: [0, 0.43, sz] }));
  }
  // Wooden backrest slats
  for (const [sy, sz] of [[0.62, -0.21], [0.78, -0.24]]) {
    benchGroup.add(createCelMesh(new THREE.BoxGeometry(1.52, 0.11, 0.045), boardWoodMat, { outline: 0.009, position: [0, sy, sz], rotation: [-0.20, 0, 0] }));
  }
  group.add(benchGroup);

  // ==================== 4. JAPANESE COASTAL DIRECTIONAL SIGNPOST (路牌) ====================
  const signX = 2.02;
  const signZ = 2.55;
  const signY = getTerrainHeight(signX, signZ);
  const signGroup = new THREE.Group();
  signGroup.position.set(signX, signY, signZ);
  signGroup.rotation.y = 0.35;

  // Rustic wooden main post + stone collar
  signGroup.add(createCelMesh(new THREE.CylinderGeometry(0.075, 0.09, 2.05, 8), railWoodMat, { outline: 0.016, position: [0, 1.0, 0] }));
  signGroup.add(createCelMesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), railWoodMat, { outline: 0.012, position: [0, 2.04, 0] }));

  // Upper painted directional board ("海岬展望台 →")
  const signTex1 = createSignpostBoardTexture('海岬展望台 →', 'CAPE OVERLOOK', '#f3e7ce', '#2e6485');
  const signBoard1Mat = createToonMaterial({ color: 0xffffff, map: signTex1, rimStrength: 0.32 });
  signGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.18, 0.34, 0.065), signBoard1Mat, {
      outline: 0.012,
      edges: true,
      position: [0.32, 1.66, 0.07],
      rotation: [0, 0.28, 0.03],
    })
  );

  // Lower painted directional board ("潮見の入り江 ↓")
  const signTex2 = createSignpostBoardTexture('潮見の入り江 ↓', 'COVE STEPS 20m', '#f3e7ce', '#c75a45');
  const signBoard2Mat = createToonMaterial({ color: 0xffffff, map: signTex2, rimStrength: 0.32 });
  signGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.10, 0.32, 0.065), signBoard2Mat, {
      outline: 0.012,
      edges: true,
      position: [-0.22, 1.24, -0.07],
      rotation: [0, -0.45, -0.02],
    })
  );
  group.add(signGroup);

  // ==================== 5. STYLIZED ANIME COASTAL PINES, SHRUBS & SWAYING CLIFF GRASS ====================
  const trunkMat = createToonMaterial({ color: 0x6b4b3e, rimStrength: 0.3 });
  const pineLightMat = createToonMaterial({ color: 0x528858, rimStrength: 0.55, rimColor: 0xffb66c });
  const pineMidMat = createToonMaterial({ color: 0x3b6e52, rimStrength: 0.42, rimColor: 0xffaa63 });
  const pineDarkMat = createToonMaterial({ color: 0x2d5448, rimStrength: 0.32 });
  const bushMat = createToonMaterial({ color: 0x5d9157, rimStrength: 0.48, rimColor: 0xffbe74 });

  // Helper: creates a windswept Japanese coastal pine tree (クロマツ) with layered anime foliage puffs!
  function createCoastalPine(x, z, scale = 1.0, leanAngle = 0.22) {
    const tGroup = new THREE.Group();
    const gy = getTerrainHeight(x, z);
    tGroup.position.set(x, gy - 0.05, z);
    tGroup.scale.setScalar(scale);

    // Curved sculpted coastal trunk
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.28 * leanAngle, 0.95, 0.12),
      new THREE.Vector3(0.85 * leanAngle, 1.95, -0.15),
      new THREE.Vector3(1.25 * leanAngle, 2.75, -0.05),
    ]);
    tGroup.add(createCelMesh(new THREE.TubeGeometry(trunkCurve, 14, 0.16, 7, false), trunkMat, { outline: 0.02 }));

    // Swept branch arm
    const brCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55 * leanAngle, 1.55, -0.05),
      new THREE.Vector3(-0.45, 1.95, 0.35),
      new THREE.Vector3(-0.95, 2.15, 0.52),
    ]);
    tGroup.add(createCelMesh(new THREE.TubeGeometry(brCurve, 10, 0.075, 6, false), trunkMat, { outline: 0.015 }));

    // Layered flat-bottomed Japanese anime pine cloud clusters (icosahedra squashed gracefully)
    const canopyClusters = [
      { pos: [1.35 * leanAngle, 2.92, -0.05], sc: [1.35, 0.56, 1.22], mat: pineLightMat },
      { pos: [0.62 * leanAngle, 2.68, 0.48], sc: [1.05, 0.48, 0.98], mat: pineMidMat },
      { pos: [1.95 * leanAngle, 2.55, -0.42], sc: [0.98, 0.44, 0.92], mat: pineDarkMat },
      { pos: [-0.95, 2.25, 0.52], sc: [1.02, 0.46, 0.92], mat: pineMidMat },
      { pos: [1.15 * leanAngle, 3.25, -0.10], sc: [0.85, 0.38, 0.80], mat: pineLightMat },
    ];
    const puffGeo = new THREE.IcosahedronGeometry(0.85, 1);
    for (const c of canopyClusters) {
      tGroup.add(
        createCelMesh(puffGeo, c.mat, {
          outline: 0.022,
          position: c.pos,
          scale: c.sc,
          rotation: [0.08, c.pos[0], -0.06],
        })
      );
    }
    return tGroup;
  }

  // Place coastal pines framing the back-left & far-left without blocking any hero RV or interior sightline!
  group.add(createCoastalPine(-9.4, -9.2, 1.18, 0.72));
  group.add(createCoastalPine(-10.1, -4.4, 0.92, 0.65));
  group.add(createCoastalPine(-8.4, 6.2, 0.98, 0.55));
  group.add(createCoastalPine(-5.4, -9.6, 0.86, 0.75));

  // Layered multi-puff anime coastal shrubbery clusters nestled organically near trees & edges
  const shrubClusters = [
    [-8.6, -8.2, 1.05], [-10.3, -7.0, 0.92], [-9.3, -3.4, 0.88], [-8.6, 5.2, 0.96],
    [-6.0, 8.4, 0.85], [-4.2, -9.8, 0.92], [-1.4, -9.6, 0.78], [0.8, -8.6, 0.74],
    [-7.9, -5.8, 0.72], [-9.8, 1.6, 0.88],
  ];
  const shrubGeo = new THREE.IcosahedronGeometry(0.50, 1);
  for (const [sx, sz, sc] of shrubClusters) {
    const gy = getTerrainHeight(sx, sz);
    const cl = new THREE.Group();
    cl.position.set(sx, gy, sz);
    const subPuffs = [
      { ox: 0, oy: 0.24, oz: 0, s: [1.15, 0.72, 1.05], mat: bushMat },
      { ox: 0.42, oy: 0.18, oz: 0.22, s: [0.82, 0.56, 0.78], mat: pineMidMat },
      { ox: -0.38, oy: 0.16, oz: -0.20, s: [0.75, 0.52, 0.74], mat: pineLightMat },
    ];
    for (const p of subPuffs) {
      cl.add(
        createCelMesh(shrubGeo, p.mat, {
          outline: 0.016,
          position: [p.ox * sc, p.oy * sc, p.oz * sc],
          scale: [p.s[0] * sc, p.s[1] * sc, p.s[2] * sc],
          rotation: [0, sx + p.ox * 2, 0],
        })
      );
    }
    group.add(cl);
  }

  // Flat stepping stones leading naturally from RV door step to boardwalk & picnic mat
  const stepStoneMat = createToonMaterial({ color: 0xb9afa6, rimStrength: 0.3 });
  const stepStoneCoords = [
    [-1.4, 0.85, 0.34], [-0.75, 1.45, 0.28], [-0.42, 2.05, 0.30],
    [0.25, -0.45, 0.32], [0.72, -0.52, 0.28],
  ];
  for (const [stx, stz, str] of stepStoneCoords) {
    const sty = getTerrainHeight(stx, stz);
    group.add(
      createCelMesh(new THREE.CylinderGeometry(str, str * 1.08, 0.06, 7), stepStoneMat, {
        outline: 0.01,
        position: [stx, sty + 0.025, stz],
        rotation: [0, stx * 1.7, 0],
      })
    );
  }

  // Swaying Golden-Tipped Coastal Grass & Sea-Breeze Reeds along cliff rim & meadow (随风轻摇的岸边草丛)
  const grassBladeMat = createToonMaterial({
    color: 0x79a857,
    rimStrength: 0.45,
    rimColor: 0xffcc7c,
    side: THREE.DoubleSide,
  });
  const grassTipMat = createToonMaterial({
    color: 0x99b864,
    rimStrength: 0.5,
    rimColor: 0xffd280,
    side: THREE.DoubleSide,
  });

  const tuftBladeGeo = new THREE.ConeGeometry(0.045, 0.46, 3);
  tuftBladeGeo.translate(0, 0.23, 0);

  const grassTufts = [];
  const tuftLocations = [
    [4.4, -2.2], [4.7, 0.9], [3.7, 2.3], [1.4, 3.8], [-1.8, 5.6], [-3.8, 7.6],
    [2.6, -6.2], [3.5, -4.4], [-2.2, 4.4], [-5.2, 4.6], [-7.2, 0.4], [-8.4, -1.2],
    [0.6, -6.8], [1.8, -4.8], [3.2, -1.8], [-1.2, -7.8], [-6.4, -7.2], [0.8, 2.1],
    // Cove shoreline coastal reeds
    [3.8, 6.8], [1.4, 7.8], [-0.4, 8.6], [4.5, 4.4],
  ];

  tuftLocations.forEach(([tx, tz], ti) => {
    const gy = getTerrainHeight(tx, tz);
    const tuft = new THREE.Group();
    tuft.position.set(tx, gy - 0.02, tz);
    for (let b = 0; b < 5; b++) {
      const ang = (b / 5) * Math.PI * 2 + ti * 0.5;
      const blade = new THREE.Mesh(tuftBladeGeo, b % 2 === 0 ? grassBladeMat : grassTipMat);
      blade.position.set(Math.cos(ang) * 0.08, 0, Math.sin(ang) * 0.08);
      blade.rotation.set(Math.sin(ang) * 0.28, ang, Math.cos(ang) * 0.28);
      blade.scale.setScalar(0.75 + ((ti + b) % 3) * 0.22);
      blade.castShadow = false;
      tuft.add(blade);
    }
    group.add(tuft);
    grassTufts.push({ tuft, phase: ti * 0.7 });
  });

  // Delicate grounded late-summer anime coastal wildflowers (tiny green leaf base + blossom!)
  const flowerColors = [0xfff5d6, 0xffb36b, 0xf29086, 0xdce6ff];
  const flowerGeo = new THREE.SphereGeometry(0.042, 6, 5);
  const stemGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.12, 4);
  const flowerSpots = [
    [-1.6, 3.8], [-1.3, 4.1], [0.5, 3.9], [0.9, 3.2], [1.6, 1.8],
    [3.1, 0.9], [3.4, -1.4], [2.4, -2.2], [-0.8, 4.6], [-2.8, 3.6],
  ];
  flowerSpots.forEach(([fx, fz], fi) => {
    const gy = getTerrainHeight(fx, fz);
    const fMat = createToonMaterial({
      color: flowerColors[fi % flowerColors.length],
      emissive: flowerColors[fi % flowerColors.length],
      emissiveIntensity: 0.2,
    });
    for (let k = 0; k < 3; k++) {
      const ox = fx + Math.cos(k * 2.1 + fi) * 0.16;
      const oz = fz + Math.sin(k * 2.1 + fi) * 0.16;
      const stem = new THREE.Mesh(stemGeo, grassBladeMat);
      stem.position.set(ox, gy + 0.055, oz);
      group.add(stem);
      const blossom = new THREE.Mesh(flowerGeo, fMat);
      blossom.position.set(ox, gy + 0.12, oz);
      group.add(blossom);
    }
  });

  scene.add(group);

  return {
    group,
    update(elapsed) {
      // Gentle coastal breeze rustling the cliff-edge grass tufts
      for (const g of grassTufts) {
        g.tuft.rotation.z = Math.sin(elapsed * 2.1 + g.phase) * 0.12 + 0.06;
        g.tuft.rotation.x = Math.cos(elapsed * 1.6 + g.phase) * 0.08;
      }
    },
  };
}
