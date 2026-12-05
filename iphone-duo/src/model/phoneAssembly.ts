import * as THREE from 'three';
import { DIMS, MM, computeHingeKinematics } from '../config/specs';
import { MaterialLibrary } from '../materials/materialLibrary';
import {
  createAppleLogoShape,
  createAsymmetricSquircleShape,
  createCapsuleShape,
  createPlanarScreenGeometry,
  createPlanarUVExtrudeGeometry,
  createSculptedPlateauGeometry
} from './geometryUtils';
import { FlexibleInnerScreen } from './flexibleScreen';

export interface ExplodableEntry {
  partId: string;
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseScale: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  explodeRotOffset?: THREE.Euler;
  labelAnchorLocal: THREE.Vector3;
}

export class IPhoneDuoAssembly {
  readonly rootGroup = new THREE.Group();
  readonly hingeRoot = new THREE.Group();
  readonly leftHalfGroup = new THREE.Group();   // Outer Display Half (X < 0 when flat)
  readonly rightHalfGroup = new THREE.Group();  // Back Glass + Camera Half (X > 0 when flat)
  readonly hingeGroup = new THREE.Group();      // Center Exterior Hinge Spine Cover
  readonly hingeInternalGroup = new THREE.Group(); // Internal Hinge Mechanism + Cross-Hinge Flex (cavity-bound)
  readonly flexibleScreen: FlexibleInnerScreen;

  readonly outerScreenMesh: THREE.Mesh;
  readonly sideButtonMesh: THREE.Mesh;

  private readonly explodables: ExplodableEntry[] = [];
  private readonly partGroups = new Map<string, THREE.Object3D[]>();
  private readonly labelAnchors = new Map<string, THREE.Object3D>();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly hingeLinkPlates: { mesh: THREE.Object3D; side: -1 | 1 }[] = [];
  private readonly interposerBridgeMeshes: THREE.Mesh[] = [];
  private spineCoverMesh!: THREE.Mesh;
  private lastAppliedFold = Number.NaN;
  private lastAppliedExplode = Number.NaN;

  private readonly halfW = DIMS.halfWidth * MM;       // 8.175
  private readonly halfH = DIMS.unfoldedHeight * 0.5 * MM; // 5.89
  private readonly halfT = DIMS.halfThickness * MM;   // 0.52
  private readonly rOuter = DIMS.outerCornerRadius * MM; // 1.65
  private readonly rHinge = DIMS.hingeCornerRadius * MM; // 0.24

  constructor(private readonly mats: MaterialLibrary) {
    this.rootGroup.name = 'iphone-duo-root';
    this.hingeRoot.name = 'iphone-duo-hinge-root';
    this.leftHalfGroup.name = 'half-left-outer-display';
    this.rightHalfGroup.name = 'half-right-back-glass';
    this.hingeGroup.name = 'hinge-center-group';
    this.hingeInternalGroup.name = 'hinge-internal-group';

    this.rootGroup.add(this.hingeRoot);
    this.hingeRoot.add(this.hingeGroup, this.hingeInternalGroup, this.leftHalfGroup, this.rightHalfGroup);

    // 1. Flexible 7.6" Inner Display Assembly
    this.flexibleScreen = new FlexibleInnerScreen(
      this.mats.innerScreenBase,
      this.mats.innerTrim,
      this.mats.titaniumBackingPlate
    );
    this.hingeRoot.add(this.flexibleScreen.group);
    this.registerPartObject('inner-display', this.flexibleScreen.group);
    this.registerExplodable(
      'inner-display',
      this.flexibleScreen.group,
      new THREE.Vector3(0, 0, 6.0),
      new THREE.Vector3(0, 3.6, 0.35)
    );

    // 2. Build Center 3D-Printed Titanium Hinge Spine + Internal Linkage + Cross-Hinge Flex
    this.buildHingeAssembly();

    // 3. Build Left Half (Outer 5.4" Display Side)
    this.outerScreenMesh = this.buildLeftHalf();

    // 4. Build Right Half (Back Glass + Dual Cameras + Logic Board + L-Battery + Buttons)
    this.sideButtonMesh = this.buildRightHalf();

    // Enable subtle shadows on main chassis volumes
    this.rootGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && !obj.userData.noShadow) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    this.applyPose(122, 0);
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private tagPart(obj: THREE.Object3D, partId: string): void {
    obj.traverse((child) => {
      if (!child.userData.partId) {
        child.userData.partId = partId;
      }
    });
    this.registerPartObject(partId, obj);
  }

  private registerPartObject(partId: string, obj: THREE.Object3D): void {
    const arr = this.partGroups.get(partId) ?? [];
    arr.push(obj);
    this.partGroups.set(partId, arr);
  }

  private registerExplodable(
    partId: string,
    object: THREE.Object3D,
    explodeOffset: THREE.Vector3,
    labelAnchorLocal = new THREE.Vector3(0, 0, 0),
    explodeRotOffset?: THREE.Euler
  ): void {
    const entry: ExplodableEntry = {
      partId,
      object,
      basePos: object.position.clone(),
      baseRot: object.rotation.clone(),
      baseScale: object.scale.clone(),
      explodeOffset,
      explodeRotOffset,
      labelAnchorLocal
    };
    this.explodables.push(entry);

    if (!this.labelAnchors.has(partId)) {
      const anchor = new THREE.Object3D();
      anchor.position.copy(labelAnchorLocal);
      object.add(anchor);
      this.labelAnchors.set(partId, anchor);
    }
  }

  private buildHingeAssembly(): void {
    const hLen = (DIMS.unfoldedHeight - 0.6) * MM;

    // 1. Exterior 3D-printed bead-blasted titanium hinge spine cover
    // Cross-section hugs BOTH halves seamlessly at 0° closed (width ~10.8 mm, crown protrudes 1.8 mm)
    // and tucks cleanly flush behind the seam when unfolded!
    const spineGroup = new THREE.Group();
    spineGroup.name = 'hinge-spine-cover';

    const spineProfile = new THREE.Shape();
    const sw = 0.54; // 5.4 mm half-width -> 10.8 mm full width flush with 11.3 mm closed frame bevels!
    const sd = 0.145;
    spineProfile.moveTo(-sw, 0.04);
    spineProfile.quadraticCurveTo(-sw, -sd, -sw * 0.62, -sd * 1.15);
    spineProfile.lineTo(sw * 0.62, -sd * 1.15);
    spineProfile.quadraticCurveTo(sw, -sd, sw, 0.04);
    spineProfile.lineTo(sw * 0.88, 0.09);
    spineProfile.lineTo(-sw * 0.88, 0.09);
    spineProfile.closePath();

    const spineGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(spineProfile, {
        depth: hLen,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.025,
        bevelThickness: 0.032
      })
    );
    spineGeo.rotateX(-Math.PI / 2);
    spineGeo.translate(0, -hLen * 0.5, 0);
    spineGeo.computeVertexNormals();

    this.spineCoverMesh = new THREE.Mesh(spineGeo, this.mats.hingeSpineMetal);
    spineGroup.add(this.spineCoverMesh);

    // Top and bottom polished titanium hinge end-caps
    const capGeo = this.trackGeo(new THREE.BoxGeometry(0.92, 0.07, 0.2));
    const topCap = new THREE.Mesh(capGeo, this.mats.frameMetal);
    topCap.position.set(0, hLen * 0.5 + 0.025, -0.02);
    const botCap = new THREE.Mesh(capGeo, this.mats.frameMetal);
    botCap.position.set(0, -hLen * 0.5 - 0.025, -0.02);
    spineGroup.add(topCap, botCap);

