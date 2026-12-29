(function () {
  'use strict';

  /* ---------- 滚动渐隐：滚到底摘掉 data-more ---------- */
  function bindScrollFade() {
    var screens = document.querySelectorAll('.pl-screen[data-more], .pl-screen');
    Array.prototype.forEach.call(screens, function (screen) {
      function sync() {
        var gap = screen.scrollHeight - screen.clientHeight - screen.scrollTop;
        var more = gap > 24;
        if (more) {
          screen.setAttribute('data-more', '1');
        } else {
          screen.removeAttribute('data-more');
        }
      }
      screen.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    });
  }

  /* ---------- 开关 ---------- */
  function bindSwitches() {
    document.addEventListener('click', function (ev) {
      var sw = ev.target.closest('.pl-switch');
      if (!sw) return;
      var next = sw.getAttribute('aria-checked') === 'true' ? 'false' : 'true';
      sw.setAttribute('aria-checked', next);
    });
  }

  /* ---------- 输入条：有内容才亮发送键 ---------- */
  function bindComposer() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-composer]'), function (box) {
      var input = box.querySelector('.pl-input');
      var send = box.querySelector('.pl-send');
      if (!input || !send) return;
      function sync() {
        send.setAttribute('aria-disabled', input.value.trim() ? 'false' : 'true');
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 96) + 'px';
      }
      input.addEventListener('input', sync);
      sync();
    });
  }

  /* ---------- 建议 chip 填词 ---------- */
  function bindPromptChips() {
    document.addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-fill]');
      if (!chip) return;
      var input = document.querySelector('.pl-input');
      if (!input) return;
      input.value = chip.getAttribute('data-fill') || chip.textContent.trim();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    });
  }

  /* ---------- 语音：点头像圈切换待命 / 聆听 ---------- */
  function bindVoice() {
    var voice = document.querySelector('[data-voice-idle]');
    var toggle = document.querySelector('[data-voice-toggle]');
    if (voice && toggle) {
      /* 默认就是「聆听中」（波形在动），点击才暂停 */
      voice.setAttribute('data-idle', '0');
      toggle.setAttribute('aria-pressed', 'true');
      toggle.addEventListener('click', function () {
        var listening = voice.getAttribute('data-idle') === '0';
        voice.setAttribute('data-idle', listening ? '1' : '0');
        toggle.setAttribute('aria-pressed', listening ? 'false' : 'true');
      });
    }
  }

  /* ---------- 复制 ---------- */
  function bindCopy() {
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-copy]');
      if (!btn) return;
      var text = btn.getAttribute('data-copy');
      var label = btn.querySelector('[data-copy-label]');
      function done() {
        if (!label) return;
        var old = label.textContent;
        label.textContent = '已复制';
        setTimeout(function () { label.textContent = old; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        done();
      }
    });
  }

  /* ---------- 生成动作：骨架 → 完成 ---------------------------------------- */
  function bindGenerate() {
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-generate]');
      if (!btn) return;
      var target = document.querySelector(btn.getAttribute('data-generate'));
      if (!target || target.getAttribute('data-busy') === '1') return;
      target.setAttribute('data-busy', '1');
      var label = btn.querySelector('[data-gen-label]');
      var old = label ? label.textContent : '';
      if (label) label.textContent = '生成中…';
      btn.setAttribute('aria-disabled', 'true');
      target.setAttribute('data-loading', '1');
      setTimeout(function () {
        target.removeAttribute('data-loading');
        target.removeAttribute('data-busy');
        target.setAttribute('data-done', '1');
        if (label) label.textContent = '重新生成';
        btn.removeAttribute('aria-disabled');
      }, 1800);
      void old;
    });
  }

  function boot() {
    bindScrollFade();
    bindSwitches();
    bindComposer();
    bindPromptChips();
    bindVoice();
    bindCopy();
    bindGenerate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
