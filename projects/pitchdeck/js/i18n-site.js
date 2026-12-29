/**
 * Site localisation — JquanUI i18n component (4.75+) as the store, a text-node
 * walker as the renderer.
 *
 * Why keys are the English source text:
 *   the English copy stays the single source of truth inside the markup, so the
 *   English build never needs a second dictionary, and a missing key simply
 *   leaves the English in place instead of printing a token like `hero.title`.
 *
 * The i18n component owns locale state, detection, persistence, `<html lang>`
 * syncing and the `[data-i18n-switcher]` buttons; this file only reads
 * `t()` and writes text nodes.
 */
(function () {
  var DEFAULT_LOCALE = 'zh-CN';
  var FALLBACK_LOCALE = 'en';
  var STORAGE_KEY = 'pd-locale';
  var DICT_URL = 'i18n/zh-CN.json';
  var SKIP_SELECTOR = 'script,style,noscript,svg,canvas,code,pre,textarea,select,option,[data-i18n-skip]';

  var dict = null;
  var engine = null;
  var originals = new WeakMap();
  var attrOriginals = new WeakMap();
  var written = new WeakMap();
  var applied = false;
  var pageTitle = document.title;

  function normalize(text) {
    return String(text).replace(/\s+/g, ' ').trim();
  }

  function translatable(node) {
    if (!node || node.nodeType !== 3) return false;
    if (!/\S/.test(node.data)) return false;
    var parent = node.parentElement;
    if (!parent) return false;
    if (parent.closest(SKIP_SELECTOR)) return false;
    if (parent.isContentEditable) return false;
    return true;
  }

  /* Scoped walk: body at runtime, any element when collecting strings. */
  function walkText(root, visit) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        return translatable(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var node;
    while ((node = walker.nextNode())) visit(node);
  }


  function applyAttrs() {
    if (!dict) return;
    var localized = engine.getLocale() === DEFAULT_LOCALE;
    var names = ['placeholder', 'title', 'alt', 'aria-label'];

    Array.prototype.forEach.call(document.querySelectorAll('[placeholder],[title],[alt],[aria-label]'), function (el) {
      var store = attrOriginals.get(el);
      names.forEach(function (name) {
        var original = (store && store[name]) || el.getAttribute(name);
        if (!original) return;
        var key = '@' + name + ':' + normalize(original);
        if (dict[key] == null) return;
        if (!store) {
          store = {};
          attrOriginals.set(el, store);
        }
        if (!store[name]) store[name] = original;
        var next = localized ? engine.t(key) : store[name];
        if (el.getAttribute(name) !== next) el.setAttribute(name, next);
      });
    });

    var titleKey = '@title:' + normalize(pageTitle);
    if (dict[titleKey] != null) {
      document.title = localized ? engine.t(titleKey) : pageTitle;
    }
  }

  function applyText(root) {
    var localized = engine.getLocale() === DEFAULT_LOCALE;
    walkText(root, function (node) {
      /* The key is always the English source, so a second pass after switching
         must read the remembered original instead of the translation. */
      var source = originals.has(node) ? originals.get(node) : node.data;
      var key = normalize(source);
      if (dict[key] == null) return;
      if (!originals.has(node)) originals.set(node, source);

      var next = source;
      if (localized) {
        next = /^\s*/.exec(source)[0] + engine.t(key) + /\s*$/.exec(source)[0];
      }
      if (node.data !== next) {
        node.data = next;
        written.set(node, true);
      }
    });
  }

  function applyAll() {
    if (!engine || !dict) return;
    applyText(document.body);
    applyAttrs();
    applied = true;
  }

  /* Tooling entry: every string the runtime would look up, in document order. */
  function strings() {
    var seen = Object.create(null);
    var out = [];
    walkText(document.body, function (node) {
      var key = normalize(node.data);
      if (seen[key]) return;
      seen[key] = 1;
      out.push(key);
    });
    var nodes = document.querySelectorAll('[placeholder],[title],[alt],[aria-label]');
    Array.prototype.forEach.call(nodes, function (el) {
      ['placeholder', 'title', 'alt', 'aria-label'].forEach(function (name) {
        var value = el.getAttribute(name);
        if (!value) return;
        var key = '@' + name + ':' + normalize(value);
        if (seen[key]) return;
        seen[key] = 1;
        out.push(key);
      });
    });
    var titleKey = '@title:' + normalize(document.title);
    if (!seen[titleKey]) out.push(titleKey);
    return out;
  }

  function release() {
    document.documentElement.classList.remove('pd-i18n-boot');
    document.documentElement.classList.add('pd-i18n-ready');
  }

  function fail(reason) {
    document.documentElement.setAttribute('data-i18n-failed', reason || '1');
    release();
    if (window.console) console.warn('[i18n]', reason);
  }

  function loadDict() {
    return fetch(DICT_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('dictionary ' + res.status);
        return res.json();
      });
  }

  function start() {
    if (!window.PDSite || typeof window.PDSite.loadComponent !== 'function') {
      return fail('site.js missing');
    }

    Promise.all([window.PDSite.loadComponent('localStorage'), window.PDSite.loadComponent('i18n'), loadDict()])
      .then(function (result) {
        var api = result[1] || (window.JquanUI && window.JquanUI.i18n);
        dict = result[2];
        if (!api) throw new Error('i18n component unavailable');

        api.config({
          locale: DEFAULT_LOCALE,
          fallbackLocale: FALLBACK_LOCALE,
          availableLocales: ['zh-CN', 'en'],
          defaultNamespace: 'site',
          detectOrder: ['url', 'storage', 'default'],
          urlParamKey: 'lang',
          storageKey: STORAGE_KEY,
          persist: true,
          syncDocument: true,
          syncUrl: false,
          autoObserve: false,
          missingKey: 'key',
          escapeInterpolation: false
        });

        api.registerLocale(DEFAULT_LOCALE, dict);

        api.on('change', function () {
          applyAll();
          document.dispatchEvent(new CustomEvent('pd:localechange', { detail: { locale: api.getLocale() } }));
        });

        return api.init().then(function (instance) {
          engine = instance;
          applyAll();
          release();
          document.dispatchEvent(new CustomEvent('pd:localechange', { detail: { locale: api.getLocale() } }));
        });
      })
      .catch(function (error) {
        fail(error && error.message ? error.message : String(error));
      });
  }

  window.PDSiteI18n = {
    strings: strings,
    apply: applyAll,
    dict: function () { return dict; },
    locale: function () { return engine ? engine.getLocale() : null; },
    isApplied: function () { return applied; }
  };

  /* Runtime strings (toasts, form errors) read through the same store. */
  window.PDSiteT = function (key, params) {
    if (engine && dict && dict[key] != null) return engine.t(key);
    return key;
  };

  start();
})();
