import * as THREE from 'three';
import { ExplodeRegistry, MaterialPalette } from '../types/architecture';
import { CARDINAL_ANGLES, DIMENSIONS } from './dimensions';

/**
 * Builds a single Sumeru pedestal (须弥座) circular marble terrace tier using LatheGeometry.
 */
function createSumeruTierGeometry(radius: number, height: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    // Bottom plinth seated flush on ground / lower tier
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(radius + 0.34, 0),
    new THREE.Vector2(radius + 0.34, height * 0.14),
    // Lower molding step-in (下枭)
    new THREE.Vector2(radius + 0.14, height * 0.22),
    // Recessed Sumeru waist (束腰)
    new THREE.Vector2(radius - 0.12, height * 0.28),
    new THREE.Vector2(radius - 0.12, height * 0.68),
    // Projecting upper lotus molding (上枭)
    new THREE.Vector2(radius + 0.14, height * 0.77),
    // Top marble cornice band (上枋)
    new THREE.Vector2(radius + 0.22, height * 0.85),
    new THREE.Vector2(radius + 0.22, height * 0.96),
    new THREE.Vector2(radius + 0.04, height),
    // Top flat walkable marble deck
    new THREE.Vector2(0.01, height),
  ];

  // Forward order: bottom cap (dr > 0 => -Y downward), side walls (dy > 0 => +R outward),
  // top walkable deck (dr < 0 => +Y upward) — completely solid even when viewed from below during explode!
  const geom = new THREE.LatheGeometry(pts, 96);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds carved marble water-spouting dragon head (螭首) geometry.
 */
function createDragonSpoutGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.09);
  shape.lineTo(0.46, -0.07);
  shape.quadraticCurveTo(0.58, -0.04, 0.62, 0.04);
  shape.quadraticCurveTo(0.54, 0.14, 0.42, 0.11);
  shape.lineTo(0.24, 0.13);
  shape.lineTo(0, 0.11);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  extrude.translate(0, 0, -0.09);
  return extrude;
}

/**
 * Builds one cardinal stair flight bridging a terrace tier (including optional central Danbi dragon ramp).
 * Oriented along +Z radially outward from rTop to rBot.
 */
