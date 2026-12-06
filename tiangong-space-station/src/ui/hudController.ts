import { MODULE_GROUPS, PART_CATALOG_MAP } from '../data/tiangongCatalog';
import type { TiangongAssembly } from '../models/tiangongAssembly';
import type { ModuleGroupId, StationConfigMode } from '../models/types';
import { exportCleanStationGlb } from '../scene/glbExporter';
import type { CameraPresetId, SceneController } from '../scene/sceneController';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required HUD element #${id}`);
  return el as T;
}

export class HudController {
  private readonly assembly: TiangongAssembly;
  private readonly sceneCtrl: SceneController;

  private readonly outlinerPanel = byId<HTMLElement>('outliner-panel');
  private readonly outlinerTree = byId<HTMLElement>('outliner-tree');
  private readonly visibleCountBadge = byId<HTMLElement>('visible-count-badge');
  private readonly searchInput = byId<HTMLInputElement>('part-search');
  private readonly btnRestoreSidebar = byId<HTMLButtonElement>('btn-restore-sidebar');

  private readonly inspectorEmpty = byId<HTMLElement>('inspector-empty');
  private readonly inspectorContent = byId<HTMLElement>('inspector-content');
  private readonly inspModuleBadge = byId<HTMLElement>('insp-module-badge');
  private readonly inspName = byId<HTMLElement>('insp-name');
  private readonly inspEn = byId<HTMLElement>('insp-en');
  private readonly inspMetrics = byId<HTMLElement>('insp-metrics');
  private readonly inspSummary = byId<HTMLElement>('insp-summary');
  private readonly inspHighlights = byId<HTMLElement>('insp-highlights');
  private readonly btnIsolatePart = byId<HTMLButtonElement>('btn-isolate-part');
  private readonly btnExplodeModule = byId<HTMLButtonElement>('btn-explode-module');
  private readonly btnTogglePartVis = byId<HTMLButtonElement>('btn-toggle-part-vis');

  private readonly explodeSlider = byId<HTMLInputElement>('explode-slider');
  private readonly explodeStageLabel = byId<HTMLElement>('explode-stage-label');
  private readonly btnExplodeGuides = byId<HTMLButtonElement>('btn-explode-guides');

  private readonly isolationBanner = byId<HTMLElement>('isolation-banner');
  private readonly isolationPartName = byId<HTMLElement>('isolation-part-name');
  private readonly hoverTooltip = byId<HTMLElement>('hover-tooltip');
  private readonly toastEl = byId<HTMLElement>('toast');

  private selectedPartId: string | null = null;
  private searchQuery = '';
  private collapsedModules = new Set<string>();
  private explodeAnimFrame = 0;
  private moduleExplodeAnimFrames = new Map<ModuleGroupId, number>();
  private moduleExplodeTargets = new Map<ModuleGroupId, number>();
  private toastTimer = 0;

  constructor(assembly: TiangongAssembly, sceneCtrl: SceneController) {
    this.assembly = assembly;
    this.sceneCtrl = sceneCtrl;
    this.bindControls();
    this.renderOutliner();
    this.updateExplodeReadout(0);
  }

