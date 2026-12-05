import {
  CAMERA_PRESETS,
  DIMS,
  FINISH_SPECS,
  FinishId,
  LightingPresetId,
  PART_CATALOG,
  STORAGE_OPTIONS,
  StorageId,
  WallpaperId
} from '../config/specs';
import { BUILTIN_WALLPAPERS } from '../screen/screenRenderer';
import { AnimationPhase, StateStore } from '../state/store';
import { ViewportController } from '../interaction/viewportController';

const PHASE_LABELS: Record<AnimationPhase, string> = {
  idle: '就绪',
  folding: '折合过渡中',
  exploding: '分层展开中',
  assembling: '重新组装中',
  unfolding_for_explode: '先平展至 180° → 再拆解',
  assembling_for_fold: '先组装归位 → 再折叠'
};

export class AppUI {
  private root: HTMLElement;
  private mobileSheetOpen = false;
  private mobileTab: 'config' | 'teardown' | 'display' = 'config';
  private toastTimer = 0;

  // Cached DOM references for smooth 60fps updates without full DOM thrashing
  private foldSlider!: HTMLInputElement;
  private foldValueEl!: HTMLElement;
  private explodeSlider!: HTMLInputElement;
  private explodeValueEl!: HTMLElement;
  private phaseBadgeEl!: HTMLElement;
  private explodeBannerEl!: HTMLElement;
  private summaryBodyEl!: HTMLElement;
  private partInspectorEl!: HTMLElement;
  private storageNoticeEl!: HTMLElement;
  private brightnessSlider!: HTMLInputElement;
  private brightnessValEl!: HTMLElement;
  private toastEl!: HTMLElement;
  private autoFoldBtn!: HTMLButtonElement;
  private autoFoldRailBtn!: HTMLButtonElement;
  private turntableBtn!: HTMLButtonElement;
  private labelsToggle!: HTMLInputElement;
  private screenPowerBtn!: HTMLButtonElement;
  private dualPreviewToggle!: HTMLInputElement;

  constructor(
    container: HTMLElement,
    private readonly store: StateStore,
    private readonly viewport: ViewportController
  ) {
    this.root = container;
    this.renderShell();
    this.cacheRefs();
    this.bindControls();
    this.syncFromState();

    this.store.subscribe(() => {
      this.syncFromState();
    });
  }

