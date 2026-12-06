import * as THREE from 'three';
import { PART_CATALOG_MAP } from '../data/tiangongCatalog';
import type { MaterialLibrary } from '../materials/materialLibrary';
import {
  createCurvedBadgePatch,
  createDockingMechanism,
  createHandrail,
  createRigidSolarWing,
  createRingFlange,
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
 * 构建선저우载人우주선（“三舱一段”4 个独立分件，全长 9.00 m，最大直径 2.80 m，主太阳翼展 17.0 m）
 * - variant = 'nadir'：停泊于노드 모듈天底 (-Y) 径向对接口，从 y = -1.75 延伸至 y = -10.75
 * - variant = 'fwd'：轮换态停泊于노드 모듈前向 (-Z) 轴向对接口，从 z = -1.75 延伸至 z = -10.75
 */
export function buildShenzhouCraft(
  mats: MaterialLibrary,
  variant: 'nadir' | 'fwd'
): PartHandle[] {
  const prefix = variant === 'nadir' ? 'shenzhou-nadir' : 'shenzhou-fwd';

  // Helper: orient a local craft part (built with docking plane at y=0, craft extending along -Y to -9.0)
  // into either nadir (docking at y=-1.75, extending -Y) or forward (docking at z=-1.75, extending -Z)
  const mountInStationFrame = (localContent: THREE.Group): THREE.Group => {
    const wrapper = new THREE.Group();
    if (variant === 'nadir') {
      wrapper.position.set(0, -1.75, 0);
    } else {
      wrapper.position.set(0, 0, -1.75);
      // Map local -Y -> world -Z, local +X -> world +X, local +Z -> world -Y
      wrapper.rotation.x = Math.PI / 2;
    }
    wrapper.add(localContent);
    return wrapper;
  };

  const parts: PartHandle[] = [];

  // =========================================================================
  // 1. 附加对接段、轨道舱与小型太阳翼（局部 y = 0 .. -3.10 m）
  // =========================================================================
  const orbitalLocal = new THREE.Group();

  // Active docking mechanism facing +Y (flush at y = 0 against Node port)
  const dock = createDockingMechanism(mats, {
    outerRadius: 0.72,
    collarHeight: 0.34,
    active: true,
    withPetals: true
  });
  dock.position.y = -0.34;
  orbitalLocal.add(dock);

  // Forward conical nose collar (y = -0.34 .. -0.78)
  const noseCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 1.125, 0.44, 36),
    mats.hullLightGray
  );
  noseCone.position.y = -0.56;
  orbitalLocal.add(noseCone);

  // Rendezvous optical/radar sensor pods & whip antennas on nose shoulder
  for (const sx of [-1, 1]) {
    const sensor = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.24, 0.22),
      mats.titaniumMetal
    );
    sensor.position.set(sx * 0.92, -0.55, 0);
    orbitalLocal.add(sensor);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12),
      mats.sensorBlue
    );
    lens.position.set(sx * 0.92, -0.42, 0);
    orbitalLocal.add(lens);
  }

  // Main Orbital Module cylinder (Ø2.25 m, y = -0.78 .. -2.75)
  const orbitalBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.125, 1.125, 1.97, 40),
    mats.hullWhite
  );
  orbitalBody.position.y = -1.765;
  orbitalLocal.add(orbitalBody);

  // Aft separation collar & structural flanges
  for (const yPos of [-0.82, -1.76, -2.72]) {
    const flange = createRingFlange(1.138, 0.036, mats.anodizedAluminum);
    flange.position.y = yPos;
    orbitalLocal.add(flange);
  }

  const sepCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 0.98, 0.35, 36),
    mats.silverMli
  );
  sepCollar.position.y = -2.925;
  orbitalLocal.add(sepCollar);

  // Curved Shenzhou insignia decal on orbital module
  const szBadge = createCurvedBadgePatch(1.125, 0.62, 1.15, mats.badgeShenzhou, -0.575);
  szBadge.position.y = -1.75;
  orbitalLocal.add(szBadge);

  // Orbital viewport & EVA grab handrail
  const orbWin = createViewportWindow(mats, 0.17);
  orbWin.position.set(0, -1.48, -1.125);
  orbWin.rotation.x = -Math.PI / 2;
  orbitalLocal.add(orbWin);

  const orbRail = createHandrail(mats, 0.9, 0.09);
  orbRail.rotation.z = Math.PI / 2;
  orbRail.position.set(0.75, -1.75, -0.88);
  orbitalLocal.add(orbRail);

  // Pair of small auxiliary solar wings on orbital module (y = -1.85, ±X)
  for (const side of [-1, 1]) {
    const smallWing = createRigidSolarWing(mats, {
      length: 2.15,
      width: 0.78,
      panelCount: 2,
      yokeLength: 0.32
    });
    smallWing.position.set(side * 1.14, -1.85, 0);
    if (side < 0) smallWing.rotation.y = Math.PI;
    smallWing.rotation.x = 0.25;
    orbitalLocal.add(smallWing);
  }

  parts.push(makePart(`${prefix}-orbital`, mountInStationFrame(orbitalLocal)));

  // =========================================================================
  // 2. 返回舱（大钝头钟形倒锥座舱，Ø2.50 m × 2.00 m，局部 y = -3.10 .. -5.10 m）
  // =========================================================================
  const reentryLocal = new THREE.Group();

  // Authentic Shenzhou bell-shaped blunt-cone capsule via LatheGeometry
  const bellPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -5.1),   // Heat shield center apex
    new THREE.Vector2(0.65, -5.06),
    new THREE.Vector2(1.08, -4.96),
    new THREE.Vector2(1.24, -4.82), // Blunt shoulder (Ø2.50 m)
    new THREE.Vector2(1.25, -4.55),
    new THREE.Vector2(1.18, -4.15),
    new THREE.Vector2(1.06, -3.65),
    new THREE.Vector2(0.95, -3.22),
    new THREE.Vector2(0.88, -3.1)   // Upper collar
  ];
  const capsuleMesh = new THREE.Mesh(
    new THREE.LatheGeometry(bellPts, 44),
    mats.hullLightGray
  );
  reentryLocal.add(capsuleMesh);

  // Charcoal ablative heat-shield cap on the blunt bottom
  const shieldPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -5.115),
    new THREE.Vector2(0.66, -5.075),
    new THREE.Vector2(1.09, -4.97),
    new THREE.Vector2(1.255, -4.82),
    new THREE.Vector2(1.258, -4.7)
  ];
  const heatShield = new THREE.Mesh(
    new THREE.LatheGeometry(shieldPts, 44),
    mats.heatShieldCharcoal
  );
  reentryLocal.add(heatShield);

  // Gold thermal collar & separation bolt ring at top of reentry module
  const topGold = new THREE.Mesh(
    new THREE.CylinderGeometry(0.93, 0.99, 0.24, 36),
    mats.goldMli
  );
  topGold.position.y = -3.24;
  reentryLocal.add(topGold);

  // 2 Heat-resistant quartz observation viewports on slanted bell wall
  for (const ang of [0.5, Math.PI - 0.5]) {
    const win = createViewportWindow(mats, 0.16);
    const r = 1.12;
    win.position.set(Math.cos(ang) * r, -4.05, Math.sin(ang) * r);
    win.lookAt(Math.cos(ang) * 3, -3.7, Math.sin(ang) * 3);
    win.rotateX(Math.PI / 2);
    reentryLocal.add(win);
  }

  // Parachute bay cover panel & umbilical cable fairing
  const chuteCover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.06, 20),
    mats.titaniumMetal
  );
  chuteCover.position.set(0, -3.82, -1.11);
  chuteCover.rotation.x = -Math.PI / 2 + 0.22;
  reentryLocal.add(chuteCover);

  parts.push(makePart(`${prefix}-reentry`, mountInStationFrame(reentryLocal)));

  // =========================================================================
  // 3. 推进舱（标志性金色 MLI 隔热推进舱，Ø2.5 m → Ø2.8 m 底部喇叭裙，y = -5.10 .. -9.00）
  // =========================================================================
  const serviceLocal = new THREE.Group();

  // Inter-module instrument adapter collar (y = -5.10 .. -5.65)
  const interStage = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.25, 0.55, 40),
    mats.anodizedAluminum
  );
  interStage.position.y = -5.375;
  serviceLocal.add(interStage);

  // Main Golden MLI Service Module drum (y = -5.65 .. -8.15)
  const serviceMain = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 2.5, 44),
    mats.goldMli
  );
  serviceMain.position.y = -6.9;
  serviceLocal.add(serviceMain);

  // Dark radiator bands wrapping lower portion of service bay
  const radBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.27, 1.27, 0.72, 44, 1, true),
    mats.radiatorDark
  );
  radBand.position.y = -7.62;
  serviceLocal.add(radBand);

  // Structural ribs on service module
  for (const yPos of [-5.68, -6.9, -8.12]) {
    const ring = createRingFlange(1.268, 0.04, mats.titaniumMetal);
    ring.position.y = yPos;
    serviceLocal.add(ring);
  }

  // Characteristic flared aft skirt (Ø2.50 m -> Ø2.80 m max Shenzhou diameter, y = -8.15 .. -8.72)
  const aftSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.4, 0.57, 44),
    mats.hullWhite
  );
  aftSkirt.position.y = -8.435;
  serviceLocal.add(aftSkirt);

  const skirtRim = createRingFlange(1.4, 0.042, mats.goldMli);
  skirtRim.position.y = -8.72;
  serviceLocal.add(skirtRim);

  // Aft engine bulkhead plate
  const engineDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.32, 0.08, 36),
    mats.thermalBlack
  );
  engineDeck.position.y = -8.68;
  serviceLocal.add(engineDeck);

  // 4 Main Orbital Maneuvering Engine Bells (4 x 2500N, y = -8.68 .. -9.00)
  const mainBellGeo = new THREE.ConeGeometry(0.22, 0.38, 20, 1, true);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bell = new THREE.Mesh(mainBellGeo, mats.titaniumMetal);
    bell.position.set(Math.cos(a) * 0.58, -8.83, Math.sin(a) * 0.58);
    serviceLocal.add(bell);
  }

  // 4 Peripheral RCS thruster pods on aft skirt
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pod = createThrusterPod(mats, 2);
    pod.position.set(Math.cos(a) * 1.4, -8.35, Math.sin(a) * 1.4);
    pod.rotation.y = -a;
    serviceLocal.add(pod);
  }

  // SADA solar wing drive hubs on ±X at y = -6.95
  for (const side of [-1, 1]) {
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.26, 16),
      mats.titaniumMetal
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.set(side * 1.28, -6.95, 0);
    serviceLocal.add(hub);
  }

  parts.push(makePart(`${prefix}-service`, mountInStationFrame(serviceLocal)));

  // =========================================================================
  // 4. 선저우 17 m 主刚性太阳电池翼（双侧四折，y = -6.95，沿 ±X 展开）
  // =========================================================================
  const solarLocal = new THREE.Group();
  solarLocal.position.set(0, -6.95, 0);

  const solarPivot = new THREE.Group();
  solarPivot.name = `${prefix}-solar-pivot`;
  solarPivot.rotation.x = variant === 'nadir' ? 0.35 : -0.45;
  solarLocal.add(solarPivot);

  for (const side of [-1, 1]) {
    // 1.32m root offset + 7.18m wing = 8.50m half-span -> exact 17.0 m total wingspan!
    const wing = createRigidSolarWing(mats, {
      length: 7.18,
      width: 1.9,
      panelCount: 4,
      yokeLength: 0.72
    });
    wing.position.x = side * 1.32;
    if (side < 0) wing.rotation.y = Math.PI;
    solarPivot.add(wing);
  }

  parts.push(
    makePart(`${prefix}-solar`, mountInStationFrame(solarLocal), {
      solarPivot,
      solarAxis: 'x',
      solarPhase: variant === 'nadir' ? 0.35 : -0.45
    })
  );

  return parts;
}