  private bindControls(): void {
    // Config mode switch (3+2 / 3+3)
    const configSwitch = byId<HTMLElement>('config-switch');
    configSwitch.querySelectorAll<HTMLButtonElement>('[data-config]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.config as StationConfigMode;
        this.assembly.setConfigMode(mode);
        configSwitch.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        if (this.selectedPartId) {
          const part = this.assembly.partMap.get(this.selectedPartId);
          if (part?.meta.handoverOnly && mode === '3+2') {
            this.selectPart(null);
          }
        }
        this.renderOutliner();
        this.syncIsolationBanner();
        this.updateExplodeReadout(this.assembly.getExplodeProgress());
        this.showToast(
          mode === '3+3'
            ? '已切换至“三舱三船”在轨乘组轮换构型（33 个独立分件）'
            : '已切换至“三舱两船”常态化构型（29 个独立分件）'
        );
      });
    });

    // Camera presets
    const presetsWrap = byId<HTMLElement>('camera-presets');
    presetsWrap.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.preset as CameraPresetId;
        presetsWrap.querySelectorAll('.hud-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.sceneCtrl.applyCameraPreset(preset);
      });
    });

    // Lighting mode toggle
    const btnLighting = byId<HTMLButtonElement>('btn-lighting');
    const lightingLabel = byId<HTMLElement>('lighting-label');
    btnLighting.addEventListener('click', () => {
      const next = this.sceneCtrl.environment.mode === 'orbital' ? 'studio' : 'orbital';
      this.sceneCtrl.setLightingMode(next);
      lightingLabel.textContent = next === 'orbital' ? '轨道实景' : '工程棚光';
      btnLighting.classList.toggle('active', next === 'studio');
    });

    // 3D callout labels toggle
    const btnLabels = byId<HTMLButtonElement>('btn-labels');
    let labelsOn = false;
    btnLabels.addEventListener('click', () => {
      labelsOn = !labelsOn;
      this.sceneCtrl.setCalloutsEnabled(labelsOn);
      btnLabels.classList.toggle('active', labelsOn);
    });

    // Solar tracking animation toggle
    const btnSolar = byId<HTMLButtonElement>('btn-solar-track');
    let solarOn = true;
    btnSolar.addEventListener('click', () => {
      solarOn = !solarOn;
      this.sceneCtrl.setSolarTrackingEnabled(solarOn);
      btnSolar.classList.toggle('active', solarOn);
    });

    // Export full station GLB (clean original materials, no selection highlight)
    byId<HTMLButtonElement>('btn-export-glb').addEventListener('click', async () => {
      this.showToast('正在打包导出天宫空间站完整 .GLB 模型...');
      try {
        const suffix = this.assembly.hasAnyExplode() ? 'exploded' : 'assembled';
        await exportCleanStationGlb(
          this.assembly,
          `tiangong-space-station-${this.assembly.getConfigMode()}-${suffix}.glb`
        );
        this.showToast('完整空间站 .GLB 导出成功（原始材质，保留全部分件层级）');
      } catch (err) {
        console.error(err);
        this.showToast('导出失败，请查看控制台日志');
      }
    });

    // Sidebar collapse/restore & show-all
    byId<HTMLButtonElement>('btn-toggle-sidebar').addEventListener('click', () => {
      this.outlinerPanel.classList.add('collapsed');
      this.btnRestoreSidebar.classList.remove('hidden');
    });
    this.btnRestoreSidebar.addEventListener('click', () => {
      this.outlinerPanel.classList.remove('collapsed');
      this.btnRestoreSidebar.classList.add('hidden');
    });
    byId<HTMLButtonElement>('btn-show-all').addEventListener('click', () => {
      this.assembly.showAllParts();
      this.syncIsolationBanner();
      this.renderOutliner();
      this.updateInspectorButtons();
      this.showToast('已恢复显示所有组件');
    });

    // Search filter
    this.searchInput.addEventListener('input', () => {
      this.searchQuery = this.searchInput.value.trim().toLowerCase();
      this.renderOutliner();
    });

    // Inspector buttons
    byId<HTMLButtonElement>('btn-close-inspector').addEventListener('click', () => {
      this.selectPart(null);
    });
    this.btnIsolatePart.addEventListener('click', () => {
      if (!this.selectedPartId) return;
      const isAlreadyIso = this.assembly.getIsolatedPartId() === this.selectedPartId;
      this.assembly.setIsolatedPart(isAlreadyIso ? null : this.selectedPartId);
      if (!isAlreadyIso) {
        this.sceneCtrl.focusOnPart(this.selectedPartId);
      }
      this.syncIsolationBanner();
      this.renderOutliner();
      this.updateInspectorButtons();
    });
    byId<HTMLButtonElement>('btn-focus-part').addEventListener('click', () => {
      if (this.selectedPartId) {
        this.sceneCtrl.focusOnPart(this.selectedPartId);
      }
    });
    this.btnExplodeModule.addEventListener('click', () => {
      if (!this.selectedPartId) return;
      const part = this.assembly.partMap.get(this.selectedPartId);
      if (!part) return;
      this.toggleModuleLocalExplode(part.meta.moduleId);
    });
    this.btnTogglePartVis.addEventListener('click', () => {
      if (!this.selectedPartId) return;
      const part = this.assembly.partMap.get(this.selectedPartId);
      if (!part) return;
      if (this.assembly.getIsolatedPartId()) {
        this.assembly.setIsolatedPart(null);
      }
      this.assembly.setPartVisible(part.id, !part.visible);
      this.syncIsolationBanner();
      this.renderOutliner();
      this.updateInspectorButtons();
    });
    byId<HTMLButtonElement>('btn-export-part').addEventListener('click', async () => {
      if (!this.selectedPartId) return;
      const part = this.assembly.partMap.get(this.selectedPartId);
      if (!part) return;
      this.showToast(`正在导出单件：${part.meta.shortLabel}.glb ...`);
      try {
        await exportCleanStationGlb(
          this.assembly,
          `tiangong-${part.id}.glb`,
          part.id
        );
        this.showToast(`已导出单件模型：tiangong-${part.id}.glb`);
      } catch (err) {
        console.error(err);
        this.showToast('单件导出失败');
      }
    });

    // Exit isolation banner button
    byId<HTMLButtonElement>('btn-exit-isolation').addEventListener('click', () => {
      this.assembly.setIsolatedPart(null);
      this.syncIsolationBanner();
      this.renderOutliner();
      this.updateInspectorButtons();
    });

    // Explode slider
    this.explodeSlider.addEventListener('input', () => {
      cancelAnimationFrame(this.explodeAnimFrame);
      const t = Number(this.explodeSlider.value) / 100;
      if (t <= 0.005) {
        this.cancelAllModuleExplodeAnims();
        this.assembly.resetAllModuleExplodes();
      }
      this.assembly.setExplodeProgress(t);
      this.updateExplodeReadout(t);
      this.renderOutliner();
      this.updateInspectorButtons();
    });

    // Explode preset buttons with smooth easing animation
    document.querySelectorAll<HTMLButtonElement>('[data-explode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.explode);
        this.animateExplodeTo(target);
      });
    });

    // Explode guide lines toggle
    this.btnExplodeGuides.addEventListener('click', () => {
      const next = !this.assembly.isGuidesEnabled();
      this.assembly.setGuidesEnabled(next);
      this.btnExplodeGuides.textContent = `引导线: ${next ? '开' : '关'}`;
      this.btnExplodeGuides.classList.toggle('active', next);
    });
    this.btnExplodeGuides.classList.add('active');

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        if (this.assembly.getIsolatedPartId()) {
          this.assembly.setIsolatedPart(null);
          this.syncIsolationBanner();
          this.renderOutliner();
          this.updateInspectorButtons();
        } else if (this.selectedPartId) {
          this.selectPart(null);
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        const cur = this.assembly.getExplodeProgress();
        this.animateExplodeTo(cur < 0.5 ? 1 : 0);
      }
    });
  }

  private cancelAllModuleExplodeAnims(): void {
    for (const raf of this.moduleExplodeAnimFrames.values()) {
      cancelAnimationFrame(raf);
    }
    this.moduleExplodeAnimFrames.clear();
    this.moduleExplodeTargets.clear();
  }

  public toggleModuleLocalExplode(moduleId: ModuleGroupId): void {
    const currentEffective =
      this.moduleExplodeTargets.get(moduleId) ?? this.assembly.getModuleExplode(moduleId);
    const isExpanded = currentEffective > 0.5;
    const target = isExpanded ? 0 : 1;
    this.animateModuleExplodeTo(moduleId, target);
    const modMeta = MODULE_GROUPS.find((m) => m.id === moduleId);
    if (target > 0.5) {
      if (this.assembly.getIsolatedPartId()) {
        this.assembly.setIsolatedPart(null);
        this.syncIsolationBanner();
      }
      this.sceneCtrl.focusOnModule(moduleId);
      this.showToast(`单舱局部爆炸：已展开 ${modMeta?.name ?? moduleId}`);
    } else {
      this.showToast(`单舱局部爆炸：已收拢 ${modMeta?.name ?? moduleId}`);
    }
  }

  public animateModuleExplodeTo(moduleId: ModuleGroupId, target: number): void {
    const prevRaf = this.moduleExplodeAnimFrames.get(moduleId);
    if (prevRaf) cancelAnimationFrame(prevRaf);
    this.moduleExplodeTargets.set(moduleId, target);

    const start = this.assembly.getModuleExplode(moduleId);
    const startTime = performance.now();
    const duration = 620;

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - raw, 3);
      const val = raw >= 1 ? target : start + (target - start) * ease;
      this.assembly.setModuleExplode(moduleId, val);
      this.updateExplodeReadout(this.assembly.getExplodeProgress());
      if (raw < 1) {
        this.moduleExplodeAnimFrames.set(moduleId, requestAnimationFrame(tick));
      } else {
        this.moduleExplodeAnimFrames.delete(moduleId);
        this.moduleExplodeTargets.delete(moduleId);
        this.renderOutliner();
        this.updateInspectorButtons();
      }
    };
    this.renderOutliner();
    this.updateInspectorButtons();
    this.moduleExplodeAnimFrames.set(moduleId, requestAnimationFrame(tick));
  }

  public animateExplodeTo(target: number): void {
    cancelAnimationFrame(this.explodeAnimFrame);
    const start = this.assembly.getExplodeProgress();
    const resetLocals = target <= 0.005;
    const localStarts = new Map<ModuleGroupId, number>();
    if (resetLocals) {
      this.cancelAllModuleExplodeAnims();
      for (const modId of this.assembly.getLocallyExplodedModules()) {
        localStarts.set(modId, this.assembly.getModuleExplode(modId));
      }
    }

    const startTime = performance.now();
    const duration = 680;

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - raw, 3);
      const val = raw >= 1 ? target : start + (target - start) * ease;
      if (resetLocals) {
        if (raw >= 1) {
          this.assembly.resetAllModuleExplodes();
        } else {
          for (const [modId, ls] of localStarts) {
            this.assembly.setModuleExplode(modId, ls * (1 - ease));
          }
        }
      }
      this.assembly.setExplodeProgress(val);
      this.explodeSlider.value = String(Math.round(val * 1000) / 10);
      this.updateExplodeReadout(val);
      if (raw < 1) {
        this.explodeAnimFrame = requestAnimationFrame(tick);
      } else {
        this.renderOutliner();
        this.updateInspectorButtons();
      }
    };
    this.explodeAnimFrame = requestAnimationFrame(tick);
  }

  private updateExplodeReadout(t: number): void {
    const pct = Math.round(t * 100);
    const localMods = this.assembly.getLocallyExplodedModules();

    if (pct === 0 && localMods.length > 0) {
      if (localMods.length === 1) {
        const mod = MODULE_GROUPS.find((m) => m.id === localMods[0]);
        this.explodeStageLabel.textContent = `单舱局部展开 · ${mod?.name ?? localMods[0]}`;
      } else {
        this.explodeStageLabel.textContent = `单舱局部展开 · ${localMods.length} 个舱段`;
      }
    } else {
      let phase = '组合态';
      if (pct > 0 && pct <= 48) phase = '舱段级分离';
      else if (pct > 48 && pct < 100) phase = '分件级展开';
      else if (pct === 100) phase = '全分件精密拆解';
      this.explodeStageLabel.textContent = `${phase} · ${pct}%`;
    }

    document.querySelectorAll<HTMLButtonElement>('[data-explode]').forEach((btn) => {
      const preset = Number(btn.dataset.explode);
      const isAssembledPreset = preset === 0;
      const active = isAssembledPreset
        ? Math.abs(preset - t) < 0.04 && localMods.length === 0
        : Math.abs(preset - t) < 0.04;
      btn.classList.toggle('active', active);
    });
  }

  public selectPart(partId: string | null): void {
    this.selectedPartId = partId;
    this.sceneCtrl.setSelectedPartHighlight(partId);

    if (!partId) {
      this.inspectorEmpty.classList.remove('hidden');
      this.inspectorContent.classList.add('hidden');
      this.renderOutliner();
      return;
    }

    const meta = PART_CATALOG_MAP.get(partId);
    if (!meta) return;

    const modMeta = MODULE_GROUPS.find((m) => m.id === meta.moduleId);
    this.inspectorEmpty.classList.add('hidden');
    this.inspectorContent.classList.remove('hidden');

    this.inspModuleBadge.textContent = modMeta ? `${modMeta.name} · ${meta.category}` : meta.category;
    this.inspName.textContent = meta.name;
    this.inspEn.textContent = meta.englishName;
    this.inspSummary.textContent = meta.summary;

    this.inspMetrics.innerHTML = meta.metrics
      .map(
        (m) => `
      <div class="metric-tile">
        <span class="m-label">${m.label}</span>
        <span class="m-val mono">${m.value}</span>
      </div>`
      )
      .join('');

    this.inspHighlights.innerHTML = meta.highlights
      .map((item) => `<li>${item}</li>`)
      .join('');

    this.updateInspectorButtons();
    this.renderOutliner();
  }

  public updateHoverTooltip(partId: string | null, clientX: number, clientY: number): void {
    if (!partId) {
      this.hoverTooltip.classList.add('hidden');
      return;
    }
    const meta = PART_CATALOG_MAP.get(partId);
    if (!meta) return;
    this.hoverTooltip.textContent = `${meta.shortLabel} · ${meta.category}`;
    this.hoverTooltip.classList.remove('hidden');
    this.hoverTooltip.style.left = `${Math.min(window.innerWidth - 220, clientX + 14)}px`;
    this.hoverTooltip.style.top = `${Math.max(12, clientY - 32)}px`;
  }

  private updateInspectorButtons(): void {
    if (!this.selectedPartId) return;
    const part = this.assembly.partMap.get(this.selectedPartId);
    if (!part) return;
    const isIso = this.assembly.getIsolatedPartId() === this.selectedPartId;
    this.btnIsolatePart.textContent = isIso ? '退出独立隔离' : '独立隔离查看';
    this.btnTogglePartVis.textContent = part.visible ? '隐藏此件' : '显示此件';

    const modEffective =
      this.moduleExplodeTargets.get(part.meta.moduleId) ??
      this.assembly.getModuleExplode(part.meta.moduleId);
    const modExpanded = modEffective > 0.5;
    const modMeta = MODULE_GROUPS.find((m) => m.id === part.meta.moduleId);
    const modShort = modMeta ? modMeta.name.replace(/（.*）/, '') : '所属舱段';
    this.btnExplodeModule.textContent = modExpanded
      ? `收拢${modShort}（局部爆炸中）`
      : `局部展开${modShort}`;
    this.btnExplodeModule.classList.toggle('active-amber', modExpanded);
  }

  private syncIsolationBanner(): void {
    const isoId = this.assembly.getIsolatedPartId();
    if (!isoId) {
      this.isolationBanner.classList.add('hidden');
      return;
    }
    const meta = PART_CATALOG_MAP.get(isoId);
    this.isolationPartName.textContent = meta ? meta.name : isoId;
    this.isolationBanner.classList.remove('hidden');
  }

  public renderOutliner(): void {
    const activeParts = this.assembly.getActiveParts();
    const visibleNow = activeParts.filter((p) => p.group.visible).length;
    this.visibleCountBadge.textContent = `${visibleNow} / ${activeParts.length}`;

    const mode = this.assembly.getConfigMode();
    const isoId = this.assembly.getIsolatedPartId();

    this.outlinerTree.innerHTML = '';

    for (const mod of MODULE_GROUPS) {
      if (mod.handoverOnly && mode !== '3+3') continue;

      const modParts = activeParts.filter((p) => {
        if (p.meta.moduleId !== mod.id) return false;
        if (!this.searchQuery) return true;
        return (
          p.meta.name.toLowerCase().includes(this.searchQuery) ||
          p.meta.shortLabel.toLowerCase().includes(this.searchQuery) ||
          p.meta.category.toLowerCase().includes(this.searchQuery) ||
          mod.name.toLowerCase().includes(this.searchQuery)
        );
      });

      if (modParts.length === 0) continue;

      const modWrap = document.createElement('div');
      modWrap.className = 'tree-module';
      if (this.collapsedModules.has(mod.id) && !this.searchQuery) {
        modWrap.classList.add('collapsed');
      }

      const headerRow = document.createElement('div');
      headerRow.className = 'tree-module-header-row';

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'tree-module-header';
      header.innerHTML = `
        <span class="module-dot" style="background:${mod.accentColor}"></span>
        <span>${mod.name}</span>
        <span class="module-count">${modParts.length}</span>
        <span class="module-chevron">▾</span>
      `;
      header.addEventListener('click', () => {
        if (this.collapsedModules.has(mod.id)) {
          this.collapsedModules.delete(mod.id);
        } else {
          this.collapsedModules.add(mod.id);
        }
        this.renderOutliner();
      });

      const modEffective =
        this.moduleExplodeTargets.get(mod.id) ?? this.assembly.getModuleExplode(mod.id);
      const isModExploded = modEffective > 0.5;
      const localExpBtn = document.createElement('button');
      localExpBtn.type = 'button';
      localExpBtn.className = 'module-explode-btn';
      if (isModExploded) localExpBtn.classList.add('active');
      localExpBtn.textContent = isModExploded ? '收拢' : '局部展开';
      localExpBtn.title = isModExploded
        ? `收拢 ${mod.name} 局部爆炸`
        : `仅对 ${mod.name} 执行单舱局部爆炸`;
      localExpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleModuleLocalExplode(mod.id);
      });

      headerRow.append(header, localExpBtn);
      modWrap.appendChild(headerRow);

      const list = document.createElement('div');
      list.className = 'tree-part-list';

      for (const part of modParts) {
        const row = document.createElement('div');
        row.className = 'tree-part-row';
        if (part.id === this.selectedPartId) row.classList.add('selected');
        if (!part.group.visible) row.classList.add('is-hidden');

        const nameBtn = document.createElement('button');
        nameBtn.type = 'button';
        nameBtn.className = 'part-name-btn';
        nameBtn.textContent = part.meta.shortLabel;
        nameBtn.title = part.meta.name;
        nameBtn.addEventListener('click', () => {
          this.selectPart(part.id);
          this.sceneCtrl.focusOnPart(part.id);
        });

        const isoBtn = document.createElement('button');
        isoBtn.type = 'button';
        isoBtn.className = 'row-icon-btn';
        if (isoId === part.id) isoBtn.classList.add('active');
        isoBtn.textContent = '孤立';
        isoBtn.title = isoId === part.id ? '退出隔离' : '独立隔离此分件';
        isoBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const nextIso = isoId === part.id ? null : part.id;
          this.assembly.setIsolatedPart(nextIso);
          this.selectPart(part.id);
          if (nextIso) this.sceneCtrl.focusOnPart(part.id);
          this.syncIsolationBanner();
          this.renderOutliner();
          this.updateInspectorButtons();
        });

        const visBtn = document.createElement('button');
        visBtn.type = 'button';
        visBtn.className = 'row-icon-btn';
        visBtn.textContent = part.visible ? '显' : '隐';
        visBtn.title = part.visible ? '隐藏此分件' : '显示此分件';
        visBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.assembly.getIsolatedPartId()) {
            this.assembly.setIsolatedPart(null);
          }
          this.assembly.setPartVisible(part.id, !part.visible);
          this.syncIsolationBanner();
          this.renderOutliner();
          this.updateInspectorButtons();
        });

        row.append(nameBtn, isoBtn, visBtn);
        list.appendChild(row);
      }

      modWrap.appendChild(list);
      this.outlinerTree.appendChild(modWrap);
    }
  }

  private showToast(message: string): void {
    window.clearTimeout(this.toastTimer);
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 2800);
  }
}