  private renderShell(): void {
    const finishButtons = (Object.keys(FINISH_SPECS) as FinishId[])
      .map((id) => {
        const f = FINISH_SPECS[id];
        return `
          <button type="button" class="swatch-btn" data-finish="${id}" aria-pressed="false">
            <span class="swatch-disc" style="background: linear-gradient(135deg, ${f.swatchHex} 0%, ${f.swatchEdgeHex} 100%)"></span>
            <span class="swatch-meta">
              <span class="swatch-name">${f.nameZh}</span>
              <span class="swatch-en">${f.nameEn}</span>
            </span>
          </button>`;
      })
      .join('');

    const storageButtons = STORAGE_OPTIONS.map(
      (cap) => `<button type="button" class="seg-btn" data-storage="${cap}">${cap}</button>`
    ).join('');

    const cameraButtons = CAMERA_PRESETS.map(
      (p) => `<button type="button" class="dock-btn" data-camera="${p.id}" title="${p.label}">${p.shortLabel}</button>`
    ).join('');

    const wallpaperButtons = BUILTIN_WALLPAPERS.map(
      (w) => `
        <button type="button" class="wall-chip" data-wallpaper="${w.id}">
          <span class="wall-preview" style="background:${w.previewCss}"></span>
          <span>${w.label}</span>
        </button>`
    ).join('');

    const partsListHtml = PART_CATALOG.map(
      (p) => `
        <button type="button" class="part-row" data-select-part="${p.id}">
          <span class="part-row-name">${p.nameZh}</span>
          <span class="ev-tag ev-${p.evidenceLevel === '官方确认' ? 'official' : p.evidenceLevel === '图片可见' ? 'visual' : 'approx'}">${p.evidenceLevel}</span>
        </button>`
    ).join('');

    this.root.insertAdjacentHTML(
      'beforeend',
      `
      <!-- Top-Left Identity & Live Status Header -->
      <header class="hud-header" data-ui-isolated>
        <div class="brand-row">
          <span class="brand-code">DUO//CORE</span>
          <span class="brand-sep" aria-hidden="true">·</span>
          <span class="brand-project">DUO · 折叠之境</span>
        </div>
        <h1 class="product-title">iPhone Duo</h1>
        <p class="product-lead">5 级抛光钛金属 · 7.6" 纳米纹理内屏 / 5.4" 外屏 · A20 Pro 双电芯</p>
        <div class="status-pills">
          <span class="status-pill" id="duo-phase-badge">就绪 · 122°</span>
          <span class="status-pill is-warning" id="duo-explode-banner" hidden>结构示意，非维修指导</span>
        </div>
      </header>

      <!-- Selected Component Inspector Card (Bottom-Left) -->
      <aside class="part-inspector" id="duo-part-inspector" data-ui-isolated hidden aria-live="polite"></aside>

      <!-- Toast Feedback -->
      <div class="hud-toast" id="duo-toast" role="status" aria-live="polite"></div>

      <!-- Bottom-Center Camera & Quick Pose Dock -->
      <nav class="stage-dock" data-ui-isolated aria-label="快捷视角与折叠姿态">
        <div class="dock-group dock-views">
          ${cameraButtons}
          <button type="button" class="dock-btn dock-reset" id="btn-reset-view" title="复位视角">复位</button>
        </div>
        <div class="dock-divider" aria-hidden="true"></div>
        <div class="dock-group dock-poses">
          <button type="button" class="dock-btn" data-pose="0">闭合 0°</button>
          <button type="button" class="dock-btn" data-pose="120">半展开</button>
          <button type="button" class="dock-btn" data-pose="180">展开 180°</button>
          <button type="button" class="dock-btn dock-accent" id="btn-auto-fold">自动演示</button>
        </div>
      </nav>

      <!-- Mobile Compact Drawer Trigger Bar -->
      <div class="mobile-bar" data-ui-isolated>
        <button type="button" class="mobile-quick-btn" data-pose="0">闭合</button>
        <button type="button" class="mobile-quick-btn" data-pose="120">半展</button>
        <button type="button" class="mobile-quick-btn" data-pose="180">展开</button>
        <button type="button" class="mobile-quick-btn" id="btn-mobile-explode">拆解</button>
        <button type="button" class="mobile-sheet-toggle" id="btn-mobile-drawer">配置与设置 ▲</button>
      </div>

      <!-- Right-Side Studio Configurator Rail (Desktop) / Bottom Sheet (Mobile) -->
      <aside class="config-rail" id="duo-config-rail" data-ui-isolated aria-label="iPhone Duo 产品配置面板">
        <div class="mobile-sheet-head">
          <div class="mobile-tabs">
            <button type="button" class="mob-tab is-active" data-mob-tab="config">外观/折叠</button>
            <button type="button" class="mob-tab" data-mob-tab="teardown">拆解/部件</button>
            <button type="button" class="mob-tab" data-mob-tab="display">屏幕/光影</button>
          </div>
          <button type="button" class="mob-close-btn" id="btn-mobile-close" aria-label="收起配置面板">✕</button>
        </div>

        <div class="rail-scroll">
          <!-- PRIMARY SECTION 1: Finish & Storage -->
          <section class="panel-card" data-mob-section="config">
            <div class="card-head">
              <h2>官方外观配色</h2>
              <span class="card-hint">Apple 中国大陆官网</span>
            </div>
            <div class="swatch-grid">${finishButtons}</div>

            <div class="sub-block">
              <div class="card-head">
                <h3>存储容量</h3>
                <span class="card-hint">不改变机身外形</span>
              </div>
              <div class="seg-row">${storageButtons}</div>
            </div>
          </section>

          <!-- PRIMARY SECTION 2: Folding Posture -->
          <section class="panel-card" data-mob-section="config">
            <div class="card-head">
              <h2>折叠姿态</h2>
              <span class="mono-val" id="val-fold">122°</span>
            </div>
            <div class="pose-btn-row">
              <button type="button" class="pill-btn" data-pose="0">闭合 0°</button>
              <button type="button" class="pill-btn" data-pose="120">半展开</button>
              <button type="button" class="pill-btn" data-pose="180">完全展开</button>
            </div>
            <div class="slider-row">
              <span class="slider-end">0°</span>
              <input type="range" id="slider-fold" min="0" max="180" step="1" value="122" aria-label="折叠角度滑块" />
              <span class="slider-end">180°</span>
            </div>
            <div class="card-foot-row">
              <span class="micro-note">0° 闭合 / 180° 平展；中间角为展示姿态</span>
              <button type="button" class="text-btn" id="btn-auto-fold-rail">自动开合</button>
            </div>
          </section>

          <!-- PRIMARY SECTION 3: Layered Exploded View -->
          <section class="panel-card" data-mob-section="teardown">
            <div class="card-head">
              <h2>分层拆解</h2>
              <span class="mono-val" id="val-explode">0%</span>
            </div>
            <div class="pose-btn-row two-col">
              <button type="button" class="pill-btn" id="btn-assemble">重新组装 0%</button>
              <button type="button" class="pill-btn" id="btn-explode">完全拆解 100%</button>
            </div>
            <div class="slider-row">
              <span class="slider-end">0%</span>
              <input type="range" id="slider-explode" min="0" max="100" step="1" value="0" aria-label="拆解进度滑块" />
              <span class="slider-end">100%</span>
            </div>
            <div class="card-foot-row">
              <label class="inline-check">
                <input type="checkbox" id="chk-labels" checked />
                <span>显示 3D 部件标签与引导线</span>
              </label>
            </div>
          </section>

          <!-- PRIMARY SECTION 4: Live Configuration Summary -->
          <section class="panel-card summary-card" data-mob-section="config">
            <div class="card-head">
              <h2>当前配置摘要</h2>
              <span class="mono-tag">A3721 · 双 eSIM</span>
            </div>
            <dl class="summary-grid" id="duo-summary-body"></dl>
          </section>

          <!-- SECONDARY ACCORDION 1: Screen Simulation & Wallpapers -->
          <details class="panel-accordion" data-mob-section="display">
            <summary>
              <span>屏幕模拟与壁纸同步</span>
              <span class="acc-meta">网页模拟</span>
            </summary>
            <div class="acc-body">
              <p class="micro-note">点按 3D 机身右侧按钮可息屏/唤醒；点按亮起屏面可直接解锁、浏览相册或切换卡片。</p>
              <div class="pose-btn-row two-col">
                <button type="button" class="pill-btn" id="btn-screen-power">息屏 / 唤醒</button>
                <button type="button" class="pill-btn" data-screen-mode="lock">锁屏</button>
              </div>
              <div class="pose-btn-row two-col">
                <button type="button" class="pill-btn" data-screen-mode="home">相册演示</button>
                <button type="button" class="pill-btn" data-screen-mode="camera">双屏取景</button>
              </div>
              <div class="slider-label-row">
                <span>模拟屏幕亮度（视觉模拟）</span>
                <span class="mono-val" id="val-brightness">100%</span>
              </div>
              <input type="range" id="slider-brightness" min="35" max="125" step="1" value="100" aria-label="模拟屏幕亮度" />

              <label class="inline-check">
                <input type="checkbox" id="chk-dual-preview" />
                <span>同时点亮内外双屏（演示模式）</span>
              </label>

              <div class="sub-block">
                <div class="card-head">
                  <h3>内置壁纸（内外屏同步）</h3>
                </div>
                <div class="wall-grid">${wallpaperButtons}</div>
                <label class="upload-wall-btn">
                  <input type="file" id="input-local-wallpaper" accept="image/*" hidden />
                  <span>＋ 选择本地图片作为内外屏壁纸</span>
                </label>
              </div>
            </div>
          </details>

          <!-- SECONDARY ACCORDION 2: Studio Lighting & Turntable -->
          <details class="panel-accordion" data-mob-section="display">
            <summary>
              <span>摄影棚光影与转台</span>
              <span class="acc-meta">3 套布光</span>
            </summary>
            <div class="acc-body">
              <div class="pose-btn-row">
                <button type="button" class="pill-btn" data-lighting="soft-studio">柔光棚</button>
                <button type="button" class="pill-btn" data-lighting="dark-monolith">深色展台</button>
                <button type="button" class="pill-btn" data-lighting="raking-key">侧光塑形</button>
              </div>
              <button type="button" class="pill-btn full-w" id="btn-turntable">自动转台旋转：关</button>
              <p class="micro-note">布光仅为外部摄影棚照明模拟，非机身自带发光特效；拖动模型将自动暂停转台。</p>
            </div>
          </details>

          <!-- SECONDARY ACCORDION 3: Clickable Parts Directory -->
          <details class="panel-accordion" data-mob-section="teardown">
            <summary>
              <span>整机与内部部件清单</span>
              <span class="acc-meta">${PART_CATALOG.length} 项</span>
            </summary>
            <div class="acc-body parts-list">
              <p class="micro-note">点选任意部件即可在 3D 模型上高亮并查看依据说明（手机端选择细小零件更方便）。</p>
              ${partsListHtml}
            </div>
          </details>

          <!-- SECONDARY FOOTER: Persistence & Reset -->
          <div class="rail-footer" data-mob-section="display">
            <p class="storage-notice" id="duo-storage-notice" hidden></p>
            <button type="button" class="reset-default-btn" id="btn-reset-defaults">恢复本页默认设置</button>
          </div>
        </div>
      </aside>
      `
    );
  }

