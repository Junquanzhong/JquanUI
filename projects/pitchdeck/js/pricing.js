/**
 * Pricing page — billing period switch.
 * Prices are data attributes on the markup; this file only swaps and re-announces them.
 */
(function () {
  'use strict';

  var toggle = document.querySelector('.price-toggle');
  if (!toggle) return;

  var buttons = Array.prototype.slice.call(toggle.querySelectorAll('[data-billing-option]'));
  var prices = Array.prototype.slice.call(document.querySelectorAll('[data-price]'));
  var notes = Array.prototype.slice.call(document.querySelectorAll('[data-billing-note]'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function bump(el) {
    if (reduceMotion.matches) return;
    el.classList.remove('is-bumped');
    void el.offsetWidth;
    el.classList.add('is-bumped');
  }

  function setBilling(mode) {
    toggle.dataset.billing = mode;

    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.billingOption === mode));
    });

    prices.forEach(function (price) {
      var next = mode === 'annual' ? price.dataset.annual : price.dataset.monthly;
      if (!next || price.textContent.trim() === next) return;
      price.textContent = next;
      var host = price.closest('.price-amount');
      if (host) bump(host);
    });

    notes.forEach(function (note) {
      note.textContent = mode === 'annual' ? 'Billed annually, 20% off' : 'Billed monthly';
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      setBilling(button.dataset.billingOption);
    });
  });
})();
