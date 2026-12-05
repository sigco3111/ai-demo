import * as THREE from 'three';
import { FINISH_SPECS, FinishId } from '../config/specs';

/**
 * Generates an offline procedural brushed stainless-steel texture (albedo + subtle grain)
 * for Battery 1 (L-shaped) and Battery 2 (rectangular) inspired by Apple 127676 internal views.
 */
function createSteelBatteryTexture(labelLines: string[]): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base brushed stainless steel gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#9fa4ab');
  grad.addColorStop(0.5, '#b6bbc2');
  grad.addColorStop(1, '#8d9299');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal brushed micro-streaks
  for (let y = 0; y < h; y += 2) {
    const v = 135 + Math.floor(Math.sin(y * 0.73) * 10 + Math.cos(y * 1.9) * 8);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.16)`;
    ctx.fillRect(0, y, w, 1);
  }

  // Subtle welded perimeter seam line
  ctx.strokeStyle = 'rgba(55,60,68,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Subtle laser-etched technical markings (clearly marked schematic/reference)
  ctx.fillStyle = 'rgba(50,55,62,0.58)';
  ctx.font = '600 18px "SF Mono", Consolas, monospace';
  labelLines.forEach((line, idx) => {
    ctx.fillText(line, 36, h - 115 + idx * 24);
  });

  // Small QR-like fiducial square matching 127676 photo
  ctx.fillStyle = 'rgba(60,66,74,0.42)';
  ctx.fillRect(36, h - 165, 26, 26);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates an offline procedural EMI-shielded single-layer Logic Board texture
 * matching the dark graphite/EMI shields and gold-rimmed BTB connectors in Support 127676.
 */
function createLogicBoardTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Matte black-charcoal solder mask base
  ctx.fillStyle = '#181b20';
  ctx.fillRect(0, 0, w, h);

  // Graphite thermal / EMI shield pads
  ctx.fillStyle = '#252930';
  ctx.fillRect(34, 42, 430, 290);
  ctx.strokeStyle = '#3b414c';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 42, 430, 290);

  // A20 Pro die zone subtle etched indicator
  ctx.fillStyle = '#1e232a';
  ctx.fillRect(110, 96, 170, 150);
  ctx.strokeStyle = '#535c6b';
  ctx.lineWidth = 2;
  ctx.strokeRect(110, 96, 170, 150);
  ctx.fillStyle = '#8b95a5';
  ctx.font = '600 22px "SF Mono", Consolas, monospace';
  ctx.fillText('A20 Pro', 148, 170);
  ctx.font = '400 14px "SF Mono", Consolas, monospace';
  ctx.fillText('VC THERMAL ZONE', 132, 198);

  // Gold-rimmed BTB flex connectors along hinge edge
  for (let i = 0; i < 4; i++) {
    const cy = 80 + i * 86;
    ctx.fillStyle = '#2a2e36';
    ctx.fillRect(380, cy, 86, 48);
    ctx.strokeStyle = '#c8a65c';
    ctx.lineWidth = 2;
    ctx.strokeRect(386, cy + 6, 74, 36);
    for (let p = 0; p < 10; p++) {
      ctx.fillStyle = '#d4b56a';
      ctx.fillRect(392 + p * 6.5, cy + 10, 3, 28);
    }
  }

  // Micro passive components (schematic grid)
  for (let i = 0; i < 48; i++) {
    const rx = 44 + ((i * 73) % 310);
    const ry = 355 + ((i * 37) % 120);
    ctx.fillStyle = i % 3 === 0 ? '#a88a54' : '#3a414c';
    ctx.fillRect(rx, ry, 10, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates an offline subtle bead-blasted bump/roughness micro-grain texture
 * for the 3D-printed titanium hinge cover and frosted Ceramic Shield back glass.
 */
function createMicroGrainTexture(intensity = 18): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + Math.floor((rand() - 0.5) * intensity * 2);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export class MaterialLibrary {
  // Exterior materials (mutated in-place on finish change — zero mesh rebuild!)
  readonly frameMetal: THREE.MeshPhysicalMaterial;
  readonly hingeSpineMetal: THREE.MeshPhysicalMaterial;
  readonly backGlass: THREE.MeshPhysicalMaterial;
  readonly cameraPlateau: THREE.MeshPhysicalMaterial;
  readonly appleLogo: THREE.MeshPhysicalMaterial;
  readonly cameraRing: THREE.MeshPhysicalMaterial;
  readonly antennaBand: THREE.MeshStandardMaterial;
  readonly buttonMetal: THREE.MeshPhysicalMaterial;
  readonly camControlSapphire: THREE.MeshPhysicalMaterial;
  readonly innerTrim: THREE.MeshStandardMaterial;
  readonly portRecess: THREE.MeshStandardMaterial;
  readonly screwMetal: THREE.MeshStandardMaterial;

  // Optical camera stack materials
  readonly cameraWellDark: THREE.MeshStandardMaterial;
  readonly cameraOpticCoat: THREE.MeshPhysicalMaterial;
  readonly cameraSapphireGlass: THREE.MeshPhysicalMaterial;
  readonly flashDiffuser: THREE.MeshPhysicalMaterial;
  readonly micMesh: THREE.MeshStandardMaterial;

  // Screen & cover glass materials
  readonly outerCoverGlass: THREE.MeshPhysicalMaterial;
  readonly outerBezelBlack: THREE.MeshPhysicalMaterial;
  readonly innerScreenBase: THREE.MeshPhysicalMaterial;
  readonly outerScreenBase: THREE.MeshPhysicalMaterial;

  // Internal teardown materials
  readonly titaniumBackingPlate: THREE.MeshStandardMaterial;
  readonly hingeInternalSteel: THREE.MeshStandardMaterial;
  readonly hingeGearAccent: THREE.MeshStandardMaterial;
  readonly battery1Steel: THREE.MeshStandardMaterial;
  readonly battery2Steel: THREE.MeshStandardMaterial;
  readonly logicBoardMat: THREE.MeshStandardMaterial;
  readonly vaporChamberCopper: THREE.MeshStandardMaterial;
  readonly ioBoardMat: THREE.MeshStandardMaterial;
  readonly speakerPlastic: THREE.MeshStandardMaterial;
  readonly tapticBody: THREE.MeshStandardMaterial;
  readonly magsafeCoil: THREE.MeshStandardMaterial;
  readonly magsafeMagnet: THREE.MeshStandardMaterial;
  readonly flexCableMat: THREE.MeshStandardMaterial;
  readonly cameraBracketMat: THREE.MeshPhysicalMaterial;
  readonly sensorHousingMat: THREE.MeshStandardMaterial;

  private textures: THREE.Texture[] = [];
  private originalEmissives = new Map<THREE.Mesh, { color: number; intensity: number }>();
  private highlightedMeshes: THREE.Mesh[] = [];

  constructor(initialFinish: FinishId) {
    const grainTex = createMicroGrainTexture(20);
    const fineGrainTex = createMicroGrainTexture(10);
    const bat1Tex = createSteelBatteryTexture([
      'iPhone Duo · Battery 1',
      'Model NA333 · Steel Case',
      '~1921 mAh / 7.5 Wh (Teardown Ref)'
    ]);
    const bat2Tex = createSteelBatteryTexture([
      'iPhone Duo · Battery 2',
      'Primary Steel-Cased Cell',
      '~2962 mAh / 11.6 Wh (Teardown Ref)'
    ]);
    const pcbTex = createLogicBoardTexture();
    this.textures.push(grainTex, fineGrainTex, bat1Tex, bat2Tex, pcbTex);

    const spec = FINISH_SPECS[initialFinish];

    // Mirror-polished Grade 5 Titanium rail ("经抛光处理的 5 级钛金属打造镜面外观")
    this.frameMetal = new THREE.MeshPhysicalMaterial({
      color: spec.frameColor,
      metalness: 0.96,
      roughness: 0.11,
      clearcoat: 0.45,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.35
    });

    // Bead-blasted matte 3D-printed Titanium hinge cover ("对比鲜明的微珠喷砂效果")
    this.hingeSpineMetal = new THREE.MeshPhysicalMaterial({
      color: spec.hingeSpineColor,
      metalness: 0.86,
      roughness: 0.42,
      bumpMap: grainTex,
      bumpScale: 0.008,
      envMapIntensity: 1.05
    });

    // Matte Ceramic Shield back glass
    this.backGlass = new THREE.MeshPhysicalMaterial({
      color: spec.backGlassColor,
      metalness: 0.04,
      roughness: 0.36,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      bumpMap: fineGrainTex,
      bumpScale: 0.003,
      envMapIntensity: 0.9
    });

    // Smooth sculpted camera plateau (slightly cleaner satin gloss than frosted back)
    this.cameraPlateau = new THREE.MeshPhysicalMaterial({
      color: spec.plateauColor,
      metalness: 0.06,
      roughness: 0.24,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.0
    });

    this.appleLogo = new THREE.MeshPhysicalMaterial({
      color: spec.logoColor,
      metalness: spec.logoMetalness,
      roughness: spec.logoRoughness,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.25
    });

    this.cameraRing = new THREE.MeshPhysicalMaterial({
      color: spec.cameraRingColor,
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 0.4,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.4
    });

    this.antennaBand = new THREE.MeshStandardMaterial({
      color: spec.antennaColor,
      metalness: 0.18,
      roughness: 0.45
    });

    this.buttonMetal = new THREE.MeshPhysicalMaterial({
      color: spec.buttonColor,
      metalness: 0.95,
      roughness: 0.14,
      clearcoat: 0.35,
      envMapIntensity: 1.3
    });

    // Nearly-flush sapphire crystal capacitive Camera Control
    this.camControlSapphire = new THREE.MeshPhysicalMaterial({
      color: 0x1e252e,
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.2
    });

    this.innerTrim = new THREE.MeshStandardMaterial({
      color: spec.innerTrimColor,
      metalness: 0.15,
      roughness: 0.42
    });

    this.portRecess = new THREE.MeshStandardMaterial({
      color: 0x0b0d11,
      metalness: 0.3,
      roughness: 0.65
    });

    this.screwMetal = new THREE.MeshStandardMaterial({
      color: 0x9aa0a8,
      metalness: 0.92,
      roughness: 0.24
    });

    // Multi-layer restrained optical camera system (never glowing buttons!)
    this.cameraWellDark = new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      metalness: 0.25,
      roughness: 0.55
    });

    this.cameraOpticCoat = new THREE.MeshPhysicalMaterial({
      color: 0x101c2e,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.45,
      iridescenceIOR: 1.45,
      envMapIntensity: 1.15
    });

    this.cameraSapphireGlass = new THREE.MeshPhysicalMaterial({
      color: 0xeef5ff,
      metalness: 0.05,
      roughness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0,
      ior: 1.77,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      envMapIntensity: 1.35
    });

    this.flashDiffuser = new THREE.MeshPhysicalMaterial({
      color: 0xf4ecd8,
      metalness: 0.05,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08
    });

    this.micMesh = new THREE.MeshStandardMaterial({
      color: 0x1a1e24,
      metalness: 0.4,
      roughness: 0.72
    });

    // Outer display bezel & glossy Ceramic Shield 2
    this.outerBezelBlack = new THREE.MeshPhysicalMaterial({
      color: 0x090b0f,
      metalness: 0.05,
      roughness: 0.09,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.1
    });

    this.outerCoverGlass = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
      envMapIntensity: 1.15
    });

    // Inner display: nano-texture subtle matte sheen ("纳米纹理表层可减少眩光与反光")
    this.innerScreenBase = new THREE.MeshPhysicalMaterial({
      color: 0x050608,
      emissive: 0xffffff,
      emissiveIntensity: 1.0,
      roughness: 0.36,
      metalness: 0.01,
      clearcoat: 0.14,
      clearcoatRoughness: 0.38,
      envMapIntensity: 0.2
    });

    // Outer display: crisp glossy Ceramic Shield 2 with anti-reflective coating
    this.outerScreenBase = new THREE.MeshPhysicalMaterial({
      color: 0x040507,
      emissive: 0xffffff,
      emissiveIntensity: 1.0,
      roughness: 0.08,
      metalness: 0.01,
      clearcoat: 0.85,
      clearcoatRoughness: 0.06,
      envMapIntensity: 0.34
    });

    // Internal Teardown Materials
    this.titaniumBackingPlate = new THREE.MeshStandardMaterial({
      color: 0x6f757e,
      metalness: 0.82,
      roughness: 0.34
    });

    this.hingeInternalSteel = new THREE.MeshStandardMaterial({
      color: 0x8c939c,
      metalness: 0.9,
      roughness: 0.26
    });

    this.hingeGearAccent = new THREE.MeshStandardMaterial({
      color: 0x4b535e,
      metalness: 0.85,
      roughness: 0.32
    });

    this.battery1Steel = new THREE.MeshStandardMaterial({
      map: bat1Tex,
      metalness: 0.78,
      roughness: 0.32
    });

    this.battery2Steel = new THREE.MeshStandardMaterial({
      map: bat2Tex,
      metalness: 0.78,
      roughness: 0.32
    });

    this.logicBoardMat = new THREE.MeshStandardMaterial({
      map: pcbTex,
      metalness: 0.35,
      roughness: 0.44
    });

    this.vaporChamberCopper = new THREE.MeshStandardMaterial({
      color: 0xb67b56,
      metalness: 0.84,
      roughness: 0.28
    });

    this.ioBoardMat = new THREE.MeshStandardMaterial({
      color: 0x1e2229,
      metalness: 0.38,
      roughness: 0.46
    });

    this.speakerPlastic = new THREE.MeshStandardMaterial({
      color: 0x1e2127,
      metalness: 0.14,
      roughness: 0.62
    });

    this.tapticBody = new THREE.MeshStandardMaterial({
      color: 0x3b4048,
      metalness: 0.72,
      roughness: 0.35
    });

    this.magsafeCoil = new THREE.MeshStandardMaterial({
      color: 0xc28a52,
      metalness: 0.86,
      roughness: 0.28
    });

    this.magsafeMagnet = new THREE.MeshStandardMaterial({
      color: 0x7b828c,
      metalness: 0.78,
      roughness: 0.36
    });

    this.flexCableMat = new THREE.MeshStandardMaterial({
      color: 0x181a1f,
      metalness: 0.28,
      roughness: 0.45,
      side: THREE.DoubleSide
    });

    this.cameraBracketMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8ccd2,
      metalness: 0.55,
      roughness: 0.28,
      clearcoat: 0.2
    });

    this.sensorHousingMat = new THREE.MeshStandardMaterial({
      color: 0x7a808a,
      metalness: 0.8,
      roughness: 0.3
    });
  }

  applyFinish(finish: FinishId): void {
    const spec = FINISH_SPECS[finish];
    this.frameMetal.color.setHex(spec.frameColor);
    this.hingeSpineMetal.color.setHex(spec.hingeSpineColor);
    this.backGlass.color.setHex(spec.backGlassColor);
    this.cameraPlateau.color.setHex(spec.plateauColor);
    this.appleLogo.color.setHex(spec.logoColor);
    this.appleLogo.metalness = spec.logoMetalness;
    this.appleLogo.roughness = spec.logoRoughness;
    this.cameraRing.color.setHex(spec.cameraRingColor);
    this.antennaBand.color.setHex(spec.antennaColor);
    this.buttonMetal.color.setHex(spec.buttonColor);
    this.innerTrim.color.setHex(spec.innerTrimColor);
  }

  /**
   * Applies a restrained cool-blue selection highlight on target root object(s)
   * and guarantees exact material restoration upon deselection.
   */
  setHighlight(roots: THREE.Object3D | THREE.Object3D[] | null): void {
    this.clearHighlight();
    if (!roots) return;
    const list = Array.isArray(roots) ? roots : [roots];

    for (const root of list) {
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        if (obj.userData.noHighlight) return;
        const mat = obj.material;
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (!obj.userData._origMat) {
            obj.userData._origMat = mat;
            const clone = mat.clone();
            clone.emissive.setHex(0x2d68a8);
            clone.emissiveIntensity = 0.34;
            obj.material = clone;
            obj.userData._hlMat = clone;
          }
          this.highlightedMeshes.push(obj);
        }
      });
    }
  }

  clearHighlight(): void {
    for (const mesh of this.highlightedMeshes) {
      if (mesh.userData._origMat) {
        mesh.material = mesh.userData._origMat;
        if (mesh.userData._hlMat) {
          (mesh.userData._hlMat as THREE.Material).dispose();
          delete mesh.userData._hlMat;
        }
        delete mesh.userData._origMat;
      }
    }
    this.highlightedMeshes = [];
    this.originalEmissives.clear();
  }

  dispose(): void {
    this.clearHighlight();
    this.textures.forEach((t) => t.dispose());
    const mats = [
      this.frameMetal,
      this.hingeSpineMetal,
      this.backGlass,
      this.cameraPlateau,
      this.appleLogo,
      this.cameraRing,
      this.antennaBand,
      this.buttonMetal,
      this.camControlSapphire,
      this.innerTrim,
      this.portRecess,
      this.screwMetal,
      this.cameraWellDark,
      this.cameraOpticCoat,
      this.cameraSapphireGlass,
      this.flashDiffuser,
      this.micMesh,
      this.outerBezelBlack,
      this.outerCoverGlass,
      this.innerScreenBase,
      this.outerScreenBase,
      this.titaniumBackingPlate,
      this.hingeInternalSteel,
      this.hingeGearAccent,
      this.battery1Steel,
      this.battery2Steel,
      this.logicBoardMat,
      this.vaporChamberCopper,
      this.ioBoardMat,
      this.speakerPlastic,
      this.tapticBody,
      this.magsafeCoil,
      this.magsafeMagnet,
      this.flexCableMat,
      this.cameraBracketMat,
      this.sensorHousingMat
    ];
    mats.forEach((m) => m.dispose());
  }
}
