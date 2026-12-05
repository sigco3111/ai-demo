import * as THREE from 'three';
import { ExplodeRegistry, MaterialPalette } from '../types/architecture';
import {
  createCurvedRoofGeometries,
  createCurvedRoofRibGeometry,
  evaluateRoofProfile,
  RoofCurveParams,
} from '../geometry/RoofCurve';
import { DIMENSIONS } from './dimensions';

interface RoofTierConfig extends RoofCurveParams {
  id: string;
  ribCount: number;
  ridgeCount: number;
  rafterCount: number;
  rafterInnerR: number;
  rafterInnerY: number;
  explodeY: number;
  start: number;
  end: number;
  uvRepeatX: number;
  uvRepeatY: number;
}

/**
 * Builds a single curved imperial blue glazed roof tier (琉璃瓦圆顶) with:
 * - Juzhe (举折) concave sweeping Lathe surface + upturned eaves (起翘)
 * - Painted under-eave soffit & gilded eave fascia
 * - Instanced curved 3D barrel-tile ribs (筒瓦) & 12 prominent radial ridges (垂脊)
 * - Instanced circular eave-end tiles (瓦当) & drip tiles (滴水)
 * - Instanced exposed green-and-gold radial roof rafters (檐椽)
 */
function buildSingleRoofTier(
  cfg: RoofTierConfig,
  palette: MaterialPalette
): THREE.Group {
  const group = new THREE.Group();
  group.name = cfg.id;

  // Clone material only to set tier-specific UV repeat while sharing underlying CanvasTextures!
  const tileMat = palette.blueGlazedTile.clone();
  if (tileMat.map) {
    tileMat.map = tileMat.map.clone();
    tileMat.map.repeat.set(cfg.uvRepeatX, cfg.uvRepeatY);
    tileMat.map.needsUpdate = true;
  }
  if (tileMat.bumpMap) {
    tileMat.bumpMap = tileMat.bumpMap.clone();
    tileMat.bumpMap.repeat.set(cfg.uvRepeatX, cfg.uvRepeatY);
    tileMat.bumpMap.needsUpdate = true;
  }
  if (tileMat.roughnessMap) {
    tileMat.roughnessMap = tileMat.roughnessMap.clone();
    tileMat.roughnessMap.repeat.set(cfg.uvRepeatX, cfg.uvRepeatY);
    tileMat.roughnessMap.needsUpdate = true;
  }

  const { topGeometry, soffitGeometry, fasciaGeometry } = createCurvedRoofGeometries(
    cfg,
    84,
    28,
    cfg.rafterInnerR - 0.15,
    cfg.rafterInnerY - 0.1
  );

  // 1. Main curved cobalt-blue glazed ceramic shell
  const roofShell = new THREE.Mesh(topGeometry, tileMat);
  roofShell.castShadow = true;
  roofShell.receiveShadow = true;
  group.add(roofShell);

  // 2. Underside painted soffit shell
  const soffit = new THREE.Mesh(soffitGeometry, palette.polychromeSoffit);
  soffit.receiveShadow = true;
  group.add(soffit);

  // 3. Upturned golden eave fascia trim (瓦口连檐)
  const fascia = new THREE.Mesh(fasciaGeometry, palette.goldLeaf);
  group.add(fascia);

  // 4. Instanced 3D curved barrel tile ribs (筒瓦) hugging the exact juzhe profile
  const ribGeo = createCurvedRoofRibGeometry(cfg, 0.052, 0.025, 18, 5);
  const ribInst = new THREE.InstancedMesh(ribGeo, palette.blueGlazedRib, cfg.ribCount);
  ribInst.castShadow = false; // Main shell already casts crisp roof shadow; avoids shadow acne
  ribInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < cfg.ribCount; i++) {
    const a = (i / cfg.ribCount) * Math.PI * 2;
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ribInst.setMatrixAt(i, dummy.matrix);
  }
  ribInst.instanceMatrix.needsUpdate = true;
  group.add(ribInst);

  // 5. 12 Prominent curved radial ridges (垂脊) dividing the roof into 12 architectural bays
  const ridgeGeo = createCurvedRoofRibGeometry(cfg, 0.105, 0.065, 22, 6);
  const ridgeInst = new THREE.InstancedMesh(ridgeGeo, palette.blueGlazedRib, cfg.ridgeCount);
  ridgeInst.castShadow = true;
  ridgeInst.receiveShadow = true;

  for (let i = 0; i < cfg.ridgeCount; i++) {
    // Align ridges with the 12 columns (15° offset)
    const a = (i / cfg.ridgeCount) * Math.PI * 2 + Math.PI / 12;
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ridgeInst.setMatrixAt(i, dummy.matrix);
  }
  ridgeInst.instanceMatrix.needsUpdate = true;
  group.add(ridgeInst);

  // 6. Instanced circular Eave-End Tiles (瓦当) & Drip Tiles (滴水) around the upturned rim
  const eavePt = evaluateRoofProfile(cfg, 1.0);
  const wadangGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.06, 10);
  wadangGeo.rotateX(Math.PI * 0.5); // Face radially outward along +Z
  const wadangInst = new THREE.InstancedMesh(wadangGeo, palette.goldLeaf, cfg.ribCount);

  const dripGeo = new THREE.ConeGeometry(0.08, 0.14, 3);
  dripGeo.rotateX(Math.PI); // Point downward
  const dripInst = new THREE.InstancedMesh(dripGeo, palette.blueGlazedRib, cfg.ribCount);

  for (let i = 0; i < cfg.ribCount; i++) {
    const a = (i / cfg.ribCount) * Math.PI * 2;
    const rEdge = eavePt.r + 0.04;
    dummy.position.set(Math.sin(a) * rEdge, eavePt.y + 0.02, Math.cos(a) * rEdge);
    dummy.rotation.set(-0.22, a, 0, 'YXZ');
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    wadangInst.setMatrixAt(i, dummy.matrix);

    const aMid = ((i + 0.5) / cfg.ribCount) * Math.PI * 2;
    dummy.position.set(Math.sin(aMid) * (rEdge + 0.02), eavePt.y - 0.12, Math.cos(aMid) * (rEdge + 0.02));
    dummy.rotation.set(0, aMid, 0);
    dummy.updateMatrix();
    dripInst.setMatrixAt(i, dummy.matrix);
  }
  wadangInst.instanceMatrix.needsUpdate = true;
  dripInst.instanceMatrix.needsUpdate = true;
  group.add(wadangInst);
  group.add(dripInst);

  // 7. Instanced exposed green-painted rafters (檐椽) tucked STRICTLY beneath the curved roof soffit
  // Compute roof surface Y at rafter inner and outer radii so rafters NEVER pierce the blue tiles!
  const tInner = Math.max(
    0,
    Math.min(1, (cfg.rafterInnerR - cfg.innerRadius) / (cfg.outerRadius - cfg.innerRadius))
  );
  const innerSurfacePt = evaluateRoofProfile(cfg, tInner);
  const rafterOuterR = cfg.outerRadius - 0.18;
  const tOuter = Math.max(
    0,
    Math.min(1, (rafterOuterR - cfg.innerRadius) / (cfg.outerRadius - cfg.innerRadius))
  );
  const outerSurfacePt = evaluateRoofProfile(cfg, tOuter);
  const tMid = (tInner + tOuter) * 0.5;
  const midSurfacePt = evaluateRoofProfile(cfg, tMid);

  // Drop rafters safely below both endpoints and the concave midpoint belly
  const rafterInnerY = Math.min(cfg.rafterInnerY, innerSurfacePt.y - 0.34);
  const rafterOuterY = Math.min(outerSurfacePt.y - 0.28, midSurfacePt.y - 0.32);

  const rafterDx = rafterOuterR - cfg.rafterInnerR;
  const rafterDy = rafterOuterY - rafterInnerY;
  const rafterLen = Math.hypot(rafterDx, rafterDy);
  const rafterTilt = Math.atan2(rafterDy, rafterDx);

  const rafterGeo = new THREE.CylinderGeometry(0.052, 0.052, rafterLen, 6);
  rafterGeo.rotateX(Math.PI * 0.5); // Align along +Z
  const rafterInst = new THREE.InstancedMesh(rafterGeo, palette.rafterGreen, cfg.rafterCount);
  rafterInst.receiveShadow = true;

  const rafterTipGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.075, 6);
  rafterTipGeo.rotateX(Math.PI * 0.5);
  const rafterTipInst = new THREE.InstancedMesh(rafterTipGeo, palette.goldLeaf, cfg.rafterCount);

  const midR = (cfg.rafterInnerR + rafterOuterR) * 0.5;
  const midY = (rafterInnerY + rafterOuterY) * 0.5;

  for (let i = 0; i < cfg.rafterCount; i++) {
    const a = (i / cfg.rafterCount) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * midR, midY, Math.cos(a) * midR);
    dummy.rotation.set(-rafterTilt, a, 0, 'YXZ');
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    rafterInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(Math.sin(a) * rafterOuterR, rafterOuterY, Math.cos(a) * rafterOuterR);
    dummy.updateMatrix();
    rafterTipInst.setMatrixAt(i, dummy.matrix);
  }
  rafterInst.instanceMatrix.needsUpdate = true;
  rafterTipInst.instanceMatrix.needsUpdate = true;
  group.add(rafterInst);
  group.add(rafterTipInst);

  // Subtle top glazed collar molding where roof meets upper drum wall
  if (cfg.innerRadius > 1.0) {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.innerRadius + 0.08, 0.14, 10, 64),
      palette.blueGlazedRib
    );
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = cfg.innerY + 0.02;
    group.add(collar);
  }

  return group;
}

