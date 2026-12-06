import * as THREE from 'three';
import { PART_CATALOG_MAP } from '../data/tiangongCatalog';
import type { MaterialLibrary } from '../materials/materialLibrary';
import {
  createAxialHullDecal,
  createDockingMechanism,
  createFlexibleSolarWing,
  createGrappleFixture,
  createHandrail,
  createRingFlange,
  createRoboticArm7DOF,
  createThrusterPod,
  createViewportWindow,
  tagPartHierarchy
} from './primitives';
import type { PartHandle } from './types';

function makePart(id: string, group: THREE.Group, extra: Partial<PartHandle> = {}): PartHandle {
  const meta = PART_CATALOG_MAP.get(id);
  if (!meta) throw new Error(`Missing catalog entry for part: ${id}`);
  group.name = id;
  tagPartHierarchy(group, id);
  return {
    id,
    meta,
    group,
    basePosition: group.position.clone(),
    visible: true,
    ...extra
  };
}

/**
 * 构建톈허 핵심 모듈（9 个独立可分离组件，总长 16.60 m，最大直径 4.20 m）
 * 坐标系：노드 모듈中心在 (0, 0, 0)，主体沿 +Z 延伸至 z = +14.85 m，前向对接面在 z = -1.75 m
 */
export function buildTianheModule(mats: MaterialLibrary): PartHandle[] {
  const parts: PartHandle[] = [];

  // =========================================================================
  // 1. 노드 모듈（六通球形枢纽，中心 (0,0,0)，各对接端面 ±1.75 m）
  // =========================================================================
  const nodeGroup = new THREE.Group();

  // Pressurized spherical hub (Ø2.8 m)
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 40, 28),
    mats.hullWhite
  );
  nodeGroup.add(sphere);

  // Structural reinforcement meridian bands
  const bandGeo = new THREE.TorusGeometry(1.425, 0.036, 10, 48);
  const bandXY = new THREE.Mesh(bandGeo, mats.anodizedAluminum);
  const bandYZ = new THREE.Mesh(bandGeo, mats.anodizedAluminum);
  bandYZ.rotation.y = Math.PI / 2;
  const bandXZ = new THREE.Mesh(bandGeo, mats.anodizedAluminum);
  bandXZ.rotation.x = Math.PI / 2;
  nodeGroup.add(bandXY, bandYZ, bandXZ);

  // 4 Docking/Berthing ports: Forward (-Z), Starboard (+X), Port (-X), Nadir (-Y)
  const addNodePort = (
    dir: [number, number, number],
    rot: [number, number, number],
    active: boolean
  ) => {
    const portWrap = new THREE.Group();
    portWrap.position.set(dir[0] * 1.41, dir[1] * 1.41, dir[2] * 1.41);
    portWrap.rotation.set(rot[0], rot[1], rot[2]);

    const dock = createDockingMechanism(mats, {
      outerRadius: 0.74,
      collarHeight: 0.34,
      active,
      withPetals: true
    });
    portWrap.add(dock);

    // Thermal gold skirt at spherical intersection
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.88, 0.16, 28),
      mats.goldMli
    );
    skirt.position.y = -0.04;
    portWrap.add(skirt);

    nodeGroup.add(portWrap);
  };

  addNodePort([0, 0, -1], [-Math.PI / 2, 0, 0], false); // Forward (-Z) -> Handover Shenzhou
  addNodePort([1, 0, 0], [0, 0, -Math.PI / 2], false);  // Starboard (+X) -> Wentian
  addNodePort([-1, 0, 0], [0, 0, Math.PI / 2], false);  // Port (-X) -> Mengtian
  addNodePort([0, -1, 0], [Math.PI, 0, 0], false);      // Nadir (-Y) -> Radial Shenzhou

  // Zenith (+Y) original EVA hatch (Ø0.85 m) + hinged thermal lid
  const evaHatchWrap = new THREE.Group();
  evaHatchWrap.position.set(0, 1.38, 0);
  const evaCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.74, 0.24, 28),
    mats.hullLightGray
  );
  evaCollar.position.y = 0.12;
  const evaLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.08, 28),
    mats.anodizedAluminum
  );
  evaLid.position.y = 0.25;
  const evaWindow = createViewportWindow(mats, 0.16);
  evaWindow.position.y = 0.29;
  evaHatchWrap.add(evaCollar, evaLid, evaWindow);
  nodeGroup.add(evaHatchWrap);

  // Aft tunnel adapter ring connecting to small cylinder at z = +1.40
  const aftAdapter = new THREE.Mesh(
    new THREE.CylinderGeometry(1.36, 1.4, 0.26, 36),
    mats.anodizedAluminum
  );
  aftAdapter.rotation.x = Math.PI / 2;
  aftAdapter.position.z = 1.28;
  nodeGroup.add(aftAdapter);

  // Node EVA handrails & panoramic optical camera mast
  for (const ang of [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75]) {
    const rail = createHandrail(mats, 0.72, 0.1);
    rail.position.set(Math.cos(ang) * 1.42, Math.sin(ang) * 1.42, -0.35);
    rail.rotation.z = ang - Math.PI / 2;
    nodeGroup.add(rail);
  }

  parts.push(makePart('tianhe-node', nodeGroup));

  // =========================================================================
  // 2. 小柱段（Ø2.8 m，z = +1.40 .. +6.40，居住区、睡眠舷窗、CMG、太阳翼基座）
  // =========================================================================
  const smallCylGroup = new THREE.Group();

  const smallBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.4, 5.0, 44),
    mats.hullWhite
  );
  smallBody.rotation.x = Math.PI / 2;
  smallBody.position.z = 3.9;
  smallCylGroup.add(smallBody);

  // Structural stiffening rings along small cylinder
  for (const zPos of [1.52, 2.75, 4.05, 5.25, 6.28]) {
    const ring = createRingFlange(1.41, 0.042, mats.anodizedAluminum);
    ring.rotation.x = 0;
    ring.position.z = zPos;
    smallCylGroup.add(ring);
  }

  // Forward and aft MLI thermal collar bands
  const fwdCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.425, 1.425, 0.28, 36),
    mats.silverMli
  );
  fwdCollar.rotation.x = Math.PI / 2;
  fwdCollar.position.z = 1.65;
  smallCylGroup.add(fwdCollar);

  // 3 Astronaut sleep-quarter radiation-shielded viewports
  const windowConfigs: [number, number, number, [number, number, number]][] = [
    [1.4, 0.15, 2.65, [0, 0, -Math.PI / 2]],
    [-1.4, 0.15, 2.65, [0, 0, Math.PI / 2]],
    [0, -1.4, 3.85, [Math.PI, 0, 0]]
  ];
  for (const [wx, wy, wz, wrot] of windowConfigs) {
    const win = createViewportWindow(mats, 0.22);
    win.position.set(wx, wy, wz);
    win.rotation.set(wrot[0], wrot[1], wrot[2]);
    smallCylGroup.add(win);
  }

  // External CMG (Control Moment Gyroscope) avionics pods on lower flanks
  for (const side of [-1, 1]) {
    const cmgPod = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.54, 1.35),
      mats.hullLightGray
    );
    cmgPod.position.set(side * 1.18, -1.08, 3.25);
    cmgPod.rotation.z = side * -0.78;
    smallCylGroup.add(cmgPod);

    const cmgTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.49, 0.14, 1.2),
      mats.goldMli
    );
    cmgTrim.position.set(side * 1.24, -1.14, 3.25);
    cmgTrim.rotation.z = side * -0.78;
    smallCylGroup.add(cmgTrim);
  }

  // SADA rotary drive housings on starboard (+X) & port (-X) at z = +5.0
  for (const side of [-1, 1]) {
    const sadaMount = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.42, 20),
      mats.titaniumMetal
    );
    sadaMount.rotation.z = Math.PI / 2;
    sadaMount.position.set(side * 1.44, 0, 5.0);
    smallCylGroup.add(sadaMount);

    const sadaBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.035, 8, 20),
      mats.goldMli
    );
    sadaBand.rotation.y = Math.PI / 2;
    sadaBand.position.set(side * 1.56, 0, 5.0);
    smallCylGroup.add(sadaBand);
  }

  // Upper external EVA handrails along small cylinder
  for (const side of [-1, 1]) {
    const rail = createHandrail(mats, 2.4, 0.11);
    rail.rotation.y = Math.PI / 2;
    rail.position.set(side * 0.72, 1.2, 4.1);
    rail.rotation.z = side * -0.52;
    smallCylGroup.add(rail);
  }

  // Grapple fixture on zenith-port side for robotic arm inchworming
  const smallGrapple = createGrappleFixture(mats);
  smallGrapple.position.set(-0.98, 1.02, 5.3);
  smallGrapple.rotation.z = 0.76;
  smallCylGroup.add(smallGrapple);

  parts.push(makePart('tianhe-small-cyl', smallCylGroup));

  // =========================================================================
  // 3. 大柱段与过渡锥段（Ø2.8 m → Ø4.2 m，z = +6.40 .. +12.35）
  // =========================================================================
  const largeCylGroup = new THREE.Group();

  // Conical transition (z = 6.40 .. 7.40)
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 2.1, 1.0, 48),
    mats.hullWhite
  );
  cone.rotation.x = Math.PI / 2;
  cone.position.z = 6.9;
  largeCylGroup.add(cone);

  // Longitudinal ribs on the transition cone
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 1.18),
      mats.anodizedAluminum
    );
    rib.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 6.9);
    rib.rotation.z = a;
    rib.rotation.y = -Math.cos(a) * 0.58;
    rib.rotation.x = Math.sin(a) * 0.58;
    largeCylGroup.add(rib);
  }

  // Main Ø4.2 m Large Cylinder (z = 7.40 .. 12.35, length 4.95 m)
  const largeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.1, 4.95, 56),
    mats.hullWhite
  );
  largeBody.rotation.x = Math.PI / 2;
  largeBody.position.z = 9.875;
  largeCylGroup.add(largeBody);

  // Structural aluminum rings along large cylinder
  for (const zPos of [7.45, 8.7, 9.9, 11.1, 12.28]) {
    const ring = createRingFlange(2.115, 0.055, mats.anodizedAluminum);
    ring.rotation.x = 0;
    ring.position.z = zPos;
    largeCylGroup.add(ring);
  }

  // Dark thermal radiator curved panels on lower flanks
  for (const side of [-1, 1]) {
    const radArc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.13, 2.13, 3.6, 20, 1, true, side > 0 ? 1.9 : -2.7, 0.8),
      mats.radiatorDark
    );
    radArc.rotation.x = Math.PI / 2;
    radArc.position.z = 9.9;
    largeCylGroup.add(radArc);
  }

  // Curved hull branding plaques ("톈허" + Red Flag + CMS) on both flanks, reading upright along Z
  const badgeStbd = createAxialHullDecal(2.1, 2.85, 0.54, mats.badgeTianhe, {
    axis: 'z',
    centerAngle: 0.25,
    flipU: true
  });
  badgeStbd.position.z = 9.85;
  largeCylGroup.add(badgeStbd);

  const badgePort = createAxialHullDecal(2.1, 2.85, 0.54, mats.badgeTianhe, {
    axis: 'z',
    centerAngle: Math.PI - 0.25,
    flipU: false
  });
  badgePort.position.z = 9.85;
  largeCylGroup.add(badgePort);

  // Top external cable raceways & EVA handrails
  for (const side of [-1, 1]) {
    const raceway = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 4.65),
      mats.hullLightGray
    );
    raceway.position.set(side * 0.45, 2.1, 9.85);
    largeCylGroup.add(raceway);

    const rail = createHandrail(mats, 3.2, 0.12);
    rail.rotation.y = Math.PI / 2;
    rail.position.set(side * 1.15, 1.78, 9.85);
    rail.rotation.z = side * -0.58;
    largeCylGroup.add(rail);
  }

  // Grapple fixture on upper-starboard large cylinder (anchor for 10.2m Large Arm)
  const armBaseFixture = createGrappleFixture(mats);
  armBaseFixture.position.set(1.5, 1.5, 8.9);
  armBaseFixture.rotation.z = -Math.PI / 4;
  largeCylGroup.add(armBaseFixture);

  // Earth-facing observation viewport on bottom of large cylinder
  const nadirWin = createViewportWindow(mats, 0.28);
  nadirWin.position.set(0, -2.1, 9.8);
  nadirWin.rotation.x = Math.PI;
  largeCylGroup.add(nadirWin);

  parts.push(makePart('tianhe-large-cyl', largeCylGroup));

  // =========================================================================
  // 4. 后端环形资源舱与后端通道（z = +12.35 .. +14.85）
  // =========================================================================
  const resGroup = new THREE.Group();

  // Annular resource cylinder (Ø4.2 m -> Ø3.4 m taper)
  const resMain = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.02, 1.35, 48),
    mats.hullLightGray
  );
  resMain.rotation.x = Math.PI / 2;
  resMain.position.z = 13.025;
  resGroup.add(resMain);

  // Wrap-around dark radiator band on resource module
  const resRad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.12, 2.06, 1.05, 48, 1, true),
    mats.radiatorDark
  );
  resRad.rotation.x = Math.PI / 2;
  resRad.position.z = 13.0;
  resGroup.add(resRad);

  // Rear tapered propulsion shroud (gold + silver MLI)
  const resTaper = new THREE.Mesh(
    new THREE.CylinderGeometry(2.02, 1.32, 0.78, 40),
    mats.silverMli
  );
  resTaper.rotation.x = Math.PI / 2;
  resTaper.position.z = 14.09;
  resGroup.add(resTaper);

  const goldRearRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.36, 1.18, 0.28, 32),
    mats.goldMli
  );
  goldRearRing.rotation.x = Math.PI / 2;
  goldRearRing.position.z = 14.48;
  resGroup.add(goldRearRing);

  // 4 RCS attitude thruster pods around resource ring
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pod = createThrusterPod(mats, 4);
    pod.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, 13.55);
    pod.rotation.z = a;
    resGroup.add(pod);
  }

  // 2 Main orbital maneuvering engine bells (top/bottom of rear ring)
  for (const sy of [-1, 1]) {
    const bell = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.42, 18, 1, true),
      mats.titaniumMetal
    );
    bell.rotation.x = -Math.PI / 2;
    bell.position.set(0, sy * 1.12, 14.62);
    resGroup.add(bell);
  }

  // Aft docking mechanism at z = +14.85 (flush with Tianzhou)
  const aftDock = createDockingMechanism(mats, {
    outerRadius: 0.74,
    collarHeight: 0.34,
    active: false,
    withPetals: true
  });
  aftDock.rotation.x = Math.PI / 2;
  aftDock.position.z = 14.51;
  resGroup.add(aftDock);

  parts.push(makePart('tianhe-resource', resGroup));

  // =========================================================================
  // 5. HET-80 霍尔电推进系统（4 台对称安装于后端资源舱外环 z = +14.2）
  // =========================================================================
  const hallGroup = new THREE.Group();
  const hallAngles = [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75];

  for (const ang of hallAngles) {
    const unit = new THREE.Group();
    const r = 1.62;
    unit.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 14.25);
    unit.rotation.z = ang;

    // Titanium mounting bracket & gimbal arm
    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.18, 0.42),
      mats.titaniumMetal
    );
    bracket.position.set(-0.15, 0, -0.05);
    unit.add(bracket);

    // Thruster cylindrical body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.19, 0.3, 20),
      mats.anodizedAluminum
    );
    body.rotation.x = Math.PI / 2;
    body.position.set(0.06, 0, 0.15);
    unit.add(body);

    // Ceramic annular xenon discharge channel + glowing cyan ion ring
    const plumeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.028, 10, 24),
      mats.hallPlumeCyan
    );
    plumeRing.position.set(0.06, 0, 0.31);
    unit.add(plumeRing);

    const centerPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.08, 14),
      mats.thermalBlack
    );
    centerPole.rotation.x = Math.PI / 2;
    centerPole.position.set(0.06, 0, 0.29);
    unit.add(centerPole);

    // Subtle external xenon cathode neutralizer
    const cathode = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.025, 0.14, 8),
      mats.goldMli
    );
    cathode.rotation.x = Math.PI / 2;
    cathode.position.set(0.06, 0.2, 0.24);
    unit.add(cathode);

    hallGroup.add(unit);
  }

  parts.push(makePart('tianhe-hall-thrusters', hallGroup));

  // =========================================================================
  // 6 & 7. 톈허右舷 & 左舷单自由度柔性太阳电池翼（单翼 12.6 m × 4.5 m）
  // 安装于小柱段 z = +5.0 外侧，翼面完全避开원톈/멍톈实验舱
  // =========================================================================
  for (const side of [1, -1] as const) {
    const id = side > 0 ? 'tianhe-solar-stbd' : 'tianhe-solar-port';
    const wingRoot = new THREE.Group();
    wingRoot.position.set(side * 1.64, 0, 5.0);

    const pivot = new THREE.Group();
    pivot.name = `${id}-pivot`;
    // Initial realistic orbital sun-tracking angle
    pivot.rotation.x = 0.38;
    wingRoot.add(pivot);

    const wing = createFlexibleSolarWing(mats, {
      length: 12.6,
      width: 4.2,
      segments: 10,
      rootOffset: 0.92
    });
    // Local wing extends along +Y with front cells on +Z.
    // Using Rz(±PI/2) then Rx(PI) keeps wing extending OUTWARD along ±X while turning front cells to sunlit -Z!
    wing.rotation.set(Math.PI, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2);
    pivot.add(wing);

    parts.push(
      makePart(id, wingRoot, {
        solarPivot: pivot,
        solarAxis: 'x',
        solarPhase: 0.38
      })
    );
  }

  // =========================================================================
  // 8. 天链高增益中继通信天线（安装于小柱段天顶 +Y，z = +3.1）
  // =========================================================================
  const antennaGroup = new THREE.Group();
  antennaGroup.position.set(0, 1.4, 3.1);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.105, 1.45, 14),
    mats.anodizedAluminum
  );
  mast.position.y = 0.725;
  antennaGroup.add(mast);

  const gimbal = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 14),
    mats.goldMli
  );
  gimbal.position.y = 1.48;
  antennaGroup.add(gimbal);

  // Parabolic dish created via LatheGeometry aimed upward toward GEO Tianlian relay satellites
  const dishPoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const r = t * 0.78;
    const y = t * t * 0.28;
    dishPoints.push(new THREE.Vector2(r, y));
  }
  const dishWrap = new THREE.Group();
  dishWrap.position.y = 1.66;
  dishWrap.rotation.x = -0.32;
  dishWrap.rotation.z = 0.24;

  const dishMesh = new THREE.Mesh(
    new THREE.LatheGeometry(dishPoints, 32),
    mats.hullWhite
  );
  dishMesh.material = mats.hullWhite.clone();
  (dishMesh.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  dishWrap.add(dishMesh);

  const dishRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.025, 10, 32),
    mats.anodizedAluminum
  );
  dishRim.rotation.x = Math.PI / 2;
  dishRim.position.y = 0.28;
  dishWrap.add(dishRim);

  // Feed horn + 3 tripod struts
  const feedHorn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.085, 0.18, 12),
    mats.goldMli
  );
  feedHorn.position.y = 0.56;
  dishWrap.add(feedHorn);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.76, 6),
      mats.titaniumMetal
    );
    strut.position.set(Math.cos(a) * 0.34, 0.39, Math.sin(a) * 0.34);
    strut.lookAt(0, 0.56, 0);
    strut.rotateX(Math.PI / 2);
    dishWrap.add(strut);
  }
  antennaGroup.add(dishWrap);

  parts.push(makePart('tianhe-relay-antenna', antennaGroup));

  // =========================================================================
  // 9. 空间站大机械臂（10.2 m，7 自由度，锚定于大柱段右上侧爬行适配器）
  // =========================================================================
  const largeArmGroup = new THREE.Group();
  largeArmGroup.position.set(1.58, 1.58, 8.9);
  largeArmGroup.rotation.set(0.32, 0.55, -0.58);

  const armMesh = createRoboticArm7DOF(mats, {
    totalLength: 10.2,
    boomRadius: 0.145,
    elbowAngleRad: 1.38
  });
  largeArmGroup.add(armMesh);

  parts.push(makePart('tianhe-large-arm', largeArmGroup));

  return parts;
}