function createStairFlightGroup(
  rTop: number,
  yBottom: number,
  height: number,
  width: number,
  isSouthMain: boolean,
  palette: MaterialPalette
): THREE.Group {
  const group = new THREE.Group();
  const run = DIMENSIONS.terrace.stairRun;
  const steps = DIMENSIONS.terrace.stepsPerTier;
  const stepRise = height / steps;
  const stepDepth = run / steps;

  const cheekWidth = 0.34;
  const innerWidth = width - cheekWidth * 2;
  const rampWidth = isSouthMain ? 2.15 : 0;
  const sideFlightWidth = isSouthMain ? (innerWidth - rampWidth) * 0.5 : innerWidth;

  // Solid marble stepped carriage & treads
  for (let s = 0; s < steps; s++) {
    const stepH = height - s * stepRise;
    const zPos = rTop + s * stepDepth + stepDepth * 0.5;
    const yPos = yBottom + stepH * 0.5;

    if (isSouthMain) {
      for (const side of [-1, 1]) {
        const xOffset = side * (rampWidth * 0.5 + sideFlightWidth * 0.5);
        const stepMesh = new THREE.Mesh(
          new THREE.BoxGeometry(sideFlightWidth + 0.04, stepH, stepDepth + 0.03),
          palette.marble
        );
        stepMesh.position.set(xOffset, yPos, zPos);
        stepMesh.castShadow = true;
        stepMesh.receiveShadow = true;
        group.add(stepMesh);
      }
    } else {
      const stepMesh = new THREE.Mesh(
        new THREE.BoxGeometry(sideFlightWidth + 0.04, stepH, stepDepth + 0.03),
        palette.marble
      );
      stepMesh.position.set(0, yPos, zPos);
      stepMesh.castShadow = true;
      stepMesh.receiveShadow = true;
      group.add(stepMesh);
    }
  }

  // Imperial Carved Dragon-Phoenix Ramp (丹陛石 / 御路石) on South Grand Stairway
  if (isSouthMain) {
    const slopeLen = Math.hypot(run, height);
    const slopeAngle = Math.atan2(height, run);

    // Solid supporting wedge beneath the carved slab
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(0, 0);
    wedgeShape.lineTo(run, 0);
    wedgeShape.lineTo(0, height);
    wedgeShape.closePath();

    const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
      depth: rampWidth,
      bevelEnabled: false,
    });
    // Map X->Z, Y->Y, Z->X so it runs radially outward along +Z
    wedgeGeo.rotateY(-Math.PI * 0.5);
    wedgeGeo.translate(rampWidth * 0.5, yBottom, rTop);
    const wedgeMesh = new THREE.Mesh(wedgeGeo, palette.marble);
    wedgeMesh.castShadow = true;
    wedgeMesh.receiveShadow = true;
    group.add(wedgeMesh);

    // Carved imperial Danbi marble slab sitting flush on the sloped ramp face
    const slabGeo = new THREE.BoxGeometry(rampWidth - 0.08, 0.14, slopeLen + 0.06);
    const slabMesh = new THREE.Mesh(slabGeo, palette.marbleRamp);
    slabMesh.position.set(0, yBottom + height * 0.5 + 0.04, rTop + run * 0.5);
    slabMesh.rotation.x = slopeAngle;
    slabMesh.castShadow = true;
    slabMesh.receiveShadow = true;
    group.add(slabMesh);

    // Raised marble frame rails bordering the dragon ramp
    for (const side of [-1, 1]) {
      const border = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.22, slopeLen + 0.08),
        palette.marble
      );
      border.position.set(side * (rampWidth * 0.5 - 0.02), yBottom + height * 0.5 + 0.07, rTop + run * 0.5);
      border.rotation.x = slopeAngle;
      border.castShadow = true;
      border.receiveShadow = true;
      group.add(border);
    }
  }

  // Sloping Marble Cheek Walls & Side Balustrades (斜栏板与望柱)
  const slopeLen = Math.hypot(run + 0.25, height);
  const slopeAngle = Math.atan2(height, run + 0.25);

  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(-0.15, 0);
  cheekShape.lineTo(run + 0.35, 0);
  cheekShape.lineTo(run + 0.35, 0.62);
  cheekShape.lineTo(-0.15, height + 0.62);
  cheekShape.closePath();

  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
    depth: cheekWidth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  cheekGeo.rotateY(-Math.PI * 0.5);

  const postGeo = new THREE.CylinderGeometry(0.15, 0.17, 1.08, 12);
  const finialGeo = new THREE.SphereGeometry(0.17, 12, 10);

  for (const side of [-1, 1]) {
    const xPos = side * (width * 0.5 - cheekWidth * 0.5);

    const cheek = new THREE.Mesh(cheekGeo, palette.marble);
    cheek.position.set(xPos + cheekWidth * 0.5, yBottom, rTop);
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    group.add(cheek);

    // Sloping marble handrail cap (斜寻杖)
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(cheekWidth + 0.06, 0.14, slopeLen + 0.35),
      palette.marble
    );
    rail.position.set(xPos, yBottom + height * 0.5 + 0.66, rTop + run * 0.5 + 0.08);
    rail.rotation.x = slopeAngle;
    rail.castShadow = true;
    rail.receiveShadow = true;
    group.add(rail);

    // Bottom terminal Wangzhu post at foot of stair flight
    const botPost = new THREE.Mesh(postGeo, palette.marble);
    botPost.position.set(xPos, yBottom + 0.54, rTop + run + 0.34);
    botPost.castShadow = true;
    botPost.receiveShadow = true;
    group.add(botPost);

    const botFinial = new THREE.Mesh(finialGeo, palette.marble);
    botFinial.position.set(xPos, yBottom + 1.14, rTop + run + 0.34);
    botFinial.scale.set(1, 1.25, 1);
    botFinial.castShadow = true;
    group.add(botFinial);
  }

  return group;
}

/**
 * Checks whether an azimuth angle overlaps one of the 4 cardinal staircase openings.
 */
export function isInsideStairOpening(angle: number, radius: number, extraMargin = 0.25): boolean {
  const norm = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  for (let i = 0; i < CARDINAL_ANGLES.length; i++) {
    const cAngle = CARDINAL_ANGLES[i];
    const stairW = i === 0 ? DIMENSIONS.terrace.southStairWidth : DIMENSIONS.terrace.cardinalStairWidth;
    const halfSpan = Math.atan2(stairW * 0.5 + extraMargin, radius);
    let diff = Math.abs(norm - cAngle);
    if (diff > Math.PI) {
      diff = Math.PI * 2 - diff;
    }
    if (diff < halfSpan) {
      return true;
    }
  }
  return false;
}

