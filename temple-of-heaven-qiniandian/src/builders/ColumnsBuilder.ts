import * as THREE from 'three';
import {
  ExplodeRegistry,
  InstancedExplodeTransform,
  MaterialPalette,
} from '../types/architecture';
import { CARDINAL_ANGLES, DIMENSIONS } from './dimensions';

/**
 * Carved white marble lotus drum plinth (柱础) using LatheGeometry.
 */
function createColumnBaseGeometry(shaftRadius: number): THREE.BufferGeometry {
  const r = shaftRadius;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(r * 1.52, 0),
    new THREE.Vector2(r * 1.52, 0.14),
    new THREE.Vector2(r * 1.38, 0.24),
    new THREE.Vector2(r * 1.15, 0.34),
    new THREE.Vector2(r * 1.03, 0.4),
    new THREE.Vector2(0.01, 0.4),
  ];
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.computeVertexNormals();
  return geo;
}

interface ColumnRingSpec {
  id: string;
  count: number;
  ringRadius: number;
  angleOffset: number;
  shaftRadius: number;
  topY: number;
  explodeY: number;
  explodeR: number;
  start: number;
  end: number;
  hasMidGoldBand?: boolean;
}

/**
 * Constructs the Hall stone plinth (殿基台明), interior ceremonial dais,
 * and the iconic 28 Imperial Vermilion Columns (四龙井柱 + 十二金柱 + 十二檐柱) via InstancedMesh.
 */
