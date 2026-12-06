(function () {
  var GL = window.GuanlanData;
  var page = (window.location.pathname.split('/').pop() || 'home.html').toLowerCase();

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function isVideoAsset(source) {
    return /^data:video\//i.test(String(source || '')) || /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(String(source || ''));
  }

  function mediaPreviewMarkup(source, poster, alt) {
    if (!source) return '<span class="flex size-full items-center justify-center text-xs font-bold text-faint"><i class="ph ph-image mr-2 text-xl"></i>暂无素材</span>';
    if (isVideoAsset(source)) {
      return '<video class="gl-banner-media" src="' + escapeHTML(source) + '"' + (poster ? ' poster="' + escapeHTML(poster) + '"' : '') + ' muted loop playsinline controls></video>';
    }
    return '<img class="gl-banner-media" src="' + escapeHTML(source) + '" alt="' + escapeHTML(alt || '') + '">';
  }

  function setState(element, state) {
    if (element) element.dataset.state = state;
  }

  function param(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function iconFor(type) {
    return { article: 'ph-newspaper bg-orange', product: 'ph-package bg-sky', announcement: 'ph-megaphone bg-violet' }[type] || 'ph-file-text bg-violet';
  }

  function toast(message, tone) {
    var host = document.getElementById('gl-toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'gl-toast-host';
      host.className = 'fixed bottom-6 right-6 z-50 grid max-w-sm gap-2';
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    var item = document.createElement('div');
    item.className = 'gl-panel flex items-start gap-3 px-4 py-3 text-sm font-bold text-ink shadow-soft';
    item.innerHTML = '<i class="ph ' + (tone === 'error' ? 'ph-warning-circle text-rose' : 'ph-check-circle text-mint') + ' text-lg"></i><span>' + escapeHTML(message) + '</span>';
    host.appendChild(item);
    window.setTimeout(function () {
      item.classList.add('opacity-0');
      window.setTimeout(function () { item.remove(); }, 240);
    }, 3200);
  }

  function closeDialog() {
    var dialog = document.querySelector('[data-gl-dialog]');
    if (dialog) dialog.remove();
  }

  function openDialog(options) {
    closeDialog();
    var overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4';
    overlay.setAttribute('data-gl-dialog', '');
    var actions = (options.actions || []).map(function (action, index) {
      return '<button type="button" class="' + (action.tone === 'danger' ? 'gl-action-soft text-rose' : (action.primary ? 'gl-action' : 'gl-action-soft')) + '" data-gl-dialog-action="' + index + '">' + escapeHTML(action.label) + '</button>';
    }).join('');
    var hasCancel = (options.actions || []).some(function (action) {
      return /^(cancel|取消)$/i.test(String(action.label || '').trim());
    });
    overlay.innerHTML = '<section role="dialog" aria-modal="true" class="gl-panel w-full max-w-md p-6"><div class="mb-4 flex items-start justify-between gap-4"><div><p class="gl-label mb-2">' + escapeHTML(options.kicker || 'Action') + '</p><h2 class="text-xl font-black text-ink">' + escapeHTML(options.title || 'Confirm') + '</h2></div><button type="button" class="gl-icon-button" data-gl-dialog-close aria-label="Close"><i class="ph ph-x"></i></button></div><div class="text-sm leading-7 text-muted">' + (options.body || '') + '</div><div class="mt-6 flex flex-wrap justify-end gap-2">' + actions + (hasCancel ? '' : '<button type="button" class="gl-action-soft" data-gl-dialog-close>Cancel</button>') + '</div></section>';
    document.body.appendChild(overlay);
    overlay.querySelectorAll('[data-gl-dialog-close]').forEach(function (button) {
      button.addEventListener('click', closeDialog);
    });
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeDialog();
    });
    overlay.querySelectorAll('[data-gl-dialog-action]').forEach(function (button) {
      button.addEventListener('click', function () {
        var action = options.actions[Number(button.getAttribute('data-gl-dialog-action'))];
        closeDialog();
        if (action && action.run) action.run();
      });
    });
    var first = overlay.querySelector('.gl-action, .gl-action-soft');
    if (first) first.focus();
    return overlay;
  }

  function confirmAction(title, body, run, label) {
    openDialog({
      kicker: 'Please confirm',
      title: title,
      body: body,
      actions: [{ label: label || 'Confirm', tone: 'danger', run: run }, { label: 'Cancel' }]
    });
  }

  function setupNavigationFlyouts() {
    var groups = Array.from(document.querySelectorAll('.gl-nav-group'));
    var closeDelay = 140;

    function closeAll(except) {
      groups.forEach(function (group) {
        if (group === except) return;
        var menu = group.querySelector('.gl-flyout-menu');
        var trigger = group.querySelector('.gl-nav-icon');
        if (menu) {
          menu.hidden = true;
          menu.classList.add('hidden');
        }
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        setState(group, 'closed');
      });
    }

    groups.forEach(function (group) {
      var menu = group.querySelector('.gl-flyout-menu');
      var trigger = group.querySelector('.gl-nav-icon');
      if (!menu) return;
      var closeTimer = null;

      function cancelClose() {
        if (closeTimer !== null) {
          window.clearTimeout(closeTimer);
          closeTimer = null;
        }
      }

      function setOpen(open) {
        cancelClose();
        if (open) closeAll(group);
        menu.hidden = !open;
        menu.classList.toggle('hidden', !open);
        if (trigger) trigger.setAttribute('aria-expanded', String(open));
        setState(group, open ? 'open' : 'closed');
      }

      function scheduleClose() {
        cancelClose();
        closeTimer = window.setTimeout(function () { setOpen(false); }, closeDelay);
      }

      setOpen(false);
      group.addEventListener('mouseenter', function () { setOpen(true); });
      group.addEventListener('mouseleave', scheduleClose);
      menu.addEventListener('mouseenter', function () { cancelClose(); setOpen(true); });
      group.addEventListener('focusin', function () { setOpen(true); });
      group.addEventListener('focusout', function () {
        cancelClose();
        window.setTimeout(function () {
          if (!group.contains(document.activeElement)) scheduleClose();
        }, 0);
      });
    });
  }

  function setupFeatureNavigation() {
    var pageGroups = {
      'dashboard-preview.html': 'workspace',
      'home.html': 'workspace',
      'list.html': 'content',
      'detail.html': 'studio',
      'form.html': 'studio',
      'import-export.html': 'content',
      'media-library.html': 'content',
      'review-queue.html': 'content',
      'recycle-bin.html': 'content',
      'category.html': 'admin',
      'banner.html': 'admin',
      'forms.html': 'admin',
      'form-fields.html': 'admin',
      'form-data.html': 'admin',
      'model-new.html': 'admin',
      'model-fields.html': 'admin',
      'model-designer.html': 'admin',
      'members.html': 'admin',
      'config.html': 'admin',
      'settings.html': 'admin',
      'permissions.html': 'admin',
      'audit-log.html': 'admin',
      'notifications.html': 'admin',
      'profile.html': 'admin',
      'task-center.html': 'admin'
    };
    var groupByTrigger = {
      'dashboard-preview.html': 'workspace',
      'home.html': 'workspace',
      'list.html': 'content',
      'form.html': 'studio',
      'settings.html': 'admin'
    };
    var linkSets = {
      workspace: [
        ['dashboard-preview.html', 'ph-gauge', '运营总览'],
        ['home.html', 'ph-house', '工作台'],
        ['list.html', 'ph-stack', '内容库']
      ],
      content: [
        ['list.html', 'ph-files', '全部内容'],
        ['list.html?type=article', 'ph-newspaper', '文章管理'],
        ['list.html?type=product', 'ph-package', '产品管理'],
        ['import-export.html', 'ph-arrows-left-right', '导入导出']
      ],
      studio: [
        ['form.html', 'ph-file-plus', '新建内容'],
        ['detail.html', 'ph-file-text', '内容详情']
      ],
      admin: [
        ['config.html', 'ph-globe-hemisphere-west', '全局配置'],
        ['category.html', 'ph-tree-structure', '栏目管理'],
        ['banner.html', 'ph-images-square', '轮播图'],
        ['forms.html', 'ph-clipboard-text', '自定义表单'],
        ['form-fields.html?form=FRM-001', 'ph-shapes', '表单字段构建'],
        ['form-data.html', 'ph-tray', '表单数据'],
        ['model-new.html', 'ph-brackets-curly', '模型管理'],
        ['model-fields.html?model=article', 'ph-list-dashes', '模型字段构建'],
        ['members.html', 'ph-users-three', '会员中心'],
        ['permissions.html', 'ph-shield-check', '权限与角色'],
        ['audit-log.html', 'ph-clock-counter-clockwise', '操作日志']
      ]
    };
    document.querySelectorAll('.gl-nav-icon').forEach(function (icon) {
      icon.classList.remove('gl-nav-active');
      icon.removeAttribute('aria-current');
    });
    document.querySelectorAll('.gl-flyout-menu').forEach(function (menu) {
      var group = menu.closest('.gl-nav-group');
      var trigger = group && group.querySelector('.gl-nav-icon');
      if (!trigger) return;
      var groupKey = groupByTrigger[trigger.getAttribute('href')];
      if (!groupKey) return;
      if (pageGroups[page] === groupKey) {
        trigger.classList.add('gl-nav-active');
        trigger.setAttribute('aria-current', 'page');
      }
      if (groupKey === 'admin') menu.classList.add('gl-flyout-menu-docked');
      var links = linkSets[groupKey];
      links.forEach(function (item) {
        if (menu.querySelector('a[href="' + item[0] + '"]')) return;
        var link = document.createElement('a');
        link.href = item[0];
        link.className = 'gl-flyout-menu-link';
        link.setAttribute('role', 'menuitem');
        link.innerHTML = '<i class="ph ' + item[1] + '"></i>' + item[2];
        menu.appendChild(link);
      });
      if (groupKey === 'workspace') {
        var isZh = /^zh/i.test(document.documentElement.lang || '');
        [
          ['dashboard-preview.html', '运营总览', 'Operations overview'],
          ['home.html', '工作台', 'Workspace home'],
          ['list.html', '内容库', 'Content library']
        ].forEach(function (entry) {
          var link = menu.querySelector('a[href="' + entry[0] + '"]');
          var text = link && Array.from(link.childNodes).filter(function (node) { return node.nodeType === 3; })[0];
          if (text) text.nodeValue = isZh ? entry[1] : entry[2];
        });
      }
      menu.querySelectorAll('a[href]').forEach(function (link) {
        if (link.getAttribute('href').split('?')[0] === page) {
          link.classList.add('gl-flyout-menu-active');
          link.setAttribute('aria-current', 'page');
        }
      });
    });
  }

  function initHome() {
    if (page !== 'home.html') return;
    var buttons = Array.from(document.querySelectorAll('.gl-content button, .gl-header button'));
    buttons.forEach(function (button) {
      var text = button.textContent.trim();
      var icons = Array.from(button.querySelectorAll('i')).map(function (icon) { return icon.className; }).join(' ');
      if (icons.indexOf('ph-plus') >= 0) button.addEventListener('click', function () { window.location.href = 'form.html'; });
      if (icons.indexOf('ph-magnifying-glass') >= 0) button.addEventListener('click', function () { window.location.href = 'list.html'; });
      if (text === 'View all' || text === '查看全部') button.addEventListener('click', function () { window.location.href = 'list.html'; });
    });
    var auth = GL && GL.auth();
    var greeting = document.querySelector('.gl-section-title span.text-primary');
    if (auth && greeting) greeting.textContent = auth.name.split(' ')[0];
  }

  function initList() {
    if (page !== 'list.html') return;
    var content = document.querySelector('.gl-content');
    var table = content && content.querySelector('.gl-table');
    var tbody = table && table.querySelector('tbody');
    if (!tbody || !GL) return;

    var search = content.querySelector('input[type="search"]');
    var typeSelect = content.querySelector('select[aria-label="内容类型"]');
    var statusSelect = content.querySelector('select[aria-label="状态"]');
    var ownerSelect = content.querySelector('select[aria-label="负责人"]');
    var dateInput = content.querySelector('input[aria-label="更新时间"]');
    var bulkBar = content.querySelector('[data-gl-bulk-bar]');
    var selectAll = table.querySelector('[data-gl-select-all]');
    var state = {
      q: '',
      type: typeSelect ? typeSelect.value || 'all' : 'all',
      status: statusSelect ? statusSelect.value || 'any' : 'any',
      owner: ownerSelect ? ownerSelect.value || 'any' : 'any',
      date: '',
      page: 1,
      size: 6
    };
    if (param('type') && typeSelect) {
      state.type = param('type');
      typeSelect.value = state.type;
    }

    function syncTabs() {
      Array.from(content.querySelectorAll('.gl-link-tabs .gl-link-tab')).forEach(function (tab) {
        var target = tab.getAttribute('href') || '';
        tab.classList.toggle('gl-link-tab-active', target === 'list.html' + (state.type === 'all' ? '' : '?type=' + state.type));
      });
    }

    function filtered() {
      var query = state.q.trim().toLowerCase();
      return GL.records().filter(function (record) {
        if (state.type !== 'all' && record.type !== state.type) return false;
        if (state.status !== 'any' && record.status !== state.status) return false;
        if (state.owner !== 'any' && record.owner !== state.owner) return false;
        if (state.date && String(record.updatedAt).slice(0, 10) !== state.date) return false;
        if (!query) return true;
        return [record.title, record.id, GL.user(record.owner).name, GL.typeLabel(record.type)].join(' ').toLowerCase().indexOf(query) >= 0;
      });
    }

    function syncChips(all, article, product) {
      content.querySelectorAll('.gl-chip').forEach(function (chip) {
        var text = chip.textContent;
        if (/All items|全部项目/.test(text)) chip.innerHTML = '<i class="ph ph-check-circle"></i>All items · ' + all;
        if (/Articles|文章/.test(text)) chip.innerHTML = '<i class="ph ph-newspaper"></i>Articles · ' + article;
        if (/Products|产品/.test(text)) chip.innerHTML = '<i class="ph ph-package"></i>Products · ' + product;
      });
    }

    function render() {
      syncTabs();
      var all = GL.records();
      var rows = filtered();
      var pages = Math.max(1, Math.ceil(rows.length / state.size));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * state.size;
      var visible = rows.slice(start, start + state.size);

      tbody.innerHTML = visible.map(function (record) {
        var status = GL.statusInfo(record.status);
        var owner = GL.user(record.owner);
        var icon = iconFor(record.type);
        return '<tr data-gl-row class="gl-table-row">' +
          '<td class="px-5 py-4"><input type="checkbox" data-gl-row-select data-id="' + escapeHTML(record.id) + '" aria-label="选择 ' + escapeHTML(record.title) + '" class="size-4 accent-primary"></td>' +
          '<td class="px-5 py-4"><div class="flex items-center gap-3"><span class="gl-icon size-9 ' + icon.split(' ')[1] + '"><i class="ph ' + icon.split(' ')[0] + '"></i></span><div><a href="detail.html?id=' + encodeURIComponent(record.id) + '" class="font-bold text-ink hover:text-primary">' + escapeHTML(record.title) + '</a><p class="mt-1 text-xs text-muted">' + escapeHTML(record.id) + ' · ' + record.sections + ' sections</p></div></div></td>' +
          '<td class="px-5 py-4">' + GL.typeLabel(record.type) + '</td>' +
          '<td class="px-5 py-4"><span class="gl-status ' + status.tone + '"><i class="ph ' + status.icon + '"></i>' + status.label + '</span></td>' +
          '<td class="px-5 py-4">' + escapeHTML(owner.name) + '</td>' +
          '<td class="px-5 py-4">' + escapeHTML(record.updated) + '</td>' +
          '<td class="px-5 py-4 text-right"><button type="button" class="text-xl text-faint hover:text-primary" title="更多操作" data-gl-row-menu="' + escapeHTML(record.id) + '"><i class="ph ph-dots-three"></i></button></td>' +
          '</tr>';
      }).join('') || '<tr><td colspan="7" class="px-5 py-12 text-center text-sm text-muted"><i class="ph ph-magnifying-glass mr-2"></i>没有符合当前筛选条件的内容。</td></tr>';

      var counts = all.reduce(function (acc, record) {
        acc.all += 1;
        if (record.type === 'article') acc.article += 1;
        if (record.type === 'product') acc.product += 1;
        return acc;
      }, { all: 0, article: 0, product: 0 });
      syncChips(counts.all, counts.article, counts.product);
      if (selectAll) {
        selectAll.checked = false;
        selectAll.indeterminate = false;
      }
      updateBulk();

      var footer = content.querySelector('.gl-table-wrap') && content.querySelector('.gl-table-wrap').nextElementSibling;
      if (footer && footer.tagName === 'DIV') {
        var total = rows.length;
        var range = total ? (start + 1) + '-' + Math.min(start + state.size, total) : '0';
        var pageButtons = '';
        for (var index = 1; index <= pages; index += 1) {
          pageButtons += index === state.page
            ? '<span class="grid size-10 place-items-center rounded-xl bg-primary text-sm font-bold text-white">' + index + '</span>'
            : '<button type="button" class="gl-action-soft size-10 p-0" data-gl-page="' + index + '">' + index + '</button>';
        }
        footer.innerHTML = '<p class="text-xs text-muted">Showing <strong class="text-ink">' + range + '</strong> of ' + total + ' items</p>' +
          '<div class="flex items-center gap-2"><button type="button" class="gl-action-soft size-10 p-0" data-gl-page="' + (state.page - 1) + '" ' + (state.page === 1 ? 'disabled' : '') + ' title="上一页"><i class="ph ph-caret-left"></i></button>' + pageButtons +
          '<button type="button" class="gl-action-soft size-10 p-0" data-gl-page="' + (state.page + 1) + '" ' + (state.page === pages ? 'disabled' : '') + ' title="下一页"><i class="ph ph-caret-right"></i></button></div>';
      }
    }

    function updateBulk() {
      if (!bulkBar) return;
      var checked = Array.from(tbody.querySelectorAll('[data-gl-row-select]')).filter(function (box) { return box.checked; });
      var count = checked.length;
      setState(bulkBar, count ? 'selected' : 'empty');
      var label = bulkBar.querySelector('[data-gl-selected-count]');
      if (label) label.textContent = count + ' selected';
      var feedback = bulkBar.querySelector('[data-gl-bulk-feedback]');
      if (feedback) feedback.textContent = count ? count + (count === 1 ? ' item' : ' items') + ' ready for a bulk action.' : 'Select items to enable bulk actions.';
      bulkBar.querySelectorAll('[data-gl-bulk-action]').forEach(function (button) { button.disabled = count === 0; });
      if (selectAll) {
        var total = tbody.querySelectorAll('[data-gl-row-select]').length;
        selectAll.checked = count > 0 && count === total;
        selectAll.indeterminate = count > 0 && count < total;
      }
    }

    function selectedIds() {
      return Array.from(tbody.querySelectorAll('[data-gl-row-select]')).filter(function (box) { return box.checked; }).map(function (box) { return box.getAttribute('data-id'); });
    }

    function selectedRecords() {
      return GL.records().filter(function (record) { return selectedIds().indexOf(record.id) >= 0; });
    }

    function rowMenu(id) {
      var record = GL.find(id);
      if (!record) return;
      openDialog({
        kicker: record.id,
        title: record.title,
        body: '<p>' + escapeHTML(record.summary) + '</p><p class="mt-3 text-xs"><strong class="text-ink">' + GL.typeLabel(record.type) + '</strong> · ' + GL.statusInfo(record.status).label + ' · ' + escapeHTML(GL.user(record.owner).name) + '</p>',
        actions: [
          { label: 'Open', primary: true, run: function () { window.location.href = 'detail.html?id=' + encodeURIComponent(id); } },
          { label: 'Edit', run: function () { window.location.href = 'form.html?id=' + encodeURIComponent(id); } },
          { label: 'Duplicate', run: function () {
            var list = GL.records();
            var copy = Object.assign({}, record, { id: 'CNT-' + (2000 + Math.floor(Math.random() * 900)), title: record.title + ' (copy)', status: 'draft', updated: 'Just now', updatedAt: new Date().toISOString() });
            list.unshift(copy);
            GL.saveRecords(list);
            render();
            toast('Duplicated as ' + copy.id);
          } },
          { label: 'Archive', run: function () {
            var list = GL.records().map(function (item) { return item.id === id ? Object.assign({}, item, { status: 'archived' }) : item; });
            GL.saveRecords(list);
            render();
            toast('Archived ' + id);
          } },
          { label: 'Delete', tone: 'danger', run: function () { removeRecords([id]); } }
        ]
      });
    }

    function removeRecords(ids) {
      var list = GL.records().filter(function (record) { return ids.indexOf(record.id) < 0; });
      var deleted = GL.records().filter(function (record) { return ids.indexOf(record.id) >= 0; }).map(function (record) {
        return { id: record.id, title: record.title, type: record.type, deletedBy: record.owner, deletedAt: 'Just now', daysLeft: 30 };
      });
      GL.saveRecords(list);
      GL.saveRecycle(GL.recycle().concat(deleted));
      render();
      toast(ids.length + ' item' + (ids.length === 1 ? '' : 's') + ' moved to recycle bin');
    }

    search && search.addEventListener('input', function () { state.q = search.value; state.page = 1; render(); });
    typeSelect && typeSelect.addEventListener('change', function () { state.type = typeSelect.value; state.page = 1; render(); });
    statusSelect && statusSelect.addEventListener('change', function () { state.status = statusSelect.value; state.page = 1; render(); });
    ownerSelect && ownerSelect.addEventListener('change', function () { state.owner = ownerSelect.value; state.page = 1; render(); });
    dateInput && dateInput.addEventListener('change', function () { state.date = dateInput.value; state.page = 1; render(); });

    table.addEventListener('change', function (event) {
      if (event.target.matches('[data-gl-select-all]')) {
        tbody.querySelectorAll('[data-gl-row-select]').forEach(function (box) { box.checked = event.target.checked; });
      }
      updateBulk();
    });

    bulkBar && bulkBar.addEventListener('click', function (event) {
      var action = event.target.closest('[data-gl-bulk-action]');
      if (!action || action.disabled) return;
      var ids = selectedIds();
      if (!ids.length) return;
      var name = action.getAttribute('data-gl-bulk-action');
      if (name === 'Archive') {
        var list = GL.records().map(function (record) { return ids.indexOf(record.id) >= 0 ? Object.assign({}, record, { status: 'archived' }) : record; });
        GL.saveRecords(list); render(); toast('Archived ' + ids.length + ' items');
      }
      if (name === 'Assign') {
        var assigned = GL.records().map(function (record) { return ids.indexOf(record.id) >= 0 ? Object.assign({}, record, { owner: 'alex', updated: 'Just now', updatedAt: new Date().toISOString() }) : record; });
        GL.saveRecords(assigned); render(); toast('Assigned ' + ids.length + ' items to Alex Wu');
      }
      if (name === 'Delete') {
        confirmAction('Delete ' + ids.length + ' item' + (ids.length === 1 ? '' : 's') + '?', '内容会进入回收站，30 天内可以恢复。', function () { removeRecords(ids.map(function (id) { return id; })); }, 'Move to recycle bin');
      }
    });

    content.addEventListener('click', function (event) {
      var menuButton = event.target.closest('[data-gl-row-menu]');
      if (menuButton) { rowMenu(menuButton.getAttribute('data-gl-row-menu')); return; }
      var pageButton = event.target.closest('[data-gl-page]');
      if (pageButton && !pageButton.disabled) {
        var next = Number(pageButton.getAttribute('data-gl-page'));
        var totalPages = Math.max(1, Math.ceil(filtered().length / state.size));
        state.page = Math.min(Math.max(1, next), totalPages);
        render();
      }
    });

    var exportButton = Array.from(content.querySelectorAll('.gl-toolbar button')).filter(function (button) { return /ph-download-simple/.test(button.innerHTML); })[0];
    if (exportButton) exportButton.addEventListener('click', function () {
      GL.downloadCSV('guanlan-content.csv', filtered());
      toast('Export prepared · ' + filtered().length + ' rows');
    });

    render();
  }

  function initForm() {
    if (page !== 'form.html') return;
    var form = document.getElementById('content-form');
    if (!form || !GL) return;
    var title = document.getElementById('title');
    var summary = document.getElementById('summary');
    var body = document.getElementById('body');
    var type = document.getElementById('type');
    var owner = document.getElementById('owner');
    var headerActions = form.closest('.gl-content').querySelector('.gl-toolbar .flex');
    var currentId = param('id');
    var dirty = false;

    if (currentId) {
      var existing = GL.find(currentId);
      if (existing) {
        title.value = existing.title;
        summary.value = existing.summary;
        body.value = GL.bodyFor(existing).join('\n\n');
        if (type) type.value = GL.typeLabel(existing.type);
        if (owner) owner.value = existing.owner;
        var heading = form.closest('.gl-content').querySelector('.gl-section-title');
        if (heading) heading.textContent = 'Edit ' + existing.id;
      }
    }

    var hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = 'record-id';
    hidden.value = currentId || '';
    form.appendChild(hidden);

    var previewButton = document.createElement('button');
    previewButton.type = 'button';
    previewButton.className = 'gl-action-soft';
    previewButton.innerHTML = '<i class="ph ph-eye"></i><span>Preview</span>';
    headerActions.appendChild(previewButton);

    var publishButton = document.createElement('button');
    publishButton.type = 'button';
    publishButton.className = 'gl-action';
    publishButton.innerHTML = '<i class="ph ph-paper-plane-tilt"></i><span>Publish</span>';
    headerActions.appendChild(publishButton);

    var dirtyChip = document.createElement('span');
    dirtyChip.className = 'gl-chip bg-amber/15 text-orange hidden';
    dirtyChip.innerHTML = '<i class="ph ph-circle-dashed"></i>Unsaved changes';
    headerActions.insertBefore(dirtyChip, headerActions.firstChild);

    function previewCard() {
      var aside = form.querySelector('aside');
      return aside ? aside.querySelector('h3') : null;
    }

    function updatePreview() {
      var heading = previewCard();
      if (!heading) return;
      heading.textContent = title.value.trim() || 'Untitled record';
      var lead = heading.nextElementSibling;
      if (lead) lead.textContent = summary.value.trim() || 'Add a summary to preview the card.';
      var footer = form.querySelector('aside .gl-panel .border-t span');
      if (footer) footer.textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      var read = form.querySelector('aside .gl-panel .border-t span');
      if (read) {
        var words = (body.value.trim().split(/\s+/).length + summary.value.trim().split(/\s+/).length);
        read.textContent = Math.max(1, Math.round(words / 220)) + ' min read';
      }
    }

    function markDirty() {
      dirty = true;
      dirtyChip.classList.remove('hidden');
      updatePreview();
    }

    form.addEventListener('input', markDirty);
    form.addEventListener('change', markDirty);

    function clearErrors() {
      form.querySelectorAll('[data-gl-error]').forEach(function (node) { node.remove(); });
      [title, summary, body].forEach(function (field) {
        if (!field) return;
        field.removeAttribute('aria-invalid');
        field.classList.remove('ring-2', 'ring-rose/30');
      });
    }

    function fieldError(field, message) {
      if (!field) return;
      field.setAttribute('aria-invalid', 'true');
      field.classList.add('ring-2', 'ring-rose/30');
      var note = document.createElement('p');
      note.className = 'mt-2 text-xs font-bold text-rose';
      note.setAttribute('data-gl-error', '');
      note.textContent = message;
      field.parentElement.appendChild(note);
    }

    function validate(mode) {
      clearErrors();
      var errors = 0;
      if (title.value.trim().length < 4) { fieldError(title, '标题至少需要 4 个字符。'); errors += 1; }
      if (mode === 'publish' && summary.value.trim().length < 10) { fieldError(summary, '摘要至少需要 10 个字符。'); errors += 1; }
      if (mode === 'publish' && body.value.trim().length < 20) { fieldError(body, '正文至少需要 20 个字符。'); errors += 1; }
      return errors === 0;
    }

    function save(mode) {
      if (!validate(mode)) { toast('请先修正表单中的错误。', 'error'); return; }
      var list = GL.records();
      var id = hidden.value || 'CNT-' + (2000 + Math.floor(Math.random() * 900));
      var status = mode === 'publish' ? 'published' : 'draft';
      var record = {
        id: id,
        title: title.value.trim(),
        type: (type && type.value ? type.value : 'Article').toLowerCase(),
        status: status,
        owner: owner && owner.value ? owner.value : 'mina',
        updated: 'Just now',
        updatedAt: new Date().toISOString(),
        sections: Math.max(3, body.value.trim().split(/\n\s*\n/).length + 2),
        summary: summary.value.trim()
      };
      var index = list.findIndex(function (item) { return item.id === id; });
      if (index >= 0) list[index] = Object.assign({}, list[index], record);
      else list.unshift(record);
      GL.saveRecords(list);
      hidden.value = id;
      dirty = false;
      dirtyChip.classList.add('hidden');
      if (mode === 'publish') {
        toast('Published ' + id);
        window.setTimeout(function () { window.location.href = 'detail.html?id=' + encodeURIComponent(id); }, 700);
      } else {
        toast('Draft saved · ' + id);
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      save('draft');
    });

    publishButton.addEventListener('click', function () { save('publish'); });
    previewButton.addEventListener('click', function () {
      openDialog({
        kicker: 'Preview',
        title: title.value.trim() || 'Untitled record',
        body: '<p class="text-xs font-bold text-primary">' + escapeHTML(type ? type.value : 'Article') + '</p><p class="mt-3 text-base leading-8 text-ink">' + escapeHTML(summary.value.trim() || 'No summary yet.') + '</p><div class="mt-4 whitespace-pre-line text-sm leading-7 text-muted">' + escapeHTML(body.value.trim() || 'No body yet.') + '</div>',
        actions: [{ label: 'Close', primary: true }]
      });
    });

    updatePreview();
  }

  function initDetail() {
    if (page !== 'detail.html') return;
    if (!GL) return;
    var content = document.querySelector('.gl-content');
    var heading = content && content.querySelector('.gl-section-title');
    if (!heading) return;
    var id = param('id') || 'CNT-2038';
    var record = GL.find(id);
    if (!record) record = GL.records()[0];
    if (!record) return;

    heading.textContent = record.title;
    var lead = heading.nextElementSibling;
    if (lead) lead.textContent = record.summary;
    var breadcrumb = content.querySelector('.mb-5.flex.text-sm.text-muted span:last-child');
    if (breadcrumb) breadcrumb.textContent = record.title;
    var chips = content.querySelectorAll('.gl-toolbar .gl-chip');
    if (chips[0]) chips[0].textContent = record.id;

    var statusChip = content.querySelector('.gl-toolbar .gl-status');
    if (statusChip) {
      var info = GL.statusInfo(record.status);
      statusChip.className = 'gl-status ' + info.tone;
      statusChip.innerHTML = '<i class="ph ' + info.icon + '"></i>' + info.label;
    }

    content.querySelectorAll('a[href^="form.html"]').forEach(function (link) {
      link.setAttribute('href', 'form.html?id=' + encodeURIComponent(record.id));
    });

    var cards = content.querySelectorAll('.gl-card');
    if (cards[0]) {
      cards[0].querySelector('.gl-label').textContent = 'Sections';
      cards[0].querySelector('.gl-number').textContent = String(record.sections);
      cards[0].querySelector('p:last-child').textContent = 'Structured fields';
    }
    if (cards[1]) {
      cards[1].querySelector('.gl-label').textContent = 'Status';
      cards[1].querySelector('.gl-number').textContent = GL.statusInfo(record.status).label;
      cards[1].querySelector('p:last-child').textContent = 'Editorial workflow';
    }
    if (cards[2]) {
      cards[2].querySelector('.gl-label').textContent = 'Owner';
      cards[2].querySelector('.gl-number').textContent = GL.user(record.owner).name.split(' ')[0];
      cards[2].querySelector('p:last-child').textContent = GL.user(record.owner).role;
    }

    var headerActions = content.querySelector('.gl-toolbar .flex.items-center.gap-3');
    if (headerActions) {
      var workflow = document.createElement('button');
      workflow.type = 'button';
      workflow.className = 'gl-action-soft';
      var label = record.status === 'review' ? 'Approve & publish' : (record.status === 'published' ? 'Unpublish' : 'Submit for review');
      workflow.innerHTML = '<i class="ph ' + (record.status === 'review' ? 'ph-check' : (record.status === 'published' ? 'ph-arrow-counter-clockwise' : 'ph-paper-plane-tilt')) + '"></i><span>' + label + '</span>';
      workflow.addEventListener('click', function () {
        var next = record.status === 'review' ? 'published' : (record.status === 'published' ? 'draft' : 'review');
        var list = GL.records().map(function (item) { return item.id === record.id ? Object.assign({}, item, { status: next, updated: 'Just now', updatedAt: new Date().toISOString() }) : item; });
        GL.saveRecords(list);
        var updated = GL.find(record.id);
        var info = GL.statusInfo(updated.status);
        statusChip.className = 'gl-status ' + info.tone;
        statusChip.innerHTML = '<i class="ph ' + info.icon + '"></i>' + info.label;
        if (cards[1]) cards[1].querySelector('.gl-number').textContent = info.label;
        workflow.innerHTML = '<i class="ph ph-check"></i><span>' + (updated.status === 'review' ? 'Approve & publish' : (updated.status === 'published' ? 'Unpublish' : 'Submit for review')) + '</span>';
        record = updated;
        toast('Status changed to ' + info.label);
      });
      headerActions.insertBefore(workflow, headerActions.firstChild);
    }

    var share = Array.from(content.querySelectorAll('.gl-toolbar button')).filter(function (button) { return /ph-share-network/.test(button.innerHTML); })[0];
    if (share) share.addEventListener('click', function () {
      var url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(function () {});
      toast('Share link copied to clipboard');
    });

    var bodySection = document.createElement('section');
    bodySection.className = 'gl-form-section mt-5';
    var paragraphs = GL.bodyFor(record).map(function (paragraph) { return '<p class="text-sm leading-8 text-muted">' + escapeHTML(paragraph) + '</p>'; }).join('');
    bodySection.innerHTML = '<div class="mb-5 flex items-start gap-3"><span class="gl-icon bg-sky"><i class="ph ph-article"></i></span><div><h2 class="text-lg font-black text-ink">Content body</h2><p class="mt-1 text-xs text-muted">' + escapeHTML(record.id) + ' · ' + record.sections + ' sections</p></div></div><div class="grid gap-4">' + paragraphs + '</div>';
    content.appendChild(bodySection);
  }

  function initRecycle() {
    if (page !== 'recycle-bin.html') return;
    if (!GL) return;
    var content = document.querySelector('.gl-content');
    var tbody = content.querySelector('.gl-table tbody');
    if (!tbody) return;

    function render() {
      var items = GL.recycle();
      tbody.innerHTML = items.map(function (item) {
        return '<tr class="gl-table-row"><td class="px-5 py-4"><input type="checkbox" class="size-4 accent-primary" aria-label="选择 ' + escapeHTML(item.title) + '"></td>' +
          '<td class="px-5 py-4"><div class="flex items-center gap-3"><span class="gl-icon size-9 bg-rose"><i class="ph ' + (item.type === 'product' ? 'ph-package' : 'ph-file-text') + '"></i></span><div><p class="font-bold text-ink">' + escapeHTML(item.title) + '</p><p class="mt-1 text-xs text-muted">' + GL.typeLabel(item.type) + ' · ' + escapeHTML(item.id) + '</p></div></div></td>' +
          '<td class="px-5 py-4">' + escapeHTML(GL.user(item.deletedBy).name) + '</td><td class="px-5 py-4">' + escapeHTML(item.deletedAt) + '</td><td class="px-5 py-4">' + item.daysLeft + ' days</td>' +
          '<td class="px-5 py-4 text-right"><div class="flex flex-wrap justify-end gap-2"><button type="button" class="gl-action-soft px-3 py-2 text-xs" data-gl-restore="' + escapeHTML(item.id) + '"><i class="ph ph-arrow-counter-clockwise"></i>Restore</button><button type="button" class="gl-action-soft px-3 py-2 text-xs text-rose" data-gl-purge="' + escapeHTML(item.id) + '"><i class="ph ph-trash"></i>Delete</button></div></td></tr>';
      }).join('') || '<tr><td colspan="6" class="px-5 py-12 text-center text-sm text-muted">回收站是空的。</td></tr>';
      var chip = Array.from(content.querySelectorAll('.gl-chip')).filter(function (node) { return node.textContent.indexOf('items') >= 0; })[0];
      if (chip) chip.innerHTML = '<i class="ph ph-trash"></i>' + items.length + ' items';
    }

    function restore(id) {
      var item = GL.recycle().filter(function (entry) { return entry.id === id; })[0];
      if (!item) return;
      var record = { id: item.id, title: item.title, type: item.type, status: 'draft', owner: item.deletedBy, updated: 'Restored just now', updatedAt: new Date().toISOString(), sections: 3, summary: '从回收站恢复的内容，请补充摘要后重新提交。' };
      GL.saveRecords(GL.records().concat(record));
      GL.saveRecycle(GL.recycle().filter(function (entry) { return entry.id !== id; }));
      render();
      toast('Restored ' + item.title);
    }

    function purge(id) {
      var item = GL.recycle().filter(function (entry) { return entry.id === id; })[0];
      confirmAction('Delete permanently?', escapeHTML(item ? item.title : id) + ' 将无法恢复。', function () {
        GL.saveRecycle(GL.recycle().filter(function (entry) { return entry.id !== id; }));
        render();
        toast('Permanently deleted');
      }, 'Delete permanently');
    }

    content.addEventListener('click', function (event) {
      var restoreButton = event.target.closest('[data-gl-restore]');
      if (restoreButton) return restore(restoreButton.getAttribute('data-gl-restore'));
      var purgeButton = event.target.closest('[data-gl-purge]');
      if (purgeButton) return purge(purgeButton.getAttribute('data-gl-purge'));
    });

    var empty = content.querySelector('.gl-toolbar button');
    if (empty) empty.addEventListener('click', function () {
      confirmAction('Empty recycle bin?', '回收站中的 ' + GL.recycle().length + ' 项内容会被永久删除。', function () {
        GL.saveRecycle([]);
        render();
        toast('Recycle bin emptied');
      }, 'Empty recycle bin');
    });

    render();
  }

  function initAuthLogin() {
    if (page !== 'login.html') return;
    var form = document.querySelector('.gl-auth-card form');
    if (!form) return;
    form.setAttribute('novalidate', '');
    var email = form.querySelector('#login-email');
    var password = form.querySelector('#login-password');
    var card = form.closest('.gl-auth-card');

    var demo = document.createElement('div');
    demo.className = 'mb-5 rounded-2xl border border-primary/15 bg-primary/5 p-4 text-xs leading-6 text-muted';
    demo.innerHTML = '<p class="font-bold text-ink">Demo workspace</p><p>mina@guanlan.co / guanlan-demo</p><button type="button" class="gl-action-soft mt-3 px-3 py-2 text-xs" data-gl-demo-fill>Use demo account</button>';
    form.insertBefore(demo, form.firstChild);
    demo.querySelector('[data-gl-demo-fill]').addEventListener('click', function () {
      email.value = 'mina@guanlan.co';
      password.value = 'guanlan-demo';
      toast('Demo credentials filled');
    });

    Array.from(card.querySelectorAll('a')).forEach(function (link) {
      if (/Forgot password|忘记密码/.test(link.textContent)) link.addEventListener('click', function (event) {
        event.preventDefault();
        toast('Password reset link sent to your demo email');
      });
    });
    var google = Array.from(card.querySelectorAll('button')).filter(function (button) { return /ph-google-logo/.test(button.innerHTML); })[0];
    if (google) google.addEventListener('click', function () { toast('Google SSO is simulated in this demo'); });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      form.querySelectorAll('[data-gl-error]').forEach(function (node) { node.remove(); });
      if (!email.value || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
        var note = document.createElement('p');
        note.className = 'mt-2 text-xs font-bold text-rose';
        note.setAttribute('data-gl-error', '');
        note.textContent = '请输入有效的邮箱地址。';
        email.parentElement.appendChild(note);
        return;
      }
      if (password.value.length < 6) {
        var note2 = document.createElement('p');
        note2.className = 'mt-2 text-xs font-bold text-rose';
        note2.setAttribute('data-gl-error', '');
        note2.textContent = '密码至少需要 6 个字符。';
        password.parentElement.appendChild(note2);
        return;
      }
      if (GL) GL.signIn(email.value);
      var button = form.querySelector('button[type="submit"]');
      if (button) button.disabled = true;
      toast('Signed in · loading workspace');
      window.setTimeout(function () { window.location.href = 'home.html'; }, 900);
    });
  }

  function initAuthSignup() {
    if (page !== 'signup.html') return;
    var form = document.querySelector('.gl-auth-card form');
    if (!form) return;
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = form.querySelector('#signup-name');
      var email = form.querySelector('#signup-email');
      var password = form.querySelector('#signup-password');
      var workspace = form.querySelector('#signup-workspace');
      var terms = form.querySelector('input[type="checkbox"]');
      if (!name.value.trim() || !workspace.value.trim()) { toast('请填写姓名和工作区名称。', 'error'); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) { toast('请输入有效的工作邮箱。', 'error'); return; }
      if (password.value.length < 8) { toast('密码至少需要 8 个字符。', 'error'); return; }
      if (!terms.checked) { toast('请先同意条款和隐私政策。', 'error'); return; }
      toast('Workspace created · ' + workspace.value.trim());
      window.setTimeout(function () { window.location.href = 'login.html'; }, 900);
    });
  }

  function initImport() {
    if (page !== 'import-export.html') return;
    var content = document.querySelector('.gl-content');
    if (!content) return;
    var validate = Array.from(content.querySelectorAll('button')).filter(function (button) { return /ph-arrows-clockwise/.test(button.innerHTML); })[0];
    if (!validate) return;
    validate.addEventListener('click', function () {
      var existing = content.querySelector('[data-gl-import-preview]');
      if (existing) existing.remove();
      var section = document.createElement('section');
      section.className = 'gl-form-section mt-5';
      section.setAttribute('data-gl-import-preview', '');
      section.innerHTML = '<div class="mb-5 flex flex-wrap items-start justify-between gap-3"><div class="flex items-start gap-3"><span class="gl-icon bg-mint"><i class="ph ph-table"></i></span><div><h2 class="text-lg font-black text-ink">Preview & validation</h2><p class="mt-1 text-xs text-muted">6 rows detected · 4 ready · 2 need review</p></div></div><span class="gl-chip bg-amber/15 text-orange"><i class="ph ph-warning"></i>2 issues</span></div><div class="gl-table-wrap"><table class="gl-table"><thead class="gl-table-head"><tr><th class="px-5 py-4">Row</th><th class="px-5 py-4">Title</th><th class="px-5 py-4">Type</th><th class="px-5 py-4">Validation</th></tr></thead><tbody><tr class="gl-table-row"><td class="px-5 py-4">1</td><td class="px-5 py-4">Q4 Launch Brief</td><td class="px-5 py-4">Article</td><td class="px-5 py-4"><span class="gl-status bg-mint/12 text-mint"><i class="ph ph-check-circle"></i>Ready</span></td></tr><tr class="gl-table-row"><td class="px-5 py-4">2</td><td class="px-5 py-4">Atlas Metrics</td><td class="px-5 py-4">Product</td><td class="px-5 py-4"><span class="gl-status bg-mint/12 text-mint"><i class="ph ph-check-circle"></i>Ready</span></td></tr><tr class="gl-table-row"><td class="px-5 py-4">3</td><td class="px-5 py-4">Untitled record</td><td class="px-5 py-4">Article</td><td class="px-5 py-4"><span class="gl-status bg-rose/10 text-rose"><i class="ph ph-x-circle"></i>Missing title</span></td></tr><tr class="gl-table-row"><td class="px-5 py-4">4</td><td class="px-5 py-4">Northline case</td><td class="px-5 py-4">Article</td><td class="px-5 py-4"><span class="gl-status bg-mint/12 text-mint"><i class="ph ph-check-circle"></i>Ready</span></td></tr><tr class="gl-table-row"><td class="px-5 py-4">5</td><td class="px-5 py-4">Regional pricing</td><td class="px-5 py-4">Product</td><td class="px-5 py-4"><span class="gl-status bg-amber/15 text-orange"><i class="ph ph-warning"></i>Owner missing</span></td></tr><tr class="gl-table-row"><td class="px-5 py-4">6</td><td class="px-5 py-4">Release notes</td><td class="px-5 py-4">Announcement</td><td class="px-5 py-4"><span class="gl-status bg-mint/12 text-mint"><i class="ph ph-check-circle"></i>Ready</span></td></tr></tbody></table></div><div class="mt-5 flex flex-wrap gap-2"><button type="button" class="gl-action"><i class="ph ph-check"></i><span>Import 4 ready rows</span></button><button type="button" class="gl-action-soft"><i class="ph ph-download-simple"></i><span>Download error report</span></button></div>';
      content.appendChild(section);
      var importButton = Array.from(section.querySelectorAll('button')).filter(function (button) { return /ph-check/.test(button.innerHTML); })[0];
      if (importButton) importButton.addEventListener('click', function () { toast('Imported 4 rows · 2 issues kept for review'); });
      toast('Validation finished · 2 rows need review', 'error');
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function initSettings() {
    if (page !== 'settings.html') return;
    var save = document.querySelector('.gl-toolbar button');
    if (save) save.addEventListener('click', function () { toast('Workspace configuration saved'); });
  }

  function initNotifications() {
    if (page !== 'notifications.html') return;
    var mark = document.querySelector('.gl-toolbar button');
    if (mark) mark.addEventListener('click', function () {
      toast('All notifications marked as read');
      var unread = document.querySelector('.gl-number');
      if (unread) unread.textContent = '0';
    });
  }

  function initProfile() {
    if (page !== 'profile.html') return;
    var buttons = Array.from(document.querySelectorAll('.gl-content button'));
    buttons.forEach(function (button) {
      var text = button.textContent.trim();
      if (/Save|Update|保存|更新/.test(text)) button.addEventListener('click', function () { toast(text + ' · demo saved'); });
    });
  }

  function initSecondaryPages() {
    if (page === 'dashboard-preview.html') {
      var bell = document.querySelector('button[aria-label="通知"]');
      if (bell) bell.addEventListener('click', function () { window.location.href = 'notifications.html'; });
      Array.from(document.querySelectorAll('button')).forEach(function (button) {
        if (/Detail|See all|查看|全部/.test(button.textContent)) button.addEventListener('click', function () { window.location.href = 'list.html'; });
      });
    }

    if (page === 'media-library.html') {
      var upload = document.querySelector('.gl-toolbar button');
      if (upload) upload.addEventListener('click', function () {
        var input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,video/*,.pdf';
        input.multiple = true;
        input.addEventListener('change', function () {
          toast(input.files.length + ' demo asset(s) queued for upload');
        });
        input.click();
      });
    }

    if (page === 'model-designer.html' || page === 'permissions.html') {
      var save = document.querySelector('.gl-toolbar .gl-action');
      if (save) save.addEventListener('click', function () {
        toast(page === 'permissions.html' ? 'Role policy saved' : 'Content model schema saved');
      });
    }

    if (page === 'permissions.html') {
      ['[data-gl-permission-matrix]', '[data-gl-role-assigner]'].forEach(function (selector) {
        var container = document.querySelector(selector);
        if (container) container.classList.add('min-w-0', 'overflow-x-auto');
      });
    }

    if (page === 'review-queue.html') {
      var queueSettings = Array.from(document.querySelectorAll('.gl-toolbar button')).filter(function (button) { return /ph-sliders-horizontal/.test(button.innerHTML); })[0];
      if (queueSettings) queueSettings.addEventListener('click', function () { toast('Review queue routing updated for this workspace'); });
    }

    if (page === 'audit-log.html') initAudit();

    if (page === '500.html') {
      var reload = document.querySelector('[data-gl-reload]');
      if (reload) reload.addEventListener('click', function () { window.location.reload(); });
    }
  }

  function initAudit() {
    var root = document.querySelector('[data-gl-audit-timeline]');
    var search = document.querySelector('input[type="search"]');
    var actor = document.querySelector('select');
    var filters = Array.from(document.querySelectorAll('.gl-toolbar button')).filter(function (button) { return /ph-faders/.test(button.innerHTML); })[0];
    var exportButton = Array.from(document.querySelectorAll('.gl-toolbar button')).filter(function (button) { return /ph-download-simple/.test(button.innerHTML); })[0];

    function visibleItems() {
      if (!root) return [];
      var query = (search && search.value || '').trim().toLowerCase();
      var actorValue = actor && actor.value !== 'All actors' ? actor.value.toLowerCase() : '';
      return Array.from(root.children).filter(function (item) {
        var text = item.textContent.toLowerCase();
        return (!query || text.indexOf(query) >= 0) && (!actorValue || text.indexOf(actorValue) >= 0);
      });
    }

    function applyFilters() {
      if (!root) return;
      var query = (search && search.value || '').trim().toLowerCase();
      var actorValue = actor && actor.value !== 'All actors' ? actor.value.toLowerCase() : '';
      Array.from(root.children).forEach(function (item) {
        var text = item.textContent.toLowerCase();
        item.hidden = Boolean((query && text.indexOf(query) < 0) || (actorValue && text.indexOf(actorValue) < 0));
      });
      toast(visibleItems().length + ' audit events shown');
    }

    if (search) search.addEventListener('input', applyFilters);
    if (filters) filters.addEventListener('click', applyFilters);
    if (exportButton) exportButton.addEventListener('click', function () {
      if (!root) return;
      var rows = [['event', 'detail']].concat(visibleItems().map(function (item) {
        return [item.textContent.trim().replace(/\s+/g, ' ').slice(0, 120), 'audit'];
      }));
      var csv = rows.map(function (row) { return row.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'guanlan-audit-log.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
      toast('Audit log exported as CSV');
    });
  }

  function editorDialog(title, fields, initial, onSave) {
    var draft = {};
    fields.forEach(function (field) {
      draft[field.key] = initial && initial[field.key] !== undefined ? initial[field.key] : (field.value !== undefined ? field.value : '');
    });
    var body = '<div class="grid gap-4">' + fields.map(function (field) {
      var value = draft[field.key];
      var control;
      if (field.type === 'select') {
        control = '<select class="gl-select" data-gl-edit="' + field.key + '">' + (field.options || []).map(function (option) {
          return '<option value="' + escapeHTML(option.value) + '"' + (String(value) === String(option.value) ? ' selected' : '') + '>' + escapeHTML(option.label) + '</option>';
        }).join('') + '</select>';
      } else if (field.type === 'textarea') {
        control = '<textarea class="gl-input min-h-24 resize-y" data-gl-edit="' + field.key + '">' + escapeHTML(value) + '</textarea>';
      } else if (field.type === 'checkbox') {
        control = '<label class="flex items-center gap-3 rounded-xl border border-line/70 bg-white/60 px-3 py-3 text-sm font-bold text-ink"><input type="checkbox" class="size-4 accent-primary" data-gl-edit="' + field.key + '"' + (value ? ' checked' : '') + '>' + escapeHTML(field.hint || '启用') + '</label>';
      } else if (field.type === 'media') {
        control = '<div class="rounded-2xl border border-line/70 bg-white/70 p-3" data-gl-media-field="' + field.key + '"><div class="relative mb-3 flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-ink/5" data-gl-media-preview>' + mediaPreviewMarkup(value, initial && initial.poster, field.alt) + '</div><div class="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"><input class="gl-input" type="url" data-gl-media-url="' + field.key + '" value="' + escapeHTML(value) + '" placeholder="粘贴图片或视频 URL"><label class="gl-action-soft cursor-pointer justify-center px-3 py-2 text-xs"><i class="ph ph-upload-simple"></i>本地上传<input class="sr-only" type="file" accept="image/*,video/*" data-gl-media-file="' + field.key + '"></label></div><input type="hidden" data-gl-edit="' + field.key + '" value="' + escapeHTML(value) + '"><p class="mt-2 text-[11px] leading-5 text-muted">支持 JPG、PNG、WebP、MP4、WebM；本地上传建议小于 2.5MB，超出后请使用素材链接。</p></div>';
      } else {
        control = '<input class="gl-input" type="' + (field.type || 'text') + '" data-gl-edit="' + field.key + '" value="' + escapeHTML(value) + '" placeholder="' + escapeHTML(field.placeholder || '') + '">';
      }
      var holder = field.type === 'media' ? 'div' : 'label';
      return '<' + holder + ' class="block"><span class="gl-field-label">' + escapeHTML(field.label) + '</span>' + control + '</' + holder + '>';
    }).join('') + '</div>';
    var overlay = openDialog({
      kicker: 'CMS editor',
      title: title,
      body: body,
      actions: [{ label: '保存', primary: true, run: function () { onSave(draft); } }]
    });
    overlay.querySelectorAll('[data-gl-edit]').forEach(function (control) {
      control.addEventListener('input', function () {
        draft[control.getAttribute('data-gl-edit')] = control.type === 'checkbox' ? control.checked : control.value;
      });
      control.addEventListener('change', function () {
        draft[control.getAttribute('data-gl-edit')] = control.type === 'checkbox' ? control.checked : control.value;
      });
    });
    overlay.querySelectorAll('[data-gl-media-field]').forEach(function (wrap) {
      var key = wrap.getAttribute('data-gl-media-field');
      var urlInput = wrap.querySelector('[data-gl-media-url]');
      var fileInput = wrap.querySelector('[data-gl-media-file]');
      var hidden = wrap.querySelector('[data-gl-edit="' + key + '"]');
      var preview = wrap.querySelector('[data-gl-media-preview]');

      function applyMedia(source) {
        var trimmed = String(source || '').trim();
        draft[key] = trimmed;
        if (hidden) hidden.value = trimmed;
        if (preview) preview.innerHTML = mediaPreviewMarkup(trimmed, draft.poster, '素材预览');
        if (urlInput && urlInput.value !== trimmed) urlInput.value = trimmed;
      }

      if (urlInput) urlInput.addEventListener('input', function () { applyMedia(urlInput.value); });
      if (fileInput) fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (file.size > 2.5 * 1024 * 1024) {
          toast('本地素材超过 2.5MB，请压缩后重试或改用素材链接。', 'error');
          fileInput.value = '';
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          applyMedia(String(reader.result || ''));
          toast('本地素材已载入预览，保存后写入演示数据');
        };
        reader.onerror = function () { toast('素材读取失败，请换一个文件或使用链接。', 'error'); };
        reader.readAsDataURL(file);
      });
    });
  }

  function initDashboard() {
    if (page !== 'dashboard-preview.html') return;
    var records = GL ? GL.records() : [];
    var submissions = GL ? GL.submissions() : [];
    var published = records.filter(function (record) { return record.status === 'published'; }).length;
    var review = records.filter(function (record) { return record.status === 'review'; }).length;
    var pending = submissions.filter(function (item) { return item.status === 'new'; }).length;
    var values = { visits: 24318, review: review, submissions: pending, published: published };
    Object.keys(values).forEach(function (key) {
      var node = document.querySelector('[data-gl-kpi="' + key + '"]');
      if (node) node.textContent = key === 'visits' ? values[key].toLocaleString('en-US') : values[key];
    });

    var exportButton = document.querySelector('[data-gl-dashboard-export]');
    if (exportButton) exportButton.addEventListener('click', function () {
      if (GL) GL.downloadCSV('guanlan-dashboard.csv', records);
      else toast('Dashboard export prepared');
    });

    var canvas = document.getElementById('dashboard-globe');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0;
    var height = 0;
    var reduceMotion = false;
    var nodes = [
      { lat: 31, lon: 121, color: '#846BFF' },
      { lat: 50, lon: 8, color: '#64C8FF' },
      { lat: 37, lon: -77, color: '#FFC84A' },
      { lat: -23, lon: -46, color: '#4DD0A8' },
      { lat: 43, lon: -79, color: '#FF6F86' },
      { lat: 1, lon: 103, color: '#64C8FF' },
      { lat: 52, lon: 13, color: '#846BFF' }
    ];

    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(lat, lon, rotation, cx, cy, radius) {
      var la = lat * Math.PI / 180;
      var lo = lon * Math.PI / 180 + rotation;
      return {
        x: cx + Math.cos(la) * Math.sin(lo) * radius,
        y: cy - Math.sin(la) * radius,
        z: Math.cos(la) * Math.cos(lo)
      };
    }

    function draw(now) {
      if (!width || !height) {
        resize();
        window.requestAnimationFrame(draw);
        return;
      }
      var t = reduceMotion ? 0 : now;
      var cx = width / 2;
      var cy = height / 2 + 8;
      var radius = Math.min(width * 0.31, height * 0.45);
      var rotation = t * 0.00016;
      ctx.clearRect(0, 0, width, height);

      var halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.7);
      halo.addColorStop(0, 'rgba(132,107,255,0.16)');
      halo.addColorStop(0.55, 'rgba(100,200,255,0.07)');
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.7, 0, Math.PI * 2);
      ctx.fill();

      var sphere = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.08, cx, cy, radius * 1.05);
      sphere.addColorStop(0, 'rgba(255,255,255,0.98)');
      sphere.addColorStop(0.38, 'rgba(226,235,255,0.82)');
      sphere.addColorStop(0.72, 'rgba(166,184,247,0.55)');
      sphere.addColorStop(1, 'rgba(112,130,232,0.12)');
      ctx.fillStyle = sphere;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.44)';
      for (var i = -4; i <= 4; i += 1) {
        var y = cy + (i / 5) * radius;
        var rx = Math.sqrt(Math.max(0, 1 - Math.pow(i / 5, 2))) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, y, rx, rx * 0.14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      for (var m = 0; m < 8; m += 1) {
        var phase = rotation + m * Math.PI / 8;
        var stretch = Math.max(0.01, Math.abs(Math.sin(phase))) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy, stretch, radius, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.lineWidth = 1.4;
      nodes.forEach(function (node, index) {
        var point = project(node.lat, node.lon, rotation, cx, cy, radius);
        if (point.z <= 0.02) return;
        var next = project(nodes[(index + 1) % nodes.length].lat, nodes[(index + 1) % nodes.length].lon, rotation, cx, cy, radius);
        if (next.z > 0.02) {
          ctx.strokeStyle = 'rgba(132,107,255,' + (0.08 + point.z * 0.14) + ')';
          ctx.beginPath();
          ctx.moveTo(point.x, point.y);
          ctx.quadraticCurveTo((point.x + next.x) / 2, Math.min(point.y, next.y) - 24, next.x, next.y);
          ctx.stroke();
        }
        var pulse = reduceMotion ? 1 : 0.72 + Math.sin(t * 0.002 + index) * 0.24;
        ctx.fillStyle = node.color + '22';
        ctx.beginPath();
        ctx.arc(point.x, point.y, 8 + pulse * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.arc(point.x - 0.8, point.y - 0.8, 1.1, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      var ring = ctx.createLinearGradient(cx - radius * 1.3, cy, cx + radius * 1.3, cy);
      ring.addColorStop(0, 'rgba(132,107,255,0)');
      ring.addColorStop(0.45, 'rgba(132,107,255,0.55)');
      ring.addColorStop(1, 'rgba(100,200,255,0.18)');
      ctx.strokeStyle = ring;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.32, radius * 0.42, -0.36, 0, Math.PI * 2);
      ctx.stroke();
      var orbit = -0.36 + (t * 0.00035);
      var ox = cx + Math.cos(orbit) * radius * 1.32;
      var oy = cy + Math.sin(orbit) * radius * 0.42;
      ctx.fillStyle = '#846BFF';
      ctx.beginPath();
      ctx.arc(ox, oy, 3, 0, Math.PI * 2);
      ctx.fill();

      for (var p = 0; p < 12; p += 1) {
        var angle = p * Math.PI / 6 + rotation * 0.5;
        var px = cx + Math.cos(angle) * radius * (1.18 + (p % 3) * 0.08);
        var py = cy + Math.sin(angle) * radius * (0.5 + (p % 2) * 0.12);
        ctx.fillStyle = 'rgba(132,107,255,' + (0.12 + (p % 3) * 0.08) + ')';
        ctx.beginPath();
        ctx.arc(px, py, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) window.requestAnimationFrame(draw);
    }

    resize();
    draw(0);
    if (window.ResizeObserver) new window.ResizeObserver(function () {
      resize();
      if (reduceMotion) draw(window.performance.now());
    }).observe(canvas);
    window.addEventListener('resize', resize);
  }

  function initCategories() {
    if (page !== 'category.html') return;
    var tbody = document.querySelector('[data-gl-category-rows]');
    if (!tbody) return;
    var search = document.querySelector('input[type="search"]');
    var collapsed = {};

    function childrenOf(list, id) {
      return list.filter(function (item) { return item.parent === id; }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    }

    function descendantsOf(list, id) {
      var result = [];
      var walk = function (parentId) {
        childrenOf(list, parentId).forEach(function (child) { result.push(child.id); walk(child.id); });
      };
      walk(id);
      return result;
    }

    function rowHTML(item, depth, childCount, parentName, modelLabel) {
      var indent = depth === 1 ? 'gl-tree-child' : (depth >= 2 ? 'gl-tree-grandchild' : '');
      var depthBadge = depth === 0 ? '' : '<span class="gl-status ' + (depth === 1 ? 'bg-primary/10 text-primary' : 'bg-sky/12 text-sky') + '">' + (depth === 1 ? '二级' : '三级') + '</span>';
      var toggle = childCount ? '<button type="button" class="gl-tree-toggle" data-cat-expand="' + escapeHTML(item.id) + '" aria-label="展开或收起子栏目"><i class="ph ' + (collapsed[item.id] ? 'ph-caret-right' : 'ph-caret-down') + '"></i></button>' : '<span class="inline-flex size-6 shrink-0"></span>';
      var icon = depth === 0 ? '<span class="gl-icon size-8 bg-violet/12 text-violet"><i class="ph ph-folders"></i></span>' : '<i class="ph ph-folder text-faint"></i>';
      return '<tr class="gl-table-row" data-category-id="' + escapeHTML(item.id) + '"><td class="px-5 py-4"><div class="flex items-center gap-3 ' + indent + '">' + toggle + icon + '<div class="min-w-0"><div class="flex flex-wrap items-center gap-2"><p class="font-bold text-ink">' + escapeHTML(item.name) + '</p>' + depthBadge + '</div><p class="mt-1 text-xs text-muted">' + escapeHTML(item.slug) + ' · ' + (parentName ? escapeHTML(parentName) + ' / ' : '') + escapeHTML(item.id) + '</p></div></div></td><td class="px-5 py-4">' + escapeHTML(modelLabel) + '</td><td class="px-5 py-4">' + item.count + '</td><td class="px-5 py-4"><span class="gl-status ' + (item.status === 'enabled' ? 'bg-mint/12 text-mint' : 'bg-faint/15 text-muted') + '">' + (item.status === 'enabled' ? '启用' : '停用') + '</span></td><td class="px-5 py-4 text-right"><div class="flex flex-wrap justify-end gap-2"><button type="button" class="gl-action-soft px-3 py-2 text-xs" data-cat-edit="' + escapeHTML(item.id) + '"><i class="ph ph-pencil-simple"></i>编辑</button>' + (depth < 2 ? '<button type="button" class="gl-action-soft px-3 py-2 text-xs" data-cat-child="' + escapeHTML(item.id) + '"><i class="ph ph-plus"></i>子栏目</button>' : '') + '<button type="button" class="gl-action-soft px-3 py-2 text-xs ' + (item.status === 'enabled' ? 'text-orange' : 'text-mint') + '" data-cat-toggle="' + escapeHTML(item.id) + '">' + (item.status === 'enabled' ? '停用' : '启用') + '</button><button type="button" class="gl-action-soft px-3 py-2 text-xs text-rose" data-cat-delete="' + escapeHTML(item.id) + '"><i class="ph ph-trash"></i></button></div></td></tr>';
    }

    function render() {
      var list = GL.categories();
      var query = (search && search.value || '').trim().toLowerCase();
      var roots = list.filter(function (item) {
        return !item.parent || !list.some(function (node) { return node.id === item.parent; });
      }).sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
      var rows = [];
      var matches = function (item) { return !query || (item.name + item.slug + item.model + item.id).toLowerCase().indexOf(query) >= 0; };
      var subtreeMatches = function (item) { return matches(item) || childrenOf(list, item.id).some(subtreeMatches); };
      var walk = function (item, depth, parentName) {
        if (!subtreeMatches(item)) return;
        var childList = childrenOf(list, item.id);
        rows.push(rowHTML(item, depth, childList.length, parentName, { article: '文章模型', product: '产品模型', announcement: '公告模型' }[item.model] || item.model));
        if (!childList.length || (collapsed[item.id] && !query)) return;
        childList.forEach(function (child) { walk(child, depth + 1, item.name); });
      };
      roots.forEach(function (root) { walk(root, 0, ''); });
      tbody.innerHTML = rows.join('') || '<tr><td colspan="5" class="px-5 py-12 text-center text-sm text-muted">没有匹配的栏目。</td></tr>';
      document.querySelector('[data-gl-category-total]').textContent = list.length;
      document.querySelector('[data-gl-category-enabled]').textContent = list.filter(function (item) { return item.status === 'enabled'; }).length;
    }

    function openCategory(item, parentId) {
      var categories = GL.categories();
      var blocked = item ? descendantsOf(categories, item.id).concat([item.id]) : [];
      var parentOptions = [{ value: '', label: '无父级（顶级栏目）' }].concat(categories.filter(function (node) { return blocked.indexOf(node.id) < 0; }).map(function (node) {
        return { value: node.id, label: node.name };
      }));
      editorDialog(item ? '编辑栏目' : '新增栏目', [
        { key: 'name', label: '栏目名称', placeholder: '例如：行业洞察' },
        { key: 'slug', label: '栏目别名', placeholder: '例如：insights' },
        { key: 'parent', label: '父栏目', type: 'select', options: parentOptions },
        { key: 'model', label: '内容模型', type: 'select', options: [{ value: 'article', label: '文章模型' }, { value: 'product', label: '产品模型' }, { value: 'announcement', label: '公告模型' }] },
        { key: 'status', label: '状态', type: 'select', options: [{ value: 'enabled', label: '启用' }, { value: 'disabled', label: '停用' }] }
      ], item || { parent: parentId || '', model: 'article', status: 'enabled' }, function (draft) {
        if (!draft.name.trim() || !draft.slug.trim()) { toast('请填写栏目名称和别名。', 'error'); return; }
        var next = GL.categories();
        if (item) {
          next = next.map(function (node) { return node.id === item.id ? Object.assign({}, node, draft, { parent: draft.parent || null }) : node; });
        } else {
          next.push({ id: 'CAT-' + String(Date.now()).slice(-4), name: draft.name.trim(), slug: draft.slug.trim(), parent: draft.parent || null, model: draft.model, status: draft.status, count: 0, sort: childrenOf(next, draft.parent || null).length + 1 });
        }
        if (draft.parent) collapsed[draft.parent] = false;
        GL.saveCategories(next);
        render();
        toast(item ? '栏目已更新' : '栏目已创建');
      });
    }

    document.querySelector('[data-gl-category-add]').addEventListener('click', function () { openCategory(null, ''); });
    if (search) search.addEventListener('input', render);
    tbody.addEventListener('click', function (event) {
      var expand = event.target.closest('[data-cat-expand]');
      var edit = event.target.closest('[data-cat-edit]');
      var child = event.target.closest('[data-cat-child]');
      var toggle = event.target.closest('[data-cat-toggle]');
      var remove = event.target.closest('[data-cat-delete]');
      if (expand) {
        var expandId = expand.getAttribute('data-cat-expand');
        collapsed[expandId] = !collapsed[expandId];
        render();
      }
      if (edit) openCategory(GL.categories().filter(function (item) { return item.id === edit.getAttribute('data-cat-edit'); })[0]);
      if (child) openCategory(null, child.getAttribute('data-cat-child'));
      if (toggle) {
        var id = toggle.getAttribute('data-cat-toggle');
        GL.saveCategories(GL.categories().map(function (item) { return item.id === id ? Object.assign({}, item, { status: item.status === 'enabled' ? 'disabled' : 'enabled' }) : item; }));
        render();
        toast('栏目状态已更新');
      }
      if (remove) {
        var rid = remove.getAttribute('data-cat-delete');
        var target = GL.categories().filter(function (item) { return item.id === rid; })[0];
        var doomed = descendantsOf(GL.categories(), rid).concat([rid]);
        confirmAction('删除栏目', '删除「' + escapeHTML(target.name) + '」后，其下级栏目（含三级）也会一并移除。', function () {
          GL.saveCategories(GL.categories().filter(function (item) { return doomed.indexOf(item.id) < 0; }));
          render();
          toast('栏目已删除');
        }, '删除');
      }
    });
    render();
  }

  function initBanners() {
    if (page !== 'banner.html') return;
    var stage = document.querySelector('[data-gl-banner-stage]');
    var queue = document.querySelector('[data-gl-banner-queue]');
    if (!stage || !queue) return;
    var activeGroup = 'all';
    var activeId = null;

    function ordered() {
      return GL.banners().slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    }

    function groupInfo(id) {
      return GL.bannerGroups().filter(function (item) { return item.id === id; })[0] || { id: id || '', name: '未分组', code: 'ungrouped', width: 0, height: 0 };
    }

    function scoped() {
      return ordered().filter(function (item) { return activeGroup === 'all' || item.group === activeGroup; });
    }

    function current() {
      var list = scoped();
      return list.filter(function (item) { return item.id === activeId; })[0] || list[0] || null;
    }

    function pad(value) { return String(value).padStart(2, '0'); }
    function typeLabel(item) { return isVideoAsset(item && item.media) ? '视频' : '图片'; }
    function sourceLabel(item) { return /^data:/i.test(String(item && item.media || '')) ? '本地上传' : '链接引用'; }
    function thumbSource(src) {
      if (!/images\.unsplash\.com/i.test(String(src || ''))) return src;
      return String(src).replace(/([?&])w=\d+/, '$1w=180').replace(/([?&])q=\d+/, '$1q=65');
    }

    function renderStage() {
      var list = scoped();
      var item = current();
      var image = stage.querySelector('[data-banner-stage-image]');
      var video = stage.querySelector('[data-banner-stage-video]');
      if (video) {
        video.pause();
        video.hidden = true;
        video.removeAttribute('src');
        video.removeAttribute('poster');
      }
      if (image) {
        image.hidden = true;
        image.removeAttribute('src');
      }
      if (!item) {
        stage.querySelector('[data-banner-stage-title]').textContent = '当前分组还没有轮播图';
        stage.querySelector('[data-banner-stage-desc]').textContent = '点击右上角新增轮播图，选择分组并上传图片或视频。';
        stage.querySelector('[data-banner-stage-eyebrow]').textContent = 'EMPTY GROUP';
        stage.querySelector('[data-banner-stage-status]').textContent = '待配置';
        stage.querySelector('[data-banner-stage-date]').textContent = '—';
        stage.querySelector('[data-banner-stage-id]').textContent = '当前分组暂无素材';
        stage.querySelector('[data-banner-stage-format]').textContent = '尚未选择素材';
        stage.querySelector('[data-banner-stage-big]').textContent = '00';
        stage.querySelector('[data-banner-stage-index]').textContent = '00 / 00';
        stage.querySelector('[data-banner-dots]').innerHTML = '';
        var emptyGroup = activeGroup === 'all' ? { name: '全部分组', width: 0, height: 0 } : groupInfo(activeGroup);
        var emptyGroupNode = document.querySelector('[data-banner-active-group]');
        if (emptyGroupNode) emptyGroupNode.textContent = emptyGroup.name || '未分组';
        var emptySizeNode = document.querySelector('[data-banner-active-size]');
        if (emptySizeNode) emptySizeNode.textContent = (emptyGroup.width || 0) + ' × ' + (emptyGroup.height || 0);
        return;
      }
      activeId = item.id;
      var group = groupInfo(item.group);
      if (item.media && isVideoAsset(item.media) && video) {
        if (image) image.hidden = true;
        if (item.poster) video.setAttribute('poster', item.poster);
        video.src = item.media;
        video.hidden = false;
        video.load();
        var played = video.play();
        if (played && played.catch) played.catch(function () {});
      } else if (item.media && image) {
        if (video) {
          video.pause();
          video.hidden = true;
          video.removeAttribute('src');
          video.load();
        }
        image.src = item.media;
        image.alt = item.title;
        image.hidden = false;
      }
      stage.querySelector('[data-banner-stage-status]').textContent = item.status === 'enabled' ? '展示中' : '已停用';
      stage.querySelector('[data-banner-stage-group]').textContent = group.name || '未分组';
      stage.querySelector('[data-banner-stage-eyebrow]').textContent = item.id + ' · ' + (group.name || '未分组') + ' · ' + typeLabel(item);
      stage.querySelector('[data-banner-stage-title]').textContent = item.title;
      stage.querySelector('[data-banner-stage-desc]').textContent = item.subtitle || '暂无副标题';
      stage.querySelector('[data-banner-stage-date]').textContent = item.start + ' 至 ' + item.end;
      stage.querySelector('[data-banner-stage-id]').textContent = '当前选中 ' + item.id + ' · 排序 ' + item.sort;
      stage.querySelector('[data-banner-stage-format]').textContent = typeLabel(item) + ' · ' + sourceLabel(item);
      stage.querySelector('[data-banner-stage-size]').textContent = (group.width || 0) + ' × ' + (group.height || 0);
      var activeGroupNode = document.querySelector('[data-banner-active-group]');
      if (activeGroupNode) activeGroupNode.textContent = group.name || '未分组';
      var activeSizeNode = document.querySelector('[data-banner-active-size]');
      if (activeSizeNode) activeSizeNode.textContent = (group.width || 0) + ' × ' + (group.height || 0);
      stage.querySelector('[data-banner-stage-big]').textContent = pad(list.map(function (node) { return node.id; }).indexOf(item.id) + 1);
      stage.querySelector('[data-banner-stage-index]').textContent = pad(list.map(function (node) { return node.id; }).indexOf(item.id) + 1) + ' / ' + pad(list.length);
      stage.querySelector('[data-banner-dots]').innerHTML = list.map(function (node) {
        return '<button type="button" class="h-1.5 rounded-full transition-all ' + (node.id === item.id ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70') + '" data-banner-select="' + escapeHTML(node.id) + '" aria-label="预览 ' + escapeHTML(node.title) + '"></button>';
      }).join('');
    }

    function renderGroups() {
      var box = document.querySelector('[data-gl-banner-groups]');
      if (!box) return;
      var all = ordered();
      var groupList = [{ id: 'all', name: '全部分组' }].concat(GL.bannerGroups());
      box.innerHTML = groupList.map(function (group) {
        var count = group.id === 'all' ? all.length : all.filter(function (item) { return item.group === group.id; }).length;
        var active = activeGroup === group.id;
        return '<button type="button" class="gl-banner-group-tab' + (active ? ' gl-banner-group-active' : '') + '" data-banner-group="' + escapeHTML(group.id) + '"><i class="ph ph-folder-open"></i>' + escapeHTML(group.name) + '<span class="font-mono text-[10px] opacity-70">' + count + '</span></button>';
      }).join('');
    }

    function renderQueue() {
      var list = scoped();
      var item = current();
      queue.innerHTML = list.map(function (node, index) {
        var active = item && node.id === item.id;
        var video = isVideoAsset(node.media);
        var thumb = video
          ? (node.poster ? '<img class="gl-banner-media" src="' + escapeHTML(thumbSource(node.poster)) + '" alt="">' : '<span class="flex size-full items-center justify-center bg-ink/10 text-white"><i class="ph ph-play-circle text-2xl"></i></span>')
          : (node.media ? '<img class="gl-banner-media" src="' + escapeHTML(thumbSource(node.media)) + '" alt="' + escapeHTML(node.title) + '">' : '<span class="flex size-full items-center justify-center bg-ink/5 text-faint"><i class="ph ph-image text-xl"></i></span>');
        return '<article class="gl-banner-queue-item ' + (active ? 'gl-banner-queue-active' : '') + '" data-banner-id="' + escapeHTML(node.id) + '"><button type="button" class="flex min-w-0 flex-1 items-center gap-3 text-left" data-banner-select="' + escapeHTML(node.id) + '"><span class="gl-banner-thumb">' + thumb + '<span class="absolute left-1 top-1 rounded-md bg-ink/70 px-1.5 py-0.5 text-[9px] font-black text-white">' + (video ? '视频' : '图片') + '</span></span><span class="min-w-0 flex-1"><span class="block truncate text-sm font-black text-ink">' + escapeHTML(node.title) + '</span><span class="mt-1 block truncate text-xs text-muted">' + escapeHTML(groupInfo(node.group).name) + ' · ' + escapeHTML(node.id) + '</span></span><span class="size-2 shrink-0 rounded-full ' + (node.status === 'enabled' ? 'bg-mint' : 'bg-faint') + '"></span></button></article>';
      }).join('') || '<div class="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">这个分组还没有轮播图。</div>';
      var counter = document.querySelector('[data-banner-queue-count]');
      if (counter) counter.textContent = list.length + ' 条';
      document.querySelector('[data-gl-banner-total]').textContent = ordered().length;
      document.querySelector('[data-gl-banner-live]').textContent = ordered().filter(function (node) { return node.status === 'enabled'; }).length;
      var imageCounter = document.querySelector('[data-gl-banner-images]');
      if (imageCounter) imageCounter.textContent = ordered().filter(function (node) { return !isVideoAsset(node.media); }).length;
      var videoCounter = document.querySelector('[data-gl-banner-videos]');
      if (videoCounter) videoCounter.textContent = ordered().filter(function (node) { return isVideoAsset(node.media); }).length;
      var groupCounter = document.querySelector('[data-gl-banner-groups-total]');
      if (groupCounter) groupCounter.textContent = GL.bannerGroups().length;
    }

    function render() { renderGroups(); renderStage(); renderQueue(); }

    function select(id) { activeId = id; render(); }

    function move(direction) {
      var item = current();
      if (!item) return;
      var all = ordered();
      var list = all.filter(function (node) { return activeGroup === 'all' || node.group === activeGroup; });
      var index = list.map(function (node) { return node.id; }).indexOf(item.id);
      var swap = index + direction;
      if (index < 0 || swap < 0 || swap >= list.length) return;
      var temp = list[index].sort;
      list[index].sort = list[swap].sort;
      list[swap].sort = temp;
      GL.saveBanners(all);
      render();
      toast('轮播顺序已更新');
    }

    function openGroup(item) {
      editorDialog(item ? '编辑轮播分组' : '新增轮播分组', [
        { key: 'name', label: '分组名称', placeholder: '例如：首页主视觉' },
        { key: 'code', label: '分组标识', placeholder: '例如：home-hero' },
        { key: 'width', label: '画布宽度', type: 'number', placeholder: '1920' },
        { key: 'height', label: '画布高度', type: 'number', placeholder: '900' },
        { key: 'description', label: '分组说明', type: 'textarea', placeholder: '这个分组的使用位置与素材要求' }
      ], item || { width: 1920, height: 900, description: '' }, function (draft) {
        if (!draft.name.trim() || !draft.code.trim()) { toast('请填写分组名称和标识。', 'error'); return; }
        var next = GL.bannerGroups();
        var group = {
          id: item ? item.id : 'GRP-' + String(next.length + 1).padStart(2, '0'),
          name: draft.name.trim(),
          code: draft.code.trim().replace(/\s+/g, '-').toLowerCase(),
          width: Number(draft.width) || 0,
          height: Number(draft.height) || 0,
          description: draft.description.trim()
        };
        if (item) next = next.map(function (node) { return node.id === item.id ? group : node; });
        else next.push(group);
        if (!GL.saveBannerGroups(next)) { toast('分组保存失败，请重试。', 'error'); return; }
        if (item || activeGroup === 'all') activeGroup = group.id;
        render();
        toast(item ? '分组已更新' : '分组已创建');
      });
    }

    function openBanner(item) {
      var defaultGroup = activeGroup !== 'all' ? activeGroup : (GL.bannerGroups()[0] || {}).id || '';
      editorDialog(item ? '编辑轮播图' : '新增轮播图', [
        { key: 'group', label: '所属分组', type: 'select', options: GL.bannerGroups().map(function (group) { return { value: group.id, label: group.name }; }) },
        { key: 'title', label: '标题', placeholder: '例如：Q4 增长报告' },
        { key: 'subtitle', label: '副标题', placeholder: '一句话说明' },
        { key: 'media', label: '轮播素材', type: 'media', alt: '轮播素材预览' },
        { key: 'poster', label: '视频封面地址（可选）', placeholder: '视频背景未加载时显示的封面图 URL' },
        { key: 'link', label: '跳转链接', placeholder: 'detail.html?id=CNT-2038' },
        { key: 'start', label: '开始日期', type: 'date' },
        { key: 'end', label: '结束日期', type: 'date' },
        { key: 'status', label: '状态', type: 'select', options: [{ value: 'enabled', label: '展示中' }, { value: 'disabled', label: '停用' }] }
      ], item || { group: defaultGroup, status: 'enabled', start: '2026-11-15', end: '2026-12-31', link: 'detail.html?id=CNT-2038', media: '', poster: '' }, function (draft) {
        if (!draft.title.trim()) { toast('请填写轮播图标题。', 'error'); return; }
        if (!draft.media || !draft.media.trim()) { toast('请上传本地素材或填写图片 / 视频地址。', 'error'); return; }
        var next = GL.banners();
        var saved = {
          group: draft.group,
          title: draft.title.trim(),
          subtitle: draft.subtitle.trim(),
          media: draft.media.trim(),
          poster: String(draft.poster || '').trim(),
          link: String(draft.link || '').trim(),
          start: draft.start,
          end: draft.end,
          status: draft.status
        };
        if (item) next = next.map(function (node) { return node.id === item.id ? Object.assign({}, node, saved) : node; });
        else {
          var newId = 'BNR-' + String(Date.now()).slice(-3);
          next.push(Object.assign({ id: newId, sort: next.length + 1 }, saved));
          activeId = newId;
        }
        if (!GL.saveBanners(next)) { toast('保存失败，本地上传素材可能超过浏览器存储上限。', 'error'); return; }
        if (activeGroup !== 'all' && activeGroup !== saved.group) activeGroup = saved.group;
        render();
        toast(item ? '轮播图已更新' : '轮播图已创建');
      });
    }

    document.querySelector('[data-gl-banner-add]').addEventListener('click', function () { openBanner(null); });
    var groupBox = document.querySelector('[data-gl-banner-groups]');
    if (groupBox) groupBox.addEventListener('click', function (event) {
      var target = event.target.closest('[data-banner-group]');
      if (!target) return;
      activeGroup = target.getAttribute('data-banner-group');
      activeId = null;
      render();
    });
    var groupAdd = document.querySelector('[data-gl-banner-group-add]');
    if (groupAdd) groupAdd.addEventListener('click', function () { openGroup(null); });
    var groupEdit = document.querySelector('[data-gl-banner-group-edit]');
    if (groupEdit) groupEdit.addEventListener('click', function () {
      if (activeGroup === 'all') { toast('请先选择一个分组。', 'error'); return; }
      openGroup(groupInfo(activeGroup));
    });
    stage.addEventListener('click', function (event) {
      var target = event.target.closest('[data-banner-select]');
      if (target) select(target.getAttribute('data-banner-select'));
      var open = event.target.closest('[data-banner-open]');
      if (open) {
        var item = current();
        if (item && item.link) window.location.href = item.link;
      }
      if (event.target.closest('[data-banner-prev]')) {
        var list = scoped();
        var index = list.map(function (node) { return node.id; }).indexOf((current() || {}).id);
        if (list.length) select(list[(index - 1 + list.length) % list.length].id);
      }
      if (event.target.closest('[data-banner-next]')) {
        var nextList = scoped();
        var nextIndex = nextList.map(function (node) { return node.id; }).indexOf((current() || {}).id);
        if (nextList.length) select(nextList[(nextIndex + 1) % nextList.length].id);
      }
    });
    queue.addEventListener('click', function (event) {
      var target = event.target.closest('[data-banner-select]');
      if (target) select(target.getAttribute('data-banner-select'));
    });
    document.querySelector('[data-banner-edit-selected]').addEventListener('click', function () { if (current()) openBanner(current()); });
    document.querySelector('[data-banner-up-selected]').addEventListener('click', function () { move(-1); });
    document.querySelector('[data-banner-down-selected]').addEventListener('click', function () { move(1); });
    document.querySelector('[data-banner-toggle-selected]').addEventListener('click', function () {
      var item = current();
      if (!item) return;
      GL.saveBanners(GL.banners().map(function (node) { return node.id === item.id ? Object.assign({}, node, { status: node.status === 'enabled' ? 'disabled' : 'enabled' }) : node; }));
      render();
      toast('轮播图状态已更新');
    });
    document.querySelector('[data-banner-delete-selected]').addEventListener('click', function () {
      var item = current();
      if (!item) return;
      confirmAction('删除轮播图', '删除「' + escapeHTML(item.title) + '」后，首页将立即停止展示这张轮播图。', function () {
        GL.saveBanners(GL.banners().filter(function (node) { return node.id !== item.id; }));
        activeId = null;
        render();
        toast('轮播图已删除');
      }, '删除');
    });
    render();
  }

  function initForms() {
    if (page !== 'forms.html') return;
    var tbody = document.querySelector('[data-gl-form-rows]');
    if (!tbody) return;

    function render() {
      var list = GL.forms();
      tbody.innerHTML = list.map(function (item) {
        var fieldCount = GL.formFields(item.id).length || item.fields || 0;
        return '<tr class="gl-table-row" data-form-id="' + escapeHTML(item.id) + '"><td class="px-5 py-4"><div class="flex items-center gap-3"><span class="gl-icon size-9 bg-sky/15 text-sky"><i class="ph ph-clipboard-text"></i></span><div><p class="font-bold text-ink">' + escapeHTML(item.name) + '</p><p class="mt-1 text-xs text-muted">' + escapeHTML(item.id) + ' · ' + escapeHTML(item.code) + '</p></div></div></td><td class="px-5 py-4"><a class="inline-flex items-center gap-1.5 font-bold text-primary" href="form-fields.html?form=' + escapeHTML(item.id) + '"><i class="ph ph-shapes"></i>' + fieldCount + ' 个字段</a></td><td class="px-5 py-4"><a class="font-bold text-primary" href="form-data.html?form=' + escapeHTML(item.id) + '">' + item.submissions + ' 条</a></td><td class="px-5 py-4">' + escapeHTML(GL.user(item.notify).name) + '</td><td class="px-5 py-4"><span class="gl-status ' + (item.status === 'enabled' ? 'bg-mint/12 text-mint' : 'bg-faint/15 text-muted') + '">' + (item.status === 'enabled' ? '启用' : '停用') + '</span></td><td class="px-5 py-4 text-right"><div class="flex flex-wrap justify-end gap-2"><a class="gl-action-soft px-3 py-2 text-xs" href="form-fields.html?form=' + escapeHTML(item.id) + '"><i class="ph ph-shapes"></i>字段</a><a class="gl-action-soft px-3 py-2 text-xs" href="form-data.html?form=' + escapeHTML(item.id) + '"><i class="ph ph-tray"></i>数据</a><button type="button" class="gl-action-soft px-3 py-2 text-xs" data-form-edit="' + escapeHTML(item.id) + '"><i class="ph ph-pencil-simple"></i>编辑</button><button type="button" class="gl-action-soft px-3 py-2 text-xs" data-form-toggle="' + escapeHTML(item.id) + '">' + (item.status === 'enabled' ? '停用' : '启用') + '</button><button type="button" class="gl-action-soft px-3 py-2 text-xs text-rose" data-form-delete="' + escapeHTML(item.id) + '"><i class="ph ph-trash"></i></button></div></td></tr>';
      }).join('') || '<tr><td colspan="6" class="px-5 py-12 text-center text-sm text-muted">还没有自定义表单。</td></tr>';
      document.querySelector('[data-gl-form-total]').textContent = list.length;
      document.querySelector('[data-gl-form-submissions]').textContent = list.reduce(function (sum, item) { return sum + item.submissions; }, 0);
    }

    function openForm(item) {
      editorDialog(item ? '编辑表单' : '新增表单', [
        { key: 'name', label: '表单名称', placeholder: '例如：资料下载' },
        { key: 'code', label: '表单标识', placeholder: '例如：download' },
        { key: 'notify', label: '接收人', type: 'select', options: Object.keys(GL.users).map(function (key) { return { value: key, label: GL.users[key].name }; }) },
        { key: 'status', label: '状态', type: 'select', options: [{ value: 'enabled', label: '启用' }, { value: 'disabled', label: '停用' }] }
      ], item || { notify: 'mina', status: 'enabled' }, function (draft) {
        if (!draft.name.trim() || !draft.code.trim()) { toast('请填写表单名称和标识。', 'error'); return; }
        var next = GL.forms();
        if (item) next = next.map(function (node) { return node.id === item.id ? Object.assign({}, node, draft) : node; });
        else next.push({ id: 'FRM-' + String(Date.now()).slice(-3), name: draft.name.trim(), code: draft.code.trim(), fields: 0, submissions: 0, status: draft.status, notify: draft.notify, updated: new Date().toISOString() });
        GL.saveForms(next);
        render();
        toast(item ? '表单已更新' : '表单已创建，可继续配置字段');
      });
    }

    document.querySelector('[data-gl-form-add]').addEventListener('click', function () { openForm(null); });
    tbody.addEventListener('click', function (event) {
      var edit = event.target.closest('[data-form-edit]');
      var toggle = event.target.closest('[data-form-toggle]');
      var remove = event.target.closest('[data-form-delete]');
      if (edit) openForm(GL.forms().filter(function (item) { return item.id === edit.getAttribute('data-form-edit'); })[0]);
      if (toggle) {
        var tid = toggle.getAttribute('data-form-toggle');
        GL.saveForms(GL.forms().map(function (item) { return item.id === tid ? Object.assign({}, item, { status: item.status === 'enabled' ? 'disabled' : 'enabled' }) : item; }));
        render();
        toast('表单状态已更新');
      }
      if (remove) {
        var rid = remove.getAttribute('data-form-delete');
        confirmAction('删除表单', '删除表单不会立即删除历史提交数据。', function () {
          GL.saveForms(GL.forms().filter(function (item) { return item.id !== rid; }));
          render();
          toast('表单已删除');
        }, '删除');
      }
    });
    render();
  }

  function initFormData() {
    if (page !== 'form-data.html') return;
    var tbody = document.querySelector('[data-gl-submission-rows]');
    if (!tbody) return;
    var search = document.querySelector('input[type="search"]');
    var formFilter = document.querySelector('[data-gl-filter-form]');
    var statusFilter = document.querySelector('[data-gl-filter-status]');
    var currentForm = param('form');
    var forms = GL.forms();
    formFilter.innerHTML = '<option value="">全部表单</option>' + forms.map(function (item) { return '<option value="' + escapeHTML(item.id) + '"' + (currentForm === item.id ? ' selected' : '') + '>' + escapeHTML(item.name) + '</option>'; }).join('');
    var titleForm = forms.filter(function (item) { return item.id === currentForm; })[0];
    if (titleForm) {
      var heading = document.querySelector('[data-gl-submission-title]');
      if (heading) heading.textContent = titleForm.name + ' · 表单数据';
    }

    function filtered() {
      var query = (search && search.value || '').trim().toLowerCase();
      var formValue = formFilter.value;
      var statusValue = statusFilter.value;
      return GL.submissions().filter(function (item) {
        if (currentForm && item.formId !== currentForm) return false;
        if (formValue && item.formId !== formValue) return false;
        if (statusValue && item.status !== statusValue) return false;
        if (query && (item.name + item.email + item.company + item.message).toLowerCase().indexOf(query) < 0) return false;
        return true;
      });
    }

    function render() {
      var rows = filtered();
      tbody.innerHTML = rows.map(function (item) {
        var form = forms.filter(function (node) { return node.id === item.formId; })[0];
        return '<tr class="gl-table-row"><td class="px-5 py-4"><p class="font-bold text-ink">' + escapeHTML(item.name) + '</p><p class="mt-1 text-xs text-muted">' + escapeHTML(item.email) + '</p></td><td class="px-5 py-4">' + escapeHTML(form ? form.name : item.formId) + '</td><td class="px-5 py-4">' + escapeHTML(item.company) + '</td><td class="px-5 py-4"><span class="gl-status ' + (item.status === 'new' ? 'bg-amber/15 text-orange' : 'bg-mint/12 text-mint') + '">' + (item.status === 'new' ? '待处理' : '已处理') + '</span></td><td class="px-5 py-4">' + escapeHTML(item.submittedAt.replace('T', ' ')) + '</td><td class="px-5 py-4 text-right"><button type="button" class="gl-action-soft px-3 py-2 text-xs" data-submission-view="' + escapeHTML(item.id) + '"><i class="ph ph-eye"></i>查看</button></td></tr>';
      }).join('') || '<tr><td colspan="6" class="px-5 py-12 text-center text-sm text-muted">没有匹配的表单数据。</td></tr>';
      document.querySelector('[data-gl-submission-count]').textContent = rows.length;
    }

    function openSubmission(id) {
      var item = GL.submissions().filter(function (node) { return node.id === id; })[0];
      if (!item) return;
      var form = forms.filter(function (node) { return node.id === item.formId; })[0];
      openDialog({
        kicker: item.id, title: item.name, body: '<div class="space-y-3"><p><strong class="text-ink">表单：</strong>' + escapeHTML(form ? form.name : item.formId) + '</p><p><strong class="text-ink">邮箱：</strong>' + escapeHTML(item.email) + '</p><p><strong class="text-ink">公司：</strong>' + escapeHTML(item.company) + '</p><p><strong class="text-ink">留言：</strong>' + escapeHTML(item.message) + '</p><p><strong class="text-ink">提交时间：</strong>' + escapeHTML(item.submittedAt.replace('T', ' ')) + '</p></div>',
        actions: [{ label: item.status === 'new' ? '标记已处理' : '标记为待处理', primary: true, run: function () {
          GL.saveSubmissions(GL.submissions().map(function (node) { return node.id === id ? Object.assign({}, node, { status: node.status === 'new' ? 'handled' : 'new' }) : node; }));
          render();
          toast('处理状态已更新');
        } }]
      });
    }

    if (search) search.addEventListener('input', render);
    formFilter.addEventListener('change', render);
    statusFilter.addEventListener('change', render);
    document.querySelector('[data-gl-submission-export]').addEventListener('click', function () {
      var rows = filtered();
      var csv = [['id', '表单', '姓名', '邮箱', '公司', '状态', '提交时间']].concat(rows.map(function (item) {
        return [item.id, (forms.filter(function (node) { return node.id === item.formId; })[0] || {}).name || item.formId, item.name, item.email, item.company, item.status, item.submittedAt];
      })).map(function (row) { return row.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'guanlan-form-submissions.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast('表单数据已导出');
    });
    tbody.addEventListener('click', function (event) {
      var view = event.target.closest('[data-submission-view]');
      if (view) openSubmission(view.getAttribute('data-submission-view'));
    });
    render();
  }

  function initModelNew() {
    if (page !== 'model-new.html') return;
    var form = document.querySelector('[data-gl-model-form]');
    if (!form) return;
    var listHost = document.querySelector('[data-gl-model-list]');
    if (listHost) {
      listHost.innerHTML = GL.models().map(function (model) {
        return '<a href="model-fields.html?model=' + encodeURIComponent(model.id) + '" class="flex items-center gap-3 rounded-2xl bg-white/60 p-3"><span class="gl-icon size-9 bg-violet/12 text-violet"><i class="ph ' + escapeHTML(model.icon) + '"></i></span><div class="min-w-0 flex-1"><p class="truncate text-sm font-bold text-ink">' + escapeHTML(model.name) + '</p><p class="text-xs text-muted">' + escapeHTML(model.code) + ' · ' + model.fields.length + ' 个字段</p></div><i class="ph ph-arrow-up-right text-faint"></i></a>';
      }).join('');
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = form.querySelector('[name="modelName"]').value.trim();
      var code = form.querySelector('[name="modelCode"]').value.trim().toLowerCase();
      var table = form.querySelector('[name="tableName"]').value.trim() || 'cms_' + code;
      var icon = form.querySelector('[name="modelIcon"]').value;
      var description = form.querySelector('[name="description"]').value.trim();
      var listTemplate = form.querySelector('[name="listTemplate"]').value;
      var detailTemplate = form.querySelector('[name="detailTemplate"]').value;
      if (!name || !code) { toast('模型名称和模型标识不能为空。', 'error'); return; }
      if (!/^[a-z][a-z0-9_]*$/.test(code)) { toast('模型标识只能使用小写字母、数字和下划线，并以字母开头。', 'error'); return; }
      if (GL.models().some(function (model) { return model.code === code; })) { toast('模型标识已存在，请换一个。', 'error'); return; }
      var created = {
        id: code, name: name, code: code, table: table, icon: icon, status: 'enabled', description: description || '新建的自定义内容模型。',
        listTemplate: listTemplate, detailTemplate: detailTemplate,
        fields: [
          { id: 'fld-title', name: '标题', code: 'title', type: 'text', required: true, inList: true },
          { id: 'fld-slug', name: 'URL 别名', code: 'slug', type: 'text', required: true, inList: true },
          { id: 'fld-summary', name: '摘要', code: 'summary', type: 'textarea', required: false, inList: true },
          { id: 'fld-body', name: '正文', code: 'body', type: 'richtext', required: true, inList: false },
          { id: 'fld-cover', name: '封面图', code: 'cover', type: 'image', required: false, inList: true }
        ]
      };
      GL.saveModels(GL.models().concat([created]));
      toast('模型已创建，正在打开字段配置');
      window.setTimeout(function () { window.location.href = 'model-fields.html?model=' + encodeURIComponent(code); }, 900);
    });
  }

  function initFieldBuilder() {
    var root = document.querySelector('[data-gl-builder]');
    if (!root) return;
    var kind = root.getAttribute('data-builder-kind') === 'form' ? 'form' : 'model';
    var record = kind === 'form' ? GL.form(param('form') || 'FRM-001') : GL.model(param('model') || 'article');
    var fields = JSON.parse(JSON.stringify(kind === 'form' ? GL.formFields(record.id) : record.fields));
    var selectedId = fields.length ? fields[0].id : null;
    var dirty = false;
    var typeMeta = {
      text: { label: '单行文本', icon: 'ph-text-t', hint: '标题、姓名' },
      textarea: { label: '多行文本', icon: 'ph-text-align-left', hint: '说明、备注' },
      richtext: { label: '富文本', icon: 'ph-article', hint: '正文和图文内容' },
      number: { label: '数字', icon: 'ph-hash', hint: '数量、金额、评分' },
      date: { label: '日期', icon: 'ph-calendar-blank', hint: '发布日期、截止日' },
      select: { label: '下拉选择', icon: 'ph-caret-down-square', hint: '从固定选项中单选' },
      image: { label: '图片', icon: 'ph-image', hint: '封面、插图、Banner' },
      tags: { label: '标签', icon: 'ph-tags', hint: '多值标签、关键词' },
      email: { label: '邮箱', icon: 'ph-envelope-simple', hint: '工作邮箱、联系邮箱' },
      phone: { label: '电话', icon: 'ph-phone', hint: '手机号、联系电话' },
      checkbox: { label: '复选框', icon: 'ph-check-square', hint: '同意条款、订阅选项' },
      url: { label: '链接', icon: 'ph-link', hint: '落地页、外部地址' },
      file: { label: '文件', icon: 'ph-paperclip', hint: '附件、资料上传' }
    };
    var typeOrder = kind === 'form' ? ['text', 'email', 'phone', 'textarea', 'number', 'date', 'select', 'checkbox', 'url', 'file'] : ['text', 'textarea', 'richtext', 'number', 'date', 'select', 'image', 'tags'];
    var canvas = root.querySelector('[data-gl-field-rows]');
    var palette = root.querySelector('[data-builder-palette]');
    var inspectorFields = root.querySelector('[data-builder-inspector-fields]');
    var inspectorEmpty = root.querySelector('[data-builder-inspector-empty]');
    var nameInput = root.querySelector('[data-builder-inspector-name]');
    var codeInput = root.querySelector('[data-builder-inspector-code]');
    var placeholderInput = root.querySelector('[data-builder-inspector-placeholder]');
    var typeSelect = root.querySelector('[data-builder-inspector-type-select]');
    var requiredInput = root.querySelector('[data-builder-inspector-required]');
    var listInput = root.querySelector('[data-builder-inspector-list]');
    var listWrap = root.querySelector('[data-builder-list-wrap]');

    document.querySelector('[data-builder-title]').textContent = kind === 'form' ? '表单字段设计' : '字段配置 · ' + record.name;
    document.querySelector('[data-builder-meta]').textContent = kind === 'form' ? record.id + ' · ' + record.code + ' · ' + record.submissions + ' 条提交' : record.code + ' · ' + record.table + ' · ' + record.description;
    var back = document.querySelector('[data-builder-back]');
    if (back) {
      back.href = kind === 'form' ? 'forms.html' : 'model-designer.html';
      back.innerHTML = '<i class="ph ph-arrow-left"></i><span>' + (kind === 'form' ? '表单列表' : '模型总览') + '</span>';
    }
    if (kind === 'form' && listWrap) listWrap.classList.add('hidden');
    var codeHint = root.querySelector('[data-builder-code-hint]');
    if (codeHint) codeHint.textContent = kind === 'form' ? 'fields.' + (fields[0] ? fields[0].code : 'name') : 'fields.' + (fields[0] ? fields[0].code : 'name');

    function selected() {
      return fields.filter(function (field) { return field.id === selectedId; })[0] || null;
    }

    function markDirty(value) {
      dirty = value === undefined ? true : value;
      var state = document.querySelector('[data-builder-dirty-state]');
      var label = document.querySelector('[data-builder-dirty-label]');
      if (state) state.classList.toggle('text-orange', dirty);
      if (state) state.classList.toggle('bg-orange/12', dirty);
      if (label) label.textContent = dirty ? '有未保存修改' : '已保存';
    }

    function renderPalette() {
      palette.innerHTML = typeOrder.map(function (type) {
        var meta = typeMeta[type];
        return '<button type="button" class="gl-builder-type" data-builder-type="' + type + '"><span class="gl-icon size-8 shrink-0 bg-primary/10 text-primary"><i class="ph ' + meta.icon + '"></i></span><span class="min-w-0"><span class="block text-sm font-black text-ink">' + meta.label + '</span><span class="mt-0.5 block truncate text-[11px] text-muted">' + meta.hint + '</span></span><i class="ph ph-plus ml-auto text-faint"></i></button>';
      }).join('');
    }

    function renderCanvas() {
      canvas.innerHTML = fields.map(function (field, index) {
        var meta = typeMeta[field.type] || typeMeta.text;
        var active = field.id === selectedId;
        return '<article class="gl-builder-field ' + (active ? 'gl-builder-field-active' : '') + '" draggable="true" data-builder-field="' + escapeHTML(field.id) + '"><div class="flex items-start gap-3"><button type="button" class="gl-builder-drag" data-builder-drag aria-label="拖拽排序"><i class="ph ph-dots-six-vertical"></i></button><span class="gl-icon size-9 shrink-0 bg-primary/10 text-primary"><i class="ph ' + meta.icon + '"></i></span><div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><p class="truncate font-black text-ink">' + escapeHTML(field.name || '未命名字段') + '</p><span class="gl-status bg-primary/10 text-primary">' + meta.label + '</span>' + (field.required ? '<span class="gl-status bg-orange/12 text-orange">必填</span>' : '') + (field.inList ? '<span class="gl-status bg-sky/12 text-sky">列表</span>' : '') + '</div><p class="mt-1 truncate font-mono text-xs text-muted">' + escapeHTML(field.code || '未设置标识') + '</p></div><div class="flex shrink-0 gap-1"><button type="button" class="gl-action-soft px-2 py-1.5 text-xs" data-builder-up="' + index + '" aria-label="上移"><i class="ph ph-arrow-up"></i></button><button type="button" class="gl-action-soft px-2 py-1.5 text-xs" data-builder-down="' + index + '" aria-label="下移"><i class="ph ph-arrow-down"></i></button><button type="button" class="gl-action-soft px-2 py-1.5 text-xs text-rose" data-builder-remove="' + index + '" aria-label="删除"><i class="ph ph-trash"></i></button></div></div><div class="mt-3 flex items-center gap-2 rounded-xl bg-primary/5 px-3 py-2 text-xs text-muted"><i class="ph ph-textbox"></i><span class="truncate">' + escapeHTML(field.placeholder || meta.hint) + '</span><span class="ml-auto shrink-0 font-mono text-[10px] text-faint">' + String(index + 1).padStart(2, '0') + '</span></div></article>';
      }).join('') || '<div class="rounded-2xl border border-dashed border-line px-5 py-12 text-center"><span class="gl-icon mx-auto bg-primary/10 text-primary"><i class="ph ph-cursor-click"></i></span><p class="mt-3 text-sm font-bold text-ink">画布还是空的</p><p class="mt-1 text-xs text-muted">从左侧点击一种字段类型开始搭建。</p><button type="button" class="gl-action mt-4" data-builder-add-empty><i class="ph ph-plus"></i>添加第一个字段</button></div>';
      document.querySelector('[data-gl-field-count]').textContent = fields.length;
      document.querySelector('[data-builder-type-count]').textContent = new Set(fields.map(function (field) { return field.type; })).size;
      var selectedLabel = document.querySelector('[data-builder-selected-label]');
      var selected = fields.filter(function (field) { return field.id === selectedId; })[0];
      if (selectedLabel) selectedLabel.textContent = selected ? '正在编辑：' + (selected.name || '未命名字段') : '选中一个字段';
    }

    function renderInspector() {
      var field = selected();
      if (inspectorFields) inspectorFields.classList.toggle('hidden', !field);
      if (inspectorEmpty) inspectorEmpty.classList.toggle('hidden', Boolean(field));
      if (!field) return;
      if (nameInput) nameInput.value = field.name || '';
      if (codeInput) codeInput.value = field.code || '';
      if (placeholderInput) placeholderInput.value = field.placeholder || '';
      if (requiredInput) requiredInput.checked = Boolean(field.required);
      if (listInput) listInput.checked = Boolean(field.inList);
      if (typeSelect) typeSelect.innerHTML = typeOrder.map(function (type) { return '<option value="' + type + '"' + (field.type === type ? ' selected' : '') + '>' + typeMeta[type].label + '</option>'; }).join('');
      var badge = document.querySelector('[data-builder-inspector-type]');
      if (badge) badge.textContent = (typeMeta[field.type] || typeMeta.text).label;
      if (codeHint) codeHint.textContent = (kind === 'form' ? 'fields.' : 'fields.') + (field.code || 'field');
    }

    function render() { renderPalette(); renderCanvas(); renderInspector(); }

    function touchField() {
      markDirty();
      renderCanvas();
    }

    function addField(type) {
      var index = fields.length + 1;
      var code = type + '_' + index;
      var field = { id: 'fld-' + String(Date.now()).slice(-6) + '-' + index, name: typeMeta[type].label + ' ' + index, code: code, type: type, required: false, placeholder: typeMeta[type].hint, inList: kind === 'model' };
      fields.push(field);
      selectedId = field.id;
      markDirty();
      render();
      toast('已添加字段，记得保存');
    }

    palette.addEventListener('click', function (event) {
      var typeButton = event.target.closest('[data-builder-type]');
      if (typeButton) addField(typeButton.getAttribute('data-builder-type'));
    });
    root.querySelectorAll('[data-gl-field-add]').forEach(function (button) { button.addEventListener('click', function () { addField('text'); }); });
    document.querySelectorAll('[data-gl-field-add]').forEach(function (button) {
      if (root.contains(button)) return;
      button.addEventListener('click', function () { addField('text'); });
    });
    canvas.addEventListener('click', function (event) {
      var addEmpty = event.target.closest('[data-builder-add-empty]');
      if (addEmpty) { addField('text'); return; }
      var card = event.target.closest('[data-builder-field]');
      var up = event.target.closest('[data-builder-up]');
      var down = event.target.closest('[data-builder-down]');
      var remove = event.target.closest('[data-builder-remove]');
      if (up || down) {
        var index = Number((up || down).getAttribute(up ? 'data-builder-up' : 'data-builder-down'));
        var swap = index + (up ? -1 : 1);
        if (swap >= 0 && swap < fields.length) {
          var temp = fields[index];
          fields[index] = fields[swap];
          fields[swap] = temp;
          markDirty();
          renderCanvas();
          toast('字段顺序已调整');
        }
        return;
      }
      if (remove) {
        var removeIndex = Number(remove.getAttribute('data-builder-remove'));
        var removed = fields[removeIndex];
        fields.splice(removeIndex, 1);
        if (selectedId === removed.id) selectedId = fields[Math.min(removeIndex, fields.length - 1)] ? fields[Math.min(removeIndex, fields.length - 1)].id : null;
        markDirty();
        render();
        toast('字段已从画布移除');
        return;
      }
      if (card) {
        selectedId = card.getAttribute('data-builder-field');
        renderCanvas();
        renderInspector();
      }
    });

    var dragId = null;
    canvas.addEventListener('dragstart', function (event) {
      var card = event.target.closest('[data-builder-field]');
      if (!card) return;
      dragId = card.getAttribute('data-builder-field');
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', dragId);
      }
      card.classList.add('gl-builder-drop');
    });
    canvas.addEventListener('dragover', function (event) {
      var card = event.target.closest('[data-builder-field]');
      if (!card || !dragId) return;
      event.preventDefault();
      canvas.querySelectorAll('[data-builder-field]').forEach(function (node) { node.classList.remove('gl-builder-drop'); });
      card.classList.add('gl-builder-drop');
    });
    canvas.addEventListener('dragleave', function (event) {
      var card = event.target.closest('[data-builder-field]');
      if (card) card.classList.remove('gl-builder-drop');
    });
    canvas.addEventListener('drop', function (event) {
      var card = event.target.closest('[data-builder-field]');
      if (!card || !dragId) return;
      event.preventDefault();
      var targetId = card.getAttribute('data-builder-field');
      if (targetId === dragId) return;
      var from = fields.map(function (field) { return field.id; }).indexOf(dragId);
      var to = fields.map(function (field) { return field.id; }).indexOf(targetId);
      if (from < 0 || to < 0) return;
      var moved = fields.splice(from, 1)[0];
      fields.splice(to, 0, moved);
      dragId = null;
      markDirty();
      renderCanvas();
      toast('字段顺序已调整');
    });
    canvas.addEventListener('dragend', function () {
      dragId = null;
      canvas.querySelectorAll('[data-builder-field]').forEach(function (node) { node.classList.remove('gl-builder-drop'); });
    });

    if (nameInput) nameInput.addEventListener('input', function () {
      var field = selected(); if (!field) return;
      field.name = nameInput.value;
      touchField();
      if (document.querySelector('[data-builder-selected-label]')) document.querySelector('[data-builder-selected-label]').textContent = '正在编辑：' + (field.name || '未命名字段');
    });
    if (codeInput) codeInput.addEventListener('input', function () {
      var field = selected(); if (!field) return;
      field.code = codeInput.value.trim();
      touchField();
      if (codeHint) codeHint.textContent = (kind === 'form' ? 'fields.' : 'fields.') + (field.code || 'field');
    });
    if (placeholderInput) placeholderInput.addEventListener('input', function () { var field = selected(); if (!field) return; field.placeholder = placeholderInput.value; touchField(); });
    if (typeSelect) typeSelect.addEventListener('change', function () {
      var field = selected(); if (!field) return;
      field.type = typeSelect.value;
      var badge = document.querySelector('[data-builder-inspector-type]');
      if (badge) badge.textContent = typeMeta[field.type].label;
      touchField();
    });
    if (requiredInput) requiredInput.addEventListener('change', function () { var field = selected(); if (!field) return; field.required = requiredInput.checked; touchField(); });
    if (listInput) listInput.addEventListener('change', function () { var field = selected(); if (!field) return; field.inList = listInput.checked; touchField(); });
    document.querySelector('[data-builder-apply]').addEventListener('click', function () { if (!selected()) return; markDirty(); render(); toast('字段设置已应用，记得保存'); });
    document.querySelector('[data-builder-delete]').addEventListener('click', function () {
      var field = selected(); if (!field) return;
      confirmAction('删除字段', '删除「' + escapeHTML(field.name) + '」只影响之后的编辑表单，不会删除已保存内容。', function () {
        var index = fields.map(function (node) { return node.id; }).indexOf(field.id);
        fields.splice(index, 1);
        selectedId = fields[Math.min(index, fields.length - 1)] ? fields[Math.min(index, fields.length - 1)].id : null;
        markDirty();
        render();
        toast('字段已移除');
      }, '删除');
    });

    document.querySelector('[data-gl-field-save]').addEventListener('click', function () {      var clean = fields.filter(function (field) { return field.name.trim() && field.code.trim(); });
      if (!clean.length) { toast('至少需要一个有名称和标识的字段。', 'error'); return; }
      var codes = clean.map(function (field) { return field.code; });
      var duplicate = codes.filter(function (code, index) { return codes.indexOf(code) !== index; })[0];
      if (duplicate) { toast('字段标识重复：' + duplicate, 'error'); return; }
      if (kind === 'form') {
        fields = clean;
        GL.saveFormFields(record.id, fields);
        GL.saveForms(GL.forms().map(function (item) { return item.id === record.id ? Object.assign({}, item, { fields: fields.length, updated: new Date().toISOString().slice(0, 16) }) : item; }));
      } else {
        fields = clean;
        record.fields = fields;
        GL.saveModels(GL.models().map(function (item) { return item.id === record.id ? record : item; }));
      }
      selectedId = selected() ? selectedId : (fields[0] || {}).id;
      markDirty(false);
      render();
      toast('字段配置已保存');
    });

    render();
  }

  function initMembers() {
    if (page !== 'members.html') return;
    var tbody = document.querySelector('[data-gl-member-rows]');
    if (!tbody) return;
    var search = document.querySelector('[data-gl-member-search]');
    var levelSelect = document.querySelector('[data-gl-member-level]');
    var statusSelect = document.querySelector('[data-gl-member-status]');
    var levelMeta = {
      gold: { label: '金卡', tone: 'bg-amber/15 text-orange', bar: 'bg-orange', icon: 'ph-crown-simple' },
      silver: { label: '银卡', tone: 'bg-sky/12 text-sky', bar: 'bg-sky', icon: 'ph-medal' },
      corporate: { label: '企业', tone: 'bg-violet/12 text-violet', bar: 'bg-violet', icon: 'ph-buildings' },
      basic: { label: '普通', tone: 'bg-faint/15 text-muted', bar: 'bg-faint', icon: 'ph-user' }
    };
    var statusMeta = {
      active: { label: '正常', tone: 'bg-mint/12 text-mint' },
      review: { label: '待审核', tone: 'bg-amber/15 text-orange' },
      disabled: { label: '已停用', tone: 'bg-faint/15 text-muted' }
    };
    var sourceIcons = { '官网注册': 'ph-globe', '预约演示': 'ph-calendar-check', '活动报名': 'ph-ticket', '内容下载': 'ph-download-simple', 'API 同步': 'ph-plugs', '手动导入': 'ph-upload-simple' };

    function initials(name) {
      var parts = String(name || '?').trim().split(/\s+/);
      return parts.length > 1 ? parts[0].charAt(0) + parts[parts.length - 1].charAt(0) : String(name || '?').charAt(0);
    }

    function filtered() {
      var query = (search && search.value || '').trim().toLowerCase();
      var level = levelSelect ? levelSelect.value : '';
      var status = statusSelect ? statusSelect.value : '';
      return GL.members().filter(function (item) {
        var haystack = (item.name + ' ' + item.email + ' ' + item.company).toLowerCase();
        return (!query || haystack.indexOf(query) >= 0) && (!level || item.level === level) && (!status || item.status === status);
      });
    }

    function renderStats(list) {
      var month = new Date().toISOString().slice(0, 7);
      var active = list.filter(function (item) { return item.status === 'active'; }).length;
      var review = list.filter(function (item) { return item.status === 'review'; }).length;
      var fresh = list.filter(function (item) { return String(item.joined).slice(0, 7) === month; }).length;
      var total = document.querySelector('[data-gl-member-total]');
      if (total) total.textContent = list.length;
      var activeNode = document.querySelector('[data-gl-member-active]');
      if (activeNode) activeNode.textContent = active;
      var reviewNode = document.querySelector('[data-gl-member-review]');
      if (reviewNode) reviewNode.textContent = review;
      var newNode = document.querySelector('[data-gl-member-new]');
      if (newNode) newNode.textContent = fresh;
      document.querySelectorAll('[data-gl-member-count]').forEach(function (node) { node.textContent = list.length; });
    }

    function renderLevels(list) {
      var box = document.querySelector('[data-gl-member-levels]');
      if (!box) return;
      var total = list.length || 1;
      box.innerHTML = ['gold', 'silver', 'corporate', 'basic'].map(function (level) {
        var meta = levelMeta[level];
        var count = list.filter(function (item) { return item.level === level; }).length;
        var filled = Math.round(count / total * 12);
        var segments = Array.from({ length: 12 }).map(function (_, index) {
          return '<span class="h-1.5 flex-1 rounded-full ' + (index < filled ? meta.bar : 'bg-line') + '"></span>';
        }).join('');
        return '<div><div class="flex items-center justify-between gap-3 text-sm"><span class="inline-flex items-center gap-2 font-bold text-ink"><i class="ph ' + meta.icon + ' text-primary"></i>' + meta.label + '</span><span class="font-mono text-xs text-muted">' + count + ' / ' + total + '</span></div><div class="mt-2 flex gap-1">' + segments + '</div></div>';
      }).join('');
    }

    function renderRecent(list) {
      var box = document.querySelector('[data-gl-member-recent]');
      if (!box) return;
      var recent = list.slice().sort(function (a, b) { return String(b.lastLogin).localeCompare(String(a.lastLogin)); }).slice(0, 3);
      box.innerHTML = recent.map(function (item) {
        var meta = levelMeta[item.level] || levelMeta.basic;
        return '<div class="flex items-center gap-3 rounded-xl border border-white/70 bg-white/70 p-2.5"><span class="gl-member-avatar size-9">' + escapeHTML(initials(item.name)) + '</span><div class="min-w-0 flex-1"><p class="truncate text-sm font-black text-ink">' + escapeHTML(item.name) + '</p><p class="mt-0.5 truncate text-[11px] text-muted">' + escapeHTML(meta.label) + ' · ' + escapeHTML(item.company) + '</p></div><span class="shrink-0 font-mono text-[10px] text-faint">' + escapeHTML(String(item.lastLogin).slice(5, 16)) + '</span></div>';
      }).join('') || '<p class="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">暂无活跃记录。</p>';
    }

    function renderRows() {
      var list = filtered();
      tbody.innerHTML = list.map(function (item) {
        var meta = levelMeta[item.level] || levelMeta.basic;
        var status = statusMeta[item.status] || statusMeta.active;
        return '<tr class="gl-table-row" data-member-id="' + escapeHTML(item.id) + '"><td class="px-5 py-4"><div class="flex items-center gap-3"><span class="gl-member-avatar">' + escapeHTML(initials(item.name)) + '</span><div class="min-w-0"><p class="truncate font-bold text-ink">' + escapeHTML(item.name) + '</p><p class="mt-1 truncate text-xs text-muted">' + escapeHTML(item.email) + '</p><p class="mt-0.5 truncate text-[11px] text-faint">' + escapeHTML(item.company) + ' · ' + escapeHTML(item.id) + '</p></div></div></td><td class="px-5 py-4"><span class="gl-status ' + meta.tone + '"><i class="ph ' + meta.icon + '"></i>' + meta.label + '</span></td><td class="px-5 py-4"><span class="inline-flex items-center gap-1.5 text-xs text-muted"><i class="ph ' + (sourceIcons[item.source] || 'ph-compass') + ' text-primary"></i>' + escapeHTML(item.source) + '</span></td><td class="px-5 py-4"><p class="font-mono text-sm font-bold text-ink">' + item.orders + ' <span class="text-xs font-normal text-muted">单</span></p><p class="mt-1 text-[11px] text-muted">' + item.points + ' 积分</p></td><td class="px-5 py-4"><p class="font-mono text-xs text-ink">' + escapeHTML(String(item.lastLogin).slice(0, 10)) + '</p><p class="mt-1 text-[11px] text-muted">注册 ' + escapeHTML(item.joined) + '</p></td><td class="px-5 py-4"><span class="gl-status ' + status.tone + '">' + status.label + '</span></td><td class="px-5 py-4 text-right"><div class="flex justify-end gap-1"><button type="button" class="gl-action-soft px-2 py-1.5 text-xs" data-member-detail="' + escapeHTML(item.id) + '" aria-label="查看详情"><i class="ph ph-eye"></i></button><button type="button" class="gl-action-soft px-2 py-1.5 text-xs" data-member-edit="' + escapeHTML(item.id) + '" aria-label="编辑"><i class="ph ph-pencil-simple"></i></button><button type="button" class="gl-action-soft px-2 py-1.5 text-xs ' + (item.status === 'active' ? 'text-orange' : 'text-mint') + '" data-member-toggle="' + escapeHTML(item.id) + '" aria-label="启用或停用"><i class="ph ph-power"></i></button><button type="button" class="gl-action-soft px-2 py-1.5 text-xs text-rose" data-member-delete="' + escapeHTML(item.id) + '" aria-label="删除"><i class="ph ph-trash"></i></button></div></td></tr>';
      }).join('') || '<tr><td colspan="7" class="px-5 py-12 text-center text-sm text-muted">没有匹配的会员。</td></tr>';
      var visible = document.querySelector('[data-gl-member-visible]');
      if (visible) visible.textContent = list.length;
      renderStats(GL.members());
      renderLevels(GL.members());
      renderRecent(GL.members());
    }

    function openMember(item) {
      var status = statusMeta[item.status] || statusMeta.active;
      openDialog({
        kicker: 'Member profile',
        title: item.name,
        body: '<div class="grid gap-4 sm:grid-cols-[1fr_0.75fr]"><div class="rounded-2xl bg-primary/5 p-4"><div class="flex items-center gap-3"><span class="gl-member-avatar size-12 text-sm">' + escapeHTML(initials(item.name)) + '</span><div><p class="font-black text-ink">' + escapeHTML(item.name) + '</p><p class="mt-1 text-xs text-muted">' + escapeHTML(item.email) + '</p></div></div><dl class="mt-4 space-y-2 text-xs"><div class="flex justify-between gap-3"><dt class="text-muted">公司</dt><dd class="font-bold text-ink">' + escapeHTML(item.company) + '</dd></div><div class="flex justify-between gap-3"><dt class="text-muted">电话</dt><dd class="font-bold text-ink">' + escapeHTML(item.phone) + '</dd></div><div class="flex justify-between gap-3"><dt class="text-muted">来源</dt><dd class="font-bold text-ink">' + escapeHTML(item.source) + '</dd></div><div class="flex justify-between gap-3"><dt class="text-muted">注册时间</dt><dd class="font-bold text-ink">' + escapeHTML(item.joined) + '</dd></div></dl></div><div class="space-y-3"><div class="rounded-2xl border border-line bg-white/80 p-4"><p class="text-xs text-muted">会员等级</p><p class="mt-2"><span class="gl-status ' + (levelMeta[item.level] || levelMeta.basic).tone + '">' + (levelMeta[item.level] || levelMeta.basic).label + '</span><span class="gl-status ' + status.tone + '">' + status.label + '</span></p><p class="mt-4 text-xs text-muted">订单 / 积分</p><p class="mt-1 text-2xl font-black text-ink">' + item.orders + ' <span class="text-sm font-normal text-muted">单</span> / ' + item.points + ' <span class="text-sm font-normal text-muted">积分</span></p></div><div class="rounded-2xl bg-sky/10 p-4 text-xs leading-6 text-muted"><i class="ph ph-note text-sky"></i> ' + escapeHTML(item.note || '暂无备注') + '</div></div></div>'
      });
    }

    function editMember(item) {
      editorDialog(item ? '编辑会员' : '新增会员', [
        { key: 'name', label: '会员姓名', placeholder: '例如：Lena Fischer' },
        { key: 'email', label: '邮箱地址', placeholder: 'name@company.com' },
        { key: 'company', label: '公司名称', placeholder: '所在公司' },
        { key: 'phone', label: '联系电话', placeholder: '+86 138 0000 0000' },
        { key: 'level', label: '会员等级', type: 'select', options: [{ value: 'basic', label: '普通' }, { value: 'silver', label: '银卡' }, { value: 'gold', label: '金卡' }, { value: 'corporate', label: '企业' }] },
        { key: 'source', label: '来源', type: 'select', options: [{ value: '官网注册', label: '官网注册' }, { value: '预约演示', label: '预约演示' }, { value: '活动报名', label: '活动报名' }, { value: '内容下载', label: '内容下载' }, { value: 'API 同步', label: 'API 同步' }, { value: '手动导入', label: '手动导入' }] },
        { key: 'status', label: '状态', type: 'select', options: [{ value: 'active', label: '正常' }, { value: 'review', label: '待审核' }, { value: 'disabled', label: '已停用' }] },
        { key: 'note', label: '备注', type: 'textarea', placeholder: '偏好、跟进记录等' }
      ], item || { level: 'basic', source: '手动导入', status: 'active', note: '' }, function (draft) {
        if (!draft.name.trim() || !draft.email.trim()) { toast('请填写会员姓名和邮箱。', 'error'); return; }
        var list = GL.members();
        if (item) {
          list = list.map(function (node) { return node.id === item.id ? Object.assign({}, node, draft) : node; });
        } else {
          list.push({ id: 'MBR-' + String(Date.now()).slice(-4), name: draft.name.trim(), email: draft.email.trim(), company: draft.company.trim(), phone: draft.phone.trim(), level: draft.level, source: draft.source, orders: 0, points: 0, joined: new Date().toISOString().slice(0, 10), lastLogin: new Date().toISOString().slice(0, 16).replace('T', ' '), status: draft.status, note: draft.note.trim() });
        }
        GL.saveMembers(list);
        renderRows();
        toast(item ? '会员资料已更新' : '会员已创建');
      });
    }

    document.querySelector('[data-gl-member-add]').addEventListener('click', function () { editMember(null); });
    tbody.addEventListener('click', function (event) {
      var detail = event.target.closest('[data-member-detail]');
      var edit = event.target.closest('[data-member-edit]');
      var toggle = event.target.closest('[data-member-toggle]');
      var remove = event.target.closest('[data-member-delete]');
      var item = detail || edit || toggle || remove;
      if (!item) return;
      var member = GL.member(item.getAttribute(item.hasAttribute('data-member-detail') ? 'data-member-detail' : item.hasAttribute('data-member-edit') ? 'data-member-edit' : item.hasAttribute('data-member-toggle') ? 'data-member-toggle' : 'data-member-delete'));
      if (detail && member) openMember(member);
      if (edit && member) editMember(member);
      if (toggle && member) {
        var nextStatus = member.status === 'active' ? 'disabled' : 'active';
        GL.saveMembers(GL.members().map(function (node) { return node.id === member.id ? Object.assign({}, node, { status: nextStatus }) : node; }));
        renderRows();
        toast('会员状态已更新');
      }
      if (remove && member) {
        confirmAction('删除会员', '删除「' + escapeHTML(member.name) + '」后无法恢复，但不会影响历史订单。', function () {
          GL.saveMembers(GL.members().filter(function (node) { return node.id !== member.id; }));
          renderRows();
          toast('会员已删除');
        }, '删除');
      }
    });
    if (search) search.addEventListener('input', renderRows);
    if (levelSelect) levelSelect.addEventListener('change', renderRows);
    if (statusSelect) statusSelect.addEventListener('change', renderRows);
    document.querySelector('[data-gl-member-reset]').addEventListener('click', function () {
      if (search) search.value = '';
      if (levelSelect) levelSelect.value = '';
      if (statusSelect) statusSelect.value = '';
      renderRows();
    });
    document.querySelector('[data-gl-member-export]').addEventListener('click', function () {
      var list = filtered();
      var rows = [['会员ID', '姓名', '邮箱', '公司', '电话', '等级', '来源', '订单数', '积分', '注册时间', '最近登录', '状态', '备注']].concat(list.map(function (item) {
        return [item.id, item.name, item.email, item.company, item.phone, (levelMeta[item.level] || levelMeta.basic).label, item.source, item.orders, item.points, item.joined, item.lastLogin, (statusMeta[item.status] || statusMeta.active).label, item.note];
      }));
      var content = rows.map(function (row) { return row.map(function (value) { return '"' + String(value === undefined ? '' : value).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'guanlan-members-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
      toast('已导出 ' + list.length + ' 位会员');
    });
    renderRows();
  }


  function initConfig() {
    if (page !== 'config.html') return;
    var config = GL.config();
    document.querySelectorAll('[data-config]').forEach(function (control) {
      var key = control.getAttribute('data-config');
      if (control.type === 'checkbox') control.checked = Boolean(config[key]);
      else control.value = config[key] === undefined ? '' : config[key];
    });
    var save = document.querySelector('[data-gl-config-save]');
    if (save) save.addEventListener('click', function () {
      var next = {};
      document.querySelectorAll('[data-config]').forEach(function (control) {
        next[control.getAttribute('data-config')] = control.type === 'checkbox' ? control.checked : control.value;
      });
      GL.saveConfig(next);
      toast('站点配置已保存');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupNavigationFlyouts();
    setupFeatureNavigation();
    initHome();
    initList();
    initForm();
    initDetail();
    initRecycle();
    initAuthLogin();
    initAuthSignup();
    initImport();
    initSettings();
    initNotifications();
    initProfile();
    initSecondaryPages();
    initDashboard();
    initCategories();
    initBanners();
    initForms();
    initFormData();
    initModelNew();
    initFieldBuilder();
    initMembers();
    initConfig();
  });
})();
