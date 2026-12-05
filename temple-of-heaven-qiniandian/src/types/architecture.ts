import * as THREE from 'three';

export interface ExplodeTrackOptions {
  /** Human-readable group id for debugging/inspection */
  id: string;
  /** Target Three.js object whose local position is animated */
  object: THREE.Object3D;
  /** Local displacement at full explode (progress = 1) */
  offset: THREE.Vector3;
  /** Normalized stagger window start in [0, 1) */
  start: number;
  /** Normalized stagger window end in (0, 1] */
  end: number;
  /** Optional subtle local rotation delta in radians during explode */
  rotationOffset?: THREE.Euler;
}

export interface InstancedExplodeTransform {
  /** Base position in InstancedMesh local space */
  basePosition: THREE.Vector3;
  /** Base rotation quaternion */
  baseQuaternion: THREE.Quaternion;
  /** Base scale */
  baseScale: THREE.Vector3;
  /** Offset applied at full explode (e.g., radial outward + vertical) */
  offset: THREE.Vector3;
}

export interface InstancedExplodeTrackOptions {
  id: string;
  mesh: THREE.InstancedMesh;
  instances: InstancedExplodeTransform[];
  start: number;
  end: number;
}

export interface ExplodeRegistry {
  addObject(track: ExplodeTrackOptions): void;
  addInstanced(track: InstancedExplodeTrackOptions): void;
}

export interface MaterialPalette {
  marble: THREE.MeshStandardMaterial;
  marbleCarved: THREE.MeshStandardMaterial;
  marbleRamp: THREE.MeshStandardMaterial;
  plazaStone: THREE.MeshStandardMaterial;
  imperialPath: THREE.MeshStandardMaterial;
  vermilionWood: THREE.MeshStandardMaterial;
  vermilionWall: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  interiorGlow: THREE.MeshStandardMaterial;
  latticeDoor: THREE.MeshStandardMaterial;
  latticeWindow: THREE.MeshStandardMaterial;
  polychromeFrieze: THREE.MeshStandardMaterial;
  polychromeSoffit: THREE.MeshStandardMaterial;
  dougongBlue: THREE.MeshStandardMaterial;
  dougongGreen: THREE.MeshStandardMaterial;
  dougongRed: THREE.MeshStandardMaterial;
  goldLeaf: THREE.MeshStandardMaterial;
  gildedFinial: THREE.MeshPhysicalMaterial;
  blueGlazedTile: THREE.MeshPhysicalMaterial;
  blueGlazedRib: THREE.MeshPhysicalMaterial;
  rafterGreen: THREE.MeshStandardMaterial;
  plaqueMaterial: THREE.MeshStandardMaterial;
  cypressBark: THREE.MeshStandardMaterial;
  cypressFoliage: THREE.MeshStandardMaterial;
}
