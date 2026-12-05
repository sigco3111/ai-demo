import * as THREE from 'three';
import { MaterialPalette } from '../types/architecture';
import { DIMENSIONS } from './dimensions';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Builds the ceremonial stone-paved courtyard plaza (祈谷坛广场),
 * South Imperial Way (丹陛御道), distant low crimson sanctuary enclosure wall,
 * and sparse procedural ancient Temple of Heaven cypresses (天坛古柏) via InstancedMesh.
 */
export function buildEnvironment(palette: MaterialPalette): THREE.Group {
  const root = new THREE.Group();
  root.name = 'BeijingSanctuaryEnvironment';

  // 1. Expansive Qing-stone paved plaza ground
  const plazaGeo = new THREE.CircleGeometry(148, 72);
  plazaGeo.rotateX(-Math.PI * 0.5);
  const plazaMesh = new THREE.Mesh(plazaGeo, palette.plazaStone);
  plazaMesh.position.y = -0.02;
  plazaMesh.receiveShadow = true;
  root.add(plazaMesh);

  // Subtle decorative white-marble ceremonial paving rings framing the 3-tier terrace
  for (const [innerR, outerR] of [
    [29.8, 30.6],
    [38.2, 38.8],
    [54.0, 54.6],
  ]) {
    const ringGeo = new THREE.RingGeometry(innerR, outerR, 96);
    ringGeo.rotateX(-Math.PI * 0.5);
    const ring = new THREE.Mesh(ringGeo, palette.imperialPath);
    ring.position.y = 0.005;
    ring.receiveShadow = true;
    root.add(ring);
  }

  // Soft dark ambient contact apron right underneath bottom terrace for grounded architectural weight
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = 256;
  contactCanvas.height = 256;
  const ctx = contactCanvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 70, 128, 128, 126);
  grad.addColorStop(0.0, 'rgba(18, 22, 28, 0.34)');
  grad.addColorStop(0.75, 'rgba(18, 22, 28, 0.22)');
  grad.addColorStop(1.0, 'rgba(18, 22, 28, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const contactTex = new THREE.CanvasTexture(contactCanvas);
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
  });
  const contactDisc = new THREE.Mesh(new THREE.PlaneGeometry(66, 66), contactMat);
  contactDisc.rotation.x = -Math.PI * 0.5;
  contactDisc.position.y = 0.002;
  root.add(contactDisc);

  // 2. South Ceremonial Imperial Way (丹陛御道) leading from main southern staircase
  const pathLength = 94;
  const pathWidth = 7.8;
  const pathStartZ = DIMENSIONS.terrace.tiers[0].radius + DIMENSIONS.terrace.stairRun;
  const pathMesh = new THREE.Mesh(
    new THREE.BoxGeometry(pathWidth, 0.14, pathLength),
    palette.imperialPath
  );
  pathMesh.position.set(0, 0.05, pathStartZ + pathLength * 0.5);
  pathMesh.receiveShadow = true;
  root.add(pathMesh);

  // Low Hanbaiyu stone curbs edging the Imperial Way
  const curbGeo = new THREE.BoxGeometry(0.45, 0.24, pathLength);
  for (const side of [-1, 1]) {
    const curb = new THREE.Mesh(curbGeo, palette.marble);
    curb.position.set(side * (pathWidth * 0.5 + 0.22), 0.1, pathStartZ + pathLength * 0.5);
    curb.receiveShadow = true;
    curb.castShadow = true;
    root.add(curb);
  }

  // Secondary cardinal walkways (East, North, West)
  for (const angle of [Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const secLen = 58;
    const walk = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.08, secLen),
      palette.imperialPath
    );
    const dist = pathStartZ + secLen * 0.5;
    walk.position.set(Math.sin(angle) * dist, 0.02, Math.cos(angle) * dist);
    walk.rotation.y = angle;
    walk.receiveShadow = true;
    root.add(walk);
  }

  // 3. Distant low crimson Temple of Heaven courtyard wall (祈谷坛矮红墙) with blue glazed coping
  const wallRadius = 86;
  const wallSegments = 48;
  const wallHeight = 2.65;
  const wallThick = 0.65;

  const wallArcLen = (2 * Math.PI * wallRadius) / wallSegments;
  const wallBodyGeo = new THREE.BoxGeometry(wallArcLen + 0.08, wallHeight, wallThick);
  const wallBaseGeo = new THREE.BoxGeometry(wallArcLen + 0.1, 0.45, wallThick + 0.18);
  const wallCopingGeo = new THREE.BoxGeometry(wallArcLen + 0.12, 0.34, wallThick + 0.32);

  const validWallAngles: number[] = [];
  for (let i = 0; i < wallSegments; i++) {
    const a = (i / wallSegments) * Math.PI * 2;
    // Leave wide southern ceremonial gateway opening along +Z (|angle| < 0.16 rad)
    const norm = a > Math.PI ? a - Math.PI * 2 : a;
    if (Math.abs(norm) < 0.14) continue;
    validWallAngles.push(a);
  }

  const wallBodyInst = new THREE.InstancedMesh(wallBodyGeo, palette.vermilionWall, validWallAngles.length);
  const wallBaseInst = new THREE.InstancedMesh(wallBaseGeo, palette.marble, validWallAngles.length);
  const wallCopingInst = new THREE.InstancedMesh(wallCopingGeo, palette.blueGlazedRib, validWallAngles.length);
  wallBodyInst.receiveShadow = true;
  wallBodyInst.castShadow = true;

  const dummy = new THREE.Object3D();
  validWallAngles.forEach((a, idx) => {
    const x = Math.sin(a) * wallRadius;
    const z = Math.cos(a) * wallRadius;

    dummy.position.set(x, wallHeight * 0.5, z);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    wallBodyInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x, 0.22, z);
    dummy.updateMatrix();
    wallBaseInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x, wallHeight + 0.14, z);
    dummy.updateMatrix();
    wallCopingInst.setMatrixAt(idx, dummy.matrix);
  });
  wallBodyInst.instanceMatrix.needsUpdate = true;
  wallBaseInst.instanceMatrix.needsUpdate = true;
  wallCopingInst.instanceMatrix.needsUpdate = true;
  root.add(wallBodyInst, wallBaseInst, wallCopingInst);

  // 4. Sparse Procedural Ancient Temple of Heaven Cypresses (天坛古柏) via InstancedMesh
  const rand = seeded(14202026);
  interface TreeSpot {
    x: number;
    z: number;
    scale: number;
    rotY: number;
  }

  const trees: TreeSpot[] = [];
  // Curated respectful perimeter clusters outside the inner plaza (keeping hero sightlines completely clean!)
  const clusterAngles = [
    0.42, 0.62, 0.85, 1.15, 1.92, 2.25, 2.55, 2.82,
    -0.44, -0.68, -0.95, -1.24, -1.96, -2.3, -2.6, -2.88,
  ];

  clusterAngles.forEach((baseA) => {
    const countInCluster = 2 + Math.floor(rand() * 2);
    for (let k = 0; k < countInCluster; k++) {
      const a = baseA + (rand() - 0.5) * 0.22;
      const r = 46 + rand() * 31;
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      // Keep cardinal pathways completely clear
      if (Math.abs(x) < 9.5 || Math.abs(z) < 7.5) continue;
      trees.push({
        x,
        z,
        scale: 0.85 + rand() * 0.62,
        rotY: rand() * Math.PI * 2,
      });
    }
  });

  if (trees.length > 0) {
    // Low stone tree planter rim + dark soil bed + gnarled trunks + sculpted multi-tier ancient cypress crowns
    const planterRimGeo = new THREE.CylinderGeometry(1.48, 1.58, 0.34, 14);
    const soilGeo = new THREE.CylinderGeometry(1.32, 1.32, 0.37, 12);
    const soilMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4a3f34'),
      roughness: 0.96,
      metalness: 0.0,
    });
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.42, 4.4, 9);

    // Sculpted layered conifer tier geometry (tapered faceted cypress bough ring)
    const tierGeo = new THREE.ConeGeometry(1.75, 2.35, 9, 2);
    // Perturb vertices subtly for organic aged Temple of Heaven cypress silhouette (天坛古柏)
    const posAttr = tierGeo.attributes.position;
    for (let v = 0; v < posAttr.count; v++) {
      const vx = posAttr.getX(v);
      const vy = posAttr.getY(v);
      const vz = posAttr.getZ(v);
      const radial = Math.hypot(vx, vz);
      if (radial > 0.1) {
        const angle = Math.atan2(vz, vx);
        const ripple = 1.0 + 0.14 * Math.sin(angle * 3.0 + vy * 1.4) + 0.08 * Math.cos(angle * 5.0);
        posAttr.setXYZ(v, vx * ripple, vy + 0.12 * Math.sin(angle * 4.0), vz * ripple);
      }
    }
    tierGeo.computeVertexNormals();

    // Use white base color on foliage material so per-instance color tinting renders true rich cypress greens
    const foliageMat = palette.cypressFoliage.clone();
    foliageMat.color.set('#ffffff');

    const planterInst = new THREE.InstancedMesh(planterRimGeo, palette.marble, trees.length);
    const soilInst = new THREE.InstancedMesh(soilGeo, soilMat, trees.length);
    const trunkInst = new THREE.InstancedMesh(trunkGeo, palette.cypressBark, trees.length);
    const tiersPerTree = 7;
    const crownInst = new THREE.InstancedMesh(tierGeo, foliageMat, trees.length * tiersPerTree);

    planterInst.receiveShadow = true;
    soilInst.receiveShadow = true;
    trunkInst.castShadow = true;
    trunkInst.receiveShadow = true;
    crownInst.castShadow = true;
    crownInst.receiveShadow = true;

    const paletteGreens = [
      new THREE.Color('#234631'),
      new THREE.Color('#2b563b'),
      new THREE.Color('#1d3b29'),
      new THREE.Color('#326042'),
      new THREE.Color('#264c35'),
    ];

    let crownIdx = 0;
    trees.forEach((tree, tIdx) => {
      const s = tree.scale;

      // Stone planter rim + dark earth bed
      dummy.position.set(tree.x, 0.16, tree.z);
      dummy.rotation.set(0, tree.rotY, 0);
      dummy.scale.set(s * 0.85, 1, s * 0.85);
      dummy.updateMatrix();
      planterInst.setMatrixAt(tIdx, dummy.matrix);
      soilInst.setMatrixAt(tIdx, dummy.matrix);

      // Trunk
      dummy.position.set(tree.x, 2.15 * s, tree.z);
      dummy.rotation.set((rand() - 0.5) * 0.08, tree.rotY, (rand() - 0.5) * 0.08);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(tIdx, dummy.matrix);

      // Layered sculpted ancient Beijing cypress bough tiers (broad lower boughs tapering to ancient rounded crown)
      const boughs: Array<[number, number, number, number, number]> = [
        [0, 3.3, 0, 1.48, 0.92],
        [0.85, 3.65, 0.45, 0.92, 0.78],
        [-0.82, 3.9, 0.52, 0.88, 0.76],
        [0.18, 4.15, -0.82, 0.94, 0.8],
        [0, 4.7, 0, 1.28, 0.95],
        [0, 5.95, 0, 1.0, 0.95],
        [0, 7.05, 0, 0.68, 0.88],
      ];

      const cosR = Math.cos(tree.rotY);
      const sinR = Math.sin(tree.rotY);

      boughs.forEach(([ox, oy, oz, sx, sy], layerIdx) => {
        const wx = tree.x + (ox * cosR - oz * sinR) * s;
        const wz = tree.z + (ox * sinR + oz * cosR) * s;
        dummy.position.set(wx, oy * s, wz);
        dummy.rotation.set(0, tree.rotY + layerIdx * 0.95, 0);
        dummy.scale.set(sx * s, sy * s, sx * s);
        dummy.updateMatrix();
        crownInst.setMatrixAt(crownIdx, dummy.matrix);
        crownInst.setColorAt(
          crownIdx,
          paletteGreens[(tIdx + layerIdx) % paletteGreens.length]
        );
        crownIdx++;
      });
    });

    planterInst.instanceMatrix.needsUpdate = true;
    soilInst.instanceMatrix.needsUpdate = true;
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;

    root.add(planterInst, soilInst, trunkInst, crownInst);
  }

  return root;
}
