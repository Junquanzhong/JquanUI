# Changelog

## 4.75.0 - 2026-12-16

- **迁移要求（npm）**：移除 `jquanui/full`、`jquanui/full.min` 和 `dist/full/`。CDN 默认入口改为 Core.min。使用 Core 后按需 `await JquanUI.import("tabs")`，可选本地、jsDelivr、unpkg 或自托管目录。原 Full 项目可暂锁 4.73.0，或从 GitHub v4.75.0 获取独立 Full 构建。

- **迁移要求**：移除 siteLocaleSwitcher.js 及其类型和事件。使用 i18n 的 data-i18n-switcher 或 setLocale(id)，通过 on('change', handler) 监听。纯展示见 admin-blocks.html#siteLocaleSwitcher。仅切换内容筛选请使用原生 select。
- 修复共享浏览器 ex 配置导致 Node 构建提取报 URL is not defined 的问题。EX 样式仍需独立引入。

- 修正手动挂载 Carousel 的左右箭头和 Video 全屏布局。Table 布尔开关在受控提交后平滑切换。UI 展示页新增原生开关，通知中心和素材目录树可通过独立锚点复制 HTML。

- 同步运行时与分发版本；校验最新变更记录、锁文件、文档和压缩版。
- EX 可变字体按码位分片；新增 300 KB WOFF2 构建检查。新增打印和中文排版预设、条件样式与现代 CSS 工具，见 docs/4.75-css.md。
- Tooltip 1.3.4 修复右侧、底部箭头被气泡遮挡和左右箭头偏下的问题，文档补齐四向演示。变量字体四轴控件修正滑块轨道与圆点垂直对齐。
- 浏览器 Core 配置新增 `ex`，可按同源发行路径、jsDelivr、unpkg 或自定义 href 加载独立 EX；公开 `JquanUI.loadEx()`，EX 仍与 Core 原子样式分离。

### 4.74 开发周期合入本版（未单独发布）

- Table 2.14 新增可选列宽拖拽：`resizable`、`columns[].resizable`，支持指针和键盘调整并将宽度限制在 48–800px。
- Table 2.14 新增 `columns[].pinned: "left" | "right"`，横向滚动时固定列并同步表头、虚拟行和普通行。

- Table 2.13 新增可选剪贴板：复制单格原值、粘贴 Excel 矩形文本；按列校验后一次提交变更，支持错误定位和虚拟窗口。
- Table 2.12 新增 person、tags、attachment：单人选择、复选标签和单附件链接，支持筛选、受控编辑和窗口化滚动。
- Table 2.11 增加图片和头像列，支持懒加载、失败占位、相对路径编辑和清空。修复空评分与进度误显为 0、短色值与透明度编辑、非空文本首尾空白丢失和校验文案混用。
- Table 2.10 增加进度和颜色列，支持范围限制、显示标签和原生颜色编辑。
- Table 2.9 增加邮箱、电话和评分列，支持验证后的联系方式链接及可配置评分显示。
- Table 2.8 增加可选的编辑单元格方向键导航，支持窗口化和 RTL；重绘关闭编辑器时恢复可见单元格的焦点。
- Table 2.7 补充文本、长文本和链接列；长文本支持换行和快捷保存，链接打开与编辑分离。
- Table 2.6 新增数字、日期、日期时间、单选和多选列，支持类型化筛选和可选就地编辑；宿主继续负责保存。
- Table 2.5 新增布尔类型列：只读状态、受控编辑开关，以及窗口化下的按单元格重复提交保护。
- 新增 PostCSS 实验目标 `target: 'wxss'`，从 WXML 预生成原子类并复用共享主题令牌。小程序无需加载浏览器 Core。
- 补充 npm 包的官网、作者联系邮箱、源仓库和问题反馈入口。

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

