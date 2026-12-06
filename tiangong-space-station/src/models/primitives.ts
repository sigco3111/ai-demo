import * as THREE from 'three';
import type { MaterialLibrary } from '../materials/materialLibrary';

export function tagPartHierarchy(root: THREE.Object3D, partId: string): void {
  root.userData.partId = partId;
  root.traverse((child) => {
    child.userData.partId = partId;
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

/**
 * 异体同构周边式对接机构（APAS 衍生型）
 * 默认沿 +Y 轴向外朝向（对接面位于局部 y = height 处）
 */
export function createDockingMechanism(
  mats: MaterialLibrary,
  options: {
    outerRadius?: number;
    collarHeight?: number;
    active?: boolean;
    withPetals?: boolean;
  } = {}
): THREE.Group {
  const outerRadius = options.outerRadius ?? 0.72;
  const collarHeight = options.collarHeight ?? 0.34;
  const withPetals = options.withPetals ?? true;

  const group = new THREE.Group();
  group.name = 'DockingMechanism';

  // Base structural flange
  const baseCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(outerRadius * 0.94, outerRadius * 1.05, collarHeight * 0.65, 32),
    mats.hullLightGray
  );
  baseCollar.position.y = collarHeight * 0.325;
  group.add(baseCollar);

  // Machined steel outer docking ring
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(outerRadius * 0.84, 0.068, 14, 36),
    mats.dockingRingSteel
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = collarHeight * 0.82;
  group.add(outerRing);

  // Inner seal ring (dark elastomer)
  const sealRing = new THREE.Mesh(
    new THREE.TorusGeometry(outerRadius * 0.66, 0.032, 10, 32),
    mats.thermalBlack
  );
  sealRing.rotation.x = Math.PI / 2;
  sealRing.position.y = collarHeight * 0.92;
  group.add(sealRing);

  // Recessed pressurized hatch door (0.8m standard passage)
  const hatchPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(outerRadius * 0.62, outerRadius * 0.62, 0.06, 28),
    mats.anodizedAluminum
  );
  hatchPlate.position.y = collarHeight * 0.74;
  group.add(hatchPlate);

  // Small hatch viewport glass + locking bar
  const hatchGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.075, 18),
    mats.windowGlass
  );
  hatchGlass.position.y = collarHeight * 0.76;
  group.add(hatchGlass);

  const lockBar = new THREE.Mesh(
    new THREE.BoxGeometry(outerRadius * 0.72, 0.03, 0.045),
    mats.handrailYellow
  );
  lockBar.position.set(0, collarHeight * 0.82, outerRadius * 0.25);
  group.add(lockBar);

  // 12 radial electric latch hooks
  const latchGeo = new THREE.BoxGeometry(0.055, 0.08, 0.09);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const latch = new THREE.Mesh(latchGeo, mats.titaniumMetal);
    const r = outerRadius * 0.92;
    latch.position.set(Math.cos(a) * r, collarHeight * 0.72, Math.sin(a) * r);
    latch.rotation.y = -a;
    group.add(latch);
  }

  // 3 APAS trapezoidal capture guide petals (120 deg intervals)
  if (withPetals) {
    const petalGeo = new THREE.BoxGeometry(0.24, 0.14, 0.032);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const petal = new THREE.Mesh(petalGeo, options.active ? mats.anodizedAluminum : mats.dockingRingSteel);
      const r = outerRadius * 0.74;
      petal.position.set(Math.cos(a) * r, collarHeight * 0.95, Math.sin(a) * r);
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = options.active ? -0.42 : 0.42;
      group.add(petal);
    }
  }

  return group;
}

/**
 * 航天器深凹防辐射观察舷窗（默认朝向 +Y）
 */
export function createViewportWindow(mats: MaterialLibrary, radius = 0.24): THREE.Group {
  const group = new THREE.Group();
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.16, 12, 24),
    mats.titaniumMetal
  );
  bezel.rotation.x = Math.PI / 2;
  bezel.position.y = 0.025;
  group.add(bezel);

  const innerTrim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.85, radius * 0.055, 8, 24),
    mats.goldMli
  );
  innerTrim.rotation.x = Math.PI / 2;
  innerTrim.position.y = 0.012;
  group.add(innerTrim);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.03, 24),
    mats.windowGlass
  );
  glass.position.y = 0.005;
  group.add(glass);

  return group;
}

/**
 * 航天员舱外金色防滑扶手（沿 X 方向，脚部向 -Y 固定）
 */
