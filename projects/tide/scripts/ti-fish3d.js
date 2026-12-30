/* ————————————————————————————————————————————————————————
   ti-fish3d.js · 首页“水族馆鱼窗”的真 3D 鱼群
   与 threejs-toys 官方 fishesBackground 同款：GPGPU 鱼群 + 指数雾 +
   顶点摆尾，纹理是 8 列 × 1 行的 fishes8.png（不是 16 格序列帧）。

   只在鱼窗进入视口后懒加载 three 与 vendor；不支持 WebGL、开启
   “减少动态效果”或加载失败时，保留窗内原有照片作为静态水体。
   ———————————————————————————————————————————————————————— */
(function () {
  'use strict';

  /* 不同水层的雾色 / 密度 / 鱼的尺度与相机位置。
     鱼群在库内部均匀分布在约 100³ 的空间里，小窗视野窄，所以数量要给够、
     雾不能太浓、相机要略拉近，否则窗里只剩零星几条暗影。 */
  var THEMES = {
    shallow: { background: 0x0b5a70, fog: 0.017, scale: 1.32, camY: 5, camZ: 64, gpu: 42, gpuMobile: 22, speed: 1.5 },
    mid:     { background: 0x062c3e, fog: 0.021, scale: 1.24, camY: 5, camZ: 66, gpu: 40, gpuMobile: 20, speed: 1.4 }
  };

  var LIGHTS = [
    { type: 'ambient', params: [0xffffff, 0.78] },
    { type: 'directional', params: [0xffffff, 0.95], props: { position: [20, 50, 100] } }
  ];

  function isNarrow() {
    return window.innerWidth < 820;
  }

  function mount(host) {
    if (host.getAttribute('data-fish3d-state') === 'loading' ||
        host.classList.contains('is-fish3d')) return;

    /* 系统要求减少动态：直接保留静态照片，不下载 three */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    host.setAttribute('data-fish3d-state', 'loading');
    var theme = THEMES[host.getAttribute('data-fish-theme')] || THEMES.shallow;
    var gpuSize = isNarrow() ? theme.gpuMobile : theme.gpu;
    var textureUrl = new URL('../assets/img/fishes8.png', import.meta.url).href;

    import('../vendor/threejs-toys.module.js')
      .then(function (mod) {
        if (!mod || typeof mod.fishesBackground !== 'function') {
          throw new Error('fishesBackground unavailable');
        }
        var inst = mod.fishesBackground({
          el: host,
          gpgpuSize: gpuSize,
          background: theme.background,
          fogDensity: theme.fog,
          texture: textureUrl,
          textureCount: 8,
          material: 'phong',
          materialParams: { transparent: true, alphaTest: 0.5 },
          lights: LIGHTS,
          fishScale: [theme.scale, theme.scale, theme.scale],
          fishSpeed: theme.speed,
          /* 用官方示例的弱噪声巡游：太强的连续噪声会把邻近鱼卷成密集团 */
          noiseIntensity: 0.0005,
          orbitControls: false,
          attractionRadius1: 50,
          attractionRadius2: 150,
          maxVelocity: 0.1
        });

        /* 库默认相机在 (0,20,70) 平视，鱼群中心偏下；轻微下压并居中 */
        var cam = inst && inst.three && inst.three.camera;
        if (cam) {
          cam.position.set(0, theme.camY, theme.camZ);
          cam.lookAt(0, 0, 0);
        }

        host.classList.add('is-fish3d');
        host.setAttribute('data-fish3d-state', 'ready');
      })
      .catch(function () {
        /* 失败就回到静态照片，不反复重试 */
        host.setAttribute('data-fish3d-state', 'error');
      });
  }

  function boot() {
    var hosts = Array.prototype.slice.call(document.querySelectorAll('[data-fish-window]'));
    if (!hosts.length) return;

    if (!('IntersectionObserver' in window)) {
      hosts.forEach(mount);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          mount(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '220px 0px' });

    hosts.forEach(function (h) { io.observe(h); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
