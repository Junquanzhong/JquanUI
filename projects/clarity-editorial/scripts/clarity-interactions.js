(function () {
  function ready(callback) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', callback, { once: true });
    else callback();
  }

  // 照片先透明，解码完成后淡入 —— 大图不会逐块弹出来。
  // 这段必须存在：style 里 .ce-photo-img 默认 opacity:0，漏加 is-loaded 图就是空的。
  function initPhotoReveal(root) {
    var scope = root || document;
    scope.querySelectorAll('img.ce-photo-img').forEach(function (img) {
      if (img.dataset.ceRevealed) return;
      img.dataset.ceRevealed = '1';
      if (img.complete && img.naturalWidth) {
        img.classList.add('is-loaded');
        return;
      }
      img.addEventListener('load', function () { img.classList.add('is-loaded'); }, { once: true });
      // 破图也要显形，否则会留下一个永远空白的色块
      img.addEventListener('error', function () { img.classList.add('is-loaded'); }, { once: true });
    });
  }

  // 滚动渐进：只给带 .ce-reveal 的块用，进场一次就摘掉观察
  function initReveal() {
    var items = Array.from(document.querySelectorAll('.ce-reveal'));
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { root: document.querySelector('.ce-content'), rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (item) {
      io.observe(item);
    });
  }

  function initFlyouts() {
    var groups = Array.from(document.querySelectorAll('[data-ce-menu]'));

    function closeOthers(except) {
      groups.forEach(function (group) {
        if (group === except) return;
        var menu = group.querySelector('[data-ce-menu-panel]');
        var trigger = group.querySelector('[data-ce-menu-trigger]');
        if (menu) menu.setAttribute('data-state', 'closed');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
    }

    groups.forEach(function (group) {
      var trigger = group.querySelector('[data-ce-menu-trigger]');
      var menu = group.querySelector('[data-ce-menu-panel]');
      if (!trigger || !menu) return;
      var closeTimer = null;
      var narrow = window.matchMedia('(max-width: 767px)');
      var hoverNone = window.matchMedia('(hover: none)');

      // 没有 hover 的设备（手屏、平板）靠点击，有 hover 的靠悬停。
      // 不分开的话，触屏点图标会先被 focus 打开、再被 click 直接带走，二级页永远进不去。
      function noHover() {
        return narrow.matches || hoverNone.matches;
      }
      function isOpen() {
        return menu.getAttribute('data-state') === 'open';
      }
      function setOpen(open) {
        window.clearTimeout(closeTimer);
        if (open) closeOthers(group);
        menu.setAttribute('data-state', open ? 'open' : 'closed');
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      function scheduleClose() {
        window.clearTimeout(closeTimer);
        closeTimer = window.setTimeout(function () { setOpen(false); }, 140);
      }

      trigger.addEventListener('click', function (event) {
        if (!noHover()) return;
        if (!isOpen()) {
          event.preventDefault();
          setOpen(true);
        }
      });
      trigger.addEventListener('focus', function () {
        if (!noHover()) setOpen(true);
      });
      trigger.addEventListener('mouseenter', function () {
        if (!noHover()) setOpen(true);
      });
      group.addEventListener('mouseenter', function () {
        if (!noHover()) window.clearTimeout(closeTimer);
      });
      group.addEventListener('mouseleave', function () {
        if (!noHover()) scheduleClose();
      });
      menu.addEventListener('focusout', function (event) {
        if (!group.contains(event.relatedTarget)) scheduleClose();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape' || !isOpen()) return;
        setOpen(false);
        trigger.focus();
      });
      document.addEventListener('click', function (event) {
        if (!isOpen() || group.contains(event.target)) return;
        setOpen(false);
      });
    });
  }

  function initSearch() {
    var search = document.querySelector('[data-ce-search]');
    if (!search) return;
    search.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      var value = search.value.trim();
      if (value) window.location.href = 'blog.html?search=' + encodeURIComponent(value);
    });
  }

  function initFeedback() {
    document.querySelectorAll('[data-ce-feedback]').forEach(function (button) {
      button.addEventListener('click', function () {
        var original = button.textContent;
        button.textContent = button.getAttribute('data-ce-feedback') || 'Saved';
        button.setAttribute('aria-live', 'polite');
        window.setTimeout(function () { button.textContent = original; }, 1600);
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
    panel.innerHTML = (options.title ? '<p class="px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-faint">' + options.title + '</p>' : '') + options.items.map(function (item) {
      if (item.type === 'divider') return '<div class="my-1 border-t border-line"></div>';
      return '<a class="flex items-center justify-between gap-4 px-3 py-2.5 text-muted transition-colors hover:bg-primary/5 hover:text-primary" href="' + item.href + '" role="menuitem"><span class="flex items-center gap-3"><i class="ph ' + item.icon + '"></i>' + item.label + '</span>' + (item.meta ? '<span class="text-xs text-faint">' + item.meta + '</span>' : '') + '</a>';
    }).join('');
    root.appendChild(panel);

    var handle = JquanUIComponents.popoverApi.mount(root, { autoFocus: false });
    if (!handle) return null;
    var closeTimer = null;
    var clearClose = function () {
      window.clearTimeout(closeTimer);
    };
    var openMenu = function () {
      clearClose();
      handle.open();
    };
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
      var top = Math.max(padding, Math.min(
        triggerRect.bottom - panelHeight,
        window.innerHeight - panelHeight - padding
      ));
      var left = Math.max(padding, Math.min(
        triggerRect.right + (options.offset || 12),
        window.innerWidth - panelWidth - padding
      ));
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
    var alignAfterOpen = function () {
      window.requestAnimationFrame(alignPanel);
    };
    trigger.addEventListener('mouseenter', openMenu);
    trigger.addEventListener('focus', openMenu);
    panel.addEventListener('mouseenter', clearClose);
    panel.addEventListener('mouseleave', scheduleClose);
    root.addEventListener('mouseleave', scheduleClose);
    root.addEventListener('jquan:popover:open', alignAfterOpen);
    window.addEventListener('resize', function () { window.requestAnimationFrame(alignPanel); });
    window.addEventListener('scroll', function () { window.requestAnimationFrame(alignPanel); }, true);
    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!handle.state()) handle.open();
    }, true);
    return handle;
  }

  function initHeaderMenus() {
    makePopover(document.querySelector('.ce-header a[href="profile.html"]'), {
      label: 'Account menu',
      title: 'Danny Figueros',
      position: 'bottom',
      items: [
        { href: 'profile.html', icon: 'ph-user', label: 'Profile settings' },
        { href: 'media-library.html', icon: 'ph-image-square', label: 'My assets' },
        { href: 'articles.html', icon: 'ph-clock-counter-clockwise', label: 'Recent drafts', meta: '12' },
        { type: 'divider' },
        { href: 'login.html', icon: 'ph-sign-out', label: 'Sign out' }
      ]
    });
    makePopover(document.querySelector('.ce-header button[aria-label="Create"]'), {
      label: 'Create menu',
      title: 'Create',
      position: 'bottom',
      items: [
        { href: 'article-detail.html', icon: 'ph-file-plus', label: 'New article' },
        { href: 'media-library.html', icon: 'ph-upload-simple', label: 'Upload asset' },
        { href: 'author-detail.html', icon: 'ph-user-plus', label: 'Invite author' }
      ]
    });
    makePopover(document.querySelector('.ce-sidebar > a.ce-nav-icon[title="Menu"]'), {
      label: 'Workspace menu',
      title: 'Workspace',
      position: 'right',
      align: 'end',
      scroll: true,
      items: [
        { href: 'articles.html', icon: 'ph-images', label: 'Articles gallery' },
        { href: 'blog.html', icon: 'ph-newspaper', label: 'Blog layout' },
        { href: 'media-library.html', icon: 'ph-aperture', label: 'Media library' },
        { href: 'profile.html', icon: 'ph-sliders-horizontal', label: 'Settings' }
      ]
    });
  }

  function initMediaPicker() {
    var root = document.querySelector('[data-ce-media-picker]');
    if (!root || !window.JquanUIComponents || !JquanUIComponents.mediaPickerApi) return;
    var image = function (url, title, description) { return { type: 'image', url: url, title: title, description: description, size: 420000 }; };
    var items = [
      image('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80', 'Quiet workspace', 'editorial cover'),
      image('https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=900&q=80', 'Blueberry study', 'food series'),
      image('https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80', 'Open architecture', 'places'),
      image('https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=80', 'Bridge in blue', 'city notes'),
      image('https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=900&q=80', 'Market table', 'still life'),
      image('https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=900&q=80', 'Studio session', 'process')
    ];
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
        badge: 'inline-flex h-6 items-center border border-line bg-surface-soft px-2 text-xs text-muted',
        empty: 'border border-dashed border-line bg-surface-soft p-8 text-center text-sm text-muted',
        selectedList: 'grid gap-2',
        selectedItem: 'border border-line bg-surface-soft px-3 py-2 text-sm text-muted'
      }
    });
  }

  // 编辑器字数：正文一变就重算，输出纯数字，不参与 i18n
  function initWordCount() {
    var body = document.querySelector('[data-ce-body]');
    var targets = Array.from(document.querySelectorAll('[data-ce-wordcount]'));
    if (!body || !targets.length) return;
    function update() {
      var text = (body.innerText || '').trim();
      var words = text ? text.split(/\s+/).filter(Boolean).length : 0;
      targets.forEach(function (node) { node.textContent = String(words); });
    }
    body.addEventListener('input', update);
    update();
  }

  // 编辑器工具条：五个按钮真正走 execCommand。
  // 关键点：按钮点下去会让 contenteditable 失焦、选区丢失，所以 mousedown 先 preventDefault，
  // 并用 selectionchange 持续把选区存成 cloneRange，执行前再还原。
  function initEditorTools() {
    var tools = document.querySelector('[data-ce-tools]');
    var body = document.querySelector('[data-ce-body]');
    if (!tools || !body) return;
    var buttons = Array.from(tools.querySelectorAll('[data-ce-cmd]'));
    if (!buttons.length) return;

    var savedRange = null;
    var FALLBACK_IMAGE = '../assets/articles/1497366754035-f200968a6e72.jpg';

    function isZh() {
      return (document.documentElement.lang || '').toLowerCase().indexOf('zh') === 0;
    }

    function saveSelection() {
      var selection = window.getSelection();
      if (!selection || !selection.rangeCount) return;
      if (!body.contains(selection.anchorNode)) return;
      savedRange = selection.getRangeAt(0).cloneRange();
    }

    function restoreSelection() {
      body.focus();
      if (!savedRange) return;
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }

    function toast(message) {
      var node = document.querySelector('[data-ce-toast]');
      if (!node) {
        node = document.createElement('div');
        node.className = 'ce-toast';
        node.setAttribute('data-ce-toast', '');
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        document.body.appendChild(node);
      }
      node.textContent = message;
      node.setAttribute('data-open', 'true');
      window.clearTimeout(node.ceTimer);
      node.ceTimer = window.setTimeout(function () { node.setAttribute('data-open', 'false'); }, 2200);
    }

    function ancestorMatches(tags) {
      var selection = window.getSelection();
      if (!selection || !selection.rangeCount) return false;
      var node = selection.getRangeAt(0).startContainer;
      var element = node && node.nodeType === 3 ? node.parentNode : node;
      while (element && element !== body) {
        if (tags.indexOf(element.tagName) >= 0) return true;
        element = element.parentNode;
      }
      return false;
    }

    function refreshState() {
      buttons.forEach(function (button) {
        var command = button.getAttribute('data-ce-cmd');
        var active = false;
        try {
          if (command === 'bold') active = document.queryCommandState('bold') || ancestorMatches(['B', 'STRONG']);
          else if (command === 'italic') active = document.queryCommandState('italic') || ancestorMatches(['I', 'EM']);
          else if (command === 'quote') active = (document.queryCommandValue('formatBlock') || '').toLowerCase() === 'blockquote' || ancestorMatches(['BLOCKQUOTE']);
        } catch (error) {
          active = false;
        }
        button.setAttribute('data-active', active ? 'true' : 'false');
        if (command === 'bold' || command === 'italic' || command === 'quote') {
          button.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
      });
    }

    function run(command, value) {
      restoreSelection();
      try {
        document.execCommand(command, false, value || null);
      } catch (error) {
        toast(isZh() ? '浏览器不支持该操作' : 'This command is unavailable');
      }
      saveSelection();
      refreshState();
      body.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function toggleQuote() {
      restoreSelection();
      var current = (document.queryCommandValue('formatBlock') || '').toLowerCase();
      run('formatBlock', current === 'blockquote' ? 'p' : 'blockquote');
    }

    function insertLink() {
      restoreSelection();
      var selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        toast(isZh() ? '先选中要加链接的文字' : 'Select the text to link first');
        return;
      }
      var url = window.prompt(isZh() ? '链接地址' : 'Link URL', 'https://');
      if (!url) return;
      run('createLink', url);
    }

    function insertImage() {
      restoreSelection();
      var figure = document.createElement('figure');
      var image = document.createElement('img');
      image.src = FALLBACK_IMAGE;
      image.alt = isZh() ? '素材库图片' : 'Library image';
      image.loading = 'lazy';
      image.decoding = 'async';
      var caption = document.createElement('figcaption');
      caption.textContent = isZh() ? '素材库 · 安静工作区' : 'From library · Quiet workspace';
      figure.appendChild(image);
      figure.appendChild(caption);

      var selection = window.getSelection();
      if (selection && selection.rangeCount && body.contains(selection.anchorNode)) {
        var range = selection.getRangeAt(0);
        // 块级图独占一行：插到光标所在段落之后，而不是光标处插进去把段落劈开
        var node = range.startContainer;
        var block = node.nodeType === 3 ? node.parentNode : node;
        while (block && block !== body && !/^(P|H2|H3|H4|BLOCKQUOTE|LI|DIV)$/.test(block.tagName)) {
          block = block.parentNode;
        }
        if (block && block !== body && block.parentNode) {
          block.parentNode.insertBefore(figure, block.nextSibling);
        } else {
          body.appendChild(figure);
        }
        var after = document.createRange();
        after.setStartAfter(figure);
        after.collapse(true);
        selection.removeAllRanges();
        selection.addRange(after);
        savedRange = after.cloneRange();
      } else {
        body.appendChild(figure);
      }
      refreshState();
      body.dispatchEvent(new Event('input', { bubbles: true }));
    }

    var handlers = {
      bold: function () { run('bold'); },
      italic: function () { run('italic'); },
      quote: toggleQuote,
      link: insertLink,
      image: insertImage
    };

    buttons.forEach(function (button) {
      var command = button.getAttribute('data-ce-cmd');
      if (!handlers[command]) return;
      // 保住选区：不让按钮抢走 contenteditable 的焦点
      button.addEventListener('mousedown', function (event) { event.preventDefault(); });
      button.addEventListener('click', function () {
        handlers[command]();
      });
    });

    body.addEventListener('mouseup', function () { saveSelection(); refreshState(); });
    body.addEventListener('keyup', function () { saveSelection(); refreshState(); });
    document.addEventListener('selectionchange', function () {
      var selection = window.getSelection();
      if (!selection || !selection.rangeCount) return;
      if (!body.contains(selection.anchorNode)) return;
      savedRange = selection.getRangeAt(0).cloneRange();
      refreshState();
    });
    refreshState();
  }

  // 标签编辑：回车加一枚，× 摘一枚
  function initTagEditor() {
    document.querySelectorAll('[data-ce-tags]').forEach(function (root) {
      var list = root.querySelector('[data-ce-tag-list]');
      var input = root.querySelector('[data-ce-tag-input]');
      if (!list || !input) return;
      function addTag(value) {
        var text = (value || '').trim();
        if (!text) return;
        var chip = document.createElement('span');
        chip.className = 'ce-tag';
        chip.textContent = text;
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'ce-tag-remove';
        remove.setAttribute('data-ce-tag-remove', '');
        remove.setAttribute('aria-label', 'Remove tag');
        remove.textContent = '\u00d7';
        chip.appendChild(remove);
        list.appendChild(chip);
        input.value = '';
      }
      input.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        addTag(input.value);
      });
      list.addEventListener('click', function (event) {
        var remove = event.target.closest('[data-ce-tag-remove]');
        if (!remove) return;
        remove.parentElement.remove();
      });
    });
  }

  // 开关：状态写在 data-on 上，样式由 clarity-theme.css 的 .ce-switch 负责
  function initSwitches() {
    document.querySelectorAll('[data-ce-switch]').forEach(function (node) {
      if (node.dataset.ceSwitchReady) return;
      node.dataset.ceSwitchReady = '1';
      if (!node.hasAttribute('aria-checked')) {
        node.setAttribute('aria-checked', node.dataset.on === 'true' ? 'true' : 'false');
      }
      function flip() {
        var on = node.dataset.on === 'true';
        node.dataset.on = on ? 'false' : 'true';
        node.setAttribute('aria-checked', on ? 'false' : 'true');
      }
      node.addEventListener('click', flip);
      node.addEventListener('keydown', function (event) {
        if (event.key !== ' ' && event.key !== 'Enter') return;
        event.preventDefault();
        flip();
      });
    });
  }

  // 台账过滤：搜索框 + 状态下拉 + 空态 + 计数，全部走 hidden 切换，不改数据结构
  function initTableFilter() {
    document.querySelectorAll('[data-ce-filter-root]').forEach(function (root) {
      var table = root.querySelector('[data-ce-filter-table]');
      if (!table) return;
      var search = root.querySelector('[data-ce-filter-search]');
      var status = root.querySelector('[data-ce-filter-status]');
      var empty = root.querySelector('[data-ce-filter-empty]');
      var counter = root.querySelector('[data-ce-filter-count]');
      var rows = Array.from(table.querySelectorAll('tbody tr')).filter(function (row) {
        return !row.hasAttribute('data-ce-filter-skip');
      });
      function apply() {
        var term = search ? search.value.trim().toLowerCase() : '';
        var state = status ? status.value : '';
        var visible = 0;
        rows.forEach(function (row) {
          var matchesTerm = !term || (row.textContent || '').toLowerCase().indexOf(term) !== -1;
          var matchesState = !state || row.getAttribute('data-status') === state;
          var show = matchesTerm && matchesState;
          row.classList.toggle('hidden', !show);
          if (show) visible += 1;
        });
        if (empty) empty.classList.toggle('hidden', visible !== 0);
        if (counter) counter.textContent = String(visible);
      }
      if (search) search.addEventListener('input', apply);
      if (status) status.addEventListener('change', apply);
      apply();
    });
  }

  // 批量选择：全选、单选计数、0 项时按钮变灰
  function initBulk() {
    document.querySelectorAll('[data-ce-bulk]').forEach(function (scope) {
      var all = scope.querySelector('[data-ce-bulk-all]');
      var items = Array.from(scope.querySelectorAll('[data-ce-bulk-item]'));
      var counter = scope.querySelector('[data-ce-bulk-count]');
      var actions = Array.from(scope.querySelectorAll('[data-ce-bulk-action]'));
      function sync() {
        var picked = items.filter(function (item) { return item.checked; }).length;
        if (counter) counter.textContent = String(picked);
        if (all) {
          all.checked = picked > 0 && picked === items.length;
          all.indeterminate = picked > 0 && picked < items.length;
        }
        actions.forEach(function (action) {
          action.classList.toggle('opacity-40', picked === 0);
          action.classList.toggle('pointer-events-none', picked === 0);
          action.setAttribute('aria-disabled', picked === 0 ? 'true' : 'false');
        });
      }
      if (all) {
        all.addEventListener('change', function () {
          items.forEach(function (item) { item.checked = all.checked; });
          sync();
        });
      }
      items.forEach(function (item) { item.addEventListener('change', sync); });
      sync();
    });
  }

  // 搜索结果页：本地过滤，输入即筛，没有结果时翻出空态
  function initLiveSearch() {
    document.querySelectorAll('[data-ce-live]').forEach(function (root) {
      var input = root.querySelector('[data-ce-live-input]');
      var items = Array.from(root.querySelectorAll('[data-ce-result]'));
      var empty = root.querySelector('[data-ce-empty]');
      var counter = root.querySelector('[data-ce-result-count]');
      if (!input || !items.length) return;
      function apply() {
        var term = input.value.trim().toLowerCase();
        var visible = 0;
        items.forEach(function (item) {
          var haystack = (item.getAttribute('data-keys') || '') + ' ' + (item.textContent || '');
          var show = !term || haystack.toLowerCase().indexOf(term) !== -1;
          item.classList.toggle('hidden', !show);
          if (show) visible += 1;
        });
        if (empty) empty.classList.toggle('hidden', visible !== 0);
        if (counter) counter.textContent = String(visible);
      }
      input.addEventListener('input', apply);
      apply();
    });
  }

  // 素材库：点选/取消、计数、清空；选中态写在 data-selected，样式由 clarity-theme.css 负责
  function initAssetPicker() {
    var assets = Array.from(document.querySelectorAll('[data-ce-asset]'));
    if (!assets.length) return;
    var counters = Array.from(document.querySelectorAll('[data-ce-asset-count]'));
    var clearButton = document.querySelector('[data-ce-asset-clear]');

    function count() {
      return assets.filter(function (asset) { return asset.dataset.selected === 'true'; }).length;
    }
    function sync() {
      var total = String(count());
      counters.forEach(function (node) { node.textContent = total; });
    }
    assets.forEach(function (asset) {
      asset.addEventListener('click', function () {
        var on = asset.dataset.selected === 'true';
        asset.dataset.selected = on ? 'false' : 'true';
        asset.setAttribute('aria-pressed', on ? 'false' : 'true');
        sync();
      });
    });
    if (clearButton) {
      clearButton.addEventListener('click', function () {
        assets.forEach(function (asset) {
          asset.dataset.selected = 'false';
          asset.setAttribute('aria-pressed', 'false');
        });
        sync();
      });
    }
    sync();
  }

  // 文件夹单选：一次只亮一个
  function initFolders() {
    var folders = Array.from(document.querySelectorAll('[data-ce-folder]'));
    if (!folders.length) return;
    folders.forEach(function (folder) {
      folder.addEventListener('click', function () {
        folders.forEach(function (other) { other.dataset.on = 'false'; });
        folder.dataset.on = 'true';
      });
    });
  }

  ready(function () {
    initFlyouts();
    initSearch();
    initHeaderMenus();
    initFeedback();
    initMediaPicker();
    initPhotoReveal();
    initReveal();
    initWordCount();
    initEditorTools();
    initTagEditor();
    initSwitches();
    initTableFilter();
    initBulk();
    initLiveSearch();
    initAssetPicker();
    initFolders();
  });
})();
