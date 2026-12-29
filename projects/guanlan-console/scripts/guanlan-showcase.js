/*
 * 观澜台 · 仍由 JquanUI 4.75 组件包承担的接线（上传、URL 素材、通知中心）。
 * 4.73 起被移除的示例组件（字段设计器、权限矩阵、媒体选择器、审核队列、任务箱、审计时间线）
 * 已改为静态布局，接线集中在 scripts/guanlan-governance.js。
 */
(function () {
  'use strict';

  function setupUrlAssets() {
    var root = document.querySelector('[data-gl-url-assets]');
    if (!root) return;
    var form = root.querySelector('[data-gl-url-form]');
    var input = root.querySelector('[data-gl-url-input]');
    var list = root.querySelector('[data-gl-url-list]');
    if (!form || !input || !list) return;

    function addAsset(url) {
      var value = String(url || '').trim();
      if (!/^https?:\/\//i.test(value)) return;
      var card = document.createElement('article');
      card.className = 'gl-media-asset';
      card.innerHTML = '<div class="gl-media-asset-preview"><img src="' + value.replace(/"/g, '&quot;') + '" alt="URL media preview"><i class="ph ph-image-square"></i></div><div class="min-w-0"><p class="truncate text-sm font-bold text-ink">' + value.replace(/[&<>"']/g, '') + '</p><p class="mt-1 text-xs text-muted">URL asset · ready</p></div><button type="button" class="gl-icon-button text-rose" data-gl-url-remove title="Remove URL asset"><i class="ph ph-trash"></i></button>';
      list.appendChild(card);
    }

    function submitUrl() {
      addAsset(input.value);
      input.value = '';
    }

    if (form.tagName === 'FORM') {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        submitUrl();
      });
    } else {
      var submitButton = form.querySelector('[data-gl-url-submit]');
      if (submitButton) submitButton.addEventListener('click', submitUrl);
    }

    list.addEventListener('click', function (event) {
      var remove = event.target.closest('[data-gl-url-remove]');
      if (remove) remove.closest('.gl-media-asset').remove();
    });
  }

  function mountArticleUpload() {
    var root = document.querySelector('[data-gl-upload]');
    if (!root || !JquanUIComponents.uploadApi) return;
    if (root.hasAttribute('data-upload-mounted')) return;
    root.setAttribute('data-upload-mounted', '');

    JquanUIComponents.uploadApi.mount(root, {
      multiple: true,
      autoUpload: false,
      accept: 'image/*,.pdf,.doc,.docx,.zip',
      paste: true,
      preview: true,
      maxFiles: 12,
      request: function (item) {
        return new Promise(function (resolve) {
          window.setTimeout(function () {
            resolve({ status: 200, data: { url: 'demo://guanlan/' + encodeURIComponent(item.name) } });
          }, 520);
        });
      },
      onPreview: function (item) {
        if (item.previewUrl) window.open(item.previewUrl, '_blank', 'noopener,noreferrer');
      }
    });
  }

  function mountNotificationCenter() {
    var root = document.querySelector('[data-gl-notification-center]');
    if (!root || !JquanUIComponents.notificationCenterPanelApi) return;
    JquanUIComponents.notificationCenterPanelApi.mount(root, {
      items: [
        { id: 'notice-1', title: 'Approval request', meta: '2 minutes ago · Content', body: 'Q3 Regional Growth Report is ready for your review.', unread: true },
        { id: 'notice-2', title: 'Import completed', meta: '48 minutes ago · System', body: 'products-september.csv imported 124 of 128 records.', unread: true },
        { id: 'notice-3', title: 'New workspace member', meta: 'Yesterday · Workspace', body: 'Jordan Lee joined the Guanlan Operations workspace.', unread: false }
      ],
      classes: {
        root: 'grid gap-3',
        item: 'grid gap-3 rounded-2xl border border-line/80 bg-white/65 p-4',
        itemUnread: 'border-primary/20 bg-primary/5',
        head: 'flex flex-wrap items-center justify-between gap-3',
        title: 'text-sm font-black text-ink',
        meta: 'text-xs text-muted',
        body: 'text-sm leading-6 text-muted',
        actions: 'flex flex-wrap gap-2',
        action: 'gl-action-soft px-3 py-2 text-xs'
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    mountArticleUpload();
    setupUrlAssets();
    mountNotificationCenter();
  });
})();
