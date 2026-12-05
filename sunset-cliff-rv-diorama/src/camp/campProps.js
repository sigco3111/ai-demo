import * as THREE from 'three';
import { createToonMaterial, createCelMesh, createGlowTexture, TOON_GRADIENT_SOFT } from '../materials/toonSystem.js';
import {
  createAwningStripeTexture,
  createGroundsheetTexture,
  createGinghamTexture,
  createWoodPlankTexture,
} from '../materials/textures.js';
import { getTerrainHeight } from '../environment/dioramaBase.js';
import { RV_TRANSFORM } from '../rv/classCRV.js';

/**
 * Builds all outdoor RV campsite elements on the cliff lawn:
 * - Extendable striped shade awning with wind-swaying cloth animation
 * - Waterproof groundsheet
 * - Draped string lights with gentle twinkling bulbs
 * - Folding camping table, 2 folding camp chairs, and warm camping lantern
 * - Charcoal BBQ grill with glowing embers & skewers
 * - Gingham picnic blanket with basket, mugs, tissue pack & wind-fluttering tissues
 * - Utility pedestal with connected shore-power cable & blue water hose
 * - Miniature folding bicycle parked beside the RV
 */
export function buildCampProps(scene, rvAnchors) {
  const group = new THREE.Group();
  group.name = 'CampProps';

  const rotY = RV_TRANSFORM.rotY;
  const glowTex = createGlowTexture('#fff8d8', '#ffc862', '#ff7d2e');

  // Shared materials
  const poleMetalMat = createToonMaterial({ color: 0xd4d7e0, specularStrength: 0.4, rimStrength: 0.35 });
  const darkMetalMat = createToonMaterial({ color: 0x333042, rimStrength: 0.25 });
  const woodMat = createToonMaterial({
    color: 0xffffff,
    map: createWoodPlankTexture({ base: '#c48d5a', alt: '#b37b49', grain: '#82522d', seam: '#4c3020', planks: 5 }),
    rimStrength: 0.32,
  });
  const warmFabricCream = createToonMaterial({ color: 0xf4e8d2, rimStrength: 0.42 });
  const campSageMat = createToonMaterial({ color: 0x5c806f, rimStrength: 0.38 });
  const campMustardMat = createToonMaterial({ color: 0xe3a84f, rimStrength: 0.45 });
  const ropeGuyMat = new THREE.LineBasicMaterial({ color: 0xe8d9be, transparent: true, opacity: 0.8 });

  // ==================== 1. WATERPROOF GROUNDSHEET (防水地垫) ====================
  const gsCenter = rvAnchors.campCenter.clone();
  const gsY = getTerrainHeight(gsCenter.x, gsCenter.z);
  const gsTex = createGroundsheetTexture();
  const groundsheetMat = createToonMaterial({
    color: 0xffffff,
    map: gsTex,
    rimStrength: 0.18,
  });
  const groundsheet = createCelMesh(
    new THREE.BoxGeometry(2.75, 0.035, 3.45),
    groundsheetMat,
    {
      outline: 0.014,
      position: [gsCenter.x, gsY + 0.02, gsCenter.z],
      rotation: [0, rotY, 0],
    }
  );
  group.add(groundsheet);

  // ==================== 2. SHADE AWNING WITH WIND-SWAYING CLOTH (遮阳天幕 + 随风轻摆) ====================
  const pFrontIn = rvAnchors.awningFrontAttach.clone();
  const pRearIn = rvAnchors.awningRearAttach.clone();
  const extendDist = 2.65;
  const pFrontOut = pFrontIn.clone().addScaledVector(rvAnchors.rvRight, extendDist);
  const pRearOut = pRearIn.clone().addScaledVector(rvAnchors.rvRight, extendDist);
  pFrontOut.y -= 0.42; // Gentle rain-shedding pitch downward
  pRearOut.y -= 0.42;

  // Two slender telescoping aluminum awning poles + ground stakes + guy-lines
  for (const outerPt of [pFrontOut, pRearOut]) {
    const gY = getTerrainHeight(outerPt.x, outerPt.z);
    const poleH = outerPt.y - gY;
    group.add(
      createCelMesh(new THREE.CylinderGeometry(0.032, 0.036, poleH, 8), poleMetalMat, {
        outline: 0.012,
        position: [outerPt.x, gY + poleH / 2, outerPt.z],
      })
    );
    // Guy-line extending diagonally to tent peg in grass
    const pegPos = outerPt.clone().addScaledVector(rvAnchors.rvRight, 0.72);
    pegPos.y = getTerrainHeight(pegPos.x, pegPos.z) + 0.03;
    const guyGeo = new THREE.BufferGeometry().setFromPoints([outerPt, pegPos]);
    group.add(new THREE.Line(guyGeo, ropeGuyMat));
    group.add(
      createCelMesh(new THREE.CylinderGeometry(0.018, 0.01, 0.14, 5), campMustardMat, {
        outline: 0,
        position: [pegPos.x, pegPos.y + 0.04, pegPos.z],
        rotation: [0, 0, -0.35],
      })
    );
  }

  // Animated subdivided awning cloth mesh (pinned at RV edge u=0 & corners, billowing softly in wind!)
  const awSegU = 14; // from RV (0) to outer pole (1)
  const awSegV = 18; // from rear (0) to front (1)
  const awPositions = new Float32Array((awSegU + 1) * (awSegV + 1) * 3);
  const awBasePositions = new Float32Array((awSegU + 1) * (awSegV + 1) * 3);
  const awUVs = new Float32Array((awSegU + 1) * (awSegV + 1) * 2);
  const awIndices = [];

  let vi = 0;
  for (let iu = 0; iu <= awSegU; iu++) {
    const u = iu / awSegU;
    for (let iv = 0; iv <= awSegV; iv++) {
      const v = iv / awSegV;
      // Bilinear interpolation between the 4 corner anchor points
      const leftPt = pRearIn.clone().lerp(pFrontIn, v);
      const rightPt = pRearOut.clone().lerp(pFrontOut, v);
      const pt = leftPt.lerp(rightPt, u);
      // Natural gentle catenary fabric sag in the middle
      const sag = Math.sin(u * Math.PI) * (0.08 + 0.05 * Math.sin(v * Math.PI));
      pt.y -= sag;
      // Add short drooping scalloped valance fringe along outer edge (u = 1)
      if (iu === awSegU) {
        pt.y -= 0.18 + Math.sin(v * Math.PI * 8) * 0.025;
      }
      awPositions[vi * 3 + 0] = pt.x;
      awPositions[vi * 3 + 1] = pt.y;
      awPositions[vi * 3 + 2] = pt.z;
      awBasePositions[vi * 3 + 0] = pt.x;
      awBasePositions[vi * 3 + 1] = pt.y;
      awBasePositions[vi * 3 + 2] = pt.z;
      awUVs[vi * 2 + 0] = v;
      awUVs[vi * 2 + 1] = u;
      vi++;
    }
  }
  for (let iu = 0; iu < awSegU; iu++) {
    for (let iv = 0; iv < awSegV; iv++) {
      const a = iu * (awSegV + 1) + iv;
      const b = a + 1;
      const c = a + (awSegV + 1);
      const d = c + 1;
      awIndices.push(a, c, b, b, c, d);
    }
  }

  const awningGeo = new THREE.BufferGeometry();
  awningGeo.setAttribute('position', new THREE.BufferAttribute(awPositions, 3));
  awningGeo.setAttribute('uv', new THREE.BufferAttribute(awUVs, 2));
  awningGeo.setIndex(awIndices);
  awningGeo.computeVertexNormals();

  const awningMat = createToonMaterial({
    color: 0xffffff,
    map: createAwningStripeTexture(),
    gradientMap: TOON_GRADIENT_SOFT,
    rimStrength: 0.42,
    rimColor: 0xffb870,
    side: THREE.DoubleSide,
  });
  const awningMesh = new THREE.Mesh(awningGeo, awningMat);
  awningMesh.castShadow = true;
  awningMesh.receiveShadow = true;
  awningMesh.name = 'ShadeAwning';
  group.add(awningMesh);

  // ==================== 3. STRING LIGHTS WITH GENTLE TWINKLE (串灯 + 轻微闪烁!) ====================
  // Extra rustic wooden lantern post near the boardwalk edge to drape a second festive catenary span
  const lampPostX = 1.95;
  const lampPostZ = 0.62;
  const lampPostY = getTerrainHeight(lampPostX, lampPostZ);
  group.add(
    createCelMesh(new THREE.CylinderGeometry(0.055, 0.068, 2.35, 7), woodMat, {
      outline: 0.015,
      position: [lampPostX, lampPostY + 1.15, lampPostZ],
    })
  );
  const lampPostTop = new THREE.Vector3(lampPostX, lampPostY + 2.24, lampPostZ);

  const stringSpans = [
    [pRearOut.clone().add(new THREE.Vector3(0, -0.05, 0)), pFrontOut.clone().add(new THREE.Vector3(0, -0.05, 0)), 7, 0.22],
    [pFrontOut.clone().add(new THREE.Vector3(0, -0.05, 0)), lampPostTop, 5, 0.30],
    [pFrontIn.clone().add(new THREE.Vector3(0, -0.08, 0)), pFrontOut.clone().add(new THREE.Vector3(0, -0.05, 0)), 4, 0.16],
  ];

  const stringBulbs = [];
  const wireMat = new THREE.LineBasicMaterial({ color: 0x261f38 });

  for (const [startPt, endPt, bulbCount, sagAmt] of stringSpans) {
    const midPt = startPt.clone().lerp(endPt, 0.5);
    midPt.y -= sagAmt;
    const curve = new THREE.QuadraticBezierCurve3(startPt, midPt, endPt);
    const wireGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(20));
    group.add(new THREE.Line(wireGeo, wireMat));

    for (let i = 1; i <= bulbCount; i++) {
      const t = i / (bulbCount + 1);
      const bp = curve.getPoint(t);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), bulbMat);
      bulb.position.copy(bp).add(new THREE.Vector3(0, -0.05, 0));
      group.add(bulb);

      const spriteMat = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.72,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.copy(bulb.position);
      sprite.scale.set(0.46, 0.46, 1);
      sprite.renderOrder = 5;
      group.add(sprite);

      stringBulbs.push({
        bulbMat,
        sprite,
        phase: Math.random() * Math.PI * 2,
        speed: 2.2 + Math.random() * 2.4,
      });
    }
  }
  // Warm camp fairy-light bounce light under the awning (positioned lower so it casts warm cozy glow without hotspot circle on top!)
  const awningGlowLight = new THREE.PointLight(0xffbe68, 2.0, 6.8, 1.5);
  awningGlowLight.position.set(gsCenter.x, gsY + 1.42, gsCenter.z);
  group.add(awningGlowLight);

  // ==================== 4. FOLDING TABLE, FOLDING CHAIRS & CAMPING LANTERN (折叠桌椅 + 小营地灯) ====================
  const campArea = new THREE.Group();
  campArea.position.set(gsCenter.x + 0.08, gsY + 0.04, gsCenter.z + 0.05);
  campArea.rotation.y = rotY;

  // Folding Wooden Roll-Top Camp Table
  const tableG = new THREE.Group();
  tableG.add(
    createCelMesh(new THREE.BoxGeometry(0.86, 0.045, 1.24), woodMat, {
      outline: 0.013,
      edges: true,
      position: [0, 0.56, 0],
    })
  );
  // X-folding table legs
  for (const tz of [-0.46, 0.46]) {
    tableG.add(
      createCelMesh(new THREE.BoxGeometry(0.04, 0.66, 0.04), woodMat, {
        outline: 0.008,
        position: [0, 0.28, tz],
        rotation: [0, 0, 0.52],
      })
    );
    tableG.add(
      createCelMesh(new THREE.BoxGeometry(0.04, 0.66, 0.04), woodMat, {
        outline: 0.008,
        position: [0, 0.28, tz],
        rotation: [0, 0, -0.52],
      })
    );
  }
  // Enamel mugs + small plate on the folding camp table
  tableG.add(createCelMesh(new THREE.CylinderGeometry(0.05, 0.045, 0.09, 10), campSageMat, { outline: 0.008, position: [0.16, 0.63, -0.26] }));
  tableG.add(createCelMesh(new THREE.CylinderGeometry(0.05, 0.045, 0.09, 10), campMustardMat, { outline: 0.008, position: [-0.14, 0.63, 0.24] }));
  tableG.add(createCelMesh(new THREE.CylinderGeometry(0.14, 0.11, 0.025, 12), warmFabricCream, { outline: 0.008, position: [0.05, 0.595, 0.18] }));

  // === SMALL CAMPING LANTERN (小营地灯, glowing warmly right on the folding table!) ===
  const lanternG = new THREE.Group();
  lanternG.position.set(-0.12, 0.58, -0.14);
  const lanternRedMat = createToonMaterial({ color: 0xcf4f42, rimStrength: 0.45 });
  lanternG.add(createCelMesh(new THREE.CylinderGeometry(0.085, 0.095, 0.08, 12), lanternRedMat, { outline: 0.009, position: [0, 0.04, 0] }));
  // Glowing glass chimney
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffebaa })
  );
  lanternGlass.position.y = 0.15;
  lanternG.add(lanternGlass);
  // Hat cap & bail handle
  lanternG.add(createCelMesh(new THREE.ConeGeometry(0.115, 0.075, 12), lanternRedMat, { outline: 0.009, position: [0, 0.25, 0] }));
  lanternG.add(createCelMesh(new THREE.TorusGeometry(0.085, 0.01, 6, 12, Math.PI), poleMetalMat, { outline: 0, position: [0, 0.27, 0] }));
  // Warm glow halo + warm camp table point light
  const lanternHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.88,
    })
  );
  lanternHalo.position.set(0, 0.16, 0);
  lanternHalo.scale.set(0.75, 0.75, 1);
  lanternHalo.renderOrder = 5;
  lanternG.add(lanternHalo);
  const lanternLight = new THREE.PointLight(0xffae4a, 2.2, 4.6, 1.6);
  lanternLight.position.set(0, 0.28, 0);
  lanternG.add(lanternLight);
  tableG.add(lanternG);
  campArea.add(tableG);

  // Two Cozy Folding Camp Chairs (Kermit-style wooden frame + canvas sling)
  function createFoldingChair(x, z, yaw, fabricMat) {
    const ch = new THREE.Group();
    ch.position.set(x, 0, z);
    ch.rotation.y = yaw;
    // Wooden frame legs
    for (const sx of [-0.26, 0.26]) {
      ch.add(createCelMesh(new THREE.BoxGeometry(0.04, 0.42, 0.04), woodMat, { outline: 0.008, position: [sx, 0.21, 0.20], rotation: [0.12, 0, 0] }));
      ch.add(createCelMesh(new THREE.BoxGeometry(0.04, 0.84, 0.04), woodMat, { outline: 0.008, position: [sx, 0.41, -0.22], rotation: [-0.18, 0, 0] }));
      // Wooden armrests
      ch.add(createCelMesh(new THREE.BoxGeometry(0.055, 0.035, 0.50), woodMat, { outline: 0.008, position: [sx, 0.54, 0.01] }));
    }
    // Canvas seat & backrest
    ch.add(createCelMesh(new THREE.BoxGeometry(0.50, 0.045, 0.44), fabricMat, { outline: 0.01, position: [0, 0.38, 0.02], rotation: [-0.08, 0, 0] }));
    ch.add(createCelMesh(new THREE.BoxGeometry(0.50, 0.38, 0.045), fabricMat, { outline: 0.01, position: [0, 0.68, -0.24], rotation: [-0.18, 0, 0] }));
    return ch;
  }
  campArea.add(createFoldingChair(-0.76, -0.22, 1.35, campSageMat));
  campArea.add(createFoldingChair(0.76, 0.34, -2.05, campMustardMat));
  // Cute vintage cooler box next to the camp table
  const coolerMat = createToonMaterial({ color: 0x4b7e86, rimStrength: 0.42 });
  campArea.add(createCelMesh(new THREE.BoxGeometry(0.52, 0.36, 0.34), coolerMat, { outline: 0.012, edges: true, position: [-0.66, 0.18, -1.15], rotation: [0, 0.25, 0] }));
  campArea.add(createCelMesh(new THREE.BoxGeometry(0.54, 0.07, 0.36), warmFabricCream, { outline: 0.01, position: [-0.66, 0.38, -1.15], rotation: [0, 0.25, 0] }));

  group.add(campArea);

  // ==================== 5. CHARCOAL BBQ GRILL (烧烤炉) ====================
  const bbqX = 1.65;
  const bbqZ = -3.15;
  const bbqY = getTerrainHeight(bbqX, bbqZ);
  const bbqGroup = new THREE.Group();
  bbqGroup.position.set(bbqX, bbqY, bbqZ);
  bbqGroup.rotation.y = 0.45;

  const bbqRedMat = createToonMaterial({ color: 0xc24942, rimStrength: 0.48, specularStrength: 0.3 });
  // Tripod steel legs + lower ash shelf
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    bbqGroup.add(
      createCelMesh(new THREE.CylinderGeometry(0.022, 0.024, 0.72, 6), poleMetalMat, {
        outline: 0.008,
        position: [Math.cos(a) * 0.22, 0.35, Math.sin(a) * 0.22],
        rotation: [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16],
      })
    );
  }
  // Kettle fire bowl (hemisphere)
  bbqGroup.add(
    createCelMesh(
      new THREE.SphereGeometry(0.36, 14, 10, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
      bbqRedMat,
      { outline: 0.016, position: [0, 0.76, 0] }
    )
  );
  // Glowing charcoal bed inside!
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a22 });
  const emberDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.06, 12), emberMat);
  emberDisc.position.y = 0.64;
  bbqGroup.add(emberDisc);
  // Individual glowing charcoal lumps
  for (let c = 0; c < 7; c++) {
    const ca = c * 1.1;
    const cr = 0.06 + (c % 3) * 0.07;
    bbqGroup.add(
      new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.05, 0),
        c % 2 === 0 ? emberMat : darkMetalMat
      ).translateX(Math.cos(ca) * cr).translateY(0.68).translateZ(Math.sin(ca) * cr)
    );
  }
  // Steel grill grate bars
  bbqGroup.add(
    createCelMesh(new THREE.TorusGeometry(0.34, 0.014, 6, 16), poleMetalMat, {
      outline: 0,
      position: [0, 0.77, 0],
      rotation: [Math.PI / 2, 0, 0],
    })
  );
  for (let gx = -0.24; gx <= 0.24; gx += 0.095) {
    const len = Math.sqrt(Math.max(0.01, 0.33 * 0.33 - gx * gx)) * 2;
    bbqGroup.add(
      createCelMesh(new THREE.CylinderGeometry(0.008, 0.008, len, 5), poleMetalMat, {
        outline: 0,
        position: [gx, 0.77, 0],
        rotation: [Math.PI / 2, 0, 0],
      })
    );
  }
  // Propped-open dome lid clipped to side of kettle
  bbqGroup.add(
    createCelMesh(
      new THREE.SphereGeometry(0.36, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      bbqRedMat,
      { outline: 0.016, position: [-0.28, 0.92, -0.18], rotation: [0.45, 0.2, 1.02] }
    )
  );
  // Warm BBQ ember point light + rising faint ember/smoke puffs
  const bbqLight = new THREE.PointLight(0xff5e28, 1.8, 3.8, 1.7);
  bbqLight.position.set(0, 0.95, 0);
  bbqGroup.add(bbqLight);

  const bbqPuffs = [];
  const puffMat = new THREE.MeshBasicMaterial({ color: 0xffe2c8, transparent: true, opacity: 0.24, depthWrite: false });
  const puffGeo = new THREE.SphereGeometry(0.08, 8, 8);
  for (let p = 0; p < 5; p++) {
    const puff = new THREE.Mesh(puffGeo, puffMat.clone());
    puff.position.set(0, 0.85 + p * 0.28, 0);
    bbqGroup.add(puff);
    bbqPuffs.push({ mesh: puff, phase: p * 1.25 });
  }
  group.add(bbqGroup);

  // ==================== 6. PICNIC BLANKET & WIND-FLUTTERING TISSUES (野餐垫 + 纸巾被风轻掀!) ====================
  const picX = -0.58;
  const picZ = 3.25;
  const picY = getTerrainHeight(picX, picZ);
  const picnicGroup = new THREE.Group();
  picnicGroup.position.set(picX, picY + 0.025, picZ);
  picnicGroup.rotation.y = -0.32;

  // Coral-and-cream gingham picnic mat
  const picnicMat = createToonMaterial({
    color: 0xffffff,
    map: createGinghamTexture(),
    rimStrength: 0.28,
  });
  picnicGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.05, 0.025, 1.65), picnicMat, {
      outline: 0.012,
      position: [0, 0.01, 0],
    })
  );

  // Wicker picnic basket
  const wickerMat = createToonMaterial({ color: 0xc99358, rimStrength: 0.35 });
  picnicGroup.add(createCelMesh(new THREE.BoxGeometry(0.52, 0.30, 0.36), wickerMat, { outline: 0.012, edges: true, position: [-0.52, 0.17, -0.36], rotation: [0, 0.2, 0] }));
  picnicGroup.add(createCelMesh(new THREE.TorusGeometry(0.18, 0.02, 6, 12, Math.PI), wickerMat, { outline: 0.008, position: [-0.52, 0.32, -0.36], rotation: [0, 0.2, 0] }));

  // Wooden snack tray with cute sunset-colored melon soda / tea bottles & pastries
  picnicGroup.add(createCelMesh(new THREE.BoxGeometry(0.46, 0.03, 0.34), woodMat, { outline: 0.009, position: [0.16, 0.035, -0.18], rotation: [0, -0.14, 0] }));
  picnicGroup.add(createCelMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.20, 10), campSageMat, { outline: 0.008, position: [0.04, 0.14, -0.22] }));
  picnicGroup.add(createCelMesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 10), warmFabricCream, { outline: 0.008, position: [0.24, 0.095, -0.14] }));

  // Miniature pastel tissue box + loose paper tissues/napkins gently lifted & fluttered by the sea breeze!
  const tissueBoxMat = createToonMaterial({ color: 0x8db8c8, rimStrength: 0.32 });
  picnicGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.24, 0.10, 0.14), tissueBoxMat, {
      outline: 0.009,
      position: [0.54, 0.07, 0.28],
      rotation: [0, 0.38, 0],
    })
  );

  // Animated paper tissue meshes (1 pulled-up tissue sticking out of the box + 2 flat napkins on the mat whose corners lift in gusts!)
  const tissueMat = createToonMaterial({
    color: 0xfffcf5,
    emissive: 0x261d14,
    emissiveIntensity: 0.18,
    rimStrength: 0.5,
    rimColor: 0xffcf94,
    side: THREE.DoubleSide,
  });

  const animatedTissues = [];

  // Tissue A: Soft pulled tissue peeking out of the tissue box, fluttering continuously
  const pullGeo = new THREE.PlaneGeometry(0.16, 0.18, 6, 6);
  pullGeo.translate(0, 0.09, 0);
  const pullBase = new Float32Array(pullGeo.attributes.position.array);
  const pullTissue = new THREE.Mesh(pullGeo, tissueMat);
  pullTissue.position.set(0.54, 0.115, 0.28);
  pullTissue.rotation.y = 0.38;
  pullTissue.castShadow = true;
  picnicGroup.add(pullTissue);
  animatedTissues.push({ geo: pullGeo, base: pullBase, type: 'pull', phase: 0.0 });

  // Tissue B & C: Two square white paper napkins resting on the picnic mat (one anchored by a small pebble/corner, free corner lifting & fluttering in the sea wind!)
  const napkinConfigs = [
    { x: 0.18, z: 0.36, ry: 0.28, size: 0.30, phase: 0.8 },
    { x: -0.32, z: 0.26, ry: -0.45, size: 0.26, phase: 2.3 },
  ];
  for (const cfg of napkinConfigs) {
    const nGeo = new THREE.PlaneGeometry(cfg.size, cfg.size, 8, 8);
    nGeo.rotateX(-Math.PI / 2);
    const nBase = new Float32Array(nGeo.attributes.position.array);
    const napkin = new THREE.Mesh(nGeo, tissueMat);
    napkin.position.set(cfg.x, 0.032, cfg.z);
    napkin.rotation.y = cfg.ry;
    napkin.castShadow = true;
    napkin.receiveShadow = true;
    picnicGroup.add(napkin);
    animatedTissues.push({ geo: nGeo, base: nBase, type: 'napkin', size: cfg.size, phase: cfg.phase });
  }
  group.add(picnicGroup);

  // ==================== 7. UTILITY PEDESTAL & CONNECTED WATER/POWER LINES (连接水电桩的管线) ====================
  const pedX = -6.95;
  const pedZ = -4.55;
  const pedY = getTerrainHeight(pedX, pedZ);
  const pedGroup = new THREE.Group();
  pedGroup.position.set(pedX, pedY, pedZ);
  pedGroup.rotation.y = 0.55;

  const pedGreenMat = createToonMaterial({ color: 0x456e67, rimStrength: 0.4 });
  // Concrete base pad
  pedGroup.add(createCelMesh(new THREE.BoxGeometry(0.68, 0.14, 0.68), createToonMaterial({ color: 0x9b95a3 }), { outline: 0.014, position: [0, 0.07, 0] }));
  // Utility tower box + slanted rain cap
  pedGroup.add(createCelMesh(new THREE.BoxGeometry(0.36, 1.02, 0.32), pedGreenMat, { outline: 0.016, edges: true, position: [0, 0.62, 0] }));
  pedGroup.add(createCelMesh(new THREE.BoxGeometry(0.42, 0.08, 0.38), darkMetalMat, { outline: 0.012, position: [0, 1.15, 0], rotation: [0.12, 0, 0] }));
  // Glowing green status indicator LED + outlet plate + brass water tap
  pedGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0x7eff9b })).translateX(0.08).translateY(0.95).translateZ(0.17));
  pedGroup.add(createCelMesh(new THREE.BoxGeometry(0.18, 0.22, 0.04), darkMetalMat, { outline: 0, position: [-0.04, 0.84, 0.17] }));
  // Brass water spigot on side of pedestal
  pedGroup.add(createCelMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), createToonMaterial({ color: 0xd9a84e }), { outline: 0.008, position: [0.22, 0.56, 0.04], rotation: [0, 0, Math.PI / 2] }));
  group.add(pedGroup);

  // Exact world start points on the pedestal
  pedGroup.updateMatrixWorld(true);
  const pedPowerOut = new THREE.Vector3(-0.04, 0.80, 0.19).applyMatrix4(pedGroup.matrixWorld);
  const pedWaterOut = new THREE.Vector3(0.28, 0.54, 0.04).applyMatrix4(pedGroup.matrixWorld);

  // Curved Shore Power Cable (dark charcoal with yellow plug collars) draped over grass into RV!
  const pMid1 = pedPowerOut.clone().lerp(rvAnchors.powerPort, 0.25);
  pMid1.y = getTerrainHeight(pMid1.x, pMid1.z) + 0.05;
  pMid1.z += 0.35;
  const pMid2 = pedPowerOut.clone().lerp(rvAnchors.powerPort, 0.68);
  pMid2.y = getTerrainHeight(pMid2.x, pMid2.z) + 0.05;
  pMid2.z += 0.55;
  const powerCurve = new THREE.CatmullRomCurve3([
    pedPowerOut,
    new THREE.Vector3(pedPowerOut.x + 0.15, pedY + 0.26, pedPowerOut.z + 0.25),
    pMid1,
    pMid2,
    rvAnchors.powerPort.clone().add(new THREE.Vector3(-0.22, -0.18, 0.06)),
    rvAnchors.powerPort,
  ]);
  group.add(
    createCelMesh(new THREE.TubeGeometry(powerCurve, 36, 0.032, 7, false), darkMetalMat, {
      outline: 0.01,
    })
  );

  // Curved Blue Fresh-Water Hose resting beside the power cable into RV water inlet!
  const waterHoseMat = createToonMaterial({ color: 0x4ea3cc, rimStrength: 0.45, rimColor: 0xffe2b0 });
  const wMid1 = pedWaterOut.clone().lerp(rvAnchors.waterPort, 0.32);
  wMid1.y = getTerrainHeight(wMid1.x, wMid1.z) + 0.045;
  wMid1.z -= 0.28;
  const wMid2 = pedWaterOut.clone().lerp(rvAnchors.waterPort, 0.72);
  wMid2.y = getTerrainHeight(wMid2.x, wMid2.z) + 0.045;
  wMid2.z -= 0.12;
  const waterCurve = new THREE.CatmullRomCurve3([
    pedWaterOut,
    new THREE.Vector3(pedWaterOut.x + 0.22, pedY + 0.20, pedWaterOut.z - 0.15),
    wMid1,
    wMid2,
    rvAnchors.waterPort.clone().add(new THREE.Vector3(-0.22, -0.16, -0.05)),
    rvAnchors.waterPort,
  ]);
  group.add(
    createCelMesh(new THREE.TubeGeometry(waterCurve, 36, 0.028, 7, false), waterHoseMat, {
      outline: 0.01,
    })
  );

  // ==================== 8. SMALL FOLDING BICYCLE BESIDE THE RV (露营车旁的小型折叠自行车!) ====================
  const bikeSpot = rvAnchors.bikeSpot.clone();
  const bikeY = getTerrainHeight(bikeSpot.x, bikeSpot.z);
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(bikeSpot.x, bikeY, bikeSpot.z);
  bikeGroup.rotation.y = rotY + 0.78;
  bikeGroup.rotation.z = -0.14; // Leaning naturally on its side kickstand!

  const bikeFrameMat = createToonMaterial({ color: 0xe8b24c, rimStrength: 0.5, specularStrength: 0.32 });
  const bikeTireMat = createToonMaterial({ color: 0x2a2736 });
  const bikeLeatherMat = createToonMaterial({ color: 0x7d482d, rimStrength: 0.32 });

  // Compact 20"-scale wheels (front z=+0.46, rear z=-0.46, radius 0.24)
  for (const wz of [-0.44, 0.44]) {
    bikeGroup.add(
      createCelMesh(new THREE.TorusGeometry(0.23, 0.036, 8, 18), bikeTireMat, {
        outline: 0.012,
        position: [0, 0.26, wz],
        rotation: [0, Math.PI / 2, 0],
      })
    );
    bikeGroup.add(
      createCelMesh(new THREE.TorusGeometry(0.185, 0.016, 6, 16), poleMetalMat, {
        outline: 0,
        position: [0, 0.26, wz],
        rotation: [0, Math.PI / 2, 0],
      })
    );
    // Hub + minimal clean anime spokes
    bikeGroup.add(
      createCelMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 8), poleMetalMat, {
        outline: 0,
        position: [0, 0.26, wz],
        rotation: [0, 0, Math.PI / 2],
      })
    );
    for (let sp = 0; sp < 4; sp++) {
      bikeGroup.add(
        new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.36, 4), poleMetalMat)
          .translateY(0.26)
          .translateZ(wz)
          .rotateX((sp / 4) * Math.PI)
      );
    }
  }
  // Low folding main frame tube + distinct central folding hinge clasp!
  const frameCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.26, -0.44),
    new THREE.Vector3(0, 0.35, -0.14),
    new THREE.Vector3(0, 0.44, 0.14),
    new THREE.Vector3(0, 0.56, 0.36),
  ]);
  bikeGroup.add(createCelMesh(new THREE.TubeGeometry(frameCurve, 16, 0.03, 7, false), bikeFrameMat, { outline: 0.01 }));
  // Folding hinge latch block in center of main frame
  bikeGroup.add(createCelMesh(new THREE.BoxGeometry(0.09, 0.10, 0.09), darkMetalMat, { outline: 0.008, position: [0, 0.42, 0.06] }));
  // Front fork + tall folding stem + straight handlebars + leather grips
  bikeGroup.add(createCelMesh(new THREE.CylinderGeometry(0.022, 0.024, 0.78, 7), poleMetalMat, { outline: 0.009, position: [0, 0.62, 0.38], rotation: [-0.20, 0, 0] }));
  bikeGroup.add(createCelMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.48, 7), poleMetalMat, { outline: 0.008, position: [0, 0.99, 0.30], rotation: [0, 0, Math.PI / 2] }));
  for (const gx of [-0.21, 0.21]) {
    bikeGroup.add(createCelMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 7), bikeLeatherMat, { outline: 0, position: [gx, 0.99, 0.30], rotation: [0, 0, Math.PI / 2] }));
  }
  // Cute miniature front wicker basket on handlebars!
  bikeGroup.add(createCelMesh(new THREE.BoxGeometry(0.24, 0.17, 0.18), wickerMat, { outline: 0.009, edges: true, position: [0, 0.84, 0.46] }));
  // Tall folding bike seatpost + brown leather saddle
  bikeGroup.add(createCelMesh(new THREE.CylinderGeometry(0.018, 0.022, 0.60, 7), poleMetalMat, { outline: 0.008, position: [0, 0.60, -0.16], rotation: [-0.18, 0, 0] }));
  bikeGroup.add(createCelMesh(new THREE.BoxGeometry(0.14, 0.06, 0.24), bikeLeatherMat, { outline: 0.009, position: [0, 0.90, -0.22] }));
  // Chainring + kickstand touching ground
  bikeGroup.add(createCelMesh(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 12), darkMetalMat, { outline: 0, position: [0.05, 0.30, -0.12], rotation: [0, 0, Math.PI / 2] }));
  bikeGroup.add(createCelMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 5), darkMetalMat, { outline: 0, position: [0.11, 0.15, -0.20], rotation: [0, 0, 0.55] }));

  group.add(bikeGroup);
  scene.add(group);

  // ==================== ANIMATION UPDATE ====================
  const brightBulb = new THREE.Color('#fff1bd');
  const warmBulb = new THREE.Color('#ffae48');

  return {
    group,
    update(elapsed) {
      // 1. Awning cloth swaying gently in the coastal breeze (天幕布料随风轻摆)
      const posAttr = awningGeo.attributes.position;
      let idx = 0;
      for (let iu = 0; iu <= awSegU; iu++) {
        const u = iu / awSegU;
        for (let iv = 0; iv <= awSegV; iv++) {
          const v = iv / awSegV;
          const bx = awBasePositions[idx * 3 + 0];
          const by = awBasePositions[idx * 3 + 1];
          const bz = awBasePositions[idx * 3 + 2];

          // Pinned at u=0 (RV rail) and corners (u=1, v=0 or v=1)
          const edgePin = Math.sin(v * Math.PI);
          const spanFactor = Math.sin(u * Math.PI);
          const valanceFactor = iu === awSegU ? 1.0 : 0.0;

          const waveY =
            (Math.sin(elapsed * 2.1 + v * 5.0 + u * 3.2) * 0.045 +
              Math.cos(elapsed * 3.3 - v * 3.8) * 0.02) *
            (spanFactor * 0.85 + valanceFactor * edgePin * 0.55);
          const flapX =
            valanceFactor *
            (0.25 + 0.75 * edgePin) *
            Math.sin(elapsed * 3.4 + v * 6.5) *
            0.055;

          posAttr.setXYZ(idx, bx + flapX, by + waveY, bz);
          idx++;
        }
      }
      posAttr.needsUpdate = true;
      awningGeo.computeVertexNormals();

      // 2. String lights subtle warm twinkling (串灯轻微闪烁)
      for (const b of stringBulbs) {
        const f =
          0.5 +
          0.35 * Math.sin(elapsed * b.speed + b.phase) +
          0.15 * Math.sin(elapsed * (b.speed * 2.3) + b.phase * 1.7);
        b.bulbMat.color.copy(warmBulb).lerp(brightBulb, f);
        b.sprite.material.opacity = 0.45 + f * 0.45;
        const sc = 0.36 + f * 0.22;
        b.sprite.scale.set(sc, sc, 1);
      }

      // 3. Camping lantern & BBQ ember gentle organic warmth flicker
      lanternLight.intensity = 2.0 + Math.sin(elapsed * 4.2) * 0.18 + Math.sin(elapsed * 7.5) * 0.08;
      bbqLight.intensity = 1.5 + Math.sin(elapsed * 3.6 + 1.2) * 0.35;
      for (const p of bbqPuffs) {
        const t = ((elapsed * 0.42 + p.phase) % 1.0);
        p.mesh.position.set(
          Math.sin(elapsed * 1.8 + p.phase) * 0.12 * t,
          0.84 + t * 1.15,
          Math.cos(elapsed * 1.5 + p.phase) * 0.08 * t
        );
        const s = 0.6 + t * 1.45;
        p.mesh.scale.setScalar(s);
        p.mesh.material.opacity = Math.sin(t * Math.PI) * 0.24;
      }

      // 4. Tissues on picnic blanket gently lifted & fluttered by gusts (野餐垫上的纸巾被风轻掀!)
      const gust = 0.5 + 0.5 * Math.sin(elapsed * 1.15) * Math.sin(elapsed * 0.62 + 0.8);
      for (const t of animatedTissues) {
        const attr = t.geo.attributes.position;
        if (t.type === 'pull') {
          for (let k = 0; k < attr.count; k++) {
            const bx = t.base[k * 3 + 0];
            const by = t.base[k * 3 + 1];
            const bz = t.base[k * 3 + 2];
            const hNorm = Math.max(0, by / 0.18);
            const swayZ =
              Math.sin(elapsed * 4.4 + hNorm * 3.5) * 0.045 * hNorm * (0.55 + gust * 0.9);
            const swayX =
              Math.cos(elapsed * 3.2 + bx * 8.0) * 0.02 * hNorm * hNorm;
            attr.setXYZ(k, bx + swayX, by, bz + swayZ);
          }
        } else {
          const half = t.size * 0.5;
          for (let k = 0; k < attr.count; k++) {
            const bx = t.base[k * 3 + 0];
            const by = t.base[k * 3 + 1];
            const bz = t.base[k * 3 + 2];
            // Corner (-half, -half) stays pinned; opposite corner (+half, +half) lifts & curls in gusts!
            const u = (bx + half) / t.size;
            const v = (bz + half) / t.size;
            const cornerWeight = Math.pow(Math.max(0, u * 0.72 + v * 0.58 - 0.22), 1.85);
            const liftWave =
              (0.45 + 0.55 * Math.sin(elapsed * 2.4 + t.phase)) * (0.4 + 0.85 * gust);
            const flutter = Math.sin(elapsed * 6.8 + u * 5.0 + t.phase) * 0.018 * cornerWeight;
            const liftY = cornerWeight * (0.095 * liftWave) + Math.max(0, flutter);
            const curlPull = -cornerWeight * 0.025 * liftWave;
            attr.setXYZ(k, bx + curlPull, by + liftY, bz + curlPull);
          }
        }
        attr.needsUpdate = true;
        t.geo.computeVertexNormals();
      }
    },
  };
}
