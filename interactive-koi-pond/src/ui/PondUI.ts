import { KOI_VARIETIES, type KoiVariety, type KoiVarietyMeta } from '../types';
import { PondEngine } from '../scene/PondEngine';
import { PondAudio } from '../audio/PondAudio';
import { renderKoiSvg } from './koiArt';

/**
 * Interactive HUD & Koi Dock Controller (100% English labels & buttons):
 *  - Bottom semi-transparent frosted dock with 4 varieties: Kohaku, Showa, Golden Ogon, Platinum
 *  - Click card to drop into pond; Drag from card to pick exact drop coordinates with live 3D reticle
 *  - Top controls: Rain, Whirlpool, Calm, Clear pond, Sound, Hide UI (clean screen-recording mode)
 *  - Keyboard shortcuts: H or Escape restores/toggles hidden UI
 */
export class PondUI {
  private readonly root: HTMLElement;
  private readonly engine: PondEngine;
  private readonly audio: PondAudio;

  private hudEl!: HTMLElement;
  private dockEl!: HTMLElement;
  private fishCountEl!: HTMLElement;
  private hintEl!: HTMLElement;
  private toastEl!: HTMLElement;
  private restoreBtn!: HTMLButtonElement;

  private rainBtn!: HTMLButtonElement;
  private whirlBtn!: HTMLButtonElement;
  private soundBtn!: HTMLButtonElement;

  private dragGhostEl!: HTMLElement;
  private dragState: {
    pointerId: number;
    meta: KoiVarietyMeta;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    isDragging: boolean;
    angleDeg: number;
  } | null = null;

  private uiHidden = false;
  private toastTimer: number | null = null;
  private hintDismissed = false;

  constructor(root: HTMLElement, engine: PondEngine, audio: PondAudio) {
    this.root = root;
    this.engine = engine;
    this.audio = audio;

    this.render();
    this.bindEvents();
  }