/**
 * Constructs the 3-tier circular Hanbaiyu marble terrace (祈谷坛), dragon-head drainage spouts,
 * and 4 cardinal ceremonial staircases (with South imperial dragon ramp).
 */
export function buildTerrace(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'TerraceSystem';

  const spoutGeo = createDragonSpoutGeometry();
  const dummy = new THREE.Object3D();

  DIMENSIONS.terrace.tiers.forEach((tier, idx) => {
    const tierGroup = new THREE.Group();
    tierGroup.name = `TerraceTier_${idx}`;

    // Main circular Sumeru marble drum
    const drumGeo = createSumeruTierGeometry(tier.radius, tier.height);
    const drumMesh = new THREE.Mesh(drumGeo, palette.marble);
    drumMesh.position.y = tier.yBottom;
    drumMesh.castShadow = true;
    drumMesh.receiveShadow = true;
    tierGroup.add(drumMesh);

    // Subtle carved decorative molding ring around waist
    const waistRing = new THREE.Mesh(
      new THREE.TorusGeometry(tier.radius - 0.1, 0.045, 8, 96),
      palette.marble
    );
    waistRing.rotation.x = Math.PI * 0.5;
    waistRing.position.y = tier.yBottom + tier.height * 0.48;
    waistRing.receiveShadow = true;
    tierGroup.add(waistRing);

    // Instanced carved marble dragon-head water spouts (螭首)
    const spoutAngles: number[] = [];
    for (let k = 0; k < tier.spoutCount; k++) {
      const a = (k / tier.spoutCount) * Math.PI * 2;
      if (!isInsideStairOpening(a, tier.radius, 0.55)) {
        spoutAngles.push(a);
      }
    }

    const spoutInst = new THREE.InstancedMesh(spoutGeo, palette.marble, spoutAngles.length);
    spoutInst.castShadow = true;
    spoutInst.receiveShadow = true;

    spoutAngles.forEach((a, sIdx) => {
      // Position at angle `a` where a=0 is +Z (South): x = R*sin(a), z = R*cos(a)
      const r = tier.radius + 0.14;
      dummy.position.set(Math.sin(a) * r, tier.yBottom + tier.height * 0.88, Math.cos(a) * r);
      // Spout geometry extends along +X, so rotateY so +X points radially outward (sin a, 0, cos a)
      dummy.rotation.set(0, a - Math.PI * 0.5, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      spoutInst.setMatrixAt(sIdx, dummy.matrix);
    });
    spoutInst.instanceMatrix.needsUpdate = true;
    tierGroup.add(spoutInst);

    root.add(tierGroup);

    // Register terrace tier vertical separation (staggered late during explode, early during reassemble)
    explode.addObject({
      id: `terrace-tier-${idx}`,
      object: tierGroup,
      offset: new THREE.Vector3(0, tier.explodeY, 0),
      start: 0.48 - idx * 0.04,
      end: 0.96 - idx * 0.03,
    });

    // 4 Cardinal Staircases for this tier
    CARDINAL_ANGLES.forEach((cAngle, cIdx) => {
      const isSouth = cIdx === 0;
      const stairWidth = isSouth
        ? DIMENSIONS.terrace.southStairWidth
        : DIMENSIONS.terrace.cardinalStairWidth;

      const flight = createStairFlightGroup(
        tier.radius - 0.08,
        tier.yBottom,
        tier.height,
        stairWidth,
        isSouth,
        palette
      );
      flight.rotation.y = cAngle;
      flight.name = `StairFlight_T${idx}_D${cIdx}`;
      root.add(flight);

      // Radially glide staircases outward + vertically track their tier
      const radialPush = 3.2 + (2 - idx) * 0.5;
      explode.addObject({
        id: `stair-t${idx}-d${cIdx}`,
        object: flight,
        offset: new THREE.Vector3(
          Math.sin(cAngle) * radialPush,
          tier.explodeY,
          Math.cos(cAngle) * radialPush
        ),
        start: 0.42 - idx * 0.03,
        end: 0.94 - idx * 0.02,
      });
    });
  });

  return root;
}
