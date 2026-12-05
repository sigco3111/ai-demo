import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CASE_DIM, WORLDS_META } from '../constants.js';
import { getSharedTextures } from '../utils/textures.js';

function createRoundedRectShape(width, height, radius) {
  const s = new THREE.Shape();
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createRoundedRectPath(width, height, radius) {
  const p = new THREE.Path();
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = Math.min(radius, hw, hh);
  p.moveTo(-hw + r, -hh);
  p.lineTo(hw - r, -hh);
  p.quadraticCurveTo(hw, -hh, hw, -hh + r);
  p.lineTo(hw, hh - r);
  p.quadraticCurveTo(hw, hh, hw - r, hh);
  p.lineTo(-hw + r, hh);
  p.quadraticCurveTo(-hw, hh, -hw, hh - r);
  p.lineTo(-hw, -hh + r);
  p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return p;
}

function createHollowShellGeometry(outerW, outerD, innerW, innerD, height, outerR = 0.24, innerR = 0.08, bevel = 0.045) {
  const shape = createRoundedRectShape(outerW - bevel * 2, outerD - bevel * 2, Math.max(0.04, outerR - bevel));
  const hole = createRoundedRectPath(innerW + bevel * 2, innerD + bevel * 2, innerR);
  shape.holes.push(hole);

  const depth = Math.max(0.05, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 14,
  });
  // Rotate so extrusion rises along +Y, starting cleanly at Y = 0 up to Y = height
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();
  return geo;
}

function createSolidLidCapGeometry(width, depth, thickness, radius = 0.24, bevel = 0.045) {
  const shape = createRoundedRectShape(width - bevel * 2, depth - bevel * 2, Math.max(0.04, radius - bevel));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, thickness - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();
  return geo;
}

function tagInteractive(obj, role) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactive = role;
    }
  });
}

