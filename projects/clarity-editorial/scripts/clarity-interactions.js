(function () {
  'use strict';

  var CONTENT = window.CE_CONTENT || { articles: [], authors: [], media: [] };
  var CE = window.CE || {};

  var OVERRIDE_KEY = 'clarity:article-overrides';
  var FOLLOW_KEY = 'clarity:follows';

  function ready(callback) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', callback, { once: true });
    else callback();
  }

  function qs(selector, root) { return (root || document).querySelector(selector); }
  function qsa(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function t(key, vars) { return CE.t ? CE.t(key, vars) : key; }
  function locale() { return CE.readLocale ? CE.readLocale() : 'en-US'; }
  function asset(file) { return CE.asset ? CE.asset(file) : '../assets/articles/' + file; }
  function mediaTitle(file) {
    var hit = (CONTENT.media || []).filter(function (item) { return item.file === file; })[0];
    return hit ? hit.title : file;
  }
  function mediaSrc(item) { return item && item.absolute ? item.file : asset(item.file); }
  function page(name) { return CE.page ? CE.page(name) : name; }
  function formatDate(iso) { return CE.formatDate ? CE.formatDate(iso) : iso; }
  function readParam(name) { return new URLSearchParams(window.location.search).get(name); }

  function toast(content, type) {
    if (!content) return;
    var components = window.JquanUIComponents;
    if (components && components.msgApi) {
      var api = components.msgApi;
      if (type === 'error' && api.error) api.error({ content: content });
      else if (api.success) api.success({ content: content });
      else api.show({ content: content, type: type || 'success' });
    }
  }

  function readOverrides() {
    try { return JSON.parse(window.localStorage.getItem(OVERRIDE_KEY) || '{}'); }
    catch (error) { return {}; }
  }

  function writeOverrides(map) {
    try { window.localStorage.setItem(OVERRIDE_KEY, JSON.stringify(map)); } catch (error) {}
  }

  function saveOverride(id, patch) {
    var map = readOverrides();
    map[id] = Object.assign({}, map[id] || {}, patch, { id: id, updatedAt: new Date().toISOString() });
    writeOverrides(map);
    return map[id];
  }

  function allArticles() {
    var base = CONTENT.articles || [];
    var map = readOverrides();
    var list = base.map(function (article) {
      return map[article.id] ? Object.assign({}, article, map[article.id]) : article;
    });
    Object.keys(map).forEach(function (id) {
      var exists = base.some(function (article) { return article.id === id; });
      if (exists) return;
      var patch = map[id];
      list.unshift(Object.assign({
        id: id,
        title: 'Untitled draft',
        authorId: 'ada-allison',
        date: new Date().toISOString().slice(0, 10),
        bucket: 3,
        image: '1497366754035-f200968a6e72.jpg',
        tags: ['draft'],
        read: 1,
        status: 'Draft',
        excerpt: '',
        body: ['']
      }, patch));
    });
    return list;
  }

  function findArticle(id) {
    var list = allArticles();
    for (var i = 0; i < list.length; i += 1) if (list[i].id === id) return list[i];
    return null;
  }

  function authorName(id) {
    var author = CE.authorById ? CE.authorById(id) : null;
    return author ? author.name : 'Clarity Editorial';
  }

  function authorOf(id) {
    var author = CE.authorById ? CE.authorById(id) : null;
    return author || CONTENT.authors[0];
  }

  function articleUrl(id) { return page('article-detail.html') + '?id=' + encodeURIComponent(id); }
  function authorUrl(id) { return page('author-detail.html') + '?author=' + encodeURIComponent(id); }
  function editorUrl(id) { return page('article-editor.html') + (id ? '?id=' + encodeURIComponent(id) : ''); }

  function articleCard(article) {
    return '<div class="group text-center" data-ce-card>' +
      '<a class="block focus-visible:outline-none" href="' + articleUrl(article.id) + '" aria-label="' + esc(article.title) + '">' +
        '<span class="ce-photo aspect-square"><img loading="lazy" decoding="async" class="ce-photo-img" src="' + asset(article.image) + '" alt="' + esc(article.title) + '"></span>' +
        '<strong class="mt-4 block text-base font-normal leading-6 text-ink">' + esc(article.title) + '</strong>' +
      '</a>' +
      '<a class="ce-link mt-2 block text-sm" href="' + authorUrl(article.authorId) + '">' + esc(authorName(article.authorId)) + '</a>' +
      '<span class="ce-meta mt-1 block text-[13px]">' + esc(formatDate(article.date)) + '</span>' +
    '</div>';
  }

  function smallArticleCard(article) {
    return '<a class="group block border border-line bg-white" href="' + articleUrl(article.id) + '">' +
      '<span class="ce-photo ce-aspect-4-3"><img loading="lazy" decoding="async" class="ce-photo-img" src="' + asset(article.image) + '" alt="' + esc(article.title) + '"></span>' +
      '<span class="block p-4"><strong class="block text-base font-normal leading-6 text-ink">' + esc(article.title) + '</strong>' +
      '<span class="ce-meta mt-2 block text-[13px]">' + esc(authorName(article.authorId)) + ' · ' + esc(formatDate(article.date)) + '</span></span>' +
    '</a>';
  }

  function syncPager(element, total, pageNumber, pageSize, onPageChange) {
    if (!element) return;
    var api = window.JquanUIComponents && window.JquanUIComponents.paginationApi;
    if (!api) {
      element.hidden = true;
      return;
    }
    var options = {
      total: total,
      page: pageNumber,
      pageSize: pageSize,
      showTotal: false,
      showSizer: false,
      showJumper: false,
      onChange: function (payload) {
        if (!payload || payload.reason === 'clarity') return;
        if (typeof onPageChange === 'function') onPageChange(payload.page);
      }
    };
    var handle = api.get(element);
    if (handle) handle.update(options, 'clarity');
    else api.mount(element, options);
    element.hidden = total <= pageSize;
  }

  function initTabPanels() {
    qsa('[jq-tabs]').forEach(function (root) {
      var api = window.JquanUIComponents && window.JquanUIComponents.tabsApi;
      if (api && typeof api.getHandle === 'function' && !api.getHandle(root)) {
        try { api.mount(root); } catch (error) { /* headless fallback below still hides panels */ }
      }
      var panels = qsa('[jq-tab-panel]', root);
      if (!panels.length) return;
      var tabs = qsa('[jq-tab]', root);
      var activeIndex = tabs.findIndex(function (tab) { return tab.classList.contains('ce-tab-active'); });
      if (activeIndex < 0) activeIndex = 0;
      function paintTabs(index) {
        tabs.forEach(function (tab, tabIndex) {
          tab.classList.toggle('ce-tab-active', tabIndex === index);
        });
      }
      paintTabs(activeIndex);
      var active = panels.filter(function (panel) { return !panel.hidden; })[0] || panels[activeIndex] || panels[0];
      panels.forEach(function (panel) {
        panel.style.display = panel === active ? '' : 'none';
      });
      root.addEventListener('jquan:tabs:change', function (event) {
        var current = event.detail && event.detail.panel;
        var index = event.detail && typeof event.detail.index === 'number' ? event.detail.index : activeIndex;
        if (!current) return;
        activeIndex = index;
        paintTabs(index);
        panels.forEach(function (panel) {
          panel.style.display = panel === current ? '' : 'none';
        });
      });
    });
  }

  function initFlyouts() {
    qsa('[data-ce-menu]').forEach(function (group) {
      var trigger = group.querySelector('[data-ce-menu-trigger]');
      var menu = group.querySelector('[data-ce-menu-panel]');
      if (!trigger || !menu) return;
      var closeTimer = null;
      var setOpen = function (open) {
        window.clearTimeout(closeTimer);
        menu.setAttribute('data-state', open ? 'open' : 'closed');
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      var scheduleClose = function () {
        window.clearTimeout(closeTimer);
        closeTimer = window.setTimeout(function () { setOpen(false); }, 140);
      };
      trigger.addEventListener('mouseenter', function () { setOpen(true); });
      trigger.addEventListener('focus', function () { setOpen(true); });
      trigger.addEventListener('click', function (event) {
        if (window.matchMedia('(max-width: 767px)').matches) {
          event.preventDefault();
          setOpen(menu.getAttribute('data-state') !== 'open');
        }
      });
      group.addEventListener('mouseenter', function () { window.clearTimeout(closeTimer); });
      group.addEventListener('mouseleave', scheduleClose);
      menu.addEventListener('focusout', function (event) {
        if (!group.contains(event.relatedTarget)) scheduleClose();
      });
    });
  }

  function initSearch() {
    var search = qs('[data-ce-search]');
    if (!search) return;
    search.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      var value = search.value.trim();
      window.location.href = page('search.html') + (value ? '?q=' + encodeURIComponent(value) : '');
    });
  }

  function initFeedback() {
    qsa('[data-ce-feedback]').forEach(function (button) {
      if (button.getAttribute('data-ce-feedback-bound')) return;
      button.setAttribute('data-ce-feedback-bound', '1');
      button.addEventListener('click', function () {
        var label = button.getAttribute('data-ce-feedback') || 'Saved';
        toast(label, 'success');
      });
    });
  }

  function makePopover(trigger, options) {
    if (!trigger || !window.JquanUIComponents || !JquanUIComponents.popoverApi) return null;
    var root = document.createElement('div');
    root.setAttribute('jq-popover', '');
    root.setAttribute('data-popover-pos', options.position || 'bottom');
    root.setAttribute('data-popover-offset', '12');
    root.setAttribute('data-popover-autofocus', 'false');
    root.setAttribute('data-popover-trigger', 'click');
    root.setAttribute('data-popover-align', options.align || 'center');
    root.className = 'relative inline-flex';
    trigger.setAttribute('jq-popover-trigger', '');
    trigger.parentNode.insertBefore(root, trigger);
    root.appendChild(trigger);

    var panel = document.createElement('div');
    panel.setAttribute('jq-popover-panel', '');
    panel.setAttribute('aria-label', options.label || 'Menu');
    panel.className = 'ce-popover-panel' + (options.scroll ? ' ce-popover-panel-scroll' : '');
    panel.innerHTML = (options.title ? '<p class="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-faint">' + esc(options.title) + '</p>' : '') + options.items.map(function (item) {
      if (item.type === 'divider') return '<div class="my-1 border-t border-line"></div>';
      return '<a class="flex items-center justify-between gap-4 px-3 py-2.5 text-muted transition-colors hover:bg-primary/5 hover:text-primary" href="' + item.href + '" role="menuitem"><span class="flex items-center gap-3"><i class="ph ' + item.icon + '"></i>' + esc(item.label) + '</span>' + (item.meta ? '<span class="text-xs text-faint">' + esc(item.meta) + '</span>' : '') + '</a>';
    }).join('');
    root.appendChild(panel);

    var handle = JquanUIComponents.popoverApi.mount(root, { autoFocus: false });
    if (!handle) return null;
    var closeTimer = null;
    var clearClose = function () { window.clearTimeout(closeTimer); };
    var openMenu = function () { clearClose(); handle.open(); };
    var scheduleClose = function () {
      clearClose();
      closeTimer = window.setTimeout(function () { handle.close(); }, 420);
    };
    var alignPanel = function () {
      if (options.position !== 'right' || options.align !== 'end') return;
      var triggerRect = trigger.getBoundingClientRect();
      var panelRect = panel.getBoundingClientRect();
      var panelHeight = panel.offsetHeight || panelRect.height;
      var panelWidth = panel.offsetWidth || panelRect.width;
      var padding = 8;
      var top = Math.max(padding, Math.min(triggerRect.bottom - panelHeight, window.innerHeight - panelHeight - padding));
      var left = Math.max(padding, Math.min(triggerRect.right + (options.offset || 12), window.innerWidth - panelWidth - padding));
      panel.style.top = Math.round(top) + 'px';
      panel.style.left = Math.round(left) + 'px';
      panel.style.transformOrigin = 'left bottom';
      var arrow = panel.querySelector('[data-popover-arrow]');
      if (arrow) {
        var triggerCenter = triggerRect.top + triggerRect.height / 2;
        arrow.style.top = Math.max(8, Math.min(panelHeight - 8, triggerCenter - top)) + 'px';
        arrow.style.marginTop = '-5px';
      }
    };
    var alignAfterOpen = function () { window.requestAnimationFrame(alignPanel); };
    trigger.addEventListener('mouseenter', openMenu);
    trigger.addEventListener('focus', openMenu);
    panel.addEventListener('mouseenter', clearClose);
    panel.addEventListener('mouseleave', scheduleClose);
    root.addEventListener('mouseleave', scheduleClose);
    root.addEventListener('jquan:popover:open', alignAfterOpen);
    window.addEventListener('resize', function () { window.requestAnimationFrame(alignPanel); });
    window.addEventListener('scroll', function () { window.requestAnimationFrame(alignPanel); }, true);
    trigger.addEventListener('click', function (event) {
      if (trigger.tagName === 'A' && trigger.getAttribute('href')) event.preventDefault();
      event.stopImmediatePropagation();
      if (!handle.state()) handle.open();
    }, true);
    return handle;
  }

  function initHeaderMenus() {
    makePopover(qs('.ce-account'), {
      label: 'Account menu',
      title: 'Danny Figueros',
      position: 'bottom',
      items: [
        { href: page('profile.html'), icon: 'ph-user', label: 'Profile settings' },
        { href: page('media-library.html'), icon: 'ph-image-square', label: 'My assets' },
        { href: page('articles.html'), icon: 'ph-clock-counter-clockwise', label: 'Recent drafts', meta: '12' },
        { type: 'divider' },
        { href: page('login.html'), icon: 'ph-sign-out', label: 'Sign out' }
      ]
    });
    makePopover(qs('.ce-create'), {
      label: 'Create menu',
      title: 'Create',
      position: 'bottom',
      items: [
        { href: page('article-editor.html'), icon: 'ph-file-plus', label: 'New article' },
        { href: page('media-library.html'), icon: 'ph-upload-simple', label: 'Upload asset' },
        { href: page('authors.html'), icon: 'ph-user-plus', label: 'Invite author' }
      ]
    });
    makePopover(qs('[data-ce-workspace-menu]'), {
      label: 'Workspace menu',
      title: 'Workspace',
      position: 'right',
      align: 'end',
      scroll: true,
      items: [
        { href: page('articles.html'), icon: 'ph-images', label: 'Articles gallery' },
        { href: page('blog.html'), icon: 'ph-newspaper', label: 'Blog layout' },
        { href: page('article-editor.html'), icon: 'ph-pencil-simple', label: 'New article' },
        { href: page('media-library.html'), icon: 'ph-aperture', label: 'Media library' },
        { href: page('authors.html'), icon: 'ph-user-focus', label: 'Authors' },
        { href: page('calendar.html'), icon: 'ph-calendar-blank', label: 'Calendar' },
        { href: page('profile.html'), icon: 'ph-sliders-horizontal', label: 'Settings' }
      ]
    });
  }

  function initArticles() {
    var root = qs('#article-ranges');
    if (!root) return null;
    var state = { range: 6, page: 1, size: 12 };
    var count = qs('[data-ce-article-count]');
    var pager = qs('#article-pagination');
    var grids = qsa('[data-ce-article-grid]');

    function render() {
      var list = allArticles().filter(function (article) { return Number(article.bucket) <= state.range; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      var total = list.length;
      var pages = Math.max(1, Math.ceil(total / state.size));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * state.size;
      var slice = list.slice(start, start + state.size);
      grids.forEach(function (grid) {
        var range = parseInt(grid.getAttribute('data-range'), 10);
        grid.innerHTML = range === state.range ? slice.map(articleCard).join('') : '';
      });
      if (count) {
        count.textContent = t('showing', {
          from: total ? start + 1 : 0,
          to: Math.min(start + state.size, total),
          total: total,
          unit: t('articlesUnit')
        });
      }
      syncPager(pager, total, state.page, state.size, function (next) {
        state.page = next;
        render();
      });
    }

    root.addEventListener('jquan:tabs:change', function (event) {
      var panel = event.detail && event.detail.panel;
      var match = panel && panel.id && panel.id.match(/range-(\d+)/);
      if (!match) return;
      state.range = parseInt(match[1], 10);
      state.page = 1;
      render();
    });

    render();
    return { refresh: render };
  }

  function initBlog() {
    var featuredHost = qs('[data-ce-blog-featured]');
    var grid = qs('[data-ce-blog-grid]');
    var related = qs('[data-ce-blog-related]');
    if (!featuredHost || !grid || !related) return null;

    function render() {
      var list = allArticles();
      var featured = findArticle('startup-funding') || list[0];
      var cards = ['first-article', 'how-process', 'marketing-world'].map(findArticle).filter(Boolean);
      var rows = ['home-theater', 'quiet-desk', 'six-grams'].map(findArticle).filter(Boolean);

      featuredHost.innerHTML = '<a href="' + articleUrl(featured.id) + '" class="group relative block min-h-[320px] overflow-hidden bg-primary text-white lg:min-h-[360px]">' +
        '<img class="absolute inset-0 h-full w-full object-cover" src="' + asset(featured.image) + '" alt="' + esc(featured.alt || featured.title) + '">' +
        '<span class="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,163,230,0.72),rgba(74,155,255,0.35))]"></span>' +
        '<span class="relative z-10 block p-6 text-sm uppercase tracking-[0.12em]">' + esc(formatDate(featured.date)) + '</span>' +
        '<span class="relative z-10 mt-28 block px-6 text-4xl font-light leading-tight">' + esc(featured.title) + '</span>' +
        '<span class="relative z-10 mt-8 block px-6 text-sm">' + esc(t('readMore')) + '</span>' +
      '</a>';

      grid.innerHTML = cards.map(function (article) {
        return '<article class="group">' +
          '<a href="' + articleUrl(article.id) + '" class="ce-photo ce-aspect-4-3"><img class="ce-photo-img" loading="lazy" decoding="async" src="' + asset(article.image) + '" alt="' + esc(article.title) + '"></a>' +
          '<h2 class="mt-5 text-2xl font-normal leading-tight text-ink"><a href="' + articleUrl(article.id) + '">' + esc(article.title) + '</a></h2>' +
          '<p class="ce-kicker mt-5">' + esc(formatDate(article.date)) + '</p>' +
          '<p class="mt-4 leading-7 text-muted">' + esc(article.excerpt) + '</p>' +
          '<a class="ce-link mt-2 inline-block" href="' + articleUrl(article.id) + '">' + esc(t('readMore')) + '</a>' +
        '</article>';
      }).join('');

      related.innerHTML = rows.map(function (article) {
        return '<article class="mt-6 grid gap-6 md:grid-cols-[170px_1fr_auto]">' +
          '<a href="' + articleUrl(article.id) + '" class="ce-photo ce-aspect-4-3"><img class="ce-photo-img" loading="lazy" decoding="async" src="' + asset(article.image) + '" alt="' + esc(article.title) + '"></a>' +
          '<div><h3 class="text-2xl font-normal text-ink"><a href="' + articleUrl(article.id) + '">' + esc(article.title) + '</a></h3>' +
          '<p class="mt-4 leading-7 text-muted">' + esc(article.excerpt) + '</p>' +
          '<a class="ce-link mt-3 inline-block" href="' + articleUrl(article.id) + '">' + esc(t('readMore')) + '</a></div>' +
          '<time class="text-sm uppercase tracking-[0.08em] text-muted">' + esc(formatDate(article.date)) + '</time>' +
        '</article>';
      }).join('');
    }

    render();
    return { refresh: render };
  }

  function initArticleDetail() {
    var host = qs('[data-ce-article]');
    if (!host) return null;
    var id = readParam('id') || 'startup-funding';
    var article = findArticle(id) || allArticles()[0];
    var comments = {};
    var statusOptions = ['Draft', 'In review', 'Ready', 'Published'];

    function statusLabel(value) {
      var map = { Draft: 'Draft', 'In review': 'In review', Ready: 'Ready', Published: 'Published' };
      return map[value] || value;
    }

    function relatedArticles() {
      var list = allArticles().filter(function (item) { return item.id !== article.id; });
      var scored = list.map(function (item) {
        var shared = item.tags.filter(function (tag) { return article.tags.indexOf(tag) !== -1; }).length;
        var sameAuthor = item.authorId === article.authorId ? 1 : 0;
        return { item: item, score: shared * 2 + sameAuthor };
      }).sort(function (a, b) { return b.score - a.score; });
      return scored.slice(0, 3).map(function (entry) { return entry.item; });
    }

    function renderComments() {
      var list = comments[article.id] || [
        { name: 'Danny Figueros', text: locale() === 'zh-CN' ? '标题通过，封面建议再留一点天空。' : 'Headline approved. Leave a little more sky in the cover crop.', time: locale() === 'zh-CN' ? '2 小时前' : '2 hours ago' },
        { name: 'Ada Allison', text: locale() === 'zh-CN' ? '第二段可以再短一点，读起来会更利落。' : 'The second section can be shorter; it reads better with less setup.', time: locale() === 'zh-CN' ? '昨天' : 'Yesterday' }
      ];
      var node = qs('[data-ce-comments]', host);
      if (!node) return;
      node.innerHTML = list.map(function (comment) {
        var initials = comment.name.split(' ').map(function (part) { return part.charAt(0); }).join('').slice(0, 2);
        return '<div class="border border-line bg-surface-soft p-4"><div class="flex items-center gap-3"><span class="ce-avatar">' + esc(initials) + '</span><div><p class="text-sm text-ink">' + esc(comment.name) + '</p><p class="text-xs text-faint">' + esc(comment.time) + '</p></div></div><p class="mt-3 text-sm leading-7 text-muted">' + esc(comment.text) + '</p></div>';
      }).join('');
    }

    function render() {
      var date = formatDate(article.date);
      var author = authorOf(article.authorId);
      var related = relatedArticles();
      var tagHtml = article.tags.map(function (tag) {
        return '<span class="border border-line bg-white px-2.5 py-1 text-sm text-muted">' + esc(tag) + '</span>';
      }).join('');
      var statusHtml = statusOptions.map(function (option) {
        return '<option value="' + option + '"' + (article.status === option ? ' selected' : '') + '>' + option + '</option>';
      }).join('');
      var revisionRows = [
        { label: locale() === 'zh-CN' ? '当前版本' : 'Current version', meta: date },
        { label: locale() === 'zh-CN' ? '编辑复核' : 'Editorial review', meta: locale() === 'zh-CN' ? '3 天前' : '3 days ago' },
        { label: locale() === 'zh-CN' ? '初稿' : 'First draft', meta: locale() === 'zh-CN' ? '2 周前' : '2 weeks ago' }
      ].map(function (row) {
        return '<div class="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span class="text-sm text-ink">' + esc(row.label) + '</span><span class="text-xs text-faint">' + esc(row.meta) + '</span></div>';
      }).join('');

      host.innerHTML = '<a class="ce-link mb-6 inline-flex items-center gap-2" href="' + page('blog.html') + '"><i class="ph ph-arrow-left"></i>' + esc(t('backToBlog')) + '</a>' +
        '<div class="ce-panel-padded">' +
          '<div class="flex flex-wrap items-start justify-between gap-4">' +
            '<div><p class="ce-kicker">' + esc(date) + ' / ' + esc(article.tags[0] || 'Editorial') + '</p>' +
            '<h1 class="mt-4 max-w-3xl text-5xl font-light leading-tight text-ink">' + esc(article.title) + '</h1>' +
            '<div class="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted">' +
              '<a href="' + authorUrl(article.authorId) + '" class="flex items-center gap-3 ce-link"><span class="ce-avatar"><img class="h-full w-full object-cover" src="' + asset(author.portrait) + '" alt="' + esc(author.name) + '"></span>' + esc(author.name) + '</a>' +
              '<span>' + esc(t('readTime', { n: article.read })) + '</span>' +
              '<span data-ce-status-label>' + esc(statusLabel(article.status)) + '</span>' +
            '</div></div>' +
            '<div class="flex flex-wrap gap-2">' +
              '<a class="ce-button-soft" href="' + editorUrl(article.id) + '"><i class="ph ph-pencil-simple"></i>' + esc(t('editArticle')) + '</a>' +
              '<button type="button" class="ce-button-soft" data-ce-duplicate><i class="ph ph-copy"></i>' + esc(t('duplicate')) + '</button>' +
              '<button type="button" class="ce-button-soft" data-ce-copy-link><i class="ph ph-link"></i>' + (locale() === 'zh-CN' ? '复制链接' : 'Copy link') + '</button>' +
            '</div>' +
          '</div>' +
          '<figure class="mt-8"><img class="ce-aspect-16-7 w-full object-cover" src="' + asset(article.image) + '" alt="' + esc(article.alt || article.title) + '"><figcaption class="mt-3 text-sm text-muted">' + esc(article.excerpt) + '</figcaption></figure>' +
          '<div class="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">' +
            '<div class="space-y-6 text-lg leading-9 text-muted">' +
              '<p class="text-2xl leading-10 text-ink">' + esc(article.excerpt) + '</p>' +
              '<h2 class="pt-2 text-2xl font-normal text-ink">' + (locale() === 'zh-CN' ? '发生了什么' : 'What changed') + '</h2>' +
              article.body.slice(1).map(function (paragraph) { return '<p>' + esc(paragraph) + '</p>'; }).join('') +
              '<h2 class="pt-2 text-2xl font-normal text-ink">' + (locale() === 'zh-CN' ? '下一步' : 'What ships next') + '</h2>' +
              '<p>' + esc(locale() === 'zh-CN' ? '下一步是把这套版式接进真实的发布流程：状态、权限、图片授权和归档检索都已经在界面里预留了位置。' : 'Next we connect this layout to the real publishing flow: status, permissions, image rights, and archive search already have a place in the interface.') + '</p>' +
            '</div>' +
            '<aside class="space-y-4">' +
              '<div class="border border-line bg-surface-soft p-4"><p class="ce-kicker">' + esc(t('status')) + '</p>' +
                '<select class="ce-input mt-3" data-ce-status aria-label="' + esc(t('status')) + '">' + statusHtml + '</select>' +
                '<button type="button" class="ce-button mt-3 w-full" data-ce-save>' + esc(t('saveArticle')) + '</button></div>' +
              '<div class="border border-line bg-surface-soft p-4"><p class="ce-kicker">' + esc(t('tags')) + '</p><div class="mt-3 flex flex-wrap gap-2">' + tagHtml + '</div></div>' +
              '<div class="border border-line bg-surface-soft p-4"><p class="ce-kicker">' + esc(t('imageRights')) + '</p><p class="mt-2 text-sm leading-6 text-muted">' + esc(t('rightsNote')) + '</p></div>' +
              '<div class="border border-line bg-surface-soft p-4"><p class="ce-kicker">' + esc(t('revisions')) + '</p><div class="mt-2">' + revisionRows + '</div></div>' +
            '</aside>' +
          '</div>' +
          '<section class="mt-10 border-t border-line pt-8"><div class="flex flex-wrap items-center gap-5">' +
            '<span class="ce-avatar size-12"><img class="h-full w-full object-cover" src="' + asset(author.portrait) + '" alt="' + esc(author.name) + '"></span>' +
            '<div class="min-w-0 flex-1"><p class="ce-kicker">' + esc(t('authorCard')) + '</p><p class="mt-2 text-xl text-ink">' + esc(author.name) + ' · ' + esc(author.role) + '</p><p class="mt-2 max-w-2xl text-sm leading-7 text-muted">' + esc(author.bio) + '</p></div>' +
            '<a class="ce-button-soft" href="' + authorUrl(author.id) + '">' + esc(t('viewProfile')) + '</a>' +
          '</div></section>' +
          '<section class="mt-10 border-t border-line pt-8"><h2 class="text-2xl font-normal text-ink">' + esc(t('comments')) + '</h2>' +
            '<div class="mt-5 grid gap-3" data-ce-comments></div>' +
            '<form class="mt-5 grid gap-3" data-ce-comment-form>' +
              '<textarea class="ce-input min-h-24" name="comment" placeholder="' + esc(t('commentPlaceholder')) + '"></textarea>' +
              '<div><button type="submit" class="ce-button">' + esc(t('addComment')) + '</button></div>' +
            '</form>' +
          '</section>' +
          '<section class="mt-10 border-t border-line pt-8"><h2 class="text-2xl font-normal text-ink">' + esc(t('relatedPosts')) + '</h2><div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-ce-related></div></section>' +
        '</div>';

      qs('[data-ce-related]', host).innerHTML = related.map(smallArticleCard).join('');
      renderComments();

      var statusSelect = qs('[data-ce-status]', host);
      statusSelect.addEventListener('change', function () {
        article.status = statusSelect.value;
        saveOverride(article.id, { status: article.status });
        var label = qs('[data-ce-status-label]', host);
        if (label) label.textContent = statusLabel(article.status);
        toast(t('statusUpdated', { status: article.status }));
      });

      qs('[data-ce-save]', host).addEventListener('click', function () {
        saveOverride(article.id, { status: article.status, title: article.title, excerpt: article.excerpt, body: article.body, tags: article.tags, image: article.image });
        toast(t('saved'));
      });

      qs('[data-ce-duplicate]', host).addEventListener('click', function () {
        var copyId = 'copy-' + Date.now();
        saveOverride(copyId, Object.assign({}, article, { id: copyId, title: article.title + ' (copy)', status: 'Draft' }));
        toast(t('duplicateDone'));
        window.setTimeout(function () { window.location.href = editorUrl(copyId); }, 700);
      });

      qs('[data-ce-copy-link]', host).addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).then(function () {
            toast(locale() === 'zh-CN' ? '链接已复制' : 'Link copied');
          }).catch(function () {});
        }
      });

      qs('[data-ce-comment-form]', host).addEventListener('submit', function (event) {
        event.preventDefault();
        var field = event.target.elements.comment;
        var value = (field.value || '').trim();
        if (!value) { toast(t('commentEmpty'), 'error'); return; }
        var list = comments[article.id] || [];
        list.push({ name: 'Danny Figueros', text: value, time: locale() === 'zh-CN' ? '刚刚' : 'Just now' });
        comments[article.id] = list;
        field.value = '';
        renderComments();
        toast(t('commentAdded'));
      });
    }

    render();
    return { refresh: function () { article = findArticle(article.id) || article; render(); } };
  }

  function initEditor() {
    var form = qs('[data-ce-editor]');
    if (!form) return null;
    var id = readParam('id');
    var existing = id ? findArticle(id) : null;
    var cover = existing ? existing.image : '';
    var savedAt = null;
    var elements = form.elements;

    function field(name) { return form.querySelector('[name="' + name + '"]'); }
    function errorNode(name) { return form.querySelector('[data-error="' + name + '"]'); }
    function setError(name, message) {
      var node = errorNode(name);
      if (!node) return;
      if (message) { node.textContent = message; node.classList.remove('hidden'); }
      else { node.textContent = ''; node.classList.add('hidden'); }
    }
    function clearErrors() { ['title', 'body', 'cover', 'tags'].forEach(function (name) { setError(name, ''); }); }

    var authorSelect = field('author');
    if (authorSelect && authorSelect.options.length === 0) {
      CONTENT.authors.forEach(function (author) {
        var option = document.createElement('option');
        option.value = author.id;
        option.textContent = author.name;
        authorSelect.appendChild(option);
      });
    }
    if (authorSelect && !authorSelect.value) authorSelect.value = 'ada-allison';

    function slugify(value) {
      return String(value || '').toLowerCase().trim().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64);
    }

    function updateWordCount() {
      var text = field('body').value.trim();
      var count = text ? text.split(/\s+/).length : 0;
      var node = qs('[data-ce-word-count]');
      if (node) node.textContent = t('words', { n: count });
    }

    function updateCover() {
      var preview = qs('[data-ce-cover-preview]');
      if (!preview) return;
      preview.innerHTML = cover
        ? '<img class="ce-aspect-16-9 w-full object-cover" src="' + asset(cover) + '" alt="' + esc(t('cover')) + '"><span class="ce-meta mt-2 block">' + esc(mediaTitle(cover)) + '</span>'
        : '<div class="grid ce-aspect-16-9 place-items-center border border-dashed border-line bg-surface-soft text-sm text-muted">' + esc(t('coverRequired')) + '</div>';
    }

    function markDirty() {
      var badge = qs('[data-ce-dirty]');
      if (badge) { badge.textContent = t('unsaved'); badge.classList.remove('hidden'); }
    }

    function fillFrom(article) {
      if (!article) {
        var date = readParam('date');
        if (date) {
          field('status').value = 'Draft';
          qs('[data-ce-editor-date]').textContent = date;
        }
        updateCover();
        return;
      }
      field('title').value = article.title || '';
      field('slug').value = article.id || '';
      field('excerpt').value = article.excerpt || '';
      field('body').value = (article.body || []).join('\n\n');
      field('tags').value = (article.tags || []).join(', ');
      field('status').value = article.status || 'Draft';
      field('author').value = article.authorId;
      cover = article.image || '';
      qs('[data-ce-editor-heading]').textContent = t('editExisting');
      qs('[data-ce-editor-date]').textContent = formatDate(article.date);
      updateCover();
      updateWordCount();
    }

    function collect() {
      return {
        title: field('title').value.trim(),
        slug: field('slug').value.trim() || slugify(field('title').value),
        excerpt: field('excerpt').value.trim(),
        body: field('body').value.split(/\n{2,}/).map(function (paragraph) { return paragraph.trim(); }).filter(Boolean),
        tags: field('tags').value.split(',').map(function (tag) { return tag.trim(); }).filter(Boolean),
        status: field('status').value,
        authorId: field('author').value,
        image: cover,
        date: existing ? existing.date : new Date().toISOString().slice(0, 10),
        bucket: 3,
        read: Math.max(1, Math.ceil((field('body').value.trim().split(/\s+/).length || 0) / 180))
      };
    }

    function validate(mode) {
      clearErrors();
      var data = collect();
      var ok = true;
      if (!data.title) { setError('title', t('required')); ok = false; }
      else if (data.title.length < 5) { setError('title', t('titleShort')); ok = false; }
      if (mode === 'publish') {
        if (!data.body.length || data.body.join(' ').length < 80) { setError('body', t('bodyShort')); ok = false; }
        if (!cover) { setError('cover', t('coverRequired')); ok = false; }
        if (!data.tags.length) { setError('tags', t('required')); ok = false; }
      }
      return ok ? data : null;
    }

    function persist(mode) {
      var data = validate(mode);
      if (!data) { toast(locale() === 'zh-CN' ? '请先修正标出的字段' : 'Fix the highlighted fields first', 'error'); return; }
      var targetId = existing && existing.id ? existing.id : (id || 'draft-' + Date.now());
      saveOverride(targetId, Object.assign({}, data, { id: targetId, status: mode === 'publish' ? 'Published' : data.status }));
      savedAt = new Date();
      var savedNode = qs('[data-ce-saved-at]');
      if (savedNode) savedNode.textContent = t('lastSaved', { time: savedAt.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) });
      var badge = qs('[data-ce-dirty]');
      if (badge) badge.classList.add('hidden');
      if (mode === 'publish') {
        toast(t('publishDone'));
        window.setTimeout(function () { window.location.href = articleUrl(targetId); }, 900);
      } else {
        toast(t('draftSaved'));
      }
    }

    function openCover() {
      var modal = qs('[data-ce-cover-modal]');
      if (!modal) return;
      var grid = qs('[data-ce-cover-grid]', modal);
      grid.innerHTML = (CONTENT.media || []).map(function (item) {
        return '<button type="button" class="group block border border-line bg-white text-left transition-colors hover:border-primary" data-cover="' + esc(item.file) + '">' +
          '<span class="ce-photo aspect-[4/3]"><img class="ce-photo-img" src="' + asset(item.file) + '" alt="' + esc(item.title) + '"></span>' +
          '<span class="block p-2 text-xs text-muted">' + esc(item.title) + '</span></button>';
      }).join('');
      modal.hidden = false;
      modal.classList.remove('hidden');
      if (!grid.getAttribute('data-ce-cover-bound')) {
        grid.setAttribute('data-ce-cover-bound', '1');
        grid.addEventListener('click', function (event) {
          var button = event.target.closest('[data-cover]');
          if (!button) return;
          cover = button.getAttribute('data-cover');
          updateCover();
          modal.hidden = true;
          modal.classList.add('hidden');
          markDirty();
        });
      }
    }

    form.addEventListener('input', function (event) {
      markDirty();
      if (event.target.name === 'body') updateWordCount();
      if (event.target.name === 'title' && !field('slug').value) field('slug').value = slugify(event.target.value);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      persist('draft');
    });

    qs('[data-ce-publish]').addEventListener('click', function () { persist('publish'); });
    qs('[data-ce-open-cover]').addEventListener('click', openCover);
    qsa('[data-ce-close-modal]').forEach(function (button) {
      button.addEventListener('click', function () {
        var modal = button.closest('[data-ce-cover-modal],[data-ce-preview-modal]');
        if (modal) { modal.hidden = true; modal.classList.add('hidden'); }
      });
    });
    qs('[data-ce-preview]').addEventListener('click', function () {
      var data = collect();
      var modal = qs('[data-ce-preview-modal]');
      qs('[data-ce-preview-body]', modal).innerHTML =
        '<p class="ce-kicker">' + esc(data.tags.join(' / ') || 'Preview') + '</p>' +
        '<h1 class="mt-3 text-4xl font-light leading-tight text-ink">' + esc(data.title || 'Untitled') + '</h1>' +
        '<p class="mt-4 text-sm text-muted">' + esc(authorName(data.authorId)) + '</p>' +
        (cover ? '<img class="mt-6 ce-aspect-16-9 w-full object-cover" src="' + asset(cover) + '" alt="">' : '') +
        '<div class="mt-6 space-y-4 text-lg leading-9 text-muted">' + data.body.map(function (paragraph) { return '<p>' + esc(paragraph) + '</p>'; }).join('') + '</div>';
      modal.hidden = false;
      modal.classList.remove('hidden');
    });
    fillFrom(existing);

    return {
      refresh: function () {
        updateCover();
        updateWordCount();
      }
    };
  }

  function initAuthors() {
    var host = qs('[data-ce-authors]');
    if (!host) return null;
    var search = qs('[data-ce-author-search]');
    var role = qs('[data-ce-author-role]');
    var count = qs('[data-ce-author-count]');
    var articles = allArticles();

    var roles = [];
    (CONTENT.authors || []).forEach(function (author) {
      if (roles.indexOf(author.role) === -1) roles.push(author.role);
    });
    if (role) {
      role.innerHTML = '<option value="">' + (locale() === 'zh-CN' ? '全部角色' : 'All roles') + '</option>' + roles.map(function (item) {
        return '<option value="' + esc(item) + '">' + esc(item) + '</option>';
      }).join('');
    }

    function render() {
      var query = (search && search.value || '').toLowerCase().trim();
      var roleValue = role ? role.value : '';
      var list = (CONTENT.authors || []).map(function (author) {
        var posts = articles.filter(function (article) { return article.authorId === author.id; });
        return Object.assign({}, author, { posts: posts.length });
      }).filter(function (author) {
        if (roleValue && author.role !== roleValue) return false;
        if (!query) return true;
        return (author.name + ' ' + author.role + ' ' + author.bio).toLowerCase().indexOf(query) !== -1;
      }).sort(function (a, b) { return b.posts - a.posts; });

      host.innerHTML = list.map(function (author) {
        return '<a class="group grid gap-4 border border-line bg-white p-4 transition-colors hover:border-primary/50 sm:grid-cols-[96px_1fr]" href="' + authorUrl(author.id) + '">' +
          '<span class="ce-photo aspect-square overflow-hidden bg-surface-soft"><img class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" decoding="async" src="' + asset(author.portrait) + '" alt="' + esc(author.name) + '"></span>' +
          '<span class="block min-w-0"><span class="block text-xl text-ink">' + esc(author.name) + '</span>' +
          '<span class="ce-kicker mt-2 block">' + esc(author.role) + '</span>' +
          '<span class="mt-3 block text-sm leading-6 text-muted">' + esc(author.bio) + '</span>' +
          '<span class="mt-4 flex items-center gap-4 text-sm text-muted"><span>' + author.posts + ' ' + esc(t('posts')) + '</span><span>' + author.essays + ' ' + (locale() === 'zh-CN' ? '摄影专题' : 'photo essays') + '</span><span class="ce-link ml-auto">' + esc(t('viewProfile')) + '</span></span></span>' +
        '</a>';
      }).join('');
      if (count) count.textContent = t('authorCount', { n: list.length });
    }

    if (search) search.addEventListener('input', render);
    if (role) role.addEventListener('change', render);
    qs('[data-ce-invite]').addEventListener('click', function () { toast(t('inviteSent')); });
    render();
    return { refresh: render };
  }

  function initAuthorDetail() {
    var host = qs('[data-ce-author]');
    if (!host) return null;
    var id = readParam('author') || 'ada-allison';
    var author = CE.authorById ? CE.authorById(id) : null;
    if (!author) author = CONTENT.authors[0];
    var state = { page: 1, size: 9 };

    function follows() {
      try { return JSON.parse(window.localStorage.getItem(FOLLOW_KEY) || '[]'); } catch (error) { return []; }
    }
    function toggleFollow() {
      var list = follows();
      var index = list.indexOf(author.id);
      if (index === -1) list.push(author.id); else list.splice(index, 1);
      try { window.localStorage.setItem(FOLLOW_KEY, JSON.stringify(list)); } catch (error) {}
      render();
    }

    function render() {
      var articles = allArticles().filter(function (article) { return article.authorId === author.id; });
      var total = articles.length;
      var pages = Math.max(1, Math.ceil(total / state.size));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * state.size;
      var slice = articles.slice(start, start + state.size);
      var followed = follows().indexOf(author.id) !== -1;
      var essays = author.essays || articles.filter(function (article) { return article.tags.indexOf('photography') !== -1; }).length;

      host.innerHTML = '<section class="ce-panel-padded grid gap-8 md:grid-cols-[240px_1fr]">' +
        '<img class="aspect-square w-full object-cover" src="' + asset(author.portrait) + '" alt="' + esc(author.name) + ' portrait">' +
        '<div><p class="ce-kicker">' + esc(t('authorProfile')) + '</p><h1 class="mt-3 text-4xl font-light text-ink">' + esc(author.name) + '</h1>' +
        '<p class="mt-2 text-sm text-muted">' + esc(author.role) + '</p>' +
        '<p class="mt-5 max-w-2xl leading-8 text-muted">' + esc(author.bio) + '</p>' +
        '<div class="mt-7 grid gap-4 sm:grid-cols-3">' +
          '<div><strong class="block text-3xl font-light text-ink">' + total + '</strong><span class="ce-meta">' + esc(t('publishedPosts')) + '</span></div>' +
          '<div><strong class="block text-3xl font-light text-ink">' + essays + '</strong><span class="ce-meta">' + esc(t('photoEssays')) + '</span></div>' +
          '<div><strong class="block text-3xl font-light text-ink">' + (author.approval || 95) + '%</strong><span class="ce-meta">' + esc(t('approvalRate')) + '</span></div>' +
        '</div>' +
        '<div class="mt-7 flex flex-wrap gap-3">' +
          '<button type="button" class="ce-button' + (followed ? ' ce-button-soft' : '') + '" data-ce-follow aria-pressed="' + followed + '">' + esc(followed ? t('following') : t('follow')) + '</button>' +
          '<button type="button" class="ce-button-soft" data-ce-message>' + esc(t('message')) + '</button>' +
        '</div></div></section>' +
        '<h2 class="ce-title mt-8">' + esc(t('recentWork')) + '</h2>' +
        '<section class="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-ce-author-grid></section>' +
        '<footer class="ce-footer"><span data-ce-author-count></span><div id="author-pagination" data-jq-pagination></div></footer>';

      qs('[data-ce-author-grid]', host).innerHTML = slice.map(articleCard).join('');
      var countNode = qs('[data-ce-author-count]', host);
      if (countNode) {
        countNode.textContent = t('showing', {
          from: total ? start + 1 : 0,
          to: Math.min(start + state.size, total),
          total: total,
          unit: t('postsUnit')
        });
      }
      var pager = qs('#author-pagination', host);
      syncPager(pager, total, state.page, state.size, function (next) {
        state.page = next;
        render();
      });
      qs('[data-ce-follow]', host).addEventListener('click', toggleFollow);
      qs('[data-ce-message]', host).addEventListener('click', function () { toast(t('messageSent')); });
    }

    render();
    return { refresh: render };
  }

  function initMediaLibrary() {
    var grid = qs('[data-ce-assets]');
    if (!grid) return null;
    var state = {
      assets: (CONTENT.media || []).slice(),
      folder: '',
      query: '',
      selected: []
    };
    var folderSelect = qs('[data-ce-folder]');
    var search = qs('[data-ce-asset-search]');
    var count = qs('[data-ce-asset-count]');
    var selection = qs('[data-ce-selection]');

    var folders = [];
    state.assets.forEach(function (item) { if (folders.indexOf(item.folder) === -1) folders.push(item.folder); });

    function renderFolders() {
      if (!folderSelect) return;
      folderSelect.innerHTML = '<option value="">' + esc(t('allFolders')) + '</option>' + folders.map(function (folder) {
        return '<option value="' + esc(folder) + '"' + (state.folder === folder ? ' selected' : '') + '>' + esc(folder) + '</option>';
      }).join('');
    }

    function visible() {
      return state.assets.filter(function (item) {
        if (state.folder && item.folder !== state.folder) return false;
        if (!state.query) return true;
        return (item.title + ' ' + item.folder + ' ' + item.tags.join(' ')).toLowerCase().indexOf(state.query) !== -1;
      });
    }

    function render() {
      var list = visible();
      grid.innerHTML = list.length ? list.map(function (item) {
        var isSelected = state.selected.indexOf(item.id) !== -1;
        return '<button type="button" class="group relative block self-start border ' + (isSelected ? 'border-primary bg-primary/5' : 'border-line bg-white') + ' text-left transition-colors hover:border-primary/50" data-ce-asset="' + esc(item.id) + '" aria-pressed="' + isSelected + '">' +
          '<img class="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" decoding="async" src="' + mediaSrc(item) + '" alt="' + esc(item.title) + '">' +
          '<span class="block p-3"><span class="block truncate text-sm text-ink">' + esc(item.title) + '</span><span class="mt-1 block text-xs text-muted">' + esc(item.folder) + ' · ' + item.size + ' MB</span></span>' +
          '<span class="absolute right-2 top-2 grid size-6 place-items-center border border-line bg-white text-primary ' + (isSelected ? '' : 'hidden') + '"><i class="ph ph-check"></i></span>' +
        '</button>';
      }).join('') : '<div class="col-span-full border border-dashed border-line bg-surface-soft p-10 text-center text-sm text-muted">' + esc(t('noAssets')) + '</div>';

      if (count) count.textContent = t('assetCount', { n: list.length });
      if (selection) {
        selection.hidden = state.selected.length === 0;
        selection.classList.toggle('hidden', state.selected.length === 0);
        var label = qs('[data-ce-selection-count]', selection);
        if (label) label.textContent = t('selectedCount', { n: state.selected.length });
      }
      var storage = qs('[data-ce-storage-text]');
      if (storage) {
        var used = 6.2 + state.assets.reduce(function (sum, item) { return sum + (item.added ? item.size : 0); }, 0);
        storage.textContent = t('storageUsed', { used: used.toFixed(1) });
      }
    }

    grid.addEventListener('click', function (event) {
      var button = event.target.closest('[data-ce-asset]');
      if (!button) return;
      var id = button.getAttribute('data-ce-asset');
      var index = state.selected.indexOf(id);
      if (index === -1) state.selected.push(id); else state.selected.splice(index, 1);
      render();
    });

    if (folderSelect) folderSelect.addEventListener('change', function () { state.folder = folderSelect.value; render(); });
    if (search) search.addEventListener('input', function () { state.query = search.value.toLowerCase().trim(); render(); });

    var uploadButton = qs('[data-ce-open-upload]');
    var modal = qs('[data-ce-upload-modal]');
    if (uploadButton && modal) {
      uploadButton.addEventListener('click', function () { modal.hidden = false; modal.classList.remove('hidden'); });
      qsa('[data-ce-close-modal]', modal).forEach(function (button) {
        button.addEventListener('click', function () { modal.hidden = true; modal.classList.add('hidden'); });
      });
      var input = qs('[data-ce-upload-input]', modal);
      input.addEventListener('change', function () {
        var file = input.files && input.files[0];
        if (!file) return;
        var url = URL.createObjectURL(file);
        state.assets.unshift({
          id: 'upload-' + Date.now(),
          file: url,
          title: file.name.replace(/\.[^.]+$/, ''),
          folder: 'Uploads',
          size: Math.max(0.01, file.size / 1024 / 1024),
          dims: 'Local file',
          tags: ['upload'],
          added: true,
          absolute: true
        });
        if (folders.indexOf('Uploads') === -1) folders.push('Uploads');
        renderFolders();
        modal.hidden = true;
        modal.classList.add('hidden');
        render();
        toast(t('uploaded'));
        input.value = '';
      });
    }

    var addButton = qs('[data-ce-add-story]');
    if (addButton) addButton.addEventListener('click', function () {
      toast(state.selected.length === 1 ? t('addedToStoryOne') : t('addedToStory', { n: state.selected.length }));
      state.selected = [];
      render();
    });
    var clearButton = qs('[data-ce-clear-selection]');
    if (clearButton) clearButton.addEventListener('click', function () { state.selected = []; render(); });

    renderFolders();
    render();
    initMediaPicker();
    return { refresh: render };
  }

  function initMediaPicker() {
    var root = qs('[data-ce-media-picker]');
    if (!root || root.getAttribute('data-ce-picker-bound')) return;
    if (!window.JquanUIComponents || !JquanUIComponents.mediaPickerApi) return;
    root.setAttribute('data-ce-picker-bound', '1');
    var items = (CONTENT.media || []).slice(0, 8).map(function (item) {
      return { type: 'image', url: asset(item.file), title: item.title, description: item.folder, size: Math.round(item.size * 1024 * 1024) };
    });
    JquanUIComponents.mediaPickerApi.mount(root, {
      multiple: true,
      selected: ['media-0'],
      items: items,
      classes: {
        root: 'grid gap-4',
        toolbar: 'flex flex-wrap items-center gap-3',
        actions: 'flex flex-wrap items-center gap-2',
        segment: 'inline-flex items-center gap-1 border border-line bg-white p-1',
        segmentButton: 'inline-flex h-9 items-center justify-center px-3 text-sm text-muted transition-colors',
        segmentButtonActive: 'bg-primary text-white',
        search: 'ce-input max-w-[240px] py-2.5',
        body: 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_250px]',
        surface: 'border border-line bg-white p-4 shadow-subtle',
        grid: 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3',
        list: 'grid gap-3',
        card: 'grid gap-3 border border-line bg-white p-3 text-left transition-colors hover:border-primary/50',
        cardActive: 'border-primary bg-primary/5',
        thumb: 'grid h-32 place-items-center overflow-hidden bg-surface-soft',
        meta: 'grid gap-1',
        title: 'text-sm font-medium text-ink',
        desc: 'text-xs text-muted',
        badge: 'inline-flex h-6 items-center border border-line bg-surface-soft px-2 text-[11px] text-muted',
        empty: 'border border-dashed border-line bg-surface-soft p-8 text-center text-sm text-muted',
        selectedList: 'grid gap-2',
        selectedItem: 'border border-line bg-surface-soft px-3 py-2 text-sm text-muted'
      }
    });
  }

  function setFieldError(form, name, message) {
    var node = form.querySelector('[data-error="' + name + '"]');
    if (!node) return;
    if (message) { node.textContent = message; node.classList.remove('hidden'); }
    else { node.textContent = ''; node.classList.add('hidden'); }
  }

  function initAuth(kind) {
    var form = qs(kind === 'login' ? '[data-ce-login]' : '[data-ce-signup]');
    if (!form) return null;
    var busy = false;

    function validate() {
      var ok = true;
      ['name', 'email', 'password', 'confirm', 'terms'].forEach(function (name) { setFieldError(form, name, ''); });
      var email = form.elements.email.value.trim();
      var password = form.elements.password.value;
      if (kind === 'signup' && !form.elements.name.value.trim()) { setFieldError(form, 'name', t('required')); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError(form, 'email', t('invalidEmail')); ok = false; }
      if (password.length < 6) { setFieldError(form, 'password', t('shortPassword')); ok = false; }
      if (kind === 'signup') {
        if (form.elements.confirm.value !== password) { setFieldError(form, 'confirm', t('mismatch')); ok = false; }
        if (!form.elements.terms.checked) { setFieldError(form, 'terms', t('termsRequired')); ok = false; }
      }
      return ok;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (busy || !validate()) return;
      busy = true;
      var submit = form.querySelector('button[type="submit"]');
      var original = submit.innerHTML;
      submit.disabled = true;
      submit.textContent = kind === 'login' ? t('signingIn') : t('creating');
      window.setTimeout(function () {
        busy = false;
        submit.disabled = false;
        submit.innerHTML = original;
        toast(kind === 'login' ? t('signedIn') : t('created'));
        window.setTimeout(function () {
          window.location.href = kind === 'login' ? page('articles.html') : page('profile.html');
        }, 700);
      }, 700);
    });

    var demo = qs('[data-ce-demo]');
    if (demo) demo.addEventListener('click', function () {
      form.elements.email.value = 'danny@clarity.example';
      form.elements.password.value = 'clarity-demo';
      setFieldError(form, 'email', '');
      setFieldError(form, 'password', '');
    });

    var forgot = qs('[data-ce-forgot]');
    if (forgot) forgot.addEventListener('click', function (event) { event.preventDefault(); toast(t('resetSent')); });

    var reveal = qs('[data-ce-reveal]');
    if (reveal) reveal.addEventListener('click', function () {
      var input = form.elements.password;
      input.type = input.type === 'password' ? 'text' : 'password';
      reveal.setAttribute('aria-pressed', input.type === 'text' ? 'true' : 'false');
    });

    return null;
  }

  function initProfile() {
    var avatarInput = qs('[data-ce-avatar-input]');
    var avatarPreview = qs('[data-ce-avatar-preview]');
    if (avatarInput && avatarPreview) {
      avatarInput.addEventListener('change', function () {
        var file = avatarInput.files && avatarInput.files[0];
        if (!file) return;
        avatarPreview.src = URL.createObjectURL(file);
        toast(locale() === 'zh-CN' ? '头像已更新（演示）' : 'Photo updated (demo)');
      });
    }

    var profileForm = qs('[data-ce-profile-form]');
    if (profileForm) profileForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = profileForm.elements.email.value.trim();
      var name = profileForm.elements.name.value.trim();
      var ok = true;
      setFieldError(profileForm, 'email', '');
      setFieldError(profileForm, 'name', '');
      if (!name) { setFieldError(profileForm, 'name', t('required')); ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError(profileForm, 'email', t('invalidEmail')); ok = false; }
      if (ok) toast(t('profileSaved'));
    });

    var securityForm = qs('[data-ce-security-form]');
    if (securityForm) securityForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var current = securityForm.elements.current.value;
      var next = securityForm.elements.next.value;
      var confirm = securityForm.elements.confirm.value;
      var ok = true;
      ['current', 'next', 'confirm'].forEach(function (name) { setFieldError(securityForm, name, ''); });
      if (!current) { setFieldError(securityForm, 'current', t('required')); ok = false; }
      if (next.length < 8) { setFieldError(securityForm, 'next', locale() === 'zh-CN' ? '至少 8 个字符' : 'Use at least 8 characters'); ok = false; }
      if (next !== confirm) { setFieldError(securityForm, 'confirm', t('mismatch')); ok = false; }
      if (!ok) return;
      toast(t('securityUpdated'));
      securityForm.reset();
    });

    var notifyForm = qs('[data-ce-notifications-form]');
    if (notifyForm) notifyForm.addEventListener('submit', function (event) {
      event.preventDefault();
      toast(t('notificationsSaved'));
    });

    var signOut = qs('[data-ce-signout-all]');
    if (signOut) signOut.addEventListener('click', function () { toast(t('signedOut')); });

    return null;
  }

  function initCalendar() {
    var grid = qs('[data-ce-calendar]');
    if (!grid) return null;
    var today = new Date();
    var current = new Date(today.getFullYear(), today.getMonth(), 1);
    var monthParam = readParam('month');
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      var parts = monthParam.split('-');
      current = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    }

    function isoOf(date) {
      return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
    }

    function render() {
      var year = current.getFullYear();
      var month = current.getMonth();
      var label = new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(current);
      qs('[data-ce-month-label]').textContent = label;
      var weekdays = [];
      for (var w = 0; w < 7; w += 1) {
        var day = new Date(2024, 0, 1 + w);
        weekdays.push(new Intl.DateTimeFormat(locale(), { weekday: 'short' }).format(day));
      }
      var head = weekdays.map(function (name) {
        return '<div class="bg-white pb-2 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">' + esc(name) + '</div>';
      }).join('');
      var first = new Date(year, month, 1);
      var offset = (first.getDay() + 6) % 7;
      var days = new Date(year, month + 1, 0).getDate();
      var cells = '';
      for (var i = 0; i < offset; i += 1) cells += '<div class="min-h-[112px] bg-surface-soft"></div>';
      var scheduled = {};
      allArticles().forEach(function (article) {
        if (!article.planDate) return;
        if (scheduled[article.planDate]) scheduled[article.planDate].push(article);
        else scheduled[article.planDate] = [article];
      });
      for (var d = 1; d <= days; d += 1) {
        var iso = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        var events = scheduled[iso] || [];
        var isToday = iso === isoOf(today);
        cells += '<div class="min-h-[112px] bg-white p-2 ' + (isToday ? 'ring-1 ring-primary/40' : '') + '">' +
          '<div class="flex items-start justify-between gap-2"><span class="text-xs font-semibold ' + (isToday ? 'text-primary' : 'text-muted') + '">' + d + '</span>' +
          '<a class="text-faint hover:text-primary" href="' + page('article-editor.html') + '?date=' + iso + '" aria-label="' + esc(t('newOnDate', { date: iso })) + '"><i class="ph ph-plus"></i></a></div>' +
          events.slice(0, 2).map(function (article, index) {
            return '<a class="mt-1 block truncate border-l-2 border-primary bg-primary/5 px-2 py-1 text-xs text-ink" href="' + articleUrl(article.id) + '" title="' + esc(article.title) + '"><span class="text-[10px] text-muted">' + String(9 + index).padStart(2, '0') + ':00</span> ' + esc(article.title) + '</a>';
          }).join('') +
          (events.length > 2 ? '<span class="mt-1 block text-[11px] text-muted">+' + (events.length - 2) + '</span>' : '') +
        '</div>';
      }
      grid.innerHTML = head + cells;

      var monthPrefix = year + '-' + String(month + 1).padStart(2, '0');
      var upcoming = allArticles().filter(function (article) {
        return article.planDate && article.planDate.indexOf(monthPrefix) === 0;
      }).sort(function (a, b) { return a.planDate.localeCompare(b.planDate); });
      var host = qs('[data-ce-upcoming]');
      host.innerHTML = upcoming.length ? upcoming.map(function (article) {
        return '<a class="flex items-center justify-between gap-4 border-b border-line py-3 last:border-0" href="' + articleUrl(article.id) + '">' +
          '<span class="min-w-0"><span class="block truncate text-sm text-ink">' + esc(article.title) + '</span><span class="mt-1 block text-xs text-muted">' + esc(authorName(article.authorId)) + '</span></span>' +
          '<span class="shrink-0 text-xs text-muted">' + esc(formatDate(article.planDate)) + '</span></a>';
      }).join('') : '<p class="py-6 text-sm text-muted">' + esc(t('noEvents')) + '</p>';
    }

    qs('[data-ce-prev-month]').addEventListener('click', function () { current = new Date(current.getFullYear(), current.getMonth() - 1, 1); render(); });
    qs('[data-ce-next-month]').addEventListener('click', function () { current = new Date(current.getFullYear(), current.getMonth() + 1, 1); render(); });
    qs('[data-ce-today]').addEventListener('click', function () { current = new Date(today.getFullYear(), today.getMonth(), 1); render(); });
    render();
    return { refresh: render };
  }

  function highlight(text, query) {
    var escaped = esc(text);
    if (!query) return escaped;
    var pattern = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return escaped.replace(new RegExp(pattern, 'ig'), function (match) {
        return '<mark class="bg-primary/15 px-0.5 text-ink">' + match + '</mark>';
      });
    } catch (error) { return escaped; }
  }

  function initSearch() {
    var form = qs('[data-ce-search-form]');
    var host = qs('[data-ce-search-results]');
    if (!form || !host) return null;
    var input = form.elements.q;
    var count = qs('[data-ce-search-count]');
    var tagHost = qs('[data-ce-search-tags]');
    var query = readParam('q') || '';
    input.value = query;

    var tags = ['funding', 'workspace', 'architecture', 'food', 'process', 'cities'];
    tagHost.innerHTML = tags.map(function (tag) {
      return '<button type="button" class="border border-line bg-white px-3 py-1.5 text-sm text-muted transition-colors hover:border-primary/50 hover:text-primary" data-tag="' + tag + '">' + esc(tag) + '</button>';
    }).join('');
    tagHost.addEventListener('click', function (event) {
      var button = event.target.closest('[data-tag]');
      if (!button) return;
      input.value = button.getAttribute('data-tag');
      run();
    });

    function run() {
      var value = input.value.trim();
      query = value;
      window.history.replaceState({}, '', page('search.html') + (value ? '?q=' + encodeURIComponent(value) : ''));
      var list = allArticles();
      var results = value ? list.filter(function (article) {
        var haystack = [article.title, authorName(article.authorId), article.tags.join(' '), article.excerpt, article.body.join(' ')].join(' ').toLowerCase();
        return haystack.indexOf(value.toLowerCase()) !== -1;
      }) : [];
      count.textContent = value ? t('results', { n: results.length, q: value }) : t('resultsAll', { n: list.length });
      if (!value) {
        host.innerHTML = '<div class="col-span-full border border-dashed border-line bg-surface-soft p-10 text-center"><p class="text-sm text-muted">' + esc(t('emptyQuery')) + '</p></div>';
        return;
      }
      if (!results.length) {
        host.innerHTML = '<div class="col-span-full border border-dashed border-line bg-surface-soft p-10 text-center"><p class="text-lg text-ink">' + esc(t('emptyResults', { q: value })) + '</p><p class="mt-2 text-sm text-muted">' + esc(t('emptyResultsHint')) + '</p></div>';
        return;
      }
      host.innerHTML = results.map(function (article) {
        return '<a class="group grid gap-5 border border-line bg-white p-4 transition-colors hover:border-primary/50 sm:grid-cols-[180px_1fr]" href="' + articleUrl(article.id) + '">' +
          '<span class="ce-photo ce-aspect-4-3 overflow-hidden"><img class="ce-photo-img" loading="lazy" decoding="async" src="' + asset(article.image) + '" alt="' + esc(article.title) + '"></span>' +
          '<span class="min-w-0"><span class="ce-kicker">' + esc(article.tags.join(' · ')) + '</span>' +
          '<span class="mt-2 block text-2xl font-normal leading-8 text-ink">' + highlight(article.title, value) + '</span>' +
          '<span class="mt-2 block text-sm text-muted">' + esc(authorName(article.authorId)) + ' · ' + esc(formatDate(article.date)) + '</span>' +
          '<span class="mt-3 block text-sm leading-7 text-muted">' + highlight(article.excerpt, value) + '</span></span></a>';
      }).join('');
    }

    form.addEventListener('submit', function (event) { event.preventDefault(); run(); });
    var timer = null;
    input.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 320);
    });
    run();
    return { refresh: run };
  }

  function initOverview() {
    var stats = qs('[data-ce-overview-stats]');
    var recent = qs('[data-ce-overview-recent]');
    if (!stats && !recent) return null;

    function render() {
      var list = allArticles();
      if (stats) {
        var values = [list.length, (CONTENT.authors || []).length, (CONTENT.media || []).length, 13];
        qsa('[data-ce-stat]', stats).forEach(function (node, index) { node.textContent = values[index] !== undefined ? values[index] : '—'; });
      }
      if (recent) {
        var latest = list.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 4);
        recent.innerHTML = latest.map(function (article) {
          return '<a class="group grid grid-cols-[64px_1fr] items-center gap-4 border-b border-line py-3 last:border-0" href="' + articleUrl(article.id) + '">' +
            '<span class="ce-photo aspect-square overflow-hidden"><img class="ce-photo-img" loading="lazy" decoding="async" src="' + asset(article.image) + '" alt="' + esc(article.title) + '"></span>' +
            '<span class="min-w-0"><span class="block truncate text-sm text-ink">' + esc(article.title) + '</span><span class="mt-1 block text-xs text-muted">' + esc(authorName(article.authorId)) + ' · ' + esc(formatDate(article.date)) + '</span></span></a>';
        }).join('');
      }
    }

    render();
    return { refresh: render };
  }

  function initShell() {
    initFlyouts();
    initSearch();
    initHeaderMenus();
    initFeedback();
  }

  var controllers = {
    index: initOverview,
    articles: initArticles,
    blog: initBlog,
    'article-detail': initArticleDetail,
    'article-editor': initEditor,
    authors: initAuthors,
    'author-detail': initAuthorDetail,
    'media-library': initMediaLibrary,
    login: function () { return initAuth('login'); },
    signup: function () { return initAuth('signup'); },
    profile: initProfile,
    calendar: initCalendar,
    search: initSearch
  };

  var controller = null;

  ready(function () {
    initShell();
    initTabPanels();
    var name = document.body.getAttribute('data-ce-page');
    var factory = controllers[name];
    if (factory) controller = factory();
    document.addEventListener('click', function (event) {
      if (!event.target.closest('[data-ce-locale]')) return;
      window.setTimeout(function () {
        if (controller && typeof controller.refresh === 'function') controller.refresh();
      }, 80);
    });
  });
})();
