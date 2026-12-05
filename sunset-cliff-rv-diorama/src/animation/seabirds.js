import * as THREE from 'three';
import { createToonMaterial, createCelMesh } from '../materials/toonSystem.js';

/**
 * Builds graceful Japanese anime seagulls that occasionally glide & soar
 * across the sea cliff, cove, and distant lighthouse sky (海鸟偶尔掠过).
 */
export function buildSeabirds(scene) {
  const group = new THREE.Group();
  group.name = 'Seabirds';

  const bodyMat = createToonMaterial({
    color: 0xfbf5ec,
    rimStrength: 0.6,
    rimColor: 0xffb368,
  });
  const wingTipMat = createToonMaterial({
    color: 0x454966,
    rimStrength: 0.3,
  });
  const beakMat = createToonMaterial({ color: 0xf09d42 });

  function createSeagullMesh(scale = 1.0) {
    const bird = new THREE.Group();
    bird.scale.setScalar(scale);

    // Sleek streamlined anime gull torso
    bird.add(
      createCelMesh(new THREE.ConeGeometry(0.085, 0.44, 7), bodyMat, {
        outline: 0.012,
        rotation: [Math.PI / 2, 0, 0],
        position: [0, 0, -0.04],
      })
    );
    bird.add(
      createCelMesh(new THREE.SphereGeometry(0.085, 8, 7), bodyMat, {
        outline: 0.012,
        position: [0, 0.01, 0.14],
        scale: [0.95, 0.88, 1.15],
      })
    );
    // Tiny orange beak
    bird.add(
      createCelMesh(new THREE.ConeGeometry(0.024, 0.11, 5), beakMat, {
        outline: 0.0,
        position: [0, 0.0, 0.25],
        rotation: [Math.PI / 2, 0, 0],
      })
    );

    // Articulated left & right curved gull wings
    const makeWing = (sign) => {
      const pivot = new THREE.Group();
      pivot.position.set(sign * 0.05, 0.03, 0.05);
      // Inner wing panel
      pivot.add(
        createCelMesh(new THREE.BoxGeometry(0.32, 0.025, 0.14), bodyMat, {
          outline: 0.01,
          position: [sign * 0.16, 0.02, -0.02],
          rotation: [0, sign * -0.14, sign * 0.14],
        })
      );
      // Swept outer wingtip with dusky slate-grey feathers
      pivot.add(
        createCelMesh(new THREE.BoxGeometry(0.28, 0.02, 0.10), wingTipMat, {
          outline: 0.009,
          position: [sign * 0.42, -0.01, -0.09],
          rotation: [0, sign * -0.34, sign * -0.18],
        })
      );
      return pivot;
    };

    const leftWing = makeWing(-1);
    const rightWing = makeWing(1);
    bird.add(leftWing, rightWing);
    return { bird, leftWing, rightWing };
  }

  // 4 staggered wide gliding trajectories so birds naturally appear & sweep past occasionally
  const birdConfigs = [
    {
      scale: 0.92,
      center: new THREE.Vector3(4.5, 9.2, -2.0),
      rx: 12.5,
      rz: 10.5,
      speed: 0.16,
      phase: 0.3,
      altAmp: 0.85,
      flapSpeed: 5.2,
    },
    {
      scale: 0.82,
      center: new THREE.Vector3(6.2, 8.4, -3.5),
      rx: 10.8,
      rz: 9.2,
      speed: 0.16,
      phase: 0.62, // Wingman trailing smoothly behind Bird 1
      altAmp: 0.72,
      flapSpeed: 5.4,
    },
    {
      scale: 0.78,
      center: new THREE.Vector3(1.5, 10.6, 2.5),
      rx: 14.5,
      rz: 12.0,
      speed: -0.13,
      phase: 2.8,
      altAmp: 1.05,
      flapSpeed: 4.8,
    },
    {
      scale: 0.72,
      center: new THREE.Vector3(7.5, 7.6, 1.0),
      rx: 9.5,
      rz: 11.2,
      speed: 0.19,
      phase: 4.5,
      altAmp: 0.65,
      flapSpeed: 5.6,
    },
  ];

  const birds = birdConfigs.map((cfg) => {
    const built = createSeagullMesh(cfg.scale);
    group.add(built.bird);
    return { ...built, ...cfg, prevPos: new THREE.Vector3() };
  });

  scene.add(group);

  const curPos = new THREE.Vector3();
  const nextPos = new THREE.Vector3();

  function samplePath(b, t, target) {
    const a = t * b.speed + b.phase;
    const x = b.center.x + Math.cos(a) * b.rx + Math.sin(a * 2.0) * 1.4;
    const z = b.center.z + Math.sin(a) * b.rz;
    const y = b.center.y + Math.sin(a * 2.0 + 0.5) * b.altAmp;
    target.set(x, y, z);
    return target;
  }

  return {
    group,
    update(elapsed) {
      for (const b of birds) {
        samplePath(b, elapsed, curPos);
        samplePath(b, elapsed + 0.08, nextPos);
        b.bird.position.copy(curPos);

        // Smooth heading & natural banking lean along the curve
        b.bird.lookAt(nextPos);
        const bank = Math.sin(elapsed * b.speed + b.phase) * 0.22 * Math.sign(b.speed);
        b.bird.rotateZ(bank);

        // Alternate between peaceful soaring glide and occasional relaxed wing beats!
        const glideCycle = Math.sin(elapsed * 0.75 + b.phase * 2.0);
        const flapEnvelope = Math.max(0, (glideCycle - 0.15) / 0.85);
        const flapAngle =
          Math.sin(elapsed * b.flapSpeed + b.phase) * 0.42 * flapEnvelope + 0.08;
        b.leftWing.rotation.z = -flapAngle;
        b.rightWing.rotation.z = flapAngle;
      }
    },
  };
}
