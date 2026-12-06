import './styles/main.css';
import { TiangongAssembly } from './models/tiangongAssembly';
import { buildCleanStationGlb } from './scene/glbExporter';
import { SceneController } from './scene/sceneController';
import { HudController } from './ui/hudController';

function bootstrap(): void {
  const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement | null;
  const calloutLayer = document.getElementById('callout-layer');
  if (!canvas || !calloutLayer) {
    throw new Error('Missing #webgl-canvas or #callout-layer in index.html');
  }

  const assembly = new TiangongAssembly();
  let hud: HudController | null = null;

  const sceneCtrl = new SceneController(canvas, calloutLayer, assembly, {
    onSelectPart: (partId) => {
      hud?.selectPart(partId);
    },
    onHoverPart: (partId, clientX, clientY) => {
      hud?.updateHoverTooltip(partId, clientX, clientY);
    }
  });

  hud = new HudController(assembly, sceneCtrl);

  // Expose lightweight debug handle for automated verification & power users
  (window as unknown as Record<string, unknown>).__TIANGONG__ = {
    assembly,
    sceneCtrl,
    hud,
    buildCleanStationGlb: (partId?: string) => buildCleanStationGlb(assembly, partId)
  };

  window.addEventListener('beforeunload', () => {
    sceneCtrl.dispose();
    assembly.dispose();
  });
}

bootstrap();