export function createHandrail(mats: MaterialLibrary, length = 1.2, standOff = 0.11): THREE.Group {
  const group = new THREE.Group();
  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, length, 8),
    mats.handrailYellow
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.y = standOff;
  group.add(bar);

  const postGeo = new THREE.CylinderGeometry(0.018, 0.024, standOff, 8);
  const leftPost = new THREE.Mesh(postGeo, mats.anodizedAluminum);
  leftPost.position.set(-length * 0.46, standOff * 0.5, 0);
  const rightPost = new THREE.Mesh(postGeo, mats.anodizedAluminum);
  rightPost.position.set(length * 0.46, standOff * 0.5, 0);
  group.add(leftPost, rightPost);

  return group;
}

/**
 * 机械臂目标爬行适配器（Grapple Fixture / 舱表安装基座，朝 +Y）
 */
export function createGrappleFixture(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.08, 8),
    mats.anodizedAluminum
  );
  plate.position.y = 0.04;
  group.add(plate);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.028, 10, 20),
    mats.goldMli
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.1;
  group.add(ring);

  const pin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.24, 12),
    mats.titaniumMetal
  );
  pin.position.y = 0.16;
  group.add(pin);

  // Target cross shaft
  const cross = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.02, 0.03),
    mats.thermalBlack
  );
  cross.position.set(0.14, 0.14, 0);
  group.add(cross);

  return group;
}

/**
 * 姿控推力器簇（RCS Thruster Pod）
 */
export function createThrusterPod(mats: MaterialLibrary, nozzleCount: 2 | 4 = 4): THREE.Group {
  const group = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.24, 0.44),
    mats.hullLightGray
  );
  group.add(housing);

  const nozzleGeo = new THREE.ConeGeometry(0.065, 0.18, 14, 1, true);
  const dirs: [number, number, number, number, number][] =
    nozzleCount === 4
      ? [
          [0, 0.16, 0.1, 0, 0],
          [0, -0.16, 0.1, Math.PI, 0],
          [0.22, 0, 0.1, 0, -Math.PI / 2],
          [-0.22, 0, 0.1, 0, Math.PI / 2]
        ]
      : [
          [0, 0.16, 0.08, 0, 0],
          [0, -0.16, 0.08, Math.PI, 0]
        ];

  for (const [x, y, z, rx, rz] of dirs) {
    const nozzle = new THREE.Mesh(nozzleGeo, mats.titaniumMetal);
    nozzle.position.set(x, y, z);
    nozzle.rotation.set(rx, 0, rz);
    group.add(nozzle);
  }

  return group;
}

/**
 * 圆柱外壁弧面标识贴片（沿轴向水平排版，自动适配正/反面使文字始终端正朝上且法线朝外）
 */
export function createAxialHullDecal(
  radius: number,
  axialLength: number,
  arcAngle: number,
  mat: THREE.Material,
  options: {
    axis?: 'x' | 'z';
    centerAngle?: number;
    flipU?: boolean;
  } = {}
): THREE.Mesh {
  const axis = options.axis ?? 'x';
  const centerAngle = options.centerAngle ?? 0;
  const cosCenter = Math.cos(centerAngle);
  // Ensure vFrac=0 is always lower Y and vFrac=1 is always higher Y regardless of which side of the cylinder
  const vDir = cosCenter >= 0 ? 1 : -1;
  // Auto-select horizontal reading direction when viewed from outside the cylinder unless overridden
  const defaultFlipU = axis === 'x' ? cosCenter < 0 : cosCenter >= 0;
  const flipU = options.flipU ?? defaultFlipU;

  const segU = 8;
  const segV = 16;
  const r = radius + 0.018;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const vFrac = iv / segV;
    const angle = centerAngle + (vFrac - 0.5) * arcAngle * vDir;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    for (let iu = 0; iu <= segU; iu++) {
      const uFrac = iu / segU;
      const along = (uFrac - 0.5) * axialLength;

      if (axis === 'x') {
        positions.push(along, sinA * r, cosA * r);
        normals.push(0, sinA, cosA);
      } else {
        positions.push(cosA * r, sinA * r, along);
        normals.push(cosA, sinA, 0);
      }

      uvs.push(flipU ? 1 - uFrac : uFrac, vFrac);
    }
  }

  // Keep front-face winding strictly facing outward for both vDir = +1 and vDir = -1
  const flipWinding = (axis === 'x') !== (vDir > 0);
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      if (!flipWinding) {
        indices.push(a, b, d, a, d, c);
      } else {
        indices.push(a, d, b, a, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  return new THREE.Mesh(geo, mat);
}

export function createCurvedBadgePatch(
  radius: number,
  height: number,
  arcAngle: number,
  mat: THREE.Material,
  thetaStart = -arcAngle / 2
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(
    radius + 0.016,
    radius + 0.016,
    height,
    24,
    1,
    true,
    thetaStart,
    arcAngle
  );
  return new THREE.Mesh(geo, mat);
}

/**
 * 绕轴环形加强筋（Structural Flange Rings）
 */
export function createRingFlange(
  radius: number,
  tubeRadius: number,
  mat: THREE.Material
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tubeRadius, 10, 48),
    mat
  );
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

