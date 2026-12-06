import type * as THREE from 'three';

export type ModuleGroupId =
  | 'tianhe'
  | 'wentian'
  | 'mengtian'
  | 'shenzhou-nadir'
  | 'tianzhou'
  | 'shenzhou-fwd';

export type StationConfigMode = '3+2' | '3+3';

export interface PartMetric {
  label: string;
  value: string;
}

export interface PartCatalogEntry {
  id: string;
  moduleId: ModuleGroupId;
  name: string;
  englishName: string;
  shortLabel: string;
  category: string;
  metrics: PartMetric[];
  summary: string;
  highlights: string[];
  /** Stage 1 (0% -> 45%): whole-module separation along docking axis (meters) */
  stage1Offset: [number, number, number];
  /** Stage 2 (45% -> 100%): sub-component separation relative to parent module (meters) */
  stage2Offset: [number, number, number];
  /** Optional relative anchor point for 3D callout pin in part's local space */
  labelAnchor?: [number, number, number];
  /** Only active when 3+3 handover configuration is selected */
  handoverOnly?: boolean;
}

export interface ModuleGroupMeta {
  id: ModuleGroupId;
  name: string;
  englishName: string;
  accentColor: string;
  summary: string;
  handoverOnly?: boolean;
}

export interface PartHandle {
  id: string;
  meta: PartCatalogEntry;
  group: THREE.Group;
  basePosition: THREE.Vector3;
  visible: boolean;
  /** Animated sub-elements such as sun-tracking solar array hinges */
  solarPivot?: THREE.Object3D;
  solarAxis?: 'x' | 'y' | 'z';
  solarPhase?: number;
}
