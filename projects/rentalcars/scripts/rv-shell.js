/* Rove 漫行 · 交互层
   约定：
   - data-seg         分段容器，内部 a/button 选中态 aria-selected="true"
   - data-switch      开关，切换 aria-checked
   - data-radio-group 单组，data-radio 为选项
   - data-check       复选，切换 aria-checked 并换图标
   - data-sheet-open / data-sheet-close   底部弹层，值不带 #，与 .rv-veil 联动
   - data-bar         进度条/竖柱，元素自身或内部第一个 <i> 的宽度/高度按百分比
   - data-arc         SVG 环，pathLength=100，dasharray 表示百分比
   - data-count       数字从 0 滚到目标值
   - data-filter-group / data-filter / data-tag   标签筛选
   - data-qr          伪二维码种子
   - data-key-toggle  手机钥匙解锁/上锁
   - data-copy        点按复制并就地提示
*/
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function initSeg() {
    $$('[data-seg]').forEach(function (seg) {
      seg.addEventListener('click', function (e) {
        var btn = e.target.closest('a, button');
        if (!btn || !seg.contains(btn)) return;
        $$('[aria-selected]', seg).forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
        btn.setAttribute('aria-selected', 'true');
      });
    });
  }

  function initSwitch() {
    $$('[data-switch]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      });
    });
  }

  function initRadio() {
    $$('[data-radio-group]').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var item = e.target.closest('[data-radio]');
        if (!item || !group.contains(item)) return;
        $$('[data-radio]', group).forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
        item.setAttribute('aria-checked', 'true');
        $$('[data-plan]', group.parentElement || group).forEach(function (x) { x.classList.remove('rv-plan-on'); });
        var plan = item.closest('[data-plan]');
        if (plan) plan.classList.add('rv-plan-on');
      });
    });
  }

  function initCheck() {
    $$('[data-check]').forEach(function (box) {
      box.addEventListener('click', function () {
        var on = box.getAttribute('aria-checked') === 'true';
        box.setAttribute('aria-checked', on ? 'false' : 'true');
        var icon = $('i', box);
        if (icon) {
          icon.className = on ? 'ph ph-square text-faint' : 'ph-fill ph-check-square text-primary';
        }
      });
    });
  }

  function initSheet() {
    var veil = $('.rv-veil');
    function closeAll() {
      $$('.rv-sheet[data-open="true"]').forEach(function (s) { s.setAttribute('data-open', 'false'); });
      if (veil) veil.setAttribute('data-open', 'false');
      document.body.style.overflow = '';
    }
    $$('[data-sheet-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-sheet-open');
        var sheet = document.getElementById(id);
        if (!sheet) return;
        sheet.setAttribute('data-open', 'true');
        if (veil) veil.setAttribute('data-open', 'true');
        document.body.style.overflow = 'hidden';
      });
    });
    $$('[data-sheet-close]').forEach(function (btn) {
      btn.addEventListener('click', closeAll);
    });
    if (veil) veil.addEventListener('click', closeAll);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  }

  function initBar() {
    $$('[data-bar]').forEach(function (bar) {
      var v = bar.getAttribute('data-bar');
      var isSelf = bar.tagName === 'I';
      var fill = isSelf ? bar : $('i', bar);
      var parent = bar.parentElement;
      var vertical = bar.classList.contains('rv-vbar') || (parent && parent.classList.contains('rv-vbar'));
      if (fill) requestAnimationFrame(function () { fill.style[vertical ? 'height' : 'width'] = v + '%'; });
    });
  }

  function initArc() {
    $$('[data-arc]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-arc'));
      if (isNaN(v)) return;
      el.setAttribute('pathLength', '100');
      el.setAttribute('stroke-dasharray', v + ' 100');
      el.setAttribute('stroke-dashoffset', '0');
    });
  }

  function initCount() {
    $$('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var start = null, dur = 900;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function initFilter() {
    $$('[data-filter-group]').forEach(function (group) {
      var scope = $(group.getAttribute('data-filter-group'));
      group.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-filter]');
        if (!chip || !group.contains(chip)) return;
        $$('[data-filter]', group).forEach(function (x) { x.classList.remove('rv-chip-on'); });
        chip.classList.add('rv-chip-on');
        var want = chip.getAttribute('data-filter');
        if (!scope) return;
        $$('[data-tag]', scope).forEach(function (item) {
          var tags = (item.getAttribute('data-tag') || '').split(/\s+/);
          item.hidden = want !== 'all' && tags.indexOf(want) === -1;
        });
      });
    });
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('rv-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(function (el) { io.observe(el); });
  }

  function initQr() {
    $$('[data-qr]').forEach(function (el) {
      if ($('svg', el)) return;
      var seed = el.getAttribute('data-qr') || 'rove';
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
      el.innerHTML = '<svg viewBox="0 0 ' + N + ' ' + N + '" role="img" aria-label="取车码">'
        + '<g fill="currentColor">' + cells + '</g>'
        + '<g fill="none" stroke="currentColor" stroke-width="1"><rect x="0.5" y="0.5" width="6" height="6" rx="1.4"/><rect x="18.5" y="0.5" width="6" height="6" rx="1.4"/><rect x="0.5" y="18.5" width="6" height="6" rx="1.4"/></g>'
        + '<g fill="currentColor"><rect x="2.5" y="2.5" width="2" height="2"/><rect x="20.5" y="2.5" width="2" height="2"/><rect x="2.5" y="20.5" width="2" height="2"/></g>'
        + '</svg>';
    });
  }

  /* 手机钥匙：解锁/上锁 */
  function initKey() {
    $$('[data-key-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var locked = btn.classList.contains('rv-key-locked');
        btn.classList.toggle('rv-key-unlocked', locked);
        btn.classList.toggle('rv-key-locked', !locked);
        var icon = $('i', btn);
        if (icon) icon.className = locked ? 'ph ph-lock-simple-open' : 'ph ph-lock-simple';
        var state = btn.getAttribute('data-key-state');
        if (state) state.textContent = locked ? '已解锁 · 30 秒后可上锁' : '已上锁 · 点按解锁';
        var target = btn.getAttribute('data-key-toggle');
        if (target) {
          $$('[data-key-target="' + target + '"]').forEach(function (el) {
            el.textContent = locked ? '已解锁' : '已上锁';
          });
        }
      });
    });
  }

  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        var chip = $('.rv-chip', btn) || $('.rv-badge', btn);
        var old = chip ? chip.textContent : '';
        if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
        if (chip) {
          chip.textContent = '已复制';
          setTimeout(function () { chip.textContent = old; }, 1400);
        }
      });
    });
  }

  function boot() {
    initSeg();
    initSwitch();
    initRadio();
    initCheck();
    initSheet();
    initBar();
    initArc();
    initCount();
    initFilter();
    initReveal();
    initQr();
    initKey();
    initCopy();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
