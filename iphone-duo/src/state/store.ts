import {
  FinishId,
  LightingPresetId,
  ScreenModeId,
  StorageId,
  WallpaperId,
  FINISH_SPECS,
  STORAGE_OPTIONS
} from '../config/specs';

export const STORAGE_KEY = 'duo_folding_realm_prefs_v1';

export type AnimationPhase =
  | 'idle'
  | 'folding'
  | 'exploding'
  | 'assembling'
  | 'unfolding_for_explode'
  | 'assembling_for_fold';

export interface PersistedPrefs {
  finish: FinishId;
  storage: StorageId;
  lighting: LightingPresetId;
  screenOn: boolean;
  screenMode: ScreenModeId;
  screenBrightness: number; // 0.35 - 1.25 visual simulation multiplier
  wallpaper: WallpaperId;
  customWallpaperDataUrl: string | null;
  dualScreenPreview: boolean;
}

export interface AppState extends PersistedPrefs {
  // Target state (driven by user controls / presets)
  targetFoldAngle: number;      // 0 (closed) - 180 (flat)
  targetExplode: number;        // 0 (assembled) - 1 (fully exploded)
  // Current live rendered state (owned ONLY by AnimationController)
  currentFoldAngle: number;
  currentExplode: number;
  phase: AnimationPhase;
  autoFoldDemo: boolean;
  autoTurntable: boolean;
  showLabels: boolean;
  selectedPartId: string | null;
  activePhotoIndex: number;
  demoCardExpanded: boolean;
  activeCameraPreset: string;
  storageNotice: string | null;
}

export const DEFAULT_PREFS: PersistedPrefs = {
  finish: 'night-sky',
  storage: '512GB',
  lighting: 'soft-studio',
  screenOn: true,
  screenMode: 'lock',
  screenBrightness: 1.0,
  wallpaper: 'dusk-dunes',
  customWallpaperDataUrl: null,
  dualScreenPreview: false
};

const VALID_LIGHTING: LightingPresetId[] = ['soft-studio', 'dark-monolith', 'raking-key'];
const VALID_SCREEN_MODES: ScreenModeId[] = ['lock', 'home', 'camera'];
const VALID_WALLPAPERS: WallpaperId[] = ['dusk-dunes', 'dawn-dunes', 'archway', 'titanium-aurora', 'custom'];

function sanitizePrefs(raw: unknown): PersistedPrefs {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PREFS };
  const obj = raw as Record<string, unknown>;
  const finish: FinishId =
    typeof obj.finish === 'string' && obj.finish in FINISH_SPECS
      ? (obj.finish as FinishId)
      : DEFAULT_PREFS.finish;
  const storage: StorageId =
    typeof obj.storage === 'string' && STORAGE_OPTIONS.includes(obj.storage as StorageId)
      ? (obj.storage as StorageId)
      : DEFAULT_PREFS.storage;
  const lighting: LightingPresetId =
    typeof obj.lighting === 'string' && VALID_LIGHTING.includes(obj.lighting as LightingPresetId)
      ? (obj.lighting as LightingPresetId)
      : DEFAULT_PREFS.lighting;
  const screenMode: ScreenModeId =
    typeof obj.screenMode === 'string' && VALID_SCREEN_MODES.includes(obj.screenMode as ScreenModeId)
      ? (obj.screenMode as ScreenModeId)
      : DEFAULT_PREFS.screenMode;
  const screenOn = typeof obj.screenOn === 'boolean' ? obj.screenOn : DEFAULT_PREFS.screenOn;
  const screenBrightness =
    typeof obj.screenBrightness === 'number' && Number.isFinite(obj.screenBrightness)
      ? Math.max(0.35, Math.min(1.25, obj.screenBrightness))
      : DEFAULT_PREFS.screenBrightness;
  let wallpaper: WallpaperId =
    typeof obj.wallpaper === 'string' && VALID_WALLPAPERS.includes(obj.wallpaper as WallpaperId)
      ? (obj.wallpaper as WallpaperId)
      : DEFAULT_PREFS.wallpaper;
  const customWallpaperDataUrl =
    typeof obj.customWallpaperDataUrl === 'string' && obj.customWallpaperDataUrl.startsWith('data:image/')
      ? obj.customWallpaperDataUrl
      : null;
  if (wallpaper === 'custom' && !customWallpaperDataUrl) {
    wallpaper = DEFAULT_PREFS.wallpaper;
  }
  const dualScreenPreview =
    typeof obj.dualScreenPreview === 'boolean' ? obj.dualScreenPreview : DEFAULT_PREFS.dualScreenPreview;

  return {
    finish,
    storage,
    lighting,
    screenOn,
    screenMode,
    screenBrightness,
    wallpaper,
    customWallpaperDataUrl,
    dualScreenPreview
  };
}

type Listener = (state: Readonly<AppState>, changedKeys: Set<keyof AppState>) => void;

export class StateStore {
  private state: AppState;
  private listeners = new Set<Listener>();
  private storageAvailable = true;

