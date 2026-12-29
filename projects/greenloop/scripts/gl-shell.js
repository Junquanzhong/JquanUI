/* GreenLoop 壳层：滚动渐隐 + 深色开关 */
(function () {
  var THEME_KEY = 'gl-theme';

  /* ---------- 滚动渐隐 ---------- */
  function syncScreens() {
    var screens = document.querySelectorAll('.gl-screen');
    for (var i = 0; i < screens.length; i++) {
      var el = screens[i];
      var more = el.scrollHeight - el.clientHeight - el.scrollTop > 8;
      if (more) {
        if (el.getAttribute('data-more') !== 'true') el.setAttribute('data-more', 'true');
      } else if (el.hasAttribute('data-more')) {
        el.removeAttribute('data-more');
      }
    }
  }

  /* ---------- 主题 ---------- */
  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  function paintTheme() {
    var dark = isDark();
    var switches = document.querySelectorAll('[data-gl-theme]');
    for (var i = 0; i < switches.length; i++) {
      switches[i].setAttribute('aria-checked', dark ? 'true' : 'false');
    }
  }

  function setTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch (e) {}
    paintTheme();
  }

  function bind() {
    syncScreens();
    var screens = document.querySelectorAll('.gl-screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].addEventListener('scroll', syncScreens, { passive: true });
    }
    window.addEventListener('resize', syncScreens);
    paintTheme();

    var switches = document.querySelectorAll('[data-gl-theme]');
    for (var j = 0; j < switches.length; j++) {
      switches[j].addEventListener('click', function () {
        setTheme(!isDark());
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