/**
 * Builds the lustrous multi-tier Gilded Finial (鎏金宝顶) crowning the upper conical roof.
 */
function buildGildedFinial(palette: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  group.name = 'GildedFinial';

  const { finial } = DIMENSIONS.roofs;
  const H = finial.height;

  // Sculpted Lathe profile: broad lotus pedestal -> cinched waist -> lustrous golden pearl -> ringed spire
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(1.18, 0),
    new THREE.Vector2(1.12, H * 0.08),
    new THREE.Vector2(0.95, H * 0.16),
    new THREE.Vector2(0.72, H * 0.24),
    new THREE.Vector2(0.84, H * 0.31),
    new THREE.Vector2(0.62, H * 0.38),
    // Main bulbous gilded orb (宝顶金珠)
    new THREE.Vector2(0.82, H * 0.48),
    new THREE.Vector2(0.86, H * 0.58),
    new THREE.Vector2(0.7, H * 0.68),
    // Cinched upper collar + flame rings
    new THREE.Vector2(0.32, H * 0.74),
    new THREE.Vector2(0.42, H * 0.78),
    new THREE.Vector2(0.24, H * 0.83),
    // Slender sky-pointing spire (宝尖)
    new THREE.Vector2(0.14, H * 0.91),
    new THREE.Vector2(0.045, H * 0.98),
    new THREE.Vector2(0.005, H),
  ];

  const finialGeo = new THREE.LatheGeometry(pts, 36);
  finialGeo.computeVertexNormals();
  const finialMesh = new THREE.Mesh(finialGeo, palette.gildedFinial);
  finialMesh.castShadow = true;
  finialMesh.receiveShadow = true;
  group.add(finialMesh);

  // 16 Instanced sculpted gilded lotus petals (仰莲宝座瓣) encircling the base
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.22, 0.24, 0.14, 0.56);
  petalShape.quadraticCurveTo(0, 0.74, 0, 0.76);
  petalShape.quadraticCurveTo(0, 0.74, -0.14, 0.56);
  petalShape.quadraticCurveTo(-0.22, 0.24, 0, 0);

  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  petalGeo.translate(0, 0, -0.04);

  const petalCount = 16;
  const petalInst = new THREE.InstancedMesh(petalGeo, palette.gildedFinial, petalCount);
  petalInst.castShadow = true;
  const dummy = new THREE.Object3D();

  for (let i = 0; i < petalCount; i++) {
    const a = (i / petalCount) * Math.PI * 2;
    const r = 0.94;
    dummy.position.set(Math.sin(a) * r, H * 0.06, Math.cos(a) * r);
    dummy.rotation.set(0.28, a, 0, 'YXZ');
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    petalInst.setMatrixAt(i, dummy.matrix);
  }
  petalInst.instanceMatrix.needsUpdate = true;
  group.add(petalInst);

  group.position.y = finial.baseY;
  return group;
}

