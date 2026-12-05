import * as THREE from 'three';
import { CASE_DIM } from '../constants.js';
import { getSharedTextures } from '../utils/textures.js';
import { createPaperCutSheet } from '../utils/geometry.js';
import { easeOutCubic, lerp } from '../utils/easing.js';

/**
 * World 2: 《森林末班车》 — Layered Paper-Cut + Picture-Book Pop-Up Diorama
 * Creation rules:
 * - Every tree, mountain, shelter wall, bench, rail sleeper, and cloud is a true extruded
 *   cardstock sheet with crisp pale cream cut-paper edges and genuine air gaps between planes
 * - Folded & slotted cardboard construction (scored gable roof, cut-out circular window, notched tabs)
 * - Soft sage-green, warm ivory, and dusty slate-blue matte watercolor paper (zero plastic sheen)
 * - True pop-up book fold reveal/collapse + rigid paper-automaton micro-animations
 */
export function createWorldPaperStation() {
  const { paperBump } = getSharedTextures();

  function makePaperMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      bumpMap: paperBump,
      bumpScale: opts.bumpScale ?? 0.012,
      roughness: opts.roughness ?? 0.96,
      metalness: 0.0,
      envMapIntensity: 0.04,
      flatShading: opts.flatShading ?? false,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0.0,
    });
  }

  const mats = {
    // Pale uncoated cut-cardstock core edge revealed along every extruded perimeter
    paperEdge: makePaperMat(0xf5efe3, { roughness: 0.98, bumpScale: 0.008 }),
    baseIvory: makePaperMat(0xebe4d4),
    meadowLight: makePaperMat(0xc4d2be),
    meadowMid: makePaperMat(0x9fb59f),
    sageLight: makePaperMat(0x97b19b),
    sageMid: makePaperMat(0x74917c),
    sageDeep: makePaperMat(0x526e62),
    pineBlue: makePaperMat(0x546d79),
    slateBlue: makePaperMat(0x667f91),
    slateDark: makePaperMat(0x465b6c),
    creamWall: makePaperMat(0xf0e9da),
    creamShade: makePaperMat(0xdfd6c3),
    kraftTaupe: makePaperMat(0xbca990),
    trunkTaupe: makePaperMat(0x968572),
    signalCoral: makePaperMat(0xc47a66),
    lanternPaper: makePaperMat(0xfae09d, {
      emissive: 0xf0ba5d,
      emissiveIntensity: 1.05,
    }),
    // Lid tunnel-book mountain tiers (richer twilight blue sky so ivory moon & clouds pop crisply!)
    skyPaper: makePaperMat(0x9fb5c4),
    mtnFar: makePaperMat(0x88a1b1),
    mtnMid: makePaperMat(0x749099),
    mtnNear: makePaperMat(0x63837b),
    mtnFront: makePaperMat(0x4b6a61),
    cloudPaper: makePaperMat(0xf7f3ea),
    moonPaper: makePaperMat(0xfcf4dc, { emissive: 0xebd79c, emissiveIntensity: 0.32 }),
    // Crisp flat-shaded warm parchment origami cat materials (stands out clearly against cream station!)
    origamiWhite: makePaperMat(0xe5d3b8, { flatShading: true }),
    origamiCrease: makePaperMat(0xcbb698, { flatShading: true }),
    origamiScarf: makePaperMat(0x48667c, { flatShading: true }),
    origamiDot: makePaperMat(0x2f3840, { flatShading: true }),
  };

  const stageGroup = new THREE.Group();
  stageGroup.name = 'World2_PaperStation_Stage';

  const lidGroup = new THREE.Group();
  lidGroup.name = 'World2_PaperStation_Lid';

  const heroGroup = new THREE.Group();
  heroGroup.name = 'Paper_Hero';
  const fgGroup = new THREE.Group();
  fgGroup.name = 'Paper_Foreground';
  const backdropGroup = new THREE.Group();
  backdropGroup.name = 'Paper_Backdrop';

  stageGroup.add(heroGroup, fgGroup);
  lidGroup.add(backdropGroup);

  // Track pop-up folding planes so they literally hinge flat/upright like a pop-up book!
  const heroPopPlanes = []; // fold forward/back around X
  const fgPopPlanes = [];

  function registerPopPlane(group, pivotZ, foldDir = 1, targetArray = heroPopPlanes) {
    // Wrap children in a hinge group anchored at Y = FLOOR_Y
    group.position.z = pivotZ;
    targetArray.push({ group, foldDir });
  }

  // ---------------------------------------------------------------------------
  // 1. LAYERED TOPOGRAPHIC WATERCOLOR-PAPER BASEPLATE (exact tray footprint)
  // ---------------------------------------------------------------------------
  const matW = CASE_DIM.INNER_W - 0.08;
  const matD = CASE_DIM.INNER_D - 0.08;

  const baseSheet = new THREE.Mesh(new THREE.BoxGeometry(matW, 0.055, matD), [
    mats.paperEdge, mats.paperEdge, mats.baseIvory, mats.paperEdge, mats.paperEdge, mats.paperEdge,
  ]);
  baseSheet.position.y = 0.0275;
  baseSheet.receiveShadow = true;
  heroGroup.add(baseSheet);

  // Stepped die-cut meadow contour layers resting neatly on base sheet
  // Note: rotation.x = -PI/2 maps shape +Y to world -Z (rear forest) and -Y to world +Z (front track)
  const meadowShape1 = new THREE.Shape();
  meadowShape1.moveTo(-matW * 0.48, matD * 0.47);
  meadowShape1.lineTo(matW * 0.48, matD * 0.47);
  meadowShape1.lineTo(matW * 0.48, -0.58);
  meadowShape1.quadraticCurveTo(1.1, -0.78, -0.3, -0.62);
  meadowShape1.quadraticCurveTo(-1.6, -0.46, -matW * 0.48, -0.68);
  meadowShape1.closePath();

  const meadowLayer1 = createPaperCutSheet(meadowShape1, 0.038, mats.meadowLight, mats.paperEdge, 18);
  meadowLayer1.rotation.x = -Math.PI / 2;
  meadowLayer1.position.y = 0.074;
  heroGroup.add(meadowLayer1);

  const meadowShape2 = new THREE.Shape();
  meadowShape2.moveTo(-matW * 0.48, matD * 0.47);
  meadowShape2.lineTo(matW * 0.48, matD * 0.47);
  meadowShape2.lineTo(matW * 0.48, 0.42);
  meadowShape2.quadraticCurveTo(0.8, 0.22, -0.9, 0.48);
  meadowShape2.quadraticCurveTo(-2.0, 0.68, -matW * 0.48, 0.38);
  meadowShape2.closePath();

  const meadowLayer2 = createPaperCutSheet(meadowShape2, 0.036, mats.meadowMid, mats.paperEdge, 18);
  meadowLayer2.rotation.x = -Math.PI / 2;
  meadowLayer2.position.y = 0.111;
  heroGroup.add(meadowLayer2);

  const FLOOR_Y = 0.095;

  // ---------------------------------------------------------------------------
  // 2. PAPER-CUT TREE GENERATORS (Distinct Multi-Tier Cutout Silhouettes!)
  // ---------------------------------------------------------------------------
  function makePineCutout(height, width, faceMat, thickness = 0.044) {
    const s = new THREE.Shape();
    const tw = width * 0.10;
    const th = height * 0.18;
    s.moveTo(-tw, 0);
    s.lineTo(tw, 0);
    s.lineTo(tw, th);
    // 3 crisp scalloped pine bough tiers on right side
    s.lineTo(width * 0.50, th);
    s.lineTo(width * 0.24, height * 0.43);
    s.lineTo(width * 0.40, height * 0.43);
    s.lineTo(width * 0.16, height * 0.70);
    s.lineTo(width * 0.27, height * 0.70);
    s.lineTo(0, height);
    // Symmetric left side
    s.lineTo(-width * 0.27, height * 0.70);
    s.lineTo(-width * 0.16, height * 0.70);
    s.lineTo(-width * 0.40, height * 0.43);
    s.lineTo(-width * 0.24, height * 0.43);
    s.lineTo(-width * 0.50, th);
    s.lineTo(-tw, th);
    s.closePath();
    return createPaperCutSheet(s, thickness, faceMat, mats.paperEdge, 8);
  }

  function makeStorybookCanopyTree(height, radius, faceMat, trunkMat, thickness = 0.044) {
    const g = new THREE.Group();
    // Flat die-cut trunk card
    const tShape = new THREE.Shape();
    tShape.moveTo(-0.075, 0);
    tShape.lineTo(0.075, 0);
    tShape.lineTo(0.048, height * 0.56);
    tShape.lineTo(-0.048, height * 0.56);
    tShape.closePath();
    const trunk = createPaperCutSheet(tShape, thickness * 0.9, trunkMat, mats.paperEdge, 6);
    g.add(trunk);

    // Scalloped cloud-like storybook paper leaf crown with a delicate die-cut leaf aperture
    const cShape = new THREE.Shape();
    const lobes = 7;
    const cy = height * 0.66;
    for (let i = 0; i <= lobes * 8; i++) {
      const a = (i / (lobes * 8)) * Math.PI * 2;
      const r = radius * (0.86 + 0.16 * Math.abs(Math.sin(a * lobes * 0.5)));
      const x = Math.cos(a) * r * 1.08;
      const y = cy + Math.sin(a) * r * 0.92;
      if (i === 0) cShape.moveTo(x, y);
      else cShape.lineTo(x, y);
    }
    const crown = createPaperCutSheet(cShape, thickness, faceMat, mats.paperEdge, 14);
    crown.position.z = 0.025; // slight proud paper-layer offset for crisp contact shadow!
    g.add(crown);
    return g;
  }

  // Slotted intersecting cross-card pine tree (visible 3D paperboard craft from ALL angles!)
  function makeSlottedCrossTree(height, width, faceMat, thickness = 0.04) {
    const g = new THREE.Group();
    const cardA = makePineCutout(height, width, faceMat, thickness);
    const cardB = makePineCutout(height * 0.96, width * 0.92, faceMat, thickness);
    cardB.rotation.y = Math.PI / 2;
    g.add(cardA, cardB);
    return g;
  }

  // ---------------------------------------------------------------------------
  // 3. SPACED MULTI-PLANE PAPER FOREST (Clear air gaps visible from oblique angles!)
  // ---------------------------------------------------------------------------
  const swayingFoliage = [];

  // Depth Plane A (Rearmost stage plane: Z = -1.52)
  const rearForestPlane = new THREE.Group();
  rearForestPlane.position.y = FLOOR_Y + 0.03;
  [
    [-2.22, 1.98, 0.95, mats.pineBlue],
    [-1.45, 2.28, 1.05, mats.sageDeep],
    [-0.55, 1.82, 0.88, mats.pineBlue],
    [0.52, 2.18, 1.02, mats.sageDeep],
    [1.48, 2.34, 1.08, mats.pineBlue],
    [2.26, 1.90, 0.90, mats.sageDeep],
  ].forEach(([tx, th, tw, tm]) => {
    const tree = makePineCutout(th, tw, tm, 0.048);
    tree.position.x = tx;
    rearForestPlane.add(tree);
  });
  registerPopPlane(rearForestPlane, -1.52, 1, heroPopPlanes);
  heroGroup.add(rearForestPlane);

  // Depth Plane B (Mid-rear spaced 0.48 units forward: Z = -1.04)
  const midForestPlane = new THREE.Group();
  midForestPlane.position.y = FLOOR_Y + 0.03;
  const canopyL = makeStorybookCanopyTree(1.75, 0.48, mats.sageMid, mats.trunkTaupe, 0.045);
  canopyL.position.x = -1.96;
  midForestPlane.add(canopyL);
  swayingFoliage.push({ node: canopyL, amp: 0.022, speed: 0.95, phase: 0.4 });

  const pineMidR = makePineCutout(1.92, 0.92, mats.sageMid, 0.046);
  pineMidR.position.x = 1.92;
  midForestPlane.add(pineMidR);

  const canopyMidC = makeStorybookCanopyTree(1.58, 0.42, mats.sageLight, mats.trunkTaupe, 0.044);
  canopyMidC.position.x = 1.12;
  midForestPlane.add(canopyMidC);
  swayingFoliage.push({ node: canopyMidC, amp: 0.026, speed: 0.8, phase: 2.1 });

  registerPopPlane(midForestPlane, -1.04, 1, heroPopPlanes);
  heroGroup.add(midForestPlane);

  // Framing Proscenium Cross-Slotted Paper Trees (Left & Right Midground, Z = -0.18 & +0.32)
  const sideTreeL = new THREE.Group();
  sideTreeL.position.set(-2.22, FLOOR_Y, 0.16);
  const crossL = makeSlottedCrossTree(1.48, 0.78, mats.sageLight, 0.038);
  sideTreeL.add(crossL);
  heroGroup.add(sideTreeL);

  const sideTreeR = new THREE.Group();
  sideTreeR.position.set(2.26, FLOOR_Y, -0.22);
  const crossR = makeSlottedCrossTree(1.56, 0.80, mats.sageMid, 0.038);
  sideTreeR.add(crossR);
  heroGroup.add(sideTreeR);

  // ---------------------------------------------------------------------------
  // 4. HERO: FOLDED PAPERBOARD FOREST WAITING SHELTER (Center-Left)
  // ---------------------------------------------------------------------------
  const shelterPlane = new THREE.Group();
  shelterPlane.position.set(-0.36, FLOOR_Y, -0.16);
  heroGroup.add(shelterPlane);

  // Stepped cream paperboard station platform deck
  const platLower = new THREE.Mesh(
    new THREE.BoxGeometry(2.86, 0.08, 1.32),
    [mats.paperEdge, mats.paperEdge, mats.creamShade, mats.paperEdge, mats.paperEdge, mats.paperEdge]
  );
  platLower.position.set(0.18, 0.04, 0.08);
  platLower.castShadow = true;
  platLower.receiveShadow = true;
  shelterPlane.add(platLower);

  const platTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.74, 0.06, 1.20),
    [mats.paperEdge, mats.paperEdge, mats.creamWall, mats.paperEdge, mats.paperEdge, mats.paperEdge]
  );
  platTop.position.set(0.18, 0.11, 0.06);
  platTop.castShadow = true;
  platTop.receiveShadow = true;
  shelterPlane.add(platTop);

  // Subtle folded plank relief strips on platform deck
  for (let p = -3; p <= 3; p++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.008, 0.022), mats.creamShade);
    strip.position.set(0.18, 0.144, 0.06 + p * 0.16);
    shelterPlane.add(strip);
  }

  const PLAT_Y = 0.14;

  // Back wall of shelter with TRUE die-cut circular storybook window opening!
  const backW = 1.92;
  const backH = 1.24;
  const backShape = new THREE.Shape();
  backShape.moveTo(-backW * 0.5, 0);
  backShape.lineTo(backW * 0.5, 0);
  backShape.lineTo(backW * 0.5, backH);
  backShape.lineTo(-backW * 0.5, backH);
  backShape.closePath();

  const winHole = new THREE.Path();
  winHole.absarc(0, 0.72, 0.28, 0, Math.PI * 2, true);
  backShape.holes.push(winHole);

  const backWall = createPaperCutSheet(backShape, 0.048, mats.creamWall, mats.paperEdge, 22);
  backWall.position.set(-0.18, PLAT_Y, -0.38);
  shelterPlane.add(backWall);

  // Delicate cut-paper window cross mullions & circular paper frame
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.056), mats.slateBlue);
  mullionV.position.set(-0.18, PLAT_Y + 0.72, -0.38);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.032, 0.056), mats.slateBlue);
  mullionH.position.set(-0.18, PLAT_Y + 0.72, -0.38);
  shelterPlane.add(mullionV, mullionH);

  // Twin slotted paper side walls with angled cutaway & decorative notch
  const sideShape = new THREE.Shape();
  sideShape.moveTo(0, 0);
  sideShape.lineTo(0.84, 0);
  sideShape.lineTo(0.84, 0.58);
  sideShape.lineTo(0.68, 1.24);
  sideShape.lineTo(0, 1.24);
  sideShape.closePath();
  const sideWinHole = new THREE.Path();
  sideWinHole.moveTo(0.24, 0.56);
  sideWinHole.lineTo(0.58, 0.56);
  sideWinHole.lineTo(0.58, 1.02);
  sideWinHole.lineTo(0.24, 1.02);
  sideWinHole.closePath();
  sideShape.holes.push(sideWinHole);

  [-0.94, 0.94].forEach((sx) => {
    const wall = createPaperCutSheet(sideShape, 0.044, mats.creamShade, mats.paperEdge, 8);
    wall.rotation.y = -Math.PI / 2;
    wall.position.set(-0.18 + sx, PLAT_Y, -0.38);
    shelterPlane.add(wall);
  });

  // Twin crisp front folded paper posts
  [-0.92, 0.92].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.24, 0.06), [
      mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.slateBlue, mats.slateBlue,
    ]);
    post.position.set(-0.18 + px, PLAT_Y + 0.62, 0.44);
    post.castShadow = true;
    shelterPlane.add(post);
  });

  // Folded scored paperboard pitched gable roof (two distinct planar sheets + ridge cap + scalloped trim!)
  const roofGroup = new THREE.Group();
  roofGroup.position.set(-0.18, PLAT_Y + 1.50, 0.04);
  shelterPlane.add(roofGroup);

  const roofSlopeAngle = 0.42;
  const roofPanelLen = 0.84;
  const roofPanelW = 2.28;

  const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(roofPanelW, 0.046, roofPanelLen), [
    mats.paperEdge, mats.paperEdge, mats.slateBlue, mats.creamWall, mats.paperEdge, mats.paperEdge,
  ]);
  frontSlope.rotation.x = roofSlopeAngle;
  frontSlope.position.set(0, -Math.sin(roofSlopeAngle) * roofPanelLen * 0.46, Math.cos(roofSlopeAngle) * roofPanelLen * 0.46);
  frontSlope.castShadow = true;
  frontSlope.receiveShadow = true;
  roofGroup.add(frontSlope);

  const backSlope = new THREE.Mesh(new THREE.BoxGeometry(roofPanelW, 0.046, roofPanelLen), [
    mats.paperEdge, mats.paperEdge, mats.slateDark, mats.creamWall, mats.paperEdge, mats.paperEdge,
  ]);
  backSlope.rotation.x = -roofSlopeAngle;
  backSlope.position.set(0, -Math.sin(roofSlopeAngle) * roofPanelLen * 0.46, -Math.cos(roofSlopeAngle) * roofPanelLen * 0.46);
  backSlope.castShadow = true;
  backSlope.receiveShadow = true;
  roofGroup.add(backSlope);

  // Folded triangular paperboard gable filler plates at left & right ends
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-0.56, 0);
  gableShape.lineTo(0.56, 0);
  gableShape.lineTo(0, 0.30);
  gableShape.closePath();
  [-0.94, 0.94].forEach((gx) => {
    const gMesh = createPaperCutSheet(gableShape, 0.042, mats.creamWall, mats.paperEdge, 6);
    gMesh.rotation.y = Math.PI / 2;
    gMesh.position.set(gx, -0.28, 0);
    roofGroup.add(gMesh);
  });

  // Scalloped ivory cut-paper fascia hanging delicately beneath front roof eave
  const fasciaShape = new THREE.Shape();
  const fW = roofPanelW - 0.08;
  fasciaShape.moveTo(-fW * 0.5, 0.09);
  fasciaShape.lineTo(fW * 0.5, 0.09);
  fasciaShape.lineTo(fW * 0.5, 0);
  const scallops = 10;
  const sw = fW / scallops;
  for (let i = scallops - 1; i >= 0; i--) {
    const x1 = -fW * 0.5 + (i + 1) * sw;
    const xm = -fW * 0.5 + (i + 0.5) * sw;
    const x0 = -fW * 0.5 + i * sw;
    fasciaShape.quadraticCurveTo(xm, -0.075, x0, 0);
  }
  fasciaShape.closePath();
  const fascia = createPaperCutSheet(fasciaShape, 0.028, mats.creamWall, mats.paperEdge, 10);
  fascia.position.set(0, -0.37, 0.72);
  roofGroup.add(fascia);

  // Folded paperboard waiting bench inside shelter
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.30), [
    mats.paperEdge, mats.paperEdge, mats.kraftTaupe, mats.paperEdge, mats.paperEdge, mats.paperEdge,
  ]);
  benchSeat.position.set(-0.18, PLAT_Y + 0.28, -0.14);
  benchSeat.castShadow = true;
  benchSeat.receiveShadow = true;
  shelterPlane.add(benchSeat);

  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.036), [
    mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.kraftTaupe, mats.kraftTaupe,
  ]);
  benchBack.position.set(-0.18, PLAT_Y + 0.44, -0.28);
  benchBack.rotation.x = -0.14;
  benchBack.castShadow = true;
  shelterPlane.add(benchBack);

  [-0.64, 0.28].forEach((bx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.26), mats.trunkTaupe);
    leg.position.set(bx, PLAT_Y + 0.14, -0.14);
    leg.castShadow = true;
    shelterPlane.add(leg);
  });

  // Origami paper dusk lantern suspended under shelter roof ridge
  const paperLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.lanternPaper);
  paperLantern.scale.set(0.88, 1.15, 0.88);
  paperLantern.position.set(-0.18, PLAT_Y + 1.16, 0.18);
  shelterPlane.add(paperLantern);

  // Station Signpost + Storybook Paper Clock on right side of platform
  const signGroup = new THREE.Group();
  signGroup.position.set(1.18, PLAT_Y, 0.14);
  shelterPlane.add(signGroup);

  const signPost = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.38, 0.046), [
    mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.slateDark, mats.slateDark,
  ]);
  signPost.position.y = 0.69;
  signPost.castShadow = true;
  signGroup.add(signPost);

  // Rounded cut-paper station board with clean pine-tree emblem (no blurry text!)
  const boardShape = new THREE.Shape();
  const bw = 0.62, bh = 0.34, br = 0.06;
  boardShape.moveTo(-bw * 0.5 + br, -bh * 0.5);
  boardShape.lineTo(bw * 0.5 - br, -bh * 0.5);
  boardShape.quadraticCurveTo(bw * 0.5, -bh * 0.5, bw * 0.5, -bh * 0.5 + br);
  boardShape.lineTo(bw * 0.5, bh * 0.5 - br);
  boardShape.quadraticCurveTo(bw * 0.5, bh * 0.5, bw * 0.5 - br, bh * 0.5);
  boardShape.lineTo(-bw * 0.5 + br, bh * 0.5);
  boardShape.quadraticCurveTo(-bw * 0.5, bh * 0.5, -bw * 0.5, bh * 0.5 - br);
  boardShape.lineTo(-bw * 0.5, -bh * 0.5 + br);
  boardShape.quadraticCurveTo(-bw * 0.5, -bh * 0.5, -bw * 0.5 + br, -bh * 0.5);

  const signBoard = createPaperCutSheet(boardShape, 0.036, mats.creamWall, mats.paperEdge, 10);
  signBoard.position.set(0, 1.04, 0.038);
  signGroup.add(signBoard);

  // Tiny embossed cut-paper pine & moon emblem on the station board
  const miniPine = makePineCutout(0.20, 0.14, mats.sageDeep, 0.018);
  miniPine.position.set(-0.12, 0.94, 0.064);
  signGroup.add(miniPine);

  const miniLine1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.016), mats.slateBlue);
  miniLine1.position.set(0.11, 1.08, 0.064);
  const miniLine2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.016), mats.sageMid);
  miniLine2.position.set(0.08, 1.01, 0.064);
  signGroup.add(miniLine1, miniLine2);

  // Paper-cut round station clock perched atop the signpost
  const clockShape = new THREE.Shape();
  clockShape.absarc(0, 0, 0.17, 0, Math.PI * 2, false);
  const clockRim = createPaperCutSheet(clockShape, 0.044, mats.slateDark, mats.paperEdge, 20);
  clockRim.position.set(0, 1.44, 0.015);
  signGroup.add(clockRim);

  const faceShape = new THREE.Shape();
  faceShape.absarc(0, 0, 0.135, 0, Math.PI * 2, false);
  const clockFace = createPaperCutSheet(faceShape, 0.02, mats.creamWall, mats.paperEdge, 18);
  clockFace.position.set(0, 1.44, 0.042);
  signGroup.add(clockFace);

  // Last-train clock hands (11:55!)
  const handH = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.085, 0.014), mats.slateDark);
  handH.position.set(-0.018, 1.47, 0.056);
  handH.rotation.z = 0.45;
  const handM = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.105, 0.014), mats.signalCoral);
  handM.position.set(0.022, 1.478, 0.058);
  handM.rotation.z = -0.35;
  signGroup.add(handH, handM);

  // ---------------------------------------------------------------------------
  // 5. FOREGROUND: SHORT PAPER-CUT RAILWAY TRACK, SEMAPHORE SIGNAL & FERNS
  // ---------------------------------------------------------------------------
  const trackGroup = new THREE.Group();
  trackGroup.position.set(0, 0.056, 1.18);
  fgGroup.add(trackGroup);

  // Stepped pale paper gravel bed
  const gravelBed = new THREE.Mesh(
    new THREE.BoxGeometry(5.16, 0.036, 0.78),
    [mats.paperEdge, mats.paperEdge, mats.creamShade, mats.paperEdge, mats.paperEdge, mats.paperEdge]
  );
  gravelBed.position.y = 0.018;
  gravelBed.receiveShadow = true;
  trackGroup.add(gravelBed);

  // 17 crisp cut-cardstock railway sleepers with visible pale cut edges
  const sleeperGeo = new THREE.BoxGeometry(0.11, 0.034, 0.62);
  const sleeperMats = [mats.paperEdge, mats.paperEdge, mats.trunkTaupe, mats.paperEdge, mats.paperEdge, mats.paperEdge];
  for (let i = -8; i <= 8; i++) {
    const sleeper = new THREE.Mesh(sleeperGeo, sleeperMats);
    sleeper.position.set(i * 0.295, 0.052, 0);
    sleeper.castShadow = true;
    sleeper.receiveShadow = true;
    trackGroup.add(sleeper);
  }

  // Twin folded slate-blue cardstock rails resting cleanly atop sleepers
  [-0.20, 0.20].forEach((rz) => {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(5.04, 0.044, 0.042),
      [mats.paperEdge, mats.paperEdge, mats.slateDark, mats.paperEdge, mats.slateBlue, mats.slateBlue]
    );
    rail.position.set(0, 0.088, rz);
    rail.castShadow = true;
    rail.receiveShadow = true;
    trackGroup.add(rail);
  });

  // Charming cut-paper railway semaphore signal post at right end of track
  const signalPlane = new THREE.Group();
  signalPlane.position.set(2.04, FLOOR_Y, 0.68);
  fgGroup.add(signalPlane);
  fgPopPlanes.push({ group: signalPlane, foldDir: -1 });

  const sigPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.18, 0.042),
    [mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.paperEdge, mats.slateDark, mats.slateDark]
  );
  sigPost.position.y = 0.59;
  sigPost.castShadow = true;
  signalPlane.add(sigPost);

  const signalArmPivot = new THREE.Group();
  signalArmPivot.position.set(0, 1.06, 0.038);
  const armShape = new THREE.Shape();
  armShape.moveTo(-0.04, -0.055);
  armShape.lineTo(0.46, -0.045);
  armShape.lineTo(0.46, 0.045);
  armShape.lineTo(-0.04, 0.055);
  armShape.closePath();
  const sigArm = createPaperCutSheet(armShape, 0.028, mats.signalCoral, mats.paperEdge, 6);
  signalArmPivot.add(sigArm);

  const sigStripe = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.095, 0.034), mats.creamWall);
  sigStripe.position.x = 0.28;
  signalArmPivot.add(sigStripe);

  const sigPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.048, 12), mats.creamWall);
  sigPin.rotation.x = Math.PI / 2;
  signalArmPivot.add(sigPin);
  signalPlane.add(signalArmPivot);

  // Foreground die-cut paper fern fronds framing bottom corners
  function makeFernCluster(fx, fz, faceMat) {
    const fgCluster = new THREE.Group();
    fgCluster.position.set(fx, 0.055, fz);
    [-0.28, 0.04, 0.34].forEach((rot, idx) => {
      const fShape = new THREE.Shape();
      const h = 0.38 + (idx === 1 ? 0.14 : 0);
      fShape.moveTo(-0.03, 0);
      fShape.quadraticCurveTo(-0.14, h * 0.45, 0, h);
      fShape.quadraticCurveTo(0.14, h * 0.45, 0.03, 0);
      fShape.closePath();
      const leaf = createPaperCutSheet(fShape, 0.026, faceMat, mats.paperEdge, 10);
      leaf.position.set((idx - 1) * 0.14, 0, idx * 0.04);
      leaf.rotation.z = rot;
      fgCluster.add(leaf);
      if (idx === 1) {
        swayingFoliage.push({ node: leaf, amp: 0.055, speed: 1.15, phase: fx });
      }
    });
    fgGroup.add(fgCluster);
    fgPopPlanes.push({ group: fgCluster, foldDir: -1 });
  }
  makeFernCluster(-2.22, 1.56, mats.sageMid);
  makeFernCluster(2.24, 1.58, mats.sageLight);

  // ---------------------------------------------------------------------------
  // 6. HIDDEN CLUE: CRISP ORIGAMI / FOLDED-PAPER CAT (On left corner of platform!)
  // ---------------------------------------------------------------------------
  const origamiCat = new THREE.Group();
  origamiCat.name = 'Cat_Origami';
  // Resting cleanly on the open front-left platform edge for crisp readable origami silhouette
  origamiCat.position.set(-1.14, FLOOR_Y + PLAT_Y, 0.36);
  origamiCat.rotation.y = 0.48;
  origamiCat.scale.setScalar(1.06);
  fgGroup.add(origamiCat);

  // Faceted origami triangular pyramid sitting body (strict flat-shaded planar paper folds!)
  const origBodyGeo = new THREE.ConeGeometry(0.155, 0.34, 4);
  origBodyGeo.rotateY(Math.PI / 4);
  const origBody = new THREE.Mesh(origBodyGeo, mats.origamiWhite);
  origBody.position.y = 0.17;
  origBody.castShadow = true;
  origamiCat.add(origBody);

  // Folded origami chest crease panel
  const chestFold = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 3), mats.origamiCrease);
  chestFold.position.set(0, 0.12, 0.05);
  origamiCat.add(chestFold);

  // Sharp faceted origami cat head (low-poly diamond octahedron)
  const origHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.112, 0), mats.origamiWhite);
  origHead.scale.set(1.08, 0.92, 0.88);
  origHead.position.set(0, 0.34, 0.025);
  origHead.castShadow = true;
  origamiCat.add(origHead);

  // Crisp folded triangular paper ears + minimal origami eyes
  [-0.068, 0.068].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.095, 3), mats.origamiWhite);
    ear.position.set(ex, 0.435, 0.015);
    ear.rotation.z = ex < 0 ? 0.22 : -0.22;
    ear.castShadow = true;
    origamiCat.add(ear);

    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.01), mats.origamiDot);
    eye.position.set(ex * 0.62, 0.345, 0.118);
    eye.rotation.z = Math.PI / 4;
    origamiCat.add(eye);
  });

  // Folded dusty-blue origami scarf collar & sharp triangular folded flap
  const origScarf = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.115, 0.055, 4), mats.origamiScarf);
  origScarf.rotation.y = Math.PI / 4;
  origScarf.position.set(0, 0.245, 0.02);
  origamiCat.add(origScarf);

  const scarfFlap = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.135, 3), mats.origamiScarf);
  scarfFlap.rotation.set(Math.PI - 0.18, 0.2, -0.26);
  scarfFlap.position.set(0.065, 0.18, 0.095);
  origamiCat.add(scarfFlap);

  // Crisp angular folded paper tail (2 straight folded cardstock segments!)
  const origTailPivot = new THREE.Group();
  origTailPivot.position.set(0, 0.06, -0.09);
  const tSeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.22, 0.026), mats.origamiCrease);
  tSeg1.position.set(0, 0.09, -0.06);
  tSeg1.rotation.x = -0.52;
  tSeg1.castShadow = true;
  const tSeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.19, 0.024), mats.origamiWhite);
  tSeg2.position.set(0, 0.25, -0.085);
  tSeg2.rotation.x = 0.28;
  tSeg2.castShadow = true;
  origTailPivot.add(tSeg1, tSeg2);
  origamiCat.add(origTailPivot);

  // ---------------------------------------------------------------------------
  // 7. LID BACKDROP: 5-LAYER TUNNEL-BOOK PAPER MOUNTAINS & SUSPENDED CLOUDS
  // ---------------------------------------------------------------------------
  const lidW = CASE_DIM.LID_INNER_W - 0.08;
  const lidH = CASE_DIM.LID_INNER_D - 0.08;

  const skyBack = new THREE.Mesh(new THREE.BoxGeometry(lidW, lidH, 0.03), mats.skyPaper);
  skyBack.position.z = 0.015;
  skyBack.receiveShadow = true;
  backdropGroup.add(skyBack);

  const lidLayers = [];

  function addPaperMountainTier(points, zOffset, mat) {
    const s = new THREE.Shape();
    const bottomY = -lidH * 0.5 + 0.04;
    s.moveTo(-lidW * 0.49, bottomY);
    points.forEach(([px, py]) => s.lineTo(px, py));
    s.lineTo(lidW * 0.49, bottomY);
    s.closePath();

    const mesh = createPaperCutSheet(s, 0.038, mat, mats.paperEdge, 8);
    mesh.position.z = zOffset;
    backdropGroup.add(mesh);
    lidLayers.push({ mesh, targetZ: zOffset });
  }

  // 4 distinct spaced paper mountain ridges casting layered shadows onto each other!
  addPaperMountainTier(
    [[-2.7, 0.25], [-1.75, 0.98], [-0.72, 0.35], [0.22, 1.18], [1.28, 0.42], [2.12, 0.92], [2.7, 0.30]],
    0.07,
    mats.mtnFar
  );
  addPaperMountainTier(
    [[-2.7, -0.08], [-1.95, 0.48], [-0.95, -0.02], [-0.15, 0.64], [0.95, 0.06], [1.85, 0.55], [2.7, -0.04]],
    0.14,
    mats.mtnMid
  );
  addPaperMountainTier(
    [[-2.7, -0.45], [-1.62, 0.12], [-0.55, -0.35], [0.58, 0.18], [1.65, -0.28], [2.7, -0.42]],
    0.21,
    mats.mtnNear
  );
  addPaperMountainTier(
    [[-2.7, -0.82], [-1.85, -0.42], [-0.95, -0.78], [0.05, -0.46], [1.12, -0.82], [2.05, -0.45], [2.7, -0.78]],
    0.28,
    mats.mtnFront
  );

  // Layered pale ivory crescent paper moon
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 0.30, 0.32, Math.PI * 1.80, false);
  moonShape.absarc(0.12, 0.07, 0.24, Math.PI * 1.72, 0.40, true);
  const paperMoon = createPaperCutSheet(moonShape, 0.032, mats.moonPaper, mats.paperEdge, 16);
  paperMoon.position.set(-1.62, 1.12, 0.10);
  backdropGroup.add(paperMoon);
  lidLayers.push({ mesh: paperMoon, targetZ: 0.10 });

  // Two suspended scalloped paper clouds on rigid automaton pendulum pivots
  function addPaperCloud(cx, cy, cz, scale) {
    const pivot = new THREE.Group();
    pivot.position.set(cx, cy + 0.35, cz);

    const s = new THREE.Shape();
    s.moveTo(-0.52, -0.14);
    s.lineTo(0.52, -0.14);
    s.quadraticCurveTo(0.62, -0.02, 0.46, 0.08);
    s.quadraticCurveTo(0.32, 0.28, 0.10, 0.20);
    s.quadraticCurveTo(-0.08, 0.36, -0.28, 0.18);
    s.quadraticCurveTo(-0.56, 0.20, -0.52, -0.14);
    s.closePath();

    const cloud = createPaperCutSheet(s, 0.036, mats.cloudPaper, mats.paperEdge, 12);
    cloud.position.y = -0.35;
    cloud.scale.setScalar(scale);
    pivot.add(cloud);

    backdropGroup.add(pivot);
    lidLayers.push({ mesh: pivot, targetZ: cz });
    return pivot;
  }

  const paperCloudA = addPaperCloud(-0.35, 1.18, 0.27, 1.0);
  const paperCloudB = addPaperCloud(1.52, 1.02, 0.32, 0.88);

  // ---------------------------------------------------------------------------
  // 8. LOCAL WORLD LIGHTS (Subtle warm dusk lantern + gentle raking paper depth light)
  // ---------------------------------------------------------------------------
  const shelterLamp = new THREE.PointLight(0xffd48a, 0, 4.4, 1.75);
  shelterLamp.position.set(-0.54, FLOOR_Y + PLAT_Y + 1.08, 0.04);
  stageGroup.add(shelterLamp);

  const paperRakingLight = new THREE.PointLight(0xfff4e0, 0, 8.5, 1.3);
  paperRakingLight.position.set(-2.4, 2.8, 2.0);
  stageGroup.add(paperRakingLight);

  return {
    id: 'paper-station',
    stageGroup,
    lidGroup,
    setVisible(visible) {
      stageGroup.visible = visible;
      lidGroup.visible = visible;
      shelterLamp.visible = visible;
      paperRakingLight.visible = visible;
      if (!visible) {
        shelterLamp.intensity = 0;
        paperRakingLight.intensity = 0;
      }
    },
    setLightStrength(t) {
      shelterLamp.intensity = 1.95 * t;
      paperRakingLight.intensity = 1.1 * t;
      mats.lanternPaper.emissiveIntensity = 1.05 * t;
      mats.moonPaper.emissiveIntensity = 0.25 * t;
    },
    setReveal(backdrop01, hero01, fg01) {
      const b = easeOutCubic(backdrop01);
      const h = easeOutCubic(hero01);
      const f = easeOutCubic(fg01);

      // Tunnel-book layered paper expansion out of lid
      for (let i = 0; i < lidLayers.length; i++) {
        lidLayers[i].mesh.position.z = lerp(0.02, lidLayers[i].targetZ, b);
      }
      backdropGroup.scale.set(1, 1, Math.max(0.01, b));

      // Pop-up book hinge unfold! Every vertical paper-cut plane literally folds up from flat!
      const heroFlatAngle = (1 - h) * (Math.PI * 0.49);
      for (let i = 0; i < heroPopPlanes.length; i++) {
        const { group, foldDir } = heroPopPlanes[i];
        group.rotation.x = foldDir * heroFlatAngle;
      }
      heroGroup.scale.set(1, Math.max(0.01, lerp(0.08, 1, h)), 1);

      const fgFlatAngle = (1 - f) * (Math.PI * 0.49);
      for (let i = 0; i < fgPopPlanes.length; i++) {
        const { group, foldDir } = fgPopPlanes[i];
        group.rotation.x = foldDir * fgFlatAngle;
      }
      trackGroup.scale.set(1, Math.max(0.01, f), 1);
      origamiCat.scale.setScalar(Math.max(0.005, f));
    },
    update(time, _dt, motionPaused) {
      if (motionPaused || !stageGroup.visible) return;

      // Rigid paper-automaton pendulum rocking on suspended paper clouds (zero rubbery bending!)
      paperCloudA.rotation.z = Math.sin(time * 0.72) * 0.045;
      paperCloudB.rotation.z = Math.sin(time * 0.62 + 1.9) * 0.052;

      // Crisp rigid hinge-pivot tilt on selected paper leaves/canopies
      for (let i = 0; i < swayingFoliage.length; i++) {
        const item = swayingFoliage[i];
        item.node.rotation.z = Math.sin(time * item.speed + item.phase) * item.amp;
      }

      // Occasional crisp mechanical paper semaphore signal blade drop & return
      const sigCycle = time % 9.0;
      let targetArm = 0;
      if (sigCycle > 3.5 && sigCycle < 6.2) {
        const p = Math.min(1, (sigCycle - 3.5) / 0.45);
        targetArm = -0.52 * easeOutCubic(p);
      } else if (sigCycle >= 6.2 && sigCycle < 6.7) {
        const p = Math.min(1, (sigCycle - 6.2) / 0.45);
        targetArm = -0.52 * (1 - easeOutCubic(p));
      }
      signalArmPivot.rotation.z = targetArm;

      // Gentle rigid paper tail tilt on origami cat
      origTailPivot.rotation.z = Math.sin(time * 1.1) * 0.06;
    },
  };
}
