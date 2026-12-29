/**
 * Newsroom filter — chips filter the list by data-cat.
 * Markup contract:
 *   [data-news-filter="all|product|company|research"] buttons (aria-pressed)
 *   [data-cat] list rows
 *   [data-news-count] live region, [data-news-empty] empty state
 */
(function () {
  'use strict';

  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-news-filter]'));
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-cat]'));
  if (!buttons.length || !items.length) return;

  var count = document.querySelector('[data-news-count]');
  var empty = document.querySelector('[data-news-empty]');

  function apply(cat) {
    var shown = 0;

    items.forEach(function (item) {
      var match = cat === 'all' || item.getAttribute('data-cat') === cat;
      item.hidden = !match;
      if (match) shown += 1;
    });

    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-news-filter') === cat));
    });

    if (count) {
      count.textContent = shown + (shown === 1 ? ' story' : ' stories');
    }

    if (empty) empty.hidden = shown !== 0;
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      apply(button.getAttribute('data-news-filter'));
    });
  });

  apply('all');
})();
