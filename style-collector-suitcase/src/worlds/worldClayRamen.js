import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CASE_DIM } from '../constants.js';
import { getSharedTextures } from '../utils/textures.js';
import { sculptClayGeometry } from '../utils/geometry.js';
import { easeOutCubic, quantizeTime, lerp } from '../utils/easing.js';

/**
 * World 1: 《雨夜一碗面》 — Handcrafted Clay + Stop-Motion
 * Creation rules:
 * - Soft plump silhouettes sculpted with controlled low-frequency organic undulation
 * - Matte polymer/terracotta clay surfaces (roughness 0.90-0.96); ONLY rain puddles reflect light
 * - Strong warm amber stall light vs cool slate-blue rainy night contrast
 * - Subtle stop-motion stepped micro-animations (~7 fps) while camera remains buttery 60 fps
 */
export function createWorldClayRamen() {
  const { clayBump } = getSharedTextures();

  function makeClayMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      bumpMap: clayBump,
      bumpScale: opts.bumpScale ?? 0.016,
      roughness: opts.roughness ?? 0.92,
      metalness: 0.0,
      envMapIntensity: opts.envMapIntensity ?? 0.07,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0.0,
    });
  }

  // Curated rainy-night clay palette
  const mats = {
    streetBase: makeClayMat(0x2d3746, { roughness: 0.93 }),
    stoneA: makeClayMat(0x3c485a, { roughness: 0.90 }),
    stoneB: makeClayMat(0x333e4e, { roughness: 0.92 }),
    puddle: new THREE.MeshStandardMaterial({
      color: 0x1b2636,
      roughness: 0.06,
      metalness: 0.16,
      envMapIntensity: 1.0,
    }),
    puddleGlow: new THREE.MeshBasicMaterial({
      color: 0xffb95c,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
    plasterWall: makeClayMat(0xe0cfb6, { roughness: 0.94 }),
    warmTimber: makeClayMat(0x8e5f3c, { roughness: 0.90 }),
    darkTimber: makeClayMat(0x523928, { roughness: 0.91 }),
    roofTile: makeClayMat(0x7c4c3f, { roughness: 0.92 }),
    roofRidge: makeClayMat(0x633c32, { roughness: 0.92 }),
    norenRed: makeClayMat(0xb24a3a, { roughness: 0.94 }),
    norenCrest: makeClayMat(0xf0e3cb, { roughness: 0.94 }),
    bowlIndigo: makeClayMat(0x2d4363, { roughness: 0.80, envMapIntensity: 0.15 }),
    brothGold: makeClayMat(0xe3a142, { roughness: 0.36, envMapIntensity: 0.35 }),
    noodleCream: makeClayMat(0xf4e3b8, { roughness: 0.88 }),
    eggWhite: makeClayMat(0xf7f2e8, { roughness: 0.86 }),
    eggYolk: makeClayMat(0xf0932b, { roughness: 0.48 }),
    narutoPink: makeClayMat(0xe58695, { roughness: 0.88 }),
    scallionGreen: makeClayMat(0x5f944f, { roughness: 0.88 }),
    noriDark: makeClayMat(0x243025, { roughness: 0.92 }),
    steamClay: makeClayMat(0xf5efe6, { roughness: 0.95, bumpScale: 0.01 }),
    lanternGlow: makeClayMat(0xffd796, {
      roughness: 0.86,
      emissive: 0xffa642,
      emissiveIntensity: 1.35,
    }),
    lanternCap: makeClayMat(0x3a2a24, { roughness: 0.9 }),
    umbrellaOchre: makeClayMat(0xc79546, { roughness: 0.91 }),
    poleDark: makeClayMat(0x4a4548, { roughness: 0.92 }),
    lampBulb: new THREE.MeshStandardMaterial({
      color: 0xffe4aa,
      emissive: 0xffb857,
      emissiveIntensity: 1.8,
      roughness: 0.5,
    }),
    catCream: makeClayMat(0xede1cc, { roughness: 0.93 }),
    catGinger: makeClayMat(0xc97b49, { roughness: 0.93 }),
    catScarf: makeClayMat(0xb94838, { roughness: 0.94 }),
    catEye: makeClayMat(0x1f1c1a, { roughness: 0.55 }),
    // Lid backdrop matte night clay tones
    skyBack: makeClayMat(0x222c3c, { roughness: 0.96, bumpScale: 0.01 }),
    hillFar: makeClayMat(0x2c394d, { roughness: 0.95 }),
    hillNear: makeClayMat(0x36465c, { roughness: 0.94 }),
    houseFar: makeClayMat(0x414d60, { roughness: 0.94 }),
    houseRoof: makeClayMat(0x5b4646, { roughness: 0.94 }),
    cloudClay: makeClayMat(0x4c5a70, { roughness: 0.95 }),
    moonClay: makeClayMat(0xf5e5be, {
      roughness: 0.92,
      emissive: 0xe8c982,
      emissiveIntensity: 0.35,
    }),
    winGlow: makeClayMat(0xffd27a, {
      roughness: 0.8,
      emissive: 0xffae45,
      emissiveIntensity: 1.2,
    }),
  };

  const stageGroup = new THREE.Group();
  stageGroup.name = 'World1_ClayRamen_Stage';

  const lidGroup = new THREE.Group();
  lidGroup.name = 'World1_ClayRamen_Lid';

  const heroGroup = new THREE.Group();
  heroGroup.name = 'Clay_Hero';
  const fgGroup = new THREE.Group();
  fgGroup.name = 'Clay_Foreground';
  const backdropGroup = new THREE.Group();
  backdropGroup.name = 'Clay_Backdrop';

  stageGroup.add(heroGroup, fgGroup);
  lidGroup.add(backdropGroup);

  // ---------------------------------------------------------------------------
  // 1. BASE RAINY CLAY STREET MAT & HAND-LAID FLAGSTONES (always anchored to tray)
  // ---------------------------------------------------------------------------
  const matW = CASE_DIM.INNER_W - 0.08;
  const matD = CASE_DIM.INNER_D - 0.08;
  const baseSlabGeo = new RoundedBoxGeometry(matW, 0.09, matD, 2, 0.025);
  const baseSlab = new THREE.Mesh(baseSlabGeo, mats.streetBase);
  baseSlab.position.y = 0.045;
  baseSlab.receiveShadow = true;
  heroGroup.add(baseSlab);

  const FLOOR_Y = 0.09;

  // Hand-molded irregular flagstones across the street
  const stoneLayout = [
    [-2.15, 1.32, 0.72, 0.48], [-1.30, 1.44, 0.68, 0.44], [-0.45, 1.36, 0.78, 0.50],
    [0.42, 1.48, 0.66, 0.42],  [1.35, 1.35, 0.76, 0.48],  [2.16, 1.32, 0.64, 0.46],
    [-2.20, 0.72, 0.66, 0.50], [-1.45, 0.85, 0.64, 0.44], [1.65, 0.72, 0.72, 0.46],
    [2.24, 0.62, 0.58, 0.48],  [1.92, -0.05, 0.74, 0.54], [2.15, -0.82, 0.68, 0.52],
    [-2.15, -0.15, 0.68, 0.56],[-2.12, -0.98, 0.72, 0.54],
  ];
  stoneLayout.forEach(([sx, sz, sw, sd], idx) => {
    const g = sculptClayGeometry(new RoundedBoxGeometry(sw, 0.042, sd, 3, 0.016), {
      amp: 0.01,
      freq: 4.5,
      seed: idx * 1.3 + 2,
      flattenBottom: true,
    });
    const m = new THREE.Mesh(g, idx % 2 === 0 ? mats.stoneA : mats.stoneB);
    m.position.set(sx, FLOOR_Y + 0.014, sz);
    m.rotation.y = ((idx % 5) - 2) * 0.045;
    m.receiveShadow = true;
    heroGroup.add(m);
  });

  // ---------------------------------------------------------------------------
  // 2. HERO: COZY HAND-MOLDED CLAY RAMEN STALL (Center-Left)
  // ---------------------------------------------------------------------------
  const stall = new THREE.Group();
  stall.position.set(-0.48, FLOOR_Y, -0.38);
  heroGroup.add(stall);

  // Chunky wooden-clay shop plinth
  const plinthGeo = sculptClayGeometry(new RoundedBoxGeometry(2.58, 0.12, 1.72, 4, 0.04), {
    amp: 0.016,
    freq: 2.6,
    seed: 11,
    flattenBottom: true,
  });
  const plinth = new THREE.Mesh(plinthGeo, mats.darkTimber);
  plinth.position.y = 0.06;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  stall.add(plinth);

  const STALL_FLOOR = 0.11;

  // Back plaster wall & left plaster wall — taller at back to meet sloped clay roof cleanly with zero gap!
  // Inset slightly from timber corner posts so zero coplanar z-fighting ever occurs from side/rear angles.
  const backWallGeo = sculptClayGeometry(new RoundedBoxGeometry(2.26, 2.02, 0.16, 5, 0.045), {
    amp: 0.018,
    freq: 2.2,
    seed: 21,
    flattenBottom: true,
  });
  const backWall = new THREE.Mesh(backWallGeo, mats.plasterWall);
  backWall.position.set(0, STALL_FLOOR + 1.00, -0.68);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  stall.add(backWall);

  // Left plaster side wall shaped cleanly as a trapezoidal slab following the pitched roof underside
  const leftWallShape = new THREE.Shape();
  leftWallShape.moveTo(-0.70, 0);
  leftWallShape.lineTo(0.70, 0);
  leftWallShape.lineTo(0.70, 1.64);
  leftWallShape.lineTo(-0.70, 1.98);
  leftWallShape.closePath();
  const leftWallGeo = new THREE.ExtrudeGeometry(leftWallShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  leftWallGeo.rotateY(-Math.PI / 2);
  sculptClayGeometry(leftWallGeo, { amp: 0.014, freq: 2.4, seed: 27, flattenBottom: true });
  const leftWall = new THREE.Mesh(leftWallGeo, mats.plasterWall);
  leftWall.position.set(-1.02, STALL_FLOOR, 0.0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  stall.add(leftWall);

  // Lower right half-wall + upper right triangular roof-gable infill so stall reads solid from every angle
  const rightLowWall = new THREE.Mesh(
    sculptClayGeometry(new RoundedBoxGeometry(0.16, 0.72, 1.38, 4, 0.04), {
      amp: 0.015,
      freq: 2.8,
      seed: 33,
      flattenBottom: true,
    }),
    mats.plasterWall
  );
  rightLowWall.position.set(1.08, STALL_FLOOR + 0.35, -0.02);
  rightLowWall.castShadow = true;
  rightLowWall.receiveShadow = true;
  stall.add(rightLowWall);

  const rightGableShape = new THREE.Shape();
  rightGableShape.moveTo(-0.70, 1.54);
  rightGableShape.lineTo(0.70, 1.54);
  rightGableShape.lineTo(0.70, 1.64);
  rightGableShape.lineTo(-0.70, 1.98);
  rightGableShape.closePath();
  const rightGableGeo = new THREE.ExtrudeGeometry(rightGableShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  rightGableGeo.rotateY(-Math.PI / 2);
  const rightGable = new THREE.Mesh(rightGableGeo, mats.plasterWall);
  rightGable.position.set(1.16, STALL_FLOOR, 0.0);
  rightGable.castShadow = true;
  stall.add(rightGable);

  // Chunky timber corner posts set cleanly proud of plaster walls (rear posts taller to meet roof slope)
  const postSpecs = [
    [-1.18, 0.72, 1.64],
    [1.18, 0.72, 1.64],
    [1.18, -0.72, 2.00],
    [-1.18, -0.72, 2.00],
  ];
  postSpecs.forEach(([px, pz, ph], i) => {
    const postGeo = sculptClayGeometry(new THREE.CylinderGeometry(0.082, 0.096, ph, 12, 8), {
      amp: 0.012,
      freq: 3.4,
      seed: 40 + i * 7,
      flattenBottom: true,
    });
    const post = new THREE.Mesh(postGeo, mats.darkTimber);
    post.position.set(px, STALL_FLOOR + ph * 0.5, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    stall.add(post);
  });

  // Upper wooden lintel beam across front
  const lintelGeo = sculptClayGeometry(new RoundedBoxGeometry(2.50, 0.14, 0.16, 4, 0.04), {
    amp: 0.014,
    freq: 3.0,
    seed: 51,
  });
  const lintel = new THREE.Mesh(lintelGeo, mats.darkTimber);
  lintel.position.set(0, STALL_FLOOR + 1.56, 0.72);
  lintel.castShadow = true;
  stall.add(lintel);

  // Warm clay serving counter (front + return)
  const counterFrontBase = new THREE.Mesh(
    sculptClayGeometry(new RoundedBoxGeometry(2.26, 0.64, 0.44, 4, 0.05), {
      amp: 0.018,
      freq: 2.6,
      seed: 61,
      flattenBottom: true,
    }),
    mats.darkTimber
  );
  counterFrontBase.position.set(0, STALL_FLOOR + 0.31, 0.54);
  counterFrontBase.castShadow = true;
  counterFrontBase.receiveShadow = true;
  stall.add(counterFrontBase);

  // Thick overhanging hand-rolled honey-wood counter slab (top at stall local Y = 0.76)
  const counterTopGeo = sculptClayGeometry(new RoundedBoxGeometry(2.52, 0.11, 0.64, 5, 0.042), {
    amp: 0.015,
    freq: 2.8,
    seed: 65,
  });
  const counterTop = new THREE.Mesh(counterTopGeo, mats.warmTimber);
  counterTop.position.set(0, STALL_FLOOR + 0.65, 0.58);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  stall.add(counterTop);

  // Interior kitchen back shelf + tiny hand-pinched clay jars & stacked bowls
  const backShelf = new THREE.Mesh(
    sculptClayGeometry(new RoundedBoxGeometry(1.78, 0.075, 0.28, 3, 0.025), { amp: 0.01, seed: 71 }),
    mats.warmTimber
  );
  backShelf.position.set(-0.08, STALL_FLOOR + 0.92, -0.50);
  backShelf.castShadow = true;
  backShelf.receiveShadow = true;
  stall.add(backShelf);

  const jarSpecs = [
    [-0.65, 0.17, 0.075, mats.bowlIndigo],
    [-0.42, 0.14, 0.065, mats.roofTile],
    [-0.18, 0.20, 0.06, mats.norenCrest],
    [0.24, 0.15, 0.08, mats.bowlIndigo],
    [0.48, 0.13, 0.07, mats.warmTimber],
  ];
  jarSpecs.forEach(([jx, jh, jr, jm], i) => {
    const jar = new THREE.Mesh(
      sculptClayGeometry(new THREE.CylinderGeometry(jr * 0.78, jr, jh, 12, 4), {
        amp: 0.012,
        freq: 6,
        seed: 80 + i,
        flattenBottom: true,
      }),
      jm
    );
    jar.position.set(jx, STALL_FLOOR + 0.96 + jh * 0.5, -0.49);
    jar.castShadow = true;
    stall.add(jar);
  });

  // Interior warm hanging pendant lamp (visible inside the cozy shop!)
  const pendantCord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8), mats.darkTimber);
  pendantCord.position.set(-0.05, STALL_FLOOR + 1.44, 0.02);
  stall.add(pendantCord);

  const pendantShade = new THREE.Mesh(
    sculptClayGeometry(new THREE.ConeGeometry(0.20, 0.14, 14, 3, true), { amp: 0.012, seed: 88 }),
    mats.darkTimber
  );
  pendantShade.material = mats.darkTimber.clone();
  pendantShade.material.side = THREE.DoubleSide;
  pendantShade.position.set(-0.05, STALL_FLOOR + 1.24, 0.02);
  stall.add(pendantShade);

  const pendantBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mats.lampBulb);
  pendantBulb.position.set(-0.05, STALL_FLOOR + 1.17, 0.02);
  stall.add(pendantBulb);

  // Thick hand-molded pitched clay tile roof with overhanging eaves
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, STALL_FLOOR + 1.84, 0.05);
  stall.add(roofGroup);

  const roofSlope = 0.24;
  const roofSlabGeo = sculptClayGeometry(new RoundedBoxGeometry(2.96, 0.16, 2.26, 6, 0.06), {
    amp: 0.028,
    freq: 2.1,
    seed: 95,
  });
  const roofSlab = new THREE.Mesh(roofSlabGeo, mats.roofTile);
  roofSlab.rotation.x = roofSlope;
  roofSlab.castShadow = true;
  roofSlab.receiveShadow = true;
  roofGroup.add(roofSlab);

  // Scalloped tubular hand-rolled clay roof tiles along the slope
  for (let i = -5; i <= 5; i++) {
    const tileGeo = sculptClayGeometry(new THREE.CylinderGeometry(0.075, 0.082, 2.18, 10, 6), {
      amp: 0.012,
      freq: 3.0,
      seed: 110 + i * 3,
    });
    const tile = new THREE.Mesh(tileGeo, i % 2 === 0 ? mats.roofTile : mats.roofRidge);
    tile.rotation.x = Math.PI / 2 + roofSlope;
    tile.position.set(i * 0.26, 0.075, 0.02);
    tile.castShadow = true;
    tile.receiveShadow = true;
    roofGroup.add(tile);

    // Rounded clay eave end-cap medallion at front edge of each tile row
    const eaveCap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mats.roofRidge);
    eaveCap.scale.set(1.0, 0.9, 0.55);
    eaveCap.position.set(i * 0.26, -0.185, 1.09);
    roofGroup.add(eaveCap);
  }

  // Thick ridge roll along the top rear edge of roof
  const ridgeBeam = new THREE.Mesh(
    sculptClayGeometry(new THREE.CylinderGeometry(0.095, 0.095, 3.02, 12, 8), { amp: 0.016, seed: 141 }),
    mats.roofRidge
  );
  ridgeBeam.rotation.z = Math.PI / 2;
  ridgeBeam.position.set(0, 0.34, -1.04);
  ridgeBeam.castShadow = true;
  roofGroup.add(ridgeBeam);

  // Three brick-red thick clay noren curtain flaps hanging neatly above the steaming ramen bowl
  const norenPivots = [];
  [-0.72, 0.0, 0.72].forEach((nx, i) => {
    const pivot = new THREE.Group();
    pivot.position.set(nx, STALL_FLOOR + 1.54, 0.80);

    const flapGeo = sculptClayGeometry(new RoundedBoxGeometry(0.62, 0.33, 0.052, 4, 0.022), {
      amp: 0.013,
      freq: 4.5,
      seed: 150 + i * 11,
    });
    const flap = new THREE.Mesh(flapGeo, mats.norenRed);
    flap.position.y = -0.165;
    flap.castShadow = true;
    flap.receiveShadow = true;
    pivot.add(flap);

    // Clean embossed cream geometric ramen-bowl crest on center flap (no messy text)
    if (i === 1) {
      const crestRing = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.016, 8, 18), mats.norenCrest);
      crestRing.position.set(0, -0.165, 0.030);
      pivot.add(crestRing);

      const crestBowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.034, 0.044, 12),
        mats.norenCrest
      );
      crestBowl.scale.set(1, 1, 0.35);
      crestBowl.position.set(0, -0.18, 0.030);
      pivot.add(crestBowl);
    }

    stall.add(pivot);
    norenPivots.push(pivot);
  });

  // Hanging glowing clay paper lantern (Chochin) off the front-right eave corner
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(1.26, STALL_FLOOR + 1.62, 0.84);
  stall.add(lanternPivot);

  const lCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8), mats.darkTimber);
  lCord.position.y = -0.08;
  lanternPivot.add(lCord);

  const lBody = new THREE.Mesh(
    sculptClayGeometry(new THREE.SphereGeometry(0.17, 16, 12), { amp: 0.014, freq: 6, seed: 175 }),
    mats.lanternGlow
  );
  lBody.scale.set(0.92, 1.32, 0.92);
  lBody.position.y = -0.34;
  lBody.castShadow = true;
  lanternPivot.add(lBody);

  // Clay decorative lantern ribs & end caps
  [-0.16, -0.52].forEach((ly) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12), mats.lanternCap);
    cap.position.y = ly;
    lanternPivot.add(cap);
  });
  [-0.26, -0.34, -0.42].forEach((ry) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.011, 6, 18), mats.norenRed);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = ry;
    lanternPivot.add(rib);
  });

  // ---------------------------------------------------------------------------
  // 3. MIDGROUND RIGHT: LEANING CLAY UTILITY POLE & STREETLAMP
  // ---------------------------------------------------------------------------
  const poleGroup = new THREE.Group();
  poleGroup.position.set(1.88, FLOOR_Y, -0.82);
  poleGroup.rotation.z = 0.055; // charming slight hand-built lean
  heroGroup.add(poleGroup);

  const poleShaft = new THREE.Mesh(
    sculptClayGeometry(new THREE.CylinderGeometry(0.068, 0.105, 2.25, 12, 10), {
      amp: 0.014,
      freq: 2.8,
      seed: 201,
      flattenBottom: true,
    }),
    mats.poleDark
  );
  poleShaft.position.y = 1.12;
  poleShaft.castShadow = true;
  poleShaft.receiveShadow = true;
  poleGroup.add(poleShaft);

  // Small wooden cross-arm + clay ceramic insulators
  const crossArm = new THREE.Mesh(
    sculptClayGeometry(new RoundedBoxGeometry(0.58, 0.075, 0.075, 2, 0.02), { amp: 0.008, seed: 205 }),
    mats.darkTimber
  );
  crossArm.position.set(0, 2.02, 0);
  crossArm.castShadow = true;
  poleGroup.add(crossArm);

  [-0.22, 0.22].forEach((ix) => {
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.08, 10), mats.plasterWall);
    ins.position.set(ix, 2.09, 0);
    poleGroup.add(ins);
  });

  // Curved streetlamp arm & warm glowing bulb
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 1.72, 0.02),
    new THREE.Vector3(-0.34, 1.88, 0.14),
    new THREE.Vector3(-0.56, 1.78, 0.24),
  ]);
  const lampArm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.024, 8, false), mats.poleDark);
  poleGroup.add(lampArm);

  const lampHood = new THREE.Mesh(
    sculptClayGeometry(new THREE.ConeGeometry(0.18, 0.11, 14, 2), { amp: 0.01, seed: 215 }),
    mats.poleDark
  );
  lampHood.position.set(-0.56, 1.77, 0.24);
  lampHood.castShadow = true;
  poleGroup.add(lampHood);

  const streetBulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mats.lampBulb);
  streetBulb.position.set(-0.56, 1.71, 0.24);
  poleGroup.add(streetBulb);

  // ---------------------------------------------------------------------------
  // 4. FOREGROUND HERO PROP: BIG STEAMING CLAY BOWL OF RAMEN (Prominent on Front Counter!)
  // ---------------------------------------------------------------------------
  const bowlGroup = new THREE.Group();
  // Exact top of counter surface, nudged slightly forward so egg, narutomaki, noodles & steam show clearly
  bowlGroup.position.set(-0.34, FLOOR_Y + STALL_FLOOR + 0.702, 0.33);
  bowlGroup.scale.setScalar(1.12);
  fgGroup.add(bowlGroup);

  // Hand-thrown thick ceramic clay bowl (custom LatheGeometry + wavy rim sculpt!)
  const bowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.15, 0.045),
    new THREE.Vector2(0.24, 0.12),
    new THREE.Vector2(0.29, 0.22),
    new THREE.Vector2(0.295, 0.255),
    new THREE.Vector2(0.255, 0.26),
    new THREE.Vector2(0.215, 0.14),
    new THREE.Vector2(0.0, 0.10),
  ];
  const bowlGeo = sculptClayGeometry(new THREE.LatheGeometry(bowlProfile, 24), {
    amp: 0.012,
    freq: 7.5,
    seed: 301,
    flattenBottom: true,
  });
  const bowlMesh = new THREE.Mesh(bowlGeo, mats.bowlIndigo);
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  bowlGroup.add(bowlMesh);

  // Rich golden ramen soup surface
  const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.23, 0.025, 22), mats.brothGold);
  broth.position.y = 0.215;
  bowlGroup.add(broth);

  // Coiled hand-rolled cream clay noodles peeking out of soup
  for (let n = 0; n < 4; n++) {
    const a = n * 1.45;
    const noodleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.15, 0.22, Math.sin(a) * 0.15),
      new THREE.Vector3(Math.cos(a + 0.8) * 0.08, 0.258, Math.sin(a + 0.8) * 0.08),
      new THREE.Vector3(Math.cos(a + 1.8) * 0.14, 0.235, Math.sin(a + 1.8) * 0.14),
    ]);
    const noodle = new THREE.Mesh(new THREE.TubeGeometry(noodleCurve, 12, 0.022, 8, false), mats.noodleCream);
    bowlGroup.add(noodle);
  }

  // Half soft-boiled clay egg (white oval + warm orange yolk)
  const eggWhite = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), mats.eggWhite);
  eggWhite.scale.set(1.15, 0.45, 0.9);
  eggWhite.position.set(-0.09, 0.24, 0.06);
  bowlGroup.add(eggWhite);

  const eggYolk = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), mats.eggYolk);
  eggYolk.scale.set(1.0, 0.55, 1.0);
  eggYolk.position.set(-0.085, 0.26, 0.06);
  bowlGroup.add(eggYolk);

  // Iconic pink-edged Narutomaki fishcake slice
  const naruto = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.026, 14), mats.eggWhite);
  naruto.position.set(0.09, 0.245, 0.07);
  naruto.rotation.set(0.22, 0.4, -0.18);
  bowlGroup.add(naruto);

  const narutoSwirl = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.011, 6, 14), mats.narutoPink);
  narutoSwirl.rotation.x = Math.PI / 2;
  narutoSwirl.position.set(0.09, 0.26, 0.072);
  narutoSwirl.rotation.y = 0.2;
  bowlGroup.add(narutoSwirl);

  // Nori seaweed sheet tucked neatly at back rim + green scallion rings
  const nori = new THREE.Mesh(
    sculptClayGeometry(new RoundedBoxGeometry(0.15, 0.16, 0.018, 2, 0.006), { amp: 0.008, seed: 312 }),
    mats.noriDark
  );
  nori.position.set(0.04, 0.28, -0.17);
  nori.rotation.set(-0.28, -0.25, 0.12);
  bowlGroup.add(nori);

  [
    [0.01, 0.24, -0.02],
    [-0.03, 0.245, 0.13],
    [0.12, 0.238, -0.06],
  ].forEach(([gx, gy, gz]) => {
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.011, 6, 12), mats.scallionGreen);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(gx, gy, gz);
    bowlGroup.add(sc);
  });

  // Hand-rolled wooden clay chopsticks resting across rim
  [-0.022, 0.022].forEach((oz, i) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.015, 0.68, 8), mats.warmTimber);
    stick.rotation.z = Math.PI / 2 - 0.04;
    stick.rotation.y = 0.28 + i * 0.06;
    stick.position.set(0.06, 0.275, 0.18 + oz);
    stick.castShadow = true;
    bowlGroup.add(stick);
  });

  // Sculpted matte clay stop-motion steam puffs rising above the bowl
  const steamPuffs = [];
  for (let i = 0; i < 5; i++) {
    const puffGeo = sculptClayGeometry(new THREE.SphereGeometry(0.072, 12, 10), {
      amp: 0.018,
      freq: 8,
      seed: 330 + i * 7,
    });
    const puff = new THREE.Mesh(puffGeo, mats.steamClay);
    puff.castShadow = false;
    bowlGroup.add(puff);
    steamPuffs.push({ mesh: puff, phase: i / 5 });
  }

  // ---------------------------------------------------------------------------
  // 5. FOREGROUND: THREE HAND-PINCHED STOOLS, UMBRELLA, CRATE, PUDDLES & CLAY CAT
  // ---------------------------------------------------------------------------
  const stoolPositions = [
    [-1.12, 0.78, 0.03],
    [-0.42, 0.84, -0.04],
    [0.28, 0.80, 0.05],
  ];
  stoolPositions.forEach(([sx, sz, tilt], idx) => {
    const stool = new THREE.Group();
    stool.position.set(sx, FLOOR_Y, sz);
    stool.rotation.z = tilt;

    const seatGeo = sculptClayGeometry(new THREE.CylinderGeometry(0.22, 0.20, 0.09, 16, 3), {
      amp: 0.014,
      freq: 5.5,
      seed: 400 + idx * 9,
    });
    const seat = new THREE.Mesh(seatGeo, mats.warmTimber);
    seat.position.y = 0.44;
    seat.castShadow = true;
    seat.receiveShadow = true;
    stool.add(seat);

    // Three slightly splayed bulbous hand-rolled legs seated cleanly on floor
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * Math.PI * 2 + idx * 0.7;
      const legGeo = sculptClayGeometry(new THREE.CylinderGeometry(0.038, 0.048, 0.44, 10, 4), {
        amp: 0.008,
        freq: 5,
        seed: 420 + idx * 10 + l,
        flattenBottom: true,
      });
      const leg = new THREE.Mesh(legGeo, mats.darkTimber);
      leg.position.set(Math.cos(a) * 0.13, 0.21, Math.sin(a) * 0.13);
      leg.rotation.z = -Math.cos(a) * 0.10;
      leg.rotation.x = Math.sin(a) * 0.10;
      leg.castShadow = true;
      stool.add(leg);
    }

    fgGroup.add(stool);
  });

  // Folded ochre clay rain umbrella leaning against left stall post
  const umbrella = new THREE.Group();
  umbrella.position.set(-1.74, FLOOR_Y, 0.46);
  umbrella.rotation.set(-0.22, 0.35, -0.26);
  const umbBody = new THREE.Mesh(
    sculptClayGeometry(new THREE.ConeGeometry(0.09, 0.62, 12, 4), { amp: 0.012, seed: 450 }),
    mats.umbrellaOchre
  );
  umbBody.position.y = 0.34;
  umbBody.castShadow = true;
  umbrella.add(umbBody);

  const umbTip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.12, 8), mats.darkTimber);
  umbTip.position.y = 0.06;
  umbrella.add(umbTip);

  const umbHook = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 8, 14, Math.PI), mats.darkTimber);
  umbHook.position.set(0.04, 0.70, 0);
  umbrella.add(umbHook);
  fgGroup.add(umbrella);

  // Two glossy organic rain puddles with subtle warm light reflection & ripple ring
  const puddleRipples = [];
  function buildPuddle(px, pz, rx, rz, rotY) {
    const pShape = new THREE.Shape();
    const pts = 14;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const rMod = 1.0 + 0.18 * Math.sin(a * 3 + px) + 0.1 * Math.cos(a * 2 - pz);
      const x = Math.cos(a) * rx * rMod;
      const y = Math.sin(a) * rz * rMod;
      if (i === 0) pShape.moveTo(x, y);
      else pShape.lineTo(x, y);
    }
    const pGeo = new THREE.ShapeGeometry(pShape, 16);
    pGeo.rotateX(-Math.PI / 2);
    const pMesh = new THREE.Mesh(pGeo, mats.puddle);
    pMesh.position.set(px, FLOOR_Y + 0.037, pz);
    pMesh.rotation.y = rotY;
    pMesh.receiveShadow = true;
    fgGroup.add(pMesh);

    // Subtle warm lantern shimmer oval inside puddle
    const glowDisk = new THREE.Mesh(new THREE.CircleGeometry(Math.min(rx, rz) * 0.55, 16), mats.puddleGlow);
    glowDisk.rotation.x = -Math.PI / 2;
    glowDisk.position.set(px, FLOOR_Y + 0.039, pz);
    fgGroup.add(glowDisk);

    // Thin ripple ring for stop-motion raindrop pulse
    const ripple = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.082, 18),
      new THREE.MeshBasicMaterial({
        color: 0xb9cce0,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      })
    );
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(px + rx * 0.15, FLOOR_Y + 0.041, pz - rz * 0.1);
    fgGroup.add(ripple);
    puddleRipples.push(ripple);
  }

  buildPuddle(0.64, 1.24, 0.54, 0.32, 0.25);
  buildPuddle(-1.55, 1.28, 0.42, 0.26, -0.35);

  // Small clay wooden crate on right of stall (seat for the hidden clay cat!)
  const crate = new THREE.Mesh(
    sculptClayGeometry(new RoundedBoxGeometry(0.56, 0.38, 0.46, 3, 0.035), {
      amp: 0.015,
      freq: 4,
      seed: 488,
      flattenBottom: true,
    }),
    mats.warmTimber
  );
  crate.position.set(1.26, FLOOR_Y + 0.19, 0.42);
  crate.rotation.y = -0.22;
  crate.castShadow = true;
  crate.receiveShadow = true;
  fgGroup.add(crate);

  // ---------------------------------------------------------------------------
  // 6. HIDDEN CLUE: HAND-PINCHED CLAY CAT (Sitting on the crate with scarf & upturned tail)
  // ---------------------------------------------------------------------------
  const clayCat = new THREE.Group();
  clayCat.name = 'Cat_Clay';
  clayCat.position.set(1.26, FLOOR_Y + 0.375, 0.42);
  clayCat.rotation.y = -0.52;
  fgGroup.add(clayCat);

  // Plump hand-pinched pear body
  const catBody = new THREE.Mesh(
    sculptClayGeometry(new THREE.SphereGeometry(0.145, 14, 12), { amp: 0.012, freq: 7, seed: 501 }),
    mats.catCream
  );
  catBody.scale.set(0.92, 1.15, 0.96);
  catBody.position.y = 0.145;
  catBody.castShadow = true;
  clayCat.add(catBody);

  // Ginger calico clay patch on back
  const catPatch = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mats.catGinger);
  catPatch.scale.set(0.9, 1.0, 0.65);
  catPatch.position.set(0.05, 0.16, -0.08);
  clayCat.add(catPatch);

  // Rounded clay head + pinched ears + bead eyes
  const catHead = new THREE.Mesh(
    sculptClayGeometry(new THREE.SphereGeometry(0.115, 14, 12), { amp: 0.01, freq: 8, seed: 506 }),
    mats.catCream
  );
  catHead.scale.set(1.06, 0.94, 0.98);
  catHead.position.set(0, 0.33, 0.03);
  catHead.castShadow = true;
  clayCat.add(catHead);

  [-0.065, 0.065].forEach((ex, i) => {
    const ear = new THREE.Mesh(
      sculptClayGeometry(new THREE.ConeGeometry(0.044, 0.085, 8), { amp: 0.006, seed: 510 + i }),
      i === 0 ? mats.catGinger : mats.catCream
    );
    ear.position.set(ex, 0.43, 0.025);
    ear.rotation.z = ex < 0 ? 0.24 : -0.24;
    ear.castShadow = true;
    clayCat.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), mats.catEye);
    eye.position.set(ex * 0.62, 0.34, 0.125);
    clayCat.add(eye);
  });

  // Tucked front paws
  [-0.045, 0.045].forEach((px) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), mats.catCream);
    paw.scale.set(0.9, 0.65, 1.25);
    paw.position.set(px, 0.03, 0.11);
    clayCat.add(paw);
  });

  // Hand-rolled terracotta clay scarf draped around neck + trailing end
  const scarfRing = new THREE.Mesh(
    sculptClayGeometry(new THREE.TorusGeometry(0.095, 0.028, 8, 16), { amp: 0.006, seed: 522 }),
    mats.catScarf
  );
  scarfRing.rotation.x = Math.PI / 2 + 0.12;
  scarfRing.position.set(0, 0.255, 0.025);
  clayCat.add(scarfRing);

  const scarfTail = new THREE.Mesh(
    sculptClayGeometry(new RoundedBoxGeometry(0.052, 0.13, 0.028, 2, 0.012), { amp: 0.006, seed: 525 }),
    mats.catScarf
  );
  scarfTail.position.set(0.07, 0.185, 0.095);
  scarfTail.rotation.set(-0.2, 0.2, -0.25);
  clayCat.add(scarfTail);

  // Curled upturned clay tail (animates subtly in stop-motion!)
  const catTailPivot = new THREE.Group();
  catTailPivot.position.set(0, 0.07, -0.11);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.02, 0.10, -0.10),
    new THREE.Vector3(0.05, 0.24, -0.09),
    new THREE.Vector3(0.02, 0.33, -0.03),
  ]);
  const catTailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.028, 8, false), mats.catGinger);
  catTailMesh.castShadow = true;
  catTailPivot.add(catTailMesh);
  clayCat.add(catTailPivot);

  // ---------------------------------------------------------------------------
  // 7. LID BACKDROP: HAND-SCULPTED CLAY NIGHT SKYLINE RELIEF (inside lidContentRoot)
  // ---------------------------------------------------------------------------
  const lidW = CASE_DIM.LID_INNER_W - 0.08;
  const lidH = CASE_DIM.LID_INNER_D - 0.08;

  const skyPanel = new THREE.Mesh(new THREE.BoxGeometry(lidW, lidH, 0.04), mats.skyBack);
  skyPanel.position.z = 0.02;
  skyPanel.receiveShadow = true;
  backdropGroup.add(skyPanel);

  // Sculpted clay hills along lower half of lid
  function addClayHill(width, height, yPos, zPos, mat, seed) {
    const hillShape = new THREE.Shape();
    hillShape.moveTo(-width * 0.5, 0);
    hillShape.quadraticCurveTo(-width * 0.22, height * 1.15, 0, height * 0.72);
    hillShape.quadraticCurveTo(width * 0.28, height * 1.25, width * 0.5, 0);
    hillShape.lineTo(-width * 0.5, 0);

    const geo = new THREE.ExtrudeGeometry(hillShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 16,
    });
    sculptClayGeometry(geo, { amp: 0.018, freq: 2.2, seed });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, yPos, zPos);
    mesh.receiveShadow = true;
    backdropGroup.add(mesh);
  }
  addClayHill(lidW - 0.25, 1.28, -lidH * 0.5 + 0.06, 0.05, mats.hillFar, 601);
  addClayHill(lidW - 0.16, 0.85, -lidH * 0.5 + 0.04, 0.12, mats.hillNear, 608);

  // Miniature sculpted distant clay townhouses with warm glowing windows
  const houseSpecs = [
    [-1.75, -1.25, 0.78, 0.92, 0.18],
    [-0.85, -1.32, 0.68, 0.76, 0.20],
    [1.38, -1.28, 0.82, 0.88, 0.19],
    [2.08, -1.34, 0.62, 0.68, 0.17],
  ];
  houseSpecs.forEach(([hx, hy, hw, hh, hz], idx) => {
    const body = new THREE.Mesh(
      sculptClayGeometry(new RoundedBoxGeometry(hw, hh, 0.14, 3, 0.035), { amp: 0.012, seed: 620 + idx }),
      mats.houseFar
    );
    body.position.set(hx, hy + hh * 0.5, hz);
    backdropGroup.add(body);

    const roof = new THREE.Mesh(
      sculptClayGeometry(new RoundedBoxGeometry(hw + 0.12, 0.14, 0.18, 2, 0.035), { amp: 0.01, seed: 630 + idx }),
      mats.houseRoof
    );
    roof.position.set(hx, hy + hh + 0.04, hz + 0.01);
    roof.rotation.z = idx % 2 === 0 ? 0.04 : -0.04;
    backdropGroup.add(roof);

    // Warm clay window dot
    const win = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.16, 0.04, 2, 0.015), mats.winGlow);
    win.position.set(hx + (idx % 2 === 0 ? -0.1 : 0.08), hy + hh * 0.58, hz + 0.075);
    backdropGroup.add(win);
  });

  // Plump hand-molded matte clay rainclouds + crescent moon
  function addClayCloud(cx, cy, cz, scale, seed) {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const puffs = [
      [-0.36, -0.03, 0.24],
      [-0.10, 0.08, 0.30],
      [0.20, 0.05, 0.26],
      [0.42, -0.04, 0.20],
    ];
    puffs.forEach(([px, py, pr], i) => {
      const m = new THREE.Mesh(
        sculptClayGeometry(new THREE.SphereGeometry(pr, 12, 10), { amp: 0.015, freq: 5, seed: seed + i }),
        mats.cloudClay
      );
      m.scale.set(1.15, 0.82, 0.42);
      m.position.set(px, py, 0);
      cg.add(m);
    });
    cg.scale.setScalar(scale);
    backdropGroup.add(cg);
    return cg;
  }
  const cloudA = addClayCloud(-1.45, 0.92, 0.14, 1.05, 650);
  const cloudB = addClayCloud(0.65, 1.12, 0.16, 0.88, 660);
  const cloudC = addClayCloud(1.88, 0.65, 0.12, 0.78, 670);

  // Plump crescent clay moon
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 0.32, 0.35, Math.PI * 1.82, false);
  moonShape.absarc(0.14, 0.08, 0.25, Math.PI * 1.72, 0.42, true);
  const moonGeo = new THREE.ExtrudeGeometry(moonShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 16,
  });
  const moonMesh = new THREE.Mesh(moonGeo, mats.moonClay);
  moonMesh.position.set(1.62, 1.08, 0.09);
  backdropGroup.add(moonMesh);

  // ---------------------------------------------------------------------------
  // 8. LOCAL WORLD LIGHTS (Strictly disabled when World 1 is hidden!)
  // ---------------------------------------------------------------------------
  const stallLight = new THREE.PointLight(0xffa442, 0, 6.2, 1.65);
  stallLight.position.set(-0.48, FLOOR_Y + STALL_FLOOR + 1.12, -0.05);
  stageGroup.add(stallLight);

  const lanternLight = new THREE.PointLight(0xff9b3d, 0, 4.2, 1.8);
  lanternLight.position.set(0.84, FLOOR_Y + STALL_FLOOR + 1.22, 0.56);
  stageGroup.add(lanternLight);

  const poleLight = new THREE.PointLight(0xffcb7a, 0, 4.4, 1.85);
  poleLight.position.set(1.36, FLOOR_Y + 1.66, -0.58);
  stageGroup.add(poleLight);

  const coolNightFill = new THREE.PointLight(0x5272a8, 0, 7.5, 1.5);
  coolNightFill.position.set(-1.6, 2.6, 1.6);
  stageGroup.add(coolNightFill);

  let lightStrength = 0;

  return {
    id: 'clay-ramen',
    stageGroup,
    lidGroup,
    setVisible(visible) {
      stageGroup.visible = visible;
      lidGroup.visible = visible;
      stallLight.visible = visible;
      lanternLight.visible = visible;
      poleLight.visible = visible;
      coolNightFill.visible = visible;
      if (!visible) {
        stallLight.intensity = 0;
        lanternLight.intensity = 0;
        poleLight.intensity = 0;
        coolNightFill.intensity = 0;
      }
    },
    setLightStrength(t) {
      lightStrength = t;
      stallLight.intensity = 3.8 * t;
      lanternLight.intensity = 1.65 * t;
      poleLight.intensity = 1.45 * t;
      coolNightFill.intensity = 0.85 * t;
      mats.lanternGlow.emissiveIntensity = 1.35 * t;
      mats.lampBulb.emissiveIntensity = 1.8 * t;
      mats.winGlow.emissiveIntensity = 1.2 * t;
      mats.moonClay.emissiveIntensity = 0.35 * t;
    },
    setReveal(backdrop01, hero01, fg01) {
      const b = easeOutCubic(backdrop01);
      const h = easeOutCubic(hero01);
      const f = easeOutCubic(fg01);

      backdropGroup.scale.set(1, 1, Math.max(0.01, b));
      backdropGroup.position.z = lerp(-0.04, 0, b);

      // Sculptural vertical clay rise anchored strictly to STAGE_Y (never pokes below floor)
      heroGroup.scale.set(1, Math.max(0.005, h), 1);

      fgGroup.scale.set(1, Math.max(0.005, f), 1);
      fgGroup.position.y = lerp(-0.02, 0, f);
    },
    update(time, _dt, motionPaused) {
      if (motionPaused || !stageGroup.visible) return;

      // Authentic ~7 fps stop-motion cadence while camera orbit stays smooth 60 fps!
      const st = quantizeTime(time, 7);

      // Sculpted clay steam blobs rising gently from ramen bowl
      for (let i = 0; i < steamPuffs.length; i++) {
        const { mesh, phase } = steamPuffs[i];
        const cycle = (st * 0.28 + phase) % 1;
        const y = 0.30 + cycle * 0.62;
        const driftX = Math.sin(cycle * Math.PI * 2.2 + i) * 0.055;
        const driftZ = Math.cos(cycle * Math.PI * 1.8 + i * 1.7) * 0.035;
        // Fade cleanly in at bowl mouth and shrink cleanly away near top
        const s = Math.sin(cycle * Math.PI) * (0.78 + 0.25 * Math.sin(i * 2.1));
        mesh.position.set(driftX, y, driftZ);
        mesh.scale.setScalar(Math.max(0.001, s));
        mesh.rotation.y = st * 0.8 + i;
      }

      // Subtle stepped lantern & noren sway in night breeze
      lanternPivot.rotation.z = Math.sin(st * 1.55) * 0.075;
      lanternPivot.rotation.x = Math.cos(st * 1.1) * 0.035;
      norenPivots.forEach((p, idx) => {
        p.rotation.x = Math.sin(st * 1.4 + idx * 0.9) * 0.045;
      });

      // Clay cat tail tip subtle stop-motion curl
      catTailPivot.rotation.z = Math.sin(st * 1.7) * 0.11;

      // Rain puddle ripple steps
      puddleRipples.forEach((rip, i) => {
        const rc = (st * 0.42 + i * 0.5) % 1;
        rip.scale.setScalar(0.35 + rc * 2.2);
        rip.material.opacity = (1 - rc) * 0.32 * lightStrength;
      });

      // Subtle lid clay cloud bob
      cloudA.position.x = -1.45 + Math.sin(st * 0.35) * 0.05;
      cloudB.position.x = 0.65 + Math.cos(st * 0.3) * 0.05;
      cloudC.position.y = 0.65 + Math.sin(st * 0.4 + 1) * 0.03;
    },
  };
}
