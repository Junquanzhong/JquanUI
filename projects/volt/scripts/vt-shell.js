/* 伏特 Volt · 交互层
   - data-switch        开关
   - data-radio-group   单选组（点整卡也能选）
   - data-seg           分段切换
   - data-sheet-open/close  底部弹层 + 遮罩
   - data-count         数字滚动（data-dec 小数位）
   - data-copy          复制反馈
   - data-live-*        充电中实时模拟
   - data-pin           地图节点切换
   - data-filter        列表标签过滤
   - data-reveal        点击显隐目标
   - data-bar           进度条宽度
   - data-series        曲线切换（改 path d）
*/
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- 开关 ---------- */
  function initSwitch() {
    $$('[data-switch]').forEach(function (el) {
      el.addEventListener('click', function () {
        var on = el.getAttribute('aria-checked') === 'true';
        el.setAttribute('aria-checked', on ? 'false' : 'true');
      });
    });
  }

  /* ---------- 单选组 ---------- */
  function initRadio() {
    $$('[data-radio-group]').forEach(function (group) {
      var items = $$('[data-radio-item]', group);
      items.forEach(function (item) {
        item.addEventListener('click', function (e) {
          if (e.target.closest('a[href]:not([href="#"])')) return;
          items.forEach(function (o) {
            o.setAttribute('aria-checked', o === item ? 'true' : 'false');
            var r = $('.vt-radio', o);
            if (r) r.setAttribute('aria-checked', o === item ? 'true' : 'false');
            var box = o.closest('[data-radio-card]');
            if (box) box.setAttribute('data-on', o === item ? 'true' : 'false');
          });
        });
      });
    });
  }

  /* ---------- 分段 ---------- */
  function initSeg() {
    $$('[data-seg]').forEach(function (seg) {
      var items = Array.prototype.slice.call(seg.children);
      items.forEach(function (btn) {
        btn.addEventListener('click', function () {
          items.forEach(function (o) {
            o.setAttribute('aria-selected', o === btn ? 'true' : 'false');
            o.removeAttribute('aria-current');
          });
          var key = btn.getAttribute('data-key');
          if (key) applySeries(key);
        });
      });
    });
  }

  /* ---------- 曲线切换 ---------- */
  var SERIES = {
    // 功率曲线：横轴时间，纵轴 kW
    real: 'M0,86 C18,80 26,58 40,44 C56,28 74,24 96,22 C120,20 150,21 176,24 C202,27 226,36 246,48 C266,60 286,72 308,80',
    week: 'M0,78 C26,74 44,52 70,40 C96,28 130,26 160,30 C190,34 218,50 244,58 C270,66 292,70 308,74',
    month: 'M0,88 C30,84 48,72 76,62 C104,52 132,48 164,44 C196,40 226,30 250,32 C274,34 296,42 308,46'
  };
  function applySeries(key) {
    var path = $('[data-series-path]');
    if (path && SERIES[key]) path.setAttribute('d', SERIES[key]);
    var area = $('[data-series-area]');
    if (area && SERIES[key]) area.setAttribute('d', SERIES[key] + ' L308,110 L0,110 Z');
  }

  /* ---------- 弹层 ---------- */
  function initSheet() {
    function open(id) {
      var s = document.getElementById(id);
      if (!s) return;
      s.setAttribute('data-open', 'true');
      var v = s.parentElement.querySelector('.vt-veil');
      if (v) v.setAttribute('data-open', 'true');
    }
    function closeAll() {
      $$('.vt-sheet').forEach(function (s) { s.setAttribute('data-open', 'false'); });
      $$('.vt-veil').forEach(function (v) { v.setAttribute('data-open', 'false'); });
    }
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-sheet-open]');
      if (o) { e.preventDefault(); open(o.getAttribute('data-sheet-open')); return; }
      if (e.target.closest('[data-sheet-close]') || e.target.classList.contains('vt-veil')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  }

  /* ---------- 数字滚动 ---------- */
  function initCount() {
    var nodes = $$('[data-count]');
    if (!nodes.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        runCount(en.target);
      });
    }, { threshold: 0.4 });
    nodes.forEach(function (n) { io.observe(n); });

    function runCount(el) {
      var to = parseFloat(el.getAttribute('data-count')) || 0;
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var dur = parseInt(el.getAttribute('data-dur') || '900', 10);
      var from = parseFloat(el.getAttribute('data-from') || '0');
      var t0 = performance.now();
      function frame(t) {
        var p = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = (from + (to - from) * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
  }

  /* ---------- 复制 ---------- */
  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        var done = function () {
          btn.setAttribute('data-copied', 'true');
          var icon = btn.querySelector('i');
          var old = icon ? icon.className : '';
          if (icon) icon.className = 'ph ph-check';
          setTimeout(function () {
            btn.removeAttribute('data-copied');
            if (icon) icon.className = old;
          }, 1400);
        };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
        else done();
      });
    });
  }

  /* ---------- 进度条 ---------- */
  function initBar() {
    $$('[data-bar]').forEach(function (bar) {
      var v = bar.getAttribute('data-bar');
      var fill = bar.querySelector('i');
      if (!fill) return;
      requestAnimationFrame(function () { fill.style.width = v + '%'; });
    });
  }

  /* ---------- 过滤 ---------- */
  function initFilter() {
    $$('[data-filter-group]').forEach(function (group) {
      var chips = $$('[data-filter]', group);
      var targets = $$(group.getAttribute('data-filter-group'));
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (c) {
            c.classList.toggle('vt-chip-on', c === chip);
            c.classList.toggle('vt-chip-off', c !== chip);
          });
          var key = chip.getAttribute('data-filter');
          targets.forEach(function (t) {
            var tags = (t.getAttribute('data-tag') || '').split(' ');
            t.hidden = !(key === 'all' || tags.indexOf(key) > -1);
          });
        });
      });
    });
  }

  /* ---------- 显隐 ---------- */
  function initReveal() {
    $$('[data-reveal]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var id = btn.getAttribute('data-reveal');
        var t = id === 'self' ? btn : document.getElementById(id);
        if (!t) return;
        if (id !== 'self') t.hidden = false;
        btn.hidden = true;
        t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  /* ---------- 地图节点 ---------- */
  function initPin() {
    var map = $('[data-map]');
    if (!map) return;
    var pins = $$('[data-pin]', map);
    var label = document.querySelector('[data-pin-target]');
    pins.forEach(function (pin) {
      pin.addEventListener('click', function () {
        pins.forEach(function (p) { p.classList.toggle('vt-pin-on', p === pin); });
        if (label) label.textContent = pin.getAttribute('data-pin');
      });
    });
  }

  /* ---------- 充电实时模拟 ---------- */
  function initLive() {
    var pctEl = $('[data-live-pct]');
    var ring = $('[data-live-ring]');
    var kwEl = $('[data-live-kw]');
    var kwhEl = $('[data-live-kwh]');
    var etaEl = $('[data-live-eta]');
    var minEl = $('[data-live-min]');
    if (!pctEl && !ring) return;

    var pct = 68.4;
    var kwh = 41.28;
    var mins = 0;
    var kwBase = 121;

    setInterval(function () {
      pct = Math.min(92, pct + 0.1);
      kwh += 0.02;
      mins += 1;

      if (pctEl) pctEl.textContent = pct.toFixed(1);
      if (ring) ring.style.setProperty('--pct', pct.toFixed(1) + '%');
      if (kwhEl) kwhEl.textContent = kwh.toFixed(2);
      if (minEl) {
        var m = parseInt(minEl.getAttribute('data-live-min'), 10) || 0;
        minEl.textContent = m + mins;
      }
      if (kwEl) {
        var kw = kwBase + (Math.random() * 6 - 3);
        kwEl.textContent = kw.toFixed(0);
      }
      if (etaEl) {
        var left = Math.max(1, Math.round((92 - pct) * 0.72));
        etaEl.textContent = left;
      }
    }, 2600);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initSwitch();
    initRadio();
    initSeg();
    initSheet();
    initCount();
    initCopy();
    initBar();
    initFilter();
    initReveal();
    initPin();
    initLive();
    applySeries('real');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
