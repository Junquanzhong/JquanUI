/* Lumen 浮光 · 壳层脚本
   1) 滚动区底部渐隐：还有内容时挂 data-more，到底摘除
   2) 主题持久化：[data-theme] 写 localStorage('lp-theme')
   3) 播放态演示：点播放按钮切换 lp-eq / lp-disc 的 data-paused
*/
(function () {
  var KEY = 'lp-theme';

  function paintTheme() {
    var saved = 'aurora';
    try { saved = localStorage.getItem(KEY) || 'aurora'; } catch (e) {}
    document.documentElement.setAttribute('data-theme', saved);
    var opts = document.querySelectorAll('[data-theme-opt]');
    for (var i = 0; i < opts.length; i++) {
      opts[i].setAttribute('aria-pressed', String(opts[i].getAttribute('data-theme-opt') === saved));
    }
  }

  function bindSwitcher() {
    var opts = document.querySelectorAll('[data-theme-opt]');
    for (var i = 0; i < opts.length; i++) {
      opts[i].addEventListener('click', function () {
        var next = this.getAttribute('data-theme-opt');
        try { localStorage.setItem(KEY, next); } catch (e) {}
        document.documentElement.setAttribute('data-theme', next);
        for (var j = 0; j < opts.length; j++) {
          opts[j].setAttribute('aria-pressed', String(opts[j].getAttribute('data-theme-opt') === next));
        }
      });
    }
  }

  function bindScrollFade() {
    var screens = document.querySelectorAll('.lp-screen');
    for (var i = 0; i < screens.length; i++) {
      (function (el) {
        function sync() {
          var more = el.scrollHeight - el.clientHeight - el.scrollTop > 24;
          if (more) { el.setAttribute('data-more', ''); }
          else { el.removeAttribute('data-more'); }
        }
        el.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('resize', sync);
        sync();
      })(screens[i]);
    }
  }

  /* 演示用：所有「播放/暂停」按钮共享一个状态 */
  function bindTransport() {
    var playing = true;
    var buttons = document.querySelectorAll('[data-play-toggle]');
    var units = document.querySelectorAll('.lp-eq, .lp-disc');

    function apply() {
      for (var i = 0; i < units.length; i++) {
        units[i].setAttribute('data-paused', playing ? '0' : '1');
      }
      for (var k = 0; k < buttons.length; k++) {
        var b = buttons[k];
        b.setAttribute('aria-pressed', String(!playing));
        b.setAttribute('aria-label', playing ? '暂停' : '播放');
        var icon = b.querySelector('i');
        if (icon) {
          var weight = icon.classList.contains('ph-fill') ? 'ph-fill ' : 'ph ';
          icon.className = weight + 'ph ' + (playing ? 'ph-pause' : 'ph-play');
        }
      }
    }

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        playing = !playing;
        apply();
      });
    }
    apply();
  }

  function init() {
    paintTheme();
    bindSwitcher();
    bindScrollFade();
    bindTransport();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
