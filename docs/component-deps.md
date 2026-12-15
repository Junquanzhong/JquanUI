# 组件依赖矩阵（生成）

运行 `npm run build:component-deps` 更新；规则与限制见 [依赖契约](architecture/component-dependencies.md)。

方向为消费者 → 依赖。load 为 import 自动加载，optional 不随消费者自动加载。JSON 中 lazyImports 表示调用特定方法时会发起导入的可选依赖。`—` 表示无依赖；独立 Data 不计入组件图。

| 组件 | 插件 requires | load | optional | 聚合入口 |
|---|---|---|---|---|
| filePreview | — | — | dom, mdViewer | 仅按需 |
| videoBg | — | — | dom | 仅按需 |
| mdBlocks | — | — | — | 仅按需 |
| overlayManager | — | — | — | components, full |
| template | — | — | — | components, full |
| button | — | — | — | components, full |
| cookie | — | — | — | components, full |
| copy | — | — | — | components, full |
| reviewMode | jquanui-copy | copy | carousel, popover, select, tabs | 仅按需 |
| codeBlock | — | — | — | components, full |
| dialog | jquanui-overlay-manager | overlayManager | — | components, full |
| drawer | jquanui-modal | modal | — | components, full |
| dropdown | — | — | — | components, full |
| formValidator | — | — | i18n | components, full |
| http | — | — | — | components, full |
| i18n | — | — | localStorage, storage | components, full |
| localStorage | — | — | — | components, full |
| map | — | — | — | components, full |
| mdViewer | — | — | codeBlock, contentOutlinePanel, dom, mdBlocks | components, full |
| modal | jquanui-overlay-manager | overlayManager | formValidator | components, full |
| msg | — | — | — | components, full |
| select | jquanui-overlay-manager | overlayManager | dom | components, full |
| pagination | — | — | dom, i18n, numberInput, select | components, full |
| permission | — | — | — | components, full |
| popover | jquanui-overlay-manager | overlayManager | — | components, full |
| router | — | — | dom, permission | components, full |
| sessionStorage | — | — | — | components, full |
| storage | — | localStorage, sessionStorage, cookie | — | components, full |
| table | — | pagination | dom, permission | components, full |
| tabs | — | — | — | components, full |
| tagInput | — | dom | — | components |
| dateTimePicker | — | — | dom | components |
| toast | — | — | — | components, full |
| tooltip | — | — | — | components, full |
| upload | — | — | dom, http | components, full |
| accordion | — | — | — | components, full |
| carousel | — | — | — | components, full |
| infiniteScroll | — | — | — | components, full |
| crud | — | modal, formValidator, table, http | dom, i18n | components, full |
| dom | — | — | — | components |
| quickActionLauncher | — | dom | — | components |
| siteLocaleSwitcher | — | dom | — | components |
| assetFolderTree | — | dom | — | components |
| notificationCenterPanel | — | dom | — | components |
| contentOutlinePanel | — | dom | — | components |
| watermark | — | dom | — | components |
| export | — | dom | — | components |
| print | — | — | — | components |
| iframeBridge | — | — | — | components, full |
| favicon | — | — | — | components, full |
| video | — | dom | — | components |
| audio | — | dom | — | components |
| tree | — | dom | — | components |
| schemaForm | jquanui-form-validator | dom, formValidator | dateTimePicker, numberInput, select | components |
| numberInput | — | — | dom, i18n | components, full |
