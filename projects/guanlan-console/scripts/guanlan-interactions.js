(function () {
  function setState(element, state) {
    if (element) element.dataset.state = state;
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
      var wide = window.matchMedia('(min-width: 1024px)');
      var coarse = window.matchMedia('(hover: none)');

      // 触屏没有 hover：一级图标第一次点是"展开这个组的菜单"，再点一次才进组首页。
      // 桌面（≥1024 且有 hover 能力）保持原有行为——悬停展开、点击直接跳转。
      function isTouch() {
        return !wide.matches || coarse.matches;
      }

      function cancelClose() {
        if (closeTimer !== null) {
          window.clearTimeout(closeTimer);
          closeTimer = null;
        }
      }

      // 菜单装在视口里：下方装不下时比较上下空间，往更宽的一侧展开，再限高滚动
      function fitMenu() {
        menu.style.maxHeight = '';
        menu.style.top = '';
        menu.style.bottom = '';
        if (!wide.matches || menu.hidden) return;
        var rect = menu.getBoundingClientRect();
        var roomBelow = window.innerHeight - rect.top - 16;
        if (rect.height <= roomBelow) return;
        var roomAbove = group.getBoundingClientRect().bottom - 16;
        if (roomAbove > roomBelow) {
          menu.style.top = 'auto';
          menu.style.bottom = '0';
          rect = menu.getBoundingClientRect();
          var room = rect.bottom - 16;
          if (rect.height > room) menu.style.maxHeight = Math.max(200, room) + 'px';
        } else {
          menu.style.maxHeight = Math.max(200, roomBelow) + 'px';
        }
      }

      function setOpen(open) {
        cancelClose();
        if (open) closeAll(group);
        menu.hidden = !open;
        menu.classList.toggle('hidden', !open);
        if (open) fitMenu();
        if (trigger) trigger.setAttribute('aria-expanded', String(open));
        setState(group, open ? 'open' : 'closed');
      }

      function scheduleClose() {
        cancelClose();
        closeTimer = window.setTimeout(function () {
          setOpen(false);
        }, closeDelay);
      }

      setOpen(false);
      if (trigger) {
        trigger.addEventListener('click', function (e) {
          if (!isTouch()) return;
          // 菜单还闭着：这一下只负责打开，不要把人带去组首页（否则二级页在手机上永远进不去）
          if (menu.hidden) {
            e.preventDefault();
            setOpen(true);
          }
        });
      }
      group.addEventListener('mouseenter', function () { if (!isTouch()) setOpen(true); });
      group.addEventListener('mouseleave', function () { if (!isTouch()) scheduleClose(); });
      menu.addEventListener('mouseenter', function () {
        cancelClose();
        if (!isTouch()) setOpen(true);
      });
      group.addEventListener('focusin', function () { if (!isTouch()) setOpen(true); });
      group.addEventListener('focusout', function () {
        cancelClose();
        window.setTimeout(function () {
          if (!group.contains(document.activeElement)) scheduleClose();
        }, 0);
      });
      // 移动端菜单是整条 fixed 面板，点面板外面收起
      document.addEventListener('click', function (e) {
        if (menu.hidden || group.contains(e.target)) return;
        setOpen(false);
      });
    });
  }

  // 开关：全站一套行为（点击 / 空格 / 回车），开态 bg-primary + translate-x-5，关态 bg-muted/35
  function setupSwitches() {
    document.querySelectorAll('span.h-6.w-11').forEach(function (toggle) {
      toggle.setAttribute('role', 'switch');
      if (!toggle.hasAttribute('aria-checked')) {
        var knob = toggle.querySelector('span');
        toggle.setAttribute('aria-checked', String(!!(knob && /translate-x-5/.test(knob.className))));
      }
      if (!toggle.hasAttribute('tabindex')) toggle.tabIndex = 0;
      if (!toggle.hasAttribute('aria-label') && !toggle.textContent.trim()) toggle.setAttribute('aria-label', 'Toggle');
    });
  }

  function flipSwitch(toggle) {
    var on = toggle.getAttribute('aria-checked') !== 'true';
    toggle.setAttribute('aria-checked', String(on));
    toggle.classList.toggle('bg-primary', on);
    toggle.classList.toggle('bg-muted/35', !on);
    var knob = toggle.querySelector('span');
    if (knob) {
      knob.classList.toggle('translate-x-5', on);
      knob.classList.toggle('translate-x-0', !on);
    }
  }

  function syncBulkSelection(scope) {
    var root = scope || document;
    var rows = Array.from(root.querySelectorAll('[data-gl-row-select]'));
    var selectedRows = rows.filter(function (checkbox) {
      return checkbox.checked;
    });
    var selectAll = root.querySelector('[data-gl-select-all]');
    var bulkBar = document.querySelector('[data-gl-bulk-bar]');
    var count = selectedRows.length;
    var actionLabel = count === 1 ? '1 item' : count + ' items';

    if (selectAll) {
      selectAll.checked = rows.length > 0 && count === rows.length;
      selectAll.indeterminate = count > 0 && count < rows.length;
      selectAll.setAttribute('aria-checked', selectAll.indeterminate ? 'mixed' : String(selectAll.checked));
    }

    rows.forEach(function (checkbox) {
      setState(checkbox.closest('[data-gl-row]'), checkbox.checked ? 'selected' : 'idle');
    });

    if (!bulkBar) return;
    setState(bulkBar, count > 0 ? 'selected' : 'empty');
    var selectedCount = bulkBar.querySelector('[data-gl-selected-count]');
    if (selectedCount) selectedCount.textContent = count + ' selected';
    bulkBar.querySelectorAll('[data-gl-bulk-action]').forEach(function (action) {
      action.disabled = count === 0;
    });
    var feedback = bulkBar.querySelector('[data-gl-bulk-feedback]');
    if (feedback && count === 0) feedback.textContent = 'Select items to enable bulk actions.';
    if (feedback && count > 0) feedback.textContent = actionLabel + ' ready for a bulk action.';
  }

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('span.h-6.w-11');
    if (toggle) {
      flipSwitch(toggle);
      return;
    }

    var reloadAction = event.target.closest('[data-gl-reload]');
    if (reloadAction) {
      window.location.reload();
      return;
    }

    var filter = event.target.closest('[data-gl-filter]');
    if (filter) {
      var target = document.querySelector(filter.getAttribute('data-gl-filter'));
      if (target) {
        var open = target.dataset.state === 'open';
        var nextOpen = !open;
        setState(target, nextOpen ? 'open' : 'closed');
        setState(filter, nextOpen ? 'open' : 'closed');
        target.hidden = !nextOpen;
        target.classList.toggle('hidden', !nextOpen);
        filter.setAttribute('aria-expanded', String(nextOpen));
      }
    }

    var bulkAction = event.target.closest('[data-gl-bulk-action]');
    if (bulkAction && !bulkAction.disabled) {
      var bulkBar = bulkAction.closest('[data-gl-bulk-bar]');
      var selectedCount = bulkBar && bulkBar.querySelector('[data-gl-selected-count]');
      var feedback = bulkBar && bulkBar.querySelector('[data-gl-bulk-feedback]');
      var actionName = bulkAction.getAttribute('data-gl-bulk-action');
      if (feedback) {
        feedback.textContent = actionName + ' queued for ' + (selectedCount ? selectedCount.textContent.replace(' selected', '') : 'selected') + '.';
      }
    }
  });

  document.addEventListener('change', function (event) {
    var selectAll = event.target.closest('[data-gl-select-all]');
    if (selectAll) {
      var table = selectAll.closest('table');
      if (table) {
        table.querySelectorAll('[data-gl-row-select]').forEach(function (checkbox) {
          checkbox.checked = selectAll.checked;
        });
        syncBulkSelection(table);
      }
      return;
    }

    var rowSelect = event.target.closest('[data-gl-row-select]');
    if (rowSelect) syncBulkSelection(rowSelect.closest('table') || document);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    var active = document.activeElement;
    var toggle = active && active.closest ? active.closest('span.h-6.w-11') : null;
    if (!toggle) return;
    event.preventDefault();
    flipSwitch(toggle);
  });

  setupNavigationFlyouts();
  setupSwitches();
  syncBulkSelection(document);
})();
