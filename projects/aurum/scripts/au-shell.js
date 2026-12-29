/* ==========================================================
   曜金 Aurum · 交互脚本
   与 Pulse 的 pl-shell 一样保持无依赖、幂等。
   二维码为确定性伪随机 SVG（同 data-qr 每次一致），不联网。
   ========================================================== */
(function () {
  'use strict';

  function all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* ---------- 开关 ---------- */
  function bindSwitches() {
    all('.au-switch').forEach(function (el) {
      el.addEventListener('click', function () {
        el.setAttribute('aria-checked', el.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      });
    });
  }

  /* ---------- 单选（同组互斥，点卡片任意位置也能选） ---------- */
  function bindRadios() {
    all('[data-radio-group]').forEach(function (group) {
      var items = all('.au-radio', group);
      if (!items.length) return;
      group.addEventListener('click', function (e) {
        var hit = e.target.closest ? e.target.closest('.au-radio') : null;
        var chosen = hit || items[0];
        var on = chosen.getAttribute('aria-checked') !== 'true';
        items.forEach(function (item) {
          var checked = item === chosen && on;
          item.setAttribute('aria-checked', checked ? 'true' : 'false');
          item.innerHTML = checked ? '<i class="ph ph-check"></i>' : '';
        });
      });
    });
  }

  /* ---------- 分段：点击切选中（链接型不受影响） ---------- */
  function bindSegs() {
    all('.au-seg').forEach(function (seg) {
      var btns = all('button', seg);
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var group = btn.getAttribute('data-seg-group');
          var scope = group ? document.querySelectorAll('[data-seg-group="' + group + '"]') : btns;
          Array.prototype.forEach.call(scope, function (item) {
            item.setAttribute('aria-selected', item === btn ? 'true' : 'false');
            item.removeAttribute('aria-current');
          });
          var target = btn.getAttribute('data-series');
          if (target) {
            all('[data-series-view]').forEach(function (view) {
              view.hidden = view.getAttribute('data-series-view') !== target;
            });
          }
        });
      });
    });
  }

  /* ---------- 金额输入（自绘键盘） ---------- */
  function bindKeypad() {
    all('[data-keypad]').forEach(function (pad) {
      var host = document.querySelector(pad.getAttribute('data-keypad'));
      if (!host) return;
      var value = host.getAttribute('data-value') || '0';
      function paint() {
        host.textContent = value;
        var btn = document.querySelector('[data-amount-go]');
        if (btn) btn.disabled = !(parseFloat(value) > 0);
      }
      all('button', pad).forEach(function (key) {
        var k = key.getAttribute('data-k');
        key.addEventListener('click', function () {
          if (k === 'del') {
            value = value.length > 1 ? value.slice(0, -1) : '0';
          } else if (k === 'clear') {
            value = '0';
          } else if (k === '.') {
            if (value.indexOf('.') === -1) value += '.';
          } else if (k === 'max') {
            value = pad.getAttribute('data-max') || '0';
          } else if (/^[0-9]$/.test(k)) {
            var parts = value.split('.');
            if (parts[1] && parts[1].length >= 2) return;
            value = value === '0' ? k : value + k;
          }
          paint();
        });
      });
      paint();
    });
  }

  /* ---------- 兑换方向翻转 ---------- */
  function bindFlip() {
    all('[data-flip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var wrap = document.querySelector(btn.getAttribute('data-flip'));
        if (!wrap) return;
        var cards = all('.au-swap-card', wrap);
        if (cards.length < 2) return;
        // 交换两张卡的内容，按钮本身留在原位
        var a = cards[0], b = cards[1];
        var tmp = a.innerHTML;
        a.innerHTML = b.innerHTML;
        b.innerHTML = tmp;
        btn.setAttribute('data-spin', btn.getAttribute('data-spin') === 'true' ? 'false' : 'true');
        var rate = document.querySelector('[data-flip-rate]');
        if (rate) {
          rate.textContent = rate.textContent.trim() === rate.getAttribute('data-rate-a')
            ? rate.getAttribute('data-rate-b')
            : rate.getAttribute('data-rate-a');
        }
      });
    });
  }

  /* ---------- 余额遮罩 ---------- */
  function bindHide() {
    all('[data-hide-balance]').forEach(function (btn) {
      var targets = all('.au-hide');
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.innerHTML = on ? '<i class="ph ph-eye-slash"></i>' : '<i class="ph ph-eye"></i>';
        targets.forEach(function (t) { t.setAttribute('data-hidden', on ? 'true' : 'false'); });
      });
    });
  }

  /* ---------- 复制 ---------- */
  function bindCopy() {
    all('[data-copy]').forEach(function (btn) {
      var label = btn.querySelector('[data-copy-label]');
      var raw = label ? label.textContent : '';
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        if (navigator.clipboard && text) navigator.clipboard.writeText(text).catch(function () {});
        btn.setAttribute('data-copied', 'true');
        if (label) label.textContent = '已复制';
        setTimeout(function () {
          btn.removeAttribute('data-copied');
          if (label) label.textContent = raw;
        }, 1600);
      });
    });
  }

  /* ---------- 确定性伪随机二维码 ---------- */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function buildQr(seed) {
    var n = 25, quiet = 2, cell = 7;
    var size = (n + quiet * 2) * cell;
    var state = hash(seed || 'aurum');
    function rand() {
      state ^= state << 13; state >>>= 0;
      state ^= state >>> 17;
      state ^= state << 5; state >>>= 0;
      return (state % 1000) / 1000;
    }
    var out = [];
    function mod(x, y) {
      out.push('<rect x="' + (x + quiet) * cell + '" y="' + (y + quiet) * cell + '" width="' + cell + '" height="' + cell + '" rx="' + (cell * 0.18) + '"/>');
    }
    // 功能保留区：三个定位符 + 定位符周边留白
    function inFinder(x, y) {
      return (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
    }
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (inFinder(x, y)) continue;
        if (rand() > 0.5) mod(x, y);
      }
    }
    // 定位符：7×7 外框 + 3×3 实心
    function finder(ox, oy) {
      out.push('<rect x="' + (ox + quiet) * cell + '" y="' + (oy + quiet) * cell + '" width="' + cell * 7 + '" height="' + cell * 7 + '" fill="none" stroke="#D8FF3E" stroke-width="' + cell + '" rx="' + (cell * 1.2) + '"/>');
      out.push('<rect x="' + (ox + 2 + quiet) * cell + '" y="' + (oy + 2 + quiet) * cell + '" width="' + cell * 3 + '" height="' + cell * 3 + '" rx="' + (cell * 0.5) + '"/>');
    }
    finder(0, 0);
    finder(n - 7, 0);
    finder(0, n - 7);

    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
      '" viewBox="0 0 ' + size + ' ' + size + '" fill="#D8FF3E" role="img" aria-label="收款二维码">' +
      '<rect width="' + size + '" height="' + size + '" fill="#05060A"/>' + out.join('') + '</svg>';
  }

  function bindQr() {
    all('[data-qr]').forEach(function (host) {
      host.innerHTML = buildQr(host.getAttribute('data-qr'));
    });
  }

  /* ---------- 数字滚动（余额变化演示） ---------- */
  function bindCount() {
    all('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var digits = parseInt(el.getAttribute('data-count-digits') || '2', 10);
      var start = performance.now();
      var dur = 900;
      function frame(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toLocaleString('en-US', {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits
        });
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  function boot() {
    bindSwitches();
    bindRadios();
    bindSegs();
    bindKeypad();
    bindFlip();
    bindHide();
    bindCopy();
    bindQr();
    bindCount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
