/* ==========================================================================
   Lilac 丁香 · 交互层
   约定：
   - 分段：[data-seg] > [role="tab"]，高亮看 aria-selected
   - 开关：[data-switch] role="switch"，状态看 aria-checked
   - 单选：[data-radio-group] > [data-radio]，选中加 .li-opt-on + aria-checked
   - 周历：[data-week] > [data-week-day]，选中看 aria-selected
   - 弹层：[data-sheet-open="sheet-x"] → #sheet-x，配 .li-veil
   - 进度：[data-bar="35"] 横向 width / 纵向 height（父级含 li-vbar 时按纵向）
   - 环：[data-arc="72"] 作用于内部 .li-arc-fill
   - 计数：[data-count="12580"]
   - 筛选：[data-filter-group="name"] 按钮上的 data-filter="值"，卡片上的 data-tag
   - 计时：[data-timer] + [data-timer-toggle]
   - 复制：[data-copy]
   ========================================================================== */
(function () {
  'use strict';

  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* 分段 */
  function initSeg() {
    all('[data-seg]').forEach(function (seg) {
      seg.addEventListener('click', function (e) {
        var btn = e.target.closest('[role="tab"]');
        if (!btn || !seg.contains(btn)) return;
        all('[role="tab"]', seg).forEach(function (b) { b.setAttribute('aria-selected', 'false'); });
        btn.setAttribute('aria-selected', 'true');
        var key = seg.getAttribute('data-seg');
        if (key) filterFromSeg(key, btn.getAttribute('data-filter'));
      });
    });
  }

  /* 分段联动筛选 */
  function filterFromSeg(name, value) {
    var cards = all('[data-seg-key="' + name + '"]');
    if (!cards.length) return;
    cards.forEach(function (card) {
      var tags = (card.getAttribute('data-tag') || '').split(/\s+/);
      var show = !value || value === 'all' || tags.indexOf(value) !== -1;
      card.hidden = !show;
    });
  }

  /* 开关 */
  function initSwitch() {
    all('[data-switch]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var on = sw.getAttribute('aria-checked') === 'true';
        sw.setAttribute('aria-checked', on ? 'false' : 'true');
      });
    });
  }

  /* 单选 */
  function initRadio() {
    all('[data-radio-group]').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var item = e.target.closest('[data-radio]');
        if (!item || !group.contains(item)) return;
        all('[data-radio]', group).forEach(function (el) {
          el.classList.remove('li-opt-on');
          el.setAttribute('aria-checked', 'false');
          var dot = el.querySelector('.li-radio');
          if (dot) dot.setAttribute('aria-checked', 'false');
        });
        item.classList.add('li-opt-on');
        item.setAttribute('aria-checked', 'true');
        var dot2 = item.querySelector('.li-radio');
        if (dot2) dot2.setAttribute('aria-checked', 'true');
      });
    });
  }

  /* 周历 */
  function initWeek() {
    all('[data-week]').forEach(function (week) {
      week.addEventListener('click', function (e) {
        var day = e.target.closest('[data-week-day]');
        if (!day || !week.contains(day)) return;
        all('[data-week-day]', week).forEach(function (d) { d.setAttribute('aria-selected', 'false'); });
        day.setAttribute('aria-selected', 'true');
      });
    });
  }

  /* 弹层 */
  function initSheet() {
    var veil = document.querySelector('.li-veil');
    function closeAll() {
      all('.li-sheet').forEach(function (s) { s.setAttribute('data-open', 'false'); });
      if (veil) veil.setAttribute('data-open', 'false');
      document.documentElement.style.overflow = '';
    }
    function open(id) {
      var sheet = document.getElementById(id);
      if (!sheet) return;
      all('.li-sheet').forEach(function (s) { s.setAttribute('data-open', 'false'); });
      sheet.setAttribute('data-open', 'true');
      if (veil) veil.setAttribute('data-open', 'true');
      document.documentElement.style.overflow = 'hidden';
    }
    all('[data-sheet-open]').forEach(function (btn) {
      btn.addEventListener('click', function () { open(btn.getAttribute('data-sheet-open')); });
    });
    all('[data-sheet-close]').forEach(function (btn) {
      btn.addEventListener('click', closeAll);
    });
    if (veil) veil.addEventListener('click', closeAll);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  }

  /* 进度条 / 竖柱 */
  function initBar() {
    all('[data-bar]').forEach(function (el) {
      var v = clamp(parseFloat(el.getAttribute('data-bar')) || 0, 0, 100);
      var vertical = !!(el.closest('.li-vbar') || el.closest('[data-bar-dir="v"]'));
      el.style.transition = 'width .9s cubic-bezier(.22,1,.36,1), height .9s cubic-bezier(.22,1,.36,1)';
      requestAnimationFrame(function () {
        if (vertical) el.style.height = v + '%';
        else el.style.width = v + '%';
      });
    });
  }

  /* 环 */
  function initArc() {
    all('[data-arc]').forEach(function (host) {
      var circle = host.querySelector('.li-arc-fill');
      if (!circle) return;
      var pct = clamp(parseFloat(host.getAttribute('data-arc')) || 0, 0, 100);
      var r = parseFloat(circle.getAttribute('r')) || 40;
      var c = 2 * Math.PI * r;
      circle.setAttribute('stroke-dasharray', c.toFixed(2));
      circle.setAttribute('stroke-dashoffset', c.toFixed(2));
      requestAnimationFrame(function () {
        circle.setAttribute('stroke-dashoffset', (c * (1 - pct / 100)).toFixed(2));
      });
    });
  }

  /* 数字滚动：data-count 目标值 / data-count-dec 千分位 / data-count-fix 固定小数位 / data-count-cur 前缀 */
  function initCount() {
    all('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var decimal = parseInt(el.getAttribute('data-count-dec') || '0', 10) > 0;
      var fix = el.getAttribute('data-count-fix');
      var cur = el.getAttribute('data-count-cur') || '';
      var dur = 1100, t0 = performance.now();
      function fmt(n) {
        var s = fix !== null ? n.toFixed(parseInt(fix, 10)) : (decimal ? n.toFixed(1) : Math.round(n).toString());
        var parts = s.split('.');
        if (decimal || fix !== null) parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return cur + parts.join('.');
      }
      function step(now) {
        var p = clamp((now - t0) / dur, 0, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * e);
        if (p < 1) requestAnimationFrame(step);
      }
      el.textContent = fmt(0);
      requestAnimationFrame(step);
    });
  }

  /* 勾选：data-check 按钮切 aria-checked，并同步最近 [data-checkable] 的完成态 */
  function initCheck() {
    all('[data-check]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-checked') === 'true';
        btn.setAttribute('aria-checked', on ? 'false' : 'true');
        var host = btn.closest('[data-checkable]');
        if (host) host.setAttribute('data-done', on ? 'false' : 'true');
      });
    });
  }

  /* chip 筛选 */
  function initFilter() {
    all('[data-filter-group]').forEach(function (group) {
      var name = group.getAttribute('data-filter-group');
      group.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-filter]');
        if (!chip || !group.contains(chip)) return;
        var active = chip.classList.contains('li-chip-on');
        all('[data-filter]', group).forEach(function (c) {
          c.classList.remove('li-chip-on');
          c.classList.add('li-chip-off');
        });
        if (!active) {
          chip.classList.remove('li-chip-off');
          chip.classList.add('li-chip-on');
        }
        var value = active ? 'all' : chip.getAttribute('data-filter');
        filterFromSeg(name, value);
      });
    });
  }

  /* 入场 */
  function initReveal() {
    all('.li-screen .li-rise').forEach(function (el, i) {
      if (el.style.animationDelay) return;
      el.style.animationDelay = (0.02 + Math.min(i, 6) * 0.05).toFixed(2) + 's';
    });
  }

  /* 计时 */
  function initTimer() {
    var el = document.querySelector('[data-timer]');
    if (!el) return;
    var sec = 0, running = false, tid = null;
    var out = el.querySelector('[data-timer-mm]');
    var out2 = el.querySelector('[data-timer-ss]');
    function paint() {
      var m = Math.floor(sec / 60), s = sec % 60;
      if (out) out.textContent = (m < 10 ? '0' : '') + m;
      if (out2) out2.textContent = (s < 10 ? '0' : '') + s;
    }
    all('[data-timer-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        running = !running;
        btn.setAttribute('data-running', running ? 'true' : 'false');
        var label = btn.querySelector('[data-timer-label]');
        var icon = btn.querySelector('i');
        if (label) label.textContent = running ? '暂停' : '继续';
        if (icon) icon.className = running ? 'ph ph-pause' : 'ph ph-play';
        if (running) {
          tid = setInterval(function () { sec++; paint(); }, 1000);
        } else {
          clearInterval(tid);
        }
      });
    });
    paint();
  }

  /* 复制 */
  function initReadAll() {
    all('[data-read-all]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        all('.li-dot-unread').forEach(function (dot) { dot.remove(); });
        btn.textContent = '已全部读过';
        btn.disabled = true;
        btn.classList.remove('text-primary');
        btn.classList.add('text-faint');
      });
    });
  }

  function initCopy() {
    all('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') || '';
        if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
        var old = btn.getAttribute('data-copy-label') || btn.textContent;
        btn.setAttribute('data-copy-label', old);
        if (btn.tagName === 'BUTTON') {
          btn.textContent = '已复制';
          setTimeout(function () { btn.textContent = old; }, 1400);
        }
      });
    });
  }

  function boot() {
    initSeg(); initSwitch(); initRadio(); initWeek(); initSheet();
    initBar(); initArc(); initCount(); initFilter(); initReveal();
    initTimer(); initCopy(); initCheck(); initReadAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
