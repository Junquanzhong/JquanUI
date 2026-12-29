/* 衡光 Halo · 交互层
   - data-switch        开关
   - data-radio-group   单选组
   - data-check         复选
   - data-seg           分段（可选 data-key 切曲线）
   - data-sheet-open/close  底部弹层
   - data-count         数字滚动（data-dec / data-dur）
   - data-bar           细进度条宽度
   - data-arc           SVG 环进度（pathLength=100，值为百分比）
   - data-step          份量加减（data-step-min / max / unit / dec）
   - data-cup           水杯点击
   - data-filter        标签过滤
   - data-reveal        点击显隐目标
*/
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function initSwitch() {
    $$('[data-switch]').forEach(function (el) {
      el.addEventListener('click', function () {
        var on = el.getAttribute('aria-checked') === 'true';
        el.setAttribute('aria-checked', on ? 'false' : 'true');
      });
    });
  }

  function initRadio() {
    $$('[data-radio-group]').forEach(function (group) {
      var items = $$('[data-radio-item]', group);
      items.forEach(function (item) {
        item.addEventListener('click', function (e) {
          if (e.target.closest('a[href]:not([href="#"])')) return;
          items.forEach(function (o) {
            var on = o === item;
            o.setAttribute('aria-checked', on ? 'true' : 'false');
            o.classList.toggle('ha-opt-on', on);
            var r = $('.ha-radio', o);
            if (r) r.setAttribute('aria-checked', on ? 'true' : 'false');
            var box = o.closest('[data-radio-card]');
            if (box) box.setAttribute('data-on', on ? 'true' : 'false');
          });
        });
      });
    });
  }

  function initCheck() {
    $$('[data-check]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var on = el.getAttribute('aria-checked') === 'true';
        el.setAttribute('aria-checked', on ? 'false' : 'true');
      });
    });
  }

  var SERIES = {
    week: 'M0,24 C22,28 34,46 58,54 C82,62 104,56 128,66 C152,76 176,80 200,74 C224,68 246,82 270,88 C288,92 300,94 308,96',
    month: 'M0,36 C26,40 42,48 66,58 C90,68 112,66 136,70 C160,74 182,68 206,76 C230,84 252,90 276,92 C292,93 302,93 308,94',
    year: 'M0,22 C30,26 50,34 76,46 C102,58 128,64 156,70 C184,76 210,86 236,94 C260,101 288,104 308,106'
  };
  function applySeries(key) {
    var p = $('[data-series-path]');
    var a = $('[data-series-area]');
    if (!p || !SERIES[key]) return;
    p.setAttribute('d', SERIES[key]);
    if (a) a.setAttribute('d', SERIES[key] + ' L308,120 L0,120 Z');
  }

  function initSeg() {
    $$('[data-seg]').forEach(function (seg) {
      var items = Array.prototype.slice.call(seg.children);
      items.forEach(function (btn) {
        btn.addEventListener('click', function () {
          items.forEach(function (o) {
            o.setAttribute('aria-selected', o === btn ? 'true' : 'false');
            o.removeAttribute('aria-current');
          });
          var k = btn.getAttribute('data-key');
          if (k) applySeries(k);
        });
      });
    });
  }

  function initSheet() {
    function closeAll() {
      $$('.ha-sheet').forEach(function (s) { s.setAttribute('data-open', 'false'); });
      $$('.ha-veil').forEach(function (v) { v.setAttribute('data-open', 'false'); });
    }
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-sheet-open]');
      if (o) {
        e.preventDefault();
        var s = document.getElementById(o.getAttribute('data-sheet-open'));
        if (s) {
          s.setAttribute('data-open', 'true');
          var v = s.parentElement.querySelector('.ha-veil');
          if (v) v.setAttribute('data-open', 'true');
        }
        return;
      }
      if (e.target.closest('[data-sheet-close]') || e.target.classList.contains('ha-veil')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  }

  function initCount() {
    var nodes = $$('[data-count]');
    if (!nodes.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        run(en.target);
      });
    }, { threshold: 0.35 });
    nodes.forEach(function (n) { io.observe(n); });

    function run(el) {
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

  function initBar() {
    $$('[data-bar]').forEach(function (bar) {
      var v = bar.getAttribute('data-bar');
      var isSelf = bar.tagName === 'I';
      var fill = isSelf ? bar : bar.querySelector('i');
      var vertical = isSelf ? false : bar.classList.contains('ha-vbar');
      if (fill) requestAnimationFrame(function () { fill.style[vertical ? 'height' : 'width'] = v + '%'; });
    });
  }

  /* SVG 环：pathLength=100，用 dasharray 表示百分比 */
  function initArc() {
    $$('[data-arc]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-arc'));
      if (isNaN(v)) return;
      el.style.transition = 'stroke-dasharray 900ms cubic-bezier(0.22,1,0.36,1)';
      el.style.strokeDasharray = '0 100';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { el.style.strokeDasharray = v + ' 100'; });
      });
    });
  }

  function initStep() {
    $$('[data-step]').forEach(function (box) {
      var out = box.querySelector('[data-step-value]');
      if (!out) return;
      var min = parseFloat(box.getAttribute('data-step-min') || '0');
      var max = parseFloat(box.getAttribute('data-step-max') || '9999');
      var stepValue = parseFloat(box.getAttribute('data-step') || '1');
      var dec = parseInt(box.getAttribute('data-step-dec') || '0', 10);
      var cur = parseFloat(out.textContent) || 0;
      $$('[data-step-dir]', box).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var dir = btn.getAttribute('data-step-dir') === 'up' ? 1 : -1;
          cur = Math.min(max, Math.max(min, cur + dir * stepValue));
          out.textContent = cur.toFixed(dec);
        });
      });
    });
  }

  function initCup() {
    $$('[data-cup]').forEach(function (cup) {
      cup.addEventListener('click', function () {
        var full = cup.classList.contains('ha-cup-full');
        cup.classList.toggle('ha-cup-full', !full);
        cup.classList.toggle('ha-cup-empty', full);
      });
    });
  }

  function initFilter() {
    $$('[data-filter-group]').forEach(function (group) {
      var chips = $$('[data-filter]', group);
      var targets = $$(group.getAttribute('data-filter-group'));
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (c) {
            c.classList.toggle('ha-chip-on', c === chip);
            c.classList.toggle('ha-chip-off', c !== chip);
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

  function boot() {
    initSwitch();
    initRadio();
    initCheck();
    initSeg();
    initSheet();
    initCount();
    initBar();
    initArc();
    initStep();
    initCup();
    initFilter();
    initReveal();
    applySeries('week');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
