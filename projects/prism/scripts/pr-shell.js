/* Prism 棱镜 · 交互层
   - data-switch        开关
   - data-radio-group   单选组
   - data-check         复选
   - data-seg           分段（可选 data-key 切曲线）
   - data-sheet-open/close  底部弹层
   - data-count         数字滚动（data-dec / data-dur）
   - data-bar           细进度条宽度
   - data-arc           SVG 环进度（pathLength=100，值为百分比）
   - data-step          份量加减（data-step-min / max / unit / dec）
   - data-pad           数字键盘（金额输入）           水杯点击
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
            o.classList.toggle('pr-opt-on', on);
            var r = $('.pr-radio', o);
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
      $$('.pr-sheet').forEach(function (s) { s.setAttribute('data-open', 'false'); });
      $$('.pr-veil').forEach(function (v) { v.setAttribute('data-open', 'false'); });
    }
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-sheet-open]');
      if (o) {
        e.preventDefault();
        var s = document.getElementById(o.getAttribute('data-sheet-open'));
        if (s) {
          s.setAttribute('data-open', 'true');
          var v = s.parentElement.querySelector('.pr-veil');
          if (v) v.setAttribute('data-open', 'true');
        }
        return;
      }
      if (e.target.closest('[data-sheet-close]') || e.target.classList.contains('pr-veil')) closeAll();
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
      var parent = bar.parentElement;
      var vertical = bar.classList.contains('pr-vbar') ||
        (parent && parent.classList.contains('pr-vbar'));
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
        var full = cup.classList.contains('pr-cup-full');
        cup.classList.toggle('pr-cup-full', !full);
        cup.classList.toggle('pr-cup-empty', full);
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
            c.classList.toggle('pr-chip-on', c === chip);
            c.classList.toggle('pr-chip-off', c !== chip);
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

  /* 金额打码：点击 [data-mask-toggle] 切换所有 [data-mask] 的模糊状态 */
  function initMask() {
    var btns = $$('[data-mask-toggle]');
    if (!btns.length) return;
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = document.body.classList.toggle('pr-secret');
        var icon = btn.querySelector('[data-mask-icon]');
        if (icon) {
          icon.classList.toggle('ph-eye', !on);
          icon.classList.toggle('ph-eye-slash', on);
        }
        btns.forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      });
    });
  }

  /* 数字键盘：data-pad 容器内 .pr-key 与 [data-key-quick] 快捷额，写入 [data-pad-output] */
  function initPad() {
    var out = document.querySelector('[data-pad-output]');
    if (!out) return;
    var render = function () {
      var v = out.getAttribute('data-value') || '';
      out.textContent = v === '' ? '0' : Number(v).toLocaleString('en-US');
    };
    render();
    $$('[data-pad]').forEach(function (pad) {
      pad.addEventListener('click', function (e) {
        var key = e.target.closest('[data-key]');
        if (!key) return;
        var cur = out.getAttribute('data-value') || '';
        var k = key.getAttribute('data-key');
        if (k === 'del') cur = cur.slice(0, -1);
        else if (k === 'clear') cur = '';
        else if (/^\d$/.test(k)) {
          if (cur.length >= 7) return;
          cur = cur === '0' ? k : cur + k;
        }
        out.setAttribute('data-value', cur);
        render();
      });
    });
    $$('[data-key-quick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        out.setAttribute('data-value', btn.getAttribute('data-key-quick'));
        render();
      });
    });
  }
  /* 付款码：确定性伪二维码，data-qr 的值作为种子 */
  function initQr() {
    $$('[data-qr]').forEach(function (el) {
      if (el.querySelector('svg')) return;
      var seed = el.getAttribute('data-qr') || 'prism';
      var h = 2166136261;
      for (var i = 0; i < seed.length; i++) {
        h ^= seed.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      var rand = function () {
        h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
        return (h >>> 0) / 4294967296;
      };
      var N = 25, cells = '';
      for (var y = 0; y < N; y++) {
        for (var x = 0; x < N; x++) {
          var finder = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
          if (finder) continue;
          if (rand() > 0.52) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
        }
      }
      el.innerHTML = '<svg viewBox="0 0 ' + N + ' ' + N + '" role="img" aria-label="付款码">'
        + '<g fill="currentColor">' + cells + '</g>'
        + '<g fill="none" stroke="currentColor" stroke-width="1"><rect x="0.5" y="0.5" width="6" height="6" rx="1.4"/><rect x="18.5" y="0.5" width="6" height="6" rx="1.4"/><rect x="0.5" y="18.5" width="6" height="6" rx="1.4"/></g>'
        + '<g fill="currentColor"><rect x="2.5" y="2.5" width="2" height="2"/><rect x="20.5" y="2.5" width="2" height="2"/><rect x="2.5" y="20.5" width="2" height="2"/></g>'
        + '</svg>';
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
    initMask();
    initPad();
    initQr();
    applySeries('week');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
