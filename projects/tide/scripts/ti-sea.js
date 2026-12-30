/* ============================================================================
   Tide 潮 · 全站海底背景层
   - 自建 .ti-ocean 固定层（z-index:-1）：WebGL2 焦散 + 2D 气泡
   - 深度由整页滚动进度驱动：越往下越深、焦散越弱
   - 交互：指针推移光斑、点击/拖动冒泡、点击扩散涟漪
   - 降级：无 WebGL2 给 body 加 data-no-webgl，由 CSS 静态渐变接手；
          prefers-reduced-motion 只画一帧、不起气泡
   ========================================================================== */
(function () {
  'use strict';

  var VERT = [
    '#version 300 es',
    'in vec2 aPos;',
    'void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    '#version 300 es',
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uTime;',
    'uniform float uDepth;',   // 0 海面 → 1 深渊
    'uniform vec2 uMouse;',    // -1..1
    'uniform vec3 uRipple;',   // xy 位置 0..1, z 起始时间
    'out vec4 fragColor;',
    '',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    '',
    'float caustics(vec2 uv, float t, float scale){',
    '  vec2 p = uv * scale;',
    '  float acc = 0.0;',
    '  for (int i = 0; i < 3; i++) {',
    '    float f = float(i) + 1.0;',
    '    p += vec2(sin(p.y * f + t * 0.62), cos(p.x * f - t * 0.81)) / f;',
    '    float d = sin(p.x * 1.7 + p.y * 1.31 + t * 0.74);',
    '    acc += pow(1.0 - abs(d), 9.0);',
    '  }',
    '  return acc / 3.0;',
    '}',
    '',
    'float rays(vec2 uv, float t){',
    '  vec2 c = uv - vec2(0.5, 1.02);',
    '  float ang = atan(c.x, -c.y);',
    '  float r = length(c);',
    '  float s = sin(ang * 16.0 + t * 0.32) * 0.5 + 0.5;',
    '  s = pow(s, 4.0) * smoothstep(1.28, 0.10, r);',
    '  return s;',
    '}',
    '',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    '  float t = uTime;',
    '',
    '  vec2 warp = vec2(sin(uv.y * 7.0 + t * 0.5), cos(uv.x * 6.0 + t * 0.42)) * 0.011;',
    '  warp += uMouse * 0.014;',
    '  vec2 suv = uv + warp;',
    '',
    '  vec3 topCol = vec3(0.038, 0.252, 0.322);',
    '  vec3 midCol = vec3(0.013, 0.148, 0.190);',
    '  vec3 botCol = vec3(0.012, 0.088, 0.120);',
    '  float g = smoothstep(0.0, 1.0, suv.y);',
    '  vec3 col = mix(botCol, midCol, smoothstep(0.0, 0.72, g));',
    '  col = mix(col, topCol, smoothstep(0.55, 1.0, g));',
    '',
    '  // 深度：整页越往下越暗、越偏蓝，但保留下限让内容仍可读',
    '  float dk = mix(1.0, 0.42, uDepth);',
    '  col *= dk;',
    '  col = mix(col, col * vec3(0.58, 0.88, 1.08), uDepth * 0.55);',
    '',
    '  float ca = caustics(suv, t, 5.2);',
    '  float ca2 = caustics(suv * 1.6 + 0.4, t * 0.72, 3.4);',
    '  float net = ca * 0.66 + ca2 * 0.34;',
    '  float depthFade = mix(1.0, 0.42, uDepth);',
    '  float upperMask = smoothstep(0.10, 0.95, g);',
    '  col += vec3(0.42, 0.95, 0.92) * net * 0.50 * depthFade * upperMask;',
    '',
    '  // 水面高光只贴着视口顶部，滚动后仍像头顶的水面',
    '  float surf = smoothstep(0.88, 1.0, g) * (0.35 + 0.65 * sin(suv.x * 26.0 + t * 0.5) * sin(suv.y * 30.0 - t * 0.3));',
    '  col += vec3(0.5, 0.95, 0.92) * surf * 0.16 * (1.0 - uDepth);',
    '',
    '  float ry = rays(uv, t);',
    '  col += vec3(0.55, 0.98, 0.94) * ry * 0.20 * mix(1.0, 0.45, uDepth);',
    '',
    '  float rp = uRipple.z;',
    '  if (rp > 0.0) {',
    '    float age = t - rp;',
    '    if (age >= 0.0 && age < 2.4) {',
    '      vec2 d = (suv - uRipple.xy) * vec2(uRes.x / uRes.y, 1.0);',
    '      float r = length(d);',
    '      float ring = sin((r - age * 0.42) * 34.0);',
    '      float band = smoothstep(0.16, 0.0, abs(r - age * 0.42));',
    '      col += vec3(0.6, 1.0, 0.96) * band * max(ring, 0.0) * (1.0 - age / 2.4) * 0.45;',
    '    }',
    '  }',
    '',
    '  vec2 vc = uv - 0.5;',
    '  float vig = 1.0 - dot(vc, vc) * 0.55;',
    '  col *= vig;',
    '',
    '  float n = hash(gl_FragCoord.xy + t) * 0.012;',
    '  fragColor = vec4(col + n, 1.0);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[ti-sea] shader compile failed:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initGL(canvas) {
    var gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    });
    if (!gl) return null;

    var vs = compile(gl, gl.VERTEX_SHADER, VERT);
    var fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('[ti-sea] link failed:', gl.getProgramInfoLog(prog));
      return null;
    }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1
    ]), gl.STATIC_DRAW);

    var loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    return {
      gl: gl,
      uRes: gl.getUniformLocation(prog, 'uRes'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uDepth: gl.getUniformLocation(prog, 'uDepth'),
      uMouse: gl.getUniformLocation(prog, 'uMouse'),
      uRipple: gl.getUniformLocation(prog, 'uRipple')
    };
  }

  /* ————————————————————————————— 气泡层 ————————————————————————————— */

  function Fizz(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var parts = [];
    var MAX = 300;
    var w = 0, h = 0;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function spawn(x, y, count) {
      if (reduced) return;
      for (var i = 0; i < count; i++) {
        if (parts.length >= MAX) parts.shift();
        var spread = 15 + Math.random() * 26;
        var ang = Math.random() * Math.PI * 2;
        var dist = Math.random() * spread;
        parts.push({
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist * 0.55 + (Math.random() - 0.5) * 26,
          r: 1.2 + Math.random() * 4.4,
          vy: 95 + Math.random() * 165,          // px/s 上浮：接近潜水时呼气的气泡速度
          vx: (Math.random() - 0.5) * 24,
          t: Math.random() * 6.28,
          wf: 2.1 + Math.random() * 3.4,        // 摆动频率
          wa: 5 + Math.random() * 12,            // 摆动幅度
          life: 4.2 + Math.random() * 3.6,
          age: 0
        });
      }
    }

    var last = performance.now();

    function step(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, w, h);

      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.age += dt;
        p.t += dt;
        if (p.age > p.life || p.y < -30) { parts.splice(i, 1); continue; }

        p.y -= p.vy * dt;
        p.x += p.vx * dt + Math.sin(p.t * p.wf) * p.wa * dt;
        p.r += 0.6 * dt;

        var k = p.age / p.life;
        var a = (1 - k) * (k < 0.12 ? k / 0.12 : 1);

        var grd = ctx.createRadialGradient(
          p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.08,
          p.x, p.y, p.r
        );
        grd.addColorStop(0, 'rgba(255,255,255,' + (0.55 * a).toFixed(3) + ')');
        grd.addColorStop(0.55, 'rgba(198,244,244,' + (0.14 * a).toFixed(3) + ')');
        grd.addColorStop(1, 'rgba(150,225,230,' + (0.02 * a).toFixed(3) + ')');

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        ctx.lineWidth = Math.max(0.6, p.r * 0.1);
        ctx.strokeStyle = 'rgba(226,252,252,' + (0.42 * a).toFixed(3) + ')';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x - p.r * 0.34, p.y - p.r * 0.36, Math.max(0.5, p.r * 0.2), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.62 * a).toFixed(3) + ')';
        ctx.fill();
      }

      requestAnimationFrame(step);
    }

    if (!reduced) requestAnimationFrame(step);

    return {
      spawn: spawn,
      resize: resize,
      hint: function (x, y) { if (!reduced && Math.random() < 0.5) spawn(x, y, 1); }
    };
  }

  /* 冷气：从舱底 / 冰堆往上流的雾带 + 下沉的霜屑。
     data-frost="frost" 用于冻舱大图，data-frost="soft" 用于商品图的小口冷气 */
  function Frost(host) {
    var cv = document.createElement('canvas');
    cv.className = 'ti-life ti-life-frost';
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);

    var ctx = cv.getContext('2d');
    if (!ctx) return;

    var soft = (host.getAttribute('data-frost') || '') === 'soft';
    var cfg = soft
      ? { sheets: { n: 3, r0: 58, r1: 104, a0: 0.026, a1: 0.042, s0: 8, s1: 16, st0: 2.2, st1: 3.2 },
          wisps:  { n: 15, r0: 12, r1: 38, a0: 0.11, a1: 0.24, s0: 16, s1: 40, st0: 5, st1: 7.4 },
          y0: 0.56, y1: 1.05, motes: 9 }
      : { sheets: { n: 5, r0: 180, r1: 300, a0: 0.026, a1: 0.048, s0: 8, s1: 20, st0: 2.4, st1: 3.6 },
          wisps:  { n: 18, r0: 46, r1: 112, a0: 0.06, a1: 0.152, s0: 22, s1: 54, st0: 3.6, st1: 5.2 },
          y0: 0.1, y1: 1.15, motes: 15 };

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0, h = 0;
    var puffs = [];
    var motes = [];
    var visible = false, running = false, start = 0;

    function rnd(a, b) { return a + Math.random() * (b - a); }

    function make(fromBottom, prof) {
      var r = rnd(prof.r0, prof.r1);
      return {
        prof: prof,
        x: rnd(-160, w + 160),
        y: fromBottom ? h + r * 0.5 : h * rnd(cfg.y0, cfg.y1),
        ay: 0,
        r: r,
        dir: rnd(-0.42, 0.42),
        sp: rnd(prof.s0, prof.s1),
        a: rnd(prof.a0, prof.a1),
        st: rnd(prof.st0, prof.st1),
        ph: Math.random() * 6.28,
        freq: rnd(0.14, 0.42),
        ay: fromBottom ? h + r * 0.5 : h * rnd(cfg.y0, cfg.y1)
      };
    }

    function makeMote() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: rnd(0.7, 1.8),
        vx: rnd(-6, 6),
        vy: rnd(9, 22),
        a: rnd(0.08, 0.2),
        ph: Math.random() * 6.28
      };
    }

    function build() {
      puffs.length = 0;
      motes.length = 0;
      var i;
      for (i = 0; i < cfg.sheets.n; i++) puffs.push(make(false, cfg.sheets));
      for (i = 0; i < cfg.wisps.n; i++) puffs.push(make(false, cfg.wisps));
      for (i = 0; i < cfg.motes; i++) motes.push(makeMote());
    }

    function paint(t, dt) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      for (var i = 0; i < puffs.length; i++) {
        var p = puffs[i];
        if (dt) {
          var curl = Math.sin(t * p.freq + p.ph);
          p.x += (Math.sin(p.dir) * p.sp + curl * 13) * dt;
          p.y -= Math.cos(p.dir) * p.sp * dt;
          p.dir += curl * 0.06 * dt;
          if (p.y + p.r < -90 || p.x < -300 || p.x > w + 300) {
            puffs[i] = make(true, p.prof);
            continue;
          }
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.dir);
        ctx.scale(p.st, 1);
        /* 冷气贴着源头最浓，往上越飘越淡 */
        var fade = 1 - ((p.ay - p.y) / (h * 0.85)) * 0.74;
        if (fade < 0.2) fade = 0.2;
        if (fade > 1) fade = 1;
        var pa = p.a * fade;
        var g = ctx.createRadialGradient(0, 0, p.r * 0.04, 0, 0, p.r);
        g.addColorStop(0, 'rgba(198, 240, 248, ' + pa.toFixed(3) + ')');
        g.addColorStop(0.42, 'rgba(170, 224, 238, ' + (pa * 0.86).toFixed(3) + ')');
        g.addColorStop(0.78, 'rgba(132, 196, 214, ' + (pa * 0.28).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(118, 186, 206, 0)');
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, 6.2832);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';

      for (var m = 0; m < motes.length; m++) {
        var mt = motes[m];
        if (dt) {
          mt.x += (mt.vx + Math.sin(t * 1.5 + mt.ph) * 7) * dt;
          mt.y += mt.vy * dt;
          if (mt.y - 4 > h) { motes[m] = makeMote(); motes[m].y = -4; continue; }
          if (mt.x < -6) mt.x = w + 6;
          if (mt.x > w + 6) mt.x = -6;
        }
        ctx.beginPath();
        ctx.arc(mt.x, mt.y, mt.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(228, 247, 252, ' + mt.a.toFixed(3) + ')';
        ctx.fill();
      }
    }

    function resize() {
      var r = host.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (reduced) paint(2.4, 0);
    }

    function frame(now) {
      running = false;
      if (!visible) return;
      var t = (now - start) / 1000;
      paint(t, Math.min(0.06, (now - (frame.last || now)) / 1000));
      frame.last = now;
      running = true;
      requestAnimationFrame(frame);
    }

    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); }).observe(host);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    if (reduced) { paint(2.4, 0); return; }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (list) {
        visible = list[0].isIntersecting;
        if (visible) {
          start = performance.now();
          frame.last = start;
          if (!running) { running = true; requestAnimationFrame(frame); }
        }
      }, { rootMargin: '160px 0px' }).observe(host);
    } else {
      visible = true;
      start = performance.now();
      running = true;
      requestAnimationFrame(frame);
    }
  }
  /* 凝露：冷鲜商品表面 / 冻舱玻璃上随机凝结、偶尔滑落的水珠（纯 DOM+CSS）。
     data-dew="fresh" 细密克制（生鲜表面），data-dew="glass" 大滴、更易滑落（舱壁玻璃）。
     进视口才生成，离屏清空；reduced-motion 不启用。 */
  function Dew(host) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var glass = host.getAttribute('data-dew') === 'glass';
    var cfg = glass
      ? { max: 10, s0: 8, s1: 17, big: 0.18, gap0: 1300, gap1: 2600, dwell0: 2800, dwell1: 5600, runBase: 0.35, runSize: 0.45, fall0: 90, fall1: 230, initial: 4 }
      : { max: 9, s0: 5, s1: 11, big: 0.18, gap0: 1400, gap1: 2800, dwell0: 3800, dwell1: 7600, runBase: 0.08, runSize: 0.2, fall0: 40, fall1: 110, initial: 5 };

    var coarse = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    if (coarse) cfg.max = Math.max(3, Math.round(cfg.max * 0.6));

    var layer = document.createElement('div');
    layer.className = 'ti-dew-layer';
    layer.setAttribute('aria-hidden', 'true');
    host.appendChild(layer);

    var timer = 0;
    var visible = false;

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function removeEl(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }

    function spawn(quick) {
      if (!visible || document.hidden) return;
      if (layer.childElementCount >= cfg.max) return;

      var hostH = host.clientHeight || host.getBoundingClientRect().height || 300;
      var size = rnd(cfg.s0, cfg.s1) * (coarse ? 0.85 : 1);
      if (Math.random() < cfg.big) size *= 1.3;
      var x = rnd(5, 91);
      var y = rnd(5, 68);

      var d = document.createElement('span');
      d.className = 'ti-dew';
      d.style.left = x.toFixed(2) + '%';
      d.style.top = y.toFixed(2) + '%';
      d.style.setProperty('--s', size.toFixed(1) + 'px');
      layer.appendChild(d);

      requestAnimationFrame(function () {
        requestAnimationFrame(function () { d.classList.add('is-on'); });
      });

      var dwell = quick ? rnd(300, 2200) : rnd(cfg.dwell0, cfg.dwell1);
      var sizeRatio = Math.min(1, size / cfg.s1);
      var willRun = Math.random() < (cfg.runBase + sizeRatio * cfg.runSize);

      window.setTimeout(function () {
        if (!d.parentNode) return;
        if (willRun) {
          /* 滑到容器下沿前停住，避免被 overflow 生硬裁掉 */
          var topPx = (y / 100) * hostH;
          var maxFall = Math.max(24, hostH - topPx - size - 10);
          var fall = Math.min(rnd(cfg.fall0, cfg.fall1), maxFall);
          var dur = rnd(1.5, 2.7);
          d.style.setProperty('--dx', rnd(-7, 7).toFixed(0) + 'px');
          d.style.setProperty('--dy', fall.toFixed(0) + 'px');
          d.style.setProperty('--fall-dur', dur.toFixed(2) + 's');
          d.classList.add('is-run');
          window.setTimeout(function () { removeEl(d); }, dur * 1000 + 350);
        } else {
          d.classList.add('is-die');
          window.setTimeout(function () { removeEl(d); }, 650);
        }
      }, dwell);
    }

    function loop() {
      window.clearTimeout(timer);
      if (!visible) return;
      timer = window.setTimeout(function () { spawn(false); loop(); }, rnd(cfg.gap0, cfg.gap1));
    }

    function start() {
      if (visible) return;
      visible = true;
      var n = coarse ? 2 : cfg.initial;
      for (var i = 0; i < n; i++) {
        window.setTimeout(function () { spawn(true); }, i * 430);
      }
      loop();
    }

    function stop() {
      visible = false;
      window.clearTimeout(timer);
      layer.innerHTML = '';
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start(); else stop();
      }, { rootMargin: '120px 0px' }).observe(host);
    } else {
      start();
    }
  }

  /* ————————————————————————————— 主流程 ————————————————————————————— */

  function boot() {
    if (document.querySelector('.ti-ocean')) return;

    var ocean = document.createElement('div');
    ocean.className = 'ti-ocean';
    ocean.setAttribute('aria-hidden', 'true');

    var glCanvas = document.createElement('canvas');
    glCanvas.className = 'ti-abyss';
    var fizzCanvas = document.createElement('canvas');
    fizzCanvas.className = 'ti-fizz';

    ocean.appendChild(glCanvas);
    document.body.insertBefore(ocean, document.body.firstChild);
    document.body.appendChild(fizzCanvas);

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fizz = Fizz(fizzCanvas);

    /* 冻舱与商品图上的冷雾由 data-frost 触发；首页鱼窗的 3D 鱼群交给 ti-fish3d 模块。
       其他页没有这些节点，查询为空即跳过。 */
    var frostHosts = document.querySelectorAll('[data-frost]');
    for (var ri = 0; ri < frostHosts.length; ri++) Frost(frostHosts[ri]);

    /* 冷鲜表面 / 冻舱玻璃上的随机凝露，由 data-dew 触发；无节点即跳过 */
    var dewHosts = document.querySelectorAll('[data-dew]');
    for (var di = 0; di < dewHosts.length; di++) Dew(dewHosts[di]);

    var ctx = null;
    try { ctx = initGL(glCanvas); } catch (e) { ctx = null; }
    if (!ctx) document.body.setAttribute('data-no-webgl', 'true');

    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    var depth = 0, depthTarget = 0;

    function readDepth() {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      depthTarget = p;
    }
    window.addEventListener('scroll', readDepth, { passive: true });
    readDepth();

    document.addEventListener('pointermove', function (e) {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      if (fizz) fizz.hint(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('pointerdown', function (e) {
      if (fizz) fizz.spawn(e.clientX, e.clientY, 12 + Math.round(Math.random() * 6));
      if (ctx) {
        var t = performance.now() / 1000;
        ctx.gl.uniform3f(
          ctx.uRipple,
          e.clientX / window.innerWidth,
          1 - e.clientY / window.innerHeight,
          t
        );
      }
    }, { passive: true });

    if (!ctx) return;

    var gl = ctx.gl;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    function resize() {
      var w = Math.max(1, Math.round(window.innerWidth * dpr));
      var h = Math.max(1, Math.round(window.innerHeight * dpr));
      if (glCanvas.width !== w || glCanvas.height !== h) {
        glCanvas.width = w;
        glCanvas.height = h;
        glCanvas.style.width = window.innerWidth + 'px';
        glCanvas.style.height = window.innerHeight + 'px';
        gl.viewport(0, 0, w, h);
        gl.uniform2f(ctx.uRes, w, h);
      }
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (reduced) {
      gl.uniform1f(ctx.uTime, 6.0);
      gl.uniform1f(ctx.uDepth, depthTarget);
      gl.uniform2f(ctx.uMouse, 0, 0);
      gl.uniform3f(ctx.uRipple, 0, 0, -99);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      glCanvas.setAttribute('data-sea-ready', 'true');
      return;
    }

    var start = performance.now();
    var running = false;

    function frame(now) {
      running = false;
      var t = (now - start) / 1000;

      depth += (depthTarget - depth) * 0.055;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      gl.uniform1f(ctx.uTime, t);
      gl.uniform1f(ctx.uDepth, depth);
      gl.uniform2f(ctx.uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      raf();
    }

    function raf() {
      if (running) return;
      running = true;
      requestAnimationFrame(frame);
    }

    raf();
    glCanvas.setAttribute('data-sea-ready', 'true');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
