import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CASE_DIM } from '../constants.js';
import {
  createMangaSharedUniforms,
  createMangaMaterial,
  addMangaEdges,
  addMangaHull,
} from '../utils/geometry.js';
import { easeOutCubic, lerp } from '../utils/easing.js';

/**
 * World 4: 《午夜未结案》 — Black-and-White Manga + Pen-and-Ink Sketch
 * Creation rules:
 * - Pure monochrome ink-on-Bristol-board palette (NO chromatic color, NOT desaturated Phong!)
 * - Custom GLSL stepped toon shader + fwidth anti-aliased selective pen cross-hatching
 * - Crisp structural India-ink EdgesGeometry contours + inverted-hull outlines on curves
 * - Iconic noir Venetian blind light bars blended harmoniously with swinging desk-lamp pool
 * - Quiet suspenseful micro-motion: faint lamp sway + draft lifting one dossier corner
 */
export function createWorldMangaDesk() {
  const sharedUniforms = createMangaSharedUniforms();

  const inkLineMat = new THREE.LineBasicMaterial({ color: 0x111114 });
  const inkHullMat = new THREE.MeshBasicMaterial({
    color: 0x111114,
    side: THREE.BackSide,
  });
  const solidInkMat = new THREE.MeshBasicMaterial({ color: 0x121215 });
  const brightPaperMat = new THREE.MeshBasicMaterial({ color: 0xf6f4ee });

  // Deliberate monochrome value hierarchy (white papers -> mid oak desk -> dark cabinet -> ink accents)
  const mats = {
    floor: createMangaMaterial(sharedUniforms, { baseTone: 0.72, blindsStrength: 0.92, hatchScale: 15, hatchMix: 0.85 }),
    deskWood: createMangaMaterial(sharedUniforms, { baseTone: 0.78, blindsStrength: 0.78, hatchScale: 16, hatchMix: 0.65 }),
    deskBlotter: createMangaMaterial(sharedUniforms, { baseTone: 0.46, blindsStrength: 0.45, hatchScale: 20, hatchMix: 0.62 }),
    paperWhite: createMangaMaterial(sharedUniforms, { baseTone: 0.98, blindsStrength: 0.35, hatchScale: 22, hatchMix: 0.18 }),
    folderTone: createMangaMaterial(sharedUniforms, { baseTone: 0.68, blindsStrength: 0.45, hatchScale: 18, hatchMix: 0.50 }),
    cabinetMetal: createMangaMaterial(sharedUniforms, { baseTone: 0.62, blindsStrength: 0.88, hatchScale: 17, hatchMix: 0.85 }),
    blindSlat: createMangaMaterial(sharedUniforms, { baseTone: 0.90, blindsStrength: 0.15, hatchScale: 18, hatchMix: 0.45 }),
    windowFrame: createMangaMaterial(sharedUniforms, { baseTone: 0.32, blindsStrength: 0.1, hatchScale: 18, hatchMix: 0.65 }),
    chairWood: createMangaMaterial(sharedUniforms, { baseTone: 0.54, blindsStrength: 0.75, hatchScale: 17, hatchMix: 0.82 }),
    darkProp: createMangaMaterial(sharedUniforms, { baseTone: 0.24, blindsStrength: 0.35, hatchScale: 20, hatchMix: 0.52 }),
    mugWhite: createMangaMaterial(sharedUniforms, { baseTone: 0.94, blindsStrength: 0.35, hatchScale: 18, hatchMix: 0.30 }),
    wallPanel: createMangaMaterial(sharedUniforms, { baseTone: 0.58, blindsStrength: 0.85, hatchScale: 14, hatchMix: 0.82 }),
    boardSurface: createMangaMaterial(sharedUniforms, { baseTone: 0.85, blindsStrength: 0.28, hatchScale: 16, hatchMix: 0.22 }),
    catInk: createMangaMaterial(sharedUniforms, { baseTone: 0.18, blindsStrength: 0.2, hatchScale: 22, hatchMix: 0.4 }),
    catWhite: createMangaMaterial(sharedUniforms, { baseTone: 0.96, blindsStrength: 0.15, hatchScale: 22, hatchMix: 0.2 }),
  };

  function makeInkedBox(w, h, d, mat, { radius = 0.012, edges = true, threshold = 22 } = {}) {
    const geo = radius > 0 ? new RoundedBoxGeometry(w, h, d, 2, radius) : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (edges) addMangaEdges(mesh, inkLineMat, threshold);
    return mesh;
  }

  const stageGroup = new THREE.Group();
  stageGroup.name = 'World4_MangaDesk_Stage';
  const lidGroup = new THREE.Group();
  lidGroup.name = 'World4_MangaDesk_Lid';

  const heroGroup = new THREE.Group();
  heroGroup.name = 'Manga_Hero';
  const fgGroup = new THREE.Group();
  fgGroup.name = 'Manga_Foreground';
  const backdropGroup = new THREE.Group();
  backdropGroup.name = 'Manga_Backdrop';

  stageGroup.add(heroGroup, fgGroup);
  lidGroup.add(backdropGroup);

  // ---------------------------------------------------------------------------
  // 1. INKED FLOORBOARDS BASE MAT (Exact suitcase tray footprint + graphic plank lines)
  // ---------------------------------------------------------------------------
  const matW = CASE_DIM.INNER_W - 0.08;
  const matD = CASE_DIM.INNER_D - 0.08;

  const floorSlab = makeInkedBox(matW, 0.07, matD, mats.floor, { radius: 0, threshold: 40 });
  floorSlab.position.y = 0.035;
  heroGroup.add(floorSlab);

  const FLOOR_Y = 0.072;

  // Graphic comic floorboard ink seam lines running along X for crisp perspective depth
  const plankPts = [];
  for (let i = -5; i <= 5; i++) {
    const pz = i * 0.34;
    plankPts.push(new THREE.Vector3(-matW * 0.49, FLOOR_Y + 0.004, pz));
    plankPts.push(new THREE.Vector3(matW * 0.49, FLOOR_Y + 0.004, pz));
  }
  const plankLines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(plankPts), inkLineMat);
  heroGroup.add(plankLines);

  // ---------------------------------------------------------------------------
  // 2. HERO: THE NOIR DETECTIVE'S DESK (Center, bathed in crisp lamp pool!)
  // ---------------------------------------------------------------------------
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-0.08, FLOOR_Y, 0.06);
  heroGroup.add(deskGroup);

  const DESK_H = 0.90;
  // Thick beveled desktop surface
  const deskTop = makeInkedBox(2.38, 0.09, 1.28, mats.deskWood, { radius: 0.018, threshold: 25 });
  deskTop.position.y = DESK_H - 0.045;
  deskGroup.add(deskTop);

  // Left & Right Drawer Pedestals seated firmly on FLOOR_Y
  [-0.80, 0.80].forEach((px, sideIdx) => {
    const ped = makeInkedBox(0.64, DESK_H - 0.09, 1.12, mats.deskWood, { radius: 0.012, threshold: 26 });
    ped.position.set(px, (DESK_H - 0.09) * 0.5, 0);
    deskGroup.add(ped);

    // Three graphic drawer fronts with recessed ink bar pulls on front face
    for (let d = 0; d < 3; d++) {
      const dy = 0.16 + d * 0.24;
      const pullOut = sideIdx === 1 && d === 2 ? 0.06 : 0; // slight lived-in ajar top-right drawer!
      const drawerFace = makeInkedBox(0.54, 0.19, 0.04, mats.deskWood, { radius: 0.006, threshold: 30 });
      drawerFace.position.set(px, dy, 0.565 + pullOut);
      deskGroup.add(drawerFace);

      const handle = makeInkedBox(0.16, 0.032, 0.045, mats.darkProp, { radius: 0.006, threshold: 35 });
      handle.position.set(px, dy + 0.01, 0.595 + pullOut);
      deskGroup.add(handle);
    }
  });

  // Back modesty panel across knee-well
  const modesty = makeInkedBox(0.98, 0.68, 0.05, mats.chairWood, { radius: 0, threshold: 30 });
  modesty.position.set(0, 0.44, -0.46);
  deskGroup.add(modesty);

  // Dark leather-style desk blotter centered in front of the detective
  const blotter = makeInkedBox(1.16, 0.016, 0.72, mats.deskBlotter, { radius: 0.004, threshold: 35 });
  blotter.position.set(-0.02, DESK_H + 0.008, 0.08);
  deskGroup.add(blotter);

  // ---------------------------------------------------------------------------
  // 3. MIDGROUND LEFT: NOIR VENETIAN BLIND WINDOW FRAME (12 real 3D angled slats!)
  // ---------------------------------------------------------------------------
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-2.32, FLOOR_Y, -0.34);
  windowGroup.rotation.y = Math.PI / 2 - 0.12; // angled cleanly to face into the studio view!
  heroGroup.add(windowGroup);

  const winW = 2.08;
  const winH = 2.18;

  // Outer inked window casement frame (4 crisp structural bars)
  const sill = makeInkedBox(winW + 0.22, 0.10, 0.22, mats.windowFrame, { radius: 0.01 });
  sill.position.y = 0.05;
  const headBar = makeInkedBox(winW + 0.18, 0.12, 0.18, mats.windowFrame, { radius: 0.01 });
  headBar.position.y = winH;
  const jambL = makeInkedBox(0.11, winH, 0.16, mats.windowFrame, { radius: 0.01 });
  jambL.position.set(-winW * 0.5, winH * 0.5, 0);
  const jambR = jambL.clone();
  jambR.position.x = winW * 0.5;
  windowGroup.add(sill, headBar, jambL, jambR);

  // Bright stark graphic moonlight glass pane behind the blinds
  const glassBack = new THREE.Mesh(
    new THREE.PlaneGeometry(winW - 0.1, winH - 0.14),
    new THREE.MeshBasicMaterial({ color: 0xeae7df, side: THREE.DoubleSide })
  );
  glassBack.position.set(0, winH * 0.5 + 0.03, -0.05);
  windowGroup.add(glassBack);

  // 12 Real 3D tilted Venetian blind slats casting graphic horizontal rhythm!
  const slatCount = 12;
  for (let i = 0; i < slatCount; i++) {
    const sy = 0.28 + i * ((winH - 0.42) / (slatCount - 1));
    const slat = makeInkedBox(winW - 0.14, 0.022, 0.14, mats.blindSlat, { radius: 0, threshold: 40 });
    slat.position.set(0, sy, 0.03);
    slat.rotation.x = 0.46; // angled downward to slice midnight light into diagonal bars!
    windowGroup.add(slat);
  }

  // Vertical cloth ladder tapes holding the blinds
  [-0.64, 0.64].forEach((tx) => {
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.024, winH - 0.30, 0.015), solidInkMat);
    tape.position.set(tx, winH * 0.5 + 0.08, 0.09);
    windowGroup.add(tape);
  });

  // Hanging blind pull-cord with tiny acorn tassel (sways subtly in midnight draft!)
  const cordPivot = new THREE.Group();
  cordPivot.position.set(0.84, winH - 0.10, 0.10);
  const cordLine = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.25, 6), solidInkMat);
  cordLine.position.y = -0.625;
  const cordTassel = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.08, 8), mats.darkProp);
  cordTassel.position.y = -1.26;
  addMangaHull(cordTassel, inkHullMat, 1.15);
  cordPivot.add(cordLine, cordTassel);
  windowGroup.add(cordPivot);

  // ---------------------------------------------------------------------------
  // 4. MIDGROUND RIGHT: TALL 3-DRAWER FILING CABINET (With ajar drawer & files!)
  // ---------------------------------------------------------------------------
  const cabGroup = new THREE.Group();
  cabGroup.position.set(1.96, FLOOR_Y, -0.62);
  cabGroup.rotation.y = -0.18;
  heroGroup.add(cabGroup);

  const CAB_H = 1.66;
  const cabBody = makeInkedBox(0.88, CAB_H, 0.94, mats.cabinetMetal, { radius: 0.014, threshold: 26 });
  cabBody.position.y = CAB_H * 0.5;
  cabGroup.add(cabBody);

  // Three filing drawers (middle drawer pulled halfway open with staggered manila folders!)
  for (let i = 0; i < 3; i++) {
    const dy = 0.30 + i * 0.52;
    const isOpen = i === 1;
    const pullZ = isOpen ? 0.36 : 0.0;

    const dBox = makeInkedBox(0.76, 0.44, isOpen ? 0.42 : 0.045, mats.cabinetMetal, { radius: 0.008, threshold: 28 });
    dBox.position.set(0, dy, 0.47 + pullZ - (isOpen ? 0.18 : 0));
    cabGroup.add(dBox);

    // Label frame & drawer handle
    const labelBox = makeInkedBox(0.24, 0.095, 0.025, mats.paperWhite, { radius: 0, threshold: 35 });
    labelBox.position.set(0, dy + 0.07, 0.50 + pullZ);
    cabGroup.add(labelBox);

    const pullBar = makeInkedBox(0.20, 0.034, 0.05, mats.darkProp, { radius: 0.006, threshold: 35 });
    pullBar.position.set(0, dy - 0.07, 0.51 + pullZ);
    cabGroup.add(pullBar);

    // Staggered crisp white case folders peeking out of the open middle drawer!
    if (isOpen) {
      for (let f = 0; f < 5; f++) {
        const fileCard = makeInkedBox(0.68, 0.34, 0.018, f % 2 === 0 ? mats.paperWhite : mats.folderTone, {
          radius: 0,
          threshold: 40,
        });
        fileCard.position.set(0, dy + 0.16 + (f % 2) * 0.03, 0.52 + f * 0.062);
        fileCard.rotation.x = 0.08 * (f - 2);
        cabGroup.add(fileCard);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. FOREGROUND: SWING-ARM DESK LAMP, CASE DOSSIER, MAGNIFIER, FEDORA, CHAIR & CAT
  // ---------------------------------------------------------------------------
  const DESK_TOP_Y = FLOOR_Y + DESK_H;

  // Articulated Noir Desk Lamp mounted on rear-left corner of desk
  const lampBaseGroup = new THREE.Group();
  lampBaseGroup.position.set(-0.92, DESK_TOP_Y, -0.34);
  fgGroup.add(lampBaseGroup);

  const lampFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.06, 18), mats.darkProp);
  lampFoot.position.y = 0.03;
  lampFoot.castShadow = true;
  addMangaHull(lampFoot, inkHullMat, 1.07);
  lampBaseGroup.add(lampFoot);

  const lowerArm = makeInkedBox(0.036, 0.58, 0.036, mats.darkProp, { radius: 0.005 });
  lowerArm.position.set(-0.04, 0.30, -0.02);
  lowerArm.rotation.z = 0.18;
  lampBaseGroup.add(lowerArm);

  const upperArm = makeInkedBox(0.032, 0.62, 0.032, mats.darkProp, { radius: 0.005 });
  upperArm.position.set(0.16, 0.72, 0.14);
  upperArm.rotation.set(0.45, 0, -0.78);
  lampBaseGroup.add(upperArm);

  // Subtle swaying lamp shade pivot positioned over the central dossier!
  const lampHeadPivot = new THREE.Group();
  lampHeadPivot.position.set(0.42, 0.90, 0.28);
  lampBaseGroup.add(lampHeadPivot);

  const shadeGeo = new THREE.ConeGeometry(0.24, 0.26, 20, 1, false);
  const lampShade = new THREE.Mesh(shadeGeo, mats.darkProp);
  lampShade.position.set(0.06, -0.10, 0.04);
  lampShade.rotation.set(0.24, 0, 0.42);
  lampShade.castShadow = true;
  addMangaHull(lampShade, inkHullMat, 1.06);
  lampHeadPivot.add(lampShade);

  // Stark white paper-lit lamp bulb under shade
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), brightPaperMat);
  lampBulb.position.set(0.11, -0.18, 0.07);
  lampHeadPivot.add(lampBulb);

  // Open Case Dossier Folder right inside the bright lamp pool
  const dossierGroup = new THREE.Group();
  dossierGroup.position.set(-0.08, DESK_TOP_Y + 0.018, 0.12);
  dossierGroup.rotation.y = -0.10;
  fgGroup.add(dossierGroup);

  const folderCover = makeInkedBox(0.86, 0.014, 0.56, mats.folderTone, { radius: 0, threshold: 35 });
  folderCover.position.y = 0.007;
  dossierGroup.add(folderCover);

  // Left & right crisp white dossier pages with clean graphic ink line-blocks (no blurry text!)
  const pageLeft = makeInkedBox(0.36, 0.012, 0.48, mats.paperWhite, { radius: 0, threshold: 35 });
  pageLeft.position.set(-0.20, 0.020, 0);
  dossierGroup.add(pageLeft);

  // Graphic ink sketch bars + stark case-diagram box on left page
  for (let l = 0; l < 5; l++) {
    const lineBar = new THREE.Mesh(new THREE.BoxGeometry(0.24 - (l % 2) * 0.06, 0.006, 0.014), solidInkMat);
    lineBar.position.set(-0.21, 0.028, -0.15 + l * 0.065);
    dossierGroup.add(lineBar);
  }

  // Animated loose top page on right side (gently curls/lifts one edge in midnight breeze!)
  const loosePagePivot = new THREE.Group();
  loosePagePivot.position.set(0.02, 0.022, 0.0); // hinged cleanly along left spine edge!
  const loosePage = makeInkedBox(0.36, 0.010, 0.46, mats.paperWhite, { radius: 0, threshold: 35 });
  loosePage.position.set(0.18, 0.005, 0);
  loosePagePivot.add(loosePage);

  // Graphic suspect silhouette square & ink rules on loose page
  const photoSquare = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.006, 0.14), solidInkMat);
  photoSquare.position.set(0.13, 0.012, -0.10);
  const stampBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.006, 0.022), solidInkMat);
  stampBar.position.set(0.18, 0.012, 0.09);
  const stampBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.016), solidInkMat);
  stampBar2.position.set(0.15, 0.012, 0.14);
  loosePagePivot.add(photoSquare, stampBar, stampBar2);
  dossierGroup.add(loosePagePivot);

  // Classic Detective's Magnifying Glass resting beside dossier
  const magGroup = new THREE.Group();
  magGroup.position.set(0.28, DESK_TOP_Y + 0.042, 0.36);
  magGroup.rotation.y = 0.58;
  fgGroup.add(magGroup);

  const magRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.020, 8, 20), mats.darkProp);
  magRim.rotation.x = Math.PI / 2;
  addMangaHull(magRim, inkHullMat, 1.12);
  const magGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.10, 0.012, 16),
    new THREE.MeshBasicMaterial({ color: 0xf4f2ec, transparent: true, opacity: 0.42 })
  );
  const magHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.24, 10), mats.darkProp);
  magHandle.rotation.z = Math.PI / 2;
  magHandle.position.x = 0.23;
  addMangaHull(magHandle, inkHullMat, 1.14);
  magGroup.add(magRim, magGlass, magHandle);

  // Ceramic Coffee Mug on right side of desk
  const mugGroup = new THREE.Group();
  mugGroup.position.set(0.62, DESK_TOP_Y, 0.24);
  fgGroup.add(mugGroup);

  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.19, 16), mats.mugWhite);
  mugBody.position.y = 0.095;
  mugBody.castShadow = true;
  addMangaHull(mugBody, inkHullMat, 1.07);
  const mugCoffee = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.01, 14), solidInkMat);
  mugCoffee.position.y = 0.184;
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.016, 8, 14, Math.PI * 1.4), mats.mugWhite);
  mugHandle.position.set(0.09, 0.10, 0);
  mugHandle.rotation.z = -Math.PI * 0.7;
  addMangaHull(mugHandle, inkHullMat, 1.16);
  mugGroup.add(mugBody, mugCoffee, mugHandle);

  // Stacked Case Books & Files on back-right corner of desk (crisp graphic line rhythm!)
  const stackSpecs = [
    [0.72, 0.04, -0.32, 0.56, 0.08, 0.40, 0.06, mats.chairWood],
    [0.70, 0.115, -0.30, 0.50, 0.07, 0.36, -0.12, mats.paperWhite],
    [0.73, 0.18, -0.31, 0.44, 0.06, 0.34, 0.08, mats.darkProp],
  ];
  stackSpecs.forEach(([bx, by, bz, bw, bh, bd, ry, bm]) => {
    const book = makeInkedBox(bw, bh, bd, bm, { radius: 0.006, threshold: 30 });
    book.position.set(bx, DESK_TOP_Y + by, bz);
    book.rotation.y = ry;
    fgGroup.add(book);
  });

  // Classic Detective's Noir Fedora Hat resting on front-left corner of desk
  const fedoraGroup = new THREE.Group();
  fedoraGroup.position.set(-0.84, DESK_TOP_Y + 0.02, 0.34);
  fedoraGroup.rotation.set(0.05, 0.42, -0.06);
  fgGroup.add(fedoraGroup);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.024, 20), mats.darkProp);
  hatBrim.scale.set(1.08, 1.0, 0.90);
  hatBrim.castShadow = true;
  addMangaHull(hatBrim, inkHullMat, 1.06);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.185, 0.19, 18), mats.darkProp);
  hatCrown.position.y = 0.105;
  hatCrown.scale.set(1.06, 1.0, 0.88);
  hatCrown.castShadow = true;
  addMangaHull(hatCrown, inkHullMat, 1.06);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.186, 0.045, 18), mats.paperWhite);
  hatBand.position.y = 0.036;
  hatBand.scale.set(1.07, 1.0, 0.89);
  fedoraGroup.add(hatBrim, hatCrown, hatBand);

  // Foreground Detective's Wooden Swivel Chair (pushed casually back & angled!)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.08, FLOOR_Y, 1.18);
  chairGroup.rotation.y = -0.34;
  fgGroup.add(chairGroup);

  // Chair 4-spoke base + central spindle
  for (let l = 0; l < 4; l++) {
    const a = (l / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = makeInkedBox(0.32, 0.055, 0.06, mats.chairWood, { radius: 0.008 });
    leg.position.set(Math.cos(a) * 0.16, 0.045, Math.sin(a) * 0.16);
    leg.rotation.y = -a;
    chairGroup.add(leg);
  }
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.44, 12), mats.darkProp);
  spindle.position.y = 0.25;
  addMangaHull(spindle, inkHullMat, 1.12);
  chairGroup.add(spindle);

  const cSeat = makeInkedBox(0.64, 0.065, 0.58, mats.chairWood, { radius: 0.015 });
  cSeat.position.y = 0.48;
  chairGroup.add(cSeat);

  // Graphic vertical wooden backrest slats
  for (let s = -2; s <= 2; s++) {
    const slat = makeInkedBox(0.055, 0.50, 0.036, mats.chairWood, { radius: 0.006 });
    slat.position.set(s * 0.12, 0.74, 0.26);
    slat.rotation.x = 0.08;
    chairGroup.add(slat);
  }
  const topRail = makeInkedBox(0.66, 0.11, 0.058, mats.chairWood, { radius: 0.012 });
  topRail.position.set(0, 1.00, 0.28);
  chairGroup.add(topRail);

  // Small inked office wastebasket + two faceted crumpled paper balls beside desk/cabinet
  const binGroup = new THREE.Group();
  binGroup.position.set(1.48, FLOOR_Y, 0.62);
  fgGroup.add(binGroup);

  const binMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.36, 12), mats.cabinetMetal);
  binMesh.position.y = 0.18;
  binMesh.castShadow = true;
  addMangaEdges(binMesh, inkLineMat, 18);
  binGroup.add(binMesh);

  const paperBall1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.072, 0), mats.paperWhite);
  paperBall1.position.set(0.04, 0.34, -0.02);
  addMangaEdges(paperBall1, inkLineMat, 15);
  const paperBall2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), mats.paperWhite);
  paperBall2.position.set(-0.22, 0.055, 0.12);
  addMangaEdges(paperBall2, inkLineMat, 15);
  binGroup.add(paperBall1, paperBall2);

  // ---------------------------------------------------------------------------
  // 6. HIDDEN CLUE: MANGA BLACK-AND-WHITE INK CAT (Perched atop the Filing Cabinet!)
  // ---------------------------------------------------------------------------
  const mangaCat = new THREE.Group();
  mangaCat.name = 'Cat_Manga';
  mangaCat.position.set(1.96, FLOOR_Y + CAB_H, -0.60);
  mangaCat.rotation.y = -0.58;
  fgGroup.add(mangaCat);

  // Sleek Seinen-manga ink-black cat silhouette with bold inverted-hull contour
  const mCatBody = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.145, 0.30, 12), mats.catInk);
  mCatBody.position.y = 0.15;
  mCatBody.castShadow = true;
  addMangaHull(mCatBody, inkHullMat, 1.08);
  mangaCat.add(mCatBody);

  // Stark white graphic chest bib
  const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), mats.catWhite);
  chestBib.scale.set(0.85, 1.05, 0.55);
  chestBib.position.set(0, 0.14, 0.095);
  mangaCat.add(chestBib);

  // Sleek inked head + sharp triangular manga ears + expressive crisp white eyes
  const mCatHead = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 12), mats.catInk);
  mCatHead.scale.set(1.06, 0.94, 0.95);
  mCatHead.position.set(0, 0.34, 0.02);
  mCatHead.castShadow = true;
  addMangaHull(mCatHead, inkHullMat, 1.09);
  mangaCat.add(mCatHead);

  [-0.064, 0.064].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.105, 4), mats.catInk);
    ear.position.set(ex, 0.445, 0.02);
    ear.rotation.z = ex < 0 ? 0.22 : -0.22;
    addMangaHull(ear, inkHullMat, 1.12);
    mangaCat.add(ear);

    // Stark white manga eyes with tiny vertical ink pupils
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), brightPaperMat);
    eyeW.scale.set(1.15, 0.85, 0.5);
    eyeW.position.set(ex * 0.65, 0.35, 0.112);
    mangaCat.add(eyeW);

    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.024, 0.008), solidInkMat);
    pupil.position.set(ex * 0.65, 0.35, 0.123);
    mangaCat.add(pupil);
  });

  // Crisp white manga scarf with graphic black ink stripe & trailing tail
  const mScarf = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.026, 8, 16), mats.catWhite);
  mScarf.rotation.x = Math.PI / 2 + 0.12;
  mScarf.position.set(0, 0.25, 0.02);
  addMangaHull(mScarf, inkHullMat, 1.12);
  mangaCat.add(mScarf);

  const mScarfEnd = makeInkedBox(0.052, 0.15, 0.020, mats.catWhite, { radius: 0, threshold: 35 });
  mScarfEnd.position.set(0.072, 0.18, 0.095);
  mScarfEnd.rotation.set(-0.18, 0.2, -0.26);
  mangaCat.add(mScarfEnd);

  const mScarfStripe = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.022, 0.024), solidInkMat);
  mScarfStripe.position.set(0.072, 0.15, 0.097);
  mScarfStripe.rotation.set(-0.18, 0.2, -0.26);
  mangaCat.add(mScarfStripe);

  // Sweeping graphic inked upturned tail
  const mTailPivot = new THREE.Group();
  mTailPivot.position.set(0, 0.06, -0.10);
  const mTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.02, 0.12, -0.11),
    new THREE.Vector3(0.04, 0.26, -0.09),
    new THREE.Vector3(0.01, 0.37, -0.02),
  ]);
  const mTailMesh = new THREE.Mesh(new THREE.TubeGeometry(mTailCurve, 14, 0.024, 8, false), mats.catInk);
  addMangaHull(mTailMesh, inkHullMat, 1.15);
  mTailPivot.add(mTailMesh);
  mangaCat.add(mTailPivot);

  // ---------------------------------------------------------------------------
  // 7. LID BACKDROP: NOIR DETECTIVE CLUE BOARD & INKED OFFICE WALL (inside lid!)
  // ---------------------------------------------------------------------------
  const lidW = CASE_DIM.LID_INNER_W - 0.08;
  const lidH = CASE_DIM.LID_INNER_D - 0.08;

  const backWall = makeInkedBox(lidW, lidH, 0.04, mats.wallPanel, { radius: 0, threshold: 40 });
  backWall.position.z = 0.02;
  backdropGroup.add(backWall);

  // Large framed detective Clue / Evidence Board centered in lid
  const boardW = 3.88;
  const boardH = 2.48;
  const boardFrame = makeInkedBox(boardW + 0.18, boardH + 0.18, 0.09, mats.windowFrame, { radius: 0.01 });
  boardFrame.position.set(0.08, 0.18, 0.075);
  backdropGroup.add(boardFrame);

  const boardInner = makeInkedBox(boardW, boardH, 0.06, mats.boardSurface, { radius: 0, threshold: 35 });
  boardInner.position.set(0.08, 0.18, 0.10);
  backdropGroup.add(boardInner);

  // 8 Pinned stark monochrome graphic clue cards (photo silhouettes, map grid, headlines — zero blurry text!)
  const cardSpecs = [
    [-1.25, 0.78, 0.62, 0.74, 0.06, 'portrait'],
    [-0.18, 0.92, 0.88, 0.56, -0.04, 'headline'],
    [1.08, 0.76, 0.74, 0.76, 0.05, 'map'],
    [-1.12, -0.18, 0.78, 0.54, -0.05, 'headline'],
    [0.05, 0.04, 0.66, 0.78, 0.03, 'portrait'],
    [1.18, -0.22, 0.64, 0.58, -0.06, 'clue'],
    [-0.45, -0.78, 0.82, 0.42, 0.02, 'headline'],
    [0.62, -0.76, 0.58, 0.46, -0.04, 'clue'],
  ];

  const pinCoords = [];
  cardSpecs.forEach(([cx, cy, cw, ch, rot, kind]) => {
    const cg = new THREE.Group();
    cg.position.set(cx + 0.08, cy + 0.18, 0.145);
    cg.rotation.z = rot;

    const card = makeInkedBox(cw, ch, 0.022, mats.paperWhite, { radius: 0, threshold: 40 });
    cg.add(card);

    // Crisp dark ink graphic composition on each card
    if (kind === 'portrait') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.72, ch * 0.54, 0.01), solidInkMat);
      box.position.set(0, ch * 0.08, 0.014);
      const headSil = new THREE.Mesh(new THREE.CylinderGeometry(cw * 0.14, cw * 0.14, 0.012, 12), brightPaperMat);
      headSil.rotation.x = Math.PI / 2;
      headSil.position.set(0, ch * 0.16, 0.018);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.58, 0.035, 0.01), solidInkMat);
      bar.position.set(0, -ch * 0.30, 0.014);
      cg.add(box, headSil, bar);
    } else if (kind === 'map') {
      // Graphic ink city street grid lines + bold X marker
      [-0.14, 0.08].forEach((ox) => {
        const vLine = new THREE.Mesh(new THREE.BoxGeometry(0.02, ch * 0.76, 0.01), solidInkMat);
        vLine.position.set(ox, 0, 0.014);
        cg.add(vLine);
      });
      [-0.12, 0.14].forEach((oy) => {
        const hLine = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.76, 0.02, 0.01), solidInkMat);
        hLine.position.set(0, oy, 0.014);
        cg.add(hLine);
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 16), solidInkMat);
      ring.position.set(0.08, 0.04, 0.018);
      cg.add(ring);
    } else {
      // Bold noir newspaper/dossier ink bars
      const topRule = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.76, 0.055, 0.01), solidInkMat);
      topRule.position.set(0, ch * 0.24, 0.014);
      cg.add(topRule);
      for (let r = 0; r < 3; r++) {
        const row = new THREE.Mesh(new THREE.BoxGeometry(cw * (0.72 - r * 0.12), 0.024, 0.01), solidInkMat);
        row.position.set(-cw * 0.04, ch * 0.04 - r * 0.11, 0.014);
        cg.add(row);
      }
    }

    // Crisp pushpin dome at top of card
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), solidInkMat);
    pin.position.set(0, ch * 0.40, 0.025);
    cg.add(pin);

    backdropGroup.add(cg);
    pinCoords.push(new THREE.Vector3(cx + 0.08, cy + 0.18 + ch * 0.40, 0.175));
  });

  // Taut crisp black ink investigation strings linking evidence pins across the clue board!
  const stringPairs = [
    [0, 1], [1, 2], [0, 4], [4, 2], [3, 4], [4, 5], [3, 6], [6, 4], [4, 7], [7, 5],
  ];
  const stringPts = [];
  stringPairs.forEach(([a, b]) => {
    stringPts.push(pinCoords[a], pinCoords[b]);
  });
  const clueStrings = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(stringPts), inkLineMat);
  backdropGroup.add(clueStrings);

  // Subtle vertical wainscot architectural ink dividers flanking the clue board
  [-2.25, -2.02, 2.30, 2.52].forEach((wx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, lidH - 0.18, 0.02), solidInkMat);
    strip.position.set(wx, 0, 0.055);
    backdropGroup.add(strip);
  });

  // Base world-space coordinates for the swinging desk lamp spotlight uniform
  const lampWorldPos = new THREE.Vector3();
  const baseLampTarget = new THREE.Vector3(-0.08, CASE_DIM.STAGE_Y + DESK_TOP_Y, 0.10);

  return {
    id: 'manga-desk',
    stageGroup,
    lidGroup,
    setVisible(visible) {
      stageGroup.visible = visible;
      lidGroup.visible = visible;
    },
    setLightStrength(t) {
      sharedUniforms.uLampIntensity.value = t;
    },
    setReveal(backdrop01, hero01, fg01) {
      const b = easeOutCubic(backdrop01);
      const h = easeOutCubic(hero01);
      const f = easeOutCubic(fg01);

      backdropGroup.scale.set(1, 1, Math.max(0.01, b));
      backdropGroup.position.z = lerp(-0.04, 0, b);

      heroGroup.scale.set(1, Math.max(0.005, h), 1);
      fgGroup.scale.set(1, Math.max(0.005, f), 1);
    },
    update(time, _dt, motionPaused) {
      if (!stageGroup.visible) return;

      // Always keep shader lamp world-space anchor synced even when paused
      lampBulb.getWorldPosition(lampWorldPos);
      sharedUniforms.uLampPos.value.copy(lampWorldPos);

      if (motionPaused) return;

      // Quiet, suspenseful noir micro-motion (zero jitter!)
      const sway = Math.sin(time * 0.72) * 0.036;
      lampHeadPivot.rotation.z = sway;
      lampHeadPivot.rotation.x = Math.cos(time * 0.54) * 0.018;

      // Spotlight pool drifts subtly across the open case dossier in sync with the shade
      sharedUniforms.uLampTarget.value.set(
        baseLampTarget.x + sway * 1.4,
        baseLampTarget.y,
        baseLampTarget.z + Math.cos(time * 0.54) * 0.04
      );

      // Midnight draft occasionally lifts one loose dossier page edge and settles it quietly back
      const draftCycle = time % 7.5;
      let lift = 0;
      if (draftCycle > 2.2 && draftCycle < 4.6) {
        const p = (draftCycle - 2.2) / 2.4;
        lift = Math.sin(p * Math.PI) * 0.13;
      }
      loosePagePivot.rotation.z = lift;

      // Gentle blind pull-cord & ink cat tail drift
      cordPivot.rotation.z = Math.sin(time * 0.85 + 0.6) * 0.042;
      mTailPivot.rotation.z = Math.sin(time * 0.9) * 0.065;
    },
  };
}
