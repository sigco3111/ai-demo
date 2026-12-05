import * as THREE from 'three';
import { ExplodeRegistry, MaterialPalette } from '../types/architecture';
import { DIMENSIONS } from './dimensions';

/**
 * Helper to create a polychrome painted cylindrical architrave band (和玺彩绘额枋)
 * bounded top and bottom by delicate golden molding rings.
 */
function createPolychromeArchitraveGroup(
  radius: number,
  yBottom: number,
  yTop: number,
  palette: MaterialPalette
): THREE.Group {
  const group = new THREE.Group();
  const height = yTop - yBottom;
  const midY = (yBottom + yTop) * 0.5;

  // Main painted cylinder band (open-ended with subtle inner backing for clean explode views)
  const outerBand = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 64, 1, true),
    palette.polychromeFrieze
  );
  outerBand.position.y = midY;
  outerBand.castShadow = true;
  outerBand.receiveShadow = true;
  group.add(outerBand);

  // Solid structural timber ring thickness
  const ringWall = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.02, radius - 0.02, height - 0.02, 64, 1, false),
    palette.darkWood
  );
  ringWall.position.y = midY;
  // Slightly inset so only top/bottom caps and interior are dark wood, never z-fighting outer frieze
  ringWall.scale.set(0.988, 1, 0.988);
  group.add(ringWall);

  // Upper & lower gilded molding beads (贴金箍头线)
  for (const yPos of [yBottom + 0.04, yTop - 0.04]) {
    const bead = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.03, 0.045, 8, 72),
      palette.goldLeaf
    );
    bead.rotation.x = Math.PI * 0.5;
    bead.position.y = yPos;
    group.add(bead);
  }

  // Flat wooden support board above architrave (平板枋) supporting the Dougong
  const capPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.12, radius + 0.08, 0.14, 64),
    palette.dougongGreen
  );
  capPlate.position.y = yTop + 0.02;
  capPlate.castShadow = true;
  capPlate.receiveShadow = true;
  group.add(capPlate);

  return group;
}

/**
 * Helper to create a circular upper drum wall (中层/上层承重殿身)
 * with crimson lacquered finish, vertical red timber ribs, and golden clerestory accents.
 */
function createUpperDrumGroup(
  radius: number,
  yBottom: number,
  yTop: number,
  bayCount: number,
  palette: MaterialPalette
): THREE.Group {
  const group = new THREE.Group();
  const height = yTop - yBottom;
  const midY = (yBottom + yTop) * 0.5;

  // Main crimson circular wall
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 60),
    palette.vermilionWall
  );
  drum.position.y = midY;
  drum.castShadow = true;
  drum.receiveShadow = true;
  group.add(drum);

  // Horizontal gilded stringcourse bands
  for (const frac of [0.22, 0.86]) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.035, 0.04, 8, 64),
      palette.goldLeaf
    );
    band.rotation.x = Math.PI * 0.5;
    band.position.y = yBottom + height * frac;
    group.add(band);
  }

  // Recessed golden-framed decorative clerestory panels + vertical engaged pilasters around drum
  const panelW = (2 * Math.PI * radius) / bayCount * 0.62;
  const panelH = height * 0.52;
  const pilasterGeo = new THREE.CylinderGeometry(0.11, 0.12, height * 0.94, 10);
  const frameGeo = new THREE.BoxGeometry(panelW + 0.12, panelH + 0.12, 0.08);
  const latticeGeo = new THREE.BoxGeometry(panelW, panelH, 0.09);

  for (let i = 0; i < bayCount; i++) {
    const pilasterAngle = (i / bayCount) * Math.PI * 2 + Math.PI / bayCount;
    const pilaster = new THREE.Mesh(pilasterGeo, palette.vermilionWood);
    pilaster.position.set(
      Math.sin(pilasterAngle) * (radius + 0.05),
      midY,
      Math.cos(pilasterAngle) * (radius + 0.05)
    );
    pilaster.castShadow = true;
    group.add(pilaster);

    const bayAngle = (i / bayCount) * Math.PI * 2;
    const bayR = radius + 0.03;

    const frame = new THREE.Mesh(frameGeo, palette.goldLeaf);
    frame.position.set(Math.sin(bayAngle) * bayR, midY + height * 0.04, Math.cos(bayAngle) * bayR);
    frame.rotation.y = bayAngle;
    group.add(frame);

    const panel = new THREE.Mesh(latticeGeo, palette.latticeWindow);
    panel.position.set(
      Math.sin(bayAngle) * (bayR + 0.015),
      midY + height * 0.04,
      Math.cos(bayAngle) * (bayR + 0.015)
    );
    panel.rotation.y = bayAngle;
    group.add(panel);
  }

  return group;
}

/**
 * Constructs the circular hall walls (下层槛墙、中层殿身、上层殿身),
 * three rings of blue-green-gold Hexi polychrome architraves (和玺彩画额枋),
 * and the iconic South-facing vertical "祈年殿" imperial plaque.
 */
