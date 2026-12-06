# 组件依赖矩阵（生成）

运行 `npm run build:component-deps` 更新；规则与限制见 [依赖契约](architecture/component-dependencies.md)。

方向为消费者 → 依赖。load 为 import 自动加载，optional 为业务按需组合，不自动加载。`—` 表示无依赖；独立 Data 不计入组件图。

| 组件 | 插件 requires | load | optional | 聚合入口 |
|---|---|---|---|---|
| overlayPreset | — | — | — | components, full |
| overlayManager | — | — | — | components, full |
| uiPreset | — | — | — | components, full |
| template | — | — | — | components, full |
| appShell | — | uiPreset | dom, permission, router | components, full |
| button | — | — | — | components, full |
| cookie | — | — | — | components, full |
| copy | — | — | — | components, full |
| reviewMode | jquanui-copy | copy | carousel, popover, select, tabs | 仅按需 |
| codeBlock | — | — | — | components, full |
| dialog | jquanui-overlay-manager | overlayManager | — | components, full |
| drawer | jquanui-modal | modal | — | components, full |
| dropdown | — | uiPreset | — | components, full |
| formValidator | — | — | i18n | components, full |
| http | — | — | — | components, full |
| i18n | — | — | localStorage, storage | components, full |
| localStorage | — | — | — | components, full |
| map | — | — | — | components, full |
| mdViewer | — | — | codeBlock, dom | components, full |
| modal | jquanui-overlay-manager | overlayManager, overlayPreset | formValidator | components, full |
| msg | — | overlayPreset | — | components, full |
| select | jquanui-overlay-manager | overlayManager, uiPreset | dom | components, full |
| pagination | — | — | dom, i18n, numberInput, select | components, full |
| permission | — | — | — | components, full |
| popover | jquanui-overlay-manager | overlayManager, overlayPreset | — | components, full |
| router | — | — | dom, permission | components, full |
| sessionStorage | — | — | — | components, full |
| storage | — | localStorage, sessionStorage, cookie | — | components, full |
| store | — | — | storage | components, full |
| table | — | pagination, uiPreset | dom, permission | components, full |
| tabs | — | uiPreset | — | components, full |
| tagInput | — | dom | — | components |
| dateTimePicker | — | — | dom | components |
| toast | — | overlayPreset | — | components, full |
| tooltip | — | overlayPreset | — | components, full |
| upload | — | — | dom, http | components, full |
| accordion | — | — | — | components, full |
| carousel | — | — | — | components, full |
| infiniteScroll | — | — | — | components, full |
| crud | — | modal, formValidator, table, http | dom, i18n | components, full |
| dom | — | — | — | components |
| recentActivityFeed | — | dom, uiPreset | — | components |
| quickActionLauncher | — | dom, uiPreset | — | components |
| siteLocaleSwitcher | — | dom, uiPreset | — | components |
| reviewQueuePanel | — | dom, uiPreset | — | components |
| assetFolderTree | — | dom, uiPreset | — | components |
| taskInbox | — | dom, uiPreset | — | components |
| notificationCenterPanel | — | dom, uiPreset | — | components |
| workspaceSwitcher | — | dom, uiPreset | — | components |
| dataFilterPresetBar | — | dom, uiPreset | — | components |
| roleMemberAssigner | — | dom, uiPreset | — | components |
| contentOutlinePanel | — | dom, uiPreset | — | components |
| mediaLibraryPanel | — | dom, uiPreset | — | components |
| revisionCompare | — | dom | — | components |
| publishScheduler | — | dom, uiPreset | — | components |
| kanbanBoard | — | dom, uiPreset | — | components |
| approvalFlow | — | dom, uiPreset | — | components |
| commentThread | — | dom, uiPreset | — | components |
| navigationBuilder | — | dom, uiPreset | — | components |
| dashboardStats | — | dom | — | components |
| auditTimeline | — | dom | — | components |
| permissionMatrix | — | dom, uiPreset | — | components |
| collectionFieldDesigner | — | dom, uiPreset | — | components |
| recordMetaPanel | — | dom, uiPreset | — | components |
| batchActions | — | dom, uiPreset | — | components |
| queryToolbar | — | dom, uiPreset | — | components |
| filterBuilder | — | dom, uiPreset | — | components |
| watermark | — | dom | — | components |
| export | — | dom | — | components |
| print | — | — | — | components |
| iframeBridge | — | — | — | components, full |
| favicon | — | — | — | components, full |
| video | — | dom | — | components |
| audio | — | dom | — | components |
| tree | — | dom, uiPreset | — | components |
| schemaForm | jquanui-form-validator | dom, formValidator, uiPreset | — | components |
| mediaPicker | — | dom, uiPreset | — | components |
| relationPicker | — | dom, uiPreset | — | components |
| numberInput | — | — | dom, i18n | components, full |
