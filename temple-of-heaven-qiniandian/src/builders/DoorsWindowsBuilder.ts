import * as THREE from 'three';
import { ExplodeRegistry, MaterialPalette } from '../types/architecture';
import { DIMENSIONS } from './dimensions';

/**
 * Constructs all 12 perimeter bays of Imperial Lattice Doors (隔扇门 on the 4 cardinal sides)
 * and Lattice Windows (槛窗 on the 8 intercardinal bays).
 * Each bay explodes radially outward beyond the walls so the intricate latticework floats clearly in view!
 */
export function buildDoorsAndWindows(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'DoorsAndWindowsSystem';

  const { hall } = DIMENSIONS;
  const baySpan = (Math.PI * 2) / 12;
  const bayR = hall.lowerWallRadius * Math.cos(baySpan * 0.5);
  const bayWidth = 2 * hall.lowerWallRadius * Math.sin(baySpan * 0.5) - hall.eaveColumnShaftR * 1.98;

  const doorHeight = 4.55;
  const transomHeight = hall.lowerWallTopY - (hall.floorY + doorHeight + 0.15);
  const windowBottomY = hall.floorY + 1.82;
  const windowHeight = hall.lowerWallTopY - 0.22 - windowBottomY;

  // Shared geometries for doors & windows
  const doorPanelGeo = new THREE.BoxGeometry(bayWidth - 0.22, doorHeight - 0.16, 0.11);
  const doorBackingGeo = new THREE.PlaneGeometry(bayWidth - 0.26, doorHeight - 0.2);
  const transomGeo = new THREE.BoxGeometry(bayWidth - 0.22, Math.max(0.45, transomHeight), 0.1);
  const stileGeo = new THREE.BoxGeometry(0.11, doorHeight + transomHeight + 0.1, 0.22);
  const thresholdGeo = new THREE.BoxGeometry(bayWidth + 0.08, 0.16, 0.34);

  const windowPanelGeo = new THREE.BoxGeometry(bayWidth - 0.2, windowHeight - 0.12, 0.1);
  const windowBackingGeo = new THREE.PlaneGeometry(bayWidth - 0.24, windowHeight - 0.16);
  const winStileGeo = new THREE.BoxGeometry(0.1, windowHeight + 0.08, 0.2);
  const winRailGeo = new THREE.BoxGeometry(bayWidth, 0.11, 0.22);

  for (let bay = 0; bay < 12; bay++) {
    const angle = bay * baySpan;
    const isCardinalDoor = bay % 3 === 0;
    const bayGroup = new THREE.Group();
    bayGroup.name = isCardinalDoor ? `ImperialDoorBay_${bay}` : `LatticeWindowBay_${bay}`;

    const x = Math.sin(angle) * bayR;
    const z = Math.cos(angle) * bayR;

    if (isCardinalDoor) {
      bayGroup.position.set(x, hall.floorY, z);
      bayGroup.rotation.y = angle;

      // Marble & timber door threshold (门槛)
      const threshold = new THREE.Mesh(thresholdGeo, palette.darkWood);
      threshold.position.y = 0.08;
      threshold.castShadow = true;
      threshold.receiveShadow = true;
      bayGroup.add(threshold);

      // Four-leaf ornate Sanjiao Liuwan lattice door (四扇隔扇门)
      const doorPanel = new THREE.Mesh(doorPanelGeo, palette.latticeDoor);
      doorPanel.position.y = 0.12 + doorHeight * 0.5;
      doorPanel.castShadow = true;
      doorPanel.receiveShadow = true;
      bayGroup.add(doorPanel);

      // Warm dark interior backing so assembled doorway has deep imperial sanctuary depth
      const backing = new THREE.Mesh(doorBackingGeo, palette.interiorGlow);
      backing.position.set(0, 0.12 + doorHeight * 0.5, -0.07);
      backing.rotation.y = Math.PI;
      bayGroup.add(backing);

      // Upper carved lattice transom (横披窗)
      const transom = new THREE.Mesh(transomGeo, palette.latticeWindow);
      transom.position.y = doorHeight + transomHeight * 0.5 + 0.1;
      transom.castShadow = true;
      bayGroup.add(transom);

      // Left, right & center 3D vermilion door jambs + gold divider rails
      for (const side of [-1, 1]) {
        const stile = new THREE.Mesh(stileGeo, palette.vermilionWood);
        stile.position.set(side * (bayWidth * 0.5 - 0.06), (doorHeight + transomHeight) * 0.5 + 0.05, 0.03);
        stile.castShadow = true;
        bayGroup.add(stile);
      }

      // Horizontal golden lintel beam between door leaves and transom (中槛)
      const midRail = new THREE.Mesh(
        new THREE.BoxGeometry(bayWidth, 0.14, 0.24),
        palette.vermilionWood
      );
      midRail.position.set(0, doorHeight + 0.1, 0.03);
      bayGroup.add(midRail);

      const goldAccent = new THREE.Mesh(
        new THREE.BoxGeometry(bayWidth - 0.14, 0.04, 0.26),
        palette.goldLeaf
      );
      goldAccent.position.set(0, doorHeight + 0.1, 0.03);
      bayGroup.add(goldAccent);

      root.add(bayGroup);

      // Doors glide smoothly outward & slightly elevated above terrace balustrades on explode
      explode.addObject({
        id: `door-bay-${bay}`,
        object: bayGroup,
        offset: new THREE.Vector3(Math.sin(angle) * 4.65, 5.45, Math.cos(angle) * 4.65),
        start: 0.28,
        end: 0.84,
      });
    } else {
      bayGroup.position.set(x, windowBottomY, z);
      bayGroup.rotation.y = angle;

      // Upper 3-pane imperial lattice window (槛窗)
      const winPanel = new THREE.Mesh(windowPanelGeo, palette.latticeWindow);
      winPanel.position.y = windowHeight * 0.5;
      winPanel.castShadow = true;
      winPanel.receiveShadow = true;
      bayGroup.add(winPanel);

      const backing = new THREE.Mesh(windowBackingGeo, palette.interiorGlow);
      backing.position.set(0, windowHeight * 0.5, -0.065);
      backing.rotation.y = Math.PI;
      bayGroup.add(backing);

      // 3D vermilion window surround stiles & rails
      for (const side of [-1, 1]) {
        const stile = new THREE.Mesh(winStileGeo, palette.vermilionWood);
        stile.position.set(side * (bayWidth * 0.5 - 0.05), windowHeight * 0.5, 0.02);
        bayGroup.add(stile);
      }
      for (const ry of [0.04, windowHeight - 0.04]) {
        const rail = new THREE.Mesh(winRailGeo, palette.vermilionWood);
        rail.position.set(0, ry, 0.02);
        bayGroup.add(rail);
      }

      root.add(bayGroup);

      // Windows glide further outward than the wainscot walls while staying clear of balustrades
      explode.addObject({
        id: `window-bay-${bay}`,
        object: bayGroup,
        offset: new THREE.Vector3(Math.sin(angle) * 4.35, 5.6, Math.cos(angle) * 4.35),
        start: 0.29,
        end: 0.85,
      });
    }
  }

  return root;
}
