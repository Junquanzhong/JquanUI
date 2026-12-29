/*
 * 观澜台 · 治理类页面的业务接线（权限矩阵 / 任务 / 审核 / 媒体选择 / 字段排序）
 * JquanUI 4.73 起移除了 permissionMatrix、taskInbox、reviewQueuePanel、mediaPicker、
 * collectionFieldDesigner 等示例级组件，按官方迁移说明改为「静态布局 + 业务页面接线」：
 * 文案与状态全部预渲染在 HTML 里（中英双语各一份），本文件只切换 hidden 与 data-* 属性。
 */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  function each(root, selector, fn) {
    Array.prototype.slice.call(root.querySelectorAll(selector)).forEach(fn);
  }

  function pickState(container, value) {
    if (!container) return;
    each(container, '[data-state]', function (node) {
      node.hidden = node.getAttribute('data-state') !== value;
    });
  }

  function mountMatrix() {
    var root = document.querySelector('[data-gl-matrix]');
    if (!root) return;
    var boxes = Array.prototype.slice.call(root.querySelectorAll('input[type="checkbox"]'));
    var all = root.querySelector('[data-gl-matrix-all]');
    var none = root.querySelector('[data-gl-matrix-none]');
    function apply(value) {
      boxes.forEach(function (box) { box.checked = value; });
    }
    if (all) all.addEventListener('click', function () { apply(true); });
    if (none) none.addEventListener('click', function () { apply(false); });
  }

  function mountTasks() {
    each(document, '[data-gl-task]', function (card) {
      var state = card.querySelector('[data-gl-task-state]');
      function setState(value) {
        card.setAttribute('data-state', value);
        pickState(state, value);
        card.classList.toggle('opacity-60', value !== 'pending');
      }
      var done = card.querySelector('[data-gl-task-done]');
      var snooze = card.querySelector('[data-gl-task-snooze]');
      if (done) done.addEventListener('click', function () { setState('done'); });
      if (snooze) snooze.addEventListener('click', function () { setState('snoozed'); });
    });
  }

  function mountReview() {
    each(document, '[data-gl-review]', function (card) {
      function setStatus(value) {
        card.setAttribute('data-status', value);
        pickState(card.querySelector('[data-gl-review-chip]'), value);
      }
      var approve = card.querySelector('[data-gl-review-approve]');
      var reject = card.querySelector('[data-gl-review-reject]');
      if (approve) approve.addEventListener('click', function () { setStatus('approved'); });
      if (reject) reject.addEventListener('click', function () { setStatus('rejected'); });
    });
  }

  function mountMedia() {
    var grid = document.querySelector('[data-gl-media-grid]');
    if (!grid) return;
    var selectedBox = document.querySelector('[data-gl-media-selected]');
    each(grid, '[data-gl-media-tile]', function (tile) {
      var id = tile.getAttribute('data-media-id');
      var ring = tile.querySelector('[data-gl-media-ring]');
      var check = tile.querySelector('[data-gl-media-check]');
      tile.addEventListener('click', function () {
        var on = tile.getAttribute('aria-pressed') !== 'true';
        tile.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (ring) ring.hidden = !on;
        if (check) check.hidden = !on;
        if (selectedBox) {
          var chip = selectedBox.querySelector('[data-media-chip="' + id + '"]');
          if (chip) chip.hidden = !on;
        }
      });
    });
  }

  function mountAssigner() {
    var root = document.querySelector('[data-gl-role-assigner]');
    if (!root) return;
    var roleButtons = Array.prototype.slice.call(root.querySelectorAll('button[aria-pressed]:not([data-gl-assign-toggle])'));
    roleButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        roleButtons.forEach(function (other) {
          var active = other === button;
          other.setAttribute('aria-pressed', active ? 'true' : 'false');
          ['border-primary/20', 'bg-primary/10', 'text-primary'].forEach(function (name) {
            other.classList.toggle(name, active);
          });
          ['border-line', 'bg-white/75', 'text-muted'].forEach(function (name) {
            other.classList.toggle(name, !active);
          });
        });
      });
    });
    each(root, '[data-gl-assign-toggle]', function (button) {
      button.addEventListener('click', function () {
        var on = button.getAttribute('aria-pressed') === 'true';
        button.setAttribute('aria-pressed', on ? 'false' : 'true');
        pickState(button.querySelector('[data-gl-assign-label]'), on ? 'off' : 'on');
        var card = button.closest('article');
        if (card) pickState(card.querySelector('[data-gl-assign-state]'), on ? 'off' : 'on');
      });
    });
  }

  function mountFields() {
    var list = document.querySelector('[data-gl-field-list]');
    if (!list) return;
    list.addEventListener('click', function (event) {
      var card = event.target.closest('[data-gl-field]');
      if (!card) return;
      if (event.target.closest('[data-gl-field-up]') && card.previousElementSibling && card.previousElementSibling.matches('[data-gl-field]')) {
        list.insertBefore(card, card.previousElementSibling);
      } else if (event.target.closest('[data-gl-field-down]') && card.nextElementSibling && card.nextElementSibling.matches('[data-gl-field]')) {
        list.insertBefore(card.nextElementSibling, card);
      } else if (event.target.closest('[data-gl-field-remove]')) {
        card.remove();
      }
    });
  }

  ready(function () {
    mountMatrix();
    mountTasks();
    mountReview();
    mountMedia();
    mountAssigner();
    mountFields();
  });
})();
