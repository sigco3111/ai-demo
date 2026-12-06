import * as THREE from 'three';
import { createMaterialLibrary, type MaterialLibrary } from '../materials/materialLibrary';
import { buildMengtianModule } from './mengtianModule';
import { buildShenzhouCraft } from './shenzhouCraft';
import { buildTianheModule } from './tianheModule';
import { buildTianzhouCraft } from './tianzhouCraft';
import type { ModuleGroupId, PartHandle, StationConfigMode } from './types';
import { buildWentianModule } from './wentianModule';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface OriginalMatRecord {
  mesh: THREE.Mesh;
  original: THREE.Material | THREE.Material[];
  cloned: THREE.Material[];
}

export class TiangongAssembly {
  public readonly root: THREE.Group;
  public readonly partsGroup: THREE.Group;
  public readonly guidesGroup: THREE.Group;
  public readonly materials: MaterialLibrary;
  public readonly parts: PartHandle[];
  public readonly partMap: Map<string, PartHandle>;

  private configMode: StationConfigMode = '3+2';
  private explodeProgress = 0;
  private moduleExplodeMap = new Map<ModuleGroupId, number>();
  private guidesEnabled = true;
  private isolatedPartId: string | null = null;
  private selectedPartId: string | null = null;
  private hoveredPartId: string | null = null;

  private partRestCenters = new Map<string, THREE.Vector3>();
  private guideLines = new Map<string, THREE.Line>();
  private guideLineMat: THREE.LineDashedMaterial;

  private selectedMatOverrides: OriginalMatRecord[] = [];
  private hoveredMatOverrides: OriginalMatRecord[] = [];

  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'TiangongSpaceStation';

    this.partsGroup = new THREE.Group();
    this.partsGroup.name = 'StationModules';
    this.root.add(this.partsGroup);

    this.guidesGroup = new THREE.Group();
    this.guidesGroup.name = 'ExplodeGuideLines';
    this.root.add(this.guidesGroup);

    this.materials = createMaterialLibrary();

    // Build all 6 spacecraft/module assemblies (33 separable parts)
    this.parts = [
      ...buildTianheModule(this.materials),
      ...buildWentianModule(this.materials),
      ...buildMengtianModule(this.materials),
      ...buildShenzhouCraft(this.materials, 'nadir'),
      ...buildTianzhouCraft(this.materials),
      ...buildShenzhouCraft(this.materials, 'fwd')
    ];

    this.partMap = new Map(this.parts.map((p) => [p.id, p]));

    this.guideLineMat = new THREE.LineDashedMaterial({
      color: 0xe6a93b,
      transparent: true,
      opacity: 0.55,
      dashSize: 0.45,
      gapSize: 0.28
    });

    for (const part of this.parts) {
      this.partsGroup.add(part.group);
    }