/**
 * 中国空间站大型柔性太阳电池翼（톈허/원톈/멍톈通用精密生成器）
 * 沿局部 +Y 轴向外伸展（根部在 y = 0，翼尖在 y = length），正面朝 +Z，琥珀金背面朝 -Z
 */
export function createFlexibleSolarWing(
  mats: MaterialLibrary,
  options: {
    length: number;
    width: number;
    segments?: number;
    rootOffset?: number;
  }
): THREE.Group {
  const { length, width } = options;
  const segments = options.segments ?? 12;
  const rootOffset = options.rootOffset ?? 0.85;

  const group = new THREE.Group();
  group.name = 'FlexibleSolarWing';

  // Root deployment yoke & folded canister base
  const yokeStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, rootOffset, 12),
    mats.anodizedAluminum
  );
  yokeStem.position.y = rootOffset * 0.5;
  group.add(yokeStem);

  const canister = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.16, 0.28, 0.34),
    mats.hullLightGray
  );
  canister.position.y = rootOffset;
  group.add(canister);

  // Two parallel flexible photovoltaic blankets flanking a central triangular lattice mast
  const mastGap = Math.max(0.32, width * 0.09);
  const blanketWidth = (width - mastGap) * 0.5;
  const blanketLen = length - rootOffset - 0.35;
  const blanketCenterY = rootOffset + 0.2 + blanketLen * 0.5;

  // Front photovoltaic blue wafer & back amber Kapton polyimide sheets
  const blanketGeo = new THREE.BoxGeometry(blanketWidth, blanketLen, 0.028);
  const blanketMats = [
    mats.trussCarbon,
    mats.trussCarbon,
    mats.trussCarbon,
    mats.trussCarbon,
    mats.solarFront, // +Z front cells
    mats.solarBack   // -Z amber Kapton backing
  ];

  for (const side of [-1, 1]) {
    const blanket = new THREE.Mesh(blanketGeo, blanketMats);
    blanket.position.set(side * (mastGap * 0.5 + blanketWidth * 0.5), blanketCenterY, 0);
    group.add(blanket);

    // Subtle longitudinal tension cables on edges
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, blanketLen, 6),
      mats.titaniumMetal
    );
    cable.position.set(side * (width * 0.5 + 0.02), blanketCenterY, 0);
    group.add(cable);
  }

  // Central triangulated deployable lattice mast (3 longerons + cross battens)
  const mastRadius = mastGap * 0.34;
  const longeronGeo = new THREE.CylinderGeometry(0.026, 0.026, blanketLen + 0.3, 8);
  const longeronCoords: [number, number][] = [
    [0, mastRadius],
    [-mastRadius * 0.866, -mastRadius * 0.5],
    [mastRadius * 0.866, -mastRadius * 0.5]
  ];
  for (const [lx, lz] of longeronCoords) {
    const longeron = new THREE.Mesh(longeronGeo, mats.anodizedAluminum);
    longeron.position.set(lx, blanketCenterY, lz);
    group.add(longeron);
  }

  // Accordion cross-battens & tip tension spreader bar
  const battenGeo = new THREE.BoxGeometry(width + 0.06, 0.045, 0.055);
  for (let i = 0; i <= segments; i++) {
    const y = rootOffset + 0.2 + (i / segments) * blanketLen;
    const isEnd = i === 0 || i === segments;
    const batten = new THREE.Mesh(
      isEnd ? new THREE.BoxGeometry(width + 0.14, 0.12, 0.14) : battenGeo,
      isEnd ? mats.anodizedAluminum : mats.trussCarbon
    );
    batten.position.set(0, y, 0);
    group.add(batten);
  }

  // Mast lattice rings along spine
  const mastRingGeo = new THREE.CylinderGeometry(mastRadius * 1.15, mastRadius * 1.15, 0.03, 3);
  for (let i = 1; i < segments; i++) {
    const y = rootOffset + 0.2 + (i / segments) * blanketLen;
    const ring = new THREE.Mesh(mastRingGeo, mats.titaniumMetal);
    ring.position.set(0, y, 0);
    group.add(ring);
  }

  return group;
}

