import * as THREE from 'three';

/**
 * Controlled hand-molded clay geometry sculptor.
 * Applies smooth, deterministic, low-frequency organic undulation and slight pinch
 * without chaotic spiky jitter, then recomputes smooth normals.
 */
export function sculptClayGeometry(geometry, options = {}) {
  const {
    amp = 0.025,
    freq = 3.2,
    seed = 1.0,
    taperY = 0.0,
    flattenBottom = false,
  } = options;

  const pos = geometry.attributes.position;
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const minY = bb.min.y;
  const maxY = bb.max.y;
  const spanY = Math.max(0.001, maxY - minY);

  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = (v.y - minY) / spanY; // 0 at bottom, 1 at top

    // Smooth deterministic harmonic waves (mimics hand-rolling & thumb pressure)
    const w1 =
      Math.sin(v.x * freq + seed * 1.7) *
      Math.cos(v.y * (freq * 0.85) - seed * 0.9) *
      Math.sin(v.z * freq + seed * 2.3);
    const w2 =
      Math.cos((v.x - v.z) * freq * 0.65 + seed * 3.1) *
      Math.sin((v.y + v.x) * freq * 0.55 - seed);

    const wave = (w1 * 0.65 + w2 * 0.35) * amp;

    // Optional organic taper along height (e.g., chunky stools, mugs, poles)
    const taper = 1.0 + taperY * (ny - 0.5);
    v.x = v.x * taper + wave * 0.95;
    v.z = v.z * taper + (w2 * 0.6 - w1 * 0.4) * amp;

    if (!flattenBottom || ny > 0.08) {
      v.y += wave * 0.65;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Creates a true thick cut-cardstock paper sheet with distinct face & pale cut-edge materials.
 * Centered in Z thickness so layer spacing is exact.
 */
export function createPaperCutSheet(shape, thickness, faceMat, edgeMat, curveSegments = 16) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments,
  });
  geo.translate(0, 0, -thickness * 0.5);
  const mesh = new THREE.Mesh(geo, [faceMat, edgeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Custom GLSL Manga / Pen-and-Ink ShaderMaterial for World 4 《午夜未结案》.
 * Features:
 * - Stepped monochrome ink values (Bristol paper white -> light tone -> hatched shadow -> India ink)
 * - fwidth-anti-aliased selective pen hatching & cross-hatching ONLY in shadow bands (never shimmers)
 * - Crisp noir Venetian blind light bars blended harmonically with the swinging desk lamp pool
 */
const MANGA_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const MANGA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uBaseTone;
  uniform vec3 uKeyDir;
  uniform vec3 uLampPos;
  uniform vec3 uLampTarget;
  uniform float uLampIntensity;
  uniform float uBlindsStrength;
  uniform float uHatchScale;
  uniform float uHatchMix;
  uniform float uOpacity;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  // Anti-aliased procedural pen stroke pattern using fwidth so zoomed-out views never flicker
  float hatchPattern(float coord, float lineWidth) {
    float fw = max(fwidth(coord), 0.001);
    // Automatically fade strokes smoothly before Nyquist limit
    float aaStrength = 1.0 - smoothstep(0.32, 0.88, fw);
    float f = abs(fract(coord) - 0.5);
    float line = 1.0 - smoothstep(lineWidth - fw * 0.7, lineWidth + fw * 0.7, f);
    return line * aaStrength;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // 1. Directional key lighting (softened hemisphere wrap for clear comic volume)
    float ndl = dot(N, normalize(uKeyDir)) * 0.5 + 0.5;
    float upBias = clamp(N.y * 0.25 + 0.75, 0.55, 1.0);

    // 2. Local detective desk lamp spotlight pool
    vec3 lampToFrag = vWorldPos - uLampPos;
    float dist = length(lampToFrag);
    vec3 fragDir = lampToFrag / max(dist, 0.0001);
    vec3 spotDir = normalize(uLampTarget - uLampPos);
    float spotCos = dot(fragDir, spotDir);
    float cone = smoothstep(0.56, 0.86, spotCos);
    float atten = 1.0 / (1.0 + 0.24 * dist * dist);
    float lampNdl = max(dot(N, -fragDir), 0.18);
    float lampPool = lampNdl * cone * atten * 1.65 * uLampIntensity;

    // 3. Graphic Noir Venetian Blind light shafts slanting from the left window
    float blindPhase = (vWorldPos.y * 1.05 + vWorldPos.x * 0.48 + vWorldPos.z * 0.16) * 4.8;
    float blindBar = smoothstep(-0.14, 0.14, sin(blindPhase * 3.1415926));
    // Keep blinds graphical without crushing the desk; lamp pool overrides dark bars cleanly
    float blindsMod = mix(1.0, mix(0.64, 1.08, blindBar), uBlindsStrength * (1.0 - clamp(lampPool * 1.1, 0.0, 0.88)));

    // Combined monochrome luminance
    float lum = (ndl * 0.62 + 0.16) * upBias * uBaseTone * blindsMod + lampPool * (0.48 + 0.52 * uBaseTone);

    // 4. Stepped Manga ink value bands
    vec3 paperWhite = vec3(0.955, 0.945, 0.915);
    vec3 lightTone  = vec3(0.845, 0.835, 0.805);
    vec3 midTone    = vec3(0.61, 0.60, 0.58);
    vec3 deepShade  = vec3(0.25, 0.245, 0.25);
    vec3 indiaInk   = vec3(0.085, 0.085, 0.095);

    // Selective pen hatching coordinates (anchored to world space for architectural consistency)
    float hCoord1 = (vWorldPos.x * 0.85 + vWorldPos.y * 0.95 + vWorldPos.z * 0.65) * uHatchScale;
    float hCoord2 = (vWorldPos.x * 0.75 - vWorldPos.y * 0.9 + vWorldPos.z * 0.55) * uHatchScale;

    float h1 = hatchPattern(hCoord1, 0.11) * uHatchMix;
    float h2 = hatchPattern(hCoord2, 0.10) * uHatchMix;

    vec3 col;
    if (lum > 0.72) {
      col = paperWhite;
    } else if (lum > 0.53) {
      // Crisp light comic tone with very delicate single-stroke shading on lower end
      float subtleHatch = h1 * smoothstep(0.62, 0.53, lum) * 0.35;
      col = mix(lightTone, indiaInk, subtleHatch);
    } else if (lum > 0.33) {
      // Mid shadow: clear graphic pen-hatching
      float stroke = h1 * 0.78;
      col = mix(midTone, indiaInk, stroke);
    } else if (lum > 0.17) {
      // Deep shadow: cross-hatching over dark charcoal
      float crossStroke = clamp(h1 * 0.85 + h2 * 0.75, 0.0, 1.0);
      col = mix(deepShade, indiaInk, crossStroke * 0.78);
    } else {
      col = indiaInk;
    }

    // Subtle graphic grazing ink contour reinforcement
    float rim = 1.0 - max(dot(N, V), 0.0);
    float rimInk = smoothstep(0.74, 0.92, rim) * 0.55;
    col = mix(col, indiaInk, rimInk);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createMangaSharedUniforms() {
  return {
    uKeyDir: { value: new THREE.Vector3(0.55, 0.82, 0.45).normalize() },
    uLampPos: { value: new THREE.Vector3(-0.75, 2.25, -0.35) },
    uLampTarget: { value: new THREE.Vector3(-0.05, 1.72, 0.08) },
    uLampIntensity: { value: 1.0 },
  };
}

export function createMangaMaterial(sharedUniforms, options = {}) {
  const {
    baseTone = 0.82,
    blindsStrength = 0.75,
    hatchScale = 16.0,
    hatchMix = 0.85,
    side = THREE.FrontSide,
  } = options;

  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseTone: { value: baseTone },
      uKeyDir: sharedUniforms.uKeyDir,
      uLampPos: sharedUniforms.uLampPos,
      uLampTarget: sharedUniforms.uLampTarget,
      uLampIntensity: sharedUniforms.uLampIntensity,
      uBlindsStrength: { value: blindsStrength },
      uHatchScale: { value: hatchScale },
      uHatchMix: { value: hatchMix },
      uOpacity: { value: 1.0 },
    },
    vertexShader: MANGA_VERTEX_SHADER,
    fragmentShader: MANGA_FRAGMENT_SHADER,
    side,
  });
}

// Crisp structural comic ink edge lines for planar/architectural manga objects
export function addMangaEdges(mesh, inkLineMat, thresholdAngle = 22) {
  const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lines = new THREE.LineSegments(edgesGeo, inkLineMat);
  lines.renderOrder = 2;
  mesh.add(lines);
  return lines;
}

// Inverted-hull silhouette ink outline for rounded manga objects (lamp shade, mug, hat, cat)
export function addMangaHull(mesh, inkHullMat, scaleFactor = 1.045) {
  const hull = new THREE.Mesh(mesh.geometry, inkHullMat);
  hull.scale.setScalar(scaleFactor);
  hull.castShadow = false;
  hull.receiveShadow = false;
  mesh.add(hull);
  return hull;
}
