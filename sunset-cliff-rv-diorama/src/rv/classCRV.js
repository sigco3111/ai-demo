import * as THREE from 'three';
import { createToonMaterial, createCelMesh, createGlowTexture } from '../materials/toonSystem.js';
import {
  createWoodPlankTexture,
  createDashboardTexture,
  createTileBacksplashTexture,
  createQuiltTexture,
} from '../materials/textures.js';
import { getTerrainHeight } from '../environment/dioramaBase.js';

export const RV_TRANSFORM = {
  x: -3.25,
  z: -1.55,
  rotY: 0.2,
};

/**
 * Helper: converts a point in RV local space to world space so camp props
 * (awning, utility cables, groundsheet) attach with exact millimeter contact.
 */
export function rvLocalToWorld(lx, ly, lz, rvGroup) {
  rvGroup.updateMatrixWorld(true);
  return new THREE.Vector3(lx, ly, lz).applyMatrix4(rvGroup.matrixWorld);
}

/**
 * Builds the hero centerpiece Class-C RV (C型房车):
 * - Pop-up roof expanded with rolled-up canvas curtains
 * - Side slide-out bay extended on port (-X) side
 * - Real geometric window cutouts + crystal-clear subtle glass + open camper door
 * - Complete warm brightly-lit interior:
 *   cockpit dashboard/screen/gauges, dinette booth & table, kitchen sink/stove/kettle,
 *   retro fridge, overhead cabinets, cozy pop-up/alcove bed + breathing night light,
 *   slide-out sofa + loaded bookshelf.
 */