/**
 * 刚性多折太阳电池翼（선저우四折 / 톈저우三折）
 * 沿局部 +X 方向展开，正面朝 +Y（法线方向）
 */
export function createRigidSolarWing(
  mats: MaterialLibrary,
  options: {
    length: number;
    width: number;
    panelCount: number;
    yokeLength?: number;
  }
): THREE.Group {
  const { length, width, panelCount } = options;
  const yokeLength = options.yokeLength ?? 0.65;
  const group = new THREE.Group();

  // Root yoke strut
  const yoke = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.075, yokeLength, 10),
    mats.anodizedAluminum
  );
  yoke.rotation.z = Math.PI / 2;
  yoke.position.x = yokeLength * 0.5;
  group.add(yoke);

  const usableLen = length - yokeLength;
  const gap = 0.06;
  const panelLen = (usableLen - gap * (panelCount - 1)) / panelCount;

  const panelGeo = new THREE.BoxGeometry(panelLen, 0.045, width);
  const panelMats = [
    mats.trussCarbon,
    mats.trussCarbon,
    mats.solarFront, // +Y front cells
    mats.solarBack,  // -Y back
    mats.trussCarbon,
    mats.trussCarbon
  ];

  const frameSideGeo = new THREE.BoxGeometry(panelLen + 0.02, 0.06, 0.055);
  const hingeGeo = new THREE.CylinderGeometry(0.032, 0.032, width * 0.96, 8);

  for (let i = 0; i < panelCount; i++) {
    const px = yokeLength + i * (panelLen + gap) + panelLen * 0.5;
    const panel = new THREE.Mesh(panelGeo, panelMats);
    panel.position.x = px;
    group.add(panel);

    // Metallic perimeter edge strips
    for (const s of [-1, 1]) {
      const strip = new THREE.Mesh(frameSideGeo, mats.anodizedAluminum);
      strip.position.set(px, 0, s * (width * 0.5 + 0.01));
      group.add(strip);
    }

    if (i < panelCount - 1) {
      const hinge = new THREE.Mesh(hingeGeo, mats.titaniumMetal);
      hinge.rotation.x = Math.PI / 2;
      hinge.position.x = yokeLength + (i + 1) * panelLen + (i + 0.5) * gap;
      group.add(hinge);
    }
  }

  return group;
}

/**
 * 7 自由度空间站爬行机械臂（大机械臂 10.2m / 小机械臂 5.0m 共用精密生成器）
 * 原点为第一末端执行器锚点，默认在局部 XY 平面呈优雅在轨折弯作业姿态
 */
