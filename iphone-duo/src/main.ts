import './styles/main.css';
import { WallpaperId } from './config/specs';
import { BUILTIN_WALLPAPERS, ScreenHitZone, ScreenRenderer } from './screen/screenRenderer';
import { StateStore } from './state/store';
import { ViewportController } from './interaction/viewportController';
import { AppUI } from './ui/appUI';

declare global {
  interface Window {
    __DUO_APP__?: {
      store: StateStore;
      viewport: ViewportController;
      getAssemblyDrift: () => number;
    };
  }
}

function bootstrap(): void {
  const appEl = document.getElementById('app');
  const stageEl = document.getElementById('duo-stage');
  const fallbackEl = document.getElementById('duo-webgl-fallback');
  const fallbackMsgEl = document.getElementById('duo-webgl-error-msg');

  if (!appEl || !stageEl) return;

  const store = new StateStore();
  let ui: AppUI | null = null;

  const handleScreenAction = (action: ScreenHitZone['action']) => {
    const st = store.get();
    if (action === 'unlock') {
      store.update({ screenOn: true, screenMode: 'home' }, true);
      ui?.showToast('已解锁至网页模拟相册桌面');
    } else if (action === 'lock') {
      store.update({ screenMode: 'lock' }, true);
      ui?.showToast('已返回网页模拟锁屏');
    } else if (action === 'toggle-camera') {
      const next = st.screenMode === 'camera' ? 'home' : 'camera';
      store.update({ screenOn: true, screenMode: next }, true);
      ui?.showToast(next === 'camera' ? '已开启网页模拟相机预览' : '已返回模拟桌面');
    } else if (action === 'photo-next') {
      const count = ScreenRenderer.getPhotoCount();
      store.update({ activePhotoIndex: (st.activePhotoIndex + 1) % count });
    } else if (action === 'photo-prev') {
      const count = ScreenRenderer.getPhotoCount();
      store.update({ activePhotoIndex: (st.activePhotoIndex - 1 + count) % count });
    } else if (action === 'toggle-card') {
      store.update({ demoCardExpanded: !st.demoCardExpanded });
    } else if (action === 'cycle-wallpaper') {
      const ids: WallpaperId[] = BUILTIN_WALLPAPERS.map((w) => w.id);
      const curIdx = ids.indexOf(st.wallpaper);
      const nextWall = ids[(curIdx + 1) % ids.length];
      store.update({ wallpaper: nextWall }, true);
      ui?.showToast('已切换并同步内外屏壁纸');
    }
  };

  const handleSideButtonPress = () => {
    const nextOn = !store.get().screenOn;
    store.update({ screenOn: nextOn }, true);
    ui?.showToast(nextOn ? '侧边触控 ID 按键：已唤醒屏幕' : '侧边按键：已息屏');
  };

  const handleWebGLError = (msg: string) => {
    if (fallbackEl && fallbackMsgEl) {
      fallbackMsgEl.textContent = msg;
      fallbackEl.hidden = false;
    }
  };

  const viewport = new ViewportController(stageEl, store, {
    onScreenAction: handleScreenAction,
    onSideButtonPress: handleSideButtonPress,
    onWebGLError: handleWebGLError
  });

  ui = new AppUI(appEl, store, viewport);

  window.__DUO_APP__ = {
    store,
    viewport,
    getAssemblyDrift: () => viewport.assembly?.getAssemblyDriftError() ?? 0
  };

  window.addEventListener('beforeunload', () => {
    viewport.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
