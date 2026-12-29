/* Mint 薄荷 · 交互初始化
 *
 * data 约定：
 *   data-seg="key"              分段容器；子项 data-filter="tag"；命中元素写 data-seg-key="key" data-tag="tag1 tag2"
 *   data-switch                 开关按钮（写 aria-checked）
 *   data-radio-group="name"     单选容器；子项 data-radio + data-value
 *   data-sheet-open="id"        打开 #id 弹层；data-sheet-close 关闭
 *   data-bar="72"               进度填充（父级 .mi-vbar / .mi-kline 时改高度，否则改宽度）
 *   data-arc="64"               环进度，挂在 .mi-ring-wrap 上
 *   data-count="12840"          数字滚动；data-count-dec 千分位，data-count-fix="2" 固定小数位，data-count-cur="$" 前缀
 *   data-copy="text"            点击复制
 *   data-mask-toggle            显示/隐藏余额（切换 .mi-masked）
 *   data-keypad="target"        数字键盘容器；子键 data-key="1" / data-key-del / data-key-dot
 *   data-reveal                 进场（已在 CSS 里 *.mi-rise 处理，此项用于额外延迟）
 */
(function () {
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function initSeg() {
    all('[data-seg]').forEach(function (seg) {
      var key = seg.getAttribute('data-seg');
      var btns = all('[data-filter]', seg);
      function apply(tag) {
        all('[data-seg-key="' + key + '"]').forEach(function (el) {
          var tags = (el.getAttribute('data-tag') || '').split(/\s+/);
          var hit = tag === 'all' || tags.indexOf(tag) !== -1;
          el.hidden = !hit;
        });
      }
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
          b.setAttribute('aria-selected', 'true');
          apply(b.getAttribute('data-filter'));
        });
      });
    });
  }

  function initSwitch() {
    all('[data-switch]').forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      });
    });
  }

  function initRadio() {
    all('[data-radio-group]').forEach(function (group) {
      var opts = all('[data-radio]', group);
      opts.forEach(function (o) {
        o.addEventListener('click', function () {
          opts.forEach(function (x) {
            x.classList.remove('mi-opt-on');
            x.setAttribute('aria-checked', 'false');
          });
          o.classList.add('mi-opt-on');
          o.setAttribute('aria-checked', 'true');
        });
      });
    });
  }

  function initSheet() {
    all('[data-sheet-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-sheet-open');
        var sheet = document.getElementById(id);
        if (!sheet) return;
        sheet.setAttribute('data-open', 'true');
        var veil = document.querySelector('.mi-veil');
        if (veil) veil.setAttribute('data-open', 'true');
      });
    });
    function closeAll() {
      all('.mi-sheet').forEach(function (s) { s.setAttribute('data-open', 'false'); });
      all('.mi-veil').forEach(function (v) { v.setAttribute('data-open', 'false'); });
    }
    all('[data-sheet-close]').forEach(function (b) { b.addEventListener('click', closeAll); });
    all('.mi-veil').forEach(function (v) { v.addEventListener('click', closeAll); });
  }

  function initBar() {
    all('[data-bar]').forEach(function (el) {
      var pct = Math.max(0, Math.min(100, parseFloat(el.getAttribute('data-bar')) || 0));
      var vertical = !!el.closest('.mi-vbar, .mi-kline');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (vertical) el.style.height = pct + '%';
          else el.style.width = pct + '%';
        });
      });
    });
  }

  function initArc() {
    all('.mi-ring-wrap[data-arc]').forEach(function (wrap) {
      var pct = Math.max(0, Math.min(100, parseFloat(wrap.getAttribute('data-arc')) || 0));
      var fill = wrap.querySelector('.mi-arc-fill');
      if (!fill) return;
      var r = parseFloat(fill.getAttribute('r')) || 42;
      var c = 2 * Math.PI * r;
      fill.style.strokeDasharray = c.toFixed(2);
      fill.style.strokeDashoffset = c.toFixed(2);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          fill.style.strokeDashoffset = (c * (1 - pct / 100)).toFixed(2);
        });
      });
    });
  }

  function initCount() {
    all('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var dec = el.hasAttribute('data-count-dec');
      var fixAttr = el.getAttribute('data-count-fix');
      var cur = el.getAttribute('data-count-cur') || '';
      var start = null;
      var dur = 900;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var v = target * eased;
        var text;
        if (fixAttr !== null) {
          var s = v.toFixed(Math.max(0, Math.min(6, parseInt(fixAttr, 10) || 0)));
          var parts = s.split('.');
          if (dec) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          text = parts.join('.');
        } else if (dec) {
          text = Math.round(v).toLocaleString('en-US');
        } else {
          text = String(Math.round(v * 10) / 10);
          if (target % 1 === 0) text = String(Math.round(v));
        }
        el.textContent = cur + text;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function initCopy() {
    all('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var text = b.getAttribute('data-copy');
        var done = function () {
          var old = b.innerHTML;
          b.innerHTML = '<i class="ph ph-check"></i> 已复制';
          setTimeout(function () { b.innerHTML = old; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          done();
        }
      });
    });
  }

  function initMask() {
    all('[data-mask-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        var card = b.closest('[data-maskable]') || document;
        card.classList.toggle('mi-masked');
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
  }

  function initKeypad() {
    all('[data-keypad]').forEach(function (pad) {
      var target = document.getElementById(pad.getAttribute('data-keypad'));
      if (!target) return;
      all('[data-key]', pad).forEach(function (k) {
        k.addEventListener('click', function () {
          var v = k.getAttribute('data-key');
          var cur = target.textContent.trim();
          if (v === 'del') {
            target.textContent = cur.length > 1 ? cur.slice(0, -1) : '0';
            return;
          }
          if (v === '.') {
            if (cur.indexOf('.') === -1) target.textContent = cur + '.';
            return;
          }
          if (cur === '0') target.textContent = v;
          else if (cur.length < 12) target.textContent = cur + v;
        });
      });
    });
  }

  function boot() {
    initSeg();
    initSwitch();
    initRadio();
    initSheet();
    initBar();
    initArc();
    initCount();
    initCopy();
    initMask();
    initKeypad();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
