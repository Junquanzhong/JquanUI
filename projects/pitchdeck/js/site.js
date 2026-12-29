/**
 * Site behaviour shared by the pitch deck and the enterprise portal.
 * 1. chrome: header state + reading progress
 * 2. motion: scroll reveal + stat counters
 * 3. shell: mobile drawer
 * 4. shared UI: toast, copy email, contact modal + form validation
 * 5. JquanUI components, loaded on demand from <body data-components="...">
 *
 * Page-specific behaviour lives in main.js (deck) and enterprise.js (portal).
 * Public API: window.PDSite
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EMAIL = 'hello@pitchdeck.studio';

  /* ------------------------------------------------------------- chrome */

  var header = document.getElementById('pdHeader');
  var progressBar = document.getElementById('pdProgressBar');

  function syncChrome() {
    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    }

    if (header) header.dataset.scrolled = window.scrollY > 8 ? 'on' : 'off';
  }

  var chromeFrame = 0;

  function queueChrome() {
    if (chromeFrame) return;
    chromeFrame = window.requestAnimationFrame(function () {
      chromeFrame = 0;
      syncChrome();
    });
  }

  window.addEventListener('scroll', queueChrome, { passive: true });
  window.addEventListener('resize', queueChrome);
  syncChrome();

  /* -------------------------------------------------- second-level nav */

  /* Hover and focus already open a panel in CSS; this only adds the two things
     CSS cannot do: a tap target for touch, and Escape/outside-click to close. */
  var navMenus = Array.prototype.slice.call(document.querySelectorAll('[data-nav-menu]'));

  function closeMenu(menu, hard) {
    var trigger = menu.querySelector('.pd-nav-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    menu.dataset.open = 'off';
    if (hard && trigger) trigger.blur();
  }

  navMenus.forEach(function (menu) {
    var trigger = menu.querySelector('.pd-nav-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', function () {
      var open = menu.dataset.open !== 'on';
      navMenus.forEach(function (other) {
        if (other !== menu) closeMenu(other);
      });
      menu.dataset.open = open ? 'on' : 'off';
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    /* Hovering a second menu must not leave a clicked-open panel behind it. */
    menu.addEventListener('mouseenter', function () {
      navMenus.forEach(function (other) {
        if (other !== menu && other.dataset.open === 'on') closeMenu(other);
      });
    });

    /* A panel link is a real navigation; clear the state so the next page
       does not open with a panel already showing after bfcache restore. */
    menu.addEventListener('click', function (event) {
      if (event.target.closest('.pd-menu-panel a')) closeMenu(menu);
    });
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('[data-nav-menu]')) {
      navMenus.forEach(function (menu) { closeMenu(menu); });
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    navMenus.forEach(function (menu) {
      if (menu.dataset.open === 'on') closeMenu(menu, true);
    });
  });

  /* Leaving a panel by keyboard should collapse it too. */
  navMenus.forEach(function (menu) {
    menu.addEventListener('focusout', function (event) {
      if (menu.dataset.open !== 'on') return;
      if (event.relatedTarget && menu.contains(event.relatedTarget)) return;
      menu.dataset.open = 'off';
      var trigger = menu.querySelector('.pd-nav-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ------------------------------------------------------ mobile drawer */

  var menuBtn = document.querySelector('[data-menu-toggle]');
  var drawer = document.getElementById('pdDrawer');

  function setDrawer(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.dataset.open = open ? 'on' : 'off';
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      setDrawer(drawer.dataset.open !== 'on');
    });

    drawer.addEventListener('click', function (event) {
      if (event.target.closest('a, [data-open-contact]')) setDrawer(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawer.dataset.open === 'on') {
        setDrawer(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setDrawer(false);
    });
  }

  /* ------------------------------------------------------------- motion */

  var revealTargets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  /* Stagger siblings: each revealed item waits a beat after the one before it. */
  revealTargets.forEach(function (el) {
    var siblings = el.parentElement
      ? Array.prototype.filter.call(el.parentElement.children, function (node) {
          return node.hasAttribute && node.hasAttribute('data-reveal');
        })
      : [];
    var index = Math.max(siblings.indexOf(el), 0);
    el.style.setProperty('--pd-delay', (Math.min(index, 4) * 70) + 'ms');
  });

  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    revealTargets.forEach(function (el) {
      el.classList.add('is-revealed');
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });

    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));

  function animateCounter(el) {
    var raw = String(el.dataset.count || '0');
    var target = parseFloat(raw) || 0;
    var decimals = (raw.split('.')[1] || '').length;

    function format(value) {
      if (decimals) return value.toFixed(decimals);
      var rounded = Math.round(value);
      return rounded >= 1000 ? rounded.toLocaleString('en-US') : String(rounded);
    }

    if (reduceMotion.matches) {
      el.textContent = format(target);
      return;
    }

    var duration = 1400;
    var startedAt = 0;

    function step(now) {
      if (!startedAt) startedAt = now;
      var progress = Math.min(1, (now - startedAt) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(target * eased);
      if (progress < 1) window.requestAnimationFrame(step);
    }

    window.requestAnimationFrame(step);
  }

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
    } else {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      }, { threshold: 0.6 });

      counters.forEach(function (el) {
        counterObserver.observe(el);
      });
    }
  }

  /* ---------------------------------------------------------- shared UI */

  function toast(type, title, description) {
    var api = window.JquanUIComponents && window.JquanUIComponents.toastApi;
    if (!api) return;
    var method = typeof api[type] === 'function' ? api[type] : api.info;
    method.call(api, { title: title, description: description, placement: 'top-right', duration: 2800 });
  }

  function copyText(text, okTitle, failTitle) {
    function done(ok) {
      if (ok) {
        toast('success', okTitle, text);
      } else {
        toast('error', failTitle, text);
      }
    }

    function legacy() {
      var field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (error) {
        ok = false;
      }
      document.body.removeChild(field);
      return ok;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }).catch(function () {
        done(legacy());
      });
      return;
    }

    done(legacy());
  }

  function copyEmail() {
    copyText(EMAIL, 'Email copied', 'Copy blocked by the browser');
  }

  function copyPageLink() {
    var url = window.location.href.split('#')[0];
    copyText(url, 'Link copied', 'Copy blocked by the browser');
  }

  function modalApi() {
    return window.JquanUIComponents && window.JquanUIComponents.modalApi;
  }

  function contactNode() {
    var template = document.createElement('template');
    template.innerHTML =
      '<form class="pd-form" data-contact-form novalidate>' +
        '<label>Name<input type="text" name="name" autocomplete="name" placeholder="Ada Lovelace" required></label>' +
        '<label>Work email<input type="email" name="email" autocomplete="email" placeholder="ada@company.com" required></label>' +
        '<label>What are you raising<textarea name="note" placeholder="Round, timeline, current traction"></textarea></label>' +
        '<div class="pd-form-foot">' +
          '<p class="pd-form-hint">No deck attachments needed — a two line note is enough.</p>' +
          '<button class="pd-btn pd-btn--dark" type="submit">Send request</button>' +
        '</div>' +
      '</form>';
    return template.content.firstElementChild;
  }

  function openContact() {
    var api = modalApi();
    if (!api) {
      window.location.href = 'mailto:' + EMAIL;
      return;
    }

    var node = contactNode();
    api.open({
      title: 'Book a call',
      description: 'Twenty minutes, no deck required.',
      content: node,
      size: 'sm'
    });

    window.requestAnimationFrame(function () {
      var first = node.querySelector('input');
      if (first) first.focus();
    });
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest('[data-open-contact], [data-copy-email], [data-copy-link]');
    if (!trigger) return;

    event.preventDefault();

    if (trigger.hasAttribute('data-open-contact')) {
      openContact();
    } else if (trigger.hasAttribute('data-copy-link')) {
      copyPageLink();
    } else {
      copyEmail();
    }
  });

  document.addEventListener('submit', function (event) {
    var form = event.target.closest('[data-contact-form]');
    if (!form) return;
    event.preventDefault();

    var fields = Array.prototype.slice.call(form.querySelectorAll('input, textarea'));
    var firstInvalid = null;

    fields.forEach(function (field) {
      var value = field.value.trim();
      var invalid = field.hasAttribute('required') && !value;
      if (!invalid && field.type === 'email' && value) {
        invalid = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      }
      field.setAttribute('aria-invalid', invalid ? 'true' : 'false');
      if (invalid && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    var submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = true;

    toast('success', 'Request sent', 'We reply within one business day.');

    var api = modalApi();
    if (api) api.closeAll();

    form.reset();
    fields.forEach(function (field) {
      field.removeAttribute('aria-invalid');
    });
    if (submit) submit.disabled = false;
  });

  /* --------------------------------------------------- faq + city clocks */

  Array.prototype.forEach.call(document.querySelectorAll('[data-faq]'), function (group) {
    var items = Array.prototype.slice.call(group.querySelectorAll('details'));

    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  });

  var clocks = Array.prototype.slice.call(document.querySelectorAll('[data-clock]'));

  if (clocks.length) {
    var tick = function () {
      var now = new Date();
      clocks.forEach(function (el) {
        try {
          el.textContent = new Intl.DateTimeFormat('en-GB', {
            timeZone: el.dataset.clock,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }).format(now);
        } catch (error) {
          el.textContent = '';
        }
      });
    };

    tick();
    window.setInterval(tick, 15000);
  }

  /* -------------------------------------------------- newsletter forms */

  Array.prototype.forEach.call(document.querySelectorAll('[data-subscribe]'), function (form) {
    var input = form.querySelector('input[type="email"]');
    var error = form.querySelector('[data-subscribe-error]');
    var button = form.querySelector('button[type="submit"]');
    if (!input) return;

    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function fail(message) {
      input.setAttribute('aria-invalid', 'true');
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }
      input.focus();
    }

    input.addEventListener('input', function () {
      input.removeAttribute('aria-invalid');
      if (error) error.hidden = true;
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = input.value.trim();

      if (!value) return fail('Add an email so we know where to send it.');
      if (!pattern.test(value)) return fail('That address does not look complete.');

      if (button) {
        button.disabled = true;
        button.dataset.label = button.textContent;
        button.textContent = 'Adding…';
      }

      window.setTimeout(function () {
        if (error) error.hidden = true;
        form.reset();
        if (button) {
          button.disabled = false;
          button.textContent = button.dataset.label || 'Subscribe';
        }
        toast('success', 'You are on the list', 'One note a month, written by the people building it.');
      }, 500);
    });
  });

  /* --------------------------------------------------------------- print */

  /* A case study, a price sheet or a legal notice still leaves this site as a
     PDF or a sheet of A4. Rather than a second template per page, one hook
     builds the letterhead from what the page already knows: its title, its URL,
     the locale and the date. Paired with css/print.css and JquanUI's opt-in
     print preset, which owns the page box and the .no-print contract. */

  function pad2(value) {
    return (value < 10 ? '0' : '') + value;
  }

  function printMeta() {
    var today = new Date();
    var stamp = today.getFullYear() + '-' + pad2(today.getMonth() + 1) + '-' + pad2(today.getDate());
    var locale = document.documentElement.lang || 'en';
    var path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
    return {
      url: location.host + path,
      stamp: stamp,
      locale: locale
    };
  }

  function fillPrintHead() {
    var main = document.querySelector('main');
    if (!main) return;

    main.classList.add('print-a4', 'print-document', 'print-links');

    var meta = printMeta();
    var head = main.querySelector('.print-head');
    if (!head) {
      head = document.createElement('div');
      head.className = 'print-head';
      head.setAttribute('aria-hidden', 'true');

      var top = document.createElement('div');
      top.className = 'print-head__top';

      var brand = document.createElement('span');
      brand.className = 'print-head__brand';
      brand.textContent = 'Pitch Deck Studio';

      var note = document.createElement('span');
      note.className = 'print-head__meta';
      note.textContent = meta.url + '  ·  ' + meta.stamp + '  ·  ' + meta.locale;

      var title = document.createElement('p');
      title.className = 'print-head__title';
      title.textContent = (document.title || '').replace(/\s+—\s+Pitch Deck Studio\s*$/, '');

      top.appendChild(brand);
      top.appendChild(note);
      head.appendChild(top);
      head.appendChild(title);
      main.insertBefore(head, main.firstChild);
    }

    if (!main.querySelector('.print-foot')) {
      var foot = document.createElement('div');
      foot.className = 'print-foot';
      foot.setAttribute('aria-hidden', 'true');
      foot.textContent = EMAIL + '  ·  pitchdeck.studio  ·  ' + meta.stamp;
      main.appendChild(foot);
    }
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest ? event.target.closest('[data-print-page]') : null;
    if (!trigger) return;
    fillPrintHead();
    window.print();
  });

  /* Covers Ctrl+P and the browser menu, not just the button. */
  window.addEventListener('beforeprint', fillPrintHead);

  /* -------------------------------------------------- JquanUI components */

  var componentCache = {};

  function loadComponent(name) {
    if (componentCache[name]) return componentCache[name];
    if (!window.JquanUI || typeof window.JquanUI.import !== 'function') return Promise.resolve();

    componentCache[name] = Promise.resolve(window.JquanUI.import(name)).catch(function (error) {
      console.warn('[site] component "' + name + '" failed to load', error);
    });

    return componentCache[name];
  }

  function loadComponents(names) {
    return names.reduce(function (chain, name) {
      return chain.then(function () {
        return loadComponent(name);
      });
    }, Promise.resolve());
  }

  var declared = (document.body.dataset.components || '').split(/[\s,]+/).filter(Boolean);
  if (declared.length) loadComponents(declared);

  window.PDSite = {
    email: EMAIL,
    toast: toast,
    copyEmail: copyEmail,
    openContact: openContact,
    modalApi: modalApi,
    loadComponent: loadComponent,
    loadComponents: loadComponents
  };
})();
