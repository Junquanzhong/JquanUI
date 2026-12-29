/* =========================================================
   hero-webgl.js — 首屏液态玻璃缎带（Three.js r149 / UMD）
   依赖 js/vendor/three.min.js；无 WebGL、低动效偏好或加载失败时
   保留静态 hero 图片，不做任何破坏性替换。
   ========================================================= */

(function () {
  "use strict";

  var host = document.querySelector("[data-hero-webgl]");
  var canvas = host && host.querySelector("canvas");

  if (!host || !canvas || !window.THREE) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var VERT = [
    "varying vec2 vUv;",
    "void main() {",
    "  vUv = uv;",
    "  gl_Position = vec4(position.xy, 0.0, 1.0);",
    "}"
  ].join("\n");

  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes;",
    "uniform float uTime;",
    "uniform vec2 uPointer;",
    "uniform float uScroll;",
    "varying vec2 vUv;",
    "",
    "float hash(vec2 p) {",
    "  p = fract(p * vec2(123.34, 345.45));",
    "  p += dot(p, p + 34.345);",
    "  return fract(p.x * p.y);",
    "}",
    "",
    "float vnoise(vec2 p) {",
    "  vec2 i = floor(p);",
    "  vec2 f = fract(p);",
    "  f = f * f * (3.0 - 2.0 * f);",
    "  float a = hash(i);",
    "  float b = hash(i + vec2(1.0, 0.0));",
    "  float c = hash(i + vec2(0.0, 1.0));",
    "  float d = hash(i + vec2(1.0, 1.0));",
    "  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);",
    "}",
    "",
    "float fbm(vec2 p) {",
    "  float v = 0.0;",
    "  float a = 0.5;",
    "  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);",
    "  for (int i = 0; i < 5; i++) {",
    "    v += a * vnoise(p);",
    "    p = rot * p * 2.02;",
    "    a *= 0.5;",
    "  }",
    "  return v;",
    "}",
    "",
    "void main() {",
    "  float ratio = uRes.x / max(uRes.y, 1.0);",
    "  vec2 p = (vUv - 0.5) * vec2(ratio, 1.0);",
    "  float t = uTime * 0.30;",
    "",
    "  p += (uPointer - 0.5) * 0.10;",
    "  p.y += uScroll * 0.10;",
    "",
    "  vec3 navy = vec3(0.020, 0.033, 0.094);",
    "  vec3 deep = vec3(0.048, 0.076, 0.270);",
    "  vec3 blue = vec3(0.140, 0.235, 0.920);",
    "  vec3 ice = vec3(0.680, 0.775, 1.000);",
    "",
    "  float warp = fbm(p * 1.70 + vec2(t * 0.10, 0.0)) - 0.5;",
    "",
    "  vec3 col = navy;",
    "  col += deep * 0.55 * smoothstep(0.85, 0.05, abs(p.y + 0.06));",
    "",
    "  for (int i = 0; i < 5; i++) {",
    "    float k = float(i);",
    "    float ph = k * 1.37;",
    "    float amp = 0.088 + 0.055 * sin(k * 2.3 + 0.7);",
    "    amp *= 0.72 + 0.42 * sin(p.x * 0.85 + k * 2.1 + t * 0.22);",
    "    float cy = amp * sin(p.x * (0.60 + 0.13 * k) + ph + t * 0.40)",
    "             + 0.050 * sin(p.x * 2.25 - t * 0.50 + ph * 1.7)",
    "             + warp * 0.16",
    "             - 0.30 + k * 0.148;",
    "    float th = 0.026 + 0.030 * (0.5 + 0.5 * sin(k * 1.9 + 1.4));",
    "    float d = abs(p.y - cy);",
    "    float body = smoothstep(th * 1.55, th * 0.45, d);",
    "    float ring = exp(-pow((d - th * 0.96) / (th * 0.22), 2.0));",
    "    float flow = 0.5 + 0.5 * sin(p.x * 1.55 - t * 0.75 + ph);",
    "",
    "    vec3 ribbonColor = mix(deep * 1.25, blue, 0.16 + 0.60 * flow);",
    "    col = mix(col, ribbonColor, body * 0.52);",
    "    col += ice * ring * (0.075 + 0.075 * flow);",
    "  }",
    "",
    "  float topGlow = smoothstep(0.76, 1.04, vUv.y) * (0.30 + 0.24 * sin(p.x * 2.4 + t * 1.4));",
    "  col += vec3(0.30, 0.40, 0.98) * topGlow * 0.13;",
    "",
    "  vec2 d2 = vUv - 0.5;",
    "  float vig = smoothstep(1.04, 0.24, length(d2 * vec2(1.02, 1.30)));",
    "  col *= mix(0.48, 1.0, vig);",
    "",
    "  col *= mix(0.42, 1.0, smoothstep(0.0, 0.34, vUv.y));",
    "  col *= mix(1.0, 0.80, smoothstep(0.70, 1.0, vUv.x));",
    "",
    "  col += (hash(vUv * uRes + fract(uTime)) - 0.5) * 0.013;",
    "",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  var renderer;
  var scene;
  var camera;
  var material;
  var clock;
  var frame = 0;
  var visible = true;
  var pointer = { x: 0.5, y: 0.5 };
  var eased = { x: 0.5, y: 0.5 };

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (error) {
    host.removeAttribute("data-hero-webgl");
    return;
  }

  if (!renderer.getContext()) {
    host.removeAttribute("data-hero-webgl");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x070b1d, 1);

  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  clock = new THREE.Clock();

  material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uScroll: { value: 0 }
    },
    depthTest: false,
    depthWrite: false
  });

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  function size() {
    var rect = host.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));

    renderer.setSize(w, h, false);
    material.uniforms.uRes.value.set(w, h);
    render();
  }

  function render() {
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
  }

  function tick() {
    frame = window.requestAnimationFrame(tick);
    if (!visible) return;

    eased.x += (pointer.x - eased.x) * 0.055;
    eased.y += (pointer.y - eased.y) * 0.055;

    material.uniforms.uTime.value = clock.getElapsedTime();
    material.uniforms.uPointer.value.set(eased.x, eased.y);
    material.uniforms.uScroll.value = clampScroll();

    render();
  }

  function clampScroll() {
    var rect = host.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    return Math.max(-1.5, Math.min(1.5, rect.top / vh));
  }

  host.addEventListener(
    "pointermove",
    function (event) {
      var rect = host.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / Math.max(rect.width, 1);
      pointer.y = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
    },
    { passive: true }
  );

  host.addEventListener(
    "pointerleave",
    function () {
      pointer.x = 0.5;
      pointer.y = 0.5;
    },
    { passive: true }
  );

  if ("ResizeObserver" in window) {
    new ResizeObserver(size).observe(host);
  } else {
    window.addEventListener("resize", size);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) clock.getDelta();
      },
      { threshold: 0.02 }
    ).observe(host);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      visible = false;
      window.cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      visible = true;
      clock.getDelta();
      frame = window.requestAnimationFrame(tick);
    }
  });

  size();
  host.setAttribute("data-webgl", "on");
  frame = window.requestAnimationFrame(tick);
})();