  private cacheRefs(): void {
    this.foldSlider = this.root.querySelector('#slider-fold')!;
    this.foldValueEl = this.root.querySelector('#val-fold')!;
    this.explodeSlider = this.root.querySelector('#slider-explode')!;
    this.explodeValueEl = this.root.querySelector('#val-explode')!;
    this.phaseBadgeEl = this.root.querySelector('#duo-phase-badge')!;
    this.explodeBannerEl = this.root.querySelector('#duo-explode-banner')!;
    this.summaryBodyEl = this.root.querySelector('#duo-summary-body')!;
    this.partInspectorEl = this.root.querySelector('#duo-part-inspector')!;
    this.storageNoticeEl = this.root.querySelector('#duo-storage-notice')!;
    this.brightnessSlider = this.root.querySelector('#slider-brightness')!;
    this.brightnessValEl = this.root.querySelector('#val-brightness')!;
    this.toastEl = this.root.querySelector('#duo-toast')!;
    this.autoFoldBtn = this.root.querySelector('#btn-auto-fold')!;
    this.autoFoldRailBtn = this.root.querySelector('#btn-auto-fold-rail')!;
    this.turntableBtn = this.root.querySelector('#btn-turntable')!;
    this.labelsToggle = this.root.querySelector('#chk-labels')!;
    this.screenPowerBtn = this.root.querySelector('#btn-screen-power')!;
    this.dualPreviewToggle = this.root.querySelector('#chk-dual-preview')!;
  }

