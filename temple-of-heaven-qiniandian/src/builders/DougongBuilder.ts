import * as THREE from 'three';
import {
  ExplodeRegistry,
  InstancedExplodeTransform,
  MaterialPalette,
} from '../types/architecture';
import { DIMENSIONS } from './dimensions';

interface DougongTierSpec {
  id: string;
  baseY: number;
  height: number;
  innerRadius: number;
  outerRadius: number;
  count: number;
  explodeY: number;
  explodeR: number;
  start: number;
  end: number;
}

/**
 * Constructs dense circular rings of multi-tiered Qing Imperial Dougong bracket clusters (斗拱)
 * beneath ALL THREE roof eaves using InstancedMesh (坐斗、华拱、绿昂、贴金升斗与挑檐枋).
 */
export function buildDougong(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'DougongSystem';

  const { dougong } = DIMENSIONS;
  const tiers: DougongTierSpec[] = [
    { id: 'dougong-lower', ...dougong.lower, start: 0.22, end: 0.78 },
    { id: 'dougong-middle', ...dougong.middle, start: 0.14, end: 0.7 },
    { id: 'dougong-upper', ...dougong.upper, start: 0.07, end: 0.62 },
  ];

  // Shared unit geometries scaled per tier
  const baseDouGeo = new THREE.BoxGeometry(0.26, 0.2, 0.26); // 坐斗 (cap block)
  const huaGongGeo = new THREE.BoxGeometry(0.18, 0.16, 0.66); // 华拱 (radial projecting arm)
  const crossArmGeo = new THREE.BoxGeometry(0.68, 0.14, 0.18); // 泥道拱 / 瓜拱 (tangential bow arm)
  const angGeo = new THREE.BoxGeometry(0.15, 0.16, 0.94); // 昂 (upper cantilever stepping out to eave)
  const goldCapGeo = new THREE.BoxGeometry(0.24, 0.12, 0.24); // 贴金十八斗 (gilded upper bracket caps)

  const dummy = new THREE.Object3D();

  tiers.forEach((tier) => {
    const tierGroup = new THREE.Group();
    tierGroup.name = tier.id;

    const spanR = tier.outerRadius - tier.innerRadius;
    const scaleFactor = Math.min(1.05, Math.max(0.76, spanR / 1.0));

    const redTransforms: InstancedExplodeTransform[] = [];
    const blueTransforms: InstancedExplodeTransform[] = [];
    const greenTransforms: InstancedExplodeTransform[] = [];
    const goldTransforms: InstancedExplodeTransform[] = [];

    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2;
      const sinA = Math.sin(a);
      const cosA = Math.cos(a);
      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0));

      // Per-cluster radial + vertical explode vector
      const offset = new THREE.Vector3(
        sinA * tier.explodeR,
        tier.explodeY,
        cosA * tier.explodeR
      );

      // 1. Red base cap block (坐斗) seated directly on Pingbanfang
      const r0 = tier.innerRadius + 0.08;
      redTransforms.push({
        basePosition: new THREE.Vector3(sinA * r0, tier.baseY + 0.12, cosA * r0),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(scaleFactor, scaleFactor, scaleFactor),
        offset,
      });

      // 2. Stone-blue lower radial HuaGong (华拱) projecting outward
      const r1 = tier.innerRadius + spanR * 0.36;
      blueTransforms.push({
        basePosition: new THREE.Vector3(sinA * r1, tier.baseY + 0.28, cosA * r1),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(scaleFactor, scaleFactor, scaleFactor),
        offset,
      });

      // 3. Stone-blue tangential cross-arm (瓜拱)
      const rCross = tier.innerRadius + spanR * 0.45;
      blueTransforms.push({
        basePosition: new THREE.Vector3(sinA * rCross, tier.baseY + 0.43, cosA * rCross),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(scaleFactor, scaleFactor, scaleFactor),
        offset,
      });

      // 4. Malachite-green upper cantilever Ang (翘昂) reaching out under the roof rafters
      const r2 = tier.innerRadius + spanR * 0.66;
      const angQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.14, a, 0, 'YXZ'));
      greenTransforms.push({
        basePosition: new THREE.Vector3(sinA * r2, tier.baseY + 0.56, cosA * r2),
        baseQuaternion: angQuat,
        baseScale: new THREE.Vector3(scaleFactor, scaleFactor, scaleFactor),
        offset,
      });

      // 5. Gilded upper small Dou caps (贴金斗口) flanking the outer arm & inner crown
      const rGoldOut = tier.innerRadius + spanR * 0.92;
      goldTransforms.push({
        basePosition: new THREE.Vector3(sinA * rGoldOut, tier.baseY + 0.68, cosA * rGoldOut),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(scaleFactor, scaleFactor, scaleFactor),
        offset,
      });

      const rGoldMid = tier.innerRadius + spanR * 0.52;
      goldTransforms.push({
        basePosition: new THREE.Vector3(sinA * rGoldMid, tier.baseY + 0.68, cosA * rGoldMid),
        baseQuaternion: quat,
        baseScale: new THREE.Vector3(scaleFactor * 1.15, scaleFactor * 0.9, scaleFactor * 0.95),
        offset,
      });
    }

    const addInst = (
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
      tierGroup.add(inst);

      explode.addInstanced({
        id: subId,
        mesh: inst,
        instances: transforms,
        start: tier.start,
        end: tier.end,
      });
    };

    // Note: Blue list combines radial HuaGong and tangential CrossArm — split cleanly so geometries match!
    const huaGongTransforms = blueTransforms.filter((_, i) => i % 2 === 0);
    const crossArmTransforms = blueTransforms.filter((_, i) => i % 2 === 1);

    addInst(`${tier.id}-dou-red`, baseDouGeo, palette.dougongRed, redTransforms, true);
    addInst(`${tier.id}-huagong-blue`, huaGongGeo, palette.dougongBlue, huaGongTransforms, true);
    addInst(`${tier.id}-crossarm-blue`, crossArmGeo, palette.dougongBlue, crossArmTransforms, true);
    addInst(`${tier.id}-ang-green`, angGeo, palette.dougongGreen, greenTransforms, true);
    addInst(`${tier.id}-caps-gold`, goldCapGeo, palette.goldLeaf, goldTransforms, false);

    // Continuous outer eave purlin ring (挑檐枋) sitting atop the Dougong tips
    const eaveBeam = new THREE.Mesh(
      new THREE.TorusGeometry(tier.outerRadius - 0.06, 0.11, 8, 64),
      palette.polychromeFrieze
    );
    eaveBeam.rotation.x = Math.PI * 0.5;
    eaveBeam.position.y = tier.baseY + tier.height - 0.04;
    tierGroup.add(eaveBeam);

    explode.addObject({
      id: `${tier.id}-eave-beam`,
      object: eaveBeam,
      offset: new THREE.Vector3(0, tier.explodeY, 0),
      start: tier.start,
      end: tier.end,
    });

    root.add(tierGroup);
  });

  return root;
}