/**
 * Constructs all three tiers of blue glazed curved roofs + the gilded finial,
 * with staggered top-down explode choreography.
 */
export function buildRoofs(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'RoofsSystem';

  const { roofs } = DIMENSIONS;
  const configs: RoofTierConfig[] = [
    {
      id: 'roof-lower',
      ...roofs.lower,
      start: 0.2,
      end: 0.75,
      uvRepeatX: 16,
      uvRepeatY: 3.4,
    },
    {
      id: 'roof-middle',
      ...roofs.middle,
      start: 0.12,
      end: 0.67,
      uvRepeatX: 13,
      uvRepeatY: 3.0,
    },
    {
      id: 'roof-upper',
      ...roofs.upper,
      start: 0.04,
      end: 0.58,
      uvRepeatX: 10,
      uvRepeatY: 4.2,
    },
  ];

  configs.forEach((cfg) => {
    const roofGroup = buildSingleRoofTier(cfg, palette);
    root.add(roofGroup);

    explode.addObject({
      id: cfg.id,
      object: roofGroup,
      offset: new THREE.Vector3(0, cfg.explodeY, 0),
      start: cfg.start,
      end: cfg.end,
    });
  });

  // Gilded Finial lifts first & highest!
  const finial = buildGildedFinial(palette);
  root.add(finial);
  explode.addObject({
    id: 'gilded-finial',
    object: finial,
    offset: new THREE.Vector3(0, roofs.finial.explodeY, 0),
    start: 0.0,
    end: 0.52,
  });

  return root;
}