export function buildHallBody(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'HallBodySystem';

  const { hall } = DIMENSIONS;

  // 1. Lower Hall 8 Intercardinal Wall Bays (下层红墙槛墙) — glide radially outward on explode!
  const baySpan = (Math.PI * 2) / 12;
  const wallChord = 2 * hall.lowerWallRadius * Math.sin(baySpan * 0.5) - hall.eaveColumnShaftR * 1.95;
  const dadoHeight = 1.78;
  const sillHeight = 0.24;

  const sillGeo = new THREE.BoxGeometry(wallChord + 0.06, sillHeight, 0.44);
  const dadoGeo = new THREE.BoxGeometry(wallChord, dadoHeight - sillHeight, 0.36);
  const goldTrimGeo = new THREE.BoxGeometry(wallChord + 0.04, 0.08, 0.4);
  const lintelGeo = new THREE.BoxGeometry(wallChord + 0.14, 0.26, 0.38);

  for (let bay = 0; bay < 12; bay++) {
    // Skip the 4 cardinal doorway bays (0, 3, 6, 9 => 0°, 90°, 180°, 270°)
    if (bay % 3 === 0) continue;

    const angle = bay * baySpan;
    const bayR = hall.lowerWallRadius * Math.cos(baySpan * 0.5);

    const wallBay = new THREE.Group();
    wallBay.name = `LowerWallBay_${bay}`;
    wallBay.position.set(Math.sin(angle) * bayR, hall.floorY, Math.cos(angle) * bayR);
    wallBay.rotation.y = angle;

    // White marble lower wall base sill (须弥墙基)
    const sill = new THREE.Mesh(sillGeo, palette.marble);
    sill.position.y = sillHeight * 0.5;
    sill.castShadow = true;
    sill.receiveShadow = true;
    wallBay.add(sill);

    // Vermilion red wainscot wall (槛墙)
    const dado = new THREE.Mesh(dadoGeo, palette.vermilionWall);
    dado.position.y = sillHeight + (dadoHeight - sillHeight) * 0.5;
    dado.castShadow = true;
    dado.receiveShadow = true;
    wallBay.add(dado);

    // Gilded window sill cap molding
    const goldTrim = new THREE.Mesh(goldTrimGeo, palette.goldLeaf);
    goldTrim.position.y = dadoHeight + 0.03;
    wallBay.add(goldTrim);

    // Upper red transom lintel beneath architrave
    const lintel = new THREE.Mesh(lintelGeo, palette.vermilionWood);
    lintel.position.y = hall.lowerWallTopY - hall.floorY - 0.12;
    lintel.castShadow = true;
    wallBay.add(lintel);

    root.add(wallBay);

    explode.addObject({
      id: `lower-wall-bay-${bay}`,
      object: wallBay,
      offset: new THREE.Vector3(Math.sin(angle) * 3.1, 5.1, Math.cos(angle) * 3.1),
      start: 0.32,
      end: 0.86,
    });
  }

  // 2. Lower Polychrome Architrave (下层和玺彩绘额枋)
  const lowerArchitrave = createPolychromeArchitraveGroup(
    hall.lowerWallRadius + 0.08,
    hall.lowerArchitraveBottomY,
    hall.lowerArchitraveTopY,
    palette
  );
  lowerArchitrave.name = 'LowerPolychromeArchitrave';
  root.add(lowerArchitrave);
  explode.addObject({
    id: 'lower-architrave',
    object: lowerArchitrave,
    offset: new THREE.Vector3(0, 5.85, 0),
    start: 0.25,
    end: 0.8,
  });

  // 3. Middle Drum Wall + Middle Polychrome Architrave (中层殿身与彩绘)
  const midTierGroup = new THREE.Group();
  midTierGroup.name = 'MiddleHallTier';

  const midDrum = createUpperDrumGroup(
    hall.midWallRadius,
    hall.midWallBottomY,
    hall.midWallTopY,
    12,
    palette
  );
  midTierGroup.add(midDrum);

  const midArchitrave = createPolychromeArchitraveGroup(
    hall.midWallRadius + 0.1,
    hall.midArchitraveBottomY,
    hall.midArchitraveTopY,
    palette
  );
  midTierGroup.add(midArchitrave);

  root.add(midTierGroup);
  explode.addObject({
    id: 'middle-hall-drum',
    object: midTierGroup,
    offset: new THREE.Vector3(0, 9.85, 0),
    start: 0.18,
    end: 0.72,
  });

  // 4. Upper Drum Wall + Upper Polychrome Architrave + Iconic "祈年殿" Plaque (上层殿身与御匾)
  const upperTierGroup = new THREE.Group();
  upperTierGroup.name = 'UpperHallTier';

  const upperDrum = createUpperDrumGroup(
    hall.upperWallRadius,
    hall.upperWallBottomY,
    hall.upperWallTopY,
    12,
    palette
  );
  upperTierGroup.add(upperDrum);

  const upperArchitrave = createPolychromeArchitraveGroup(
    hall.upperWallRadius + 0.1,
    hall.upperArchitraveBottomY,
    hall.upperArchitraveTopY,
    palette
  );
  upperTierGroup.add(upperArchitrave);

  // South-facing Imperial "祈年殿" Vertical Plaque mounted proudly beneath the upper eave
  const plaqueGroup = new THREE.Group();
  plaqueGroup.name = 'QiniandianPlaque';

  const plaqueBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 2.52, 0.16),
    palette.goldLeaf
  );
  plaqueBack.castShadow = true;
  plaqueGroup.add(plaqueBack);

  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.56, 2.34),
    palette.plaqueMaterial
  );
  plaqueFace.position.z = 0.085;
  plaqueGroup.add(plaqueFace);

  // Subtle carved gold dragon crest bar atop plaque
  const plaqueCrest = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.2, 0.22),
    palette.goldLeaf
  );
  plaqueCrest.position.y = 1.32;
  plaqueGroup.add(plaqueCrest);

  // Position on South (+Z) face of upper drum, slightly tilted downward toward plaza viewers
  plaqueGroup.position.set(0, hall.upperWallTopY - 0.15, hall.upperWallRadius + 0.42);
  plaqueGroup.rotation.x = 0.14;
  upperTierGroup.add(plaqueGroup);

  root.add(upperTierGroup);
  explode.addObject({
    id: 'upper-hall-drum',
    object: upperTierGroup,
    offset: new THREE.Vector3(0, 14.0, 0),
    start: 0.11,
    end: 0.65,
  });

  return root;
}
