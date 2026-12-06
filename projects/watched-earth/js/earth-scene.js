const THREE_URL = '../vendor/three/package/build/three.module.min.js';
const TEXTURE_ROOT = '../vendor/textures/';
const canvas = document.querySelector('#earth-scene');
const fallback = document.querySelector('#earth-fallback');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let zoomFactor = 1;
let camera = null;
let baseCameraDistance = 4.25;
let fallbackRotationX = 0;
let fallbackRotationY = 0;

function setZoom(nextZoom) {
  zoomFactor = Math.max(0.68, Math.min(1.85, nextZoom));
  canvas.dataset.zoom = String(zoomFactor);
  if (camera) {
    camera.position.z = baseCameraDistance / zoomFactor;
    camera.updateProjectionMatrix();
    if (reducedMotion.matches) window.dispatchEvent(new Event('earth-zoom'));
  } else if (!fallback.classList.contains('hidden')) {
    drawFallback();
  }
}

const earthVertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDirection;
  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDirection = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const earthFragmentShader = `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform vec3 uSunDirection;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDirection;
  void main() {
    float sun = dot(normalize(vWorldNormal), normalize(uSunDirection));
    float day = smoothstep(-0.11, 0.15, sun);
    float night = 1.0 - day;
    vec3 surface = texture2D(uDayMap, vUv).rgb;
    float luminance = dot(surface, vec3(0.30, 0.59, 0.11));
    vec3 nightSurface = vec3(luminance * 0.62);
    vec3 lightsMap = texture2D(uNightMap, vUv).rgb;
    float city = pow(max(max(lightsMap.r, lightsMap.g), lightsMap.b), 0.82);
    vec3 cityGlow = vec3(1.0, 0.50, 0.22) * city * 2.4;
    vec3 daySurface = surface * (0.30 + max(sun, 0.0) * 1.26);
    vec3 color = mix(nightSurface + cityGlow * night, daySurface, day);
    float rim = pow(1.0 - max(dot(normalize(vWorldNormal), normalize(vViewDirection)), 0.0), 4.0);
    color += vec3(0.025, 0.16, 0.28) * rim;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const atmosphereVertexShader = `
  varying vec3 vWorldNormal;
  varying vec3 vViewDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDirection = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const atmosphereFragmentShader = `
  uniform vec3 uSunDirection;
  varying vec3 vWorldNormal;
  varying vec3 vViewDirection;
  void main() {
    float facing = max(dot(normalize(vWorldNormal), normalize(vViewDirection)), 0.0);
    float rim = pow(1.0 - facing, 4.6);
    float daylight = 0.36 + max(dot(normalize(vWorldNormal), normalize(uSunDirection)), 0.0) * 0.64;
    vec3 color = mix(vec3(0.10, 0.38, 0.70), vec3(0.24, 0.78, 1.0), daylight);
    gl_FragColor = vec4(color, rim * 0.58);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const starVertexShader = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;
  attribute vec3 aMotion;
  attribute vec3 aFlow;
  uniform float uTime;
  varying vec3 vColor;
  varying float vSize;
  void main() {
    vColor = aColor;
    vSize = aSize;
    vec3 drift = aMotion * sin(uTime * aSpeed + aPhase) + aFlow * sin(uTime * aSpeed * 0.32 + aPhase);
    vec4 viewPosition = modelViewMatrix * vec4(position + drift, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = clamp(aSize, 1.0, 4.2);
  }
`;