export function buildColumns(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'ColumnsAndPlinth';

  const { hall, terrace } = DIMENSIONS;
  const floorY = hall.floorY;

  // 1. Hall Marble Base Plinth (殿基台明) + 4 cardinal entrance threshold steps
  const plinthGroup = new THREE.Group();
  plinthGroup.name = 'HallPlinth';

  const plinthPts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(hall.plinthRadius + 0.16, 0),
    new THREE.Vector2(hall.plinthRadius + 0.16, hall.plinthHeight * 0.3),
    new THREE.Vector2(hall.plinthRadius, hall.plinthHeight * 0.42),
    new THREE.Vector2(hall.plinthRadius, hall.plinthHeight),
    new THREE.Vector2(0.01, hall.plinthHeight),
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPts, 72);
  plinthGeo.computeVertexNormals();
  const plinthMesh = new THREE.Mesh(plinthGeo, palette.marble);
  plinthMesh.position.y = terrace.topY;
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  plinthGroup.add(plinthMesh);

  // Subtle central imperial golden-brick dais inside the 4 Dragon-Well columns (visible during explode!)
  const dais = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.35, 0.28, 36),
    palette.marbleCarved
  );
  dais.position.y = floorY + 0.14;
  dais.receiveShadow = true;
  plinthGroup.add(dais);

  // Cardinal 2-step entrance thresholds onto hall plinth
  const thresholdStepGeo = new THREE.BoxGeometry(3.8, hall.plinthHeight * 0.55, 0.85);
  CARDINAL_ANGLES.forEach((a) => {
    const step = new THREE.Mesh(thresholdStepGeo, palette.marble);
    const r = hall.plinthRadius + 0.42;
    step.position.set(Math.sin(a) * r, terrace.topY + hall.plinthHeight * 0.275, Math.cos(a) * r);
    step.rotation.y = a;
    step.castShadow = true;
    step.receiveShadow = true;
    plinthGroup.add(step);
  });

  root.add(plinthGroup);
  explode.addObject({
    id: 'hall-plinth',
    object: plinthGroup,
    offset: new THREE.Vector3(0, 3.25, 0),
    start: 0.38,
    end: 0.88,
  });

  // 2. Three concentric rings of vermilion columns (12 Eaves + 12 Gold + 4 Dragon-Well = 28)
  const rings: ColumnRingSpec[] = [
    {
      id: 'columns-eave-12',
      count: 12,
      ringRadius: hall.eaveColumnRadius,
      angleOffset: Math.PI / 12, // 15° offset so cardinal axes fall squarely between columns
      shaftRadius: hall.eaveColumnShaftR,
      topY: hall.eaveColumnTopY,
      explodeY: 4.2,
      explodeR: 2.15,
      start: 0.3,
      end: 0.84,
    },
    {
      id: 'columns-gold-12',
      count: 12,
      ringRadius: hall.goldColumnRadius,
      angleOffset: Math.PI / 12,
      shaftRadius: hall.goldColumnShaftR,
      topY: hall.goldColumnTopY,
      explodeY: 4.75,
      explodeR: 1.3,
      start: 0.27,
      end: 0.82,
    },
    {
      id: 'columns-dragon-4',
      count: 4,
      ringRadius: hall.dragonColumnRadius,
      angleOffset: Math.PI * 0.25,
      shaftRadius: hall.dragonColumnShaftR,
      topY: hall.dragonColumnTopY,
      explodeY: 4.4,
      explodeR: 0.55,
      start: 0.24,
      end: 0.78,
      hasMidGoldBand: true,
    },
  ];

  const dummy = new THREE.Object3D();

  rings.forEach((spec) => {
    const baseHeight = 0.4;
    const shaftHeight = spec.topY - (floorY + baseHeight);

    const shaftGeo = new THREE.CylinderGeometry(
      spec.shaftRadius * 0.94,
      spec.shaftRadius,
      shaftHeight,
      20
    );
    const baseGeo = createColumnBaseGeometry(spec.shaftRadius);
    const collarGeo = new THREE.CylinderGeometry(
      spec.shaftRadius * 1.05,
      spec.shaftRadius * 1.05,
      0.24,
      20
    );

    const shaftTransforms: InstancedExplodeTransform[] = [];
    const baseTransforms: InstancedExplodeTransform[] = [];
    const collarTransforms: InstancedExplodeTransform[] = [];

    for (let i = 0; i < spec.count; i++) {
      const a = spec.angleOffset + (i / spec.count) * Math.PI * 2;
      const x = Math.sin(a) * spec.ringRadius;
      const z = Math.cos(a) * spec.ringRadius;
      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0));
      const offset = new THREE.Vector3(
        Math.sin(a) * spec.explodeR,
        spec.explodeY,
        Math.cos(a) * spec.explodeR
      );

      shaftTransforms.push({
        basePosition: new THREE.Vector3(x, floorY + baseHeight + shaftHeight * 0.5, z),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(1, 1, 1),
        offset,
      });

      baseTransforms.push({
        basePosition: new THREE.Vector3(x, floorY, z),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(1, 1, 1),
        offset,
      });

      // Top gold collar (柱头金箍)
      collarTransforms.push({
        basePosition: new THREE.Vector3(x, spec.topY - 0.16, z),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(1, 1, 1),
        offset,
      });

      // Extra golden imperial ring accents along the towering 4 Dragon-Well pillars
      if (spec.hasMidGoldBand) {
        collarTransforms.push({
          basePosition: new THREE.Vector3(x, floorY + baseHeight + shaftHeight * 0.35, z),
          baseQuaternion: quat,
          baseScale: new THREE.Vector3(1.02, 0.8, 1.02),
          offset,
        });
        collarTransforms.push({
          basePosition: new THREE.Vector3(x, floorY + baseHeight + shaftHeight * 0.7, z),
          baseQuaternion: quat,
          baseScale: new THREE.Vector3(1.01, 0.8, 1.01),
          offset,
        });
      }
    }

    const addInstancedRing = (
      subId: string,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      transforms: InstancedExplodeTransform[],
      castShadow: boolean
    ) => {
      const inst = new THREE.InstancedMesh(geo, mat, transforms.length);
      inst.name = subId;
      inst.castShadow = castShadow;
      inst.receiveShadow = true;

      transforms.forEach((tr, idx) => {
        dummy.position.copy(tr.basePosition);
        dummy.quaternion.copy(tr.baseQuaternion);
        dummy.scale.copy(tr.baseScale);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      root.add(inst);

      explode.addInstanced({
        id: subId,
        mesh: inst,
        instances: transforms,
        start: spec.start,
        end: spec.end,
      });
    };

    addInstancedRing(`${spec.id}-shafts`, shaftGeo, palette.vermilionWood, shaftTransforms, true);
    addInstancedRing(`${spec.id}-bases`, baseGeo, palette.marble, baseTransforms, true);
    addInstancedRing(`${spec.id}-collars`, collarGeo, palette.goldLeaf, collarTransforms, false);
  });

  // 3. Structural Interior Ring Tie-Beams uniting the Gold & Dragon-Well columns (visible on explode!)
  const innerTieGroup = new THREE.Group();
  innerTieGroup.name = 'InnerTimberRingBeams';

  const goldRingBeam = new THREE.Mesh(
    new THREE.TorusGeometry(hall.goldColumnRadius, 0.24, 10, 48),
    palette.polychromeFrieze
  );
  goldRingBeam.rotation.x = Math.PI * 0.5;
  goldRingBeam.position.y = hall.goldColumnTopY - 0.35;
  innerTieGroup.add(goldRingBeam);

  const dragonRingBeam = new THREE.Mesh(
    new THREE.TorusGeometry(hall.dragonColumnRadius, 0.28, 10, 36),
    palette.polychromeFrieze
  );
  dragonRingBeam.rotation.x = Math.PI * 0.5;
  dragonRingBeam.position.y = hall.dragonColumnTopY - 0.4;
  innerTieGroup.add(dragonRingBeam);

  root.add(innerTieGroup);
  explode.addObject({
    id: 'inner-timber-ring-beams',
    object: innerTieGroup,
    offset: new THREE.Vector3(0, 5.4, 0),
    start: 0.24,
    end: 0.8,
  });

  return root;
}
