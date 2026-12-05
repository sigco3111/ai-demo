import * as THREE from 'three';
import { createToonMaterial, createCelMesh, createGlowTexture } from '../materials/toonSystem.js';
import { createLighthouseStripeTexture } from '../materials/textures.js';
import { BREAKWATER_START, BREAKWATER_END } from './oceanAndSea.js';
import { WATER_LEVEL } from './dioramaBase.js';

/**
 * Builds the coastal breakwater pier with Japanese concrete tetrapods (防波堤与消波块),
 * red-and-white coastal lighthouse with slowly rotating volumetric light beam (防波堤灯塔),
 * and the gently bobbing miniature twilight sailboat (远处海面上的小型帆船).
 */
export function buildLighthouseAndBoat(scene) {
  const group = new THREE.Group();
  group.name = 'LighthouseAndBoat';

  // --- 1. Concrete/Stone Breakwater Pier (防波堤) ---
  const concreteMat = createToonMaterial({
    color: 0xa8a2ad,
    rimStrength: 0.38,
    rimColor: 0xffb375,
  });
  const concreteDarkMat = createToonMaterial({
    color: 0x7a7688,
    rimStrength: 0.28,
  });
  const tetrapodMat = createToonMaterial({
    color: 0x918d9c,
    rimStrength: 0.42,
    rimColor: 0xffad6c,
  });

  const bwVec = new THREE.Vector2().subVectors(BREAKWATER_END, BREAKWATER_START);
  const bwLen = bwVec.length();
  const bwMid = new THREE.Vector2().addVectors(BREAKWATER_START, BREAKWATER_END).multiplyScalar(0.5);
  const bwAngle = Math.atan2(bwVec.x, bwVec.y);

  const pierGroup = new THREE.Group();
  pierGroup.position.set(bwMid.x, WATER_LEVEL, bwMid.y);
  pierGroup.rotation.y = bwAngle;

  // Main pier concrete deck & foundation reaching down to sea floor
  const pierBody = createCelMesh(
    new THREE.BoxGeometry(1.45, 1.35, bwLen + 0.5),
    concreteMat,
    { outline: 0.024, edges: true, edgeOpacity: 0.45, position: [0, -0.18, 0] }
  );
  pierGroup.add(pierBody);

  // Raised seaward wave-wall parapet along outer edge of breakwater
  const parapet = createCelMesh(
    new THREE.BoxGeometry(0.28, 0.36, bwLen + 0.2),
    concreteDarkMat,
    { outline: 0.018, edges: true, edgeOpacity: 0.4, position: [0.58, 0.64, -0.05] }
  );
  pierGroup.add(parapet);

  // Circular stone apron pad at breakwater tip for the lighthouse
  const tipPad = createCelMesh(
    new THREE.CylinderGeometry(1.18, 1.32, 1.4, 14),
    concreteMat,
    { outline: 0.025, edges: true, edgeOpacity: 0.4, position: [0, -0.16, bwLen * 0.5 + 0.25] }
  );
  pierGroup.add(tipPad);

  // Iconic Japanese coastal concrete tetrapods (消波块) clustered along outer breakwater edge
  function createTetrapod(pos, rot) {
    const tGroup = new THREE.Group();
    tGroup.position.copy(pos);
    tGroup.rotation.set(rot[0], rot[1], rot[2]);
    const legGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.36, 6);
    const dirs = [
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0.94, -0.33, 0),
      new THREE.Vector3(-0.47, -0.33, 0.81),
      new THREE.Vector3(-0.47, -0.33, -0.81),
    ];
    for (const d of dirs) {
      const leg = createCelMesh(legGeo, tetrapodMat, { outline: 0.014 });
      leg.position.copy(d).multiplyScalar(0.14);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      tGroup.add(leg);
    }
    return tGroup;
  }

  for (let i = 0; i < 8; i++) {
    const zOff = -bwLen * 0.44 + (i / 7) * (bwLen * 0.88);
    const xOff = 0.95 + (i % 2) * 0.18;
    const yOff = 0.02 + (i % 3) * 0.06;
    pierGroup.add(
      createTetrapod(new THREE.Vector3(xOff, yOff, zOff), [i * 0.7, i * 1.2, i * 0.4])
    );
  }
  group.add(pierGroup);

  // --- 2. Japanese Coastal Red-and-White Lighthouse (防波堤灯塔) ---
  const lhGroup = new THREE.Group();
  const lhX = BREAKWATER_END.x + (bwVec.x / bwLen) * 0.25;
  const lhZ = BREAKWATER_END.y + (bwVec.y / bwLen) * 0.25;
  lhGroup.position.set(lhX, WATER_LEVEL + 0.54, lhZ);

  const lhStripeTex = createLighthouseStripeTexture();
  const lhTowerMat = createToonMaterial({
    color: 0xffffff,
    map: lhStripeTex,
    rimStrength: 0.52,
    rimColor: 0xffb36c,
  });
  const lhRedMat = createToonMaterial({
    color: 0xd94c47,
    rimStrength: 0.45,
    rimColor: 0xffbe7a,
  });
  const lhDarkMat = createToonMaterial({
    color: 0x36324a,
    rimStrength: 0.3,
  });
  const lhLightCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

  // Stone plinth collar
  lhGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.68, 0.76, 0.36, 14), concreteDarkMat, {
      outline: 0.02,
      position: [0, 0.18, 0],
    })
  );
  // Tapered main lighthouse tower
  lhGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.42, 0.62, 2.75, 16), lhTowerMat, {
      outline: 0.026,
      position: [0, 1.72, 0],
    })
  );
  // Small steel access door at base of tower
  lhGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.26, 0.52, 0.12), lhDarkMat, {
      outline: 0.012,
      position: [-0.38, 0.62, 0.42],
      rotation: [0, -0.7, 0],
    })
  );
  // Gallery balcony platform + railing ring
  lhGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.62, 0.5, 0.16, 16), lhRedMat, {
      outline: 0.02,
      position: [0, 3.16, 0],
    })
  );
  const railRing = createCelMesh(
    new THREE.TorusGeometry(0.58, 0.022, 6, 18),
    lhDarkMat,
    { outline: 0.01, position: [0, 3.44, 0], rotation: [Math.PI / 2, 0, 0] }
  );
  lhGroup.add(railRing);
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    lhGroup.add(
      createCelMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 5), lhDarkMat, {
        outline: 0.0,
        position: [Math.cos(a) * 0.58, 3.32, Math.sin(a) * 0.58],
      })
    );
  }

  // Lantern room glowing glass core + thin dark mullions
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.48, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe9a6, transparent: true, opacity: 0.92 })
  );
  lanternGlass.position.y = 3.48;
  lhGroup.add(lanternGlass);

  const lanternCore = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), lhLightCoreMat);
  lanternCore.position.y = 3.48;
  lhGroup.add(lanternCore);

  // Red dome cap + lightning finial spire
  lhGroup.add(
    createCelMesh(new THREE.SphereGeometry(0.37, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), lhRedMat, {
      outline: 0.02,
      position: [0, 3.7, 0],
    })
  );
  lhGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.012, 0.028, 0.42, 6), lhRedMat, {
      outline: 0.01,
      position: [0, 4.18, 0],
    })
  );

  // Soft warm glow sprite around lantern room
  const glowTex = createGlowTexture('#fffce0', '#ffd878', '#ff9838');
  const lhGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.9,
    })
  );
  lhGlowSprite.position.y = 3.48;
  lhGlowSprite.scale.set(2.1, 2.1, 1);
  lhGlowSprite.renderOrder = 5;
  lhGroup.add(lhGlowSprite);

  // Warm local point light at lighthouse top
  const lhPointLight = new THREE.PointLight(0xffdf94, 2.2, 8.0, 1.6);
  lhPointLight.position.set(0, 3.48, 0);
  lhGroup.add(lhPointLight);

  // --- Slowly Rotating Dual Volumetric Lighthouse Beams (灯塔光束缓慢旋转) ---
  const beamPivot = new THREE.Group();
  beamPivot.position.set(0, 3.48, 0);

  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#ffe8a0') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalV = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      void main() {
        // vUv.y = 1 at narrow origin tip, 0 at wide open cone end
        float along = smoothstep(0.0, 0.92, vUv.y);
        float edgeSoft = pow(abs(dot(vNormalV, vViewDir)), 1.45);
        float alpha = along * edgeSoft * 0.36;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  // Cone pointing outward along +Z (and opposite -Z twin marine beacon)
  const coneGeo = new THREE.ConeGeometry(1.15, 7.6, 20, 1, true);
  coneGeo.translate(0, -3.8, 0); // Apex at origin, expands toward -Y
  coneGeo.rotateX(Math.PI / 2); // Now expands toward +Z

  const beamA = new THREE.Mesh(coneGeo, beamMat);
  beamA.position.z = 0.25;
  beamA.rotation.x = 0.08; // Slight gentle tilt down toward sea horizon
  beamA.renderOrder = 4;
  beamPivot.add(beamA);

  const beamB = new THREE.Mesh(coneGeo, beamMat);
  beamB.rotation.y = Math.PI;
  beamB.rotation.x = -0.08;
  beamB.position.z = -0.25;
  beamB.renderOrder = 4;
  beamPivot.add(beamB);

  lhGroup.add(beamPivot);
  group.add(lhGroup);

  // --- 3. Small Sailboat on the Twilight Sea (远处海面上的小型帆船) ---
  const boatGroup = new THREE.Group();
  boatGroup.position.set(8.6, WATER_LEVEL - 0.02, 1.35);
  boatGroup.rotation.y = -0.58;

  const hullWhiteMat = createToonMaterial({
    color: 0xf7efe4,
    rimStrength: 0.5,
    rimColor: 0xffb36c,
  });
  const hullBlueMat = createToonMaterial({
    color: 0x3b6796,
    rimStrength: 0.4,
  });
  const deckWoodMat = createToonMaterial({
    color: 0xbe8958,
    rimStrength: 0.35,
  });
  const sailMat = createToonMaterial({
    color: 0xfff5e4,
    rimStrength: 0.6,
    rimColor: 0xffad63,
    side: THREE.DoubleSide,
  });
  const mastWoodMat = createToonMaterial({ color: 0x8f623e });

  // Tapered boat hull using sculpted stretched cylinder/box profile
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 1.15); // sharp bow
  hullShape.quadraticCurveTo(0.46, 0.45, 0.38, -0.78);
  hullShape.lineTo(-0.38, -0.78);
  hullShape.quadraticCurveTo(-0.46, 0.45, 0, 1.15);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.translate(0, 0.24, 0);

  const hull = createCelMesh(hullGeo, hullWhiteMat, { outline: 0.02 });
  boatGroup.add(hull);

  // Navy waterline stripe band
  const stripeGeo = hullGeo.clone();
  stripeGeo.scale(1.02, 0.35, 1.01);
  stripeGeo.translate(0, -0.02, 0);
  boatGroup.add(createCelMesh(stripeGeo, hullBlueMat, { outline: 0.0 }));

  // Warm wooden cockpit deck & tiny cabin roof
  boatGroup.add(
    createCelMesh(new THREE.BoxGeometry(0.48, 0.14, 0.72), deckWoodMat, {
      outline: 0.014,
      position: [0, 0.28, 0.08],
    })
  );
  // Mast & Boom
  boatGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.028, 0.036, 2.25, 8), mastWoodMat, {
      outline: 0.012,
      position: [0, 1.32, 0.14],
    })
  );
  boatGroup.add(
    createCelMesh(new THREE.CylinderGeometry(0.022, 0.022, 1.05, 6), mastWoodMat, {
      outline: 0.01,
      position: [0, 0.62, -0.38],
      rotation: [Math.PI / 2, 0, 0],
    })
  );

  // Gently billowed Mainsail (custom curved triangular cloth)
  const mainSailGeo = new THREE.PlaneGeometry(1.02, 1.72, 6, 8);
  const msPos = mainSailGeo.attributes.position;
  for (let i = 0; i < msPos.count; i++) {
    const ux = (msPos.getX(i) + 0.51) / 1.02; // 0 at mast, 1 at trailing edge
    const uy = (msPos.getY(i) + 0.86) / 1.72; // 0 at bottom boom, 1 at mast top
    // Taper to triangular sail peak at top-mast
    const triX = ux * (1.0 - uy * 0.94) * 1.02;
    const belly = Math.sin(ux * Math.PI) * Math.sin(uy * Math.PI) * 0.18;
    msPos.setXYZ(i, belly, uy * 1.72, -triX);
  }
  mainSailGeo.computeVertexNormals();
  const mainSail = createCelMesh(mainSailGeo, sailMat, {
    outline: 0.014,
    position: [0.02, 0.64, 0.12],
  });
  boatGroup.add(mainSail);

  // Front Jib Sail
  const jibGeo = new THREE.PlaneGeometry(0.75, 1.35, 5, 6);
  const jbPos = jibGeo.attributes.position;
  for (let i = 0; i < jbPos.count; i++) {
    const ux = (jbPos.getX(i) + 0.375) / 0.75;
    const uy = (jbPos.getY(i) + 0.675) / 1.35;
    const triZ = ux * (1.0 - uy * 0.95) * 0.86;
    const belly = Math.sin(ux * Math.PI) * Math.sin(uy * Math.PI) * 0.12;
    jbPos.setXYZ(i, belly, uy * 1.35, triZ);
  }
  jibGeo.computeVertexNormals();
  const jibSail = createCelMesh(jibGeo, sailMat, {
    outline: 0.012,
    position: [0.02, 0.66, 0.18],
  });
  boatGroup.add(jibSail);

  // Tiny warm masthead running lantern on the sailboat
  const boatLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffde8a })
  );
  boatLight.position.set(0, 2.45, 0.14);
  boatGroup.add(boatLight);

  group.add(boatGroup);
  scene.add(group);

  return {
    group,
    update(elapsed) {
      // Slowly rotating lighthouse beam (~1 full revolution every 14 seconds)
      beamPivot.rotation.y = elapsed * 0.45;
      lhGlowSprite.material.opacity = 0.84 + Math.sin(elapsed * 2.2) * 0.1;

      // Gentle marine bobbing & breeze heel for the sailboat
      boatGroup.position.y = WATER_LEVEL - 0.02 + Math.sin(elapsed * 1.35) * 0.045;
      boatGroup.rotation.z = Math.sin(elapsed * 1.05 + 0.6) * 0.055 + 0.04;
      boatGroup.rotation.x = Math.cos(elapsed * 1.2) * 0.032;
    },
  };
}
