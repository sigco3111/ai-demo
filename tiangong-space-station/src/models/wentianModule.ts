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
 * 构建원톈实验舱（6 个独立可分离组件，右舷 +X，总长 17.90 m：x = +1.75 .. +19.65）
 */
export function buildWentianModule(mats: MaterialLibrary): PartHandle[] {
  const parts: PartHandle[] = [];

  // =========================================================================
  // 1. 원톈前向对接与平面转位机构（x = +1.75 .. +2.65）
  // =========================================================================
  const dockGroup = new THREE.Group();

  // Active docking mechanism facing -X (flush at x = +1.75)
  const dock = createDockingMechanism(mats, {
    outerRadius: 0.74,
    collarHeight: 0.34,
    active: true,
    withPetals: true
  });
  dock.rotation.z = Math.PI / 2;
  dock.position.x = 2.09;
  dockGroup.add(dock);

  // Forward conical transition bulkhead (x = 2.09 .. 2.65, Ø1.5m -> Ø4.2m)
  const frontCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 2.1, 0.56, 48),
    mats.hullLightGray
  );
  frontCone.rotation.z = Math.PI / 2;
  frontCone.position.x = 2.37;
  dockGroup.add(frontCone);

  const goldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.48, 0.055, 10, 40),
    mats.goldMli
  );
  goldRing.rotation.y = Math.PI / 2;
  goldRing.position.x = 2.38;
  dockGroup.add(goldRing);

  // Planar Relocation / Indexing Arm (平面转位机构折叠机械臂) on forward-facing (-Z) shoulder
  const relocWrap = new THREE.Group();
  relocWrap.position.set(2.35, 0.45, -1.55);

  const relocBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.35, 16),
    mats.titaniumMetal
  );
  relocBase.rotation.x = Math.PI / 2;
  relocWrap.add(relocBase);

  const relocLink1 = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.16, 0.18),
    mats.anodizedAluminum
  );
  relocLink1.position.set(0.42, 0.32, -0.18);
  relocLink1.rotation.z = 0.48;
  relocWrap.add(relocLink1);

  const relocJoint = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.26, 16),
    mats.goldMli
  );
  relocJoint.rotation.x = Math.PI / 2;
  relocJoint.position.set(0.92, 0.56, -0.2);
  relocWrap.add(relocJoint);

  const relocLink2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.14, 0.16),
    mats.hullWhite
  );
  relocLink2.position.set(0.55, 0.85, -0.26);
  relocLink2.rotation.z = -0.35;
  relocWrap.add(relocLink2);

  dockGroup.add(relocWrap);

  parts.push(makePart('wentian-docking', dockGroup));

  // =========================================================================
  // 2. 원톈工作舱（Ø4.2 m，x = +2.65 .. +12.15，长 9.50 m）
  // =========================================================================
  const workGroup = new THREE.Group();

  const workCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.1, 9.5, 56),
    mats.hullWhite
  );
  workCyl.rotation.z = Math.PI / 2;
  workCyl.position.x = 7.4;
  workGroup.add(workCyl);

  // Circumferential structural aluminum rings
  for (const xPos of [2.72, 4.6, 6.5, 8.4, 10.3, 12.08]) {
    const ring = createRingFlange(2.115, 0.055, mats.anodizedAluminum);
    ring.rotation.z = Math.PI / 2;
    ring.position.x = xPos;
    workGroup.add(ring);
  }

  // Dark thermal radiator curved shells on nadir/aft flanks
  for (const ang of [-Math.PI * 0.65, Math.PI * 0.72]) {
    const radPatch = createAxialHullDecal(2.105, 6.2, 0.62, mats.radiatorDark, {
      axis: 'x',
      centerAngle: ang
    });
    radPatch.position.x = 7.6;
    workGroup.add(radPatch);
  }

  // Curved hull branding plaques ("원톈" + Five-Star Flag + CMS) on forward (-Z) and aft (+Z) faces
  const badgeFwd = createAxialHullDecal(2.1, 3.3, 0.56, mats.badgeWentian, {
    axis: 'x',
    centerAngle: Math.PI - 0.18,
    flipU: true
  });
  badgeFwd.position.x = 6.9;
  workGroup.add(badgeFwd);

  const badgeAft = createAxialHullDecal(2.1, 3.3, 0.56, mats.badgeWentian, {
    axis: 'x',
    centerAngle: 0.18,
    flipU: false
  });
  badgeAft.position.x = 6.9;
  workGroup.add(badgeAft);

  // 3 Sleep-quarter & life-science radiation viewports
  const wtWindows: [number, number, number, [number, number, number]][] = [
    [4.1, 1.35, -1.62, [-0.88, 0, 0]],
    [9.35, 1.35, -1.62, [-0.88, 0, 0]],
    [9.35, -1.45, 1.52, [2.32, 0, 0]]
  ];
  for (const [wx, wy, wz, wrot] of wtWindows) {
    const win = createViewportWindow(mats, 0.24);
    win.position.set(wx, wy, wz);
    win.rotation.set(wrot[0], wrot[1], wrot[2]);
    workGroup.add(win);
  }

  // External cable trays & EVA handrails running along zenith
  for (const sz of [-1, 1]) {
    const rail = createHandrail(mats, 6.8, 0.12);
    rail.position.set(7.4, 1.98, sz * 0.72);
    rail.rotation.x = sz * 0.35;
    workGroup.add(rail);
  }

  // Grapple fixture on zenith-forward side for robotic arm inchworming
  const wtGrapple = createGrappleFixture(mats);
  wtGrapple.position.set(5.4, 2.08, -0.35);
  wtGrapple.rotation.x = -0.18;
  workGroup.add(wtGrapple);

  parts.push(makePart('wentian-work', workGroup));

  // =========================================================================
  // 3. 원톈“외측内圆”航天员出舱气闸舱与 22 接口暴露实验平台（x = +12.15 .. +15.85）
  // =========================================================================
  const airlockGroup = new THREE.Group();
  const axCenter = 14.0;
  const airlockLen = 3.7;

  // Inner pressurized cylindrical EVA airlock chamber (Ø2.6 m, visible inside square truss)
  const innerCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.32, airlockLen, 36),
    mats.hullWhite
  );
  innerCyl.rotation.z = Math.PI / 2;
  innerCyl.position.x = axCenter;
  airlockGroup.add(innerCyl);

  // Inner cylindrical structural rings
  for (const rx of [12.35, 13.4, 14.6, 15.65]) {
    const ring = createRingFlange(1.34, 0.045, mats.anodizedAluminum);
    ring.rotation.z = Math.PI / 2;
    ring.position.x = rx;
    airlockGroup.add(ring);
  }

  // Forward & Aft square-to-round structural transition end plates
  for (const endX of [12.22, 15.78]) {
    const endFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 3.46, 3.46),
      mats.hullLightGray
    );
    endFrame.position.x = endX;
    airlockGroup.add(endFrame);
  }

  // Outer iconic SQUARE ("외측") chamfered exoskeleton frame + flat exposure platform faces
  const beamW = 0.24;
  const halfSq = 1.66;
  // 4 longitudinal corner beams
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cornerBeam = new THREE.Mesh(
        new THREE.BoxGeometry(airlockLen, beamW, beamW),
        mats.anodizedAluminum
      );
      cornerBeam.position.set(axCenter, sy * halfSq, sz * halfSq);
      airlockGroup.add(cornerBeam);
    }
  }

  // Flat white/gray exposure platform deck slabs on zenith (+Y), forward (-Z), aft (+Z) faces
  const topDeck = new THREE.Mesh(
    new THREE.BoxGeometry(airlockLen - 0.26, 0.16, 2.95),
    mats.hullLightGray
  );
  topDeck.position.set(axCenter, halfSq, 0);
  airlockGroup.add(topDeck);

  for (const sz of [-1, 1]) {
    const sideDeck = new THREE.Mesh(
      new THREE.BoxGeometry(airlockLen - 0.26, 2.85, 0.16),
      mats.hullWhite
    );
    sideDeck.position.set(axCenter, 0, sz * halfSq);
    airlockGroup.add(sideDeck);
  }

  // Lower deck plate with central Ø1.0 m circular EVA Outbound Hatch (面向天底 -Y)
  const bottomDeck = new THREE.Mesh(
    new THREE.BoxGeometry(airlockLen - 0.26, 0.14, 2.95),
    mats.hullLightGray
  );
  bottomDeck.position.set(axCenter, -halfSq, 0);
  airlockGroup.add(bottomDeck);

  // Iconic Ø1.0 m EVA Circular Outbound Hatch (-Y face)
  const hatchRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.64, 0.28, 32),
    mats.titaniumMetal
  );
  hatchRing.position.set(axCenter, -halfSq - 0.14, 0);
  airlockGroup.add(hatchRing);

  const hatchCover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 0.09, 32),
    mats.anodizedAluminum
  );
  hatchCover.position.set(axCenter, -halfSq - 0.28, 0);
  airlockGroup.add(hatchCover);

  const hatchWin = createViewportWindow(mats, 0.16);
  hatchWin.position.set(axCenter, -halfSq - 0.33, 0);
  hatchWin.rotation.x = Math.PI;
  airlockGroup.add(hatchWin);

  // Yellow EVA exit handrails flanking the 1m hatch
  for (const sz of [-0.72, 0.72]) {
    const evaRail = createHandrail(mats, 1.25, 0.14);
    evaRail.position.set(axCenter, -halfSq - 0.12, sz);
    evaRail.rotation.x = Math.PI;
    airlockGroup.add(evaRail);
  }

  // 22 Standard Exposure Payload Adapters & Mounted Science Experiment Packages!
  const adapterGeo = new THREE.BoxGeometry(0.32, 0.09, 0.32);
  const payloadBoxGeoA = new THREE.BoxGeometry(0.42, 0.36, 0.42);
  const payloadBoxGeoB = new THREE.BoxGeometry(0.38, 0.28, 0.52);

  // Top face (+Y): 8 adapters (2 rows x 4)
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const px = 12.75 + col * 0.82;
      const pz = (row === 0 ? -0.78 : 0.78);
      const adapter = new THREE.Mesh(adapterGeo, mats.titaniumMetal);
      adapter.position.set(px, halfSq + 0.12, pz);
      airlockGroup.add(adapter);

      // Populate representative adapters with gold/white science experiment payloads
      if ((row + col) % 2 === 0) {
        const expBox = new THREE.Mesh(
          col % 2 === 0 ? payloadBoxGeoA : payloadBoxGeoB,
          col === 1 || col === 2 ? mats.goldMli : mats.hullWhite
        );
        expBox.position.set(px, halfSq + 0.34, pz);
        airlockGroup.add(expBox);

        const sensorCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12),
          mats.sensorBlue
        );
        sensorCap.position.set(px, halfSq + 0.55, pz);
        airlockGroup.add(sensorCap);
      }
    }
  }

  // Forward (-Z) & Aft (+Z) faces: 7 adapters each (14 total -> 8 + 14 = 22 standard ports!)
  for (const side of [-1, 1]) {
    const faceZ = side * (halfSq + 0.12);
    const coords: [number, number][] = [
      [12.75, 0.82],
      [13.55, 0.82],
      [14.35, 0.82],
      [15.15, 0.82],
      [12.95, -0.78],
      [14.0, -0.78],
      [15.05, -0.78]
    ];
    coords.forEach(([px, py], idx) => {
      const adapter = new THREE.Mesh(adapterGeo, mats.titaniumMetal);
      adapter.rotation.x = Math.PI / 2;
      adapter.position.set(px, py, faceZ);
      airlockGroup.add(adapter);

      if (idx % 3 === 0) {
        const expPack = new THREE.Mesh(
          new THREE.BoxGeometry(0.4, 0.4, 0.34),
          idx === 0 ? mats.silverMli : mats.goldMli
        );
        expPack.position.set(px, py, side * (halfSq + 0.32));
        airlockGroup.add(expPack);
      }
    });
  }

  // Grapple fixture on airlock upper-forward corner for 5m Small Robotic Arm
  const smallArmFixture = createGrappleFixture(mats);
  smallArmFixture.position.set(13.3, halfSq + 0.1, -1.28);
  smallArmFixture.rotation.x = -0.35;
  airlockGroup.add(smallArmFixture);

  parts.push(makePart('wentian-airlock', airlockGroup));

  // =========================================================================
  // 4. 원톈小机械臂（5.0 m，7 自由度精细作业臂）
  // =========================================================================
  const smallArmGroup = new THREE.Group();
  smallArmGroup.position.set(13.3, 1.84, -1.32);
  smallArmGroup.rotation.set(-0.48, -0.35, 0.25);

  const smallArm = createRoboticArm7DOF(mats, {
    totalLength: 5.0,
    boomRadius: 0.095,
    elbowAngleRad: 1.25
  });
  smallArmGroup.add(smallArm);

  parts.push(makePart('wentian-small-arm', smallArmGroup));

  // =========================================================================
  // 5. 원톈资源舱与尾部双自由度对日定向机构（x = +15.85 .. +19.65）
  // =========================================================================
  const resGroup = new THREE.Group();

  // Resource bay main cylinder + aft taper
  const resFront = new THREE.Mesh(
    new THREE.CylinderGeometry(1.78, 1.62, 1.65, 40),
    mats.hullLightGray
  );
  resFront.rotation.z = Math.PI / 2;
  resFront.position.x = 16.675;
  resGroup.add(resFront);

  // Dark radiator ring around resource bay
  const resRad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.81, 1.66, 1.2, 40, 1, true),
    mats.radiatorDark
  );
  resRad.rotation.z = Math.PI / 2;
  resRad.position.x = 16.65;
  resGroup.add(resRad);

  // Tapered tail engine & SADA support section (x = 17.50 .. 19.65)
  const resTail = new THREE.Mesh(
    new THREE.CylinderGeometry(1.62, 1.12, 1.55, 36),
    mats.silverMli
  );
  resTail.rotation.z = Math.PI / 2;
  resTail.position.x = 18.275;
  resGroup.add(resTail);

  // Tail end cap + Dual-Axis SADA rotary drum (α-axis around X)
  const sadaAlphaDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 1.05, 0.6, 32),
    mats.anodizedAluminum
  );
  sadaAlphaDrum.rotation.z = Math.PI / 2;
  sadaAlphaDrum.position.x = 19.35;
  resGroup.add(sadaAlphaDrum);

  const sadaGoldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.06, 12, 32),
    mats.goldMli
  );
  sadaGoldRing.rotation.y = Math.PI / 2;
  sadaGoldRing.position.x = 19.05;
  resGroup.add(sadaGoldRing);

  // 4 RCS attitude thruster pods around resource bay
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pod = createThrusterPod(mats, 4);
    pod.position.set(17.95, Math.cos(a) * 1.55, Math.sin(a) * 1.55);
    pod.rotation.x = a;
    resGroup.add(pod);
  }

  parts.push(makePart('wentian-resource', resGroup));

  // =========================================================================
  // 6. 원톈双自由度巨型柔性太阳翼（单翼 27.0 m × 5.1 m，总翼展 55.3 m）
  // 尾部 α-轴 SADA 延伸轴外探至 x = +20.25 m，并抬高根部伸展架（rootOffset = 2.15 m），
  // 确保双自由度绕 X 轴追日摆动全程与资源舱保持充足安全净距、零穿模
  // =========================================================================
  const solarRoot = new THREE.Group();
  solarRoot.position.set(20.25, 0, 0);

  // Horizontal α-axis SADA drive axle connecting flush into resource tail drum (x = 19.65 .. 20.25)
  const sadaDriveAxle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.68, 20),
    mats.anodizedAluminum
  );
  sadaDriveAxle.rotation.z = Math.PI / 2;
  sadaDriveAxle.position.x = -0.32;
  solarRoot.add(sadaDriveAxle);

  // Dual-axis gimbal hub (α-rotation around X, β-tilt around Y)
  const solarPivot = new THREE.Group();
  solarPivot.name = 'wentian-solar-pivot';
  solarPivot.rotation.x = 0.24;
  solarRoot.add(solarPivot);

  const gimbalHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 2.2, 20),
    mats.titaniumMetal
  );
  solarPivot.add(gimbalHub);

  // Zenith (+Y) 27m Wing (photovoltaic front facing sunlit -Z direction)
  const wingZenith = createFlexibleSolarWing(mats, {
    length: 27.0,
    width: 5.1,
    segments: 18,
    rootOffset: 2.15
  });
  wingZenith.position.y = 0.65;
  wingZenith.rotation.y = Math.PI + 0.24; // β sun-tracking cant toward sunlit -Z
  solarPivot.add(wingZenith);

  // Nadir (-Y) 27m Wing
  const wingNadir = createFlexibleSolarWing(mats, {
    length: 27.0,
    width: 5.1,
    segments: 18,
    rootOffset: 2.15
  });
  wingNadir.position.y = -0.65;
  wingNadir.rotation.z = Math.PI;
  wingNadir.rotation.y = Math.PI - 0.24;
  solarPivot.add(wingNadir);

  parts.push(
    makePart('wentian-solar-wings', solarRoot, {
      solarPivot,
      solarAxis: 'x',
      solarPhase: 0.24
    })
  );

  return parts;
}
