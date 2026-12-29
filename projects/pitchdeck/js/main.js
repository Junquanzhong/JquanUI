/**
 * Pitch deck — page-specific behaviour on top of js/site.js.
 * 1. section counter + nav scrollspy
 * 2. roadmap year filter
 * 3. use-of-funds modal (JquanUI modal content built in JS)
 */
(function () {
  'use strict';

  var counter = document.getElementById('pdCount');
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));

  /* ---------------------------------------------------------- scrollspy */

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function syncSection() {
    var header = document.getElementById('pdHeader');
    var headH = header ? header.offsetHeight : 72;
    var mark = window.scrollY + headH + 60;
    var current = sections[0];

    sections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= mark) current = section;
    });

    /* 到底部时最后一段可能永远到不了判定线，直接锁定最后一段 */
    var atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (atBottom) current = sections[sections.length - 1];

    if (!current) return;

    if (counter) {
      counter.textContent = pad(sections.indexOf(current) + 1) + ' / ' + pad(sections.length);
    }

    navLinks.forEach(function (link) {
      var active = link.getAttribute('href') === '#' + current.id;
      link.dataset.active = active ? 'on' : 'off';
    });
  }

  var sectionFrame = 0;

  function queueSection() {
    if (sectionFrame) return;
    sectionFrame = window.requestAnimationFrame(function () {
      sectionFrame = 0;
      syncSection();
    });
  }

  window.addEventListener('scroll', queueSection, { passive: true });
  window.addEventListener('resize', queueSection);
  syncSection();

  /* --------------------------------------------------- roadmap filter */

  var timelineNodes = Array.prototype.slice.call(document.querySelectorAll('[data-tl-node]'));
  var milestoneCards = Array.prototype.slice.call(document.querySelectorAll('[data-milestone]'));
  var timelineFill = document.getElementById('timelineFill');
  var years = ['2026', '2027', '2028', '2029'];

  function selectYear(year) {
    timelineNodes.forEach(function (node) {
      node.setAttribute('aria-pressed', node.dataset.year === year ? 'true' : 'false');
    });

    milestoneCards.forEach(function (card) {
      card.dataset.dim = card.dataset.year === year ? 'off' : 'on';
    });

    if (timelineFill) {
      var position = years.indexOf(year);
      timelineFill.style.width = ((position + 1) / years.length * 100) + '%';
    }
  }

  timelineNodes.forEach(function (node) {
    node.addEventListener('click', function () {
      selectYear(node.dataset.year);
    });
  });

  if (timelineFill) {
    var timeline = timelineFill.closest('[data-timeline]');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      selectYear('2026');
    } else {
      timelineFill.style.width = '0%';
      var timelineObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          selectYear('2026');
          timelineObserver.unobserve(entry.target);
        });
      }, { threshold: 0.4 });
      if (timeline) timelineObserver.observe(timeline);
    }
  }

  /* ---------------------------------------------------- use of funds */

  var ALLOCATION = [
    { label: 'R&D and platform', share: 42, amount: '$18.9M' },
    { label: 'Go-to-market', share: 28, amount: '$12.6M' },
    { label: 'Operations', share: 18, amount: '$8.1M' },
    { label: 'Reserve', share: 12, amount: '$5.4M' }
  ];

  function allocationNode() {
    var wrapper = document.createElement('div');

    var lead = document.createElement('p');
    lead.className = 'pd-modal-lead';
    lead.textContent = '$45M across 24 months — weighted toward the two things that compound: the engine and the people who sell it.';
    wrapper.appendChild(lead);

    var list = document.createElement('ul');
    list.className = 'pd-alloc';

    ALLOCATION.forEach(function (item) {
      var row = document.createElement('li');

      var label = document.createElement('span');
      label.className = 'pd-alloc-label';
      label.textContent = item.label;

      var bar = document.createElement('progress');
      bar.className = 'pd-alloc-bar';
      bar.max = 100;
      bar.value = item.share;
      bar.setAttribute('aria-label', item.label + ' share of funds');

      var share = document.createElement('span');
      share.className = 'pd-alloc-value';
      share.textContent = item.share + '%';

      var amount = document.createElement('span');
      amount.className = 'pd-alloc-money';
      amount.textContent = item.amount;

      row.appendChild(label);
      row.appendChild(bar);
      row.appendChild(share);
      row.appendChild(amount);
      list.appendChild(row);
    });

    wrapper.appendChild(list);
    return wrapper;
  }

  function openAllocation() {
    var api = window.PDSite && window.PDSite.modalApi();
    if (!api) {
      window.PDSite && window.PDSite.toast('info', 'Use of funds', '42% engine · 28% GTM · 18% operations · 12% reserve');
      return;
    }

    api.open({
      title: 'Use of funds',
      description: '$45M, allocated by conviction.',
      content: allocationNode(),
      size: 'md'
    });
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest('[data-open-allocation]');
    if (!trigger) return;
    event.preventDefault();
    openAllocation();
  });
})();
