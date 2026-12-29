/**
 * 观澜台命令面板（⌘K / Ctrl+K）
 * - 纯前端：无后端、无外部依赖，只用 JquanUI 原子类 + Phosphor 图标
 * - 打开即给「最近访问 + 快捷动作」，输入后搜全部页面与动作
 * - 文案双语内置（不依赖 textMap），按 documentElement.lang 选择，切换语言后重新打开即生效
 * - 侧栏自动补一个搜索入口；403/404/500/login/signup 无侧栏，只用快捷键
 */
(function () {
  var IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  var RECENT_KEY = 'gl-command-recent';

  var groupLabels = {
    Workspace: { en: 'Workspace', zh: '工作区' },
    Content: { en: 'Content', zh: '内容' },
    Commerce: { en: 'Commerce', zh: '交易' },
    Administration: { en: 'Administration', zh: '配置' },
    Platform: { en: 'Platform', zh: '平台' },
    People: { en: 'People', zh: '成员' }
  };

  var PAGES = [
    ['Overview', '总览', 'home.html', 'squares-four', 'Workspace'],
    ['States', '状态库', 'states.html', 'layout', 'Workspace'],
    ['Growth cockpit', '增长驾驶舱', 'dashboard-preview.html', 'globe-hemisphere-west', 'Workspace'],
    ['Content library', '内容库', 'list.html', 'stack', 'Content'],
    ['Articles', '文章', 'list.html?type=article', 'newspaper', 'Content'],
    ['Products', '产品', 'list.html?type=product', 'package', 'Content'],
    ['Categories', '栏目', 'categories.html', 'folder-open', 'Content'],
    ['Forms', '表单', 'forms.html', 'textbox', 'Content'],
    ['Inquiries', '询盘', 'inquiries.html', 'chat-circle-text', 'Content'],
    ['Single pages', '单页内容', 'single.html', 'file-dashed', 'Content'],
    ['Media library', '媒体库', 'media-library.html', 'images-square', 'Content'],
    ['Review queue', '审核队列', 'review-queue.html', 'list-checks', 'Content'],
    ['Taxonomy', '分类与标签', 'tags.html', 'tree-structure', 'Content'],
    ['SEO & redirects', 'SEO 与重定向', 'seo.html', 'magnifying-glass', 'Content'],
    ['Orders', '订单', 'orders.html', 'shopping-cart', 'Commerce'],
    ['Quotes', '报价单', 'quote.html', 'file-text', 'Commerce'],
    ['Accounts', '客户', 'accounts.html', 'identification-badge', 'Commerce'],
    ['Banners', '轮播与广告位', 'banners.html', 'images', 'Administration'],
    ['Links', '友情链接', 'links.html', 'link-simple', 'Administration'],
    ['Templates', '模板文件', 'templates.html', 'code', 'Administration'],
    ['Billing', '账单', 'billing.html', 'receipt', 'Administration'],
    ['Workspace settings', '工作区设置', 'settings.html', 'sliders-horizontal', 'Administration'],
    ['Audit log', '审计日志', 'audit-log.html', 'clock-counter-clockwise', 'Administration'],
    ['Task center', '任务中心', 'task-center.html', 'list-checks', 'Administration'],
    ['Recycle bin', '回收站', 'recycle-bin.html', 'trash', 'Administration'],
    ['Import & export', '导入导出', 'import-export.html', 'arrows-left-right', 'Administration'],
    ['Notifications', '通知', 'notifications.html', 'bell', 'Administration'],
    ['Data sources', '数据源', 'sources.html', 'database', 'Platform'],
    ['API keys', 'API 密钥', 'api-keys.html', 'key', 'Platform'],
    ['System health', '系统健康', 'system-health.html', 'pulse', 'Platform'],
    ['Integrations', '应用集成', 'integrations.html', 'puzzle-piece', 'Platform'],
    ['Members', '成员', 'members.html', 'user-list', 'People'],
    ['Permissions', '权限', 'permissions.html', 'shield-checkered', 'People'],
    ['Security', '安全', 'security.html', 'lock-key', 'People'],
    ['Profile', '个人资料', 'profile.html', 'user', 'People']
  ].map(function (row) {
    return { en: row[0], zh: row[1], href: row[2], icon: row[3], group: row[4], kind: 'go' };
  });

  function tapAction(selector) {
    var el = document.querySelector(selector);
    if (el) el.click();
    return !!el;
  }

  var ACTIONS = [
    {
      en: 'New article', zh: '新建文章', icon: 'note-pencil', group: 'Action', kind: 'go', href: 'editor.html'
    },
    {
      // 这三个动作不依赖页面控件，任何一页都能用：演示时最容易被点名"你还能干什么"
      en: 'Print this page', zh: '打印当前页', icon: 'printer', group: 'Action', kind: 'do',
      run: function () { window.print(); return true; }
    },
    {
      en: 'Copy page link', zh: '复制当前页链接', icon: 'link', group: 'Action', kind: 'do',
      run: function () {
        var url = location.href.split('?')[0];
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(
            function () { toast(copy().copied); },
            function () { toast(url); }
          );
        } else {
          toast(url);
        }
        return true;
      }
    },
    {
      en: 'Back to top', zh: '回到顶部', icon: 'arrow-up', group: 'Action', kind: 'do',
      run: function () {
        var box = document.querySelector('.gl-content');
        if (box && box.scrollTo) box.scrollTo({ top: 0, behavior: 'smooth' });
        else if (box) box.scrollTop = 0;
        return true;
      }
    },
    {
      en: 'Toggle light / dark theme', zh: '切换深浅主题', icon: 'moon-stars', group: 'Action', kind: 'do',
      run: function () { return tapAction('[data-gl-theme-toggle]'); }
    },
    {
      en: 'Switch to English', zh: '切换到英文', icon: 'translate', group: 'Action', kind: 'do',
      run: function () { return tapAction('[data-gl-locale="en-US"]'); }
    },
    {
      en: 'Switch to Chinese', zh: '切换到中文', icon: 'translate', group: 'Action', kind: 'do',
      run: function () { return tapAction('[data-gl-locale="zh-CN"]'); }
    }
  ];

  // 动作执行后的轻提示：面板已经关闭，反馈必须挂在 body 上
  function toast(message) {
    var box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.className = 'gl-card fixed bottom-6 left-1/2 z-[120] -translate-x-1/2 px-4 py-2.5 text-sm font-bold text-ink';
    box.textContent = message;
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 2400);
  }

  var COPY = {
    zh: {
      placeholder: '搜索页面，或输入动作…',
      empty: '没有匹配结果',
      hint: '↑↓ 选择 · ↵ 打开 · esc 关闭',
      idleHint: '共 {n} 条命令 · 输入即筛选',
      copied: '链接已复制',
      recent: '最近访问',
      actions: '快捷动作',
      pages: '页面',
      action: '动作',
      trigger: '搜索页面',
      shortcut: IS_MAC ? '⌘K' : 'Ctrl K'
    },
    en: {
      placeholder: 'Search pages or type an action…',
      empty: 'No matches',
      hint: '↑↓ to move · ↵ to open · esc to close',
      idleHint: '{n} commands · type to filter',
      copied: 'Link copied',
      recent: 'Recent',
      actions: 'Quick actions',
      pages: 'Pages',
      action: 'Action',
      trigger: 'Search pages',
      shortcut: IS_MAC ? '⌘K' : 'Ctrl K'
    }
  };

  function lang() {
    return (document.documentElement.lang || 'zh-CN').indexOf('en') === 0 ? 'en' : 'zh';
  }
  function copy() { return COPY[lang()]; }
  function idleHint() {
    var c = copy();
    return c.idleHint.replace('{n}', String(PAGES.length + ACTIONS.length));
  }
  function name(entry) { return lang() === 'en' ? entry.en : entry.zh; }
  function label(group) {
    var l = groupLabels[group];
    if (l) return l[lang()];
    return group === 'Action' ? copy().action : group;
  }

  var overlay = null;
  var items = [];
  var active = 0;

  function readRecent() {
    try {
      var list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (error) { return []; }
  }
  function pushRecent(href) {
    try {
      var list = readRecent().filter(function (item) { return item !== href; });
      list.unshift(href);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 3)));
    } catch (error) {}
  }
  function recentEntries() {
    return readRecent().map(function (href) {
      return PAGES.filter(function (p) { return p.href === href; })[0];
    }).filter(Boolean);
  }

  function matches(entry, term) {
    var t = term.toLowerCase();
    return (
      entry.en.toLowerCase().indexOf(t) >= 0 ||
      entry.zh.indexOf(term) >= 0 ||
      (entry.href || '').toLowerCase().indexOf(t) >= 0 ||
      label(entry.group).indexOf(term) >= 0
    );
  }

  function rowsFor(term) {
    if (!term) {
      var rows = [];
      var recent = recentEntries();
      if (recent.length) {
        rows.push({ label: copy().recent });
        recent.forEach(function (entry) { rows.push({ entry: entry }); });
      }
      rows.push({ label: copy().actions });
      ACTIONS.forEach(function (entry) { rows.push({ entry: entry }); });
      return rows;
    }
    return PAGES.concat(ACTIONS)
      .filter(function (entry) { return matches(entry, term); })
      .map(function (entry) { return { entry: entry }; });
  }

  function itemClass(on) {
    return 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ' +
      (on ? 'bg-primary/10 text-primary' : 'text-muted hover:bg-primary/10 hover:text-primary');
  }

  function render(rows, root, empty) {
    root.innerHTML = '';
    items = [];
    if (!rows.length) {
      var none = document.createElement('p');
      none.className = 'px-3 py-6 text-center text-sm text-muted';
      none.textContent = empty;
      root.appendChild(none);
      return;
    }
    rows.forEach(function (row) {
      if (row.label) {
        var heading = document.createElement('p');
        heading.className = 'px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-[0.08em] text-muted';
        heading.textContent = row.label;
        root.appendChild(heading);
        return;
      }
      var entry = row.entry;
      var index = items.length;
      items.push(entry);
      var node = document.createElement(entry.kind === 'go' ? 'a' : 'button');
      if (entry.kind === 'go') node.href = entry.href;
      else node.type = 'button';
      node.className = itemClass(index === active);
      node.setAttribute('data-item', String(index));
      node.innerHTML =
        '<i class="ph ph-' + entry.icon + ' text-lg"></i>' +
        '<span class="min-w-0 flex-1 truncate text-left">' + name(entry) + '</span>' +
        '<span class="shrink-0 text-xs font-normal text-faint">' + label(entry.group) + '</span>';
      node.addEventListener('click', function (event) {
        event.preventDefault();
        run(entry);
      });
      root.appendChild(node);
    });
  }

  function highlight(root) {
    root.querySelectorAll('[data-item]').forEach(function (el) {
      var on = Number(el.getAttribute('data-item')) === active;
      el.className = itemClass(on);
      if (on && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function run(entry) {
    if (entry.kind === 'go') {
      pushRecent(entry.href);
      window.location.href = entry.href;
      return;
    }
    close();
    setTimeout(function () { entry.run(); }, 40);
  }

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    items = [];
    active = 0;
    document.removeEventListener('keydown', onGlobalKey, true);
  }

  function open() {
    if (overlay) return;
    var c = copy();
    overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-[95] flex items-start justify-center bg-[rgba(28,_32,_64,0.32)] px-4 pt-[12vh] backdrop-blur-sm';
    overlay.innerHTML =
      '<div class="gl-panel w-full max-w-xl overflow-hidden">' +
      '<div class="flex items-center gap-3 border-b border-line px-4 py-3">' +
      '<i class="ph ph-magnifying-glass text-lg text-faint"></i>' +
      '<input type="text" class="w-full bg-transparent text-sm font-bold text-ink outline-none placeholder:text-faint" data-input />' +
      '<span class="gl-chip bg-surface-soft text-faint">esc</span>' +
      '</div>' +
      '<div class="max-h-[336px] space-y-0.5 overflow-y-auto p-2" data-list></div>' +
      '<div class="flex items-center justify-between border-t border-line px-4 py-2 text-xs text-faint"><span data-hint></span><span>' +
      c.shortcut +
      '</span></div>' +
      '</div>';
    document.body.appendChild(overlay);

    var input = overlay.querySelector('[data-input]');
    var list = overlay.querySelector('[data-list]');
    var hint = overlay.querySelector('[data-hint]');
    input.placeholder = c.placeholder;
    hint.textContent = idleHint();

    active = 0;
    render(rowsFor(''), list, c.empty);

    input.addEventListener('input', function () {
      var term = input.value.trim();
      active = 0;
      hint.textContent = term ? c.hint : idleHint();
      render(rowsFor(term), list, c.empty);
    });

    input.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        active = Math.min(active + 1, items.length - 1);
        highlight(list);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        active = Math.max(active - 1, 0);
        highlight(list);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (items[active]) run(items[active]);
      }
    });

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });

    document.addEventListener('keydown', onGlobalKey, true);
    input.focus();
  }

  function onGlobalKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  }

  document.addEventListener('keydown', function (event) {
    var key = event.key ? event.key.toLowerCase() : '';
    if (key === 'k' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      overlay ? close() : open();
    }
  });

  // 侧栏补一个搜索入口（无侧栏的页面只用快捷键）
  document.addEventListener('DOMContentLoaded', function () {
    var sidebar = document.querySelector('.gl-sidebar');
    if (!sidebar || sidebar.querySelector('[data-gl-command]')) return;
    var c = copy();
    var button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('data-gl-command', '1');
    button.className =
      'hidden size-10 items-center justify-center rounded-full bg-white/80 text-faint shadow-[0_16px_40px_rgba(86,_103,_214,0.12)] transition-colors hover:text-primary lg:inline-flex';
    button.setAttribute('title', c.trigger + ' (' + c.shortcut + ')');
    button.setAttribute('aria-label', c.trigger);
    button.innerHTML = '<i class="ph ph-magnifying-glass text-xl"></i>';
    button.addEventListener('click', open);
    var anchor = sidebar.lastElementChild;
    if (anchor && anchor.parentNode === sidebar) sidebar.insertBefore(button, anchor);
    else sidebar.appendChild(button);
  });
})();
