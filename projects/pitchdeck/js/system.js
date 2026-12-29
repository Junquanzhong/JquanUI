/* Design-system page: preview harness, token copy, component triggers.
   Everything else on the page is static atoms. */
(function () {
  'use strict';

  var stage = document.querySelector('[data-frame-stage]');
  var wrap = document.querySelector('[data-frame-wrap]');
  var label = document.querySelector('[data-frame-label]');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-frame]'));
  var HINTS = { full: '100%', '390': '390 px', '768': '768 px', '1024': '1 024 px', '1440': '1 440 px' };
  var STAGE_H = 620;

  function setFrame(value, button) {
    if (!stage) return;

    if (value === 'full' || !wrap) {
      stage.style.width = '100%';
      stage.style.height = STAGE_H + 'px';
      stage.style.transform = 'translateX(-50%) scale(1)';
    } else {
      var width = Number(value);
      var scale = Math.min(1, wrap.clientWidth / width);
      stage.style.width = width + 'px';
      stage.style.height = Math.round(STAGE_H / scale) + 'px';
      stage.style.transform = 'translateX(-50%) scale(' + scale + ')';
    }

    if (label) label.textContent = HINTS[value] || value + ' px';

    buttons.forEach(function (item) {
      var on = item === button;
      item.setAttribute('data-state', on ? 'on' : 'off');
      item.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  if (stage && wrap) {
    setFrame('1440', buttons.filter(function (b) { return b.getAttribute('data-state') === 'on'; })[0]);
    window.addEventListener('resize', function () {
      var active = buttons.filter(function (b) { return b.getAttribute('data-state') === 'on'; })[0];
      if (active) setFrame(active.getAttribute('data-frame'), active);
    });
  }

  buttons.forEach(function (button) {
    button.setAttribute('aria-pressed', button.getAttribute('data-state') === 'on' ? 'true' : 'false');
    button.addEventListener('click', function () {
      setFrame(button.getAttribute('data-frame'), button);
    });
  });

  /* token swatches → clipboard */
  function flash(message) {
    if (window.PDSite && typeof window.PDSite.toast === 'function') {
      window.PDSite.toast('success', 'Copied', message);
    }
  }

  Array.prototype.slice.call(document.querySelectorAll('[data-copy]')).forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () {
          flash(value);
        }, function () {
          flash(value);
        });
      } else {
        flash(value);
      }
    });
  });

  /* component triggers */
  Array.prototype.slice.call(document.querySelectorAll('[data-demo]')).forEach(function (button) {
    button.addEventListener('click', function () {
      var kind = button.getAttribute('data-demo');

      if (kind === 'toast' && window.PDSite) {
        window.PDSite.toast('info', 'Toast component', 'Fetched on demand from the JquanUI component bundle.');
      }

      if (kind === 'modal' && window.PDSite && typeof window.PDSite.openContact === 'function') {
        window.PDSite.openContact();
      }

      if (kind === 'state') {
        var on = button.getAttribute('data-state') === 'on';
        button.setAttribute('data-state', on ? 'off' : 'on');
        button.setAttribute('aria-pressed', on ? 'false' : 'true');
      }
    });
  });
})();