  constructor() {
    const { prefs, notice } = this.loadPrefs();
    // Initial hero posture: 122° half-open showcasing both folding silhouette and inner screen!
    const initialFold = 122;
    this.state = {
      ...prefs,
      targetFoldAngle: initialFold,
      targetExplode: 0,
      currentFoldAngle: initialFold,
      currentExplode: 0,
      phase: 'idle',
      autoFoldDemo: false,
      autoTurntable: false,
      showLabels: true,
      selectedPartId: null,
      activePhotoIndex: 0,
      demoCardExpanded: false,
      activeCameraPreset: 'hero',
      storageNotice: notice
    };
  }

  private loadPrefs(): { prefs: PersistedPrefs; notice: string | null } {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { prefs: { ...DEFAULT_PREFS }, notice: null };
      const parsed = JSON.parse(raw);
      return { prefs: sanitizePrefs(parsed), notice: null };
    } catch {
      this.storageAvailable = false;
      return {
        prefs: { ...DEFAULT_PREFS },
        notice: '현재 브라우저 환경에서 로컬 저장소가 제한되어 기본 설정은 이번 세션에서만 유효합니다.'
      };
    }
  }

  private persistPrefs(): void {
    const payload: PersistedPrefs = {
      finish: this.state.finish,
      storage: this.state.storage,
      lighting: this.state.lighting,
      screenOn: this.state.screenOn,
      screenMode: this.state.screenMode,
      screenBrightness: this.state.screenBrightness,
      wallpaper: this.state.wallpaper,
      customWallpaperDataUrl: this.state.customWallpaperDataUrl,
      dualScreenPreview: this.state.dualScreenPreview
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      this.storageAvailable = true;
      if (this.state.storageNotice) {
        this.state.storageNotice = null;
      }
    } catch {
      // Retry without custom image if quota exceeded
      if (payload.customWallpaperDataUrl) {
        try {
          const fallbackPayload: PersistedPrefs = {
            ...payload,
            wallpaper: payload.wallpaper === 'custom' ? DEFAULT_PREFS.wallpaper : payload.wallpaper,
            customWallpaperDataUrl: null
          };
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallbackPayload));
          this.state.storageNotice = '로컬 배경화면 용량이 저장소 할당량을 초과했습니다. 다른 설정은 저장되었고 사용자 지정 배경화면은 이번 세션에서만 유효합니다.';
          return;
        } catch {
          // fall through
        }
      }
      this.storageAvailable = false;
      this.state.storageNotice = '로컬 저장소를 사용할 수 없거나 가득 차서 이번 설정 변경을 저장할 수 없습니다.';
    }
  }

  get(): Readonly<AppState> {
    return this.state;
  }

  isStorageAvailable(): boolean {
    return this.storageAvailable;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  update(patch: Partial<AppState>, persist = false): void {
    const changed = new Set<keyof AppState>();
    for (const k of Object.keys(patch) as (keyof AppState)[]) {
      const nextVal = patch[k];
      if (nextVal !== undefined && this.state[k] !== nextVal) {
        (this.state as unknown as Record<string, unknown>)[k] = nextVal;
        changed.add(k);
      }
    }
    if (persist) {
      const prevNotice = this.state.storageNotice;
      this.persistPrefs();
      if (this.state.storageNotice !== prevNotice) {
        changed.add('storageNotice');
      }
    }
    if (changed.size > 0) {
      this.listeners.forEach((fn) => fn(this.state, changed));
    }
  }

  /**
   * User requests a new fold angle (0° - 180°).
   * Cancels auto fold demo immediately. Coordination rules (assemble first if exploded > 0)
   * are enforced continuously by AnimationController.
   */
  requestFoldAngle(angleDeg: number): void {
    const clamped = Math.max(0, Math.min(180, angleDeg));
    const patch: Partial<AppState> = {
      targetFoldAngle: clamped,
      autoFoldDemo: false
    };
    if (clamped < 179.5 && this.state.targetExplode > 0) {
      patch.targetExplode = 0;
    }
    this.update(patch);
  }

  /**
   * User requests a new explode progress (0 - 1).
   * Cancels auto fold demo. If > 0, targetFoldAngle becomes 180° so AnimationController
   * smoothly unfolds to 180° first before separating components.
   */
  requestExplode(progress: number): void {
    const clamped = Math.max(0, Math.min(1, progress));
    const patch: Partial<AppState> = {
      targetExplode: clamped,
      autoFoldDemo: false
    };
    if (clamped > 0.001 && this.state.targetFoldAngle < 180) {
      patch.targetFoldAngle = 180;
    }
    this.update(patch);
  }

  /**
   * Resets ONLY this page's saved localStorage key (never calls localStorage.clear()).
   */
  resetDefaults(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      this.storageAvailable = true;
    } catch {
      this.storageAvailable = false;
    }
    this.update({
      ...DEFAULT_PREFS,
      targetFoldAngle: 122,
      targetExplode: 0,
      autoFoldDemo: false,
      autoTurntable: false,
      showLabels: true,
      selectedPartId: null,
      activePhotoIndex: 0,
      demoCardExpanded: false,
      activeCameraPreset: 'hero',
      storageNotice: this.storageAvailable ? null : '로컬 저장소가 제한되어 현재 페이지 상태를 초기화했습니다.'
    });
  }
}