  private render(): void {
    this.root.innerHTML = `
      <div class="hud-layer" id="hud-layer">
        <header class="top-bar">
          <div class="pond-brand" aria-live="polite">
            <div class="brand-title-row">
              <h1 class="brand-title">锦鲤池</h1>
              <span class="brand-dot" aria-hidden="true"></span>
              <span class="fish-count" id="fish-count">6 条锦鲤</span>
            </div>
            <p class="brand-hint" id="brand-hint">拖动锦鲤投放到水中，或轻触水面荡起涟漪</p>
          </div>

          <nav class="control-bar" aria-label="锦鲤池控制">
            <button type="button" class="ctrl-btn" id="btn-rain" aria-pressed="false" title="切换降雨">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <path d="M5.5 11.5C3.8 11.5 2.5 10.2 2.5 8.6C2.5 7.1 3.6 5.9 5.1 5.7C5.7 3.9 7.4 2.7 9.4 2.7C11.9 2.7 13.9 4.6 14 7.1C15.7 7.3 17 8.7 17 10.4C17 11 16.8 11.5 16.5 11.5" />
                  <path d="M6.5 14L5.5 17M10.5 14L9.5 17M14.5 14L13.5 17" />
                </svg>
              </span>
              <span>下雨</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-whirlpool" aria-pressed="false" title="切换可移动漩涡">
              <span class="ctrl-icon icon-spin-able" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <path d="M10 10C10 8.8 11.1 8.1 12.1 8.6C13.6 9.3 13.8 11.6 12.4 12.8C10.5 14.5 7.4 13.9 6.3 11.7C4.8 8.8 6.4 5.1 9.6 4.2C13.3 3.2 17 5.9 17.3 9.7" />
                  <path d="M10 10C10 11.2 8.9 11.9 7.9 11.4" />
                </svg>
              </span>
              <span>漩涡</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-calm" title="平息水面与天气">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <path d="M2.5 8.5C4.5 7 6.5 7 8.5 8.5C10.5 10 12.5 10 14.5 8.5C15.6 7.7 16.6 7.5 17.5 7.8" />
                  <path d="M2.5 13C4.5 11.5 6.5 11.5 8.5 13C10.5 14.5 12.5 14.5 14.5 13C15.6 12.2 16.6 12 17.5 12.3" />
                </svg>
              </span>
              <span>平静</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-clear" title="清空池中所有锦鲤">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                  <circle cx="10" cy="10" r="6.8" />
                  <path d="M7.5 7.5L12.5 12.5M12.5 7.5L7.5 12.5" />
                </svg>
              </span>
              <span>清空鱼池</span>
            </button>

            <span class="ctrl-divider" aria-hidden="true"></span>

            <button type="button" class="ctrl-btn" id="btn-sound" aria-pressed="false" title="开关水声与环境音效">
              <span class="ctrl-icon" id="sound-icon" aria-hidden="true">
                ${this.getSoundIconSvg(false)}
              </span>
              <span>音效</span>
            </button>

            <button type="button" class="ctrl-btn" id="btn-hide-ui" title="隐藏界面，便于录屏 (H)">
              <span class="ctrl-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2.6 10C4.3 6.8 6.9 5.2 10 5.2C13.1 5.2 15.7 6.8 17.4 10C15.7 13.2 13.1 14.8 10 14.8C6.9 14.8 4.3 13.2 2.6 10Z" />
                  <circle cx="10" cy="10" r="2.2" />
                  <path d="M3.5 16.5L16.5 3.5" />
                </svg>
              </span>
              <span>隐藏界面</span>
            </button>
          </nav>
        </header>

        <section class="koi-dock-wrap" aria-label="选择锦鲤品种">
          <div class="koi-dock" id="koi-dock">
            ${KOI_VARIETIES.map(
              (v) => `
              <button
                type="button"
                class="koi-card"
                data-variety="${v.id}"
                style="--card-accent: ${v.accentColor}"
                aria-label="投放${v.name}锦鲤，点击投放或拖动至水面指定位置"
              >
                <span class="koi-card-art">
                  ${renderKoiSvg(v.id, 'card')}
                </span>
                <span class="koi-card-info">
                  <span class="koi-card-name">${v.name}</span>
                  <span class="koi-card-sub">${v.subtitle}</span>
                </span>
              </button>
            `,
            ).join('')}
          </div>
        </section>
      </div>

      <button
        type="button"
        class="restore-ui-btn"
        id="btn-restore-ui"
        aria-label="显示界面"
        title="显示界面 (H)"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2.6 10C4.3 6.8 6.9 5.2 10 5.2C13.1 5.2 15.7 6.8 17.4 10C15.7 13.2 13.1 14.8 10 14.8C6.9 14.8 4.3 13.2 2.6 10Z" />
          <circle cx="10" cy="10" r="2.2" />
        </svg>
        <span>显示界面</span>
      </button>

      <div class="pond-toast" id="pond-toast" role="status" aria-live="polite"></div>
      <div class="drag-ghost" id="drag-ghost" aria-hidden="true"></div>
    `;

    this.hudEl = this.root.querySelector('#hud-layer')!;
    this.dockEl = this.root.querySelector('#koi-dock')!;
    this.fishCountEl = this.root.querySelector('#fish-count')!;
    this.hintEl = this.root.querySelector('#brand-hint')!;
    this.toastEl = this.root.querySelector('#pond-toast')!;
    this.restoreBtn = this.root.querySelector('#btn-restore-ui')!;
    this.rainBtn = this.root.querySelector('#btn-rain')!;
    this.whirlBtn = this.root.querySelector('#btn-whirlpool')!;
    this.soundBtn = this.root.querySelector('#btn-sound')!;
    this.dragGhostEl = this.root.querySelector('#drag-ghost')!;
  }

