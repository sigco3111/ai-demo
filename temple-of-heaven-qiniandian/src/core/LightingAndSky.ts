import * as THREE from 'three';

export interface SkyAndLightingRig {
  sunLight: THREE.DirectionalLight;
  update: (elapsedSeconds: number) => void;
  dispose: () => void;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDirection;
  uniform float uTime;
  varying vec3 vWorldDirection;

  // Lightweight 2D procedural hash & smooth value noise for delicate Beijing cirrus clouds
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = p * 2.08 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float elev = clamp(dir.y, 0.0, 1.0);

    // Crisp Beijing autumn/clear-day blue sky gradient
    vec3 zenithColor = vec3(0.055, 0.255, 0.605);
    vec3 midSkyColor = vec3(0.185, 0.475, 0.815);
    vec3 horizonColor = vec3(0.725, 0.855, 0.965);
    vec3 groundBounce = vec3(0.68, 0.71, 0.74);

    vec3 sky = mix(horizonColor, midSkyColor, pow(elev, 0.38));
    sky = mix(sky, zenithColor, pow(elev, 1.15));

    // Below horizon smooth blend
    if (dir.y < 0.0) {
      sky = mix(horizonColor, groundBounce, clamp(-dir.y * 4.5, 0.0, 1.0));
    }

    // Solar Mie atmospheric glow & soft disc
    float sunDot = max(dot(dir, normalize(uSunDirection)), 0.0);
    sky += vec3(1.0, 0.91, 0.74) * pow(sunDot, 7.0) * 0.24;
    sky += vec3(1.0, 0.96, 0.88) * pow(sunDot, 128.0) * 0.55;
    sky += vec3(1.0, 0.98, 0.93) * smoothstep(0.9985, 0.9996, sunDot) * 1.1;

    // Wispy high-altitude Beijing cirrus clouds
    if (dir.y > 0.04) {
      vec2 cloudUV = dir.xz / (dir.y + 0.18) * 1.45;
      cloudUV.x += uTime * 0.008;
      cloudUV.y += uTime * 0.003;
      float n1 = fbm(cloudUV * vec2(1.0, 1.6));
      float n2 = fbm(cloudUV * 2.4 - vec2(uTime * 0.004, 0.0));
      float cloudMask = smoothstep(0.54, 0.82, n1 * 0.72 + n2 * 0.28);
      // Fade clouds softly near horizon and zenith
      float heightFade = smoothstep(0.04, 0.24, dir.y) * (1.0 - smoothstep(0.68, 0.98, dir.y) * 0.55);
      vec3 cloudColor = mix(vec3(0.94, 0.96, 0.99), vec3(1.0, 0.97, 0.91), pow(sunDot, 3.0));
      sky = mix(sky, cloudColor, cloudMask * heightFade * 0.46);
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

/**
 * Configures crisp Beijing clear blue sky dome, procedural PMREM reflections,
 * warm directional sunlight with fitted soft shadows, hemisphere sky/marble bounce, and ambient fill.
 */
export function setupSkyAndLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer
): SkyAndLightingRig {
  const sunPosition = new THREE.Vector3(44, 56, 38);
  const sunDirection = sunPosition.clone().normalize();

  // 1. Procedural Beijing Sky Dome
  const skyUniforms = {
    uSunDirection: { value: sunDirection },
    uTime: { value: 0 },
  };
  const skyGeo = new THREE.SphereGeometry(280, 40, 24);
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.name = 'BeijingSkyDome';
  scene.add(skyDome);

  // Subtle atmospheric horizon fog matching sky horizon hue
  scene.fog = new THREE.FogExp2('#bdd8f0', 0.0021);

  // 2. Procedural PMREM Environment Map for realistic glazed-tile & gilded-finial reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const envSkyMat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    uniforms: {
      uSunDirection: { value: sunDirection },
      uTime: { value: 0 },
    },
    side: THREE.BackSide,
  });
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), envSkyMat));

  // Warm marble-like lower bounce disc in env scene so underside metallic reflections feel authentic
  const envGround = new THREE.Mesh(
    new THREE.CircleGeometry(28, 24),
    new THREE.MeshBasicMaterial({ color: '#d8d0c2' })
  );
  envGround.rotation.x = -Math.PI * 0.5;
  envGround.position.y = -4;
  envScene.add(envGround);

  const envRT = pmremGenerator.fromScene(envScene, 0.03);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;
  pmremGenerator.dispose();
  envSkyMat.dispose();

  // 3. Primary Warm Beijing Sunlight (DirectionalLight + high-resolution soft shadows)
  const sunLight = new THREE.DirectionalLight('#fff5e4', 2.7);
  sunLight.position.copy(sunPosition);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 12;
  sunLight.shadow.camera.far = 165;
  const shadowExtent = 48;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent + 8;
  sunLight.shadow.camera.bottom = -shadowExtent + 4;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  // 4. Hemisphere Light (Clear Beijing azure sky + warm Hanbaiyu marble ground bounce)
  const hemiLight = new THREE.HemisphereLight('#8ec3fa', '#d8cbb7', 0.85);
  scene.add(hemiLight);

  // 5. Gentle Ambient Fill so shaded northern polychrome carvings remain luminous and crisp
  const ambientLight = new THREE.AmbientLight('#dceaff', 0.24);
  scene.add(ambientLight);

  // 6. Subtle Sky-Bounce Rim Light from North-West (no shadow) to sculpt curved roof tiles from all angles
  const rimLight = new THREE.DirectionalLight('#bfd8f8', 0.42);
  rimLight.position.set(-42, 26, -34);
  scene.add(rimLight);

  return {
    sunLight,
    update: (elapsedSeconds: number) => {
      skyUniforms.uTime.value = elapsedSeconds;
    },
    dispose: () => {
      skyGeo.dispose();
      skyMat.dispose();
      envRT.dispose();
    },
  };
}
