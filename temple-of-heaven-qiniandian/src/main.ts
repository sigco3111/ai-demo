import './styles.css';
import * as THREE from 'three';
import { SceneManager } from './core/SceneManager';
import { createProceduralMaterials } from './textures/ProceduralTextures';
import { buildQiniandian } from './builders/QiniandianBuilder';
import { buildEnvironment } from './builders/EnvironmentBuilder';
import { ExplodeController } from './animation/ExplodeController';
import { UIController } from './ui/UIController';

function bootstrap(): void {
  const host = document.getElementById('canvas-host');
  if (!host) {
    throw new Error('Missing #canvas-host container element.');
  }

  const sceneManager = new SceneManager(host);
  const materialBundle = createProceduralMaterials();

  let uiController: UIController | null = null;
  const explodeController = new ExplodeController(2.45, (progress, isExploded) => {
    uiController?.syncExplodeUI(progress, isExploded);
  });

  // Procedurally build the entire Hall of Prayer for Good Harvests and sanctuary environment
  const monument = buildQiniandian(materialBundle.palette, explodeController);
  const environment = buildEnvironment(materialBundle.palette);

  sceneManager.scene.add(environment);
  sceneManager.scene.add(monument);

  uiController = new UIController(sceneManager, explodeController);

  // Render loop with capped delta to guarantee smooth transitions across tab switches
  const clock = new THREE.Clock();
  let animationFrameId = 0;

  const animate = () => {
    animationFrameId = window.requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    explodeController.update(delta);
    sceneManager.update(delta, elapsed);
    sceneManager.render();
  };

  animate();

  // Clean disposal on page teardown
  window.addEventListener('beforeunload', () => {
    window.cancelAnimationFrame(animationFrameId);
    uiController?.dispose();
    materialBundle.dispose();
    sceneManager.dispose();
  });
}

bootstrap();
