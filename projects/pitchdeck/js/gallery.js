/**
 * Gallery — lightbox (native <dialog>) + kind filter. No dependencies.
 *
 * Markup contract:
 *   <button data-gl-filter="all|honours|studio|process" aria-pressed="true|false">
 *   <button data-lightbox data-kind="studio" data-full="assets/x.jpg" data-caption="…">
 *     <img src="…" alt="…">
 *   </button>
 *   <p data-gl-shown>8 frames</p>          // toolbar counter (gallery page)
 *   <p data-gl-empty hidden>…</p>          // empty state
 *   <dialog class="gl-box" id="glBox"> … [data-gl-img] [data-gl-cap] [data-gl-kind] [data-gl-count] … </dialog>
 */
(function () {
  'use strict';

  var all = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  if (!all.length) return;

  var visible = all.slice();

  /* ---------- filter ---------- */

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-gl-filter]'));
  var shown = document.querySelector('[data-gl-shown]');
  var empty = document.querySelector('[data-gl-empty]');
  var total = document.querySelector('[data-gl-total]');

  if (total) total.textContent = String(all.length);

  function applyFilter(kind) {
    visible = [];

    all.forEach(function (tile) {
      var match = kind === 'all' || tile.getAttribute('data-kind') === kind;
      tile.hidden = !match;
      if (match) visible.push(tile);
    });

    if (shown) shown.textContent = visible.length + (visible.length === 1 ? ' frame' : ' frames');
    if (empty) empty.hidden = visible.length > 0;
  }

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      filterButtons.forEach(function (other) {
        other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
      });
      applyFilter(button.getAttribute('data-gl-filter'));
      if (box && box.open) box.close();
    });
  });

  /* ---------- lightbox ---------- */

  var box = document.getElementById('glBox');
  if (!box || typeof box.showModal !== 'function') return;

  var img = box.querySelector('[data-gl-img]');
  var cap = box.querySelector('[data-gl-cap]');
  var kindEl = box.querySelector('[data-gl-kind]');
  var count = box.querySelector('[data-gl-count]');
  var prev = box.querySelector('[data-gl-prev]');
  var next = box.querySelector('[data-gl-next]');
  var close = box.querySelector('[data-gl-close]');
  var current = 0;
  var opener = null;

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function render() {
    var trigger = visible[current];
    if (!trigger) return;
    var thumb = trigger.querySelector('img');
    var full = trigger.getAttribute('data-full') || (thumb ? thumb.src || thumb.currentSrc : '');

    img.src = full;
    img.alt = thumb ? thumb.alt : '';
    if (cap) cap.textContent = trigger.getAttribute('data-caption') || '';
    if (kindEl) kindEl.textContent = trigger.getAttribute('data-kind') || '';
    if (count) count.textContent = pad(current + 1) + ' / ' + pad(visible.length);
  }

  function open(index) {
    current = index;
    render();
    box.showModal();
    document.documentElement.style.overflow = 'hidden';
    /* dialog 在 top layer，光标必须搬进来才压得住遮罩 */
    if (window.PDCursor && window.PDCursor.follow) window.PDCursor.follow(box);
  }

  function step(delta) {
    if (!visible.length) return;
    current = (current + delta + visible.length) % visible.length;
    render();
  }

  all.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var index = visible.indexOf(trigger);
      if (index < 0) return;
      opener = trigger;
      open(index);
    });
  });

  if (prev) prev.addEventListener('click', function () { step(-1); });
  if (next) next.addEventListener('click', function () { step(1); });
  if (close) close.addEventListener('click', function () { box.close(); });

  box.addEventListener('click', function (event) {
    if (event.target === box) box.close();
  });

  box.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    }
  });

  box.addEventListener('close', function () {
    document.documentElement.style.overflow = '';
    if (window.PDCursor && window.PDCursor.follow) window.PDCursor.follow(document.body);
    if (opener) opener.focus();
  });
})();