    // Compute rest-state bounding centers for clean 3D explode guide lines
    this.partsGroup.updateMatrixWorld(true);
    for (const part of this.parts) {
      const box = new THREE.Box3().setFromObject(part.group);
      const center = new THREE.Vector3();
      box.getCenter(center);
      this.partRestCenters.set(part.id, center);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        center.clone(),
        center.clone()
      ]);
      const line = new THREE.Line(lineGeo, this.guideLineMat);
      line.visible = false;
      this.guidesGroup.add(line);
      this.guideLines.set(part.id, line);
    }

    this.applyVisibility();
    this.setExplodeProgress(0);
  }

  public getConfigMode(): StationConfigMode {
    return this.configMode;
  }

  public setConfigMode(mode: StationConfigMode): void {
    this.configMode = mode;
    if (mode === '3+2') {
      this.moduleExplodeMap.delete('shenzhou-fwd');
      if (this.isolatedPartId) {
        const isoPart = this.partMap.get(this.isolatedPartId);
        if (isoPart?.meta.handoverOnly) {
          this.isolatedPartId = null;
        }
      }
    }
    this.applyVisibility();
    this.updatePartTransforms();
  }

  public getActiveParts(): PartHandle[] {
    return this.parts.filter(
      (p) => !p.meta.handoverOnly || this.configMode === '3+3'
    );
  }

  public getExplodeProgress(): number {
    return this.explodeProgress;
  }

  /**
   * 两级平滑爆炸展开：
   * 0% -> 45%：舱段级沿对接轴整体脱离（Stage 1）
   * 45% -> 100%：分件级径向/轴向精密拆解（Stage 2）
   * 同时与各舱段独立「单舱局部爆炸」进度融合计算，确保无碰撞穿模
   */
  public setExplodeProgress(progress: number): void {
    this.explodeProgress = Math.max(0, Math.min(1, progress));
    this.updatePartTransforms();
  }

  public getModuleExplode(moduleId: ModuleGroupId): number {
    return this.moduleExplodeMap.get(moduleId) ?? 0;
  }

  public setModuleExplode(moduleId: ModuleGroupId, progress: number): void {
    const clamped = Math.max(0, Math.min(1, progress));
    if (clamped <= 0.0005) {
      this.moduleExplodeMap.delete(moduleId);
    } else {
      this.moduleExplodeMap.set(moduleId, clamped);
    }
    this.updatePartTransforms();
  }

  public resetAllModuleExplodes(): void {
    this.moduleExplodeMap.clear();
    this.updatePartTransforms();
  }

  public getLocallyExplodedModules(): ModuleGroupId[] {
    const active: ModuleGroupId[] = [];
    for (const [modId, val] of this.moduleExplodeMap) {
      if (val > 0.015) {
        if (modId === 'shenzhou-fwd' && this.configMode !== '3+3') continue;
        active.push(modId);
      }
    }
    return active;
  }

  public hasAnyExplode(): boolean {
    if (this.explodeProgress > 0.015) return true;
    return this.getLocallyExplodedModules().length > 0;
  }

  private updatePartTransforms(): void {
    const globalS1 = smoothstep(0.0, 0.45, this.explodeProgress);
    const globalS2 = smoothstep(0.45, 1.0, this.explodeProgress);

    // When Tianhe core locally explodes, axial visiting spacecraft gently yield along their docking axes
    const tianheLocal = this.moduleExplodeMap.get('tianhe') ?? 0;
    const tianheYieldS1 = smoothstep(0.0, 0.55, tianheLocal);

    for (const part of this.parts) {
      const modId = part.meta.moduleId;
      const localT = this.moduleExplodeMap.get(modId) ?? 0;
      const localS1 = smoothstep(0.0, 0.45, localT);
      const localS2 = smoothstep(0.2, 1.0, localT);
      const yieldS1 = modId === 'tianzhou' || modId === 'shenzhou-fwd' ? tianheYieldS1 : 0;

      const s1 = Math.max(globalS1, localS1, yieldS1);
      const s2 = Math.max(globalS2, localS2);

      const [x1, y1, z1] = part.meta.stage1Offset;
      const [x2, y2, z2] = part.meta.stage2Offset;
      part.group.position.set(
        part.basePosition.x + x1 * s1 + x2 * s2,
        part.basePosition.y + y1 * s1 + y2 * s2,
        part.basePosition.z + z1 * s1 + z2 * s2
      );
    }

    this.updateGuideLines();
  }

  public setGuidesEnabled(enabled: boolean): void {
    this.guidesEnabled = enabled;
    this.updateGuideLines();
  }

  public isGuidesEnabled(): boolean {
    return this.guidesEnabled;
  }

  private updateGuideLines(): void {
    const showGuides =
      this.guidesEnabled && this.hasAnyExplode() && !this.isolatedPartId;

    for (const part of this.parts) {
      const line = this.guideLines.get(part.id);
      if (!line) continue;

      const delta = part.group.position.clone().sub(part.basePosition);
      const moved = delta.lengthSq() > 0.04;
      const active = part.group.visible && showGuides && moved;
      line.visible = active;

      if (active) {
        const restCenter = this.partRestCenters.get(part.id);
        if (restCenter) {
          const posAttr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
          posAttr.setXYZ(0, restCenter.x, restCenter.y, restCenter.z);
          posAttr.setXYZ(
            1,
            restCenter.x + delta.x,
            restCenter.y + delta.y,
            restCenter.z + delta.z
          );
          posAttr.needsUpdate = true;
          line.computeLineDistances();
        }
      }
    }
  }

  public setPartVisible(partId: string, visible: boolean): void {
    const part = this.partMap.get(partId);
    if (!part) return;
    part.visible = visible;
    this.applyVisibility();
    this.updateGuideLines();
  }

  public showAllParts(): void {
    this.isolatedPartId = null;
    for (const part of this.parts) {
      part.visible = true;
    }
    this.applyVisibility();
    this.updateGuideLines();
  }

  public setIsolatedPart(partId: string | null): void {
    this.isolatedPartId = partId;
    if (partId) {
      const part = this.partMap.get(partId);
      if (part) part.visible = true;
    }
    this.applyVisibility();
    this.updateGuideLines();
  }

  public getIsolatedPartId(): string | null {
    return this.isolatedPartId;
  }

  private applyVisibility(): void {
    for (const part of this.parts) {
      const allowedByConfig = !part.meta.handoverOnly || this.configMode === '3+3';
      if (!allowedByConfig) {
        part.group.visible = false;
        continue;
      }

      if (this.isolatedPartId) {
        part.group.visible = part.id === this.isolatedPartId;
      } else {
        part.group.visible = part.visible;
      }
    }
  }

  public setSelectedPart(partId: string | null): void {
    if (this.selectedPartId === partId) return;
    this.restoreOverrides(this.selectedMatOverrides);
    this.selectedPartId = partId;
    if (partId) {
      // Avoid conflict if same part was hovered
      if (this.hoveredPartId === partId) {
        this.restoreOverrides(this.hoveredMatOverrides);
        this.hoveredPartId = null;
      }
      const part = this.partMap.get(partId);
      if (part) {
        this.applyTintOverride(part.group, 0xe6a93b, 0.32, this.selectedMatOverrides);
      }
    }
  }

  public setHoveredPart(partId: string | null): void {
    if (partId === this.selectedPartId) {
      partId = null;
    }
    if (this.hoveredPartId === partId) return;
    this.restoreOverrides(this.hoveredMatOverrides);
    this.hoveredPartId = partId;
    if (partId) {
      const part = this.partMap.get(partId);
      if (part) {
        this.applyTintOverride(part.group, 0x4da6ff, 0.22, this.hoveredMatOverrides);
      }
    }
  }

  private applyTintOverride(
    group: THREE.Group,
    hexColor: number,
    intensity: number,
    bucket: OriginalMatRecord[]
  ): void {
    const tint = new THREE.Color(hexColor);
    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const original = obj.material;
      const clonedList: THREE.Material[] = [];

      const cloneOne = (m: THREE.Material): THREE.Material => {
        const c = m.clone();
        if (
          c instanceof THREE.MeshStandardMaterial ||
          c instanceof THREE.MeshPhysicalMaterial
        ) {
          c.emissive = c.emissive.clone().lerp(tint, 0.75);
          c.emissiveIntensity = Math.max(c.emissiveIntensity, intensity);
        }
        clonedList.push(c);
        return c;
      };

      if (Array.isArray(original)) {
        obj.material = original.map(cloneOne);
      } else {
        obj.material = cloneOne(original);
      }
      bucket.push({ mesh: obj, original, cloned: clonedList });
    });
  }

  private restoreOverrides(bucket: OriginalMatRecord[]): void {
    for (const rec of bucket) {
      rec.mesh.material = rec.original;
      for (const c of rec.cloned) c.dispose();
    }
    bucket.length = 0;
  }

  /**
   * 临时剥离选中/悬停高亮材质覆写执行导出等操作，完成后自动无痕恢复
   */
  public async withCleanMaterials<T>(task: () => Promise<T>): Promise<T> {
    const prevSelected = this.selectedPartId;
    const prevHovered = this.hoveredPartId;

    this.restoreOverrides(this.selectedMatOverrides);
    this.restoreOverrides(this.hoveredMatOverrides);
    this.selectedPartId = null;
    this.hoveredPartId = null;

    try {
      return await task();
    } finally {
      if (prevSelected) {
        this.setSelectedPart(prevSelected);
      }
      if (prevHovered) {
        this.setHoveredPart(prevHovered);
      }
    }
  }

  public getModuleBoundingSphere(moduleId: ModuleGroupId): THREE.Sphere | null {
    this.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    let count = 0;
    for (const part of this.parts) {
      if (part.meta.moduleId !== moduleId || !part.group.visible) continue;
      box.expandByObject(part.group);
      count++;
    }
    if (count === 0 || box.isEmpty()) return null;
    const sphere = new THREE.Sphere();
    box.getBoundingSphere(sphere);
    return sphere;
  }

  public getPartWorldCenter(partId: string): THREE.Vector3 | null {
    const part = this.partMap.get(partId);
    if (!part) return null;
    this.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(part.group);
    const center = new THREE.Vector3();
    box.getCenter(center);
    return center;
  }

  public getPartBoundingSphere(partId: string): THREE.Sphere | null {
    const part = this.partMap.get(partId);
    if (!part) return null;
    this.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(part.group);
    const sphere = new THREE.Sphere();
    box.getBoundingSphere(sphere);
    return sphere;
  }

  public getPartLabelWorldPosition(partId: string): THREE.Vector3 | null {
    const part = this.partMap.get(partId);
    if (!part) return null;
    const anchor = part.meta.labelAnchor;
    if (anchor) {
      const delta = part.group.position.clone().sub(part.basePosition);
      return new THREE.Vector3(anchor[0], anchor[1], anchor[2]).add(delta);
    }
    return this.getPartWorldCenter(partId);
  }

  /**
   * 太阳翼实时对日微动（单/双自由度缓慢旋转追踪）
   */
  public updateSolarTracking(elapsedSec: number, enabled: boolean): void {
    if (!enabled) return;
    for (const part of this.parts) {
      if (!part.solarPivot || !part.solarAxis) continue;
      const base = part.solarPhase ?? 0;
      const angle = base + Math.sin(elapsedSec * 0.22) * 0.24;
      part.solarPivot.rotation[part.solarAxis] = angle;
    }
  }

  /**
   * 自动化三维包围盒穿模自检：核查全部太阳翼在当前构型/爆炸态下是否与任意舱体发生交叉穿模
   */
  public auditSolarClearances(): {
    solarId: string;
    box: { min: number[]; max: number[] };
    overlaps: string[];
  }[] {
    this.root.updateMatrixWorld(true);
    const solarIds = [
      'tianhe-solar-stbd',
      'tianhe-solar-port',
      'wentian-solar-wings',
      'mengtian-solar-wings',
      'shenzhou-nadir-solar',
      'shenzhou-fwd-solar',
      'tianzhou-solar'
    ];
    const hullIds = [
      'tianhe-node',
      'tianhe-small-cyl',
      'tianhe-large-cyl',
      'tianhe-resource',
      'wentian-work',
      'wentian-airlock',
      'wentian-resource',
      'mengtian-work',
      'mengtian-payload-shell',
      'mengtian-resource',
      'shenzhou-nadir-orbital',
      'shenzhou-nadir-reentry',
      'shenzhou-nadir-service',
      'shenzhou-fwd-orbital',
      'shenzhou-fwd-reentry',
      'shenzhou-fwd-service',
      'tianzhou-cargo',
      'tianzhou-service'
    ];

    // Shrink test boxes by 0.08m to ignore intentional mechanical mounting flange contact at the SADA root
    const hullBoxes = hullIds
      .map((id) => this.partMap.get(id))
      .filter((p): p is PartHandle => Boolean(p && p.group.visible))
      .map((p) => ({
        id: p.id,
        box: new THREE.Box3().setFromObject(p.group).expandByScalar(-0.08)
      }));

    const report: {
      solarId: string;
      box: { min: number[]; max: number[] };
      overlaps: string[];
    }[] = [];

    for (const sid of solarIds) {
      const sp = this.partMap.get(sid);
      if (!sp || !sp.group.visible) continue;
      const sBox = new THREE.Box3().setFromObject(sp.group);
      const overlapSet = new Set<string>();

      // Inspect every individual photovoltaic panel/blanket mesh inside the solar array group
      sp.group.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const matsArr = Array.isArray(obj.material) ? obj.material : [obj.material];
        const isSolarPanel = matsArr.includes(this.materials.solarFront);
        if (!isSolarPanel) return;

        const panelBox = new THREE.Box3().setFromObject(obj).expandByScalar(-0.04);
        for (const hb of hullBoxes) {
          if (panelBox.intersectsBox(hb.box)) {
            overlapSet.add(hb.id);
          }
        }
      });

      report.push({
        solarId: sid,
        box: {
          min: [
            Number(sBox.min.x.toFixed(2)),
            Number(sBox.min.y.toFixed(2)),
            Number(sBox.min.z.toFixed(2))
          ],
          max: [
            Number(sBox.max.x.toFixed(2)),
            Number(sBox.max.y.toFixed(2)),
            Number(sBox.max.z.toFixed(2))
          ]
        },
        overlaps: Array.from(overlapSet)
      });
    }
    return report;
  }

  public dispose(): void {
    this.restoreOverrides(this.selectedMatOverrides);
    this.restoreOverrides(this.hoveredMatOverrides);
    this.guideLineMat.dispose();
    this.materials.dispose();
  }
}
