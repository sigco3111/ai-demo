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
 * 构建梦天实验舱（7 个独立可分离组件，左舷 -X，总长 17.88 m：x = -1.75 .. -19.63）
 * 亮点：外层载荷舱与内嵌式货物气闸舱为真正独立建模的“双舱嵌套/套娃”分件！
 */
export function buildMengtianModule(mats: MaterialLibrary): PartHandle[] {
  const parts: PartHandle[] = [];

  // =========================================================================
  // 1. 梦天前向对接与平面转位机构（x = -1.75 .. -2.65）
  // =========================================================================
  const dockGroup = new THREE.Group();

  const dock = createDockingMechanism(mats, {
    outerRadius: 0.74,
    collarHeight: 0.34,
    active: true,
    withPetals: true
  });
  dock.rotation.z = -Math.PI / 2;
  dock.position.x = -2.09;
  dockGroup.add(dock);

  const frontCone = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 0.86, 0.56, 48),
    mats.hullLightGray
  );
  frontCone.rotation.z = Math.PI / 2;
  frontCone.position.x = -2.37;
  dockGroup.add(frontCone);

  const goldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.48, 0.055, 10, 40),
    mats.goldMli
  );
  goldRing.rotation.y = Math.PI / 2;
  goldRing.position.x = -2.38;
  dockGroup.add(goldRing);

  // Planar Relocation / Indexing Arm folded on forward-facing (-Z) shoulder
  const relocWrap = new THREE.Group();
  relocWrap.position.set(-2.35, 0.45, -1.55);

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
  relocLink1.position.set(-0.42, 0.32, -0.18);
  relocLink1.rotation.z = -0.48;
  relocWrap.add(relocLink1);

  const relocJoint = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.26, 16),
    mats.goldMli
  );
  relocJoint.rotation.x = Math.PI / 2;
  relocJoint.position.set(-0.92, 0.56, -0.2);
  relocWrap.add(relocJoint);

  const relocLink2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.14, 0.16),
    mats.hullWhite
  );
  relocLink2.position.set(-0.55, 0.85, -0.26);
  relocLink2.rotation.z = 0.35;
  relocWrap.add(relocLink2);

  dockGroup.add(relocWrap);

  parts.push(makePart('mengtian-docking', dockGroup));

  // =========================================================================
  // 2. 梦天工作舱（Ø4.2 m，x = -2.65 .. -11.45，长 8.80 m，纯微重力科研舱）
  // =========================================================================
  const workGroup = new THREE.Group();

  const workCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.1, 8.8, 56),
    mats.hullWhite
  );
  workCyl.rotation.z = Math.PI / 2;
  workCyl.position.x = -7.05;
  workGroup.add(workCyl);

  for (const xPos of [-2.72, -4.5, -6.3, -8.1, -9.9, -11.38]) {
    const ring = createRingFlange(2.115, 0.055, mats.anodizedAluminum);
    ring.rotation.z = Math.PI / 2;
    ring.position.x = xPos;
    workGroup.add(ring);
  }

  // High-capacity radiator shells (for high-power furnaces & cold atom clocks)
  for (const ang of [-Math.PI * 0.52, Math.PI * 0.58]) {
    const radPatch = createAxialHullDecal(2.106, 5.8, 0.72, mats.radiatorDark, {
      axis: 'x',
      centerAngle: ang
    });
    radPatch.position.x = -7.3;
    workGroup.add(radPatch);
  }

  // Curved axial branding plaques ("梦天" + Red Flag + CMS) on forward (-Z) and aft (+Z) faces
  const badgeFwd = createAxialHullDecal(2.1, 3.3, 0.56, mats.badgeMengtian, {
    axis: 'x',
    centerAngle: Math.PI - 0.18,
    flipU: true
  });
  badgeFwd.position.x = -6.7;
  workGroup.add(badgeFwd);

  const badgeAft = createAxialHullDecal(2.1, 3.3, 0.56, mats.badgeMengtian, {
    axis: 'x',
    centerAngle: 0.18,
    flipU: false
  });
  badgeAft.position.x = -6.7;
  workGroup.add(badgeAft);

  // External EVA handrails & grapple fixture
  for (const sz of [-1, 1]) {
    const rail = createHandrail(mats, 6.2, 0.12);
    rail.position.set(-7.05, 1.98, sz * 0.72);
    rail.rotation.x = sz * 0.35;
    workGroup.add(rail);
  }

  const mtGrapple = createGrappleFixture(mats);
  mtGrapple.position.set(-5.6, 2.08, -0.35);
  mtGrapple.rotation.x = -0.18;
  workGroup.add(mtGrapple);

  parts.push(makePart('mengtian-work', workGroup));

  // =========================================================================
  // 3. 梦天载荷舱外筒（Ø4.1 m × 4.5 m，x = -11.45 .. -15.95）
  // 真正中空双面外筒 + 1.2 m × 1.2 m 方形全自动弧形滑移外舱门！
  // =========================================================================
  const payloadShellGroup = new THREE.Group();
  const pxCenter = -13.7;
  const pLen = 4.5;
  const pRad = 2.05;

  // Hollow cylindrical outer shell (open-ended + double-sided so lifting it in Explode reveals hollow interior!)
  const shellMat = mats.hullWhite.clone();
  shellMat.side = THREE.DoubleSide;

  // Split cylinder leaving a 1.2m opening centered on the -Z face (theta = PI in CylinderGeometry)
  const shellMainArc = new THREE.Mesh(
    new THREE.CylinderGeometry(pRad, pRad, pLen, 48, 1, true, Math.PI + 0.36, Math.PI * 2 - 0.72),
    shellMat
  );
  shellMainArc.rotation.z = Math.PI / 2;
  shellMainArc.position.x = pxCenter;
  payloadShellGroup.add(shellMainArc);

  // Flanking cylindrical bands beside the 1.2m hatch window along X
  for (const segX of [-12.02, -15.38]) {
    const sideBand = new THREE.Mesh(
      new THREE.CylinderGeometry(pRad, pRad, 1.14, 16, 1, true, Math.PI - 0.36, 0.72),
      shellMat
    );
    sideBand.rotation.z = Math.PI / 2;
    sideBand.position.x = segX;
    payloadShellGroup.add(sideBand);
  }

  // Forward & Aft annular end frames (hollow rings with inner opening Ø2.6 m)
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, pRad, 0, Math.PI * 2, false);
  const ringHole = new THREE.Path();
  ringHole.absarc(0, 0, 1.38, 0, Math.PI * 2, true);
  ringShape.holes.push(ringHole);

  const endRingGeo = new THREE.ExtrudeGeometry(ringShape, {
    depth: 0.14,
    bevelEnabled: false,
    curveSegments: 36
  });
  for (const endX of [-11.52, -15.88]) {
    const endRing = new THREE.Mesh(endRingGeo, mats.anodizedAluminum);
    endRing.rotation.y = Math.PI / 2;
    endRing.position.x = endX - 0.07;
    payloadShellGroup.add(endRing);
  }

  // Structural stiffening rings around payload shell
  for (const rx of [-12.5, -14.9]) {
    const flange = createRingFlange(pRad + 0.02, 0.05, mats.anodizedAluminum);
    flange.rotation.z = Math.PI / 2;
    flange.position.x = rx;
    payloadShellGroup.add(flange);
  }

  // Signature 1.2 m × 1.2 m Square Curved Automatic Sliding Hatch (弧形滑移外舱门) on -Z face
  const hatchFrame = new THREE.Group();
  hatchFrame.position.set(pxCenter, 0, -pRad - 0.04);

  // Titanium perimeter frame rails around the 1.2m hatch opening
  const railH = new THREE.BoxGeometry(1.48, 0.11, 0.12);
  const railV = new THREE.BoxGeometry(0.11, 1.48, 0.12);
  const topRail = new THREE.Mesh(railH, mats.titaniumMetal);
  topRail.position.y = 0.68;
  const botRail = new THREE.Mesh(railH, mats.titaniumMetal);
  botRail.position.y = -0.68;
  const leftRail = new THREE.Mesh(railV, mats.titaniumMetal);
  leftRail.position.x = -0.68;
  const rightRail = new THREE.Mesh(railV, mats.titaniumMetal);
  rightRail.position.x = 0.68;
  hatchFrame.add(topRail, botRail, leftRail, rightRail);

  // Curved sliding door leaf (slightly open by 0.28m so the inner nested cargo airlock peeks out!)
  const slidingDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 1.24, 0.08),
    mats.hullLightGray
  );
  slidingDoor.position.set(-0.26, 0, -0.05);
  hatchFrame.add(slidingDoor);

  // Caution gold/black stripes & drive rail actuators on sliding door
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.12, 0.095),
    mats.handrailYellow
  );
  stripe.position.set(-0.26, -0.45, -0.05);
  hatchFrame.add(stripe);

  const sliderActuator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.2, 10),
    mats.anodizedAluminum
  );
  sliderActuator.rotation.z = Math.PI / 2;
  sliderActuator.position.set(-0.25, 0.78, -0.02);
  hatchFrame.add(sliderActuator);

  payloadShellGroup.add(hatchFrame);

  parts.push(makePart('mengtian-payload-shell', payloadShellGroup));

  // =========================================================================
  // 4. 梦天内嵌式货物气闸舱（Ø2.2 m × 2.3 m，藏身于载荷舱内部的“套娃”内芯！）
  // =========================================================================
  const innerAirlockGroup = new THREE.Group();
  const ixCenter = -13.7;

  // Pressurized Ø2.2 m inner cylindrical chamber wrapped in crisp gold/silver MLI & machined ribs
  const innerDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 2.3, 36),
    mats.silverMli
  );
  innerDrum.rotation.z = Math.PI / 2;
  innerDrum.position.x = ixCenter;
  innerAirlockGroup.add(innerDrum);

  // Pressurized end bulkheads + connecting tunnel to Mengtian work module
  const workTunnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.86, 1.15, 28),
    mats.anodizedAluminum
  );
  workTunnel.rotation.z = Math.PI / 2;
  workTunnel.position.x = -12.02;
  innerAirlockGroup.add(workTunnel);

  const aftCap = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
    mats.goldMli
  );
  aftCap.rotation.z = Math.PI / 2;
  aftCap.position.x = -14.65;
  innerAirlockGroup.add(aftCap);

  // Ribbed gold reinforcement bands around inner cargo airlock
  for (const bx of [-12.7, -13.7, -14.7]) {
    const band = createRingFlange(1.12, 0.045, mats.goldMli);
    band.rotation.z = Math.PI / 2;
    band.position.x = bx;
    innerAirlockGroup.add(band);
  }

  // Motorized Cargo Transfer Rail & 400 kg Scientific Payload Box mounted on the -Z exit side!
  const railFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.1, 1.35),
    mats.titaniumMetal
  );
  railFrame.position.set(ixCenter, -0.52, -0.82);
  innerAirlockGroup.add(railFrame);

  for (const rx of [-0.48, 0.48]) {
    const slideBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.45, 10),
      mats.anodizedAluminum
    );
    slideBar.rotation.x = Math.PI / 2;
    slideBar.position.set(ixCenter + rx, -0.46, -0.82);
    innerAirlockGroup.add(slideBar);
  }

  // 400kg-class Science Experiment Cargo Package sitting on the transfer sled
  const cargoBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.72, 0.74),
    mats.hullWhite
  );
  cargoBox.position.set(ixCenter, -0.08, -0.92);
  innerAirlockGroup.add(cargoBox);

  const cargoFoil = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.22, 0.76),
    mats.goldMli
  );
  cargoFoil.position.set(ixCenter, 0.12, -0.92);
  innerAirlockGroup.add(cargoFoil);

  const cargoHandle = createHandrail(mats, 0.56, 0.08);
  cargoHandle.position.set(ixCenter, -0.05, -1.3);
  cargoHandle.rotation.x = -Math.PI / 2;
  innerAirlockGroup.add(cargoHandle);

  parts.push(makePart('mengtian-cargo-airlock', innerAirlockGroup));

  // =========================================================================
  // 5. 展开式舱外暴露实验平台（2 块 2.0 m × 2.5 m）与微小卫星在轨释放机构
  // 安装于载荷舱第一、三象限外壁
  // =========================================================================
  const expGroup = new THREE.Group();

  const buildExposureDeck = (
    pos: [number, number, number],
    rot: [number, number, number]
  ) => {
    const deckWrap = new THREE.Group();
    deckWrap.position.set(pos[0], pos[1], pos[2]);
    deckWrap.rotation.set(rot[0], rot[1], rot[2]);

    // 2.5 m (along X) x 2.0 m (width) honeycomb truss platform
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.12, 2.0),
      mats.anodizedAluminum
    );
    deckWrap.add(slab);

    // Deployment hinge struts connecting back to hull
    for (const sx of [-0.95, 0.95]) {
      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.95, 10),
        mats.titaniumMetal
      );
      strut.position.set(sx, -0.45, -0.65);
      strut.rotation.x = 0.6;
      deckWrap.add(strut);
    }

    // Standard payload boxes & instruments on the exposure deck
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const px = -0.78 + c * 0.78;
        const pz = r === 0 ? -0.48 : 0.48;
        const pBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.52, 0.34 + ((r + c) % 2) * 0.16, 0.56),
          (r + c) % 2 === 0 ? mats.goldMli : mats.hullWhite
        );
        pBox.position.set(px, 0.24, pz);
        deckWrap.add(pBox);

        const optic = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.09, 0.14, 12),
          mats.sensorBlue
        );
        optic.position.set(px, 0.48, pz);
        deckWrap.add(optic);
      }
    }

    return deckWrap;
  };

  // Quadrant 1 (+Y / +Z aft-zenith) & Quadrant 3 (-Y / -Z nadir-forward)
  expGroup.add(buildExposureDeck([-13.7, 2.35, 1.35], [0.58, 0, 0]));
  expGroup.add(buildExposureDeck([-13.7, -2.35, -1.35], [-Math.PI + 0.58, 0, 0]));

  // Microsatellite On-Orbit Deployer (微小卫星在轨释放机构) mounted on lower-aft quadrant
  const microSatWrap = new THREE.Group();
  microSatWrap.position.set(-13.7, -1.85, 1.75);
  microSatWrap.rotation.set(0.72, 0, 0);

  const launcherTube = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.68, 1.15),
    mats.titaniumMetal
  );
  microSatWrap.add(launcherTube);

  const launcherTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.16, 1.0),
    mats.handrailYellow
  );
  microSatWrap.add(launcherTrim);

  // Ready-to-deploy CubeSat / Microsatellite framed at the muzzle
  const microSat = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.46, 0.46),
    mats.goldMli
  );
  microSat.position.z = 0.68;
  microSatWrap.add(microSat);

  const satSolar = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.04, 0.42),
    mats.solarFront
  );
  satSolar.position.set(0, 0.25, 0.68);
  microSatWrap.add(satSolar);

  expGroup.add(microSatWrap);

  parts.push(makePart('mengtian-exposure-platforms', expGroup));

  // =========================================================================
  // 6. 梦天资源舱与尾部双自由度对日定向机构（x = -15.95 .. -19.63）
  // =========================================================================
  const resGroup = new THREE.Group();

  const resFront = new THREE.Mesh(
    new THREE.CylinderGeometry(1.62, 1.98, 1.6, 40),
    mats.hullLightGray
  );
  resFront.rotation.z = Math.PI / 2;
  resFront.position.x = -16.75;
  resGroup.add(resFront);

  const resRad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.66, 2.0, 1.18, 40, 1, true),
    mats.radiatorDark
  );
  resRad.rotation.z = Math.PI / 2;
  resRad.position.x = -16.72;
  resGroup.add(resRad);

  const resTail = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.62, 1.52, 36),
    mats.silverMli
  );
  resTail.rotation.z = Math.PI / 2;
  resTail.position.x = -18.31;
  resGroup.add(resTail);

  const sadaAlphaDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 0.88, 0.56, 32),
    mats.anodizedAluminum
  );
  sadaAlphaDrum.rotation.z = Math.PI / 2;
  sadaAlphaDrum.position.x = -19.35;
  resGroup.add(sadaAlphaDrum);

  const sadaGoldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.06, 12, 32),
    mats.goldMli
  );
  sadaGoldRing.rotation.y = Math.PI / 2;
  sadaGoldRing.position.x = -19.07;
  resGroup.add(sadaGoldRing);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pod = createThrusterPod(mats, 4);
    pod.position.set(-17.95, Math.cos(a) * 1.55, Math.sin(a) * 1.55);
    pod.rotation.x = a;
    resGroup.add(pod);
  }

  parts.push(makePart('mengtian-resource', resGroup));

  // =========================================================================
  // 7. 梦天双自由度巨型柔性太阳翼（单翼 27.0 m × 5.1 m，总翼展 55.3 m）
  // 尾部 α-轴 SADA 延伸轴外探至 x = -20.25 m，并抬高根部伸展架（rootOffset = 2.15 m），
  // 确保双自由度绕 X 轴追日摆动全程与资源舱保持充足安全净距、零穿模
  // =========================================================================
  const solarRoot = new THREE.Group();
  solarRoot.position.set(-20.25, 0, 0);

  // Horizontal α-axis SADA drive axle connecting flush into resource tail drum (x = -19.63 .. -20.25)
  const sadaDriveAxle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.32, 0.68, 20),
    mats.anodizedAluminum
  );
  sadaDriveAxle.rotation.z = Math.PI / 2;
  sadaDriveAxle.position.x = 0.32;
  solarRoot.add(sadaDriveAxle);

  const solarPivot = new THREE.Group();
  solarPivot.name = 'mengtian-solar-pivot';
  solarPivot.rotation.x = 0.24;
  solarRoot.add(solarPivot);

  const gimbalHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 2.2, 20),
    mats.titaniumMetal
  );
  solarPivot.add(gimbalHub);

  const wingZenith = createFlexibleSolarWing(mats, {
    length: 27.0,
    width: 5.1,
    segments: 18,
    rootOffset: 2.15
  });
  wingZenith.position.y = 0.65;
  wingZenith.rotation.y = Math.PI - 0.24;
  solarPivot.add(wingZenith);

  const wingNadir = createFlexibleSolarWing(mats, {
    length: 27.0,
    width: 5.1,
    segments: 18,
    rootOffset: 2.15
  });
  wingNadir.position.y = -0.65;
  wingNadir.rotation.z = Math.PI;
  wingNadir.rotation.y = Math.PI + 0.24;
  solarPivot.add(wingNadir);

  parts.push(
    makePart('mengtian-solar-wings', solarRoot, {
      solarPivot,
      solarAxis: 'x',
      solarPhase: 0.24
    })
  );

  return parts;
}
