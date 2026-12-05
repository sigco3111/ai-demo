import * as THREE from 'three';
import { MaterialPalette } from '../types/architecture';
import { createGlazedTileTextures } from './GlazedTileTexture';
import { createPolychromeTextures } from './PolychromeTexture';
import { createMarbleTextures } from './MarbleTexture';
import { createWoodAndLatticeTextures } from './WoodAndLatticeTexture';

export interface ProceduralMaterialBundle {
  palette: MaterialPalette;
  dispose: () => void;
}

/**
 * Generates all runtime procedural textures and PBR materials for the Temple of Heaven scene.
 * Zero external asset files are loaded.
 */
export function createProceduralMaterials(): ProceduralMaterialBundle {
  const glazed = createGlazedTileTextures();
  const polychrome = createPolychromeTextures();
  const marble = createMarbleTextures();
  const wood = createWoodAndLatticeTextures();

  // Tile repetition tuning
  marble.marbleMap.repeat.set(4, 1.5);
  marble.marbleBump.repeat.set(4, 1.5);
  marble.marbleRoughness.repeat.set(4, 1.5);

  marble.plazaStoneMap.repeat.set(34, 34);
  marble.plazaStoneBump.repeat.set(34, 34);

  const imperialPathMap = marble.marbleMap.clone();
  imperialPathMap.repeat.set(2, 16);
  imperialPathMap.needsUpdate = true;

  const imperialPathBump = marble.marbleBump.clone();
  imperialPathBump.repeat.set(2, 16);
  imperialPathBump.needsUpdate = true;

  wood.vermilionMap.repeat.set(2, 2);
  wood.vermilionBump.repeat.set(2, 2);

  polychrome.friezeMap.repeat.set(6, 1);
  polychrome.friezeBump.repeat.set(6, 1);

  polychrome.soffitMap.repeat.set(10, 2);

  glazed.map.repeat.set(12, 3.2);
  glazed.bumpMap.repeat.set(12, 3.2);
  glazed.roughnessMap.repeat.set(12, 3.2);

  const palette: MaterialPalette = {
    marble: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#eae3d6'),
      map: marble.marbleMap,
      bumpMap: marble.marbleBump,
      bumpScale: 0.065,
      roughnessMap: marble.marbleRoughness,
      roughness: 0.76,
      metalness: 0.02,
    }),

    marbleCarved: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e6dfd1'),
      map: marble.carvedPanelMap,
      bumpMap: marble.carvedPanelBump,
      bumpScale: 0.13,
      roughness: 0.72,
      metalness: 0.02,
    }),

    marbleRamp: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e5ddd0'),
      map: marble.dragonRampMap,
      bumpMap: marble.dragonRampBump,
      bumpScale: 0.19,
      roughness: 0.68,
      metalness: 0.03,
    }),

    plazaStone: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b6b3aa'),
      map: marble.plazaStoneMap,
      bumpMap: marble.plazaStoneBump,
      bumpScale: 0.07,
      roughness: 0.88,
      metalness: 0.02,
    }),

    imperialPath: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e2ddd2'),
      map: imperialPathMap,
      bumpMap: imperialPathBump,
      bumpScale: 0.05,
      roughness: 0.78,
      metalness: 0.02,
    }),

    vermilionWood: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c23126'),
      map: wood.vermilionMap,
      bumpMap: wood.vermilionBump,
      bumpScale: 0.025,
      roughness: 0.42,
      metalness: 0.04,
    }),

    vermilionWall: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ad271e'),
      map: wood.vermilionMap,
      bumpMap: wood.vermilionBump,
      bumpScale: 0.035,
      roughness: 0.54,
      metalness: 0.02,
    }),

    darkWood: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4a1914'),
      roughness: 0.62,
      metalness: 0.03,
    }),

    interiorGlow: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4a2416'),
      emissive: new THREE.Color('#3d210b'),
      emissiveIntensity: 0.42,
      roughness: 0.88,
      metalness: 0.0,
    }),

    latticeDoor: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: wood.latticeDoorMap,
      bumpMap: wood.latticeDoorBump,
      bumpScale: 0.08,
      emissive: new THREE.Color('#3a260c'),
      emissiveIntensity: 0.16,
      roughness: 0.48,
      metalness: 0.08,
    }),

    latticeWindow: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: wood.latticeWindowMap,
      bumpMap: wood.latticeWindowBump,
      bumpScale: 0.07,
      emissive: new THREE.Color('#402a0d'),
      emissiveIntensity: 0.18,
      roughness: 0.5,
      metalness: 0.06,
    }),

    polychromeFrieze: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: polychrome.friezeMap,
      bumpMap: polychrome.friezeBump,
      bumpScale: 0.06,
      roughness: 0.46,
      metalness: 0.22,
    }),

    polychromeSoffit: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d2e0ea'),
      map: polychrome.soffitMap,
      roughness: 0.56,
      metalness: 0.14,
    }),

    dougongBlue: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#194484'),
      roughness: 0.48,
      metalness: 0.1,
    }),

    dougongGreen: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1c735c'),
      roughness: 0.48,
      metalness: 0.1,
    }),

    dougongRed: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#a4251c'),
      roughness: 0.46,
      metalness: 0.08,
    }),

    goldLeaf: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e8be56'),
      roughness: 0.28,
      metalness: 0.86,
    }),

    gildedFinial: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f4cb5e'),
      roughness: 0.2,
      metalness: 0.94,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
    }),

    blueGlazedTile: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      map: glazed.map,
      bumpMap: glazed.bumpMap,
      bumpScale: 0.11,
      roughnessMap: glazed.roughnessMap,
      roughness: 0.26,
      metalness: 0.08,
      clearcoat: 0.82,
      clearcoatRoughness: 0.14,
      reflectivity: 0.85,
    }),

    blueGlazedRib: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1a4ea1'),
      roughness: 0.2,
      metalness: 0.1,
      clearcoat: 0.88,
      clearcoatRoughness: 0.12,
      reflectivity: 0.9,
    }),

    rafterGreen: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1b6656'),
      roughness: 0.52,
      metalness: 0.06,
    }),

    plaqueMaterial: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: polychrome.plaqueMap,
      roughness: 0.34,
      metalness: 0.28,
    }),

    cypressBark: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5a4636'),
      roughness: 0.92,
      metalness: 0.0,
    }),

    cypressFoliage: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2c5238'),
      roughness: 0.82,
      metalness: 0.02,
    }),
  };

  const textures: THREE.Texture[] = [
    glazed.map,
    glazed.bumpMap,
    glazed.roughnessMap,
    polychrome.friezeMap,
    polychrome.friezeBump,
    polychrome.soffitMap,
    polychrome.plaqueMap,
    marble.marbleMap,
    marble.marbleBump,
    marble.marbleRoughness,
    marble.carvedPanelMap,
    marble.carvedPanelBump,
    marble.dragonRampMap,
    marble.dragonRampBump,
    marble.plazaStoneMap,
    marble.plazaStoneBump,
    imperialPathMap,
    imperialPathBump,
    wood.vermilionMap,
    wood.vermilionBump,
    wood.latticeDoorMap,
    wood.latticeDoorBump,
    wood.latticeWindowMap,
    wood.latticeWindowBump,
  ];

  const dispose = () => {
    textures.forEach((t) => t.dispose());
    Object.values(palette).forEach((m) => m.dispose());
  };

  return { palette, dispose };
}
