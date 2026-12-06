import * as THREE from 'three';
import { PART_CATALOG_MAP } from '../data/tiangongCatalog';
import type { MaterialLibrary } from '../materials/materialLibrary';
import {
  createAxialHullDecal,
  createDockingMechanism,
  createHandrail,
  createRigidSolarWing,
  createRingFlange,
  createThrusterPod,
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
 * 构建天舟货运飞船（3 个独立分件，全长 10.60 m，最大直径 3.35 m，太阳翼展 14.9 m）
 * 对接于天和核心舱后向 (+Z) 端口：z = +14.85 .. +25.45
 */
export function buildTianzhouCraft(mats: MaterialLibrary): PartHandle[] {
  const parts: PartHandle[] = [];

  // =========================================================================
  // 1. 主动对接机构与 Ø3.35 m 全密封货物舱（z = +14.85 .. +21.65）
  // =========================================================================
  const cargoGroup = new THREE.Group();

  // Active docking mechanism facing -Z (flush at z = +14.85)
  const dock = createDockingMechanism(mats, {
    outerRadius: 0.74,
    collarHeight: 0.34,
    active: true,
    withPetals: true
  });
  dock.rotation.x = -Math.PI / 2;
  dock.position.z = 15.19;
  cargoGroup.add(dock);

  // Refueling umbilical pipe couplings flanking docking collar
  for (const side of [-1, 1]) {
    const fuelPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.42, 10),
      mats.goldMli
    );
    fuelPipe.rotation.x = Math.PI / 2;
    fuelPipe.position.set(side * 0.88, 0, 15.14);
    cargoGroup.add(fuelPipe);
  }

  // Forward conical transition shoulder (z = 15.19 .. 16.15, Ø1.6m -> Ø3.35m)
  const frontCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 1.675, 0.96, 44),
    mats.hullLightGray
  );
  frontCone.rotation.x = Math.PI / 2;
  frontCone.position.z = 15.67;
  cargoGroup.add(frontCone);

  const goldShoulder = new THREE.Mesh(
    new THREE.TorusGeometry(1.26, 0.048, 10, 36),
    mats.goldMli
  );
  goldShoulder.position.z = 15.67;
  cargoGroup.add(goldShoulder);

  // Rendezvous laser & microwave radar pods on forward cone
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const sensorBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.34),
      mats.titaniumMetal
    );
    sensorBox.position.set(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 15.72);
    sensorBox.rotation.z = a;
    cargoGroup.add(sensorBox);
  }

  // Main Ø3.35 m (r = 1.675 m) Full-Pressurized Cargo Cylinder (z = 16.15 .. 21.65)
  const cargoBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.675, 1.675, 5.5, 52),
    mats.hullWhite
  );
  cargoBody.rotation.x = Math.PI / 2;
  cargoBody.position.z = 18.9;
  cargoGroup.add(cargoBody);

  // Machined aluminum structural rings along cargo hull
  for (const zPos of [16.22, 17.55, 18.9, 20.25, 21.58]) {
    const ring = createRingFlange(1.69, 0.048, mats.anodizedAluminum);
    ring.rotation.x = 0;
    ring.position.z = zPos;
    cargoGroup.add(ring);
  }

  // Curved axial branding plaques ("天舟" + Five-Star Flag + CMS) on starboard & port flanks
  const badgeStbd = createAxialHullDecal(1.675, 2.55, 0.58, mats.badgeTianzhou, {
    axis: 'z',
    centerAngle: 0.22,
    flipU: true
  });
  badgeStbd.position.z = 18.9;
  cargoGroup.add(badgeStbd);

  const badgePort = createAxialHullDecal(1.675, 2.55, 0.58, mats.badgeTianzhou, {
    axis: 'z',
    centerAngle: Math.PI - 0.22,
    flipU: false
  });
  badgePort.position.z = 18.9;
  cargoGroup.add(badgePort);

  // Upper external thermal cable trays & EVA handrails
  for (const side of [-1, 1]) {
    const rail = createHandrail(mats, 3.8, 0.1);
    rail.rotation.y = Math.PI / 2;
    rail.position.set(side * 0.85, 1.48, 18.9);
    rail.rotation.z = side * -0.52;
    cargoGroup.add(rail);
  }

  parts.push(makePart('tianzhou-cargo', cargoGroup));

  // =========================================================================
  // 2. 天舟推进舱与在轨推进剂补加系统（z = +21.65 .. +25.45）
  // =========================================================================
  const serviceGroup = new THREE.Group();

  // Transition step cone (Ø3.35 m -> Ø2.68 m, z = 21.65 .. 22.25)
  const stepCone = new THREE.Mesh(
    new THREE.CylinderGeometry(1.675, 1.34, 0.6, 44),
    mats.silverMli
  );
  stepCone.rotation.x = Math.PI / 2;
  stepCone.position.z = 21.95;
  serviceGroup.add(stepCone);

  // Main Service / Propulsion cylinder (Ø2.68 m, z = 22.25 .. 24.75)
  const serviceDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.34, 1.34, 2.5, 44),
    mats.hullLightGray
  );
  serviceDrum.rotation.x = Math.PI / 2;
  serviceDrum.position.z = 23.5;
  serviceGroup.add(serviceDrum);

  // Dark radiator jacket around service module
  const serviceRad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.365, 1.365, 1.45, 44, 1, true),
    mats.radiatorDark
  );
  serviceRad.rotation.x = Math.PI / 2;
  serviceRad.position.z = 23.55;
  serviceGroup.add(serviceRad);

  // Aft tapered propulsion skirt wrapped in Gold MLI (z = 24.75 .. 25.18)
  const aftCone = new THREE.Mesh(
    new THREE.CylinderGeometry(1.34, 1.16, 0.43, 36),
    mats.goldMli
  );
  aftCone.rotation.x = Math.PI / 2;
  aftCone.position.z = 24.965;
  serviceGroup.add(aftCone);

  // Aft dark engine bulkhead + 4 main orbital maneuvering engine bells (z = 25.12 .. 25.45)
  const aftPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.14, 1.14, 0.08, 32),
    mats.thermalBlack
  );
  aftPlate.rotation.x = Math.PI / 2;
  aftPlate.position.z = 25.14;
  serviceGroup.add(aftPlate);

  const mainBellGeo = new THREE.ConeGeometry(0.21, 0.36, 18, 1, true);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bell = new THREE.Mesh(mainBellGeo, mats.titaniumMetal);
    bell.rotation.x = -Math.PI / 2;
    bell.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 25.27);
    serviceGroup.add(bell);
  }

  // 4 RCS thruster clusters around rear propulsion deck
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pod = createThrusterPod(mats, 4);
    pod.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 24.55);
    pod.rotation.z = a;
    serviceGroup.add(pod);
  }

  // SADA solar wing drive hubs on ±X at z = +23.25
  for (const side of [-1, 1]) {
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.28, 16),
      mats.titaniumMetal
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.set(side * 1.37, 0, 23.25);
    serviceGroup.add(hub);
  }

  parts.push(makePart('tianzhou-service', serviceGroup));

  // =========================================================================
  // 3. 天舟太阳电池翼（14.9 m 总翼展，三折高效电池翼，安装于 z = +23.25）
  // =========================================================================
  const solarRoot = new THREE.Group();
  solarRoot.position.set(0, 0, 23.25);

  const solarPivot = new THREE.Group();
  solarPivot.name = 'tianzhou-solar-pivot';
  solarPivot.rotation.x = 0.32;
  solarRoot.add(solarPivot);

  for (const side of [-1, 1]) {
    // 1.37m hub offset + 6.08m wing = 7.45m half-span -> exact 14.90 m total wingspan!
    const wing = createRigidSolarWing(mats, {
      length: 6.08,
      width: 2.25,
      panelCount: 3,
      yokeLength: 0.65
    });
    wing.position.x = side * 1.37;
    if (side < 0) wing.rotation.y = Math.PI;
    solarPivot.add(wing);
  }

  parts.push(
    makePart('tianzhou-solar', solarRoot, {
      solarPivot,
      solarAxis: 'x',
      solarPhase: 0.32
    })
  );

  return parts;
}