    this.tagPart(spineGroup, 'hinge-assembly');
    this.hingeGroup.add(spineGroup);
    this.registerExplodable(
      'hinge-assembly',
      spineGroup,
      new THREE.Vector3(0, 0, -2.5),
      new THREE.Vector3(0, 0.4, -0.22)
    );

    // 2. Internal dual-axis hinge mechanism (strictly inside hinge cavity when assembled;
    // revealed cleanly during exploded view so it NEVER pokes through back glass or outer screen!)
    const mechGroup = new THREE.Group();
    mechGroup.name = 'hinge-internal-mechanism';

    const supportBarGeo = this.trackGeo(new THREE.BoxGeometry(0.3, hLen - 0.8, 0.08));
    const supportBar = new THREE.Mesh(supportBarGeo, this.mats.hingeInternalSteel);
    supportBar.position.set(0, 0, 0.02);
    mechGroup.add(supportBar);

    const knuckleGeo = this.trackGeo(new THREE.BoxGeometry(0.62, 1.32, 0.14));
    const pinGeo = this.trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 1.4, 12));
    const wingGeo = this.trackGeo(new THREE.BoxGeometry(0.86, 0.9, 0.055));
    const knuckleYs = [-4.0, 0.0, 4.0];

    for (const ky of knuckleYs) {
      const kBlock = new THREE.Mesh(knuckleGeo, this.mats.hingeGearAccent);
      kBlock.position.set(0, ky, 0);
      mechGroup.add(kBlock);

      for (const sx of [-0.16, 0.16]) {
        const pin = new THREE.Mesh(pinGeo, this.mats.hingeInternalSteel);
        pin.position.set(sx, ky, 0.02);
        mechGroup.add(pin);
      }

      for (const side of [-1, 1] as const) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.22, ky, 0.02);
        const wing = new THREE.Mesh(wingGeo, this.mats.hingeInternalSteel);
        wing.position.set(side * 0.42, 0, 0);
        pivot.add(wing);
        mechGroup.add(pivot);
        this.hingeLinkPlates.push({ mesh: pivot, side });
      }
    }

    this.tagPart(mechGroup, 'hinge-assembly');
    this.hingeInternalGroup.add(mechGroup);
    this.registerExplodable(
      'hinge-assembly',
      mechGroup,
      new THREE.Vector3(0, 0, -1.05),
      new THREE.Vector3(0, 0, 0)
    );

    // 3. Cross-hinge Interposer Flex Cables (strictly concealed inside hinge cavity when assembled;
    // bridges Left I/O <-> Right Logic Board clearly during teardown!)
    const flexGroup = new THREE.Group();
    flexGroup.name = 'interposer-flex-group';

    const buildRibbon = (yPos: number, height: number) => {
      const ribbonGeo = this.trackGeo(new THREE.BoxGeometry(2.3, height, 0.03));
      const ribbon = new THREE.Mesh(ribbonGeo, this.mats.flexCableMat);
      ribbon.position.set(0, yPos, 0.04);
      const padGeo = this.trackGeo(new THREE.BoxGeometry(0.22, height * 0.86, 0.045));
      const padL = new THREE.Mesh(padGeo, this.mats.magsafeCoil);
      padL.position.set(-1.05, 0, -0.01);
      const padR = new THREE.Mesh(padGeo, this.mats.magsafeCoil);
      padR.position.set(1.05, 0, -0.01);
      ribbon.add(padL, padR);
      flexGroup.add(ribbon);
      this.interposerBridgeMeshes.push(ribbon);
    };
    buildRibbon(0.95, 0.64);
    buildRibbon(-1.85, 0.68);
    buildRibbon(2.45, 0.34);

    this.tagPart(flexGroup, 'interposer-flex');
    this.hingeInternalGroup.add(flexGroup);
    this.registerExplodable(
      'interposer-flex',
      flexGroup,
      new THREE.Vector3(0, 0, 1.8),
      new THREE.Vector3(0, -1.85, 0.15)
    );
  }

  /**
   * Builds Left Half (Outer 5.4" Display Side):
   * Local X in [-halfW, 0] (0 = hinge edge, -halfW = outer rounded edge).
   * Local Z: +halfT/2 = Inner Display side, -halfT/2 = Outer Display side!
   */
  private buildLeftHalf(): THREE.Mesh {
    const xMin = -this.halfW;
    const xMax = 0;
    const yMin = -this.halfH;
    const yMax = this.halfH;

    // --- 1. Mirror-Polished Grade 5 Titanium Perimeter Frame + Internal Midplate ---
    const frameGroup = new THREE.Group();
    frameGroup.name = 'enclosure-left-group';

    // Outer perimeter titanium rail (hollow chassis ring with CNC mid-wall)
    const outerShape = createAsymmetricSquircleShape(
      xMin,
      xMax,
      yMin,
      yMax,
      this.rOuter,
      this.rHinge,
      20
    );
    const cavityInset = 0.24;
    const holePath = createAsymmetricSquircleShape(
      xMin + cavityInset,
      xMax - 0.18,
      yMin + cavityInset,
      yMax - cavityInset,
      Math.max(0.2, this.rOuter - cavityInset),
      Math.max(0.08, this.rHinge - 0.1),
      16
    );
    outerShape.holes.push(holePath);

    const railDepth = this.halfT - 0.14;
    const railGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        outerShape,
        {
          depth: railDepth,
          bevelEnabled: true,
          bevelSegments: 5,
          steps: 1,
          bevelSize: 0.068,
          bevelThickness: 0.07
        },
        xMin,
        xMax,
        yMin,
        yMax
      )
    );
    const railMesh = new THREE.Mesh(railGeo, this.mats.frameMetal);
    frameGroup.add(railMesh);

    // Thin opaque CNC titanium internal mid-web (blocks seeing through phone from any angle!)
    const webShape = createAsymmetricSquircleShape(
      xMin + 0.12,
      xMax - 0.08,
      yMin + 0.12,
      yMax - 0.12,
      this.rOuter - 0.12,
      this.rHinge - 0.06,
      16
    );
    const webGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        webShape,
        { depth: 0.08, bevelEnabled: false },
        xMin,
        xMax,
        yMin,
        yMax
      )
    );
    const webMesh = new THREE.Mesh(webGeo, this.mats.titaniumBackingPlate);
    webMesh.position.z = 0.11; // Closer to inner display side so cavity faces -Z (outer display side)
    frameGroup.add(webMesh);

    // Top Edge: 6 circular Top Speaker holes (CAD Sheet 1 & cam_hero_right.webp!)
    const holeGeo = this.trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.08, 14));
    for (const hMm of DIMS.topSpeakerHoles) {
      const hx = -(hMm - 1.8) * MM;
      const hole = new THREE.Mesh(holeGeo, this.mats.portRecess);
      hole.position.set(hx, yMax + 0.04, 0);
      frameGroup.add(hole);
    }

    // Bottom Edge: USB-C slot + Metallic inner bezel + 2 Pentalobe PL1.1 screws
    const usbcX = -(DIMS.usbcFromHinge - 1.8) * MM;
    const usbcRimGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        createCapsuleShape(0, 0, DIMS.usbcWidth * MM, DIMS.usbcHeight * MM, 14),
        { depth: 0.07, bevelEnabled: false },
        -0.5,
        0.5,
        -0.2,
        0.2
      )
    );
    usbcRimGeo.rotateX(Math.PI / 2);
    const usbcSlot = new THREE.Mesh(usbcRimGeo, this.mats.portRecess);
    usbcSlot.position.set(usbcX, yMin - 0.038, 0);
    frameGroup.add(usbcSlot);

    // USB-C internal tongue pin
    const tongueGeo = this.trackGeo(new THREE.BoxGeometry(0.56, 0.05, 0.075));
    const tongue = new THREE.Mesh(tongueGeo, this.mats.screwMetal);
    tongue.position.set(usbcX, yMin - 0.025, 0);
    frameGroup.add(tongue);

    // 2 Pentalobe screws flanking USB-C (flush & clearly visible on bottom titanium rail)
    const screwGeo = this.trackGeo(new THREE.CylinderGeometry(0.082, 0.082, 0.06, 14));
    for (const sMm of [DIMS.screw1FromHinge, DIMS.screw2FromHinge]) {
      const sx = -(sMm - 1.8) * MM;
      const screw = new THREE.Mesh(screwGeo, this.mats.screwMetal);
      screw.position.set(sx, yMin - 0.044, 0);
      frameGroup.add(screw);
    }

    // Ceramic-fiber Antenna Bands (top edge x2, bottom edge x2, outer left edge x2)
    const antHGeo = this.trackGeo(new THREE.BoxGeometry(0.14, 0.07, this.halfT - 0.04));
    for (const ax of [-2.15, -6.15]) {
      const aTop = new THREE.Mesh(antHGeo, this.mats.antennaBand);
      aTop.position.set(ax, yMax + 0.036, 0);
      const aBot = new THREE.Mesh(antHGeo, this.mats.antennaBand);
      aBot.position.set(ax, yMin - 0.036, 0);
      frameGroup.add(aTop, aBot);
    }
    const antVGeo = this.trackGeo(new THREE.BoxGeometry(0.07, 0.14, this.halfT - 0.04));
    for (const ay of [4.12, -4.12]) {
      const aSide = new THREE.Mesh(antVGeo, this.mats.antennaBand);
      aSide.position.set(xMin - 0.036, ay, 0);
      frameGroup.add(aSide);
    }

    this.tagPart(frameGroup, 'enclosure-left');
    this.leftHalfGroup.add(frameGroup);
    this.registerExplodable(
      'enclosure-left',
      frameGroup,
      new THREE.Vector3(-1.35, 0, 0),
      new THREE.Vector3(-7.6, 2.4, 0)
    );

    // --- 2. Outer 5.4" Display Assembly (explodes outward -Z) ---
    const outerDispGroup = new THREE.Group();
    outerDispGroup.name = 'outer-display-group';

    // Glossy black Ceramic Shield 2 cover glass bezel plate (facing -Z)
    // Pass (rHinge, rOuter) BEFORE rotateY(PI) so after flipping to face -Z,
    // the large outer squircle corner aligns with -X (outer edge) and tight corner aligns with 0 (hinge)!
    const glassInset = 0.133;
    const bezelW = xMax - 0.14 - (xMin + glassInset);
    const bezelCenterX = (xMin + glassInset + xMax - 0.14) * 0.5;
    const bezelGeo = this.trackGeo(
      createPlanarScreenGeometry(
        -bezelW * 0.5,
        bezelW * 0.5,
        yMin + glassInset,
        yMax - glassInset,
        this.rHinge - 0.08,
        this.rOuter - glassInset,
        false
      )
    );
    bezelGeo.rotateY(Math.PI);
    bezelGeo.translate(bezelCenterX, 0, 0);
    const bezelMesh = new THREE.Mesh(bezelGeo, this.mats.outerBezelBlack);
    bezelMesh.position.z = -this.halfT * 0.5 - 0.008;
    outerDispGroup.add(bezelMesh);

    // Active 5.4" OLED screen surface (CAD Sheet 1: 77.17 x 112.28 mm)
    const dispXMin = xMin + DIMS.outerBezelOuter * MM;
    const dispXMax = xMax - 0.233; // 4.13 mm from closed hinge exterior - 1.80 spine = 2.33 mm from seam!
    const dispYMin = yMin + DIMS.outerBezelOuter * MM;
    const dispYMax = yMax - DIMS.outerBezelOuter * MM;
    const dispCX = (dispXMin + dispXMax) * 0.5;

    const screenGeo = this.trackGeo(
      createPlanarScreenGeometry(
        -(dispXMax - dispXMin) * 0.5,
        (dispXMax - dispXMin) * 0.5,
        dispYMin,
        dispYMax,
        this.rHinge - 0.1,
        this.rOuter - DIMS.outerBezelOuter * MM,
        false
      )
    );
    // Notice: after rotateY(PI), local +X (large outer corner!) becomes -X (outer left half edge!),
    // local -X (tight hinge corner!) becomes +X (hinge edge!), AND normal points strictly -Z!
    // AND when closed, viewer looks at -Z face: UV u=0 is hinge (LEFT!), u=1 is outer edge (RIGHT!) — 100% NON-MIRRORED!!
    screenGeo.rotateY(Math.PI);
    const screenMesh = new THREE.Mesh(screenGeo, this.mats.outerScreenBase);
    screenMesh.position.set(dispCX, 0, -this.halfT * 0.5 - 0.018);
    screenMesh.name = 'outer-display-oled';
    screenMesh.userData.partId = 'outer-display';
    screenMesh.userData.screenSurface = 'outer';
    screenMesh.userData.noHighlight = true;
    screenMesh.userData.noShadow = true;
    outerDispGroup.add(screenMesh);

    // Subtle hairline earpiece receiver slit at top bezel (CAD Sheet 3 Detail M)
    const slitGeo = this.trackGeo(
      new THREE.PlaneGeometry(DIMS.receiverSlitWidth * MM, 0.075)
    );
    slitGeo.rotateY(Math.PI);
    const slitMesh = new THREE.Mesh(slitGeo, this.mats.portRecess);
    slitMesh.position.set(-(42.66 - 1.8) * MM, yMax - 0.16, -this.halfT * 0.5 - 0.019);
    outerDispGroup.add(slitMesh);

    // Subtle thin dark back-backing shield behind Outer Display (visible during explode!)
    const backShieldGeo = this.trackGeo(
      createPlanarScreenGeometry(
        xMin + 0.25,
        xMax - 0.22,
        yMin + 0.25,
        yMax - 0.25,
        this.rOuter - 0.25,
        0.14,
        false
      )
    );
    const backShield = new THREE.Mesh(backShieldGeo, this.mats.flexCableMat);
    backShield.position.z = -this.halfT * 0.5 + 0.015;
    outerDispGroup.add(backShield);

    this.tagPart(outerDispGroup, 'outer-display');
    this.leftHalfGroup.add(outerDispGroup);
    this.registerExplodable(
      'outer-display',
      outerDispGroup,
      new THREE.Vector3(-1.85, 0, -6.5),
      new THREE.Vector3(-4.1, 0.6, -0.3)
    );

    // --- 3. Internal Components inside Left Half (verified from 127676_Internal_View_CG.png!) ---

    // Battery 2: Large Rectangular Steel-Cased Primary Cell (~2962 mAh / 11.6 Wh)
    const bat2Group = new THREE.Group();
    bat2Group.name = 'battery-2-group';
    // Stepped notched rectangle matching 127676_Internal_View_CG #3
    const bat2Shape = new THREE.Shape();
    bat2Shape.moveTo(-7.42, 3.88);
    bat2Shape.lineTo(-0.76, 3.88);
    bat2Shape.lineTo(-0.76, -3.72);
    bat2Shape.lineTo(-3.62, -3.72);
    bat2Shape.lineTo(-3.62, -3.28);
    bat2Shape.lineTo(-7.42, -3.28);
    bat2Shape.closePath();

    const bat2Geo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        bat2Shape,
        { depth: 0.24, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 },
        -7.42,
        -0.76,
        -3.72,
        3.88,
        true
      )
    );
    const bat2Mesh = new THREE.Mesh(bat2Geo, this.mats.battery2Steel);
    bat2Mesh.position.z = -0.05;
    // Battery 2 flex connector tab bottom-left near hinge (#8 in 127676_Internal_View_CG)
    const bat2TabGeo = this.trackGeo(new THREE.BoxGeometry(0.42, 0.55, 0.06));
    const bat2Tab = new THREE.Mesh(bat2TabGeo, this.mats.flexCableMat);
    bat2Tab.position.set(-0.92, -3.95, -0.08);
    bat2Group.add(bat2Mesh, bat2Tab);

    this.tagPart(bat2Group, 'battery-2');
    this.leftHalfGroup.add(bat2Group);
    this.registerExplodable(
      'battery-2',
      bat2Group,
      new THREE.Vector3(-1.35, 0, -2.55),
      new THREE.Vector3(-4.1, 0.3, -0.15)
    );

    // Top Speaker (#1 in 127676_Internal_View_CG — top-near-hinge acoustic module)
    const topSpkGroup = new THREE.Group();
    topSpkGroup.name = 'top-speaker-group';
    const topSpkGeo = this.trackGeo(new THREE.BoxGeometry(4.45, 1.02, 0.22));
    const topSpk = new THREE.Mesh(topSpkGeo, this.mats.speakerPlastic);
    topSpk.position.set(-3.05, 4.78, -0.06);
    const spkShieldGeo = this.trackGeo(new THREE.BoxGeometry(1.75, 0.78, 0.04));
    const spkShield = new THREE.Mesh(spkShieldGeo, this.mats.sensorHousingMat);
    spkShield.position.set(-3.35, 4.78, -0.18);
    topSpkGroup.add(topSpk, spkShield);

    this.tagPart(topSpkGroup, 'speakers');
    this.leftHalfGroup.add(topSpkGroup);
    this.registerExplodable(
      'speakers',
      topSpkGroup,
      new THREE.Vector3(-1.35, 0.75, -1.75),
      new THREE.Vector3(-3.05, 4.78, -0.15)
    );

    // Outer 12MP Center Stage Front Camera (#2 in 127676_Internal_View_CG — top-outer corner!)
    const outerCamGroup = new THREE.Group();
    outerCamGroup.name = 'outer-front-camera-group';
    const ocX = -(this.halfW - DIMS.outerCamFromOuterEdge * MM);
    const ocY = this.halfH - DIMS.outerCamFromTop * MM;
    const ocBoxGeo = this.trackGeo(new THREE.BoxGeometry(1.02, 1.02, 0.24));
    const ocBox = new THREE.Mesh(ocBoxGeo, this.mats.sensorHousingMat);
    ocBox.position.set(ocX, ocY, -0.06);
    const ocLensGeo = this.trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.09, 20));
    ocLensGeo.rotateX(Math.PI / 2);
    const ocLens = new THREE.Mesh(ocLensGeo, this.mats.cameraOpticCoat);
    ocLens.position.set(ocX, ocY, -0.19);
    outerCamGroup.add(ocBox, ocLens);

    this.tagPart(outerCamGroup, 'outer-front-camera');
    this.leftHalfGroup.add(outerCamGroup);
    this.registerExplodable(
      'outer-front-camera',
      outerCamGroup,
      new THREE.Vector3(-1.65, 0.85, -3.55),
      new THREE.Vector3(ocX, ocY, -0.2)
    );

    // Input/Output Board (#6) & Modular USB-C Connector (#7 in 127676_Internal_View_CG)
    const ioGroup = new THREE.Group();
    ioGroup.name = 'io-usbc-group';
    const ioPcbGeo = this.trackGeo(new THREE.BoxGeometry(5.6, 1.12, 0.12));
    const ioPcb = new THREE.Mesh(ioPcbGeo, this.mats.ioBoardMat);
    ioPcb.position.set(-4.05, -4.52, -0.05);
    const ioShieldGeo = this.trackGeo(new THREE.BoxGeometry(1.35, 0.74, 0.05));
    const ioShield = new THREE.Mesh(ioShieldGeo, this.mats.sensorHousingMat);
    ioShield.position.set(-5.1, -4.45, -0.13);
    const usbcBodyGeo = this.trackGeo(new THREE.BoxGeometry(1.08, 0.72, 0.24));
    const usbcBody = new THREE.Mesh(usbcBodyGeo, this.mats.hingeInternalSteel);
    usbcBody.position.set(usbcX, -5.22, -0.04);
    ioGroup.add(ioPcb, ioShield, usbcBody);

    this.tagPart(ioGroup, 'io-usbc');
    this.leftHalfGroup.add(ioGroup);
    this.registerExplodable(
      'io-usbc',
      ioGroup,
      new THREE.Vector3(-1.35, -0.85, -3.45),
      new THREE.Vector3(-4.1, -4.65, -0.15)
    );

    return screenMesh;
  }

  /**
   * Builds Right Half (Back Glass + Dual 48MP Cameras + A20 Pro Logic Board + L-Battery + Buttons):
   * Local X in [0, +halfW] (0 = hinge edge, +halfW = outer rounded edge).
   * Local Z: +halfT/2 = Inner Display side, -halfT/2 = Back Glass side!
   */
  private buildRightHalf(): THREE.Mesh {
    const xMin = 0;
    const xMax = this.halfW;
    const yMin = -this.halfH;
    const yMax = this.halfH;

    // --- 1. Mirror-Polished Grade 5 Titanium Frame + Physical Buttons ---
    const frameGroup = new THREE.Group();
    frameGroup.name = 'enclosure-right-group';

    const outerShape = createAsymmetricSquircleShape(
      xMin,
      xMax,
      yMin,
      yMax,
      this.rHinge,
      this.rOuter,
      20
    );
    const cavityInset = 0.24;
    const holePath = createAsymmetricSquircleShape(
      xMin + 0.18,
      xMax - cavityInset,
      yMin + cavityInset,
      yMax - cavityInset,
      Math.max(0.08, this.rHinge - 0.1),
      Math.max(0.2, this.rOuter - cavityInset),
      16
    );
    outerShape.holes.push(holePath);

    const railDepth = this.halfT - 0.14;
    const railGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        outerShape,
        {
          depth: railDepth,
          bevelEnabled: true,
          bevelSegments: 5,
          steps: 1,
          bevelSize: 0.068,
          bevelThickness: 0.07
        },
        xMin,
        xMax,
        yMin,
        yMax
      )
    );
    const railMesh = new THREE.Mesh(railGeo, this.mats.frameMetal);
    frameGroup.add(railMesh);

    // Internal CNC titanium mid-web (prevents light leak / seeing through body)
    const webShape = createAsymmetricSquircleShape(
      xMin + 0.08,
      xMax - 0.12,
      yMin + 0.12,
      yMax - 0.12,
      this.rHinge - 0.06,
      this.rOuter - 0.12,
      16
    );
    const webGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        webShape,
        { depth: 0.08, bevelEnabled: false },
        xMin,
        xMax,
        yMin,
        yMax
      )
    );
    const webMesh = new THREE.Mesh(webGeo, this.mats.titaniumBackingPlate);
    webMesh.position.z = 0.11;
    frameGroup.add(webMesh);

    // Top Edge: Volume Down & Volume Up Buttons (CAD Sheet 1 & cam_hero_right.webp!)
    const volShape = createCapsuleShape(0, 0, DIMS.volBtnLength * MM, DIMS.volBtnWidth * MM, 10);
    const volGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        volShape,
        { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 },
        -0.6,
        0.6,
        -0.15,
        0.15
      )
    );
    volGeo.rotateX(Math.PI / 2);
    for (const vMm of [DIMS.volDownFromHinge, DIMS.volUpFromHinge]) {
      const vx = (vMm - 1.8) * MM;
      const vBtn = new THREE.Mesh(volGeo, this.mats.buttonMetal);
      vBtn.position.set(vx, yMax + 0.075, 0);
      frameGroup.add(vBtn);
    }

    // Right Outer Edge: Side Button / Touch ID (clickable to sleep/wake screen!)
    const sideBtnShape = createCapsuleShape(0, 0, DIMS.sideBtnWidth * MM, DIMS.sideBtnLength * MM, 12);
    const sideBtnGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        sideBtnShape,
        { depth: 0.09, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 2 },
        -0.2,
        0.2,
        -0.8,
        0.8
      )
    );
    sideBtnGeo.rotateY(Math.PI / 2);
    const sideBtnY = yMax - DIMS.sideBtnFromTop * MM;
    const sideButtonMesh = new THREE.Mesh(sideBtnGeo, this.mats.buttonMetal);
    sideButtonMesh.position.set(xMax + 0.078, sideBtnY, 0);
    sideButtonMesh.name = 'side-button-touchid';
    sideButtonMesh.userData.partId = 'enclosure-right';
    sideButtonMesh.userData.isSideButton = true;
    frameGroup.add(sideButtonMesh);

    // Right Outer Edge: Camera Control capacitive sapphire strip (nearly flush 0.075 mm!)
    const camCtrlY = yMax - DIMS.camCtrlFromTop * MM;
    const ccBezelShape = createCapsuleShape(0, 0, DIMS.camCtrlWidth * MM + 0.04, DIMS.camCtrlLength * MM + 0.04, 12);
    const ccBezelGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(ccBezelShape, { depth: 0.04, bevelEnabled: false }, -0.2, 0.2, -0.9, 0.9)
    );
    ccBezelGeo.rotateY(Math.PI / 2);
    const ccBezel = new THREE.Mesh(ccBezelGeo, this.mats.portRecess);
    ccBezel.position.set(xMax + 0.05, camCtrlY, 0);

    const ccCapShape = createCapsuleShape(0, 0, DIMS.camCtrlWidth * MM - 0.02, DIMS.camCtrlLength * MM - 0.02, 12);
    const ccCapGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(ccCapShape, { depth: 0.04, bevelEnabled: false }, -0.2, 0.2, -0.9, 0.9)
    );
    ccCapGeo.rotateY(Math.PI / 2);
    const ccCap = new THREE.Mesh(ccCapGeo, this.mats.camControlSapphire);
    ccCap.position.set(xMax + 0.062, camCtrlY, 0);
    frameGroup.add(ccBezel, ccCap);

    // Bottom Edge: 4 holes left + 2 Pentalobe screws center + 4 holes right (CAD Sheet 1 & specs_connectors.jpg)
    const bHoleGeo = this.trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.08, 12));
    for (const hMm of [...DIMS.bottomLeftHoles, ...DIMS.bottomRightHoles]) {
      const hx = (hMm - 1.8) * MM;
      const hole = new THREE.Mesh(bHoleGeo, this.mats.portRecess);
      hole.position.set(hx, yMin - 0.04, 0);
      frameGroup.add(hole);
    }
    const screwGeo = this.trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 12));
    for (const sMm of [DIMS.screw1FromHinge, DIMS.screw2FromHinge]) {
      const sx = (sMm - 1.8) * MM;
      const screw = new THREE.Mesh(screwGeo, this.mats.screwMetal);
      screw.position.set(sx, yMin - 0.04, 0);
      frameGroup.add(screw);
    }

    // Antenna Bands (top x2, bottom x2, outer right edge x2)
    const antHGeo = this.trackGeo(new THREE.BoxGeometry(0.14, 0.07, this.halfT - 0.04));
    for (const ax of [2.15, 6.15]) {
      const aTop = new THREE.Mesh(antHGeo, this.mats.antennaBand);
      aTop.position.set(ax, yMax + 0.036, 0);
      const aBot = new THREE.Mesh(antHGeo, this.mats.antennaBand);
      aBot.position.set(ax, yMin - 0.036, 0);
      frameGroup.add(aTop, aBot);
    }
    const antVGeo = this.trackGeo(new THREE.BoxGeometry(0.07, 0.14, this.halfT - 0.04));
    for (const ay of [4.12, -4.12]) {
      const aSide = new THREE.Mesh(antVGeo, this.mats.antennaBand);
      aSide.position.set(xMax + 0.036, ay, 0);
      frameGroup.add(aSide);
    }

    this.tagPart(frameGroup, 'enclosure-right');
    this.rightHalfGroup.add(frameGroup);
    this.registerExplodable(
      'enclosure-right',
      frameGroup,
      new THREE.Vector3(1.35, 0, 0),
      new THREE.Vector3(7.8, 1.5, 0)
    );

    // --- 2. Matte Ceramic Shield Back Glass + Seamless Sculpted Camera Plateau + Apple Logo + Inner MagSafe ---
    const backGlassGroup = new THREE.Group();
    backGlassGroup.name = 'back-glass-group';

    const bgInset = 0.133;
    const bgShape = createAsymmetricSquircleShape(
      xMin + 0.12,
      xMax - bgInset,
      yMin + bgInset,
      yMax - bgInset,
      this.rHinge - 0.06,
      this.rOuter - bgInset,
      20
    );
    const bgGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        bgShape,
        { depth: 0.08, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 },
        xMin,
        xMax,
        yMin,
        yMax
      )
    );
    const bgMesh = new THREE.Mesh(bgGeo, this.mats.backGlass);
    bgMesh.position.z = -this.halfT * 0.5 + 0.02;
    backGlassGroup.add(bgMesh);

    // Sculpted Horizontal Capsule Camera Plateau (CAD Sheet 1 Detail D & cam_hero_right.webp!)
    // Looking at Back Glass from -Z: outer edge is +xMax (LEFT of back photo!), hinge is x=0 (RIGHT of back photo!)
    const pTopXOuter = xMax - DIMS.plateauFromOuterEdge * MM;
    const pTopXInner = pTopXOuter - DIMS.plateauLength * MM;
    const pCX = (pTopXOuter + pTopXInner) * 0.5;
    const pCY = yMax - (DIMS.plateauFromTop + DIMS.plateauHeight * 0.5) * MM;
    const plateauH = DIMS.plateauProtrusion * MM; // 0.364

    const plateauGeo = this.trackGeo(
      createSculptedPlateauGeometry(
        0,
        0,
        DIMS.plateauLength * MM,
        DIMS.plateauHeight * MM,
        0.24, // Smooth signature Apple curved glass skirt around plateau
        plateauH,
        72,
        10
      )
    );
    // Flip along Z so plateau protrudes outward toward -Z!
    plateauGeo.rotateY(Math.PI);
    const plateauMesh = new THREE.Mesh(plateauGeo, this.mats.cameraPlateau);
    plateauMesh.position.set(pCX, pCY, -this.halfT * 0.5 - 0.015);
    backGlassGroup.add(plateauMesh);

    // Rear Mic horizontal pill & True Tone Flash on right side of plateau (closer to hinge!)
    const flashX = xMax - DIMS.flashFromOuterEdge * MM;
    const flashY = yMax - DIMS.flashFromTop * MM;
    const micX = xMax - DIMS.rearMicFromOuterEdge * MM;
    const micY = yMax - DIMS.rearMicFromTop * MM;
    const plateauSurfaceZ = -this.halfT * 0.5 - 0.015 - plateauH;

    // True Tone Flash diffuser lens + delicate trim ring
    const flashRingGeo = this.trackGeo(new THREE.RingGeometry(0.16, 0.21, 24));
    flashRingGeo.rotateY(Math.PI);
    const flashRing = new THREE.Mesh(flashRingGeo, this.mats.cameraRing);
    flashRing.position.set(flashX, flashY, plateauSurfaceZ - 0.008);

    const flashLensGeo = this.trackGeo(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24));
    flashLensGeo.rotateX(Math.PI / 2);
    const flashLens = new THREE.Mesh(flashLensGeo, this.mats.flashDiffuser);
    flashLens.position.set(flashX, flashY, plateauSurfaceZ - 0.004);
    backGlassGroup.add(flashRing, flashLens);

    // Rear Noise-Cancelling Mic tiny horizontal pill grille
    const micShape = createCapsuleShape(0, 0, DIMS.rearMicWidth * MM, DIMS.rearMicHeight * MM, 10);
    const micGeo = this.trackGeo(new THREE.ShapeGeometry(micShape));
    micGeo.rotateY(Math.PI);
    const micMesh = new THREE.Mesh(micGeo, this.mats.micMesh);
    micMesh.position.set(micX, micY, plateauSurfaceZ - 0.008);
    backGlassGroup.add(micMesh);

    // Apple Logo centered on Back Glass (CAD Sheet 5 center: x = xMax - 4.13, y = yMax - 6.131)
    const logoShapes = createAppleLogoShape(1.58);
    const logoGeo = this.trackGeo(new THREE.ShapeGeometry(logoShapes, 18));
    logoGeo.rotateY(Math.PI); // Faces -Z cleanly with bite on right when viewing back!
    const logoMesh = new THREE.Mesh(logoGeo, this.mats.appleLogo);
    logoMesh.position.set(
      xMax - DIMS.magsafeCenterFromOuterEdge * MM,
      yMax - DIMS.magsafeCenterFromTop * MM,
      -this.halfT * 0.5 - 0.048
    );
    logoMesh.userData.noShadow = true;
    backGlassGroup.add(logoMesh);

    // Inner face of Back Glass: Ø61.50 mm MagSafe Wireless Charging Coil + Magnetic Alignment Ring (CAD Sheet 5!)
    const msX = xMax - DIMS.magsafeCenterFromOuterEdge * MM;
    const msY = yMax - DIMS.magsafeCenterFromTop * MM;
    const msR = DIMS.magsafeDiameter * 0.5 * MM;
    const coilGeo = this.trackGeo(new THREE.RingGeometry(msR * 0.58, msR * 0.88, 48));
    const coilMesh = new THREE.Mesh(coilGeo, this.mats.magsafeCoil);
    coilMesh.position.set(msX, msY, -this.halfT * 0.5 + 0.068);
    const magRingGeo = this.trackGeo(new THREE.RingGeometry(msR * 0.9, msR, 48));
    const magRing = new THREE.Mesh(magRingGeo, this.mats.magsafeMagnet);
    magRing.position.set(msX, msY, -this.halfT * 0.5 + 0.072);
    const alignBarGeo = this.trackGeo(new THREE.PlaneGeometry(0.28, 0.92));
    const alignBar = new THREE.Mesh(alignBarGeo, this.mats.magsafeMagnet);
    alignBar.position.set(msX, msY - msR - 0.65, -this.halfT * 0.5 + 0.072);
    backGlassGroup.add(coilMesh, magRing, alignBar);

    // Outer Camera Lens Bezels + Optical Depth Stacks (attached to rear camera module OR back glass?
    // Check 127676_EV_BG.png: the exterior titanium rings are bonded to back glass #1 while the dual-camera
    // sensor/barrel assembly #16 sits right inside! Keeping the outer machined bezel trim rings on back glass
    // AND full multi-layer optical barrels on rear-camera module lets BOTH closed beauty AND teardown look real!)
    const lens1X = xMax - DIMS.lens1FromOuterEdge * MM; // 48MP Ultra Wide (left when viewing back)
    const lens2X = xMax - DIMS.lens2FromOuterEdge * MM; // 48MP Fusion Main (middle)
    const lensY = yMax - DIMS.lensFromTop * MM;
    const ringOuterR = DIMS.lensRingDiameter * 0.5 * MM; // 0.81
    const ringProtrude = (DIMS.lensTotalProtrusion - DIMS.plateauProtrusion) * MM; // 0.208

    const buildExteriorLensRing = (lx: number) => {
      const g = new THREE.Group();
      // Machined polished titanium outer ring with beveled chamfer
      const ringWallGeo = this.trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(ringOuterR - 0.14, 0),
            new THREE.Vector2(ringOuterR, 0),
            new THREE.Vector2(ringOuterR, ringProtrude - 0.03),
            new THREE.Vector2(ringOuterR - 0.035, ringProtrude),
            new THREE.Vector2(ringOuterR - 0.125, ringProtrude),
            new THREE.Vector2(ringOuterR - 0.14, ringProtrude - 0.025),
            new THREE.Vector2(ringOuterR - 0.14, 0)
          ],
          44
        )
      );
      ringWallGeo.rotateX(-Math.PI / 2); // Lathe Y -> -Z outward
      const ringMesh = new THREE.Mesh(ringWallGeo, this.mats.cameraRing);
      g.add(ringMesh);

      // Flush sapphire cover glass disc seated inside top of titanium ring
      const sapphGeo = this.trackGeo(new THREE.CircleGeometry(ringOuterR - 0.12, 36));
      sapphGeo.rotateY(Math.PI);
      const sapph = new THREE.Mesh(sapphGeo, this.mats.cameraSapphireGlass);
      sapph.position.z = -ringProtrude + 0.015;
      sapph.userData.noShadow = true;
      g.add(sapph);

      g.position.set(lx, lensY, plateauSurfaceZ);
      return g;
    };

    backGlassGroup.add(buildExteriorLensRing(lens1X), buildExteriorLensRing(lens2X));

    this.tagPart(backGlassGroup, 'back-glass');
    this.rightHalfGroup.add(backGlassGroup);
    this.registerExplodable(
      'back-glass',
      backGlassGroup,
      new THREE.Vector3(1.85, 0, -6.8),
      new THREE.Vector3(4.1, -0.8, -0.45)
    );

    // --- 3. Internal Components inside Right Half (verified from 127676_Internal_View_BG.png!) ---

    // 48MP Dual Fusion Rear Camera Module (#1 in 127676_Internal_View_BG)
    const camModGroup = new THREE.Group();
    camModGroup.name = 'rear-camera-module';

    // Shared translucent/silver dual-lens retaining bracket matching 127676 photo
    const bracketShape = createCapsuleShape((lens1X + lens2X) * 0.5, lensY, 3.65, 1.88, 16);
    const bracketGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        bracketShape,
        { depth: 0.24, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 },
        lens2X - 1,
        lens1X + 1,
        lensY - 1,
        lensY + 1
      )
    );
    const bracketMesh = new THREE.Mesh(bracketGeo, this.mats.cameraBracketMat);
    bracketMesh.position.z = -0.1;
    camModGroup.add(bracketMesh);

    // Deep multi-layer optical barrels + stepped dark baffle rings + coated convex glass lenses!
    // Seated right inside the exterior titanium rings when assembled so looking into the lenses
    // reveals genuine optical depth, concentric stepped rings, and restrained antireflective tint!
    const buildOpticalBarrel = (lx: number, innerApertureR: number) => {
      const barrel = new THREE.Group();
      // Deep anodized black barrel housing seated cleanly right up inside the titanium ring
      const bodyGeo = this.trackGeo(new THREE.CylinderGeometry(ringOuterR - 0.135, ringOuterR - 0.125, 0.64, 36));
      bodyGeo.rotateX(Math.PI / 2);
      const body = new THREE.Mesh(bodyGeo, this.mats.cameraWellDark);
      body.position.z = -0.32;
      barrel.add(body);

      // Stepped inner baffle ring for realistic lens depth
      const baffleGeo = this.trackGeo(new THREE.RingGeometry(innerApertureR + 0.045, ringOuterR - 0.145, 32));
      baffleGeo.rotateY(Math.PI);
      const baffle = new THREE.Mesh(baffleGeo, this.mats.cameraWellDark);
      baffle.position.z = -0.625;
      barrel.add(baffle);

      // Subtle metallic micro-ring around optical aperture
      const apRingGeo = this.trackGeo(new THREE.RingGeometry(innerApertureR, innerApertureR + 0.042, 32));
      apRingGeo.rotateY(Math.PI);
      const apRing = new THREE.Mesh(apRingGeo, this.mats.hingeInternalSteel);
      apRing.position.z = -0.632;
      barrel.add(apRing);

      // Convex AR-coated primary optical element
      const domeGeo = this.trackGeo(
        new THREE.SphereGeometry(innerApertureR * 1.32, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.36)
      );
      domeGeo.rotateX(-Math.PI / 2);
      const dome = new THREE.Mesh(domeGeo, this.mats.cameraOpticCoat);
      dome.position.z = -0.535;
      barrel.add(dome);

      barrel.position.set(lx, lensY, -0.18);
      return barrel;
    };

    // Ultra Wide (outer, slightly smaller inner aperture) & Main ƒ/1.6 (middle, larger bright aperture)
    camModGroup.add(buildOpticalBarrel(lens1X, 0.25), buildOpticalBarrel(lens2X, 0.31));

    this.tagPart(camModGroup, 'rear-camera');
    this.rightHalfGroup.add(camModGroup);
    this.registerExplodable(
      'rear-camera',
      camModGroup,
      new THREE.Vector3(1.55, 0.95, -3.55),
      new THREE.Vector3((lens1X + lens2X) * 0.5, lensY, -0.55)
    );

    // Under-Display FaceTime Camera (#2 in 127676_Internal_View_BG)
    const udcGroup = new THREE.Group();
    udcGroup.name = 'under-display-camera-group';
    const udcX = DIMS.innerCamFromCenterX * MM; // +2.558
    const udcY = yMax - DIMS.innerCamFromTop * MM; // +4.835
    const udcBoxGeo = this.trackGeo(new THREE.BoxGeometry(0.95, 0.95, 0.22));
    const udcBox = new THREE.Mesh(udcBoxGeo, this.mats.sensorHousingMat);
    udcBox.position.set(udcX, udcY, -0.05);
    const udcLensGeo = this.trackGeo(new THREE.CylinderGeometry(0.21, 0.23, 0.08, 18));
    udcLensGeo.rotateX(Math.PI / 2);
    const udcLens = new THREE.Mesh(udcLensGeo, this.mats.cameraOpticCoat);
    udcLens.position.set(udcX, udcY, 0.08);
    udcGroup.add(udcBox, udcLens);

    this.tagPart(udcGroup, 'under-display-camera');
    this.rightHalfGroup.add(udcGroup);
    this.registerExplodable(
      'under-display-camera',
      udcGroup,
      new THREE.Vector3(0.95, 1.05, 2.2),
      new THREE.Vector3(udcX, udcY, 0.1)
    );

    // A20 Pro Single-Layer Logic Board + Copper VC Vapor Chamber (#3 in 127676_Internal_View_BG)
    const lbGroup = new THREE.Group();
    lbGroup.name = 'logic-board-group';
    // Stepped vertical single-layer PCB silhouette right beside the hinge!
    const lbShape = new THREE.Shape();
    lbShape.moveTo(0.68, 4.35);
    lbShape.lineTo(2.45, 4.35);
    lbShape.lineTo(2.45, 3.05);
    lbShape.lineTo(3.58, 3.05);
    lbShape.lineTo(3.58, -0.92);
    lbShape.lineTo(1.22, -0.92);
    lbShape.lineTo(1.22, 0.42);
    lbShape.lineTo(0.68, 0.42);
    lbShape.closePath();

    const lbGeo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        lbShape,
        { depth: 0.14, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 },
        0.68,
        3.58,
        -0.92,
        4.35,
        true
      )
    );
    const lbMesh = new THREE.Mesh(lbGeo, this.mats.logicBoardMat);
    lbMesh.position.z = -0.07;

    // Custom Copper VC Vapor Chamber thermal spreader coupled to A20 Pro
    const vcGeo = this.trackGeo(new THREE.BoxGeometry(2.05, 3.35, 0.055));
    const vcMesh = new THREE.Mesh(vcGeo, this.mats.vaporChamberCopper);
    vcMesh.position.set(2.35, 1.2, 0.035);
    lbGroup.add(lbMesh, vcMesh);

    this.tagPart(lbGroup, 'logic-board');
    this.rightHalfGroup.add(lbGroup);
    this.registerExplodable(
      'logic-board',
      lbGroup,
      new THREE.Vector3(1.15, 0.25, -2.05),
      new THREE.Vector3(2.2, 1.75, -0.15)
    );

    // Battery 1: Distinctive L-Shaped Steel-Cased Cell (#8 in 127676_Internal_View_BG, ~1921 mAh / 7.5 Wh)
    const bat1Group = new THREE.Group();
    bat1Group.name = 'battery-1-group';
    const bat1Shape = new THREE.Shape();
    // L-shape wrapping under cameras on outer side (+X) and under logic board toward hinge (+1.15..+7.45)
    bat1Shape.moveTo(3.82, 2.85);
    bat1Shape.lineTo(7.46, 2.85);
    bat1Shape.lineTo(7.46, -4.05);
    bat1Shape.lineTo(1.18, -4.05);
    bat1Shape.lineTo(1.18, -1.16);
    bat1Shape.lineTo(3.82, -1.16);
    bat1Shape.closePath();

    const bat1Geo = this.trackGeo(
      createPlanarUVExtrudeGeometry(
        bat1Shape,
        { depth: 0.24, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 },
        1.18,
        7.46,
        -4.05,
        2.85,
        true
      )
    );
    const bat1Mesh = new THREE.Mesh(bat1Geo, this.mats.battery1Steel);
    bat1Mesh.position.z = -0.05;
    bat1Group.add(bat1Mesh);

    this.tagPart(bat1Group, 'battery-1');
    this.rightHalfGroup.add(bat1Group);
    this.registerExplodable(
      'battery-1',
      bat1Group,
      new THREE.Vector3(1.65, -0.25, -3.15),
      new THREE.Vector3(5.3, -1.4, -0.15)
    );

    // Taptic Engine (#9 in 127676_Internal_View_BG — horizontal bar at bottom-near-hinge!)
    const tapGroup = new THREE.Group();
    tapGroup.name = 'taptic-engine-group';
    const tapGeo = this.trackGeo(new THREE.BoxGeometry(2.65, 0.84, 0.22));
    const tapMesh = new THREE.Mesh(tapGeo, this.mats.tapticBody);
    tapMesh.position.set(2.55, -4.72, -0.06);
    const tapCapGeo = this.trackGeo(new THREE.BoxGeometry(2.35, 0.56, 0.03));
    const tapCap = new THREE.Mesh(tapCapGeo, this.mats.hingeInternalSteel);
    tapCap.position.set(2.55, -4.72, -0.18);
    tapGroup.add(tapMesh, tapCap);

    this.tagPart(tapGroup, 'taptic-engine');
    this.rightHalfGroup.add(tapGroup);
    this.registerExplodable(
      'taptic-engine',
      tapGroup,
      new THREE.Vector3(1.15, -1.05, -2.35),
      new THREE.Vector3(2.55, -4.72, -0.15)
    );

    // Bottom Speaker (#11) & Main Mic (#10 in 127676_Internal_View_BG)
    const botSpkGroup = new THREE.Group();
    botSpkGroup.name = 'bottom-speaker-group';
    const bSpkGeo = this.trackGeo(new THREE.BoxGeometry(2.85, 1.05, 0.22));
    const bSpk = new THREE.Mesh(bSpkGeo, this.mats.speakerPlastic);
    bSpk.position.set(5.68, -4.82, -0.06);
    const mMicGeo = this.trackGeo(new THREE.BoxGeometry(0.65, 0.36, 0.16));
    const mMic = new THREE.Mesh(mMicGeo, this.mats.sensorHousingMat);
    mMic.position.set(2.45, -5.36, -0.06);
    botSpkGroup.add(bSpk, mMic);

    this.tagPart(botSpkGroup, 'speakers');
    this.rightHalfGroup.add(botSpkGroup);
    this.registerExplodable(
      'speakers',
      botSpkGroup,
      new THREE.Vector3(1.65, -0.95, -1.75),
      new THREE.Vector3(5.68, -4.82, -0.15)
    );

    return sideButtonMesh;
  }

  /**
   * Computes exact deterministic transforms for EVERY component from
   * (foldAngleDeg in [0, 180], explodeProgress in [0, 1]).
   * Never accumulates deltas — returning to explode=0 ALWAYS restores exact base transforms!
   */
  applyPose(foldAngleDeg: number, explodeProgress: number): void {
    const foldChanged =
      Number.isNaN(this.lastAppliedFold) || Math.abs(foldAngleDeg - this.lastAppliedFold) > 1e-4;
    const explodeChanged =
      Number.isNaN(this.lastAppliedExplode) ||
      Math.abs(explodeProgress - this.lastAppliedExplode) > 1e-5;

    if (!foldChanged && !explodeChanged) {
      return;
    }

    const ex = Math.max(0, Math.min(1, explodeProgress));

    if (foldChanged) {
      const kin = computeHingeKinematics(foldAngleDeg);
      const alpha = kin.halfAngleRad; // 0 (flat) -> PI/2 (closed)

      // 1. Fold both halves around the dual-axis hinge kinematics
      this.leftHalfGroup.position.set(-kin.pivotHalfGap, 0, 0);
      this.leftHalfGroup.rotation.set(0, +alpha, 0);

      this.rightHalfGroup.position.set(+kin.pivotHalfGap, 0, 0);
      this.rightHalfGroup.rotation.set(0, -alpha, 0);

      // 2. Position retracting bead-blasted titanium hinge cover spine
      // Scale X gently from narrow seam-fit (0.72 flat) to full closed frame-hugging width (1.0 closed)
      this.hingeGroup.position.set(0, 0, kin.spineZ);
      const spineWidthScale = 0.72 + 0.28 * (0.5 - 0.5 * Math.cos(kin.tClose * Math.PI));
      this.spineCoverMesh.scale.x = spineWidthScale;

      for (const lp of this.hingeLinkPlates) {
        lp.mesh.rotation.y = -lp.side * alpha * 0.92;
      }

      const bridgeScaleX = Math.max(0.28, Math.cos(alpha * 0.85));
      for (const rb of this.interposerBridgeMeshes) {
        rb.scale.x = bridgeScaleX;
      }

      // 3. Deform continuous 7.6" flexible inner display sheet ONLY when fold angle changes
      this.flexibleScreen.updateFold(foldAngleDeg);

      // 4. Smoothly yaw & recenter hingeRoot so centroid stays pinned at world origin (0,0,0)
      const rootYaw = alpha;
      this.hingeRoot.rotation.set(0, rootYaw, 0);
      const localCenterZ = this.halfW * 0.5 * Math.sin(alpha);
      const worldCX = localCenterZ * Math.sin(rootYaw);
      const worldCZ = localCenterZ * Math.cos(rootYaw);
      this.hingeRoot.position.set(-worldCX, 0, -worldCZ);

      this.lastAppliedFold = foldAngleDeg;
    }

    // Internal hinge linkage & interposer flex cables live strictly inside the closed enclosure;
    // only render them once exploded (> 1%) so ZERO internal metal/gold tabs ever clip exterior glass!
    this.hingeInternalGroup.visible = ex > 0.01;

    if (explodeChanged) {
      // 5. Apply deterministic explode displacement from immutable basePos/baseRot/baseScale
      for (const entry of this.explodables) {
        entry.object.position.copy(entry.basePos).addScaledVector(entry.explodeOffset, ex);
        entry.object.rotation.copy(entry.baseRot);
        if (entry.explodeRotOffset && ex > 0) {
          entry.object.rotation.x += entry.explodeRotOffset.x * ex;
          entry.object.rotation.y += entry.explodeRotOffset.y * ex;
          entry.object.rotation.z += entry.explodeRotOffset.z * ex;
        }
        entry.object.scale.copy(entry.baseScale);
      }
      this.lastAppliedExplode = explodeProgress;
    }
  }

  getPartObjects(partId: string): THREE.Object3D[] {
    return this.partGroups.get(partId) ?? [];
  }

  getLabelAnchorWorldPosition(partId: string, out = new THREE.Vector3()): THREE.Vector3 | null {
    const anchor = this.labelAnchors.get(partId);
    if (!anchor) return null;
    anchor.getWorldPosition(out);
    return out;
  }

  /**
   * Diagnostic verification helper (used during stress-test verification to prove zero drift
   * after 20+ fold/explode cycles).
   */
  getAssemblyDriftError(): number {
    let maxErr = 0;
    for (const entry of this.explodables) {
      maxErr = Math.max(maxErr, entry.object.position.distanceTo(entry.basePos));
      maxErr = Math.max(
        maxErr,
        Math.abs(entry.object.rotation.x - entry.baseRot.x),
        Math.abs(entry.object.rotation.y - entry.baseRot.y),
        Math.abs(entry.object.rotation.z - entry.baseRot.z)
      );
      maxErr = Math.max(maxErr, entry.object.scale.distanceTo(entry.baseScale));
    }
    return maxErr;
  }

  dispose(): void {
    this.flexibleScreen.dispose();
    this.geometries.forEach((g) => g.dispose());
  }
}