export function buildClassCRV(scene) {
  const rvGroup = new THREE.Group();
  rvGroup.name = 'ClassCRV';

  const groundY = getTerrainHeight(RV_TRANSFORM.x, RV_TRANSFORM.z);
  rvGroup.position.set(RV_TRANSFORM.x, groundY, RV_TRANSFORM.z);
  rvGroup.rotation.y = RV_TRANSFORM.rotY;

  // ==================== SHARED PALETTE MATERIALS ====================
  const bodyCreamMat = createToonMaterial({
    color: 0xf6eedf,
    rimStrength: 0.52,
    rimColor: 0xffb36c,
    specularStrength: 0.24,
    specularThreshold: 0.93,
  });
  const bodyAccentTealMat = createToonMaterial({
    color: 0x4b7e86,
    rimStrength: 0.44,
    rimColor: 0xffb670,
  });
  const bodyAccentCoralMat = createToonMaterial({
    color: 0xd96e4b,
    rimStrength: 0.45,
    rimColor: 0xffc67d,
  });
  const chassisDarkMat = createToonMaterial({
    color: 0x353246,
    rimStrength: 0.22,
  });
  const tireMat = createToonMaterial({
    color: 0x2a2736,
    rimStrength: 0.18,
  });
  const rimMetalMat = createToonMaterial({
    color: 0xd8d6df,
    rimStrength: 0.45,
    specularStrength: 0.4,
    specularThreshold: 0.88,
  });
  const frameDarkMat = createToonMaterial({
    color: 0x2e2a3d,
    rimStrength: 0.2,
  });
  const tentCanvasMat = createToonMaterial({
    color: 0xe6dac1,
    emissive: 0x3d2410,
    emissiveIntensity: 0.32,
    rimStrength: 0.42,
    rimColor: 0xffb870,
    side: THREE.DoubleSide,
  });
  const tentCurtainMat = createToonMaterial({
    color: 0x8da088,
    emissive: 0x231a0f,
    emissiveIntensity: 0.22,
    rimStrength: 0.35,
  });

  // Interior warm cozy materials (subtle warm emissive fill ensures vivid warm vs. cool contrast!)
  const intWallMat = createToonMaterial({
    color: 0xf7e7cc,
    emissive: 0x523115,
    emissiveIntensity: 0.42,
    interior: true,
    side: THREE.DoubleSide,
  });
  const oakWoodTex = createWoodPlankTexture({
    base: '#c9935b',
    alt: '#ba834c',
    grain: '#8f5d32',
    seam: '#6b4222',
    planks: 8,
    repeatX: 1,
    repeatY: 2,
  });
  const intFloorMat = createToonMaterial({
    color: 0xffffff,
    map: oakWoodTex,
    emissive: 0x442810,
    emissiveIntensity: 0.36,
    interior: true,
  });
  const cabinetWoodMat = createToonMaterial({
    color: 0xd8a66e,
    emissive: 0x452811,
    emissiveIntensity: 0.38,
    interior: true,
  });
  const counterWoodMat = createToonMaterial({
    color: 0xbe824c,
    emissive: 0x3b210d,
    emissiveIntensity: 0.34,
    interior: true,
  });
  const sofaFabricMat = createToonMaterial({
    color: 0xd47452,
    emissive: 0x421d0e,
    emissiveIntensity: 0.35,
    interior: true,
  });
  const dinetteCushionMat = createToonMaterial({
    color: 0x6f9b8c,
    emissive: 0x202d20,
    emissiveIntensity: 0.32,
    interior: true,
  });
  const cabSeatMat = createToonMaterial({
    color: 0xb98258,
    emissive: 0x351e0e,
    emissiveIntensity: 0.3,
    interior: true,
  });
  const fridgeMintMat = createToonMaterial({
    color: 0xaad4c6,
    emissive: 0x27352c,
    emissiveIntensity: 0.34,
    specularStrength: 0.25,
    interior: true,
  });
  const chromeMat = createToonMaterial({
    color: 0xe3e7ee,
    emissive: 0x28221a,
    emissiveIntensity: 0.22,
    specularStrength: 0.55,
    specularThreshold: 0.85,
    interior: true,
  });
  const brassKnobMat = createToonMaterial({
    color: 0xe8bc6b,
    emissive: 0x4d3411,
    emissiveIntensity: 0.35,
    interior: true,
  });

  // Crystal-clear anime window glass (minimal haze so interior stays vivid & sharp!)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbbe2ff,
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    metalness: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const addGlassPane = (w, h, pos, rot = [0, 0, 0], parent = rvGroup) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.renderOrder = 3;
    parent.add(m);
    return m;
  };

  // ==================== 1. UNDERBODY CHASSIS & 4 WHEELS ====================
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.15, 0.24, 5.95), chassisDarkMat, {
      outline: 0.018,
      position: [0, 0.48, 0.02],
    })
  );

  // 4 detailed wheels with anime rim caps & wheel arches
  const wheelCoords = [
    [-1.12, 0.42, 2.08],
    [1.12, 0.42, 2.08],
    [-1.12, 0.42, -1.68],
    [1.12, 0.42, -1.68],
  ];
  for (const [wx, wy, wz] of wheelCoords) {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);
    const tire = createCelMesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18),
      tireMat,
      { outline: 0.02, rotation: [0, 0, Math.PI / 2] }
    );
    wGroup.add(tire);
    const hub = createCelMesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.32, 14),
      rimMetalMat,
      { outline: 0.012, rotation: [0, 0, Math.PI / 2] }
    );
    wGroup.add(hub);
    const centerCap = createCelMesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10),
      bodyAccentTealMat,
      { outline: 0.0, rotation: [0, 0, Math.PI / 2] }
    );
    wGroup.add(centerCap);
    rvGroup.add(wGroup);
  }

  // Front & rear bumpers
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.38, 0.26, 0.28), chassisDarkMat, {
      outline: 0.02,
      edges: true,
      position: [0, 0.56, 3.22],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.44, 0.26, 0.24), chassisDarkMat, {
      outline: 0.02,
      edges: true,
      position: [0, 0.58, -3.08],
    })
  );

  // Pull-out metal entry step under camper door (+X side)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.42, 0.06, 0.78), chassisDarkMat, {
      outline: 0.014,
      edges: true,
      position: [1.42, 0.36, 0.96],
    })
  );

  // ==================== 2. FLOOR DECK & CAB HOOD ====================
  // Interior honey-oak main floor
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.44, 0.14, 5.75), intFloorMat, {
      outline: 0.0,
      position: [0, 0.65, -0.05],
    })
  );
  // Subtle runner rug down the cabin center aisle
  rvGroup.add(
    createCelMesh(
      new THREE.BoxGeometry(0.76, 0.02, 2.35),
      createToonMaterial({
        color: 0xe8b57d,
        emissive: 0x4a2e14,
        emissiveIntensity: 0.35,
        interior: true,
      }),
      { outline: 0.0, position: [-0.28, 0.73, -0.58] }
    )
  );

  // Front Engine Hood & Grille (z = +2.42 to +3.24)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.26, 0.76, 0.84), bodyCreamMat, {
      outline: 0.022,
      edges: true,
      edgeOpacity: 0.4,
      position: [0, 1.02, 2.8],
    })
  );
  // Sloped nose hood top cap
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.22, 0.14, 0.78), bodyCreamMat, {
      outline: 0.018,
      position: [0, 1.42, 2.74],
      rotation: [0.14, 0, 0],
    })
  );
  // Front radiator grille + retro warm headlights + amber turn signals
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.18, 0.3, 0.06), chassisDarkMat, {
      outline: 0.012,
      position: [0, 1.04, 3.23],
    })
  );
  // Horizontal chrome grille bars
  for (let g = -1; g <= 1; g++) {
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(1.06, 0.035, 0.08), rimMetalMat, {
        outline: 0.0,
        position: [0, 1.04 + g * 0.08, 3.24],
      })
    );
  }
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
  const turnAmberMat = new THREE.MeshBasicMaterial({ color: 0xffa43b });
  for (const sx of [-0.82, 0.82]) {
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.32, 0.2, 0.07), headlightMat, {
        outline: 0.012,
        position: [sx, 1.08, 3.23],
      })
    );
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.14, 0.14, 0.07), turnAmberMat, {
        outline: 0.01,
        position: [sx * 1.24, 1.08, 3.22],
      })
    );
  }
  // Japanese camper front license plate
  rvGroup.add(
    createCelMesh(
      new THREE.BoxGeometry(0.42, 0.2, 0.04),
      createToonMaterial({ color: 0xfaf7ef }),
      { outline: 0.01, position: [0, 0.66, 3.35] }
    )
  );

  // ==================== 3. EXTERIOR WALLS WITH REAL WINDOW CUTOUTS ====================
  const wallT = 0.09;

  // --- A. RIGHT WALL (+X = +1.22, Hero / Sea-Facing Side) ---
  // Lower body skirt (y = 0.56..1.38) with retro teal + sunset-coral livery stripes!
  // Split around the open camper door at z ∈ [0.58, 1.36]
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(wallT, 0.84, 3.58), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      edgeOpacity: 0.35,
      position: [1.22, 0.98, -1.21],
    })
  );
  // Retro teal & coral side decals along lower right skirt
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.02, 0.16, 3.56), bodyAccentTealMat, {
      outline: 0.0,
      position: [1.275, 0.94, -1.21],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.02, 0.07, 3.56), bodyAccentCoralMat, {
      outline: 0.0,
      position: [1.275, 1.09, -1.21],
    })
  );
  // Cab right door lower panel (z = 1.44..2.46)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(wallT, 0.84, 1.04), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      edgeOpacity: 0.35,
      position: [1.18, 0.98, 1.94],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.02, 0.16, 1.0), bodyAccentTealMat, {
      outline: 0.0,
      position: [1.235, 0.94, 1.94],
    })
  );

  // Upper right header beam (y = 2.48..2.82, runs full length of living box z = -3.0..+1.52)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(wallT, 0.34, 4.52), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      edgeOpacity: 0.35,
      position: [1.22, 2.65, -0.74],
    })
  );
  // Vertical pillars framing the big right panoramic window & open entry doorway
  const rightPillars = [
    [1.22, 1.94, -2.88, 0.24], // rear corner pillar
    [1.22, 1.94, 0.50, 0.16],  // between living window & door
    [1.22, 1.62, 1.44, 0.16],  // B-pillar between door & cab
  ];
  for (const [px, py, pz, pd] of rightPillars) {
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(wallT, 1.16, pd), bodyCreamMat, {
        outline: 0.018,
        position: [px, py, pz],
      })
    );
  }
  // Thin dark aluminum trim frame around the massive right panoramic window (z = -2.74..+0.40, y = 1.40..2.48)
  const addWindowFrameX = (x, yCenter, zCenter, wZ, hY, parent = rvGroup) => {
    const t = 0.045;
    parent.add(createCelMesh(new THREE.BoxGeometry(0.11, t, wZ), frameDarkMat, { outline: 0, position: [x, yCenter + hY / 2, zCenter] }));
    parent.add(createCelMesh(new THREE.BoxGeometry(0.11, t, wZ), frameDarkMat, { outline: 0, position: [x, yCenter - hY / 2, zCenter] }));
    parent.add(createCelMesh(new THREE.BoxGeometry(0.11, hY, t), frameDarkMat, { outline: 0, position: [x, yCenter, zCenter - wZ / 2] }));
    parent.add(createCelMesh(new THREE.BoxGeometry(0.11, hY, t), frameDarkMat, { outline: 0, position: [x, yCenter, zCenter + wZ / 2] }));
    addGlassPane(wZ - 0.05, hY - 0.05, [x, yCenter, zCenter], [0, Math.PI / 2, 0], parent);
  };
  addWindowFrameX(1.22, 1.94, -1.17, 3.14, 1.08);
  // Subtle center vertical glass mullion separating dinette window and kitchen window
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.05, 1.06, 0.045), frameDarkMat, {
      outline: 0,
      position: [1.22, 1.94, -1.10],
    })
  );
  // Cute rolled-up linen valance curtain along top of living window inside
  rvGroup.add(
    createCelMesh(
      new THREE.CylinderGeometry(0.065, 0.065, 3.04, 10),
      tentCurtainMat,
      { outline: 0.01, position: [1.14, 2.42, -1.17], rotation: [Math.PI / 2, 0, 0] }
    )
  );

  // Propped-open Camper Entry Door (hinged at z = +1.36, swung open outward so interior shines right out!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.24, 0.62, 1.36);
  doorPivot.rotation.y = -1.75; // Wide open outward-forward (~100 deg)
  doorPivot.add(
    createCelMesh(new THREE.BoxGeometry(0.07, 0.86, 0.78), bodyCreamMat, {
      outline: 0.016,
      edges: true,
      position: [0, 0.43, -0.39],
    })
  );
  // Door upper frame around clear door window
  doorPivot.add(createCelMesh(new THREE.BoxGeometry(0.07, 0.14, 0.78), bodyCreamMat, { outline: 0.014, position: [0, 1.82, -0.39] }));
  doorPivot.add(createCelMesh(new THREE.BoxGeometry(0.07, 0.96, 0.12), bodyCreamMat, { outline: 0.014, position: [0, 1.32, -0.06] }));
  doorPivot.add(createCelMesh(new THREE.BoxGeometry(0.07, 0.96, 0.12), bodyCreamMat, { outline: 0.014, position: [0, 1.32, -0.72] }));
  addGlassPane(0.56, 0.88, [0, 1.32, -0.39], [0, Math.PI / 2, 0], doorPivot);
  // Door handle
  doorPivot.add(
    createCelMesh(new THREE.BoxGeometry(0.11, 0.05, 0.16), frameDarkMat, {
      outline: 0.0,
      position: [0.02, 0.86, -0.66],
    })
  );
  rvGroup.add(doorPivot);

  // --- B. LEFT WALL (-X = -1.22) + EXTENDED SIDE SLIDE-OUT BAY (侧拓展舱滑出!) ---
  // Rear-left fixed wall section (z = -3.0..-1.88)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(wallT, 2.24, 1.12), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      edgeOpacity: 0.35,
      position: [-1.22, 1.68, -2.44],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.02, 0.16, 1.1), bodyAccentTealMat, {
      outline: 0,
      position: [-1.275, 0.94, -2.44],
    })
  );
  // Shore power & fresh-water hookup service box on rear-left exterior!
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.08, 0.32, 0.42), chassisDarkMat, {
      outline: 0.012,
      edges: true,
      position: [-1.28, 0.94, -2.46],
    })
  );

  // Front-left fixed wall section (z = +0.68..+1.52)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(wallT, 2.24, 0.84), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      edgeOpacity: 0.35,
      position: [-1.22, 1.68, 1.10],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.02, 0.16, 0.82), bodyAccentTealMat, {
      outline: 0,
      position: [-1.275, 0.94, 1.10],
    })
  );
  // Left header over slide-out bay
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(wallT, 0.28, 2.6), bodyCreamMat, {
      outline: 0.018,
      position: [-1.22, 2.66, -0.60],
    })
  );
  // Cab left door lower panel (z = 1.44..2.46)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(wallT, 0.84, 1.04), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      edgeOpacity: 0.35,
      position: [-1.18, 0.98, 1.94],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.02, 0.16, 1.0), bodyAccentTealMat, {
      outline: 0,
      position: [-1.235, 0.94, 1.94],
    })
  );

  // === SIDE SLIDE-OUT BAY MODULE (x = -2.36 to -1.20, z = -1.88 to +0.68, y = 0.72 to 2.54) ===
  const slideGroup = new THREE.Group();
  slideGroup.name = 'SideSlideOutBay';
  // Slide-out floor & steel guide rails underneath
  slideGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.18, 0.12, 2.56), intFloorMat, {
      outline: 0.018,
      edges: true,
      position: [-1.78, 0.74, -0.60],
    })
  );
  for (const rz of [-1.52, 0.32]) {
    slideGroup.add(
      createCelMesh(new THREE.BoxGeometry(1.1, 0.08, 0.1), chassisDarkMat, {
        outline: 0.01,
        position: [-1.74, 0.64, rz],
      })
    );
  }
  // Slide-out roof cap (slightly pitched for rain runoff)
  slideGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.24, 0.12, 2.62), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      position: [-1.80, 2.54, -0.60],
      rotation: [0, 0, 0.03],
    })
  );
  // Slide-out outer wall (-X = -2.35): lower wall + header + pillars + HUGE panoramic window!
  slideGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.08, 0.56, 2.56), bodyCreamMat, {
      outline: 0.018,
      edges: true,
      position: [-2.35, 1.04, -0.60],
    })
  );
  slideGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.02, 0.14, 2.54), bodyAccentTealMat, {
      outline: 0,
      position: [-2.40, 0.98, -0.60],
    })
  );
  slideGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.08, 0.22, 2.56), bodyCreamMat, {
      outline: 0.018,
      position: [-2.35, 2.40, -0.60],
    })
  );
  slideGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.08, 1.08, 0.18), bodyCreamMat, {
      outline: 0.016,
      position: [-2.35, 1.82, -1.79],
    })
  );
  slideGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.08, 1.08, 0.18), bodyCreamMat, {
      outline: 0.016,
      position: [-2.35, 1.82, 0.59],
    })
  );
  // Big crystal-clear slide-out picture window showing sofa & bookshelf clearly!
  addWindowFrameX(-2.35, 1.82, -0.60, 2.22, 0.98, slideGroup);

  // Slide-out Front & Rear End Walls (with side windows for extra light & visibility!)
  for (const ez of [-1.86, 0.66]) {
    slideGroup.add(
      createCelMesh(new THREE.BoxGeometry(1.14, 0.62, 0.08), bodyCreamMat, {
        outline: 0.016,
        position: [-1.78, 1.05, ez],
      })
    );
    slideGroup.add(
      createCelMesh(new THREE.BoxGeometry(1.14, 0.26, 0.08), bodyCreamMat, {
        outline: 0.016,
        position: [-1.78, 2.38, ez],
      })
    );
    slideGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.18, 0.95, 0.08), bodyCreamMat, {
        outline: 0.014,
        position: [-1.31, 1.80, ez],
      })
    );
    slideGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.18, 0.95, 0.08), bodyCreamMat, {
        outline: 0.014,
        position: [-2.26, 1.80, ez],
      })
    );
    addGlassPane(0.76, 0.92, [-1.78, 1.80, ez], [0, 0, 0], slideGroup);
  }
  rvGroup.add(slideGroup);

  // --- C. REAR WALL (z = -3.00) WITH BIG REAR WINDOW ---
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.52, 0.88, wallT), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      position: [0, 1.00, -3.00],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.52, 0.34, wallT), bodyCreamMat, {
      outline: 0.02,
      edges: true,
      position: [0, 2.65, -3.00],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.36, 1.12, wallT), bodyCreamMat, {
      outline: 0.018,
      position: [-1.08, 1.94, -3.00],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.36, 1.12, wallT), bodyCreamMat, {
      outline: 0.018,
      position: [1.08, 1.94, -3.00],
    })
  );
  // Rear window frame & crystal-clear glass
  rvGroup.add(createCelMesh(new THREE.BoxGeometry(1.80, 0.05, 0.11), frameDarkMat, { outline: 0, position: [0, 2.48, -3.00] }));
  rvGroup.add(createCelMesh(new THREE.BoxGeometry(1.80, 0.05, 0.11), frameDarkMat, { outline: 0, position: [0, 1.44, -3.00] }));
  addGlassPane(1.78, 1.02, [0, 1.96, -3.00], [0, 0, 0]);

  // Rear stripe accent + glowing retro tail lights + compact rear ladder on left edge
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.48, 0.16, 0.02), bodyAccentTealMat, {
      outline: 0,
      position: [0, 0.94, -3.06],
    })
  );
  const tailRedMat = new THREE.MeshBasicMaterial({ color: 0xff5447 });
  for (const tx of [-0.94, 0.94]) {
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.28, 0.14, 0.06), tailRedMat, {
        outline: 0.01,
        position: [tx, 0.95, -3.07],
      })
    );
  }
  // Miniature silver rear roof ladder tucked on far-left rear corner (doesn't block window!)
  for (const lx of [-1.14, -0.84]) {
    rvGroup.add(
      createCelMesh(new THREE.CylinderGeometry(0.022, 0.022, 2.05, 6), rimMetalMat, {
        outline: 0.01,
        position: [lx, 1.82, -3.14],
      })
    );
  }
  for (let r = 0; r < 5; r++) {
    rvGroup.add(
      createCelMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.30, 6), rimMetalMat, {
        outline: 0.008,
        position: [-0.99, 1.05 + r * 0.38, -3.14],
        rotation: [0, 0, Math.PI / 2],
      })
    );
  }

  // --- D. FRONT CAB PILLARS, WINDSHIELD, SIDE MIRRORS & CLASS-C CAB-OVER ALCOVE (额头床) ---
  // Angled A-pillars
  for (const sx of [-1.14, 1.14]) {
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.11, 0.88, 0.11), bodyCreamMat, {
        outline: 0.015,
        position: [sx, 1.76, 2.34],
        rotation: [-0.22, 0, 0],
      })
    );
    // Side wing mirrors
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.24, 0.04, 0.04), frameDarkMat, {
        outline: 0,
        position: [sx * 1.12, 1.48, 2.34],
      })
    );
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.08, 0.24, 0.14), frameDarkMat, {
        outline: 0.012,
        position: [sx * 1.24, 1.56, 2.34],
      })
    );
    // Clear cab side windows
    addGlassPane(0.84, 0.68, [sx * 1.03, 1.72, 1.88], [0, Math.PI / 2, 0]);
  }
  // Crystal-clear front panoramic windshield!
  addGlassPane(2.16, 0.78, [0, 1.76, 2.36], [-0.22, 0, 0]);

  // Iconic Class-C Cab-Over Bunk Alcove (overhangs cleanly above the cab windshield!)
  const alcoveShape = new THREE.Shape();
  alcoveShape.moveTo(0, 0);
  alcoveShape.lineTo(1.72, 0);
  alcoveShape.quadraticCurveTo(1.94, 0.04, 1.92, 0.34);
  alcoveShape.quadraticCurveTo(1.86, 0.82, 1.10, 0.84);
  alcoveShape.lineTo(0, 0.84);
  alcoveShape.closePath();

  const alcoveSideGeo = new THREE.ExtrudeGeometry(alcoveShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  // Orient extrusion: shape X -> +Z (forward), shape Y -> +Y (up), extrude depth -> X
  alcoveSideGeo.rotateY(-Math.PI / 2);

  // Left & right alcove cheek walls (hollow center so front alcove window & bed are visible!)
  for (const ax of [-1.14, 1.26]) {
    const cheek = createCelMesh(alcoveSideGeo, bodyCreamMat, {
      outline: 0.02,
      position: [ax, 2.02, 1.44],
    });
    rvGroup.add(cheek);
  }
  // Alcove bottom floor shelf (above cab ceiling)
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.44, 0.1, 1.84), bodyCreamMat, {
      outline: 0.016,
      position: [0, 2.04, 2.32],
    })
  );
  // Alcove curved aerodynamic roof brow
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.46, 0.12, 1.32), bodyCreamMat, {
      outline: 0.02,
      position: [0, 2.84, 2.06],
    })
  );
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.42, 0.14, 0.76), bodyCreamMat, {
      outline: 0.018,
      position: [0, 2.66, 2.94],
      rotation: [0.46, 0, 0],
    })
  );
  // Front alcove panoramic stargazing window!
  addGlassPane(1.86, 0.38, [0, 2.34, 3.24], [0.22, 0, 0]);
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.94, 0.05, 0.06), frameDarkMat, {
      outline: 0,
      position: [0, 2.16, 3.28],
    })
  );
  // Coral stripe accent on alcove sides
  for (const sx of [-1.29, 1.29]) {
    rvGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.02, 0.1, 1.35), bodyAccentCoralMat, {
        outline: 0,
        position: [sx, 2.42, 2.26],
      })
    );
  }

  // ==================== 4. MAIN ROOF WITH LOFT SKYLIGHT + EXPANDED POP-UP ROOF TENT (升顶展开!) ====================
  // Perimeter roof ring so warm light & view flow cleanly between cabin & upper pop-up loft
  rvGroup.add(createCelMesh(new THREE.BoxGeometry(2.54, 0.12, 0.72), bodyCreamMat, { outline: 0.018, position: [0, 2.82, -2.68] }));
  rvGroup.add(createCelMesh(new THREE.BoxGeometry(0.46, 0.12, 4.46), bodyCreamMat, { outline: 0.018, position: [-1.04, 2.82, -0.78] }));
  rvGroup.add(createCelMesh(new THREE.BoxGeometry(0.46, 0.12, 4.46), bodyCreamMat, { outline: 0.018, position: [1.04, 2.82, -0.78] }));

  // Loft sleeping deck inside the pop-up roof (z = -2.28..+1.52, y = 2.84) with access hatch opening at rear!
  rvGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.04, 0.08, 2.75), intFloorMat, {
      outline: 0.0,
      position: [0, 2.84, 0.28],
    })
  );

  // Raised Wedge Pop-Up Fiberglass Roof Shell (hinged at rear z = -2.65, lifted high at front z = +1.68!)
  const popGroup = new THREE.Group();
  popGroup.name = 'PopUpRoofTent';

  const zBack = -2.62;
  const zFront = 1.66;
  const yBack = 2.94;
  const yFront = 4.08;
  const roofLen = Math.hypot(zFront - zBack, yFront - yBack);
  const roofSlope = Math.atan2(yFront - yBack, zFront - zBack);

  // Sleek hard-shell pop-up lid
  const lid = createCelMesh(
    new THREE.BoxGeometry(2.38, 0.12, roofLen + 0.16),
    bodyCreamMat,
    {
      outline: 0.022,
      edges: true,
      edgeOpacity: 0.38,
      position: [0, (yBack + yFront) / 2 + 0.06, (zBack + zFront) / 2],
      rotation: [-roofSlope, 0, 0],
    }
  );
  popGroup.add(lid);
  // Subtle solar panel mounted on top of the pop-up roof lid!
  const solarPanel = createCelMesh(
    new THREE.BoxGeometry(1.45, 0.04, 1.85),
    createToonMaterial({ color: 0x263554, specularStrength: 0.5, specularThreshold: 0.88 }),
    {
      outline: 0.012,
      edges: true,
      edgeColor: '#7b93ba',
      position: [0, (yBack + yFront) / 2 + 0.14, (zBack + zFront) / 2 - 0.1],
      rotation: [-roofSlope, 0, 0],
    }
  );
  popGroup.add(solarPanel);

  // Gas-strut support arms at front-left & front-right corners of the pop-up roof
  for (const sx of [-1.04, 1.04]) {
    popGroup.add(
      createCelMesh(new THREE.CylinderGeometry(0.022, 0.022, 1.18, 6), frameDarkMat, {
        outline: 0.008,
        position: [sx, 3.44, 1.48],
        rotation: [-0.12, 0, 0],
      })
    );
  }

  // Canvas tent side walls WITH WIDE OPEN CURTAINED WINDOWS so bed & night light shine right out!
  // Helper: trapezoidal canvas panel strip
  function makeTentSideWall(sideX) {
    // Only build rear solid triangle (z = -2.58..-1.35) + thin front corner strip (z = 1.35..1.60)
    // + lower sill lip (height 0.16) so the huge middle window z ∈ [-1.35, +1.35] is WIDE OPEN!
    const shape = new THREE.Shape();
    // Coordinates in (z, y) plane
    const yAt = (z) => yBack + ((z - zBack) / (zFront - zBack)) * (yFront - yBack);
    shape.moveTo(zBack, yBack - 0.06);
    shape.lineTo(zFront, yBack - 0.06);
    shape.lineTo(zFront, yFront);
    shape.lineTo(zBack, yBack);
    shape.closePath();

    // Cut out big panoramic tent window opening!
    const hole = new THREE.Path();
    hole.moveTo(-1.42, yBack + 0.10);
    hole.lineTo(1.38, yBack + 0.10);
    hole.lineTo(1.38, yAt(1.38) - 0.16);
    hole.lineTo(-1.42, yAt(-1.42) - 0.16);
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ShapeGeometry(shape);
    // Shape is in XY -> map X to Z, Y to Y
    geo.rotateY(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, tentCanvasMat);
    mesh.position.x = sideX;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    popGroup.add(mesh);

    // Rolled-up sage canvas tent curtain bundle tied along top edge of window (升顶帐帘!)
    const cLen = 2.75;
    const cMidZ = -0.02;
    const cMidY = yAt(cMidZ) - 0.18;
    const curtainRoll = createCelMesh(
      new THREE.CylinderGeometry(0.085, 0.085, cLen, 10),
      tentCurtainMat,
      {
        outline: 0.014,
        position: [sideX + Math.sign(sideX) * 0.02, cMidY, cMidZ],
        rotation: [Math.PI / 2 - roofSlope, 0, 0],
      }
    );
    popGroup.add(curtainRoll);

    // Cute leather tie-straps holding the rolled curtain
    for (const tz of [-0.75, 0.72]) {
      popGroup.add(
        createCelMesh(
          new THREE.TorusGeometry(0.092, 0.016, 6, 12),
          counterWoodMat,
          {
            outline: 0.0,
            position: [sideX + Math.sign(sideX) * 0.02, yAt(tz) - 0.18, tz],
            rotation: [-roofSlope, 0, 0],
          }
        )
      );
    }

    // Soft side-draped fabric curtain flaps at the edges of the opening
    for (const fz of [-1.36, 1.32]) {
      const fh = Math.max(0.28, yAt(fz) - (yBack + 0.12));
      popGroup.add(
        createCelMesh(
          new THREE.BoxGeometry(0.05, fh * 0.85, 0.18),
          tentCurtainMat,
          {
            outline: 0.01,
            position: [sideX, yBack + 0.12 + fh * 0.44, fz],
          }
        )
      );
    }
  }
  makeTentSideWall(1.11);
  makeTentSideWall(-1.11);

  // Front tent wall (z = 1.62) with wide open panoramic front window + rolled curtain!
  const frontTentShape = new THREE.Shape();
  frontTentShape.moveTo(-1.11, yBack - 0.06);
  frontTentShape.lineTo(1.11, yBack - 0.06);
  frontTentShape.lineTo(1.11, yFront);
  frontTentShape.lineTo(-1.11, yFront);
  frontTentShape.closePath();
  const frontHole = new THREE.Path();
  frontHole.moveTo(-0.88, yBack + 0.14);
  frontHole.lineTo(0.88, yBack + 0.14);
  frontHole.lineTo(0.88, yFront - 0.18);
  frontHole.lineTo(-0.88, yFront - 0.18);
  frontHole.closePath();
  frontTentShape.holes.push(frontHole);

  const frontTentMesh = new THREE.Mesh(new THREE.ShapeGeometry(frontTentShape), tentCanvasMat);
  frontTentMesh.position.z = 1.60;
  popGroup.add(frontTentMesh);

  // Front rolled-up curtain
  popGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.085, 0.085, 1.78, 10), tentCurtainMat, {
      outline: 0.014,
      position: [0, yFront - 0.18, 1.62],
      rotation: [0, 0, Math.PI / 2],
    })
  );
  rvGroup.add(popGroup);

  // ==================== 5. ULTRA-DETAILED WARM RV INTERIOR ====================
  const intGroup = new THREE.Group();
  intGroup.name = 'RVInterior';

  // --- 5A. FRONT COCKPIT: DASHBOARD, BIG SCREEN, GAUGES, STEERING WHEEL, 2 CAPTAIN SEATS ---
  const dashMat = createToonMaterial({
    color: 0x3b384c,
    emissive: 0x1d1824,
    emissiveIntensity: 0.3,
    interior: true,
  });
  intGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.14, 0.36, 0.52), dashMat, {
      outline: 0.012,
      position: [0, 1.24, 2.24],
    })
  );
  // Glowing instrument gauges & big central navigation infotainment screen!
  const dashScreenTex = createDashboardTexture();
  const dashScreenMat = new THREE.MeshBasicMaterial({ map: dashScreenTex });
  const dashPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.32), dashScreenMat);
  dashPanel.position.set(0.18, 1.32, 1.97);
  dashPanel.rotation.y = Math.PI; // Faces backward toward seats & visible through side/rear/windshield!
  dashPanel.rotation.x = 0.22;
  intGroup.add(dashPanel);
  // Extra raised glowing central tablet big screen (clearly visible right through front windshield & side windows!)
  const navTablet = createCelMesh(new THREE.BoxGeometry(0.56, 0.34, 0.045), frameDarkMat, {
    outline: 0.01,
    position: [0.02, 1.54, 2.08],
    rotation: [-0.15, 0, 0],
  });
  intGroup.add(navTablet);
  const navScreenFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.50, 0.28),
    new THREE.MeshBasicMaterial({ map: dashScreenTex })
  );
  navScreenFace.position.set(0.02, 1.54, 2.054);
  navScreenFace.rotation.y = Math.PI;
  navScreenFace.rotation.x = 0.15;
  intGroup.add(navScreenFace);

  // Steering wheel & column (right-hand drive Japanese campervan! x = +0.58)
  intGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.035, 0.04, 0.38, 8), frameDarkMat, {
      outline: 0.0,
      position: [0.58, 1.34, 1.98],
      rotation: [Math.PI * 0.36, 0, 0],
    })
  );
  intGroup.add(
    createCelMesh(new THREE.TorusGeometry(0.20, 0.028, 8, 18), frameDarkMat, {
      outline: 0.008,
      position: [0.58, 1.44, 1.84],
      rotation: [0.35, 0, 0],
    })
  );
  // Steering wheel center spoke
  intGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.36, 0.035, 0.03), frameDarkMat, {
      outline: 0,
      position: [0.58, 1.44, 1.84],
      rotation: [0.35, 0, 0],
    })
  );

  // Two cozy front Captain Chairs (driver + passenger)
  for (const sx of [-0.58, 0.58]) {
    const seat = new THREE.Group();
    seat.position.set(sx, 0.72, 1.62);
    // Pedestal base
    seat.add(createCelMesh(new THREE.CylinderGeometry(0.14, 0.18, 0.26, 8), chassisDarkMat, { outline: 0, position: [0, 0.13, 0] }));
    // Cushion
    seat.add(createCelMesh(new THREE.BoxGeometry(0.56, 0.14, 0.54), cabSeatMat, { outline: 0.012, position: [0, 0.30, 0.02] }));
    // Backrest
    seat.add(createCelMesh(new THREE.BoxGeometry(0.54, 0.64, 0.13), cabSeatMat, { outline: 0.012, position: [0, 0.64, -0.22], rotation: [-0.14, 0, 0] }));
    // Headrest
    seat.add(createCelMesh(new THREE.BoxGeometry(0.30, 0.18, 0.11), cabSeatMat, { outline: 0.01, position: [0, 1.05, -0.27] }));
    intGroup.add(seat);
  }

  // --- 5B. DINETTE BOOTH & TABLE (卡座餐桌, right beside panoramic sea window!) ---
  const dinetteGroup = new THREE.Group();
  // Two facing dinette benches at z = +0.34 and z = -0.74 on +X side
  for (const [bz, backOff] of [[0.34, 0.20], [-0.74, -0.20]]) {
    // Wooden bench storage base
    dinetteGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.92, 0.36, 0.46), cabinetWoodMat, {
        outline: 0.012,
        position: [0.68, 0.90, bz],
      })
    );
    // Soft sage-mint seat cushion
    dinetteGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.94, 0.12, 0.48), dinetteCushionMat, {
        outline: 0.012,
        position: [0.68, 1.13, bz],
      })
    );
    // Soft backrest cushion
    dinetteGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.92, 0.44, 0.12), dinetteCushionMat, {
        outline: 0.012,
        position: [0.68, 1.38, bz + backOff],
      })
    );
  }
  // Dinette Pedestal Table right between benches (z = -0.20)
  dinetteGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.045, 0.055, 0.72, 8), chromeMat, {
      outline: 0,
      position: [0.68, 1.08, -0.20],
    })
  );
  dinetteGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.88, 0.06, 0.56), counterWoodMat, {
      outline: 0.012,
      edges: true,
      position: [0.68, 1.44, -0.20],
    })
  );
  // Table props: ceramic coffee mugs, copper pour-over pot, open travel map!
  const mugCreamMat = createToonMaterial({ color: 0xfff6e5, emissive: 0x453018, emissiveIntensity: 0.35, interior: true });
  const mugCoralMat = createToonMaterial({ color: 0xe36b55, emissive: 0x3b1a10, emissiveIntensity: 0.32, interior: true });
  dinetteGroup.add(createCelMesh(new THREE.CylinderGeometry(0.055, 0.05, 0.10, 10), mugCreamMat, { outline: 0.008, position: [0.54, 1.52, -0.05] }));
  dinetteGroup.add(createCelMesh(new THREE.CylinderGeometry(0.055, 0.05, 0.10, 10), mugCoralMat, { outline: 0.008, position: [0.82, 1.52, -0.34] }));
  // Copper kettle / carafe on table
  dinetteGroup.add(createCelMesh(new THREE.CylinderGeometry(0.06, 0.085, 0.17, 10), brassKnobMat, { outline: 0.009, position: [0.84, 1.55, -0.10] }));
  // Folded coastal travel map
  dinetteGroup.add(
    createCelMesh(
      new THREE.BoxGeometry(0.28, 0.015, 0.22),
      createToonMaterial({ color: 0xf7ecd2, emissive: 0x382812, emissiveIntensity: 0.3, interior: true }),
      { outline: 0, position: [0.52, 1.48, -0.30], rotation: [0, 0.25, 0] }
    )
  );
  intGroup.add(dinetteGroup);

  // --- 5C. KITCHEN GALLEY: COUNTER, SINK & FAUCET, 2-BURNER STOVE, KETTLE, FRIDGE, OVERHEAD CABINETS ---
  const kitchenGroup = new THREE.Group();

  // Main kitchen cabinet base (right-rear along panoramic window, z = -2.86..-1.16, x = 0.56..1.14)
  kitchenGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.62, 0.78, 1.72), cabinetWoodMat, {
      outline: 0.012,
      edges: true,
      position: [0.84, 1.11, -2.01],
    })
  );
  // Butcher-block countertop
  kitchenGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.66, 0.06, 1.76), counterWoodMat, {
      outline: 0.012,
      position: [0.84, 1.52, -2.01],
    })
  );
  // Drawer trim panels + brass pulls facing cabin interior (-X)
  for (let d = 0; d < 3; d++) {
    const dz = -1.44 - d * 0.56;
    kitchenGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.03, 0.28, 0.46), counterWoodMat, {
        outline: 0,
        position: [0.52, 1.28, dz],
      })
    );
    kitchenGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.04, 0.03, 0.14), brassKnobMat, {
        outline: 0,
        position: [0.50, 1.32, dz],
      })
    );
  }

  // Kitchen Sink Basin & Arched Chrome Faucet (水槽, at z = -1.52)
  kitchenGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.42, 0.04, 0.46), chromeMat, {
      outline: 0.008,
      position: [0.84, 1.555, -1.52],
    })
  );
  kitchenGroup.add(
    createCelMesh(
      new THREE.BoxGeometry(0.34, 0.03, 0.38),
      createToonMaterial({ color: 0x8694a4, interior: true }),
      { outline: 0, position: [0.84, 1.565, -1.52] }
    )
  );
  // Curved goose-neck faucet
  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.04, 1.56, -1.52),
    new THREE.Vector3(1.04, 1.80, -1.52),
    new THREE.Vector3(0.95, 1.88, -1.52),
    new THREE.Vector3(0.86, 1.80, -1.52),
  ]);
  kitchenGroup.add(
    createCelMesh(new THREE.TubeGeometry(faucetCurve, 14, 0.018, 6, false), chromeMat, {
      outline: 0.006,
    })
  );

  // 2-Burner Stove & Enamel Mint Kettle (灶台, at z = -2.35)
  kitchenGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.46, 0.04, 0.62), chassisDarkMat, {
      outline: 0.008,
      position: [0.84, 1.56, -2.35],
    })
  );
  for (const bz of [-2.18, -2.50]) {
    kitchenGroup.add(
      createCelMesh(new THREE.TorusGeometry(0.085, 0.015, 6, 12), frameDarkMat, {
        outline: 0,
        position: [0.84, 1.59, bz],
        rotation: [Math.PI / 2, 0, 0],
      })
    );
  }
  // Cute enamel tea kettle sitting on rear stove burner!
  kitchenGroup.add(
    createCelMesh(new THREE.SphereGeometry(0.11, 10, 8), fridgeMintMat, {
      outline: 0.01,
      position: [0.84, 1.68, -2.50],
      scale: [1.0, 0.78, 1.0],
    })
  );
  kitchenGroup.add(
    createCelMesh(new THREE.TorusGeometry(0.09, 0.014, 6, 10, Math.PI), frameDarkMat, {
      outline: 0,
      position: [0.84, 1.75, -2.50],
    })
  );

  // Subway-tile mini backsplash panel along rear counter corner
  const tileTex = createTileBacksplashTexture();
  kitchenGroup.add(
    createCelMesh(
      new THREE.BoxGeometry(0.64, 0.36, 0.04),
      createToonMaterial({ color: 0xffffff, map: tileTex, emissive: 0x3b2814, emissiveIntensity: 0.3, interior: true }),
      { outline: 0, position: [0.84, 1.72, -2.89] }
    )
  );

  // Retro Mint-Cream Refrigerator (冰箱) on rear-left (x = -0.78, z = -2.56)
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(-0.78, 1.38, -2.56);
  fridgeGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.72, 1.34, 0.64), fridgeMintMat, {
      outline: 0.014,
      edges: true,
      edgeOpacity: 0.35,
    })
  );
  // Freezer / fridge door split seam & vintage chrome handles
  fridgeGroup.add(createCelMesh(new THREE.BoxGeometry(0.74, 0.025, 0.03), frameDarkMat, { outline: 0, position: [0, 0.24, 0.32] }));
  fridgeGroup.add(createCelMesh(new THREE.BoxGeometry(0.04, 0.16, 0.05), chromeMat, { outline: 0, position: [0.24, 0.42, 0.35] }));
  fridgeGroup.add(createCelMesh(new THREE.BoxGeometry(0.04, 0.24, 0.05), chromeMat, { outline: 0, position: [0.24, -0.02, 0.35] }));
  // Tiny colorful travel postcards stuck on fridge door
  fridgeGroup.add(
    createCelMesh(
      new THREE.BoxGeometry(0.14, 0.10, 0.01),
      createToonMaterial({ color: 0xffc078, interior: true }),
      { outline: 0, position: [-0.14, 0.06, 0.33], rotation: [0, 0, 0.12] }
    )
  );
  fridgeGroup.add(
    createCelMesh(
      new THREE.BoxGeometry(0.11, 0.12, 0.01),
      createToonMaterial({ color: 0x8bc2e8, interior: true }),
      { outline: 0, position: [0.02, -0.14, 0.33], rotation: [0, 0, -0.08] }
    )
  );
  kitchenGroup.add(fridgeGroup);

  // Overhead Cabinets (吊柜) mounted high along kitchen & rear upper wall + warm LED strip!
  const ohCab1 = createCelMesh(new THREE.BoxGeometry(0.42, 0.36, 1.72), cabinetWoodMat, {
    outline: 0.012,
    edges: true,
    position: [0.95, 2.54, -2.02],
  });
  kitchenGroup.add(ohCab1);
  // Overhead cabinet doors + brass knobs
  for (let c = 0; c < 3; c++) {
    kitchenGroup.add(
      createCelMesh(new THREE.SphereGeometry(0.022, 6, 6), brassKnobMat, {
        outline: 0,
        position: [0.73, 2.48, -1.46 - c * 0.56],
      })
    );
  }
  // Rear upper overhead cabinet above the rear window
  kitchenGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.78, 0.30, 0.36), cabinetWoodMat, {
      outline: 0.012,
      edges: true,
      position: [-0.04, 2.58, -2.74],
    })
  );
  // Warm under-cabinet glowing LED strip light bar!
  const underCabLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.025, 1.55),
    new THREE.MeshBasicMaterial({ color: 0xffe6a6 })
  );
  underCabLed.position.set(0.86, 2.35, -2.02);
  kitchenGroup.add(underCabLed);
  intGroup.add(kitchenGroup);

  // --- 5D. SIDE SLIDE-OUT INTERIOR: PLUSH SOFA & LOADED BOOKSHELF (侧拓展舱内的沙发与书架!) ---
  const slideIntGroup = new THREE.Group();
  // Plush 2-seater sofa along outer slide-out wall (x = -1.86, z = -0.22, facing +X into cabin!)
  slideIntGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.68, 0.24, 1.56), cabinetWoodMat, {
      outline: 0.012,
      position: [-1.88, 0.92, -0.18],
    })
  );
  // Thick terracotta seat cushions
  slideIntGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.70, 0.18, 0.74), sofaFabricMat, {
      outline: 0.012,
      position: [-1.86, 1.12, -0.56],
    })
  );
  slideIntGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.70, 0.18, 0.74), sofaFabricMat, {
      outline: 0.012,
      position: [-1.86, 1.12, 0.20],
    })
  );
  // Plump backrest cushions along the window sill
  slideIntGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.18, 0.50, 1.54), sofaFabricMat, {
      outline: 0.012,
      position: [-2.18, 1.42, -0.18],
      rotation: [0, 0, -0.12],
    })
  );
  // Sofa armrests
  for (const az of [-0.94, 0.58]) {
    slideIntGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.68, 0.36, 0.12), sofaFabricMat, {
        outline: 0.01,
        position: [-1.88, 1.24, az],
      })
    );
  }
  // 3 Cozy colorful anime throw pillows on the sofa!
  const pillowColors = [0xf7dfa8, 0x7cb5a8, 0xf2a583];
  const pillowPos = [
    [-2.02, 1.34, 0.36, 0.25],
    [-2.00, 1.32, -0.08, -0.18],
    [-2.02, 1.34, -0.66, 0.22],
  ];
  pillowPos.forEach(([px, py, pz, ry], i) => {
    slideIntGroup.add(
      createCelMesh(
        new THREE.BoxGeometry(0.14, 0.26, 0.28),
        createToonMaterial({ color: pillowColors[i], emissive: 0x382010, emissiveIntensity: 0.3, interior: true }),
        { outline: 0.01, position: [px, py, pz], rotation: [0.1, ry, -0.22] }
      )
    );
  });

  // Tall Wooden Bookshelf inside the rear of the Slide-Out Bay (z = -1.52, x = -2.18..-1.38)!
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-1.78, 1.56, -1.54);
  // Back panel + 2 sides + 4 shelf boards
  shelfGroup.add(createCelMesh(new THREE.BoxGeometry(0.84, 1.52, 0.05), cabinetWoodMat, { outline: 0.01, position: [0, 0, -0.18] }));
  shelfGroup.add(createCelMesh(new THREE.BoxGeometry(0.05, 1.52, 0.38), cabinetWoodMat, { outline: 0.01, position: [-0.40, 0, 0] }));
  shelfGroup.add(createCelMesh(new THREE.BoxGeometry(0.05, 1.52, 0.38), cabinetWoodMat, { outline: 0.01, position: [0.40, 0, 0] }));
  const shelfYs = [-0.72, -0.24, 0.24, 0.72];
  for (const sy of shelfYs) {
    shelfGroup.add(createCelMesh(new THREE.BoxGeometry(0.84, 0.05, 0.38), counterWoodMat, { outline: 0.008, position: [0, sy, 0] }));
  }
  // Stock every shelf with colorful upright & tilted anime books + potted succulent!
  const bookPalette = [0xd95f52, 0x4e84a8, 0xe8b45a, 0x6ba074, 0x8f6aa8, 0xf2e3c6, 0xdf7b4d, 0x52929c];
  for (let row = 0; row < 3; row++) {
    const baseY = shelfYs[row] + 0.03;
    let curX = -0.34;
    for (let b = 0; b < 7; b++) {
      const bw = 0.055 + ((row + b) % 3) * 0.014;
      const bh = 0.24 + ((row * 3 + b * 2) % 4) * 0.032;
      if (curX + bw > 0.35) break;
      const col = bookPalette[(row * 5 + b) % bookPalette.length];
      const tilt = b === 6 && row === 1 ? -0.28 : 0;
      shelfGroup.add(
        createCelMesh(
          new THREE.BoxGeometry(bw, bh, 0.24),
          createToonMaterial({ color: col, emissive: col, emissiveIntensity: 0.14, interior: true }),
          {
            outline: 0.006,
            position: [curX + bw / 2 + (tilt ? 0.04 : 0), baseY + bh / 2, 0.02],
            rotation: [0, 0, tilt],
          }
        )
      );
      curX += bw + 0.015;
    }
  }
  // Cute tiny terracotta succulent pot on top shelf!
  shelfGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.065, 0.05, 0.09, 8), sofaFabricMat, {
      outline: 0.007,
      position: [0.24, 0.79, 0.02],
    })
  );
  shelfGroup.add(
    createCelMesh(
      new THREE.DodecahedronGeometry(0.065, 0),
      createToonMaterial({ color: 0x62a868, interior: true }),
      { outline: 0.007, position: [0.24, 0.87, 0.02] }
    )
  );
  slideIntGroup.add(shelfGroup);
  intGroup.add(slideIntGroup);

  // --- 5E. UPPER POP-UP LOFT & CAB-OVER BEDDING + BREATHING WARM NIGHT LIGHT (床铺与温暖的小夜灯!) ---
  const bedGroup = new THREE.Group();
  const quiltTex = createQuiltTexture();
  const mattressMat = createToonMaterial({
    color: 0xfbf2e3,
    emissive: 0x4d3218,
    emissiveIntensity: 0.38,
    interior: true,
  });
  const quiltMat = createToonMaterial({
    color: 0xffffff,
    map: quiltTex,
    emissive: 0x4c2912,
    emissiveIntensity: 0.38,
    interior: true,
  });

  // Cozy Loft Bed Mattress right inside the open Pop-Up Roof Tent (y = 2.94, visible from every angle!)
  bedGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.86, 0.16, 2.38), mattressMat, {
      outline: 0.014,
      position: [0, 2.96, 0.24],
    })
  );
  // Warm patterned cozy blanket draped over lower two-thirds of bed
  bedGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.90, 0.11, 1.56), quiltMat, {
      outline: 0.012,
      position: [0, 3.04, -0.18],
    })
  );
  // Folded top cuff of blanket
  bedGroup.add(
    createCelMesh(new THREE.BoxGeometry(1.90, 0.13, 0.24), mattressMat, {
      outline: 0.01,
      position: [0, 3.06, 0.62],
    })
  );
  // Two plump sleeping pillows at front end of pop-up loft bed
  for (const px of [-0.46, 0.46]) {
    bedGroup.add(
      createCelMesh(new THREE.BoxGeometry(0.68, 0.16, 0.42), mattressMat, {
        outline: 0.012,
        position: [px, 3.12, 1.08],
        rotation: [0.16, px * 0.12, 0],
      })
    );
  }

  // Secondary cozy bedding in the front Class-C Cab-Over Alcove (y = 2.15, z = 2.28)
  bedGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.12, 0.14, 1.48), mattressMat, {
      outline: 0.01,
      position: [0, 2.16, 2.28],
    })
  );
  bedGroup.add(
    createCelMesh(new THREE.BoxGeometry(2.08, 0.10, 0.96), quiltMat, {
      outline: 0.01,
      position: [0, 2.22, 2.12],
    })
  );

  // === BREATHING WARM NIGHT LIGHT (床铺旁温暖的小夜灯 — 呼吸明暗动效!) ===
  const nightLightGroup = new THREE.Group();
  nightLightGroup.position.set(0.76, 3.05, 1.32);

  // Small wooden bedside tray
  nightLightGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.28, 0.04, 0.26), counterWoodMat, {
      outline: 0.008,
      position: [0, 0.02, 0],
    })
  );
  // Brass lamp base
  nightLightGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.065, 0.08, 0.08, 10), brassKnobMat, {
      outline: 0.008,
      position: [0, 0.08, 0],
    })
  );
  // Warm glowing frosted glass mushroom dome shade
  const nightLampShadeMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  const nightLampShade = createCelMesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    nightLampShadeMat,
    { outline: 0.009, position: [0, 0.20, 0], scale: [1.05, 0.92, 1.05] }
  );
  nightLightGroup.add(nightLampShade);

  // Soft golden halo sprite around the night light
  const glowTex = createGlowTexture('#fff9db', '#ffc966', '#ff8b33');
  const nightLampHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85,
    })
  );
  nightLampHalo.position.set(0, 0.22, 0);
  nightLampHalo.scale.set(0.95, 0.95, 1);
  nightLampHalo.renderOrder = 5;
  nightLightGroup.add(nightLampHalo);

  // Breathing warm point light illuminating the pop-up tent & bed!
  const nightLightPoint = new THREE.PointLight(0xffbf66, 3.2, 5.5, 1.5);
  nightLightPoint.position.set(0, 0.34, 0);
  nightLightGroup.add(nightLightPoint);
  bedGroup.add(nightLightGroup);
  intGroup.add(bedGroup);

  // --- 5F. MAIN CABIN WARM CEILING LIGHTS (creates rich glowing lantern contrast against dusk!) ---
  const ceilingFixture = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.20, 0.05, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff0c2 })
  );
  ceilingFixture.position.set(0.0, 2.74, -1.65);
  intGroup.add(ceilingFixture);

  const mainCabinLight = new THREE.PointLight(0xffc26e, 6.2, 9.0, 1.45);
  mainCabinLight.position.set(0.15, 2.32, -0.55);
  intGroup.add(mainCabinLight);

  const slideOutLight = new THREE.PointLight(0xffb45e, 3.8, 6.0, 1.5);
  slideOutLight.position.set(-1.62, 2.15, -0.68);
  intGroup.add(slideOutLight);

  const cockpitLight = new THREE.PointLight(0xffcc7e, 2.4, 4.5, 1.6);
  cockpitLight.position.set(0, 1.88, 1.72);
  intGroup.add(cockpitLight);

  // Soft warm ambient glow sprite inside the cabin for extra cozy anime bloom feel
  const cabinGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.24,
    })
  );
  cabinGlow.position.set(0.0, 2.1, -0.8);
  cabinGlow.scale.set(2.8, 2.2, 1);
  cabinGlow.renderOrder = 4;
  intGroup.add(cabinGlow);

  rvGroup.add(intGroup);
  scene.add(rvGroup);

  // Compute exact world-space anchor points for camp props (awning, utility cables, groundsheet)
  rvGroup.updateMatrixWorld(true);
  const anchors = {
    awningFrontAttach: rvLocalToWorld(1.26, 2.66, 0.42, rvGroup),
    awningRearAttach: rvLocalToWorld(1.26, 2.66, -2.72, rvGroup),
    powerPort: rvLocalToWorld(-1.30, 0.96, -2.35, rvGroup),
    waterPort: rvLocalToWorld(-1.30, 0.90, -2.56, rvGroup),
    campCenter: rvLocalToWorld(2.75, 0.0, -1.15, rvGroup),
    bikeSpot: rvLocalToWorld(1.92, 0.0, -3.55, rvGroup),
    rvForward: new THREE.Vector3(Math.sin(RV_TRANSFORM.rotY), 0, Math.cos(RV_TRANSFORM.rotY)),
    rvRight: new THREE.Vector3(Math.cos(RV_TRANSFORM.rotY), 0, -Math.sin(RV_TRANSFORM.rotY)),
  };

  const baseLampColor = new THREE.Color('#ffe29a');
  const dimLampColor = new THREE.Color('#ffaa4c');

  return {
    group: rvGroup,
    anchors,
    update(elapsed) {
      // Smooth warm breathing night light animation (车内小夜灯呼吸明暗)
      const breath = 0.5 + 0.5 * Math.sin(elapsed * 1.65);
      const eased = breath * breath * (3 - 2 * breath);
      nightLightPoint.intensity = 2.0 + eased * 2.2;
      nightLampHalo.material.opacity = 0.52 + eased * 0.42;
      const hs = 0.78 + eased * 0.34;
      nightLampHalo.scale.set(hs, hs, 1);
      nightLampShadeMat.color.copy(dimLampColor).lerp(baseLampColor, eased);
    },
  };
}