export function createSuitcase() {
  const textures = getSharedTextures();

  // Curated vintage suitcase material suite
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x9b6b46,
    map: textures.leatherColor,
    bumpMap: textures.leatherBump,
    bumpScale: 0.018,
    roughness: 0.74,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  const trimLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b2518,
    bumpMap: textures.leatherBump,
    bumpScale: 0.016,
    roughness: 0.66,
    metalness: 0.03,
    envMapIntensity: 0.26,
  });

  const strapLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x573722,
    bumpMap: textures.leatherBump,
    bumpScale: 0.015,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  const cornerLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x462b1c,
    bumpMap: textures.leatherBump,
    bumpScale: 0.02,
    roughness: 0.62,
    metalness: 0.04,
    envMapIntensity: 0.28,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc29b55,
    roughness: 0.36,
    roughnessMap: textures.brassRoughness,
    metalness: 0.86,
    envMapIntensity: 0.92,
  });

  const darkBrassMat = new THREE.MeshStandardMaterial({
    color: 0x7b6032,
    roughness: 0.46,
    roughnessMap: textures.brassRoughness,
    metalness: 0.82,
    envMapIntensity: 0.78,
  });

  const suedeLiningMat = new THREE.MeshStandardMaterial({
    color: 0x2c221b,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.05,
  });

  const enamelMat = new THREE.MeshStandardMaterial({
    color: 0x261f1a,
    roughness: 0.32,
    metalness: 0.2,
    envMapIntensity: 0.5,
  });

  const root = new THREE.Group();
  root.name = 'SuitcaseRoot';

  const { WIDTH: W, DEPTH: D, FEET_HEIGHT, BASE_HEIGHT, LID_HEIGHT, SEAM_Y, HINGE_Z, INNER_W, INNER_D, STAGE_Y } = CASE_DIM;

  // ---------------------------------------------------------------------------
  // 1. BASE SHELL & INTERIOR TRAY
  // ---------------------------------------------------------------------------
  const baseGroup = new THREE.Group();
  baseGroup.name = 'SuitcaseBase';
  root.add(baseGroup);

  // Seamless hollow rounded outer base wall shell (Y = FEET_HEIGHT to SEAM_Y)
  const baseShellGeo = createHollowShellGeometry(W, D, INNER_W, INNER_D, BASE_HEIGHT, 0.24, 0.07, 0.042);
  const baseShell = new THREE.Mesh(baseShellGeo, leatherMat);
  baseShell.position.y = FEET_HEIGHT;
  baseShell.castShadow = true;
  baseShell.receiveShadow = true;
  baseGroup.add(baseShell);

  // Solid bottom floor plug + interior recessed tray surface at exact STAGE_Y
  const floorHeight = STAGE_Y - (FEET_HEIGHT + 0.04);
  const bottomPlug = new THREE.Mesh(
    new RoundedBoxGeometry(W - 0.36, floorHeight, D - 0.36, 2, 0.04),
    suedeLiningMat
  );
  bottomPlug.position.y = FEET_HEIGHT + 0.04 + floorHeight * 0.5;
  bottomPlug.receiveShadow = true;
  baseGroup.add(bottomPlug);

  // Exterior leather bottom panel so underside looks finished if seen at low angles
  const outerBottom = new THREE.Mesh(
    createSolidLidCapGeometry(W - 0.16, D - 0.16, 0.10, 0.20, 0.025),
    trimLeatherMat
  );
  outerBottom.position.y = FEET_HEIGHT;
  outerBottom.castShadow = true;
  outerBottom.receiveShadow = true;
  baseGroup.add(outerBottom);

  // Dark espresso leather edge piping bands around bottom & seam of base
  const pipingGeo = createHollowShellGeometry(W + 0.045, D + 0.045, W - 0.14, D - 0.14, 0.085, 0.25, 0.16, 0.02);
  const baseBottomPiping = new THREE.Mesh(pipingGeo, trimLeatherMat);
  baseBottomPiping.position.y = FEET_HEIGHT + 0.025;
  baseBottomPiping.castShadow = true;
  baseBottomPiping.receiveShadow = true;
  baseGroup.add(baseBottomPiping);

  const baseTopPiping = new THREE.Mesh(pipingGeo, trimLeatherMat);
  baseTopPiping.position.y = SEAM_Y - 0.088;
  baseTopPiping.castShadow = true;
  baseTopPiping.receiveShadow = true;
  baseGroup.add(baseTopPiping);

  // Inner brushed-brass valance rim framing the diorama tray
  const innerRimGeo = createHollowShellGeometry(INNER_W + 0.11, INNER_D + 0.11, INNER_W - 0.01, INNER_D - 0.01, 0.045, 0.09, 0.05, 0.012);
  const baseInnerBrassRim = new THREE.Mesh(innerRimGeo, brassMat);
  baseInnerBrassRim.position.y = SEAM_Y - 0.036;
  baseInnerBrassRim.receiveShadow = true;
  baseGroup.add(baseInnerBrassRim);

  // Four low brass-collared bumper feet resting firmly on studio floor Y = 0
  const footGeo = new THREE.CylinderGeometry(0.14, 0.16, FEET_HEIGHT, 16);
  const footRingGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.026, 16);
  const footOffsets = [
    [-W * 0.41, -D * 0.38],
    [W * 0.41, -D * 0.38],
    [-W * 0.41, D * 0.38],
    [W * 0.41, D * 0.38],
  ];
  footOffsets.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, trimLeatherMat);
    foot.position.set(fx, FEET_HEIGHT * 0.5, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    baseGroup.add(foot);

    const collar = new THREE.Mesh(footRingGeo, darkBrassMat);
    collar.position.set(fx, FEET_HEIGHT - 0.012, fz);
    baseGroup.add(collar);
  });

  // ---------------------------------------------------------------------------
  // 2. REINFORCED CORNER PROTECTORS (4 on base bottom, 4 on lid top)
  // ---------------------------------------------------------------------------
  const rivetGeo = new THREE.SphereGeometry(0.028, 10, 8);

  function addCornerProtector(parent, xSign, zSign, yCenter, isTopLid) {
    const g = new THREE.Group();
    const cornerW = 0.52;
    const cornerH = isTopLid ? 0.24 : 0.28;
    const pad = new THREE.Mesh(
      new RoundedBoxGeometry(cornerW, cornerH, cornerW, 3, 0.09),
      cornerLeatherMat
    );
    pad.castShadow = true;
    pad.receiveShadow = true;
    g.add(pad);

    // Subtle brass corner bumper cap on outer-most vertex
    const cap = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, cornerH * 0.72, 0.24, 2, 0.06),
      brassMat
    );
    cap.position.set(xSign * 0.155, isTopLid ? 0.045 : -0.045, zSign * 0.155);
    cap.castShadow = true;
    g.add(cap);

    // Twin aged-brass studs on exposed leather corner faces
    const studPositions = [
      [xSign * 0.26, 0.0, zSign * 0.02],
      [xSign * 0.02, 0.0, zSign * 0.26],
      [xSign * 0.08, isTopLid ? cornerH * 0.5 : -cornerH * 0.5, zSign * 0.08],
    ];
    studPositions.forEach(([rx, ry, rz]) => {
      const r = new THREE.Mesh(rivetGeo, brassMat);
      r.position.set(rx, ry, rz);
      g.add(r);
    });

    const cx = xSign * (W * 0.5 - cornerW * 0.5 + 0.032);
    const cz = zSign * (D * 0.5 - cornerW * 0.5 + 0.032);
    g.position.set(cx, yCenter, cz);
    parent.add(g);
  }

  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([xs, zs]) => {
    addCornerProtector(baseGroup, xs, zs, FEET_HEIGHT + 0.155, false);
  });

  // ---------------------------------------------------------------------------
  // 3. VERTICAL SADDLE STRAPS ON BASE + BUCKLES
  // ---------------------------------------------------------------------------
  const strapXs = [-1.68, 1.68];
  const strapW = 0.28;
  const strapT = 0.042;

  strapXs.forEach((sx) => {
    // Front vertical strap segment (base)
    const frontStrap = new THREE.Mesh(
      new RoundedBoxGeometry(strapW, BASE_HEIGHT - 0.06, strapT, 2, 0.014),
      strapLeatherMat
    );
    frontStrap.position.set(sx, FEET_HEIGHT + BASE_HEIGHT * 0.5 - 0.01, D * 0.5 + strapT * 0.35);
    frontStrap.castShadow = true;
    frontStrap.receiveShadow = true;
    baseGroup.add(frontStrap);

    // Rear vertical strap segment (base)
    const backStrap = new THREE.Mesh(
      new RoundedBoxGeometry(strapW, BASE_HEIGHT - 0.06, strapT, 2, 0.014),
      strapLeatherMat
    );
    backStrap.position.set(sx, FEET_HEIGHT + BASE_HEIGHT * 0.5 - 0.01, -D * 0.5 - strapT * 0.35);
    backStrap.castShadow = true;
    backStrap.receiveShadow = true;
    baseGroup.add(backStrap);

    // Brass buckle frame on front base strap
    const buckleGroup = new THREE.Group();
    buckleGroup.position.set(sx, FEET_HEIGHT + 0.62, D * 0.5 + strapT + 0.01);

    const bTop = new THREE.Mesh(new RoundedBoxGeometry(strapW + 0.08, 0.042, 0.036, 2, 0.01), brassMat);
    bTop.position.y = 0.11;
    const bBot = bTop.clone();
    bBot.position.y = -0.11;
    const bLeft = new THREE.Mesh(new RoundedBoxGeometry(0.042, 0.25, 0.036, 2, 0.01), brassMat);
    bLeft.position.x = -(strapW * 0.5 + 0.02);
    const bRight = bLeft.clone();
    bRight.position.x = strapW * 0.5 + 0.02;
    const bPin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.19, 8), darkBrassMat);
    bPin.position.set(0, 0.02, 0.015);
    buckleGroup.add(bTop, bBot, bLeft, bRight, bPin);

    // Leather keeper loop just below buckle
    const keeper = new THREE.Mesh(
      new RoundedBoxGeometry(strapW + 0.055, 0.08, 0.06, 2, 0.012),
      trimLeatherMat
    );
    keeper.position.set(0, -0.22, -0.008);
    buckleGroup.add(keeper);

    baseGroup.add(buckleGroup);
  });

  // ---------------------------------------------------------------------------
  // 4. FRONT CARRYING HANDLE & TWIN BRASS LOCK ESCUTCHEONS (Base Side)
  // ---------------------------------------------------------------------------
  const handleGroup = new THREE.Group();
  handleGroup.position.set(0, FEET_HEIGHT + 0.56, D * 0.5 + 0.015);

  // Twin brass saddle mounts + rivets
  [-0.72, 0.72].forEach((hx) => {
    const mount = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.22, 0.055, 2, 0.018), trimLeatherMat);
    mount.position.set(hx, 0, 0.015);
    mount.castShadow = true;
    handleGroup.add(mount);

    const brassBracket = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.16, 0.08, 2, 0.02), brassMat);
    brassBracket.position.set(hx, 0, 0.045);
    brassBracket.castShadow = true;
    handleGroup.add(brassBracket);

    const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 20), brassMat);
    dRing.position.set(hx, 0, 0.10);
    dRing.rotation.y = Math.PI / 2;
    handleGroup.add(dRing);

    const r1 = new THREE.Mesh(rivetGeo, brassMat);
    r1.position.set(hx, 0.065, 0.048);
    const r2 = r1.clone();
    r2.position.y = -0.065;
    handleGroup.add(r1, r2);
  });

  // Sculpted stitched leather arched handle grip
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.72, 0, 0.12),
    new THREE.Vector3(-0.56, -0.02, 0.34),
    new THREE.Vector3(0, -0.03, 0.40),
    new THREE.Vector3(0.56, -0.02, 0.34),
    new THREE.Vector3(0.72, 0, 0.12),
  ]);
  const handleGrip = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 28, 0.072, 12, false), cornerLeatherMat);
  handleGrip.scale.set(1, 0.78, 1);
  handleGrip.castShadow = true;
  handleGrip.receiveShadow = true;
  handleGroup.add(handleGrip);
  tagInteractive(handleGroup, 'caseToggle');
  baseGroup.add(handleGroup);

  // Twin brass lower lock plates on front base (at X = -1.04 and +1.04)
  const latchXs = [-1.04, 1.04];
  latchXs.forEach((lx) => {
    const lockPlate = new THREE.Group();
    lockPlate.position.set(lx, SEAM_Y - 0.17, D * 0.5 + 0.028);

    const plate = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.27, 0.048, 2, 0.015), brassMat);
    plate.castShadow = true;
    lockPlate.add(plate);

    const recess = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.14, 0.02, 2, 0.008), darkBrassMat);
    recess.position.z = 0.022;
    lockPlate.add(recess);

    // Miniature keyhole & push-slide stud
    const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 10), enamelMat);
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(0, -0.02, 0.028);
    lockPlate.add(keyhole);

    const slideBtn = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.045, 0.045, 2, 0.01), brassMat);
    slideBtn.position.set(0, 0.052, 0.032);
    lockPlate.add(slideBtn);

    tagInteractive(lockPlate, 'caseToggle');
    baseGroup.add(lockPlate);
  });

  // ---------------------------------------------------------------------------
  // 5. REAR BRASS BARREL HINGES (Lower Half + Coaxial Knuckle Barrel)
  // ---------------------------------------------------------------------------
  const hingeXs = [-1.85, 1.85];
  hingeXs.forEach((hx) => {
    const lowerLeaf = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.24, 0.045, 2, 0.012), brassMat);
    lowerLeaf.position.set(hx, SEAM_Y - 0.14, HINGE_Z - 0.018);
    lowerLeaf.castShadow = true;
    baseGroup.add(lowerLeaf);

    [-0.14, 0.14].forEach((rx) => {
      const rv = new THREE.Mesh(rivetGeo, darkBrassMat);
      rv.position.set(hx + rx, SEAM_Y - 0.15, HINGE_Z - 0.042);
      baseGroup.add(rv);
    });

    // Exact coaxial barrel resting on the hinge line (SEAM_Y, HINGE_Z)
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.48, 16), brassMat);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(hx, SEAM_Y, HINGE_Z - 0.022);
    barrel.castShadow = true;
    baseGroup.add(barrel);

    // Pin end caps
    [-0.255, 0.255].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), darkBrassMat);
      cap.position.set(hx + ex, SEAM_Y, HINGE_Z - 0.022);
      baseGroup.add(cap);
    });
  });

  // ---------------------------------------------------------------------------
  // 6. RIGHT-SIDE WORLD-SELECTOR BRASS ROTARY DIAL (Signature Interactive Hardware)
  // ---------------------------------------------------------------------------
  const dialAssembly = new THREE.Group();
  dialAssembly.name = 'SideWorldDial';
  // Mounted flush on the right exterior wall (+X = W/2), clearly visible in initial 3/4 view
  dialAssembly.position.set(W * 0.5 + 0.012, FEET_HEIGHT + 0.58, 0.34);
  dialAssembly.rotation.z = -Math.PI / 2; // local +Y now points outward along +X

  // Outer engraved brass dial escutcheon plate
  const dialPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.048, 32), darkBrassMat);
  dialPlate.position.y = 0.02;
  dialPlate.castShadow = true;
  dialPlate.receiveShadow = true;
  dialAssembly.add(dialPlate);

  // Inner brushed brass faceplate ring
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 10, 32), brassMat);
  dialRing.rotation.x = Math.PI / 2;
  dialRing.position.y = 0.046;
  dialAssembly.add(dialRing);

  // Four precision brass detent markers matching the 4 world dial angles
  WORLDS_META.forEach((meta) => {
    // In dial local XZ (with dialAssembly.rotation.z = -PI/2):
    // local +X points DOWN (-Y world), local -X points UP (+Y world), local +Z points FRONT (+Z world)
    const a = meta.dialAngle;
    const r = 0.32;
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), brassMat);
    // Top arc (world +Y) corresponds to local -X; sweep from back (-Z) to front (+Z)
    marker.position.set(-Math.cos(a) * r, 0.054, Math.sin(a) * r);
    dialAssembly.add(marker);
  });

  // Rotating fluted brass selector knob
  const dialKnobPivot = new THREE.Group();
  dialKnobPivot.position.y = 0.05;
  dialAssembly.add(dialKnobPivot);

  const knobCore = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.215, 0.145, 24), brassMat);
  knobCore.position.y = 0.072;
  knobCore.castShadow = true;
  dialKnobPivot.add(knobCore);

  // Tactile knurled flutes around the knob rim
  const fluteGeo = new THREE.BoxGeometry(0.026, 0.12, 0.026);
  for (let i = 0; i < 12; i++) {
    const theta = (i / 12) * Math.PI * 2;
    const flute = new THREE.Mesh(fluteGeo, darkBrassMat);
    flute.position.set(Math.cos(theta) * 0.20, 0.072, Math.sin(theta) * 0.20);
    flute.rotation.y = -theta;
    dialKnobPivot.add(flute);
  }

  // Dark enamel medallion center cap
  const knobCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.024, 24), enamelMat);
  knobCap.position.y = 0.148;
  dialKnobPivot.add(knobCap);

  // Crisp raised brass pointer bar pointing toward local -X at angle 0 (top center)
  const pointerBar = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.042, 0.052, 2, 0.012), brassMat);
  pointerBar.position.set(-0.07, 0.155, 0);
  pointerBar.castShadow = true;
  dialKnobPivot.add(pointerBar);

  // Set initial detent angle to World 0
  dialKnobPivot.rotation.y = WORLDS_META[0].dialAngle;

  tagInteractive(dialAssembly, 'dial');
  baseGroup.add(dialAssembly);

  // ---------------------------------------------------------------------------
  // 7. LID SHELL — PIVOTING STRICTLY AROUND REAR HINGE LINE (0, SEAM_Y, HINGE_Z)
  // ---------------------------------------------------------------------------
  const lidPivot = new THREE.Group();
  lidPivot.name = 'SuitcaseLidPivot';
  lidPivot.position.set(0, SEAM_Y, HINGE_Z);
  root.add(lidPivot);

  // All lid geometry is offset by +D/2 along local +Z so its rear edge sits cleanly on local Z = 0
  const lidCenterZ = D * 0.5;

  // Hollow lid perimeter wall shell (local Y = 0 to LID_HEIGHT)
  const lidWallGeo = createHollowShellGeometry(W, D, INNER_W, INNER_D, LID_HEIGHT, 0.24, 0.07, 0.042);
  const lidWalls = new THREE.Mesh(lidWallGeo, leatherMat);
  lidWalls.position.set(0, 0, lidCenterZ);
  lidWalls.castShadow = true;
  lidWalls.receiveShadow = true;
  lidPivot.add(lidWalls);

  // Outer domed/beveled leather roof cap of the lid (local Y = LID_HEIGHT - 0.18 to LID_HEIGHT)
  const lidRoof = new THREE.Mesh(
    createSolidLidCapGeometry(W - 0.02, D - 0.02, 0.18, 0.24, 0.045),
    leatherMat
  );
  lidRoof.position.set(0, LID_HEIGHT - 0.18, lidCenterZ);
  lidRoof.castShadow = true;
  lidRoof.receiveShadow = true;
  lidPivot.add(lidRoof);

  // Dark suede recessed interior backdrop ceiling (local Y = 0.50, facing -Y into cavity)
  const lidInnerBack = new THREE.Mesh(
    new THREE.BoxGeometry(INNER_W + 0.06, 0.04, INNER_D + 0.06),
    suedeLiningMat
  );
  lidInnerBack.position.set(0, CASE_DIM.LID_BACKDROP_Y + 0.022, lidCenterZ);
  lidInnerBack.receiveShadow = true;
  lidPivot.add(lidInnerBack);

  // Recessed brushed-brass shadowbox frame lining the open lid perimeter
  const lidInnerBrassRim = new THREE.Mesh(innerRimGeo, brassMat);
  lidInnerBrassRim.position.set(0, 0.006, lidCenterZ);
  lidPivot.add(lidInnerBrassRim);

  // Dark espresso leather piping around lid bottom seam and lid top rim
  const lidBottomPiping = new THREE.Mesh(pipingGeo, trimLeatherMat);
  lidBottomPiping.position.set(0, 0.008, lidCenterZ);
  lidBottomPiping.castShadow = true;
  lidPivot.add(lidBottomPiping);

  const lidTopPiping = new THREE.Mesh(pipingGeo, trimLeatherMat);
  lidTopPiping.position.set(0, LID_HEIGHT - 0.09, lidCenterZ);
  lidTopPiping.castShadow = true;
  lidPivot.add(lidTopPiping);

  // 4 reinforced leather & brass top corners on the lid
  const lidCornerGroup = new THREE.Group();
  lidCornerGroup.position.set(0, 0, lidCenterZ);
  lidPivot.add(lidCornerGroup);
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([xs, zs]) => {
    addCornerProtector(lidCornerGroup, xs, zs, LID_HEIGHT - 0.125, true);
  });

  // Upper leather strap segments on lid (front, top, rear) — lift seamlessly with lid!
  strapXs.forEach((sx) => {
    const lidFrontStrap = new THREE.Mesh(
      new RoundedBoxGeometry(strapW, LID_HEIGHT - 0.04, strapT, 2, 0.014),
      strapLeatherMat
    );
    lidFrontStrap.position.set(sx, LID_HEIGHT * 0.5, D + strapT * 0.35);
    lidFrontStrap.castShadow = true;
    lidPivot.add(lidFrontStrap);

    const lidBackStrap = new THREE.Mesh(
      new RoundedBoxGeometry(strapW, LID_HEIGHT - 0.04, strapT, 2, 0.014),
      strapLeatherMat
    );
    lidBackStrap.position.set(sx, LID_HEIGHT * 0.5, -strapT * 0.35);
    lidBackStrap.castShadow = true;
    lidPivot.add(lidBackStrap);

    const lidTopStrap = new THREE.Mesh(
      new RoundedBoxGeometry(strapW, strapT, D + 0.04, 2, 0.014),
      strapLeatherMat
    );
    lidTopStrap.position.set(sx, LID_HEIGHT + strapT * 0.3, lidCenterZ);
    lidTopStrap.castShadow = true;
    lidPivot.add(lidTopStrap);
  });

  // Upper rear brass hinge leaves attached to lidPivot
  hingeXs.forEach((hx) => {
    const upperLeaf = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.22, 0.045, 2, 0.012), brassMat);
    upperLeaf.position.set(hx, 0.13, -0.018);
    upperLeaf.castShadow = true;
    lidPivot.add(upperLeaf);

    [-0.14, 0.14].forEach((rx) => {
      const rv = new THREE.Mesh(rivetGeo, darkBrassMat);
      rv.position.set(hx + rx, 0.14, -0.042);
      lidPivot.add(rv);
    });
  });

  // Animated twin front brass clasps (flip outward before lid lifts!)
  const claspPivots = [];
  latchXs.forEach((lx) => {
    // Upper clasp mount on lid front
    const upperMount = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.16, 0.045, 2, 0.012), brassMat);
    upperMount.position.set(lx, 0.11, D + 0.025);
    upperMount.castShadow = true;
    lidPivot.add(upperMount);

    // Articulated hinged brass hasp tongue
    const claspPivot = new THREE.Group();
    claspPivot.position.set(lx, 0.03, D + 0.048);

    const haspBody = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.21, 0.034, 2, 0.01), brassMat);
    haspBody.position.set(0, -0.085, 0.014);
    haspBody.castShadow = true;
    claspPivot.add(haspBody);

    const haspTip = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.045, 0.052, 2, 0.012), darkBrassMat);
    haspTip.position.set(0, -0.175, 0.008);
    claspPivot.add(haspTip);

    tagInteractive(claspPivot, 'caseToggle');
    lidPivot.add(claspPivot);
    claspPivots.push(claspPivot);
  });

  // ---------------------------------------------------------------------------
  // 8. INTERIOR FOLDING BRASS LID STAYS (Left & Right Mechanical Linkage)
  // ---------------------------------------------------------------------------
  const stays = [];
  const stayArmGeo = new THREE.BoxGeometry(0.024, 0.048, 1.0);
  // Shift arm along +Z from 0 to 1 so scaling Z stretches cleanly from joint A to joint B
  stayArmGeo.translate(0, 0, 0.5);

  [-INNER_W * 0.5 + 0.04, INNER_W * 0.5 - 0.04].forEach((sx) => {
    const stayLower = new THREE.Mesh(stayArmGeo, darkBrassMat);
    const stayUpper = new THREE.Mesh(stayArmGeo, brassMat);
    const jointPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 10), brassMat);
    jointPin.rotation.z = Math.PI / 2;

    baseGroup.add(stayLower, stayUpper, jointPin);
    stays.push({ x: sx, stayLower, stayUpper, jointPin });
  });

  const tmpBasePt = new THREE.Vector3();
  const tmpLidPt = new THREE.Vector3();
  const tmpMid = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();
  const tmpKnee = new THREE.Vector3();

  function updateLidStays(lidAngle) {
    // Base anchor sits inside base wall near rear; lid anchor rotates with lidPivot around (0, SEAM_Y, HINGE_Z)
    const openRatio = Math.min(1, Math.max(0, Math.abs(lidAngle) / Math.abs(CASE_DIM.LID_OPEN_ANGLE)));
    const visible = openRatio > 0.06;

    // Lid local anchor: (x, 0.14, 1.24) relative to lidPivot
    const ly = 0.14;
    const lz = 1.24;
    const cosA = Math.cos(lidAngle);
    const sinA = Math.sin(lidAngle);
    const worldLidY = SEAM_Y + ly * cosA - lz * sinA;
    const worldLidZ = HINGE_Z + ly * sinA + lz * cosA;

    const baseY = SEAM_Y - 0.16;
    const baseZ = HINGE_Z + 1.12;

    stays.forEach(({ x, stayLower, stayUpper, jointPin }) => {
      stayLower.visible = visible;
      stayUpper.visible = visible;
      jointPin.visible = visible;
      if (!visible) return;

      tmpBasePt.set(x, baseY, baseZ);
      tmpLidPt.set(x, worldLidY, worldLidZ);

      const dist = tmpBasePt.distanceTo(tmpLidPt);
      const armLen = 0.85;
      const halfD = Math.min(armLen * 0.995, dist * 0.5);
      const bend = Math.sqrt(Math.max(0.0004, armLen * armLen - halfD * halfD));

      tmpMid.addVectors(tmpBasePt, tmpLidPt).multiplyScalar(0.5);
      tmpDir.subVectors(tmpLidPt, tmpBasePt).normalize();
      // Bend cleanly inward toward rear hinge (-Z, +Y perpendicular in YZ plane)
      tmpKnee.set(x, tmpMid.y + tmpDir.z * bend * 0.65, tmpMid.z - tmpDir.y * bend * 0.65);

      // Lower bar from base anchor to knee
      stayLower.position.copy(tmpBasePt);
      stayLower.lookAt(tmpKnee);
      stayLower.scale.set(1, 1, tmpBasePt.distanceTo(tmpKnee));

      // Upper bar from knee to lid anchor
      stayUpper.position.copy(tmpKnee);
      stayUpper.lookAt(tmpLidPt);
      stayUpper.scale.set(1, 1, tmpKnee.distanceTo(tmpLidPt));

      jointPin.position.copy(tmpKnee);
    });
  }

  // ---------------------------------------------------------------------------
  // 9. SHARED WORLD MOUNT ANCHORS (Stage Base + Lid Backdrop Frame)
  // ---------------------------------------------------------------------------
  const stageContentRoot = new THREE.Group();
  stageContentRoot.name = 'StageContentRoot';
  // Exact top surface of suitcase inner tray
  stageContentRoot.position.set(0, STAGE_Y, 0);
  root.add(stageContentRoot);

  // Lid backdrop coordinate space:
  // X: left (-2.78) to right (+2.78)
  // Y: bottom near hinge (-1.88) to top of open lid (+1.88)
  // Z: outward relief from lid recessed back wall toward viewer (0 to ~0.38)
  const lidContentRoot = new THREE.Group();
  lidContentRoot.name = 'LidContentRoot';
  lidContentRoot.position.set(0, CASE_DIM.LID_BACKDROP_Y, CASE_DIM.LID_BACKDROP_Z);
  lidContentRoot.rotation.x = Math.PI / 2;
  lidPivot.add(lidContentRoot);

  // Initialize closed kinematics
  updateLidStays(0);

  return {
    root,
    lidPivot,
    stageContentRoot,
    lidContentRoot,
    dialKnobPivot,
    setLidAngle(angleRad) {
      lidPivot.rotation.x = angleRad;
      updateLidStays(angleRad);
    },
    setClaspOpen(amount01) {
      // Flip clasps outward cleanly (-0.82 rad around +X lifts bottom tongue toward +Z!)
      const rot = -amount01 * 0.85;
      for (let i = 0; i < claspPivots.length; i++) {
        claspPivots[i].rotation.x = rot;
      }
    },
    setDialAngle(angleRad) {
      // Positive rotation around dial local +Y sweeps pointer (-X) cleanly to (-cos a, 0, +sin a)
      dialKnobPivot.rotation.y = angleRad;
    },
  };
}
