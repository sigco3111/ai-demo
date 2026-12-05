import * as THREE from 'three';

// Shared global lighting direction synced with skyAndLights.js
export const SUN_DIRECTION = new THREE.Vector3(-0.62, 0.27, -0.74).normalize();
export const INK_COLOR = new THREE.Color('#251c38');

// Crisp 4-tone cel ramp texture (NearestFilter gives authentic anime bands)
function createToonGradientMap(steps = [78, 148, 212, 255]) {
  const data = new Uint8Array(steps.length * 4);
  for (let i = 0; i < steps.length; i++) {
    const v = steps[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export const TOON_GRADIENT_4 = createToonGradientMap([68, 138, 206, 255]);
export const TOON_GRADIENT_3 = createToonGradientMap([82, 178, 255]);
export const TOON_GRADIENT_SOFT = createToonGradientMap([96, 152, 198, 232, 255]);

/**
 * Creates a stylized Japanese anime cel-shaded material ("三渲二")
 * built on MeshToonMaterial so it seamlessly uses Three.js shadow maps and lights,
 * enhanced with chromatic twilight shadow tint, crisp sunset Fresnel rim light,
 * and optional stepped anime specular glint.
 */
export function createToonMaterial(options = {}) {
  const {
    color = 0xffffff,
    map = null,
    emissive = 0x000000,
    emissiveIntensity = 1.0,
    emissiveMap = null,
    side = THREE.FrontSide,
    transparent = false,
    opacity = 1.0,
    depthWrite = true,
    gradientMap = TOON_GRADIENT_4,
    rimStrength = 0.42,
    rimColor = 0xffb36c,
    rimPower = 2.8,
    shadowTint = 0x3b3568,
    shadowTintStrength = 0.24,
    specularStrength = 0.0,
    specularColor = 0xffe4c4,
    specularThreshold = 0.92,
    interior = false,
    vertexColors = false,
  } = options;

  const finalRimStrength = interior ? rimStrength * 0.2 : rimStrength;
  const finalShadowTint = interior ? 0x5c3928 : shadowTint;
  const finalShadowTintStrength = interior ? 0.16 : shadowTintStrength;

  const mat = new THREE.MeshToonMaterial({
    color,
    map,
    emissive,
    emissiveIntensity,
    emissiveMap,
    side,
    transparent,
    opacity,
    depthWrite,
    gradientMap,
    vertexColors,
  });

  const uniforms = {
    uSunDir: { value: SUN_DIRECTION },
    uRimColor: { value: new THREE.Color(rimColor) },
    uRimStrength: { value: finalRimStrength },
    uRimPower: { value: rimPower },
    uShadowTint: { value: new THREE.Color(finalShadowTint) },
    uShadowTintStrength: { value: finalShadowTintStrength },
    uSpecStrength: { value: specularStrength },
    uSpecColor: { value: new THREE.Color(specularColor) },
    uSpecThreshold: { value: specularThreshold },
  };

  mat.userData.animeUniforms = uniforms;
  mat.customProgramCacheKey = () =>
    `anime_toon_v1_${specularStrength > 0 ? 'spec' : 'matte'}_${interior ? 'int' : 'ext'}`;

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vAnimeWorldNormal;
        varying vec3 vAnimeWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vAnimeWorldNormal = normalize( mat3( modelMatrix ) * objectNormal );
        vAnimeWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vAnimeWorldNormal;
        varying vec3 vAnimeWorldPos;
        uniform vec3 uSunDir;
        uniform vec3 uRimColor;
        uniform float uRimStrength;
        uniform float uRimPower;
        uniform vec3 uShadowTint;
        uniform float uShadowTintStrength;
        uniform float uSpecStrength;
        uniform vec3 uSpecColor;
        uniform float uSpecThreshold;`
      )
      .replace(
        'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
        `
        // Chromatic shadow tinting (violet twilight outdoors, warm amber indoors)
        float directLum = dot( reflectedLight.directDiffuse, vec3( 0.299, 0.587, 0.114 ) );
        float shadowFactor = 1.0 - smoothstep( 0.04, 0.34, directLum );
        vec3 tintedIndirect = mix(
          reflectedLight.indirectDiffuse,
          reflectedLight.indirectDiffuse * 0.65 + diffuseColor.rgb * uShadowTint * 0.52,
          shadowFactor * uShadowTintStrength
        );

        // Stepped anime sunset rim highlight
        vec3 viewDirW = normalize( cameraPosition - vAnimeWorldPos );
        vec3 nW = normalize( vAnimeWorldNormal );
        float fresnel = pow( clamp( 1.0 - abs( dot( nW, viewDirW ) ), 0.0, 1.0 ), uRimPower );
        float sunWrap = smoothstep( -0.25, 0.55, dot( nW, uSunDir ) );
        float upWrap = smoothstep( -0.3, 0.6, nW.y );
        float rimBand = smoothstep( 0.38, 0.54, fresnel * ( 0.35 + 0.65 * sunWrap ) * ( 0.5 + 0.5 * upWrap ) );
        vec3 rimLight = uRimColor * rimBand * uRimStrength;

        // Optional crisp stepped cel specular glint
        vec3 celSpec = vec3( 0.0 );
        if ( uSpecStrength > 0.001 ) {
          vec3 halfVec = normalize( uSunDir + viewDirW );
          float ndh = max( dot( nW, halfVec ), 0.0 );
          float specBand = smoothstep( uSpecThreshold - 0.015, uSpecThreshold + 0.01, ndh );
          celSpec = uSpecColor * specBand * uSpecStrength * ( 1.0 - shadowFactor * 0.8 );
        }

        vec3 outgoingLight = reflectedLight.directDiffuse + tintedIndirect + rimLight + celSpec + totalEmissiveRadiance;
        `
      );
  };

  return mat;
}

const outlineMaterialCache = new Map();

/**
 * Distance-aware inverted-hull outline ShaderMaterial so anime ink contours stay
 * crisp from panoramic orbit distance AND delicate when zoomed inside the RV.
 */
export function getOutlineMaterial(thickness = 0.028, colorHex = '#251c38') {
  const key = `${thickness.toFixed(4)}_${colorHex}`;
  if (outlineMaterialCache.has(key)) {
    return outlineMaterialCache.get(key);
  }
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uThickness: { value: thickness },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float dist = length(cameraPosition - worldPos.xyz);
        float scaleFactor = clamp(dist * 0.036, 0.42, 1.85);
        vec3 extruded = position + normalize(normal) * (uThickness * scaleFactor);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  });
  outlineMaterialCache.set(key, mat);
  return mat;
}

const creaseLineMaterialCache = new Map();
export function getCreaseMaterial(colorHex = '#2a203e', opacity = 0.68) {
  const key = `${colorHex}_${opacity.toFixed(2)}`;
  if (creaseLineMaterialCache.has(key)) return creaseLineMaterialCache.get(key);
  const mat = new THREE.LineBasicMaterial({
    color: new THREE.Color(colorHex),
    transparent: opacity < 1,
    opacity,
  });
  creaseLineMaterialCache.set(key, mat);
  return mat;
}

/**
 * Convenience builder: creates a toon mesh with optional inverted-hull outline
 * and/or crisp anime crease edges.
 */
export function createCelMesh(geometry, material, opts = {}) {
  const {
    outline = 0.022,
    outlineColor = '#251c38',
    edges = false,
    edgeThreshold = 34,
    edgeColor = '#2b2140',
    edgeOpacity = 0.52,
    castShadow = true,
    receiveShadow = true,
    position = null,
    rotation = null,
    scale = null,
    name = '',
  } = opts;

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  if (name) mesh.name = name;
  if (position) mesh.position.set(position[0], position[1], position[2]);
  if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  if (scale) {
    if (typeof scale === 'number') mesh.scale.setScalar(scale);
    else mesh.scale.set(scale[0], scale[1], scale[2]);
  }

  if (outline && outline > 0) {
    const outMesh = new THREE.Mesh(geometry, getOutlineMaterial(outline, outlineColor));
    outMesh.castShadow = false;
    outMesh.receiveShadow = false;
    outMesh.renderOrder = 0;
    mesh.add(outMesh);
  }

  if (edges) {
    const edgeGeo = new THREE.EdgesGeometry(geometry, edgeThreshold);
    const line = new THREE.LineSegments(edgeGeo, getCreaseMaterial(edgeColor, edgeOpacity));
    line.renderOrder = 1;
    mesh.add(line);
  }

  return mesh;
}

/**
 * Helper to create crisp radial glow sprites (for fairy lights, lanterns, lighthouse lamp).
 */
export function createGlowTexture(innerHex = '#fff8dc', midHex = '#ffbe5c', outerHex = '#ff7b2e') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, innerHex);
  grad.addColorStop(0.28, midHex);
  grad.addColorStop(0.62, outerHex + '55');
  grad.addColorStop(1.0, outerHex + '00');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