  private getSoundIconSvg(on: boolean): string {
    if (on) {
      return `
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3.5 8H6.5L10.8 4.5V15.5L6.5 12H3.5V8Z" />
          <path d="M13.5 7.4C14.6 8.6 14.6 11.4 13.5 12.6" />
          <path d="M15.8 5.2C17.8 7.6 17.8 12.4 15.8 14.8" />
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3.5 8H6.5L10.8 4.5V15.5L6.5 12H3.5V8Z" />
        <path d="M13.5 8L17.2 12M17.2 8L13.5 12" />
      </svg>
    `;
  }

  public updateFishCount(count: number): void {
    this.fishCountEl.textContent = count === 0 ? '空池' : `${count} 条锦鲤`;
  }

  private dismissHint(): void {
    if (this.hintDismissed) return;
    this.hintDismissed = true;
    this.hintEl.classList.add('is-dismissed');
  }

  private showToast(message: string, durationMs = 2400): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastEl.textContent = message;
    this.toastEl.classList.add('is-visible');
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
      this.toastTimer = null;
    }, durationMs);
  }

  private setUiHidden(hidden: boolean): void {
    this.uiHidden = hidden;
    this.hudEl.classList.toggle('is-hidden', hidden);
    this.restoreBtn.classList.toggle('is-visible', hidden);
    if (hidden) {
      this.showToast('界面已隐藏 — 点击右上角或按 H 键恢复', 2200);
    } else {
      this.toastEl.classList.remove('is-visible');
    }
  }

  private bindEvents(): void {
    // -----------------------------------------------------------------------
    // TOP CONTROL BAR BUTTONS
    // -----------------------------------------------------------------------
    this.rainBtn.addEventListener('click', () => {
      this.dismissHint();
      const active = this.engine.toggleRain();
      this.rainBtn.classList.toggle('is-active', active);
      this.rainBtn.setAttribute('aria-pressed', String(active));
    });

    this.whirlBtn.addEventListener('click', () => {
      this.dismissHint();
      const active = this.engine.toggleWhirlpool();
      this.whirlBtn.classList.toggle('is-active', active);
      this.whirlBtn.setAttribute('aria-pressed', String(active));
      if (active) {
        this.showToast('按住漩涡中心拖动即可移动位置', 2600);
      }
    });

    this.root.querySelector('#btn-calm')!.addEventListener('click', () => {
      this.dismissHint();
      this.engine.triggerCalm();
      this.rainBtn.classList.remove('is-active');
      this.rainBtn.setAttribute('aria-pressed', 'false');
      this.whirlBtn.classList.remove('is-active');
      this.whirlBtn.setAttribute('aria-pressed', 'false');
      this.showToast('水面已恢复平静', 1600);
    });

    this.root.querySelector('#btn-clear')!.addEventListener('click', () => {
      this.dismissHint();
      this.engine.clearPond();
    });

    this.soundBtn.addEventListener('click', async () => {
      this.dismissHint();
      const enabled = await this.audio.toggle();
      this.soundBtn.classList.toggle('is-active', enabled);
      this.soundBtn.setAttribute('aria-pressed', String(enabled));
      const iconHost = this.root.querySelector('#sound-icon');
      if (iconHost) {
        iconHost.innerHTML = this.getSoundIconSvg(enabled);
      }
    });

    this.root.querySelector('#btn-hide-ui')!.addEventListener('click', () => {
      this.setUiHidden(true);
    });

    this.restoreBtn.addEventListener('click', () => {
      this.setUiHidden(false);
    });

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        this.setUiHidden(!this.uiHidden);
      } else if (e.key === 'Escape' && this.uiHidden) {
        this.setUiHidden(false);
      }
    });

    // -----------------------------------------------------------------------
    // KOI SELECTION CARDS: CLICK-TO-DROP + DRAG-TO-PLACE
    // -----------------------------------------------------------------------
    const cards = this.dockEl.querySelectorAll<HTMLButtonElement>('.koi-card');
    cards.forEach((card) => {
      const varietyId = card.dataset.variety as KoiVariety;
      const meta = KOI_VARIETIES.find((v) => v.id === varietyId)!;

      // Keyboard accessibility (Enter / Space drops koi cleanly)
      card.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.dismissHint();
          this.pulseCard(card);
          this.engine.spawnKoiAtRandom(meta.id);
        }
      });

      card.addEventListener('pointerdown', (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        card.setPointerCapture(e.pointerId);

        this.dragState = {
          pointerId: e.pointerId,
          meta,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          isDragging: false,
          angleDeg: 0,
        };
      });

      card.addEventListener('pointermove', (e: PointerEvent) => {
        const ds = this.dragState;
        if (!ds || ds.pointerId !== e.pointerId) return;

        const totalDist = Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY);
        if (!ds.isDragging && totalDist > 10) {
          ds.isDragging = true;
          this.dismissHint();
          card.classList.add('is-dragging-source');
          this.dragGhostEl.innerHTML = renderKoiSvg(ds.meta.id, 'ghost');
          this.dragGhostEl.classList.add('is-active');
        }

        if (ds.isDragging) {
          const dx = e.clientX - ds.lastX;
          const dy = e.clientY - ds.lastY;
          if (Math.hypot(dx, dy) > 1.5) {
            // Orient floating koi silhouette subtly along drag motion (SVG nose points up = -Y)
            const targetDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
            let delta = targetDeg - ds.angleDeg;
            while (delta > 180) delta -= 360;
            while (delta < -180) delta += 360;
            ds.angleDeg += delta * 0.28;
          }
          ds.lastX = e.clientX;
          ds.lastY = e.clientY;

          this.dragGhostEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) rotate(${ds.angleDeg.toFixed(1)}deg)`;

          const overDock = this.isPointOverDock(e.clientX, e.clientY);
          this.dragGhostEl.classList.toggle('is-over-dock', overDock);
          this.engine.updateDragTargetPreview(!overDock, e.clientX, e.clientY, ds.meta.accentColor);
        }
      });

      const finishCardPointer = (e: PointerEvent, cancelled: boolean) => {
        const ds = this.dragState;
        if (!ds || ds.pointerId !== e.pointerId) return;
        this.dragState = null;

        card.classList.remove('is-dragging-source');
        this.dragGhostEl.classList.remove('is-active', 'is-over-dock');
        this.engine.updateDragTargetPreview(false);

        if (cancelled) return;

        this.dismissHint();
        if (ds.isDragging) {
          // Drop at exact dragged position unless released back inside dock
          if (!this.isPointOverDock(e.clientX, e.clientY)) {
            // Convert ghost screen orientation to world heading (nose at +Z, heading = atan2(vx, vz))
            const rad = (ds.angleDeg * Math.PI) / 180;
            // Screen up (-Y) corresponds to world -Z, right (+X) to world +X
            const headingHint = Math.atan2(Math.sin(rad), -Math.cos(rad));
            this.engine.spawnKoiAtClientPoint(ds.meta.id, e.clientX, e.clientY, headingHint);
          }
        } else {
          // Crisp click / tap -> drop at a natural open pond spot
          this.pulseCard(card);
          this.engine.spawnKoiAtRandom(ds.meta.id);
        }
      };

      card.addEventListener('pointerup', (e) => finishCardPointer(e, false));
      card.addEventListener('pointercancel', (e) => finishCardPointer(e, true));
    });
  }

  private pulseCard(card: HTMLButtonElement): void {
    card.classList.remove('is-spawned');
    void card.offsetWidth;
    card.classList.add('is-spawned');
    window.setTimeout(() => card.classList.remove('is-spawned'), 360);
  }

  private isPointOverDock(clientX: number, clientY: number): boolean {
    const rect = this.dockEl.getBoundingClientRect();
    const pad = 6;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  }
}
