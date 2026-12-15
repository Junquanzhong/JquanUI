# Changelog

## Unreleased

## 4.73.0 - 2026-12-15

**升级前检查依赖**。4.73.0 移除了 27 个组件入口。请先替换对应的 import、脚本路径和组件调用。静态布局可从 UI 展示页复制 HTML，数据和事件由业务页面接入。暂未迁移的项目请运行 `npm install --save-exact jquanui@4.72.0`，避免版本范围自动升级。

`approvalFlow`、`appShell`、`auditTimeline`、`batchActions`、`collectionFieldDesigner`、`commentThread`、`dashboardStats`、`dataFilterPresetBar`、`filterBuilder`、`kanbanBoard`、`mediaLibraryPanel`、`mediaPicker`、`navigationBuilder`、`overlayPreset`、`permissionMatrix`、`publishScheduler`、`queryToolbar`、`recentActivityFeed`、`recordMetaPanel`、`relationPicker`、`reviewQueuePanel`、`revisionCompare`、`roleMemberAssigner`、`store`、`taskInbox`、`uiPreset`、`workspaceSwitcher`。

- 新增 Core、Components 和 Full 的 .min.js 发行文件及对应浏览器子路径。
- 修复 CSS 文档复合 font 示例外框。中式色阶迁移到独立 EX 样式表。

- Added tarball consumer tests, CI shards, and dist checks.

- `jquan-gen` 0.1.0 adds an installable CLI for the service and UI scaffolds. [Usage](docs/build-integrations.md#component-scaffold).
- CSS documentation code blocks use transparent `code` backgrounds so the `pre` surface shows through. The Modern CSS page renders its Anchor Positioning examples again.

Other work covers component lifecycles, Review Mode, DOM reuse and Core diagnostics. See the [detailed entries](docs/changelog/unreleased.md).

## 4.72.0 - 2026-09-07

- Anchor Positioning/View Transition utilities and interactive CSS documentation; full changes remain in the archives below.

## Recent history archive

Release entries 4.71–4.60: [archived changelog](docs/changelog/4.60-4.71.md).

## Earlier releases

Full historical entries: [archived changelog](docs/changelog/earlier.md).

