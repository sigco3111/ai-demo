import * as THREE from 'three';
import {
  createHullWhiteTextures,
  createMliFoilTextures,
  createModuleBadgeTexture,
  createRadiatorTexture,
  createSolarBackTexture,
  createSolarCellFrontTextures
} from './proceduralTextures';

export interface MaterialLibrary {
  hullWhite: THREE.MeshStandardMaterial;
  hullLightGray: THREE.MeshStandardMaterial;
  hullDarkTrim: THREE.MeshStandardMaterial;
  anodizedAluminum: THREE.MeshStandardMaterial;
  titaniumMetal: THREE.MeshStandardMaterial;
  dockingRingSteel: THREE.MeshStandardMaterial;
  goldMli: THREE.MeshStandardMaterial;
  silverMli: THREE.MeshStandardMaterial;
  radiatorDark: THREE.MeshStandardMaterial;
  solarFront: THREE.MeshPhysicalMaterial;
  solarBack: THREE.MeshStandardMaterial;
  trussCarbon: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  thermalBlack: THREE.MeshStandardMaterial;
  heatShieldCharcoal: THREE.MeshStandardMaterial;
  handrailYellow: THREE.MeshStandardMaterial;
  chinaRed: THREE.MeshStandardMaterial;
  hallPlumeCyan: THREE.MeshStandardMaterial;
  sensorBlue: THREE.MeshStandardMaterial;
  badgeTianhe: THREE.MeshStandardMaterial;
  badgeWentian: THREE.MeshStandardMaterial;
  badgeMengtian: THREE.MeshStandardMaterial;
  badgeTianzhou: THREE.MeshStandardMaterial;
  badgeShenzhou: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(): MaterialLibrary {
  const hullTex = createHullWhiteTextures();
  const goldTex = createMliFoilTextures('gold');
  const silverTex = createMliFoilTextures('silver');
  const solarFrontTex = createSolarCellFrontTextures();
  const solarBackTex = createSolarBackTexture();
  const radiatorTex = createRadiatorTexture();

  const badgeTianheTex = createModuleBadgeTexture('톈허', 'TH-CORE');
  const badgeWentianTex = createModuleBadgeTexture('원톈', 'WT-LAB I');
  const badgeMengtianTex = createModuleBadgeTexture('멍톈', 'MT-LAB II');
  const badgeTianzhouTex = createModuleBadgeTexture('톈저우', 'TZ-CARGO');
  const badgeShenzhouTex = createModuleBadgeTexture('선저우', 'SZ-CREW');

  const hullWhite = new THREE.MeshStandardMaterial({
    color: 0xf4f7fb,
    map: hullTex.map,
    bumpMap: hullTex.bumpMap,
    bumpScale: 0.018,
    roughnessMap: hullTex.roughnessMap,
    roughness: 0.52,
    metalness: 0.14
  });

  const hullLightGray = new THREE.MeshStandardMaterial({
    color: 0xd0d8e4,
    map: hullTex.map,
    bumpMap: hullTex.bumpMap,
    bumpScale: 0.014,
    roughness: 0.48,
    metalness: 0.28
  });

  const hullDarkTrim = new THREE.MeshStandardMaterial({
    color: 0x262d38,
    roughness: 0.56,
    metalness: 0.42
  });

  const anodizedAluminum = new THREE.MeshStandardMaterial({
    color: 0xbec8d6,
    roughness: 0.3,
    metalness: 0.82
  });

  const titaniumMetal = new THREE.MeshStandardMaterial({
    color: 0x8d97a6,
    roughness: 0.36,
    metalness: 0.86
  });

  const dockingRingSteel = new THREE.MeshStandardMaterial({
    color: 0x6f7b8c,
    roughness: 0.32,
    metalness: 0.88
  });

  const goldMli = new THREE.MeshStandardMaterial({
    color: 0xf3be4b,
    map: goldTex.map,
    bumpMap: goldTex.bumpMap,
    bumpScale: 0.045,
    roughness: 0.34,
    metalness: 0.84
  });

  const silverMli = new THREE.MeshStandardMaterial({
    color: 0xd8e0ea,
    map: silverTex.map,
    bumpMap: silverTex.bumpMap,
    bumpScale: 0.036,
    roughness: 0.32,
    metalness: 0.82
  });

  const radiatorDark = new THREE.MeshStandardMaterial({
    color: 0xe6edf6,
    map: radiatorTex,
    roughness: 0.42,
    metalness: 0.24
  });

  const solarFront = new THREE.MeshPhysicalMaterial({
    color: 0x1a3875,
    map: solarFrontTex.map,
    roughnessMap: solarFrontTex.roughnessMap,
    roughness: 0.24,
    metalness: 0.35,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    reflectivity: 0.9
  });

  const solarBack = new THREE.MeshStandardMaterial({
    color: 0xc27e2e,
    map: solarBackTex,
    roughness: 0.48,
    metalness: 0.45
  });

  const trussCarbon = new THREE.MeshStandardMaterial({
    color: 0x2a313c,
    roughness: 0.46,
    metalness: 0.55
  });

  const windowGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0b1a2e,
    emissive: 0x091a30,
    emissiveIntensity: 0.45,
    roughness: 0.08,
    metalness: 0.2,
    clearcoat: 1.0,
    reflectivity: 1.0
  });

  const thermalBlack = new THREE.MeshStandardMaterial({
    color: 0x181d25,
    roughness: 0.65,
    metalness: 0.25
  });

  const heatShieldCharcoal = new THREE.MeshStandardMaterial({
    color: 0x2b2826,
    roughness: 0.78,
    metalness: 0.18
  });

  const handrailYellow = new THREE.MeshStandardMaterial({
    color: 0xe8b63a,
    roughness: 0.42,
    metalness: 0.38
  });

  const chinaRed = new THREE.MeshStandardMaterial({
    color: 0xd93026,
    roughness: 0.4,
    metalness: 0.15
  });

  const hallPlumeCyan = new THREE.MeshStandardMaterial({
    color: 0x56c8ff,
    emissive: 0x26a8ff,
    emissiveIntensity: 1.65,
    roughness: 0.2,
    metalness: 0.1
  });

  const sensorBlue = new THREE.MeshStandardMaterial({
    color: 0x2e7de0,
    emissive: 0x164a94,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.5
  });

  const makeBadgeMat = (map: THREE.CanvasTexture) =>
    new THREE.MeshStandardMaterial({
      map,
      roughness: 0.42,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });

  const badgeTianhe = makeBadgeMat(badgeTianheTex);
  const badgeWentian = makeBadgeMat(badgeWentianTex);
  const badgeMengtian = makeBadgeMat(badgeMengtianTex);
  const badgeTianzhou = makeBadgeMat(badgeTianzhouTex);
  const badgeShenzhou = makeBadgeMat(badgeShenzhouTex);

  const allMaterials = [
    hullWhite,
    hullLightGray,
    hullDarkTrim,
    anodizedAluminum,
    titaniumMetal,
    dockingRingSteel,
    goldMli,
    silverMli,
    radiatorDark,
    solarFront,
    solarBack,
    trussCarbon,
    windowGlass,
    thermalBlack,
    heatShieldCharcoal,
    handrailYellow,
    chinaRed,
    hallPlumeCyan,
    sensorBlue,
    badgeTianhe,
    badgeWentian,
    badgeMengtian,
    badgeTianzhou,
    badgeShenzhou
  ];

  const allTextures = [
    hullTex.map,
    hullTex.bumpMap,
    hullTex.roughnessMap,
    goldTex.map,
    goldTex.bumpMap,
    silverTex.map,
    silverTex.bumpMap,
    solarFrontTex.map,
    solarFrontTex.roughnessMap,
    solarBackTex,
    radiatorTex,
    badgeTianheTex,
    badgeWentianTex,
    badgeMengtianTex,
    badgeTianzhouTex,
    badgeShenzhouTex
  ];

  return {
    hullWhite,
    hullLightGray,
    hullDarkTrim,
    anodizedAluminum,
    titaniumMetal,
    dockingRingSteel,
    goldMli,
    silverMli,
    radiatorDark,
    solarFront,
    solarBack,
    trussCarbon,
    windowGlass,
    thermalBlack,
    heatShieldCharcoal,
    handrailYellow,
    chinaRed,
    hallPlumeCyan,
    sensorBlue,
    badgeTianhe,
    badgeWentian,
    badgeMengtian,
    badgeTianzhou,
    badgeShenzhou,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      allTextures.forEach((t) => t.dispose());
    }
  };
}
