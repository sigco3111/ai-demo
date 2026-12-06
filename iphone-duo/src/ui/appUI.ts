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
  idle: '준비 완료',
  folding: '접기 전환 중',
  exploding: '분해 전개 중',
  assembling: '재조립 중',
  unfolding_for_explode: '먼저 180°로 펼친 후 → 분해',
  assembling_for_fold: '먼저 조립해 원위치 → 접기'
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
          <span class="ev-tag ev-${p.evidenceLevel === '공식 확인' ? 'official' : p.evidenceLevel === '사진 확인' ? 'visual' : 'approx'}">${p.evidenceLevel}</span>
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
          <span class="brand-project">DUO · 접힘의 세계</span>
        </div>
        <h1 class="product-title">iPhone Duo</h1>
        <p class="product-lead">5등급 폴리시 티타늄 · 7.6" 나노 텍스처 내부 화면 / 5.4" 외부 화면 · A20 Pro 듀얼 셀</p>
        <div class="status-pills">
          <span class="status-pill" id="duo-phase-badge">준비 완료 · 122°</span>
          <span class="status-pill is-warning" id="duo-explode-banner" hidden>구조 도식이며 수리 안내가 아닙니다</span>
        </div>
      </header>

      <!-- Selected Component Inspector Card (Bottom-Left) -->
      <aside class="part-inspector" id="duo-part-inspector" data-ui-isolated hidden aria-live="polite"></aside>

      <!-- Toast Feedback -->
      <div class="hud-toast" id="duo-toast" role="status" aria-live="polite"></div>

      <!-- Bottom-Center Camera & Quick Pose Dock -->
      <nav class="stage-dock" data-ui-isolated aria-label="바로 가기 시점과 폴딩 자세">
        <div class="dock-group dock-views">
          ${cameraButtons}
          <button type="button" class="dock-btn dock-reset" id="btn-reset-view" title="시점 리셋">리셋</button>
        </div>
        <div class="dock-divider" aria-hidden="true"></div>
        <div class="dock-group dock-poses">
          <button type="button" class="dock-btn" data-pose="0">닫힘 0°</button>
          <button type="button" class="dock-btn" data-pose="120">반쯤 펼침</button>
          <button type="button" class="dock-btn" data-pose="180">펼침 180°</button>
          <button type="button" class="dock-btn dock-accent" id="btn-auto-fold">자동 시연</button>
        </div>
      </nav>

      <!-- Mobile Compact Drawer Trigger Bar -->
      <div class="mobile-bar" data-ui-isolated>
        <button type="button" class="mobile-quick-btn" data-pose="0">닫힘</button>
        <button type="button" class="mobile-quick-btn" data-pose="120">반펼침</button>
        <button type="button" class="mobile-quick-btn" data-pose="180">펼침</button>
        <button type="button" class="mobile-quick-btn" id="btn-mobile-explode">분해</button>
        <button type="button" class="mobile-sheet-toggle" id="btn-mobile-drawer">구성 및 설정 ▲</button>
      </div>

      <!-- Right-Side Studio Configurator Rail (Desktop) / Bottom Sheet (Mobile) -->
      <aside class="config-rail" id="duo-config-rail" data-ui-isolated aria-label="iPhone Duo 제품 구성 패널">
        <div class="mobile-sheet-head">
          <div class="mobile-tabs">
            <button type="button" class="mob-tab is-active" data-mob-tab="config">외형/폴딩</button>
            <button type="button" class="mob-tab" data-mob-tab="teardown">분해/부품</button>
            <button type="button" class="mob-tab" data-mob-tab="display">화면/조명</button>
          </div>
          <button type="button" class="mob-close-btn" id="btn-mobile-close" aria-label="구성 패널 접기">✕</button>
        </div>

        <div class="rail-scroll">
          <!-- PRIMARY SECTION 1: Finish & Storage -->
          <section class="panel-card" data-mob-section="config">
            <div class="card-head">
              <h2>공식 외장 컬러</h2>
              <span class="card-hint">Apple 중국 공식 사이트</span>
            </div>
            <div class="swatch-grid">${finishButtons}</div>

            <div class="sub-block">
              <div class="card-head">
                <h3>저장 용량</h3>
                <span class="card-hint">본체 외형은 바뀌지 않습니다</span>
              </div>
              <div class="seg-row">${storageButtons}</div>
            </div>
          </section>

          <!-- PRIMARY SECTION 2: Folding Posture -->
          <section class="panel-card" data-mob-section="config">
            <div class="card-head">
              <h2>폴딩 자세</h2>
              <span class="mono-val" id="val-fold">122°</span>
            </div>
            <div class="pose-btn-row">
              <button type="button" class="pill-btn" data-pose="0">닫힘 0°</button>
              <button type="button" class="pill-btn" data-pose="120">반쯤 펼침</button>
              <button type="button" class="pill-btn" data-pose="180">완전 펼침</button>
            </div>
            <div class="slider-row">
              <span class="slider-end">0°</span>
              <input type="range" id="slider-fold" min="0" max="180" step="1" value="122" aria-label="접힘 각도 슬라이더" />
              <span class="slider-end">180°</span>
            </div>
            <div class="card-foot-row">
              <span class="micro-note">0° 닫힘 / 180° 펼침, 중간 각도는 전시 자세</span>
              <button type="button" class="text-btn" id="btn-auto-fold-rail">자동 열림/닫힘</button>
            </div>
          </section>

          <!-- PRIMARY SECTION 3: Layered Exploded View -->
          <section class="panel-card" data-mob-section="teardown">
            <div class="card-head">
              <h2>분해 단계</h2>
              <span class="mono-val" id="val-explode">0%</span>
            </div>
            <div class="pose-btn-row two-col">
              <button type="button" class="pill-btn" id="btn-assemble">재조립 0%</button>
              <button type="button" class="pill-btn" id="btn-explode">완전 분해 100%</button>
            </div>
            <div class="slider-row">
              <span class="slider-end">0%</span>
              <input type="range" id="slider-explode" min="0" max="100" step="1" value="0" aria-label="분해 진행 슬라이더" />
              <span class="slider-end">100%</span>
            </div>
            <div class="card-foot-row">
              <label class="inline-check">
                <input type="checkbox" id="chk-labels" checked />
                <span>3D 부품 라벨과 안내선 표시</span>
              </label>
            </div>
          </section>

          <!-- PRIMARY SECTION 4: Live Configuration Summary -->
          <section class="panel-card summary-card" data-mob-section="config">
            <div class="card-head">
              <h2>현재 구성 요약</h2>
              <span class="mono-tag">A3721 · 듀얼 eSIM</span>
            </div>
            <dl class="summary-grid" id="duo-summary-body"></dl>
          </section>

          <!-- SECONDARY ACCORDION 1: Screen Simulation & Wallpapers -->
          <details class="panel-accordion" data-mob-section="display">
            <summary>
              <span>화면 시뮬레이션과 배경화면 동기화</span>
              <span class="acc-meta">웹 시뮬레이션</span>
            </summary>
            <div class="acc-body">
              <p class="micro-note">3D 본체 오른쪽 버튼을 누르면 화면 끄기/깨우기, 켜진 화면을 누르면 바로 잠금 해제, 사진첩 보기나 카드 전환 가능.</p>
              <div class="pose-btn-row two-col">
                <button type="button" class="pill-btn" id="btn-screen-power">화면 끄기 / 깨우기</button>
                <button type="button" class="pill-btn" data-screen-mode="lock">잠금 화면</button>
              </div>
              <div class="pose-btn-row two-col">
                <button type="button" class="pill-btn" data-screen-mode="home">사진첩 시연</button>
                <button type="button" class="pill-btn" data-screen-mode="camera">듀얼 화면 촬영</button>
              </div>
              <div class="slider-label-row">
                <span>화면 밝기 시뮬레이션(시각 시뮬레이션)</span>
                <span class="mono-val" id="val-brightness">100%</span>
              </div>
              <input type="range" id="slider-brightness" min="35" max="125" step="1" value="100" aria-label="화면 밝기 시뮬레이션" />

              <label class="inline-check">
                <input type="checkbox" id="chk-dual-preview" />
                <span>내외부 두 화면 동시 점등(시연 모드)</span>
              </label>

              <div class="sub-block">
                <div class="card-head">
                  <h3>내장 배경화면(내외부 화면 동기화)</h3>
                </div>
                <div class="wall-grid">${wallpaperButtons}</div>
                <label class="upload-wall-btn">
                  <input type="file" id="input-local-wallpaper" accept="image/*" hidden />
                  <span>＋ 로컬 이미지를 내외부 화면 배경화면으로 선택</span>
                </label>
              </div>
            </div>
          </details>

          <!-- SECONDARY ACCORDION 2: Studio Lighting & Turntable -->
          <details class="panel-accordion" data-mob-section="display">
            <summary>
              <span>스튜디오 조명과 턴테이블</span>
              <span class="acc-meta">조명 3종</span>
            </summary>
            <div class="acc-body">
              <div class="pose-btn-row">
                <button type="button" class="pill-btn" data-lighting="soft-studio">소프트 스튜디오</button>
                <button type="button" class="pill-btn" data-lighting="dark-monolith">다크 스탠드</button>
                <button type="button" class="pill-btn" data-lighting="raking-key">사이드 라이트 조형</button>
              </div>
              <button type="button" class="pill-btn full-w" id="btn-turntable">자동 턴테이블 회전: 꺼짐</button>
              <p class="micro-note">조명은 외부 스튜디오 조명 시뮬레이션일 뿐 본체 자체 발광 효과가 아니며, 모델을 드래그하면 턴테이블이 자동으로 일시 정지됩니다.</p>
            </div>
          </details>

          <!-- SECONDARY ACCORDION 3: Clickable Parts Directory -->
          <details class="panel-accordion" data-mob-section="teardown">
            <summary>
              <span>전체 본체와 내부 부품 목록</span>
              <span class="acc-meta">${PART_CATALOG.length}개 항목</span>
            </summary>
            <div class="acc-body parts-list">
              <p class="micro-note">부품을 탭하면 3D 모델에서 하이라이트되고 근거 설명을 볼 수 있습니다(모바일에서는 작은 부품 선택이 더 편리).</p>
              ${partsListHtml}
            </div>
          </details>

          <!-- SECONDARY FOOTER: Persistence & Reset -->
          <div class="rail-footer" data-mob-section="display">
            <p class="storage-notice" id="duo-storage-notice" hidden></p>
            <button type="button" class="reset-default-btn" id="btn-reset-defaults">이 페이지의 기본 설정 복원</button>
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
      this.showToast(on ? '화면이 깨어났습니다(웹 시뮬레이션)' : '화면이 꺼졌습니다');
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
        this.showToast('내외부 화면 배경화면이 동기화되었습니다');
      });
    });

    // Local image wallpaper upload (downscaled safely to <= 1280px JPEG so localStorage persists reliably!)
    const fileInput = this.root.querySelector<HTMLInputElement>('#input-local-wallpaper')!;
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        this.showToast('이미지 파일을 선택하세요(PNG / JPG / WebP)');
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
          this.showToast('로컬 배경화면이 내외부 두 화면에 동기화되었습니다');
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
          this.showToast(`「${meta.nameZh}」이(가) 선택되었습니다. 「완전 분해」를 누르면 내부 위치를 선명하게 볼 수 있습니다`);
        }
      });
    });

    // Reset Defaults (clears ONLY this page's localStorage key!)
    this.root.querySelector('#btn-reset-defaults')!.addEventListener('click', () => {
      this.store.resetDefaults();
      this.viewport.resetView();
      this.showToast('이 페이지의 기본 설정을 복원했습니다(다른 사이트 데이터는 지워지지 않음)');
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
        ? `분해 ${exPct}%`
        : foldDeg <= 2
          ? '닫힘 0°'
          : foldDeg >= 178
            ? '완전 펼침 180°'
            : `접힘 각도 ${foldDeg}° 보기`;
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
    this.autoFoldBtn.textContent = st.autoFoldDemo ? '시연 일시 정지' : '자동 시연';
    this.autoFoldRailBtn.textContent = st.autoFoldDemo ? '자동 열림/닫힘 일시 정지' : '자동 열림/닫힘';
    this.turntableBtn.classList.toggle('is-active', st.autoTurntable);
    this.turntableBtn.textContent = st.autoTurntable ? '자동 턴테이블 회전: 켜짐' : '자동 턴테이블 회전: 꺼짐';
    this.labelsToggle.checked = st.showLabels;
    this.screenPowerBtn.textContent = st.screenOn ? '화면 켜짐 · 탭하면 화면 끄기' : '화면 꺼짐 · 탭하면 깨우기';
    this.dualPreviewToggle.checked = st.dualScreenPreview;
    this.brightnessSlider.value = String(Math.round(st.screenBrightness * 100));
    this.brightnessValEl.textContent = `${Math.round(st.screenBrightness * 100)}%`;

    // Live configuration summary (zero fake pricing or inventory!)
    const dimText =
      foldDeg <= 5
        ? `${DIMS.closedWidth.toFixed(1)} × ${DIMS.closedHeight.toFixed(1)} × ${DIMS.closedDepth.toFixed(1)} mm(닫힘)`
        : foldDeg >= 175
          ? `${DIMS.unfoldedWidth.toFixed(1)} × ${DIMS.unfoldedHeight.toFixed(1)} × ${DIMS.unfoldedBodyDepth.toFixed(1)} mm(펼침)`
          : `닫힘 11.3 mm / 펼침 5.2 mm(현재 ${foldDeg}°)`;

    this.summaryBodyEl.innerHTML = `
      <div><dt>외형</dt><dd>${finishSpec.nameZh} (${finishSpec.nameEn})</dd></div>
      <div><dt>용량</dt><dd>${st.storage}</dd></div>
      <div><dt>크기</dt><dd>${dimText}</dd></div>
      <div><dt>칩/무게</dt><dd>A20 Pro · ${DIMS.weightGrams} g · IP68</dd></div>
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
          meta.evidenceLevel === '공식 확인'
            ? 'ev-official'
            : meta.evidenceLevel === '사진 확인'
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
            <button type="button" class="inspector-close" id="btn-close-inspector" aria-label="선택 취소">✕</button>
          </div>
          <div class="inspector-body">
            <p><strong>실제 기능:</strong>${meta.functionDesc}</p>
            <p><strong>확인된 구조:</strong>${meta.confirmedDetail}</p>
            <p class="inspector-approx"><strong>도식 설명:</strong>${meta.approximationNote}</p>
            <p class="inspector-ref">근거 출처:${meta.sourceRef}</p>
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