export function createRoboticArm7DOF(
  mats: MaterialLibrary,
  options: {
    totalLength: number;
    boomRadius: number;
    elbowAngleRad?: number;
  }
): THREE.Group {
  const { totalLength, boomRadius } = options;
  const elbowAngle = options.elbowAngleRad ?? 1.15;
  const boomLen = totalLength * 0.36;
  const jointR = boomRadius * 1.48;

  const group = new THREE.Group();
  group.name = 'RoboticArm7DOF';

  const buildEndEffector = () => {
    const ee = new THREE.Group();
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(jointR * 0.92, jointR * 1.02, boomRadius * 3.4, 20),
      mats.hullWhite
    );
    barrel.position.y = boomRadius * 1.7;
    ee.add(barrel);

    const goldCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(jointR * 1.05, jointR * 1.05, boomRadius * 0.85, 20),
      mats.goldMli
    );
    goldCuff.position.y = boomRadius * 0.5;
    ee.add(goldCuff);

    const snareRing = new THREE.Mesh(
      new THREE.TorusGeometry(jointR * 0.78, boomRadius * 0.16, 10, 20),
      mats.titaniumMetal
    );
    snareRing.rotation.x = Math.PI / 2;
    snareRing.position.y = boomRadius * 0.08;
    ee.add(snareRing);

    // End effector vision camera box
    const cam = new THREE.Mesh(
      new THREE.BoxGeometry(jointR * 0.75, boomRadius * 1.3, jointR * 0.75),
      mats.hullDarkTrim
    );
    cam.position.set(jointR * 1.05, boomRadius * 1.9, 0);
    ee.add(cam);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(boomRadius * 0.25, boomRadius * 0.25, 0.06, 12),
      mats.sensorBlue
    );
    lens.position.set(jointR * 1.05, boomRadius * 1.22, 0);
    ee.add(lens);

    return ee;
  };

  const buildJointCluster3DOF = () => {
    const cluster = new THREE.Group();
    const drum1 = new THREE.Mesh(
      new THREE.CylinderGeometry(jointR, jointR, jointR * 1.35, 18),
      mats.anodizedAluminum
    );
    cluster.add(drum1);

    const drum2 = new THREE.Mesh(
      new THREE.CylinderGeometry(jointR * 0.95, jointR * 0.95, jointR * 1.5, 18),
      mats.hullWhite
    );
    drum2.rotation.z = Math.PI / 2;
    drum2.position.y = jointR * 1.1;
    cluster.add(drum2);

    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(jointR * 1.0, boomRadius * 0.18, 10, 20),
      mats.goldMli
    );
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = jointR * 0.55;
    cluster.add(goldRing);

    const drum3 = new THREE.Mesh(
      new THREE.CylinderGeometry(jointR * 0.92, jointR * 0.92, jointR * 1.3, 18),
      mats.anodizedAluminum
    );
    drum3.rotation.x = Math.PI / 2;
    drum3.position.set(0, jointR * 2.15, 0);
    cluster.add(drum3);

    return cluster;
  };

  const buildBoom = () => {
    const boom = new THREE.Group();
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(boomRadius, boomRadius, boomLen, 20),
      mats.hullWhite
    );
    tube.position.y = boomLen * 0.5;
    boom.add(tube);

    // Decorative aerospace red/blue rings & cable conduits
    const stripe1 = new THREE.Mesh(
      new THREE.CylinderGeometry(boomRadius * 1.03, boomRadius * 1.03, boomLen * 0.04, 20),
      mats.chinaRed
    );
    stripe1.position.y = boomLen * 0.18;
    const stripe2 = new THREE.Mesh(
      new THREE.CylinderGeometry(boomRadius * 1.03, boomRadius * 1.03, boomLen * 0.04, 20),
      mats.sensorBlue
    );
    stripe2.position.y = boomLen * 0.82;
    boom.add(stripe1, stripe2);

    // External power/data cable conduit rail
    const conduit = new THREE.Mesh(
      new THREE.BoxGeometry(boomRadius * 0.34, boomLen * 0.88, boomRadius * 0.28),
      mats.titaniumMetal
    );
    conduit.position.set(boomRadius * 1.04, boomLen * 0.5, 0);
    boom.add(conduit);

    return boom;
  };

  // End effector 1 (root)
  const ee1 = buildEndEffector();
  group.add(ee1);

  // Shoulder 3-DOF cluster
  const shoulder = buildJointCluster3DOF();
  shoulder.position.y = boomRadius * 3.8;
  group.add(shoulder);

  // Upper boom pivoted cleanly outward
  const upperPivot = new THREE.Group();
  upperPivot.position.y = boomRadius * 3.8 + jointR * 2.7;
  upperPivot.rotation.z = -0.35;
  group.add(upperPivot);

  const upperBoom = buildBoom();
  upperPivot.add(upperBoom);

  // Elbow 1-DOF joint
  const elbowGroup = new THREE.Group();
  elbowGroup.position.y = boomLen + jointR * 0.65;
  upperPivot.add(elbowGroup);

  const elbowDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(jointR * 1.08, jointR * 1.08, jointR * 1.85, 20),
    mats.anodizedAluminum
  );
  elbowDrum.rotation.x = Math.PI / 2;
  elbowGroup.add(elbowDrum);

  const elbowCap = new THREE.Mesh(
    new THREE.TorusGeometry(jointR * 1.08, boomRadius * 0.16, 10, 20),
    mats.goldMli
  );
  elbowCap.position.z = jointR * 0.92;
  elbowGroup.add(elbowCap);

  // Lower boom bent from elbow
  const lowerPivot = new THREE.Group();
  lowerPivot.rotation.z = -elbowAngle;
  elbowGroup.add(lowerPivot);

  const lowerBoom = buildBoom();
  lowerBoom.position.y = jointR * 0.65;
  lowerPivot.add(lowerBoom);

  // Wrist 3-DOF cluster + End effector 2
  const wrist = buildJointCluster3DOF();
  wrist.position.y = jointR * 0.65 + boomLen + jointR * 0.5;
  lowerPivot.add(wrist);

  const ee2 = buildEndEffector();
  ee2.position.y = jointR * 0.65 + boomLen + jointR * 3.1 + boomRadius * 3.4;
  ee2.rotation.z = Math.PI; // Snare end pointing outward
  lowerPivot.add(ee2);

  return group;
}