const starFragmentShader = `
  varying vec3 vColor;
  varying float vSize;
  void main() {
    float radius = length(gl_PointCoord - vec2(0.5));
    float core = 1.0 - smoothstep(0.04, 0.20, radius);
    float halo = exp(-radius * 7.0) * 0.24;
    vec2 point = abs(gl_PointCoord - vec2(0.5));
    float rays = max(exp(-point.x * 34.0) * exp(-point.y * 5.5), exp(-point.y * 34.0) * exp(-point.x * 5.5));
    float sparkle = rays * smoothstep(2.1, 3.4, vSize) * 0.3;
    float alpha = core + halo + sparkle;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function loadTexture(THREE, loader, file) {
  return new Promise((resolve, reject) => {
    loader.load(new URL(`${TEXTURE_ROOT}${file}`, import.meta.url).href, resolve, undefined, reject);
  });
}

function makeStars(THREE, count, seed, banded = false) {
  const random = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const motions = new Float32Array(count * 3);
  const flows = new Float32Array(count * 3);
  const palette = [[0.82, 0.91, 1.0], [0.48, 0.72, 0.88], [1.0, 0.79, 0.59]];
  for (let i = 0; i < count; i += 1) {
    if (banded) {
      const x = (random() * 2 - 1) * 29;
      positions[i * 3] = x;
      positions[i * 3 + 1] = x * 0.24 + (random() - 0.5) * 5.8;
      positions[i * 3 + 2] = -34 - random() * 10;
      const warmth = random();
      colors.set([0.36 + warmth * 0.2, 0.48 + random() * 0.22, 0.66 + random() * 0.24], i * 3);
      sizes[i] = 0.75 + Math.pow(random(), 3) * 2.5;
    } else {
      positions[i * 3] = (random() - 0.5) * 42;
      positions[i * 3 + 1] = (random() - 0.5) * 30;
      positions[i * 3 + 2] = -28 - random() * 24;
      const color = palette[Math.floor(random() * palette.length)];
      const brightness = 0.34 + Math.pow(random(), 1.7) * 0.82;
      colors.set(color.map(value => value * brightness), i * 3);
      sizes[i] = 0.7 + Math.pow(random(), 5) * 3.7;
    }
    phases[i] = random() * Math.PI * 2;
    speeds[i] = 0.18 + random() * 0.52;
    const motionScale = banded ? 0.014 : 0.008;
    motions.set([(random() - 0.5) * motionScale, (random() - 0.5) * motionScale, (random() - 0.5) * motionScale], i * 3);
    if (random() > 0.94) {
      const driftScale = banded ? 0.095 : 0.035;
      flows.set([(random() - 0.5) * driftScale, (random() - 0.5) * driftScale, (random() - 0.5) * driftScale], i * 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute('aMotion', new THREE.BufferAttribute(motions, 3));
  geometry.setAttribute('aFlow', new THREE.BufferAttribute(flows, 3));
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending
  });
  const stars = new THREE.Points(geometry, material);
  stars.frustumCulled = false;
  return stars;
}

function makeNearEarthStarHalo(THREE, count, seed) {
  const random = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const longitude = random() * Math.PI * 2;
    const vertical = random() * 2 - 1;
    const horizontal = Math.sqrt(1 - vertical * vertical);
    const radius = 1.09 + Math.sqrt(random()) * 0.43;
    positions[i * 3] = Math.cos(longitude) * horizontal * radius;
    positions[i * 3 + 1] = vertical * radius;
    positions[i * 3 + 2] = Math.sin(longitude) * horizontal * radius;
    const brightness = 0.68 + Math.pow(random(), 1.8) * 0.92;
    const warmth = random() > 0.88 ? [1.0, 0.72, 0.48] : [0.72, 0.86, 1.0];
    colors.set(warmth.map(value => value * brightness), i * 3);
    sizes[i] = 1.15 + Math.pow(random(), 2.5) * 2.8;
    phases[i] = random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  const speeds = new Float32Array(count);
  const motions = new Float32Array(count * 3);
  const flows = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    speeds[i] = 0.10 + random() * 0.25;
    const motionScale = 0.009 + random() * 0.018;
    motions.set([(random() - 0.5) * motionScale, (random() - 0.5) * motionScale, (random() - 0.5) * motionScale], i * 3);
    if (random() > 0.93) {
      const flowScale = 0.05 + random() * 0.07;
      flows.set([(random() - 0.5) * flowScale, (random() - 0.5) * flowScale, (random() - 0.5) * flowScale], i * 3);
    }
  }
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute('aMotion', new THREE.BufferAttribute(motions, 3));
  geometry.setAttribute('aFlow', new THREE.BufferAttribute(flows, 3));
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending
  });
  const field = new THREE.Points(geometry, material);
  field.frustumCulled = false;
  return field;
}

function makeSatellite(THREE, scene, spec) {
  const orbit = new THREE.Group();
  orbit.rotation.x = spec.inclination;
  orbit.rotation.y = spec.tilt;
  scene.add(orbit);

  const ringPoints = [];
  for (let i = 0; i <= 192; i += 1) {
    const angle = (i / 192) * Math.PI * 2;
    ringPoints.push(new THREE.Vector3(Math.cos(angle) * spec.radius, Math.sin(angle) * spec.radius, 0));
  }
  const ringGeometry = new THREE.BufferGeometry().setFromPoints(ringPoints);
  const ring = new THREE.LineLoop(ringGeometry, new THREE.LineBasicMaterial({
    color: spec.orbitColor,
    transparent: true,
    opacity: 0.045,
    depthWrite: false
  }));
  ring.position.z = -0.012;
  orbit.add(ring);

  const carrier = new THREE.Group();
  carrier.position.x = spec.radius;
  orbit.add(carrier);
  const model = new THREE.Group();
  model.scale.setScalar(0.62);
  model.rotation.z = 0.38;
  model.rotation.x = 0.22;
  carrier.add(model);

  const metal = new THREE.MeshStandardMaterial({ color: '#b8c7ce', metalness: 0.78, roughness: 0.3 });
  const gold = new THREE.MeshStandardMaterial({ color: '#c99a55', metalness: 0.72, roughness: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: '#263844', metalness: 0.55, roughness: 0.38 });
  const panelMaterial = new THREE.MeshStandardMaterial({
    color: spec.panelColor,
    metalness: 0.68,
    roughness: 0.29,
    emissive: spec.panelColor,
    emissiveIntensity: 0.16
  });
  const panelGrid = new THREE.MeshStandardMaterial({ color: '#8cb7ca', metalness: 0.45, roughness: 0.32 });
  const beam = (a, b, radius, material, segments = 6) => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = end.clone().sub(start);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), segments), material);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    model.add(mesh);
    return mesh;
  };

  const bus = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.078, 0.075), gold);
  model.add(bus);
  const instrument = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.034, 0.062, 8), dark);
  instrument.rotation.x = Math.PI / 2;
  instrument.position.z = 0.053;
  model.add(instrument);
  const busBand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.08), metal);
  busBand.position.y = -0.018;
  model.add(busBand);

  for (const side of [-1, 1]) {
    const center = side * 0.205;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.178, 0.012, 0.105), panelMaterial);
    panel.position.x = center;
    model.add(panel);
    beam([side * 0.047, 0, 0], [center - side * 0.07, 0, 0], 0.0045, metal);
    beam([side * 0.047, 0, 0], [center + side * 0.07, 0, 0], 0.0045, metal);
    for (const x of [-0.06, -0.02, 0.02, 0.06]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.015, 0.108), panelGrid);
      rail.position.set(center + x, 0.001, 0);
      model.add(rail);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.184, 0.017, 0.004), metal);
    frame.position.set(center, 0, 0.055);
    model.add(frame);
  }

  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: '#d7e2e5', metalness: 0.74, roughness: 0.24, side: THREE.DoubleSide })
  );
  dish.rotation.x = Math.PI;
  dish.position.set(0, -0.062, 0.025);
  model.add(dish);
  beam([0, -0.06, 0.025], [0, -0.01, 0.025], 0.003, gold);
  const feed = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), gold);
  feed.position.set(0, -0.008, 0.025);
  model.add(feed);

  beam([0, 0.04, -0.025], [0, 0.105, -0.045], 0.0025, metal, 5);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: spec.orbitColor }));
  beacon.position.set(0, 0.105, -0.045);
  model.add(beacon);

  return { orbit, ring, carrier, spec };
}

function recordPixelProbe(renderer, target) {
  const gl = renderer.getContext();
  const width = renderer.domElement.width;
  const height = renderer.domElement.height;
  const pixel = new Uint8Array(4);
  const offsets = [[0, 0], [34, 0], [-34, 0], [0, 34], [0, -34], [22, 22], [-22, 22], [22, -22], [-22, -22]];
  let lit = 0;
  let distinct = 0;
  const seen = new Set();
  for (const [dx, dy] of offsets) {
    const x = Math.max(0, Math.min(width - 1, Math.round(width / 2 + dx * width / target.clientWidth)));
    const y = Math.max(0, Math.min(height - 1, Math.round(height / 2 + dy * height / target.clientHeight)));
    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const key = `${pixel[0]}:${pixel[1]}:${pixel[2]}`;
    if (pixel[0] + pixel[1] + pixel[2] > 28) lit += 1;
    seen.add(key);
  }
  distinct = seen.size;
  target.dataset.pixelProbe = String(lit);
  target.dataset.pixelColors = String(distinct);
}

function drawFallback() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  fallback.width = Math.max(1, Math.round(width * ratio));
  fallback.height = Math.max(1, Math.round(height * ratio));
  fallback.classList.remove('hidden');
  const context = fallback.getContext('2d');
  if (!context) return;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.fillStyle = '#030711';
  context.fillRect(0, 0, width, height);
  const random = seededRandom(4407);
  for (let i = 0; i < 330; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = random() > 0.94 ? 1.25 : 0.55;
    context.globalAlpha = 0.26 + random() * 0.62;
    context.fillStyle = random() > 0.88 ? '#d7cba9' : '#a9d1e0';
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
  const radius = Math.min(width * 0.36, height * 0.34, 220) * zoomFactor;
  fallback.dataset.zoom = String(zoomFactor);
  fallback.dataset.rotationX = String(fallbackRotationX);
  fallback.dataset.rotationY = String(fallbackRotationY);
  const centerX = width * 0.5;
  const centerY = height * 0.5;
  context.save();
  context.translate(centerX, centerY);
  context.rotate(fallbackRotationX * 0.35);
  for (let i = 0; i < 210; i += 1) {
    const angle = (i / 210) * Math.PI * 2 + fallbackRotationY;
    const ringRadius = radius * (1.08 + (i % 7) * 0.008);
    const x = Math.cos(angle) * ringRadius;
    const y = Math.sin(angle) * ringRadius * 0.42;
    context.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
    context.fillStyle = i % 11 === 0 ? '#f4d9a8' : '#b7e5ff';
    context.beginPath();
    context.arc(x, y, i % 17 === 0 ? 1.5 : 0.75, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  context.globalAlpha = 1;
  context.save();
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.clip();
  const day = context.createRadialGradient(centerX - radius * 0.35, centerY - radius * 0.4, radius * 0.1, centerX, centerY, radius * 1.15);
  day.addColorStop(0, '#6e9eb0');
  day.addColorStop(0.56, '#31596d');
  day.addColorStop(1, '#08111b');
  context.fillStyle = day;
  context.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
  const nightOffset = Math.sin(fallbackRotationY) * radius * 0.55;
  context.fillStyle = 'rgba(10, 15, 20, 0.82)';
  context.fillRect(centerX + nightOffset, centerY - radius, radius, radius * 2);
  context.restore();
  const halo = context.createRadialGradient(centerX, centerY, radius * 0.95, centerX, centerY, radius * 1.12);
  halo.addColorStop(0, 'rgba(92, 189, 224, 0.26)');
  halo.addColorStop(1, 'rgba(92, 189, 224, 0)');
  context.fillStyle = halo;
  context.beginPath();
  context.arc(centerX, centerY, radius * 1.12, 0, Math.PI * 2);
  context.fill();
}

function enableFallbackInteraction() {
  if (fallback.dataset.interactive === 'true') return;
  fallback.dataset.interactive = 'true';
  let dragging = false;
  let originX = 0;
  let originY = 0;
  let rotationX = 0;
  let rotationY = 0;
  fallback.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    dragging = true;
    originX = event.clientX;
    originY = event.clientY;
    rotationX = fallbackRotationX;
    rotationY = fallbackRotationY;
    fallback.setPointerCapture(event.pointerId);
  });
  fallback.addEventListener('pointermove', event => {
    if (!dragging) return;
    fallbackRotationY = rotationY + (event.clientX - originX) * 0.006;
    fallbackRotationX = Math.max(-1.15, Math.min(1.15, rotationX + (event.clientY - originY) * 0.006));
    drawFallback();
  });
  const stopDrag = () => { dragging = false; };
  fallback.addEventListener('pointerup', stopDrag);
  fallback.addEventListener('pointercancel', stopDrag);
  fallback.addEventListener('wheel', event => {
    event.preventDefault();
    setZoom(zoomFactor * Math.exp(-event.deltaY * 0.001));
  }, { passive: false });
}

async function startScene() {
  try {
    const THREE = await import(new URL(THREE_URL, import.meta.url).href);
    const loader = new THREE.TextureLoader();
    const [dayMap, nightMap, cloudMap] = await Promise.all([
      loadTexture(THREE, loader, 'earth_atmos_2048.jpg'),
      loadTexture(THREE, loader, 'earth_lights_2048.png'),
      loadTexture(THREE, loader, 'earth_clouds_1024.png')
    ]);

    for (const texture of [dayMap, nightMap, cloudMap]) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
    }
    dayMap.anisotropy = nightMap.anisotropy = Math.min(8, 4);

    const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!context) throw new Error('WebGL2 is unavailable; using the 2D scene fallback');
    const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor('#030711', 1);
    renderer.domElement.id = 'earth-scene';
    renderer.domElement.className = canvas.className;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    const sceneCanvas = renderer.domElement;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#030711');

    camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 140);
    baseCameraDistance = window.innerWidth / window.innerHeight < 0.62 ? 5.95 : 4.25;
    camera.position.set(0, 0, baseCameraDistance / zoomFactor);

    const ambient = new THREE.HemisphereLight('#bfd8e1', '#151a22', 1.42);
    scene.add(ambient);
    const sunlight = new THREE.DirectionalLight('#e7f4ff', 1.5);
    sunlight.position.set(4.5, 2.2, 3.5);
    scene.add(sunlight);

    const sunDirection = new THREE.Vector3(4.5, 2.2, 3.5).normalize();
    const earthRoot = new THREE.Group();
    earthRoot.rotation.z = 0.16;
    earthRoot.rotation.y = -2.1;
    scene.add(earthRoot);

    const earthGeometry = new THREE.SphereGeometry(1.06, 96, 80);
    const earthMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uDayMap: { value: dayMap },
        uNightMap: { value: nightMap },
        uSunDirection: { value: sunDirection }
      },
      vertexShader: earthVertexShader,
      fragmentShader: earthFragmentShader
    });
    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earth.name = 'earth-surface';
    earthRoot.add(earth);

    const cloudShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.066, 96, 80),
      new THREE.MeshBasicMaterial({
        map: cloudMap,
        color: '#a7d8e8',
        transparent: true,
        opacity: 0.17,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    cloudShell.name = 'earth-clouds';
    earthRoot.add(cloudShell);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.075, 96, 80),
      new THREE.ShaderMaterial({
        uniforms: { uSunDirection: { value: sunDirection } },
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false
      })
    );
    atmosphere.name = 'earth-atmosphere';
    earthRoot.add(atmosphere);

    const stars = makeStars(THREE, 9200, 90210);
    stars.name = 'starfield';
    scene.add(stars);
    const dustBand = makeStars(THREE, 5600, 1947, true);
    dustBand.name = 'galactic-dust';
    scene.add(dustBand);
    const nearEarthStarHalo = makeNearEarthStarHalo(THREE, 16896, 1187);
    nearEarthStarHalo.name = 'near-earth-star-halo';
    earthRoot.add(nearEarthStarHalo);
    const abort = new AbortController();
    let animationFrame = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let dragging = false;
    let dragOriginX = 0;
    let dragOriginY = 0;
    let rotationOriginX = earthRoot.rotation.x;
    let rotationOriginY = earthRoot.rotation.y;
    let disposed = false;
    let probed = false;

    function renderFrame(time = 0) {
      if (disposed || document.visibilityState === 'hidden') return;
      const delta = Math.min((time - lastFrame) / 1000 || 0, 0.05);
      lastFrame = time;
      if (!reducedMotion.matches) {
        elapsed += delta;
        if (!dragging) earthRoot.rotation.y += delta * 0.012;
        cloudShell.rotation.y += delta * 0.016;
        stars.material.uniforms.uTime.value = elapsed;
        dustBand.material.uniforms.uTime.value = elapsed * 0.6;
        nearEarthStarHalo.material.uniforms.uTime.value = elapsed;
      }
      renderer.render(scene, camera);
      if (!probed) {
        recordPixelProbe(renderer, sceneCanvas);
        probed = true;
      }
      if (!reducedMotion.matches) animationFrame = window.requestAnimationFrame(renderFrame);
    }

    function resize() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      baseCameraDistance = width / height < 0.62 ? 5.95 : 4.25;
      camera.position.z = baseCameraDistance / zoomFactor;
      camera.updateProjectionMatrix();
      probed = false;
      if (reducedMotion.matches) renderFrame(performance.now());
    }

    function pointerDown(event) {
      if (!event.isPrimary) return;
      dragging = true;
      dragOriginX = event.clientX;
      dragOriginY = event.clientY;
      rotationOriginX = earthRoot.rotation.x;
      rotationOriginY = earthRoot.rotation.y;
      sceneCanvas.setPointerCapture(event.pointerId);
    }

    function pointerMove(event) {
      if (!dragging) return;
      earthRoot.rotation.y = rotationOriginY + (event.clientX - dragOriginX) * 0.006;
      earthRoot.rotation.x = Math.max(-1.15, Math.min(1.15, rotationOriginX + (event.clientY - dragOriginY) * 0.006));
      sceneCanvas.dataset.rotation = earthRoot.rotation.y.toFixed(4);
      sceneCanvas.dataset.rotationX = earthRoot.rotation.x.toFixed(4);
      if (reducedMotion.matches) renderFrame(performance.now());
    }

    function pointerUp() {
      dragging = false;
      rotationOriginX = earthRoot.rotation.x;
      rotationOriginY = earthRoot.rotation.y;
    }

    function wheelZoom(event) {
      event.preventDefault();
      setZoom(zoomFactor * Math.exp(-event.deltaY * 0.001));
    }

    function motionChanged() {
      window.cancelAnimationFrame(animationFrame);
      lastFrame = 0;
      sceneCanvas.dataset.reducedMotion = String(reducedMotion.matches);
      renderFrame(performance.now());
    }

    function contextLost() {
      if (disposed) return;
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      abort.abort();
      reducedMotion.removeEventListener('change', motionChanged);
      for (const texture of [dayMap, nightMap, cloudMap]) texture.dispose();
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) material.dispose();
        }
      });
      sceneCanvas.dataset.state = 'fallback';
      sceneCanvas.dataset.error = 'WebGL context lost';
      renderer.dispose();
      camera = null;
      drawFallback();
      enableFallbackInteraction();
    }

    function zoomChanged() {
      if (reducedMotion.matches) renderFrame(performance.now());
    }

    function visibilityChanged() {
      if (document.visibilityState === 'hidden') window.cancelAnimationFrame(animationFrame);
      else {
        lastFrame = 0;
        renderFrame(performance.now());
      }
    }

    function cleanup() {
      if (disposed) return;
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      abort.abort();
      reducedMotion.removeEventListener('change', motionChanged);
      for (const texture of [dayMap, nightMap, cloudMap]) texture.dispose();
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) material.dispose();
        }
      });
      renderer.dispose();
      sceneCanvas.dataset.state = 'disposed';
    }

    window.addEventListener('resize', resize, { signal: abort.signal, passive: true });
    document.addEventListener('visibilitychange', visibilityChanged, { signal: abort.signal });
    window.addEventListener('pagehide', cleanup, { once: true, signal: abort.signal });
    sceneCanvas.addEventListener('pointerdown', pointerDown, { signal: abort.signal });
    sceneCanvas.addEventListener('pointermove', pointerMove, { signal: abort.signal });
    sceneCanvas.addEventListener('pointerup', pointerUp, { signal: abort.signal });
    sceneCanvas.addEventListener('pointercancel', pointerUp, { signal: abort.signal });
    sceneCanvas.addEventListener('wheel', wheelZoom, { signal: abort.signal, passive: false });
    sceneCanvas.addEventListener('webglcontextlost', contextLost, { signal: abort.signal, once: true });
    window.addEventListener('earth-zoom', zoomChanged, { signal: abort.signal });
    reducedMotion.addEventListener('change', motionChanged);

    sceneCanvas.dataset.state = 'ready';
    sceneCanvas.dataset.renderer = 'webgl';
    sceneCanvas.dataset.textures = 'ready';
    sceneCanvas.dataset.satellites = '0';
    sceneCanvas.dataset.starHalo = 'true';
    sceneCanvas.dataset.starHaloFollowsGlobe = String(nearEarthStarHalo.parent === earthRoot);
    sceneCanvas.dataset.zoom = String(zoomFactor);
    sceneCanvas.dataset.reducedMotion = String(reducedMotion.matches);
    sceneCanvas.dataset.rotation = earthRoot.rotation.y.toFixed(4);
    sceneCanvas.dataset.rotationX = earthRoot.rotation.x.toFixed(4);
    renderFrame(performance.now());
    if (reducedMotion.matches) recordPixelProbe(renderer, sceneCanvas);
  } catch (error) {
    canvas.dataset.state = 'fallback';
    canvas.dataset.error = error?.message || 'WebGL scene unavailable';
    drawFallback();
    enableFallbackInteraction();
  }
}

startScene();
