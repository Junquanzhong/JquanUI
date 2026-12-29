/**
 * Product detail — scroll spy for the sticky section bar.
 * Markup contract:
 *   [data-subnav] a[href^="#"]
 *   [data-spy] sections carrying an id
 *
 * A plain offset test ("last section whose top has passed the sticky bar")
 * matches what the reader sees at every scroll position, and avoids the
 * IntersectionObserver edge cases around the sticky bar changing the viewport.
 */
(function () {
  'use strict';

  var nav = document.querySelector('[data-subnav]');
  if (!nav) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  if (!links.length) return;

  var sections = links
    .map(function (link) {
      return document.getElementById(link.getAttribute('href').slice(1));
    })
    .filter(Boolean);

  if (!sections.length) return;

  function activate(id) {
    links.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) {
        link.setAttribute('data-active', 'on');
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('data-active');
        link.removeAttribute('aria-current');
      }
    });
  }

  function measure() {
    var header = document.getElementById('pdHeader');
    var barH = nav.getBoundingClientRect().height || 48;
    var headH = header ? header.getBoundingClientRect().height : 72;
    var line = window.scrollY + headH + barH + 24;
    var current = sections[0].id;

    sections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= line) current = section.id;
    });

    // at the very bottom the last section wins even when it is short
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }

    activate(current);
  }

  var timer = null;

  function request() {
    if (timer) return;
    timer = window.setTimeout(function () {
      timer = null;
      measure();
    }, 90);
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  measure();
})();
