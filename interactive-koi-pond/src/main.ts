import './styles.css';
import { PondAudio } from './audio/PondAudio';
import { PondEngine } from './scene/PondEngine';
import { PondUI } from './ui/PondUI';

function bootstrap(): void {
  const canvas = document.getElementById('pond-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');
  if (!canvas || !uiRoot) return;

  const audio = new PondAudio();
  let ui: PondUI | null = null;
  let engine: PondEngine | null = null;

  engine = new PondEngine(canvas, {
    onFishCountChange: (count) => {
      ui?.updateFishCount(count);
    },
    onSplash: (intensity) => {
      audio.playSplash(intensity);
    },
    onWaterRipple: (intensity, musical) => {
      if (musical) {
        audio.playMusicalDrop(intensity);
      }
    },
    onRainDrop: () => {
      audio.playRainDrop();
    },
    onSwimEnergy: (energy, fishCount) => {
      if (!engine) return;
      audio.updateAmbience(
        energy,
        fishCount,
        engine.getRainIntensity(),
        engine.getWhirlpoolStrength(),
      );
    },
  });

  ui = new PondUI(uiRoot, engine, audio);
  ui.updateFishCount(engine.getFishCount());

  // Clean up neatly on HMR or page unload
  window.addEventListener('beforeunload', () => {
    engine?.dispose();
    audio.dispose();
  });
}

bootstrap();
