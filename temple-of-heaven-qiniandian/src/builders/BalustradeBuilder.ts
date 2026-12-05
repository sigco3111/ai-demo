import * as THREE from 'three';
import {
  ExplodeRegistry,
  InstancedExplodeTransform,
  MaterialPalette,
} from '../types/architecture';
import { CARDINAL_ANGLES, DIMENSIONS } from './dimensions';
import { isInsideStairOpening } from './TerraceBuilder';

/**
 * Sculpted Hanbaiyu Wangzhu (望柱) pillar profile with square-feeling plinth collar,
 * cylindrical post, lotus neck, and carved cloud/phoenix pearl finial.
 */
function createWangzhuPostGeometry(height: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.18, 0.14),
    new THREE.Vector2(0.135, 0.18),
    new THREE.Vector2(0.125, height * 0.78),
    // Carved capital collar (柱头仰莲)
    new THREE.Vector2(0.175, height * 0.83),
    new THREE.Vector2(0.155, height * 0.88),
    new THREE.Vector2(0.115, height * 0.92),
    // Cloud/lotus bud finial tip (云龙望柱头)
    new THREE.Vector2(0.155, height * 0.99),
    new THREE.Vector2(0.13, height * 1.08),
    new THREE.Vector2(0.06, height * 1.15),
    new THREE.Vector2(0.005, height * 1.18),
  ];
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates circular rings of Hanbaiyu marble balustrades (栏板、寻杖、地栿) and
 * carved Wangzhu posts (望柱) across all 3 terrace tiers using InstancedMesh,
 * with radial + vertical explode transforms for every individual railing and pillar!
 */
export function buildBalustrades(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'BalustradeSystem';

  const postHeight = 1.12;
  const postGeo = createWangzhuPostGeometry(postHeight);
  const panelGeo = new THREE.BoxGeometry(1.0, 0.7, 0.13);
  const railGeo = new THREE.BoxGeometry(1.04, 0.13, 0.21);
  const plinthGeo = new THREE.BoxGeometry(1.04, 0.14, 0.23);

  const dummy = new THREE.Object3D();

  DIMENSIONS.terrace.tiers.forEach((tier, tierIdx) => {
    const tierGroup = new THREE.Group();
    tierGroup.name = `Balustrades_Tier_${tierIdx}`;

    const R = tier.balustradeRadius;
    const baseY = tier.yBottom + tier.height;

    // Build 4 continuous angular arcs between the 4 cardinal staircase openings
    const postTransforms: InstancedExplodeTransform[] = [];
    const panelTransforms: InstancedExplodeTransform[] = [];
    const railTransforms: InstancedExplodeTransform[] = [];
    const plinthTransforms: InstancedExplodeTransform[] = [];

    for (let q = 0; q < 4; q++) {
      const startCardinal = CARDINAL_ANGLES[q];
      const endCardinal = q < 3 ? CARDINAL_ANGLES[q + 1] : Math.PI * 2;

      const startStairW =
        q === 0 ? DIMENSIONS.terrace.southStairWidth : DIMENSIONS.terrace.cardinalStairWidth;
      const endStairW =
        (q + 1) % 4 === 0
          ? DIMENSIONS.terrace.southStairWidth
          : DIMENSIONS.terrace.cardinalStairWidth;

      const startPad = Math.atan2(startStairW * 0.5 + 0.14, R);
      const endPad = Math.atan2(endStairW * 0.5 + 0.14, R);

      const arcStart = startCardinal + startPad;
      const arcEnd = endCardinal - endPad;
      const arcSpan = arcEnd - arcStart;

      // Number of balustrade bays in this quadrant
      const bays = Math.max(6, Math.round((arcSpan / (Math.PI * 2)) * tier.postCount));
      const dTheta = arcSpan / bays;

      for (let i = 0; i <= bays; i++) {
        const theta = arcStart + i * dTheta;
        if (i > 0 && i < bays && isInsideStairOpening(theta, R, 0.05)) continue;

        const px = Math.sin(theta) * R;
        const pz = Math.cos(theta) * R;

        const basePos = new THREE.Vector3(px, baseY, pz);
        const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, theta, 0));
        const offset = new THREE.Vector3(
          Math.sin(theta) * tier.balustradeExplodeR,
          tier.balustradeExplodeY,
          Math.cos(theta) * tier.balustradeExplodeR
        );

        postTransforms.push({
          basePosition: basePos,
          baseQuaternion: quat,
          baseScale: new THREE.Vector3(1, 1, 1),
          offset,
        });

        // Add railing bay connecting post i -> post i+1
        if (i < bays) {
          const midTheta = theta + dTheta * 0.5;
          const chordLen = 2 * R * Math.sin(dTheta * 0.5);
          const midR = R * Math.cos(dTheta * 0.5);
          const mx = Math.sin(midTheta) * midR;
          const mz = Math.cos(midTheta) * midR;
          const bayQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, midTheta, 0));
          const bayOffset = new THREE.Vector3(
            Math.sin(midTheta) * tier.balustradeExplodeR,
            tier.balustradeExplodeY,
            Math.cos(midTheta) * tier.balustradeExplodeR
          );

          // Carved relief marble panel (栏板)
          panelTransforms.push({
            basePosition: new THREE.Vector3(mx, baseY + 0.5, mz),
            baseQuaternion: bayQuat,
            baseScale: new THREE.Vector3(Math.max(0.2, chordLen - 0.18), 1, 1),
            offset: bayOffset,
          });

          // Top handrail (寻杖)
          railTransforms.push({
            basePosition: new THREE.Vector3(mx, baseY + 0.92, mz),
            baseQuaternion: bayQuat,
            baseScale: new THREE.Vector3(Math.max(0.2, chordLen - 0.08), 1, 1),
            offset: bayOffset,
          });

          // Bottom stone sill beam (地栿)
          plinthTransforms.push({
            basePosition: new THREE.Vector3(mx, baseY + 0.07, mz),
            baseQuaternion: bayQuat,
            baseScale: new THREE.Vector3(Math.max(0.2, chordLen - 0.06), 1, 1),
            offset: bayOffset,
          });
        }
      }
    }

    const createInst = (
      id: string,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      transforms: InstancedExplodeTransform[],
      castShadow: boolean
    ) => {
      const inst = new THREE.InstancedMesh(geo, mat, transforms.length);
      inst.name = id;
      inst.castShadow = castShadow;
      inst.receiveShadow = true;

      transforms.forEach((tr, i) => {
        dummy.position.copy(tr.basePosition);
        dummy.quaternion.copy(tr.baseQuaternion);
        dummy.scale.copy(tr.baseScale);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      tierGroup.add(inst);

      explode.addInstanced({
        id,
        mesh: inst,
        instances: transforms,
        start: 0.36 - tierIdx * 0.03,
        end: 0.9 - tierIdx * 0.02,
      });
    };

    createInst(`balustrade-posts-t${tierIdx}`, postGeo, palette.marble, postTransforms, true);
    createInst(`balustrade-panels-t${tierIdx}`, panelGeo, palette.marbleCarved, panelTransforms, true);
    createInst(`balustrade-rails-t${tierIdx}`, railGeo, palette.marble, railTransforms, true);
    createInst(`balustrade-plinths-t${tierIdx}`, plinthGeo, palette.marble, plinthTransforms, false);

    root.add(tierGroup);
  });

  return root;
}