  private bindControls(): void {
    // Isolate all UI pointer events so interacting with sliders/buttons NEVER rotates 3D model
    this.root.querySelectorAll('[data-ui-isolated]').forEach((el) => {
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      el.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    });

    // Finish buttons
    this.root.querySelectorAll<HTMLButtonElement>('[data-finish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const finish = btn.dataset.finish as FinishId;
        // Also harmonize default dunes wallpaper only if still on opposite default? Better: keep user's wallpaper untouched!
        this.store.update({ finish }, true);
      });
    });

    // Storage buttons
    this.root.querySelectorAll<HTMLButtonElement>('[data-storage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.update({ storage: btn.dataset.storage as StorageId }, true);
      });
    });

    // Fold quick pose buttons
    this.root.querySelectorAll<HTMLButtonElement>('[data-pose]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const deg = Number(btn.dataset.pose);
        this.store.requestFoldAngle(deg);
      });
    });

    // Continuous Fold slider
    this.foldSlider.addEventListener('input', () => {
      this.store.requestFoldAngle(Number(this.foldSlider.value));
    });

    // Explode & Assemble buttons
    this.root.querySelector('#btn-explode')!.addEventListener('click', () => {
      this.store.requestExplode(1);
      this.viewport.focusExplodedView();
    });
    this.root.querySelector('#btn-assemble')!.addEventListener('click', () => {
      this.store.requestExplode(0);
    });
    this.root.querySelector('#btn-mobile-explode')!.addEventListener('click', () => {
      const next = this.store.get().targetExplode > 0.5 ? 0 : 1;
      this.store.requestExplode(next);
    });

    // Continuous Explode slider
    this.explodeSlider.addEventListener('input', () => {
      this.store.requestExplode(Number(this.explodeSlider.value) / 100);
    });

    // Auto open/close toggle
    const toggleAutoFold = () => {
      const next = !this.store.get().autoFoldDemo;
      this.store.update({ autoFoldDemo: next });
    };
    this.autoFoldBtn.addEventListener('click', toggleAutoFold);
    this.autoFoldRailBtn.addEventListener('click', toggleAutoFold);

    // Labels toggle
    this.labelsToggle.addEventListener('change', () => {
      this.store.update({ showLabels: this.labelsToggle.checked });
    });

    // Camera Presets & Reset
    this.root.querySelectorAll<HTMLButtonElement>('[data-camera]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.viewport.applyCameraPreset(btn.dataset.camera!);
      });
    });
    this.root.querySelector('#btn-reset-view')!.addEventListener('click', () => {
      this.viewport.resetView();
    });

    // Screen power, modes, brightness, dual preview
    this.screenPowerBtn.addEventListener('click', () => {
      const on = !this.store.get().screenOn;
      this.store.update({ screenOn: on }, true);
      this.showToast(on ? '屏幕已唤醒（网页模拟）' : '屏幕已息屏');
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-screen-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.update(
          { screenOn: true, screenMode: btn.dataset.screenMode as 'lock' | 'home' | 'camera' },
          true
        );
      });
    });

    this.brightnessSlider.addEventListener('input', () => {
      this.store.update({ screenBrightness: Number(this.brightnessSlider.value) / 100 }, true);
    });

    this.dualPreviewToggle.addEventListener('change', () => {
      this.store.update({ dualScreenPreview: this.dualPreviewToggle.checked, screenOn: true }, true);
    });

    // Wallpapers
    this.root.querySelectorAll<HTMLButtonElement>('[data-wallpaper]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.update({ wallpaper: btn.dataset.wallpaper as WallpaperId, screenOn: true }, true);
        this.showToast('已同步内外屏壁纸');
      });
    });

    // Local image wallpaper upload (downscaled safely to <= 1280px JPEG so localStorage persists reliably!)
    const fileInput = this.root.querySelector<HTMLInputElement>('#input-local-wallpaper')!;
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        this.showToast('请选择图片文件（PNG / JPG / WebP）');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        this.compressImageForStorage(rawUrl, (dataUrl) => {
          this.store.update(
            {
              wallpaper: 'custom',
              customWallpaperDataUrl: dataUrl,
              screenOn: true
            },
            true
          );
          this.showToast('本地壁纸已同步至内外双屏');
        });
      };
      reader.readAsDataURL(file);
      fileInput.value = '';
    });

    // Studio Lighting presets
    this.root.querySelectorAll<HTMLButtonElement>('[data-lighting]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.update({ lighting: btn.dataset.lighting as LightingPresetId }, true);
      });
    });

    // Auto turntable
    this.turntableBtn.addEventListener('click', () => {
      this.store.update({ autoTurntable: !this.store.get().autoTurntable });
    });

    // Parts list selection
    this.root.querySelectorAll<HTMLButtonElement>('[data-select-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const partId = btn.dataset.selectPart!;
        const cur = this.store.get().selectedPartId;
        this.viewport.selectPart(cur === partId ? null : partId);
        // If user picks an internal component while assembled, gently hint or open explode?
        // Keep user in control — show a subtle tip if internal & assembled!
        const meta = PART_CATALOG.find((p) => p.id === partId);
        if (meta && meta.category !== 'exterior' && meta.category !== 'display' && this.store.get().currentExplode < 0.1) {
          this.showToast(`已选中「${meta.nameZh}」，可点击「完全拆解」清晰查看内部位置`);
        }
      });
    });

    // Reset Defaults (clears ONLY this page's localStorage key!)
    this.root.querySelector('#btn-reset-defaults')!.addEventListener('click', () => {
      this.store.resetDefaults();
      this.viewport.resetView();
      this.showToast('已恢复本页默认配置（未清除其他站点数据）');
    });

    // Mobile drawer controls
    const rail = this.root.querySelector<HTMLElement>('#duo-config-rail')!;
    const setMobileOpen = (open: boolean) => {
      this.mobileSheetOpen = open;
      rail.classList.toggle('is-mobile-open', open);
    };
    this.root.querySelector('#btn-mobile-drawer')!.addEventListener('click', () => {
      setMobileOpen(!this.mobileSheetOpen);
    });
    this.root.querySelector('#btn-mobile-close')!.addEventListener('click', () => {
      setMobileOpen(false);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-mob-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        this.mobileTab = tabBtn.dataset.mobTab as 'config' | 'teardown' | 'display';
        this.syncMobileTabs();
      });
    });
    this.syncMobileTabs();
  }

  private syncMobileTabs(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-mob-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mobTab === this.mobileTab);
    });
    this.root.querySelectorAll<HTMLElement>('[data-mob-section]').forEach((sec) => {
      sec.classList.toggle('mob-visible', sec.dataset.mobSection === this.mobileTab);
    });
  }

  private compressImageForStorage(rawDataUrl: string, done: (url: string) => void): void {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1080;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (w > maxDim || h > maxDim) {
        const scale = maxDim / Math.max(w, h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) {
        done(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      done(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => done(rawDataUrl);
    img.src = rawDataUrl;
  }

  private syncFromState(): void {
    const st = this.store.get();
    const finishSpec = FINISH_SPECS[st.finish];

    // Theme class on body matching active studio lighting preset
    document.documentElement.dataset.studioTheme = st.lighting;

    // Sliders & numeric badges (reflect LIVE rendered progress cleanly!)
    const foldDeg = Math.round(st.currentFoldAngle);
    const exPct = Math.round(st.currentExplode * 100);
    if (document.activeElement !== this.foldSlider) {
      this.foldSlider.value = String(foldDeg);
    }
    this.foldValueEl.textContent = `${foldDeg}°`;

    if (document.activeElement !== this.explodeSlider) {
      this.explodeSlider.value = String(exPct);
    }
    this.explodeValueEl.textContent = `${exPct}%`;

    // Status pill & mandatory exploded disclaimer banner
    const postureLabel =
      exPct > 0
        ? `拆解 ${exPct}%`
        : foldDeg <= 2
          ? '闭合 0°'
          : foldDeg >= 178
            ? '完全展开 180°'
            : `展示折角 ${foldDeg}°`;
    const phaseText = st.phase === 'idle' ? postureLabel : `${PHASE_LABELS[st.phase]} · ${postureLabel}`;
    this.phaseBadgeEl.textContent = phaseText;
    this.explodeBannerEl.hidden = st.currentExplode <= 0.005;

    // Active buttons
    this.root.querySelectorAll<HTMLButtonElement>('[data-finish]').forEach((b) => {
      const act = b.dataset.finish === st.finish;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-pressed', String(act));
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-storage]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.storage === st.storage);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-pose]').forEach((b) => {
      const target = Number(b.dataset.pose);
      const isMatch = Math.abs(st.targetFoldAngle - target) < 2 && st.targetExplode < 0.01 && !st.autoFoldDemo;
      b.classList.toggle('is-active', isMatch);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-camera]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.camera === st.activeCameraPreset);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-lighting]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.lighting === st.lighting);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-screen-mode]').forEach((b) => {
      b.classList.toggle('is-active', st.screenOn && b.dataset.screenMode === st.screenMode);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-wallpaper]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.wallpaper === st.wallpaper);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-select-part]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.selectPart === st.selectedPartId);
    });

    this.autoFoldBtn.classList.toggle('is-active', st.autoFoldDemo);
    this.autoFoldBtn.textContent = st.autoFoldDemo ? '暂停演示' : '自动演示';
    this.autoFoldRailBtn.textContent = st.autoFoldDemo ? '暂停自动开合' : '自动开合';
    this.turntableBtn.classList.toggle('is-active', st.autoTurntable);
    this.turntableBtn.textContent = st.autoTurntable ? '自动转台旋转：开' : '自动转台旋转：关';
    this.labelsToggle.checked = st.showLabels;
    this.screenPowerBtn.textContent = st.screenOn ? '屏幕已亮 · 点击息屏' : '屏幕已息 · 点击唤醒';
    this.dualPreviewToggle.checked = st.dualScreenPreview;
    this.brightnessSlider.value = String(Math.round(st.screenBrightness * 100));
    this.brightnessValEl.textContent = `${Math.round(st.screenBrightness * 100)}%`;

    // Live configuration summary (zero fake pricing or inventory!)
    const dimText =
      foldDeg <= 5
        ? `${DIMS.closedWidth.toFixed(1)} × ${DIMS.closedHeight.toFixed(1)} × ${DIMS.closedDepth.toFixed(1)} mm（闭合）`
        : foldDeg >= 175
          ? `${DIMS.unfoldedWidth.toFixed(1)} × ${DIMS.unfoldedHeight.toFixed(1)} × ${DIMS.unfoldedBodyDepth.toFixed(1)} mm（展开）`
          : `闭合 11.3 mm / 展开 5.2 mm（当前 ${foldDeg}°）`;

    this.summaryBodyEl.innerHTML = `
      <div><dt>外观</dt><dd>${finishSpec.nameZh} (${finishSpec.nameEn})</dd></div>
      <div><dt>容量</dt><dd>${st.storage}</dd></div>
      <div><dt>尺寸</dt><dd>${dimText}</dd></div>
      <div><dt>芯片/重量</dt><dd>A20 Pro · ${DIMS.weightGrams} g · IP68</dd></div>
    `;

    // Storage warning notice if restricted
    if (st.storageNotice) {
      this.storageNoticeEl.hidden = false;
      this.storageNoticeEl.textContent = st.storageNotice;
    } else {
      this.storageNoticeEl.hidden = true;
    }

    // Selected Part Inspector Card
    if (st.selectedPartId) {
      const meta = PART_CATALOG.find((p) => p.id === st.selectedPartId);
      if (meta) {
        const badgeCls =
          meta.evidenceLevel === '官方确认'
            ? 'ev-official'
            : meta.evidenceLevel === '图片可见'
              ? 'ev-visual'
              : 'ev-approx';
        this.partInspectorEl.hidden = false;
        this.partInspectorEl.innerHTML = `
          <div class="inspector-top">
            <div>
              <span class="ev-tag ${badgeCls}">${meta.evidenceLevel}</span>
              <h3 class="inspector-title">${meta.nameZh}</h3>
              <span class="inspector-en">${meta.nameEn}</span>
            </div>
            <button type="button" class="inspector-close" id="btn-close-inspector" aria-label="取消选中">✕</button>
          </div>
          <div class="inspector-body">
            <p><strong>真实功能：</strong>${meta.functionDesc}</p>
            <p><strong>已确认结构：</strong>${meta.confirmedDetail}</p>
            <p class="inspector-approx"><strong>示意说明：</strong>${meta.approximationNote}</p>
            <p class="inspector-ref">依据来源：${meta.sourceRef}</p>
          </div>
        `;
        this.partInspectorEl.querySelector('#btn-close-inspector')?.addEventListener('click', () => {
          this.viewport.selectPart(null);
        });
      }
    } else {
      this.partInspectorEl.hidden = true;
    }
  }

  showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('is-visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
    }, 2400);
  }
}
